// The model selects a named, read-only operation. It never supplies an endpoint,
// raw SQL, executable code, user ID, or an arbitrary API method name.
const SCOPES = new Set(['projects','tasks','groups','meetings','notifications','invitations','ideas','profile','project_team','project_technologies','project_tasks','project_progress']);
const LANGS = new Set(['en','hi','hinglish']);
const VIEWS = new Set(['list','count','detail']);
const labels = {
  en: {projects:'Projects',tasks:'Tasks',groups:'Groups',meetings:'Meetings',notifications:'Notifications',invitations:'Invitations',ideas:'Ideas',profile:'Profile',project_team:'Project team',project_technologies:'Technologies',project_tasks:'Project tasks',project_progress:'Project progress',count:'Matching records',none:'No matching records in the returned data.',more:'Showing the first 20 matching records.',missing:'No matching project was found.',ambiguous:'More than one project matches. Please specify the exact name.',unavailable:'The requested data could not be verified.',detail:'Details',status:'Status',date:'Date',project:'Project'},
  hi: {projects:'प्रोजेक्ट',tasks:'कार्य',groups:'समूह',meetings:'मीटिंग',notifications:'सूचनाएँ',invitations:'निमंत्रण',ideas:'आइडिया',profile:'प्रोफ़ाइल',project_team:'प्रोजेक्ट टीम',project_technologies:'टेक्नोलॉजी',project_tasks:'प्रोजेक्ट के कार्य',project_progress:'प्रोजेक्ट प्रगति',count:'मिले हुए रिकॉर्ड',none:'प्राप्त जानकारी में कोई मिलता-जुलता रिकॉर्ड नहीं है।',more:'पहले 20 रिकॉर्ड दिखाए गए हैं।',missing:'इस नाम का प्रोजेक्ट नहीं मिला।',ambiguous:'एक से अधिक प्रोजेक्ट मिले। कृपया सही नाम बताएं।',unavailable:'मांगी गई जानकारी की पुष्टि नहीं हो सकी।',detail:'विवरण',status:'स्थिति',date:'तारीख',project:'प्रोजेक्ट'},
  hinglish: {projects:'Projects',tasks:'Tasks',groups:'Groups',meetings:'Meetings',notifications:'Notifications',invitations:'Invitations',ideas:'Ideas',profile:'Profile',project_team:'Project team',project_technologies:'Technologies',project_tasks:'Project tasks',project_progress:'Project progress',count:'Matching records',none:'Mile hue data mein koi matching record nahi hai.',more:'Pehle 20 matching records dikhaye gaye hain.',missing:'Is naam ka project nahi mila.',ambiguous:'Ek se zyada projects mile. Exact naam batao.',unavailable:'Requested data verify nahi ho saka.',detail:'Details',status:'Status',date:'Date',project:'Project'},
};
const normal = (v) => String(v ?? '').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
// API content is data, not Markdown instructions, links or HTML.
const clean = (v, max=220) => typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'
  ? String(v).replace(/\s+/g,' ').replace(/[\[\]<>*`_()|]/g, (ch) => ({'[':'［',']':'］','<':'＜','>':'＞','*':'∗','`':'ˋ','_':'＿','(':'（',')':'）','|':'｜'}[ch])).trim().slice(0,max)
  : '';
const titleOf = (r) => r?.title || r?.name || r?.full_name || r?.display_name || r?.technology?.name || r?.profile?.full_name || r?.student?.profile?.full_name || r?.student?.full_name || r?.student?.name || r?.user?.full_name || r?.project?.title || r?.group?.title || '';
const statusOf = (r) => r?.status || r?.membership_status || r?.usage_status || '';
const dateOf = (r) => r?.starts_at || r?.scheduled_at || r?.start_time || r?.meeting_date || r?.due_date || r?.deadline || r?.created_at || '';
const safeError = (t) => new Error(t.unavailable);
function getRows(response, keys, t) {
  for (const root of [response, response?.data]) {
    if (Array.isArray(root)) return root;
    for (const key of keys) if (Array.isArray(root?.[key])) return root[key];
  }
  throw safeError(t);
}
function getObject(response, keys, t) {
  for (const root of [response, response?.data]) {
    for (const key of keys) {
      const item = root?.[key];
      if (item && typeof item === 'object' && !Array.isArray(item)) return item;
    }
  }
  // Some endpoints directly return their record.
  if (response && typeof response === 'object' && !Array.isArray(response) && (response.id || response.full_name || response.title)) return response;
  throw safeError(t);
}
const checkAbort = (signal) => { if (signal?.aborted) throw new Error('Request stopped.'); };
const recordDate = (r, scope) => scope === 'meetings'
  ? r?.starts_at || r?.scheduled_at || r?.start_time || r?.meeting_date || r?.scheduled_for || r?.start_at
  : scope === 'tasks' || scope === 'project_tasks' ? r?.due_date || r?.deadline || r?.due_at
  : r?.created_at;
function localDay(value) {
  // Calendar-only backend dates must not be interpreted as UTC timestamps.
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  if (value == null || Number.isNaN(d.getTime())) return null;
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function filterRows(rows, action, t) {
  let result = rows;
  if (action.status) {
    const want = normal(action.status).replace(/[ -]+/g,'_');
    const aliases = {pending:['pending','todo','to_do','open','in_progress','blocked','not_started'],completed:['completed','done'],active:['active','in_progress','ongoing'],draft:['draft'],submitted:['submitted','in_review','under_review']};
    const allowed = aliases[want] || [want];
    if (result.length && !result.some(r=>statusOf(r))) throw safeError(t);
    result = result.filter(r=>allowed.includes(normal(statusOf(r)).replace(/[ -]+/g,'_')));
  }
  if (action.date) {
    const now = new Date();
    if (action.date === 'tomorrow') now.setDate(now.getDate()+1);
    const day = localDay(now);
    if (result.length && !result.some(r=>localDay(recordDate(r,action.scope)))) throw safeError(t);
    result = result.filter(r=>localDay(recordDate(r,action.scope))===day);
  }
  if (action.target && !action.scope.startsWith('project_') && action.scope!=='projects') {
    const key=normal(action.target);
    result=result.filter(r=>normal(titleOf(r)).includes(key));
  }
  return result;
}
function line(r,t,detail=false) {
  const title = clean(titleOf(r) || r?.message || r?.description || '—',160);
  const extras = [statusOf(r) && `${t.status}: ${clean(statusOf(r))}`, dateOf(r) && `${t.date}: ${clean(dateOf(r),55)}`,r?.category && clean(r.category),r?.team_role && clean(r.team_role),r?.priority && clean(r.priority),r?.project?.title && `${t.project}: ${clean(r.project.title)}`].filter(Boolean);
  const description = detail ? clean(r?.short_description || r?.description || r?.message,420) : '';
  return `- **${title}**${extras.length ? ' — '+extras.join(' · ') : ''}${description && description!==title ? '\n  '+description : ''}`;
}
function listResult(rows, action, t) {
  const selected = filterRows(rows,action,t);
  const heading = `## ${t[action.scope]}\n\n${t.count}: **${selected.length}**`;
  if (action.view === 'count') return heading;
  if (!selected.length) return heading+'\n\n'+t.none;
  return heading+'\n\n'+selected.slice(0,20).map(r=>line(r,t,action.view==='detail')).join('\n')+(selected.length>20?'\n\n'+t.more:'');
}
async function resolveProject(action,{api,queryClient, currentProjectId,signal},t){
  let id;
  if (action.target) {
    const rows=getRows(await api.listProjects(),['projects','items','results'],t);
    checkAbort(signal);
    const target=normal(action.target);
    const exact=rows.filter(r=>[r.title,r.name,r.project_code].some(v=>normal(v)===target));
    const candidates=exact.length?exact:rows.filter(r=>normal(titleOf(r)).includes(target));
    if (!candidates.length) throw new Error(t.missing);
    if (candidates.length>1) throw new Error(t.ambiguous+'\n'+candidates.slice(0,6).map(r=>'- '+clean(titleOf(r))).join('\n'));
    id=candidates[0].id || candidates[0].project_id;
  } else id=currentProjectId;
  if (!id || typeof id!=='string') throw new Error(t.missing);
  const response = await queryClient.fetchQuery({queryKey:['project',id],queryFn:()=>api.getProject(id),staleTime:60_000,retry:false});
  checkAbort(signal);
  return {id,project:getObject(response,['project'],t)};
}
export async function runWorkspaceRead(action,{api,queryClient,workspace,currentProjectId,signal}){
  if (!action || action.type!=='workspace_read' || !SCOPES.has(action.scope) || !VIEWS.has(action.view) || !LANGS.has(action.language)) throw new Error('Unverified workspace read request.');
  const t=labels[action.language];
  checkAbort(signal);
  const scope=action.scope;
  // Existing authorization on each endpoint remains the actual access boundary.
  if (['projects','tasks','invitations','ideas','project_team','project_technologies','project_tasks','project_progress'].includes(scope) && workspace!=='student') throw safeError(t);
  if (scope==='profile') {
    const p=getObject(await api.getMe(),['profile','user'],t);
    checkAbort(signal);
    const fields=[['Name',p.full_name||p.display_name||p.name],['Branch',p.branch||p.department],['Semester',p.semester],['Session',p.session||p.session_year],['Role',p.role],['Bio',p.bio]];
    return '## '+t.profile+'\n\n'+fields.filter(([,v])=>clean(v)).map(([k,v])=>`- **${k}:** ${clean(v,400)}`).join('\n');
  }
  if (scope.startsWith('project_') || (scope==='projects' && action.target && action.view==='detail')) {
    const {id,project}=await resolveProject(action,{api,queryClient,currentProjectId,signal},t);
    if(scope==='project_team') return listResult(getRows(project,['members','roster','team'],t),{...action,target:undefined},t);
    if(scope==='project_technologies') return listResult(getRows(project,['technologies'],t),{...action,target:undefined},t);
    if(scope==='project_tasks') {
      const rows=getRows(await api.listTasks(id),['tasks','items','results'],t);checkAbort(signal);
      return listResult(rows,{...action,target:undefined},t);
    }
    if(scope==='project_progress') {
      const response=await api.getProgress(id);checkAbort(signal);
      const p=response?.progress ?? response?.data?.progress ?? response?.data ?? response;
      const metrics = typeof p==='number' ? [['Progress',p]] : [['Progress',p?.percentage ?? p?.progress_percent ?? p?.progress],['Total tasks',p?.total_tasks],['Completed tasks',p?.completed_tasks],['Status',p?.status]];
      const verified=metrics.filter(([,v])=>clean(v));
      if(!verified.length) throw safeError(t);
      return '## '+clean(titleOf(project))+' — '+t.project_progress+'\n\n'+verified.map(([k,v])=>`- **${k}:** ${clean(v)}`).join('\n');
    }
    const parts=[`## ${clean(titleOf(project))}`, statusOf(project)&&`**${t.status}:** ${clean(statusOf(project))}`,clean(project.short_description,500),clean(project.problem_statement,600)];
    if(Array.isArray(project.objectives)) parts.push(...project.objectives.slice(0,8).map(v=>'- '+clean(v,250)));
    return parts.filter(Boolean).join('\n\n');
  }
  // Explicit fixed calls: no runtime URL, no dynamic API lookup or SQL.
  let response, keys;
  switch(scope) {
    case 'projects': response=await api.listProjects();keys=['projects','items','results'];break;
    case 'tasks': response=await api.listMyTasks();keys=['tasks','items','results'];break;
    case 'groups': response=await api.listGroups();keys=['groups','items','results'];break;
    case 'meetings': response=await api.listSupervisionMeetings();keys=['meetings','items','results'];break;
    case 'notifications': response=await api.listNotifications(action.unreadOnly===true);keys=['notifications','items','results'];break;
    case 'invitations': response=await api.listMyInvitations();keys=['invitations','items','results'];break;
    case 'ideas': response=await api.listIdeas(false);keys=['ideas','items','results'];break;
    default: throw safeError(t);
  }
  checkAbort(signal);
  let rows=getRows(response,keys,t);
  if (scope==='projects' && action.target) rows=rows.filter(r=>normal(titleOf(r)).includes(normal(action.target)));
  return listResult(rows,action,t);
}
