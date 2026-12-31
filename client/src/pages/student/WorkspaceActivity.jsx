import { useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import RunningRabbit from '../../components/ui/RunningRabbit';
import { ArrowRight, Clock, LockKeyhole, TriangleAlert, ChevronRight } from 'lucide-react';

const ACTIONS = {
  'task.created':'Task created','task.claimed':'Task taken over','task.auto_claimed':'Task auto-assigned',
  'task.assigned':'Task assigned','task.reassigned':'Task reassigned','task.unassigned':'Task unassigned',
  'task.status_changed':'Task status changed','task.updated':'Task details updated',
  'workspace.task_access_updated':'Task access updated','technology.added':'Technology added',
  'technology.updated':'Technology updated','technology.removed':'Technology removed',
  'link.created':'Link added','link.updated':'Link updated','link.deleted':'Link removed',
  'file.uploaded':'File uploaded','file.deleted':'File removed','module.created':'Module created',
  'module.updated':'Module updated','milestone.created':'Milestone created','milestone.updated':'Milestone updated'
};
const LABELS = {assigned_to:'Assignee',status:'Status',title:'Task title',description:'Description preview',priority:'Priority',due_date:'Due date',module_id:'Module',subtask_title:'Subtask',done:'Done',completed:'Completed',archived:'Archived',minutes:'Minutes',labels:'Labels',estimated_effort:'Estimated effort',actual_effort:'Actual effort',responsible_member_id:'Responsible member',start_date:'Start date',planned_date:'Planned date',completed_at:'Completion time',expected_deliverables:'Deliverables',usage_status:'Usage status',purpose:'Purpose',label:'Link title',link_type:'Link type',url:'URL'};
const STATUSES = {todo:'To Do',in_progress:'In Progress',blocked:'Blocked',completed:'Completed',planned:'Planned',in_use:'In use',removed:'Removed',pending:'Pending',missed:'Missed'};
const safeObject=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const str=v=>v==null?'':typeof v==='string'||typeof v==='number'||typeof v==='boolean'?String(v):'';
const human=v=>str(v).replace(/[._-]+/g,' ').replace(/^./,c=>c.toUpperCase());
const statusName=v=>STATUSES[v]||human(v)||'Not set';
export const isProtectedTaskActivity=row=>row?.metadata?.rf_task_history===true;
export const activityCategory=row=>String(row?.action||'').toLowerCase().split(/[._]/)[0];
export function activityAction(row){
  const action=row?.action||'';
  if(action.startsWith('task.collaboration_')){
    const kind=human(row.metadata?.item_kind)||'Task item';
    return kind+' '+action.split('_').at(-1);
  }
  return ACTIONS[action]||human(action)||'Workspace update';
}
export function mergeWorkspaceActivity(legacy=[],protectedRows=[]){
  const map=new Map();
  for(const row of [...legacy,...protectedRows])if(row?.id)map.set(row.id,row);
  return [...map.values()].sort((a,b)=>((Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0))||String(b.id).localeCompare(String(a.id)));
}

export function useProtectedTaskActivity(projectId,userId,taskId,enabled){
  const query=useInfiniteQuery({
    queryKey:['activity',projectId,'protected-task-history',userId,taskId||null],
    enabled:Boolean(enabled&&projectId&&userId),
    initialPageParam:null,
    staleTime:300000,gcTime:900000,refetchOnWindowFocus:false,refetchInterval:false,retry:false,
    queryFn:async({pageParam})=>{
      const {data,error}=await supabase.rpc('rf_get_task_activity',{
        p_project:projectId,p_task:taskId||null,p_before_at:pageParam?.at||null,p_before_id:pageParam?.id||null,p_limit:20,
      });
      if(error)throw error;
      if(!Array.isArray(data?.events))throw new Error('Invalid task history response');
      return data;
    },
    getNextPageParam:last=>last.next_cursor||undefined,
  });
  return {...query,events:query.data?.pages.flatMap(page=>page.events)||[]};
}
function person(members,id){
  const m=members.find(m=>String(m.student_id||m.id)===String(id));
  return m?.student||m?.profile||m||null;
}
function nameFor(members,id,snapshot){
  if(snapshot)return snapshot;
  if(id==null||id==='')return 'Unassigned';
  return person(members,id)?.full_name||'Former or unavailable member';
}
function avatarOf(p){return p?.avatar_url||p?.avatarUrl||p?.profile_picture||p?.profile_image||p?.profile_photo||p?.photo_url||p?.picture||'';}
function actorName(row,members){
  const m=safeObject(row.metadata);
  return m.actor_name||row.actor?.full_name||person(members,row.actor?.id||row.actor_id)?.full_name||'Unknown / system';
}
function eventTitle(row,tasks){
  const m=safeObject(row.metadata);
  if(m.title||m.name||m.label||m.task_title)return str(m.title||m.name||m.label||m.task_title);
  if(m.task_id){const task=tasks.find(t=>String(t.id)===String(m.task_id));return task?.title?task.title+' (current title)':'Task title not recorded';}
  return '';
}
function dateText(value){
  const d=new Date(value);if(!value||!Number.isFinite(d.getTime()))return 'Time not recorded';
  return d.toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZone:'Asia/Kolkata',timeZoneName:'short'});
}
function valueText(field,value,members){
  if(field==='status'||field==='usage_status'||field==='priority')return statusName(value);
  if(field==='assigned_to'||field==='responsible_member_id')return nameFor(members,value);
  if(['done','completed','archived'].includes(field))return value===true||value==='true'?'Yes':value===false||value==='false'?'No':'Not set';
  if(value==null||value==='')return 'Not set';
  if(field==='module_id')return 'Module '+str(value).slice(0,8);
  if(typeof value==='object')return 'Updated';
  return str(value)||'Not set';
}
function details(row,members){
  const m=safeObject(row.metadata), changes=safeObject(m.changes), result=[];
  const own=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
  if(own(changes,'assigned_to')){
    result.push({label:'Assignee',from:nameFor(members,changes.assigned_to?.from,m.previous_assignee_name),to:nameFor(members,changes.assigned_to?.to,m.new_assignee_name)});
  }else if(['task.assigned','task.reassigned','task.claimed','task.auto_claimed','task.unassigned'].includes(row.action)){
    if(own(m,'from')&&own(m,'to'))result.push({label:'Assignee',from:nameFor(members,m.from),to:nameFor(members,m.to)});
    else if(own(m,'assigned_to'))result.push({label:'Assignee',to:nameFor(members,m.assigned_to)});
  }
  if(own(changes,'status'))result.push({label:'Status',from:statusName(changes.status?.from),to:statusName(changes.status?.to)});
  else if(row.action==='task.status_changed'&&own(m,'from')&&own(m,'to'))result.push({label:'Status',from:statusName(m.from),to:statusName(m.to)});
  if(m.auto_claimed===true&&!result.some(r=>r.label==='Assignee')&&own(m,'assigned_to'))result.push({label:'Assignee',from:'Unassigned',to:nameFor(members,m.assigned_to)});
  if(row.action==='task.created'&&own(m,'new_assignee_id'))result.push({label:'Assignee',to:nameFor(members,m.new_assignee_id,m.new_assignee_name)});
  if(!result.some(r=>r.label==='Assignee')&&(own(m,'previous_assignee_id')||own(m,'new_assignee_id')||m.previous_assignee_name||m.new_assignee_name)){result.push({label:'Assignee',from:own(m,'previous_assignee_id')||m.previous_assignee_name?nameFor(members,m.previous_assignee_id,m.previous_assignee_name):'Not recorded',to:own(m,'new_assignee_id')||m.new_assignee_name?nameFor(members,m.new_assignee_id,m.new_assignee_name):'Not recorded'});}
  if(m.status_after&&!result.some(r=>r.label==='Status'))result.push({label:'Status',to:statusName(m.status_after)});
  if(row.action==='task.created'){
    if(m.priority)result.push({label:'Priority',to:statusName(m.priority)});
    if(m.due_date)result.push({label:'Due date',to:m.due_date});
  }
  for(const [key,change] of Object.entries(changes)){
    if(key==='status'||key==='assigned_to'||!LABELS[key])continue;
    result.push({label:LABELS[key],from:valueText(key,change?.from,members),to:valueText(key,change?.to,members)});
  }
  if(m.item_title)result.push({label:'Item',to:str(m.item_title)});
  if(m.link_type&&!result.some(r=>r.label==='Link type'))result.push({label:'Link type',to:human(m.link_type)});
  if(m.usage_status&&!result.some(r=>r.label==='Usage status'))result.push({label:'Usage status',to:statusName(m.usage_status)});
  if(m.size_bytes!=null&&Number.isFinite(Number(m.size_bytes)))result.push({label:'File size',to:(Number(m.size_bytes)/1024).toFixed(1)+' KB'});
  return result;
}
export function activitySearchText(row,members=[],tasks=[]){
  return [actorName(row,members),activityAction(row),eventTitle(row,tasks),dateText(row.created_at),...details(row,members).flatMap(d=>[d.label,d.from,d.to])].filter(Boolean).join(' ').toLowerCase();
}
function Avatar({name,src}){
  const [broken,setBroken]=useState('');
  const initials=name.trim().split(/\s+/).slice(0,2).map(w=>w[0]?.toUpperCase()).join('')||'?';
  return <span aria-hidden="true" className="inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-100 text-xs font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-200">
    {src&&broken!==src?<img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" onError={()=>setBroken(src)}/>:initials}
  </span>;
}
function activityTone(value){
  const v=String(value||'').toLowerCase().replace(/[_-]/g,' ');
  if(/reject|blocked|expired|cancel|removed|deleted|unassigned/.test(v))return 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300';
  if(/completed|approved|accepted|in use/.test(v))return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300';
  if(/pending|planned|taken over|reassigned/.test(v))return 'bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300';
  if(/in progress|submitted|created|assigned|status changed/.test(v))return 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300';
  return 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';
}
function ChangeValue({label,value}){
  const status=['Status','Usage status','Priority'].includes(label);
  return <span className={'min-w-0 max-w-full break-words [overflow-wrap:anywhere] '+(status?'rounded-full px-2.5 py-1 font-semibold '+activityTone(value):'text-zinc-700 dark:text-zinc-200')}>{value}</span>;
}
export function WorkspaceActivityEvent({row,members=[],tasks=[],onOpenTask,compact=false,actions=null}){
  const m=safeObject(row.metadata), name=actorName(row,members), title=eventTitle(row,tasks), rows=details(row,members);
  const actor=person(members,row.actor?.id||row.actor_id);
  const taskExists=m.task_id&&tasks.some(t=>String(t.id)===String(m.task_id));
  const action=activityAction(row);
  const assignment=safeObject(m.changes).assigned_to;
  const actorId=row.actor?.id||row.actor_id;
  const newOwner=assignment?.to ?? m.new_assignee_id ?? m.assigned_to ?? (['task.claimed','task.reassigned','task.assigned','task.auto_claimed'].includes(row.action)?m.to:null);
  const selfAssigned=Boolean(actorId&&newOwner&&String(actorId)===String(newOwner)&&(assignment||['task.claimed','task.reassigned','task.assigned','task.auto_claimed'].includes(row.action)||m.auto_claimed===true));
  return <div className={'min-w-0 w-full flex-1 '+(compact?'rounded-[24px] border border-zinc-200 bg-white p-3 sm:p-4 dark:border-zinc-800 dark:bg-zinc-900':'py-2')}>
    <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
      <Avatar name={name} src={avatarOf(actor)||avatarOf(row.actor)}/>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <span className="break-words text-sm font-semibold text-zinc-950 dark:text-white">{name}</span>
          <span className={'rounded-full px-2.5 py-1 text-[11px] font-semibold '+activityTone(action)}>{action}</span>
        </div>
        <time dateTime={row.created_at} className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-4 text-zinc-500 dark:text-zinc-400"><Clock size={12} className="mt-0.5 shrink-0"/>{dateText(row.created_at)}</time>
      </div>
      {(isProtectedTaskActivity(row)||actions)&&<div className="flex shrink-0 items-center gap-1">{isProtectedTaskActivity(row)&&<span title="Original audit record protected" aria-label="Original audit record protected" className="grid h-8 w-8 place-items-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"><LockKeyhole size={14}/></span>}{actions}</div>}
    </div>
    <div className="mt-2.5 min-w-0 border-l border-zinc-200 pl-3 ml-5 dark:border-zinc-800 sm:pl-4">
      {title&&<div className="min-w-0 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{taskExists&&onOpenTask?<button type="button" className="inline-flex max-w-full items-center gap-1.5 rounded-lg text-left hover:text-sky-700 dark:hover:text-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" onClick={()=>onOpenTask(m.task_id)}><span className="min-w-0 break-words [overflow-wrap:anywhere]">{title}</span><ChevronRight size={15} className="shrink-0"/></button>:<span className="break-words [overflow-wrap:anywhere]">{title}</span>}</div>}
      {selfAssigned&&<span className="mt-2 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">Assigned to self</span>}
      {m.completed_assignment_changed&&<p className="mt-2 flex items-start gap-2 rounded-2xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 dark:bg-amber-500/10 dark:text-amber-300"><TriangleAlert size={15} className="shrink-0"/>Ownership changed while task was completed.</p>}
      {!!rows.length&&<div className="mt-2 divide-y divide-zinc-200/70 rounded-[18px] bg-zinc-50 px-3 dark:divide-zinc-700/60 dark:bg-zinc-800/60">{rows.map((r,i)=><div key={r.label+i} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 py-2 text-xs"><span className="w-full font-medium text-zinc-500 dark:text-zinc-400 sm:w-auto sm:min-w-[80px]">{r.label}</span><div className="flex min-w-0 flex-wrap items-center gap-1.5">{r.from!==undefined&&<><ChangeValue label={r.label} value={r.from}/><ArrowRight size={13} className="shrink-0 text-zinc-400"/></>}<ChangeValue label={r.label} value={r.to}/></div></div>)}</div>}
      {!title&&!rows.length&&!m.completed_assignment_changed&&<p className="text-xs text-zinc-500 dark:text-zinc-400">No additional details recorded.</p>}
    </div>
  </div>;
}
export function ActivityHistoryFooter({history}){
  if(!history)return null;
  return <div className="flex flex-wrap items-center justify-end gap-2">
    {history.isError&&<><span className="flex-1 text-xs text-rose-600 dark:text-rose-400" role="alert">Task history could not be loaded.</span><button type="button" onClick={()=>history.refetch()} className="rounded-full border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700">Retry</button></>}
    {history.isPending&&history.isFetching&&<span role="status" className="flex items-center gap-2 text-xs text-zinc-500"><RunningRabbit running size={24}/> Loading task history…</span>}
    {history.hasNextPage&&<button type="button" onClick={()=>history.fetchNextPage()} disabled={history.isFetchingNextPage} className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-4 py-2 text-xs font-semibold dark:border-zinc-700">{history.isFetchingNextPage?<><RunningRabbit running size={23}/> Loading…</>:'Load older task activity'}</button>}
  </div>;
}
