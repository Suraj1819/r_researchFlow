import { Children, isValidElement, createContext, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { createPortal } from 'react-dom';
import { WorkspaceActivityEvent, ActivityHistoryFooter, activitySearchText, activityCategory } from './WorkspaceActivity';
import RunningRabbit from '../../components/ui/RunningRabbit';

/*
 * ResearchFlow | Project Workspace Views
 * Integrates with the existing useWorkspaceItems store (project_workspace_items).
 * Shared views are created as kind='view'; private tabs are browser-only.
 * No new database tables, RPCs, API routes, or additional task queries.
 */

export function WorkspacePngIcon({ file, path, rule='evenodd', size=16, className='' }) {
  const url='/researchFlowIcons/'+file;
  const [result,setResult]=useState(null);
  const loaded=result?.url===url&&result.ok;
  const failed=result?.url===url&&!result.ok;
  return <span aria-hidden="true" className={'rf-existing-icon inline-grid shrink-0 '+(className||'')} style={{width:size,height:size,gridTemplate:'100% / 100%',verticalAlign:'middle',flexShrink:0}}>
    {!failed&&<img key={url} src={url} alt="" width={size} height={size} draggable={false} decoding="async" loading="lazy" onLoad={()=>setResult({url,ok:true})} onError={()=>setResult({url,ok:false})} style={{gridArea:'1 / 1',opacity:0,width:'100%',height:'100%',pointerEvents:'none'}}/>}
    {loaded?<span style={{gridArea:'1 / 1',background:'currentColor',mask:'url("'+url+'") center / contain no-repeat',WebkitMask:'url("'+url+'") center / contain no-repeat',width:'100%',height:'100%'}}/>:<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{gridArea:'1 / 1'}}><path d={path} fillRule={rule} clipRule={rule}/></svg>}
  </span>;
}

const s = (path, file) => function SolidIcon({ size = 17, className = '' }) {
  if(file) return <WorkspacePngIcon file={file} path={path} size={size} className={className}/>;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={'shrink-0 '+className}><path d={path} fillRule="evenodd" clipRule="evenodd" /></svg>;
};
const I = {
  grid: s('M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z', 'rf-view-grid.png'),
  layers: s('M12 2 2 7l10 5 10-5zM4 10l8 4 8-4 2 1-10 5-10-5zm0 4 8 4 8-4 2 1-10 5-10-5z', 'rf-layers.png'),
  list: s('M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z', 'rf-view-list.png'),
  board: s('M3 4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4Zm7 0a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2V4Zm7 0a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2V4Z', 'rf-folder-kanban.png'),
  gantt: s('M2 4h2v16H2zm4 1h9v3H6zm4 6h11v3H10zm-4 6h7v3H6z', 'rf-view-gantt.png'),
  calendar: s('M5 2h2v3h10V2h2v3h2v17H3V5h2zm0 8v10h14V10zm2 2h3v3H7zm5 0h4v3h-4z', 'rf-calendar.png'),
  chart: s('M3 20h18v2H3zm2-8h4v6H5zm5-6h4v12h-4zm5-3h4v15h-4z', 'rf-view-chart.png'),
  table: s('M3 3h18v18H3zm2 5h14V5H5zm0 2v4h6v-4zm8 0v4h6v-4zM5 16v3h6v-3zm8 0v3h6v-3z', 'rf-view-table.png'),
  timeline: s('M3 2h2v20H3zM7 3h12v5H7zm0 7h9v5H7zm0 7h14v5H7z', 'rf-view-timeline.png'),
  activity: s('M1 11h5l3-7 4.5 12 2.5-5H23v2.5h-5.5L13 22 8.8 10l-1.4 3.5H1z', 'rf-activity.png'),
  users: s('M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 3.29-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm15 0c0-2.06-1-3.4-2.36-4.55 3.3-.76 6.86 1.4 6.86 4.55v.25c0 .83-.67 1.5-1.5 1.5h-3z', 'rf-users.png'),
  tree: s('M8 2h8v6H8zm3 7h2v3h7v4h2v6h-6v-6h2v-2H6v2h2v6H2v-6h2v-4h7z', 'rf-view-mindmap.png'),
  pinMap: s('M12 2a7.5 7.5 0 0 0-7.5 7.5c0 5.5 7.5 12.5 7.5 12.5s7.5-7 7.5-12.5A7.5 7.5 0 0 0 12 2zm0 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z', 'rf-view-map-pin.png'),
  image: s('M3 3h18v18H3zm5 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM5 19h14l-5-7-4 5-2-2z', 'rf-image-icon.png'),
  doc: s('M5 2h9l5 5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v4h4ZM6 11v2h10v-2Zm0 4v2h8v-2Z', 'rf-file.png'),
  pen: s('M16.8 2 22 7.2l-2.7 2.7-5.2-5.2zM12.8 6l5.2 5.2-9.8 9.9L2 22l.9-6.2z', 'rf-edit.png'),
  form: s('M9 2a2 2 0 0 0-2 2v1H5.5A2.5 2.5 0 0 0 3 7.5v12A2.5 2.5 0 0 0 5.5 22h13a2.5 2.5 0 0 0 2.5-2.5v-12A2.5 2.5 0 0 0 18.5 5H17V4a2 2 0 0 0-2-2H9Zm0 2h6v2H9V4Zm-1.5 7.25a.9.9 0 0 1 .9-.9h7.2a.9.9 0 1 1 0 1.8H8.4a.9.9 0 0 1-.9-.9Zm0 4a.9.9 0 0 1 .9-.9h5.2a.9.9 0 1 1 0 1.8H8.4a.9.9 0 0 1-.9-.9Z', 'rf-clipboard-list.png'),
  code: s('M7.4 5 1 12l6.4 7 2-2L5 12l4.4-5zm9.2 0-2 2 4.4 5-4.4 5 2 2 6.4-7zM12 4h2.5L12 20H9.5z', 'rf-code.png'),
  folder: s('M2 5a2 2 0 0 1 2-2h6l3 3h7a2 2 0 0 1 2 2v12H2zM5 11h14v2H5z', 'rf-projects.png'),
  blank: s('M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm1 3v12h14V6z', 'rf-file-text.png'),
  pie: s('M11 2v10h10A10 10 0 1 1 11 2zm2 0a10 10 0 0 1 9 8h-9z', 'rf-view-pie.png'),
  target: s('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'rf-objective.png'),
  brief: s('M9 2h6v4h5a2 2 0 0 1 2 2v12H2V8a2 2 0 0 1 2-2h5zm2 2v2h2V4zM4 11h16v3h-6v2h-4v-2H4z', 'rf-briefcase.png'),
  check: s('M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 1 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0z', 'rf-check.png'),
  message: s('M4 3h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 5h12v2H6zm0 4h8v2H6z', 'rf-message-square.png'),
  hash: s('M8 3h3l-1 5h5l1-5h3l-1 5h4v3h-5l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4zm1 8-1 3h5l1-3z', 'rf-hash.png'),
  spark: s('M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4zM20 2l1 2 2 1-2 1-1 2-1-2-2-1 2-1z', 'rf-sparkles.png'),
  robot: s('M11 2h2v4h6a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6zM7 10v4h3v-4zm7 0v4h3v-4zM8 17v2h8v-2z', 'rf-tech-ai.png'),
  video: s('M3 5h13v14H3zm14 5 5-4v12l-5-4z', 'rf-video.png'),
  plus: s('M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5z', 'rf-add.png'),
  x: s('M6 4 12 10 18 4l2 2-6 6 6 6-2 2-6-6-6 6-2-2 6-6-6-6z', 'rf-close.png'),
  search: s('M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87 1.84-1.84-3.87-3.87A7.75 7.75 0 0 0 10.75 3zm0 2.6a5.15 5.15 0 1 1 0 10.3 5.15 5.15 0 0 1 0-10.3z', 'rf-search.png'),
  pin: s('M8 2h8v3l-2 2v5l4 3v2h-5v5h-2v-5H6v-2l4-3V7L8 5z', 'rf-view-pin.png'),
  lock: s('M12 2a5 5 0 0 1 5 5v3h3v12H4V10h3V7a5 5 0 0 1 5-5zm-3 8h6V7a3 3 0 1 0-6 0zm3 3a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7z', 'rf-lock.png'),
  dots: s('M5 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'rf-view-more.png'),
  arrow: s('M6 4h4v6h11v4H10v6h-4l-5-8z', 'rf-arrow-left.png'),
  right: s('M18 4h-4v6H3v4h11v6h4l5-8z', 'rf-arrow-right.png'),
  upload: s('M12 2l6 6-2 2-2.5-2.5V16h-3V7.5L8 10 6 8zM2 15h3v4h14v-4h3v7H2z', 'rf-upload.png'),
  download: s('M10.5 2h3v9l2.5-2.5 2 2-6 6-6-6 2-2 2.5 2.5zM2 15h3v4h14v-4h3v7H2z', 'rf-download.png'),
  settings: s('M10 2h4l1 3 3-1 3 3-1 3 3 1v3l-3 1 1 3-3 3-3-1-1 3h-4l-1-3-3 1-3-3 1-3-3-1v-3l3-1-1-3 3-3 3 1zm2 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'rf-settings.png'),
  trash: s('M9 2h6l1 2h5v2H3V4h5zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zm4 2v8h2v-8zm4 0v8h2v-8z', 'rf-trash.png'),
  link: s('M8.5 6h3v2.5h-3a3.5 3.5 0 0 0 0 7h3V18h-3a6 6 0 0 1 0-12zm7 0a6 6 0 0 1 0 12h-3v-2.5h3a3.5 3.5 0 0 0 0-7h-3V6zM7 11h10v2H7z', 'rf-link.png'),
  info: s('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1 9h2v7h-2zm1-6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z', 'rf-info.png'),
  clock: s('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1 4h2v5l4 3-1.2 1.6L11 12z', 'rf-clock.png'),
  deadline: s('M4 2h2v20H4zm3 1h13l-3 5 3 5H7z', 'rf-deadline.png'),
  user: s('M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM3 22v-3a9 9 0 0 1 18 0v3z', 'rf-user.png'),
  priority: s('M4 3h2v18H4zm3 0h13l-3 5 3 5H7z', 'rf-priority.png'),
  filter: s('M3 5h18v2H3zm4 6h10v2H7zm4 6h2v2h-2z', 'rf-sliders.png'),
  chevron: s('M5 8l7 7 7-7 2 2-9 9-9-9z', 'rf-chevron-down.png'),
  reset: s('M5 5V2L1 7l4 5V8a7 7 0 1 1 2 9l-2 2A10 10 0 1 0 5 5z', 'rf-reset.png'),
  save: s('M3 2h15l4 4v16H2V2zm3 2v6h12V4zm1 10v6h10v-6z', 'rf-save.png'),
  copy: s('M7 2h15v16h-3V5H7zm-5 5h15v15H2z', 'rf-copy.png'),
  eye: s('M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12zm11-4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'rf-eye.png'),
  leader: s('M2 5l5 4 5-6 5 6 5-4-3 13H5zm3 15h14v2H5z', 'rf-team-leader.png'),
  registration: s('M3 3h18v18H3zm4 4v4h4V7zm6 0v2h5V7zm0 4v2h5v-2zM6 16v2h12v-2z', 'rf-graduation-cap.png'),
  checkCircle: s('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 14-4-4 1.5-1.5 2.5 2.5 6-6 1.5 1.5z', 'rf-check-circle.png'),
  task: s('M4 3h16v18H4zm3 6 3 3 6-6 1 1-7 7-4-4z', 'rf-tasks.png'),
};

// Original ResearchFlow WorkspaceExtensions visual tokens. Keep the existing nav silhouette.
const originalSurface = 'rf-ws-surface min-w-0 rounded-[28px] border border-zinc-200 bg-white p-3 shadow-sm transition-colors duration-200 dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none sm:rounded-[34px] sm:p-5';
const originalAction = 'inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 ';
const originalPrimary = 'inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[#3D5875] bg-[#3D5875] px-5 py-2 text-sm font-semibold text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D5875] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#6885A5] dark:bg-[#4B6582]';
const originalField = 'min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400';
const originalIconTones = {
 slate:'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
 blue:'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
 green:'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
 purple:'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
 indigo:'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
 orange:'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400',
 amber:'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
 pink:'bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400',
 red:'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
 teal:'bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400',
};
const colors = { slate:'#64748b', blue:'#3076c4', green:'#26966d', orange:'#d37b28', purple:'#8555ba', pink:'#c54b87', red:'#d24f66', teal:'#168b91', amber:'#ad7a26', indigo:'#575fc5' };
const groups = [
  ['tasks','Task views','Organize the work already in your project.'],
  ['files','Files & resources','Create and organize workspace resources.'],
  ['personal','Personalized','Add views suited to academic research.'],
  ['tools','Creation tools','Create useful workspace tools and shortcuts.'],
  ['existing','Project tools','Open the existing ResearchFlow workspace modules.'],
];
function def(key, group, label, icon, tone, description, extra={}) {
  return {key, group, label, icon:I[icon], tone, description, ...extra};
}

export const PROJECT_WORKSPACE_CATALOG = [
  def('list','tasks','List','list','slate','Filter and open project tasks.',{builtin:'list',renderer:'table'}),
  def('board','tasks','Board','board','blue','Kanban workflow by task status.',{builtin:'tasks',renderer:'board'}),
  def('gantt','tasks','Gantt','gantt','red','Visualize start dates and deadlines.',{renderer:'gantt'}),
  def('calendar','tasks','Calendar','calendar','orange','Browse task deadlines by day.',{renderer:'calendar'}),
  def('timeline','tasks','Timeline','timeline','orange','See work in chronological order.',{renderer:'timeline'}),
  def('dashboard','tasks','Dashboard','grid','purple','Live project and task metrics.',{builtin:'overview',renderer:'dashboard'}),
  def('table','tasks','Table','table','green','Structured task table with filters.',{renderer:'table'}),
  def('activity','tasks','Activity','activity','blue','Project audit history and updates.',{renderer:'activity'}),
  def('workload','tasks','Workload','chart','teal','Compare task allocation by member.',{renderer:'workload'}),
  def('mindmap','tasks','Mind Map','tree','pink','Explore task groups as a project tree.',{renderer:'mindmap'}),
  def('team','tasks','Team','users','purple','Members and responsibilities.',{renderer:'team'}),
  def('map','tasks','Map','pinMap','orange','Plot manually entered fieldwork coordinates.',{renderer:'map'}),
  def('gallery','tasks','Gallery','image','indigo','Browse uploaded project files.',{renderer:'gallery'}),

  def('doc','files','Doc','doc','blue','Write a shared research document.',{renderer:'document'}),
  def('whiteboard','files','Whiteboard','pen','amber','Draw diagrams and sketch ideas.',{renderer:'whiteboard'}),
  def('sheet','files','Sheet','table','green','Edit a compact spreadsheet and export CSV.',{renderer:'sheet'}),
  def('form','files','Form','form','purple','Build and collect structured responses.',{renderer:'form'}),
  def('embed','files','Embed','code','slate','Safely save and open an external resource.',{renderer:'embed'}),
  def('collection','files','Collection','folder','orange','Organize links and project references.',{renderer:'collection'}),

  def('blank','personal','Blank','blank','slate','An editable page for your own content.',{renderer:'document'}),
  def('survey','personal','Survey','form','pink','Create a questionnaire and view responses.',{renderer:'form'}),
  def('custom-form','personal','Form builder','form','indigo','Build a custom questionnaire.',{renderer:'form'}),
  def('custom-dashboard','personal','Custom dashboard','grid','purple','Project metrics and status distribution.',{renderer:'dashboard'}),
  def('report','personal','Report','pie','pink','Summarize progress with a task report.',{renderer:'dashboard'}),
  def('chart','personal','Chart','chart','teal','Compare task status and completion.',{renderer:'dashboard'}),
  def('tracker','personal','Tracker','target','red','Track open and completed work.',{renderer:'table'}),
  def('planner','personal','Planner','calendar','blue','Plan your upcoming deadlines.',{renderer:'calendar'}),
  def('directory','personal','Directory','users','green','Browse project members.',{renderer:'team'}),
  def('portfolio','personal','Portfolio','brief','amber','Show project information and deliverables.',{renderer:'portfolio'}),
  def('app','personal','App','code','indigo','Draft a custom workspace tool specification.',{renderer:'document',starter:'Purpose\n\nRequirements\n\nImplementation plan\n'}),

  def('task','tools','Task','check','green','Create an actual project task.',{action:'task'}),
  def('message','tools','Message','message','blue','Create a project discussion thread.',{renderer:'channel'}),
  def('create-list','tools','List','list','slate','Add a named task list.',{renderer:'table'}),
  def('channel','tools','Channel','hash','teal','Create a topic-based project channel.',{renderer:'channel'}),
  def('space','tools','Space','folder','indigo','Create a collection inside this project.',{renderer:'collection'}),
  def('create-ai','tools','Create with AI','spark','purple','Prepare a prompt for your AI assistant.',{renderer:'prompt',starter:'Goal\n\nProject context\n\nExpected output\n\nConstraints\n'}),
  def('super-agent','tools','Super Agent','robot','pink','Draft agent goals, tools and instructions.',{renderer:'prompt',starter:'Agent name\n\nPurpose\n\nAllowed tools\n\nApproval rules\n'}),
  def('create-doc','tools','Doc','doc','blue','Create a new project document.',{renderer:'document'}),
  def('artifact','tools','Artifact','brief','pink','Record a project deliverable or output.',{renderer:'document'}),
  def('create-form','tools','Form','form','purple','Create a new response form.',{renderer:'form'}),
  def('create-dashboard','tools','Dashboard','grid','purple','Create a dashboard using project tasks.',{renderer:'dashboard'}),
  def('create-whiteboard','tools','Whiteboard','pen','amber','Create a drawing canvas.',{renderer:'whiteboard'}),
  def('create-sheet','tools','Sheet','table','green','Create a new project sheet.',{renderer:'sheet'}),
  def('clip','tools','Clip','video','orange','Save a recording link or open uploaded files.',{renderer:'clip'}),

  def('noticeboard','existing','Noticeboard','message','amber','Publish team announcements.',{legacy:'noticeboard'}),
  def('archived','existing','Archived work items','folder','slate','Open archived tasks.',{legacy:'archived'}),
  def('attachments','existing','Attachments','link','blue','Access shared task attachments.',{legacy:'attachments'}),
  def('backlog','existing','Backlog','list','amber','Inspect queued work.',{legacy:'backlog'}),
  def('releases','existing','Releases','timeline','orange','Manage project release checkpoints.',{legacy:'releases'}),
  def('legacy-docs','existing','Existing Docs','doc','purple','Open the original shared Docs module.',{legacy:'docs'}),
  def('legacy-reports','existing','Existing Reports','chart','green','Open the original Reports module.',{legacy:'reports'}),
  def('legacy-timeline','existing','Milestones','timeline','purple','Open the original Timeline module.',{legacy:'timeline'}),
  def('legacy-forms','existing','Existing Forms','form','purple','Open the original Forms module.',{builtin:'forms',legacy:'forms'}),
];

const CATALOG = new Map(PROJECT_WORKSPACE_CATALOG.map(x=>[x.key,x]));
const DEFAULT_TABS = [
  {id:'overview',title:'Summary',icon:I.grid,tone:'slate'},
  {id:'list',title:'List',icon:I.list,tone:'blue'},
  {id:'tasks',title:'Board',icon:I.board,tone:'indigo'},
  {id:'forms',title:'Forms',icon:I.form,tone:'purple'},
];
const LEGACY_ICONS = { list:'list', timeline:'timeline', docs:'doc', forms:'form', calendar:'calendar', reports:'chart', attachments:'link', archived:'folder', releases:'timeline', backlog:'list', noticeboard:'message' };
const TEMPLATE_PRESETS = [
  {name:'Software project',description:'Planning, delivery, documentation and team workload.',keys:['gantt','table','workload','doc','whiteboard','report']},
  {name:'Academic research',description:'Research notes, data collection and fieldwork.',keys:['timeline','doc','sheet','survey','mindmap','map']},
  {name:'Faculty review',description:'Project reports, progress and deliverables.',keys:['custom-dashboard','report','portfolio','timeline','workload']},
  {name:'Personal workspace',description:'Focused planning with notes and a task tracker.',keys:['planner','tracker','doc','chart']},
];

const idOf = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const text = v=>typeof v==='string'?v:'';
const trim = (v,max=200)=>text(v).trim().slice(0,max);
const array = v=>Array.isArray(v)?v:[];
const localId = id=>String(id||'').startsWith('local-');
const viewTab = row=>'view-'+row.id;
export function getWorkspaceCatalogEntry(row) {
  const key = row?.data?.rf_catalog_key;
  return row?.kind==='view' && row?.data?.rf_workspace_version===1 ? CATALOG.get(key) || null : null;
}
export function isProjectWorkspaceCatalogView(row) { return Boolean(getWorkspaceCatalogEntry(row)); }
export function workspaceViewNeedsFiles(row) { return ['gallery','portfolio','clip'].includes(getWorkspaceCatalogEntry(row)?.renderer); }
export function workspaceViewNeedsActivity(row) { return getWorkspaceCatalogEntry(row)?.renderer==='activity'; }
const validUrl = (raw) => {
  try { const url=new URL(raw); return ['https:','http:'].includes(url.protocol)?url.href:null; } catch { return null; }
};
function downloadFile(name,body,type='application/json') {
  const href=URL.createObjectURL(new Blob([body],{type}));
  const a=document.createElement('a'); a.href=href; a.download=name; document.body.append(a); a.click(); a.remove();
  window.setTimeout(()=>URL.revokeObjectURL(href),1000);
  toast.success('Download started');
}
const dataSize = data => new TextEncoder().encode(JSON.stringify(data)).length;
function validateViewPayload(payload) {
  if (payload.title!==undefined && !trim(payload.title)) throw Error('Enter a view name.');
  if (payload.body!==undefined && text(payload.body).length>30000) throw Error('Content is limited to 30,000 characters.');
  if (payload.data && dataSize(payload.data)>13500) throw Error('This item is too large. Remove some content, then save again.');
  return payload;
}

/* Personal records are never inserted into the shared table. */
const emptyPersonal = () => ({views:[],pinned:[],hidden:[],restored:[],order:[],labels:{},templates:[]});
function personalKey(userId,projectId){ return userId&&projectId?`researchflow:workspace-views:v1:${encodeURIComponent(userId)}:${encodeURIComponent(projectId)}`:null; }
function normalizePersonal(value){
  const fallback=emptyPersonal();
  if(!value||typeof value!=='object')return fallback;
  return {
    views:array(value.views).filter(r=>localId(r?.id)&&isProjectWorkspaceCatalogView(r)).slice(0,80),
    pinned:array(value.pinned).filter(v=>typeof v==='string').slice(0,150),
    hidden:array(value.hidden).filter(v=>typeof v==='string').slice(0,150),
    restored:array(value.restored).filter(v=>typeof v==='string').slice(0,150),
    order:array(value.order).filter(v=>typeof v==='string').slice(0,150),
    labels:value.labels&&typeof value.labels==='object'&&!Array.isArray(value.labels)?value.labels:{},
    templates:array(value.templates).filter(t=>t&&typeof t.name==='string'&&Array.isArray(t.keys)).slice(0,20),
  };
}
function loadPersonal(key){
  if(!key)return emptyPersonal();
  try{return normalizePersonal(JSON.parse(window.localStorage.getItem(key)||'null'));}
  catch{return emptyPersonal();}
}
export function usePrivateWorkspaceViews(userId,projectId,enabled=true){
  const key=enabled?personalKey(userId,projectId):null;
  const [snapshot,setSnapshot]=useState(()=>({key,value:loadPersonal(key)}));
  const active=snapshot.key===key?snapshot:{key,value:loadPersonal(key)};
  const latest=useRef(active);
  latest.current=active;
  useEffect(()=>{
    setSnapshot(old=>old.key===key?old:{key,value:loadPersonal(key)});
  },[key]);
  const commit=updater=>{
    if(!key)throw Error('Personal settings require an authenticated project.');
    const previous=latest.current.key===key?latest.current.value:loadPersonal(key);
    const next=normalizePersonal(typeof updater==='function'?updater(previous):updater);
    try{window.localStorage.setItem(key,JSON.stringify(next));}
    catch{throw Error('Browser storage is full or unavailable. Nothing was saved.');}
    const record={key,value:next};latest.current=record;setSnapshot(record);
    return next;
  };
  const save=async(payload,id)=>{
    validateViewPayload(payload);
    const old=id?latest.current.value.views.find(r=>r.id===id):null;
    if(id&&!old)throw Error('Private view was not found.');
    if(!old&&latest.current.value.views.length>=80)throw Error('Private view limit reached. Remove a private view first.');
    const row={...old,...payload,id:old?.id||'local-'+idOf(),kind:'view',project_id:projectId,created_by:userId,body:payload.body??old?.body??'',created_at:old?.created_at||new Date().toISOString(),updated_at:new Date().toISOString()};
    commit(v=>({...v,views:old?v.views.map(r=>r.id===id?row:r):[...v.views,row]}));
    return row;
  };
  const remove=async(id)=>commit(v=>({...v,views:v.views.filter(r=>r.id!==id),pinned:v.pinned.filter(x=>x!=='view-'+id),hidden:v.hidden.filter(x=>x!=='view-'+id),order:v.order.filter(x=>x!=='view-'+id)}));
  return {...active.value,update:commit,save,remove,enabled:Boolean(key),userId,projectId};
}

const css = `
/* Responsive polish across navigation, editors, list, board and timeline. */
.rfwv :is(h2,h3,h4,p,.wv-row-main,.wv-note,.wv-section-title) {overflow-wrap:anywhere;min-width:0;}
.rfwv :is(.wv-card,.wv-stack,.wv-row,.wv-header,.wv-actions) {max-width:100%;min-width:0;}
.rfwv .wv-actions > * {max-width:100%;min-width:0;}
.rfwv .wv-btn svg {flex-shrink:0;}
.rfwv .wv-section-title {flex-wrap:wrap;}
.rfwv .wv-row-title,.rfwv .wv-muted {overflow-wrap:anywhere;}
.rfwv .wv-header .wv-heading {align-items:flex-start;}
.rfwv .wv-chip {max-width:100%;white-space:normal;overflow-wrap:anywhere;}
.rfwv .wv-scroll {scrollbar-width:thin;-webkit-overflow-scrolling:touch;}
.rfwv .wv-search {border-radius:9999px;min-height:44px;}
.rfwv .wv-metrics {min-width:0;}
@container rfwv (max-width:420px) {
 .rfwv .wv-header {gap:8px;}
 .rfwv .wv-heading {flex-basis:100%;}
 .rfwv .wv-actions > .wv-search {flex-basis:100%;}
 .rfwv .wv-actions > .rf-workspace-select {flex:1 1 120px!important;}
 .rfwv .wv-actions > .wv-btn {min-height:42px;}
 .rfwv .wv-row {gap:8px;padding:10px;}
 .rfwv .wv-card {border-radius:24px;}
 .rfwv .wv-field,.rfwv .wv-textarea,.rfwv .wv-search input {font-size:16px;}
}
  .rf-workspace-select-trigger[aria-invalid="true"] { border-color:#f87171; }
  .rf-workspace-select-trigger:disabled { opacity:.6; cursor:not-allowed; }
  .rf-workspace-select-option[aria-disabled="true"] { opacity:.5; cursor:not-allowed; }

  /* Floating dropdown: fixed portal above the content, independent of layout and modal clipping. */
  .rf-workspace-select { width:100%; min-width:0; max-width:100%; align-self:start; }
  .rf-workspace-select-trigger {
    display:flex; align-items:center; gap:.65rem; width:100%; min-width:0;
    min-height:44px; border:1px solid #e4e4e7; border-radius:999px;
    padding:.625rem .875rem; background:#fafafa; color:#18181b;
    font:inherit; font-size:.875rem; text-align:left; cursor:pointer;
  }

  .rf-workspace-select-trigger[aria-expanded="true"] { border-color:#a1a1aa; background:#fff; }
  .rf-workspace-select-trigger:disabled {cursor:not-allowed;opacity:.6;}
  .rf-workspace-select-trigger:focus-visible { outline:2px solid #71717a; outline-offset:2px; }
  .rf-workspace-select-value { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .rf-workspace-select-chevron { color:#3f3f46; transition:transform .18s ease; }
  .rf-workspace-select-trigger[aria-expanded="true"] .rf-workspace-select-chevron { transform:rotate(180deg); }
  .rf-workspace-select-list {
    position:fixed; z-index:10030; display:block; box-sizing:border-box; min-width:0;
    max-height:280px; padding:.25rem; visibility:hidden;
    box-shadow:0 14px 38px -12px rgb(15 23 42 / .28), 0 3px 8px rgb(15 23 42 / .07);
    overflow-y:auto; overflow-x:hidden; overscroll-behavior:contain;
    scrollbar-width:thin; border:1px solid #e4e4e7; border-radius:20px; background:#fff;
  }
  .rf-workspace-select-option {
    display:flex; width:100%; min-width:0; align-items:center; gap:.5rem;
    min-height:42px; padding:.625rem .75rem; border-radius:15px; color:#3f3f46;
    font-size:.8125rem; line-height:1.4; text-align:left; cursor:pointer;
  }
  .rf-workspace-select-option > :first-child { flex:1; min-width:0; overflow-wrap:anywhere; white-space:normal; }
  .rf-workspace-select-option[data-active="true"] { background:#f4f4f5; }
  .rf-workspace-select-option[aria-selected="true"] { color:#3D5875; background:#edf2f6; font-weight:600; }
  .dark .rf-workspace-select-trigger { border-color:#3f3f46; background:#27272a; color:#f4f4f5; }
 .dark .rf-workspace-select-trigger[aria-expanded="true"] { background:#27272a; border-color:#71717a; }
  .dark .rf-workspace-select-chevron { color:#e4e4e7; }
  .dark .rf-workspace-select-list, .rf-workspace-select-dark { background:#18181b; border-color:#3f3f46; box-shadow:0 14px 38px -12px rgb(0 0 0 / .7); }
  .dark .rf-workspace-select-option, .rf-workspace-select-dark .rf-workspace-select-option { color:#e4e4e7; }
  .dark .rf-workspace-select-option[data-active="true"], .rf-workspace-select-dark .rf-workspace-select-option[data-active="true"] { background:#27272a; }
  .dark .rf-workspace-select-option[aria-selected="true"], .rf-workspace-select-dark .rf-workspace-select-option[aria-selected="true"] { color:#bfdbfe; background:#293b4d; }



.rf-workspace-select {max-width:100%;min-width:0;align-self:auto;}
.rf-workspace-select .rf-workspace-select-trigger {display:flex;width:100%;min-height:44px;text-align:left;padding:9px 13px;gap:8px;}
.rf-workspace-select-list {inset:auto;margin:0;z-index:10050;box-sizing:border-box;}
.rf-workspace-select-chevron {flex:none;line-height:1;}
.rf-workspace-select-trigger[aria-expanded=true] {outline:none;}
.rfwv .rf-workspace-select .rf-workspace-select-trigger {width:100%;border-radius:9999px;background:var(--wv-panel);color:var(--wv-ink);}
@media(prefers-reduced-motion:reduce){.rf-workspace-select-list *{transition:none!important;animation:none!important;}}

.rfwv{--wv-bg:#fff;--wv-panel:#fafafa;--wv-line:#e4e4e7;--wv-ink:#18181b;--wv-muted:#71717a;--wv-accent:#3d5875;--wv-active:#f4f4f5;--wv-hover:#f4f4f5;--wv-good:#18794e;--wv-danger:#ba3c54;color:var(--wv-ink);min-width:0;container:rfwv / inline-size;}
.dark .rfwv,.rfwv.rfwv-dark{--wv-bg:#18181b;--wv-panel:#27272a;--wv-line:#3f3f46;--wv-ink:#f4f4f5;--wv-muted:#a1a1aa;--wv-accent:#b4cbe0;--wv-active:#3f3f46;--wv-hover:#27272a;--wv-good:#75d9a6;--wv-danger:#fb879d;}
.rfwv *,.rfwv *::before,.rfwv *::after{box-sizing:border-box;}
.rfwv button,.rfwv input,.rfwv select,.rfwv textarea{font:inherit;color:inherit;min-width:0;}
.rfwv button{cursor:pointer;}
.rfwv button:disabled{cursor:not-allowed;opacity:.48;}
.rfwv button:focus-visible,.rfwv a:focus-visible{outline:2px solid var(--wv-accent);outline-offset:2px;}
.rfwv :is(.wv-field,.wv-textarea,.wv-picker-select):focus{outline:none!important;border-color:var(--wv-accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--wv-accent) 15%,transparent);}
.rfwv :is(.wv-search,.wv-picker-input) input:focus,.rfwv :is(.wv-search,.wv-picker-input) input:focus-visible{outline:none!important;box-shadow:none!important;border:0!important;}
.rfwv .wv-search:focus-within{border-color:var(--wv-accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--wv-accent) 12%,transparent);outline:none!important;}
.rfwv h2,.rfwv h3,.rfwv h4,.rfwv p{margin:0;}
.rfwv h2{font-size:18px;font-weight:700;line-height:1.35;letter-spacing:-.025em;}
.rfwv h3{font-size:14px;font-weight:650;line-height:1.4;}
.rfwv .wv-muted{font-size:12px;color:var(--wv-muted);line-height:1.5;}
.rfwv .wv-small{font-size:11px;color:var(--wv-muted);}
.rfwv .wv-card{min-width:0;border:1px solid var(--wv-line);background:var(--wv-bg);border-radius:28px;padding:12px;}
.rfwv .wv-nav-card{padding:8px;border-radius:24px;}
.rfwv .wv-nav-rail{display:flex;gap:8px;align-items:center;min-width:0;}
.rfwv .wv-nav-actions{display:flex;align-items:center;gap:5px;flex:0 0 auto;}
.rfwv .wv-tabs{display:flex;align-items:center;gap:5px;overflow-x:auto;scrollbar-width:none;min-width:0;overscroll-behavior-inline:contain;flex:1 1 auto;}
.rfwv .wv-tabs::-webkit-scrollbar{display:none;}
.rfwv .wv-tab-group{display:flex;align-items:center;gap:1px;flex-shrink:0;border:1px solid transparent;border-radius:999px;}
.rfwv .wv-tab-group.is-active{background:var(--wv-active);border-color:var(--wv-line);}
.rfwv .wv-tab{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;min-height:37px;padding:6px 11px;background:transparent;border:0;border-radius:999px;font-size:12px;font-weight:600;color:var(--wv-muted);}
.rfwv .wv-tab-group.is-active .wv-tab{color:var(--wv-ink);}

.rfwv .wv-icon-button{display:inline-grid;place-items:center;width:32px;height:32px;background:transparent;border:0;border-radius:999px;flex-shrink:0;color:var(--wv-muted);}
.rfwv .wv-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;max-width:100%;padding:8px 16px;border:1px solid var(--wv-line);border-radius:999px;background:var(--wv-bg);font-size:12px;font-weight:650;text-align:center;line-height:1.35;}

.rfwv .wv-primary{background:#3d5875;border-color:#3d5875;color:white;}

.rfwv .wv-danger{color:var(--wv-danger);}
.rfwv .wv-header{display:flex;align-items:flex-start;justify-content:space-between;gap:13px;flex-wrap:wrap;margin-bottom:15px;}
.rfwv .wv-heading{display:flex;align-items:center;gap:10px;min-width:0;flex:1 1 190px;}
.rfwv .wv-glyph{display:grid;place-items:center;color:white;width:35px;height:35px;flex:0 0 35px;border-radius:9999px;}
.rfwv .wv-glyph-sm{width:28px;height:28px;flex-basis:28px;border-radius:9999px;}
.rfwv .wv-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap;}
.rfwv .wv-field,.rfwv .wv-textarea{width:100%;border:1px solid var(--wv-line);background:var(--wv-panel);border-radius:9999px;min-height:44px;padding:10px 16px;font-size:14px;line-height:1.5;}
.rfwv .wv-textarea{border-radius:22px;resize:vertical;min-height:115px;}
.rfwv .wv-field::placeholder,.rfwv .wv-textarea::placeholder{color:var(--wv-muted);}
.rfwv .wv-label{font-size:12px;font-weight:650;display:block;margin-bottom:5px;}
.rfwv .wv-search{display:flex;align-items:center;gap:8px;padding:0 11px;border:1px solid var(--wv-line);border-radius:14px;background:var(--wv-panel);color:var(--wv-muted);flex:1 1 170px;min-width:0;}
.rfwv .wv-search input{flex:1;width:100%;height:40px;border:0;background:transparent;font-size:13px;outline:none;}

.rfwv .wv-search input:focus-visible{outline:none;}
.rfwv .wv-chip{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;font-size:11px;font-weight:600;border:1px solid var(--wv-line);border-radius:999px;background:var(--wv-panel);line-height:1.25;white-space:nowrap;}
.rfwv .wv-chip[aria-pressed=true]{background:var(--wv-active);color:var(--wv-accent);border-color:var(--wv-accent);}
.rfwv .wv-filters{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:12px 0;}
.rfwv .wv-catalog{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;}
.rfwv .wv-tile{display:flex;align-items:center;gap:9px;min-height:58px;padding:9px;width:100%;text-align:left;border:1px solid var(--wv-line);border-radius:15px;background:var(--wv-bg);}
.rfwv .wv-tile[aria-pressed=true]{background:var(--wv-active);border-color:var(--wv-accent);}
.rfwv .wv-tile-title{display:block;font-size:13px;font-weight:650;line-height:1.3;overflow-wrap:anywhere;}
.rfwv .wv-tile-desc{display:block;font-size:11px;color:var(--wv-muted);line-height:1.35;margin-top:3px;overflow-wrap:anywhere;}
.rfwv .wv-stack{display:grid;gap:11px;min-width:0;}
.rfwv .wv-group{margin-top:19px;}
.rfwv .wv-section-title{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;}
.rfwv .wv-note{display:flex;align-items:flex-start;gap:8px;padding:10px 12px;background:var(--wv-panel);border:1px solid var(--wv-line);border-radius:14px;color:var(--wv-muted);font-size:12px;line-height:1.5;}
.rfwv .wv-note svg{flex-shrink:0;margin-top:2px;}
.rfwv .wv-empty{padding:30px 13px;text-align:center;border:1px dashed var(--wv-line);border-radius:20px;}
.rfwv .wv-empty svg{margin:0 auto 9px;color:var(--wv-muted);}
.rfwv .wv-empty p{margin-top:5px;}
.rfwv .wv-list{display:grid;gap:7px;}
.rfwv .wv-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--wv-line);border-radius:24px;background:var(--wv-bg);}
.rfwv .wv-row-main{min-width:0;flex:1 1 130px;}
.rfwv .wv-row-title{display:block;text-align:left;font-size:13px;font-weight:650;overflow-wrap:anywhere;}
.rfwv .wv-text-button{display:block;width:100%;padding:0;border:0;background:none;text-align:left;color:var(--wv-ink);font-weight:650;overflow-wrap:anywhere;}

.rfwv .wv-divider{height:1px;background:var(--wv-line);margin:12px 0;}
.rfwv .wv-grid-two{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;}
.rfwv .wv-grid-three{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;}
.rfwv .wv-scroll{overflow-x:auto;max-width:100%;min-width:0;overscroll-behavior-inline:contain;}
.rfwv .wv-table{width:100%;min-width:620px;border-spacing:0;text-align:left;font-size:12px;white-space:normal;}
.rfwv .wv-table th{padding:11px;background:var(--wv-panel);color:var(--wv-muted);font-weight:650;white-space:nowrap;}
.rfwv .wv-table td{padding:11px;border-bottom:1px solid var(--wv-line);vertical-align:middle;}
.rfwv .wv-table tr:last-child td{border-bottom:0;}
.rfwv .wv-bar{height:9px;border-radius:999px;overflow:hidden;background:var(--wv-line);}
.rfwv .wv-bar-fill{height:100%;border-radius:999px;background:#56799a;}
.rfwv .wv-stat{border:1px solid var(--wv-line);border-radius:24px;background:var(--wv-panel);padding:14px;}
.rfwv .wv-stat strong{display:block;font-size:25px;font-weight:700;letter-spacing:-.04em;margin-top:5px;}
.rfwv .wv-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
.rfwv .wv-day{width:100%;min-height:48px;padding:5px;border:1px solid var(--wv-line);border-radius:10px;background:var(--wv-bg);font-size:12px;text-align:left;display:flex;flex-direction:column;gap:5px;}
.rfwv .wv-day[aria-pressed=true]{background:var(--wv-active);border-color:var(--wv-accent);}
.rfwv .wv-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;}
.rfwv .wv-canvas{display:block;width:100%;height:auto;background:#fff;border:1px solid var(--wv-line);border-radius:16px;touch-action:none;}
.rfwv .wv-dialog{padding:0;margin:auto;border:1px solid var(--wv-line);border-radius:27px;background:var(--wv-bg);color:var(--wv-ink);width:min(900px,calc(100% - 24px));max-height:87dvh;overflow:auto;box-shadow:0 18px 70px #0004;}
.rfwv .wv-dialog::backdrop{background:#0f172a66;backdrop-filter:blur(2px);}
.rfwv .wv-dialog.wv-narrow{width:min(460px,calc(100% - 24px));}
.rfwv .wv-dialog-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:15px 18px;border-bottom:1px solid var(--wv-line);background:var(--wv-bg);}
.rfwv .wv-dialog-body{padding:15px 18px;}
.rfwv .wv-dialog-footer{position:sticky;bottom:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:12px 18px;border-top:1px solid var(--wv-line);background:var(--wv-bg);}
.rfwv .wv-editor{display:grid;gap:10px;}
.rfwv .wv-board-col{min-width:205px;flex:1 0 205px;border:1px solid var(--wv-line);background:var(--wv-panel);border-radius:17px;padding:10px;}
.rfwv .wv-task-card{border:1px solid var(--wv-line);background:var(--wv-bg);border-radius:13px;padding:10px;margin-top:8px;}
.rfwv .wv-coordinate{position:relative;height:230px;overflow:hidden;border:1px solid var(--wv-line);border-radius:16px;background-color:var(--wv-panel);background-image:linear-gradient(var(--wv-line) 1px,transparent 1px),linear-gradient(90deg,var(--wv-line) 1px,transparent 1px);background-size:25% 25%;}
.rfwv .wv-map-dot{position:absolute;transform:translate(-50%,-50%);width:17px;height:17px;border-radius:999px!important;background:#3975c9;border:2px solid white;}
.rfwv .wv-map-dot:focus-visible{outline:2px solid var(--wv-accent);}
@media(min-width:640px){.rfwv .wv-card{border-radius:34px;padding:20px;}}
@container rfwv (min-width: 490px){.rfwv .wv-grid-two,.rfwv .wv-grid-three{grid-template-columns:repeat(2,minmax(0,1fr));}.rfwv .wv-metrics{grid-template-columns:repeat(4,minmax(0,1fr));}}
@container rfwv (min-width: 740px){.rfwv .wv-grid-three{grid-template-columns:repeat(3,minmax(0,1fr));}}
@media(min-width:520px){.rfwv .wv-catalog{grid-template-columns:repeat(2,minmax(0,1fr));}}
@media(min-width:820px){.rfwv .wv-catalog{grid-template-columns:repeat(3,minmax(0,1fr));}}
@media(max-width:519px){.rfwv .wv-card{border-radius:23px;padding:12px;}.rfwv .wv-nav-card{padding:7px;}.rfwv .wv-nav-rail{flex-wrap:wrap;gap:5px;}.rfwv .wv-tabs{flex-basis:100%;}.rfwv .wv-nav-actions{justify-content:flex-end;width:100%;padding-top:4px;border-top:1px solid var(--wv-line);}.rfwv .wv-tab{padding:6px 8px;}.rfwv .wv-dialog-head,.rfwv .wv-dialog-body,.rfwv .wv-dialog-footer{padding:12px;}.rfwv .wv-tile{min-height:54px;}.rfwv .wv-catalog{grid-template-columns:repeat(2,minmax(0,1fr));}.rfwv .wv-tile-desc{display:none;}.rfwv .wv-tile-title{font-size:12px;}.rfwv .wv-tile{gap:6px;padding:7px;}.rfwv .wv-tile .wv-glyph{width:28px;height:28px;flex-basis:28px;}.rfwv .wv-tile>svg{display:none;}.rfwv .wv-day{min-height:44px;padding:3px;}}
@media(max-width:350px){.rfwv .wv-catalog{grid-template-columns:minmax(0,1fr);}}

/* Overlay surfaces: fixed geometry, independent internal scroll and touch-safe controls. */
@keyframes wv-enter{from{opacity:0;transform:translateY(7px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes wv-exit{to{opacity:0;transform:translateY(5px) scale(.985)}}
@keyframes wv-fade-in{from{opacity:0}to{opacity:1}}
@keyframes wv-fade-out{to{opacity:0}}

.rfwv .wv-dialog,.rfwv .wv-picker{box-sizing:border-box;outline:none;overscroll-behavior:contain;animation:wv-enter 190ms cubic-bezier(.2,.8,.2,1) both;}
.rfwv .wv-dialog[data-closing=true],.rfwv .wv-picker[data-closing=true]{pointer-events:none;animation:wv-exit 150ms ease both;}
.rfwv .wv-dialog::backdrop,.rfwv .wv-picker::backdrop{background:rgba(24,24,27,.42);backdrop-filter:none;animation:wv-fade-in 180ms ease both;}
.rfwv .wv-dialog[data-closing=true]::backdrop,.rfwv .wv-picker[data-closing=true]::backdrop{animation:wv-fade-out 150ms ease both;}
.rfwv .wv-dialog{width:min(720px,calc(100vw - 24px));max-width:calc(100vw - 24px);max-height:min(84dvh,700px);border-radius:24px;overflow:hidden;margin:auto;position:fixed;}
.rfwv .wv-dialog[open]{display:flex;flex-direction:column;}
.rfwv .wv-dialog.wv-narrow{width:min(410px,calc(100vw - 24px));}
.rfwv .wv-dialog-head,.rfwv .wv-pop-head{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 15px;border-bottom:1px solid var(--wv-line);background:var(--wv-bg);}
.rfwv .wv-dialog-head h2,.rfwv .wv-pop-head h2{font-size:17px;line-height:1.3;letter-spacing:-.02em;}
.rfwv .wv-dialog-body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:14px 16px;scrollbar-width:thin;}
.rfwv .wv-dialog-footer{flex:none;position:static;}
.rfwv .wv-close{display:grid;place-items:center;width:38px;height:38px;flex:none;border-radius:50%;border:1px solid var(--wv-line);background:var(--wv-bg);color:var(--wv-muted);transition:background .16s,color .16s;}

.rfwv .wv-pop-heading{display:flex;align-items:center;gap:10px;min-width:0;}
.rfwv .wv-pop-heading h2{overflow-wrap:anywhere;}
.rfwv .wv-picker{position:fixed!important;inset:var(--wv-picker-top,12px) auto auto var(--wv-picker-left,12px)!important;width:var(--wv-picker-width,calc(100vw - 24px))!important;height:var(--wv-picker-height,420px)!important;margin:0!important;padding:0;min-width:0!important;min-height:0!important;max-width:100vw!important;max-height:100dvh!important;border:1px solid var(--wv-line);border-radius:20px;background:var(--wv-bg);color:var(--wv-ink);box-shadow:0 12px 40px rgba(0,0,0,.15),0 2px 9px rgba(0,0,0,.06);overflow:hidden;}
.rfwv .wv-picker[open]{display:flex;flex-direction:column;}
.rfwv .wv-picker::backdrop{background:rgba(24,24,27,.14);}
.rfwv .wv-picker-grid{display:grid;grid-template-columns:minmax(0, 218px) minmax(0,1fr);flex:1 1 0;min-height:0;overflow:hidden;}
.rfwv .wv-picker-list{display:flex;flex-direction:column;min-height:0;min-width:0;border-right:1px solid var(--wv-line);overflow:hidden;}
.rfwv .wv-picker-search{flex:none;padding:9px 10px 6px;display:grid;gap:6px;}
.rfwv .wv-picker-input{height:42px;display:flex;gap:9px;align-items:center;padding:0 12px;border-radius:15px;border:1px solid var(--wv-line);color:var(--wv-muted);background:var(--wv-panel);}
.rfwv .wv-picker-input:focus-within{border-color:var(--wv-accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--wv-accent) 12%,transparent);}
.rfwv .wv-picker-input input{width:100%;min-width:0;background:none;border:0;outline:none!important;font-size:13px;color:var(--wv-ink);}
.rfwv .wv-picker-input button{border:0;background:none;display:grid;place-items:center;padding:4px;}
.rfwv .wv-picker-select{width:100%;min-height:35px;padding:5px 10px;border:1px solid var(--wv-line);border-radius:12px;background:var(--wv-bg);color:var(--wv-muted);font-size:12px;}
.rfwv .wv-picker-scroller{flex:1 1 0;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:0 8px 8px;scroll-padding-block:8px;}
.rfwv .wv-picker-group{margin:8px 0 12px;}
.rfwv .wv-picker-group-title{padding:5px 9px 7px;font-size:11px;color:var(--wv-muted);font-weight:650;}
.rfwv .wv-picker-item{width:100%;min-height:38px;padding:5px 8px;display:flex;align-items:center;gap:9px;border:0;border-radius:13px;background:transparent;color:var(--wv-ink);text-align:left;transition:background 140ms ease,color 140ms ease;}

.rfwv .wv-picker-item[aria-pressed=true]{background:var(--wv-active);color:var(--wv-ink);}
.rfwv .wv-picker-item-name{font-size:13px;font-weight:550;min-width:0;flex:1;overflow-wrap:anywhere;}
.rfwv .wv-added{font-size:10px;white-space:nowrap;color:var(--wv-good);font-weight:650;}
.rfwv .wv-picker-tools{display:flex;flex:none;gap:4px;flex-wrap:wrap;padding:8px;border-top:1px solid var(--wv-line);background:var(--wv-bg);}
.rfwv .wv-picker-tools button{flex:1 1 auto;min-height:36px;display:flex;align-items:center;justify-content:center;gap:5px;background:none;border:0;border-radius:10px;color:var(--wv-muted);font-size:11px;font-weight:600;padding:5px;}

.rfwv .wv-detail{display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden;}
.rfwv .wv-detail-content{flex:1 1 0;min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px 14px;scrollbar-width:thin;}
.rfwv .wv-preview{border:1px solid var(--wv-line);background:var(--wv-panel);border-radius:20px;padding:15px;}
.rfwv .wv-preview-head{display:flex;align-items:center;justify-content:space-between;gap:8px;}
.rfwv .wv-preview-pill{font-size:11px;color:var(--wv-muted);padding:5px 9px;border-radius:999px;background:var(--wv-bg);border:1px solid var(--wv-line);}
.rfwv .wv-preview-bars{display:grid;gap:6px;margin-top:14px;}
.rfwv .wv-preview-bars span{display:block;height:7px;border-radius:20px;background:var(--wv-line);}
.rfwv .wv-preview-bars span:last-child{background:color-mix(in srgb,var(--preview-accent) 30%,var(--wv-panel));}
.rfwv .wv-detail-title{margin:14px 0 5px!important;font-size:18px!important;}
.rfwv .wv-detail-description{font-size:13px;color:var(--wv-muted);line-height:1.5;}
.rfwv .wv-picker-options{display:grid;gap:10px;margin-top:17px;}
.rfwv .wv-picker-options .wv-field{min-height:42px;font-size:14px;}
.rfwv .wv-checks{display:flex;align-items:center;gap:12px;flex-wrap:wrap;color:var(--wv-muted);font-size:12px;}
.rfwv .wv-checks label{display:flex;align-items:center;gap:7px;min-height:32px;cursor:pointer;}
.rfwv .wv-checks input{width:16px;height:16px;accent-color:#3d5875;}
.rfwv .wv-picker-footer{flex:none;display:flex;align-items:center;justify-content:flex-end;gap:6px;border-top:1px solid var(--wv-line);padding:9px 12px;background:var(--wv-bg);}
.rfwv .wv-picker-footer .wv-btn{flex:1;min-width:0;min-height:42px;font-size:13px;padding:8px 10px;white-space:nowrap;}
.rfwv .wv-picker-footer .wv-danger{border-color:var(--wv-line);}

.rfwv .wv-picker-back{display:none;}

.rfwv .wv-theme-list{display:grid;gap:4px;}
.rfwv .wv-theme-row{width:100%;display:flex;align-items:center;gap:12px;min-height:48px;padding:10px 13px;border:0;border-radius:999px;background:transparent;color:var(--wv-ink);text-align:left;transition:background .15s;}
.rfwv .wv-theme-row[aria-pressed=true]{background:var(--wv-hover);}
.rfwv .wv-theme-dot{width:21px;height:21px;flex:none;border-radius:50%;}
.rfwv .wv-theme-name{flex:1;font-size:14px;font-weight:500;text-transform:capitalize;}
.rfwv .wv-theme-check{display:grid;place-items:center;color:white;background:#14a773;border-radius:50%;width:19px;height:19px;flex:none;}
.rfwv .wv-theme-row:disabled[aria-pressed=true]{opacity:1;}
.wv-tab-menu{animation:wv-enter 150ms ease both;max-height:calc(100dvh - 16px);overflow:auto;overscroll-behavior:contain;}
.rf-wv-nav-rail{display:flex;min-width:0;align-items:center;gap:6px;}
.rf-wv-nav-scroll{flex:0 1 auto;min-width:0;overflow-x:auto;overscroll-behavior-inline:contain;scrollbar-width:none;scroll-behavior:smooth;}
.rf-wv-nav-scroll::-webkit-scrollbar{display:none;}
.rf-wv-nav-controls{flex:1 0 auto;display:flex;align-items:center;gap:5px;}
.rf-wv-nav-controls [data-rf-view-picker]{margin-left:auto;}
@media(max-width:639px){.rf-wv-nav-scroll{flex:1;}.rf-wv-nav-controls{flex:none;}}
.rf-wv-tab-label{max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
@media(max-width:680px){
 .rfwv .wv-picker{border-radius:23px;}
 .rfwv .wv-picker::backdrop{background:rgba(24,24,27,.42);}
 .rfwv .wv-picker-grid{display:flex;flex-direction:column;}
 .rfwv .wv-picker-list,.rfwv .wv-detail{flex:1;min-height:0;border:0;}
 .rfwv .wv-picker[data-detail=false] .wv-detail,.rfwv .wv-picker[data-detail=true] .wv-picker-list{display:none;}
 .rfwv .wv-picker-back{display:grid;}
 .rfwv .wv-picker-search{padding:10px 12px 8px;}
 .rfwv .wv-picker-item{min-height:48px;}
 .rfwv .wv-picker-tools button{min-height:44px;font-size:12px;}
 .rfwv .wv-detail-content{padding:15px;}
 .rfwv .wv-picker-footer{padding:10px 12px max(10px,env(safe-area-inset-bottom));}
 .rfwv .wv-picker-footer .wv-btn{font-size:12px;min-height:44px;}
 .rfwv .wv-dialog-head,.rfwv .wv-pop-head{padding:12px 14px;}
 .rfwv .wv-dialog-body{padding:14px;}
 .rfwv .wv-dialog{border-radius:24px;}
 .rfwv .wv-preview{padding:12px;}
 .rfwv .wv-picker-input input,.rfwv .wv-picker-options .wv-field,.rfwv .wv-dialog input,.rfwv .wv-dialog select,.rfwv .wv-dialog textarea{font-size:16px;}
}
@media(max-width:420px){.rfwv .wv-picker-footer{gap:5px;}.rfwv .wv-picker-footer .wv-btn{padding:8px 6px;}.rfwv .wv-pop-heading h2{font-size:16px;}}
@media(prefers-reduced-motion:reduce){.rfwv .wv-dialog,.rfwv .wv-picker,.rfwv .wv-dialog::backdrop,.rfwv .wv-picker::backdrop,.wv-tab-menu{animation-duration:.01ms!important;}.rf-wv-nav-scroll{scroll-behavior:auto;}}

/* View-specific surfaces / schedule grid */
.rfwv .wv-content-enter{animation:wv-enter 220ms cubic-bezier(.2,.8,.2,1) both;}
.rfwv .wv-detail-content{animation:wv-enter 170ms cubic-bezier(.2,.8,.2,1) both;}
.rfwv .wv-btn,.rfwv .wv-icon-button,.rfwv .wv-chip,.rfwv .wv-day{transition:background-color 150ms ease,color 150ms ease,border-color 150ms ease,box-shadow 150ms ease;}
.rfwv .wv-btn:active:not(:disabled),.rfwv .wv-icon-button:active:not(:disabled){transform:scale(.98);}
.rfwv .wv-preview{padding:12px;overflow:hidden;}
.rfwv .wv-mini{margin-top:12px;height:112px;overflow:hidden;border:1px solid var(--wv-line);border-radius:12px;background:var(--wv-bg);position:relative;padding:8px;box-sizing:border-box;}
.rfwv .wv-mini-lines{display:grid;align-content:center;gap:7px;min-width:0;}
.rfwv .wv-mini-lines i{display:block;height:5px;border-radius:6px;background:var(--wv-line);}
.rfwv .wv-mini-lines i:nth-child(1){background:var(--preview-accent);opacity:.8;}
.rfwv .wv-mini-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;}
.rfwv .wv-mini-board>div{border-radius:6px;background:var(--wv-panel);padding:5px;display:grid;align-content:start;gap:5px;}
.rfwv .wv-mini-board b{height:5px;width:65%;background:var(--preview-accent);opacity:.7;border-radius:3px;}
.rfwv .wv-mini-board i{height:17px;border:1px solid var(--wv-line);background:var(--wv-bg);border-radius:4px;}
.rfwv .wv-mini-gantt{display:grid;grid-template-columns:27% 1fr;padding:0;}
.rfwv .wv-mini-gantt aside{padding:12px 6px;border-right:1px solid var(--wv-line);display:grid;align-content:start;gap:15px;}
.rfwv .wv-mini-gantt aside i{height:5px;background:var(--wv-line);border-radius:4px;}
.rfwv .wv-mini-gantt .wv-mini-gantt-plot{position:relative;background:repeating-linear-gradient(to right,var(--wv-line) 0 1px,transparent 1px 12.5%),repeating-linear-gradient(to bottom,var(--wv-line) 0 1px,transparent 1px 20px);}
.rfwv .wv-mini-gantt .wv-mini-gantt-plot i{position:absolute;height:10px;border-radius:4px;background:var(--preview-accent);}
.rfwv .wv-mini-gantt .wv-mini-gantt-plot:after{content:'';position:absolute;left:46%;inset-block:0;width:2px;background:#17a673;}
.rfwv .wv-mini-calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-template-rows:repeat(4,1fr);gap:3px;padding:7px;}
.rfwv .wv-mini-calendar i{border:1px solid var(--wv-line);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:8px;color:var(--wv-muted);}
.rfwv .wv-mini-calendar i:nth-child(4n+2){background:color-mix(in srgb,var(--preview-accent) 17%,var(--wv-bg));color:var(--preview-accent);}
.rfwv .wv-mini-table{display:grid;gap:0;padding:0;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(5,1fr);}
.rfwv .wv-mini-table i{border-right:1px solid var(--wv-line);border-bottom:1px solid var(--wv-line);display:flex;align-items:center;padding:3px;}
.rfwv .wv-mini-table i:nth-child(-n+4){background:color-mix(in srgb,var(--preview-accent) 15%,var(--wv-bg));}
.rfwv .wv-mini-table i:after{content:'';width:70%;height:4px;background:var(--wv-line);border-radius:3px;}
.rfwv .wv-mini-metrics{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;}
.rfwv .wv-mini-metrics>i{height:30px;background:var(--wv-panel);border:1px solid var(--wv-line);border-radius:5px;}
.rfwv .wv-mini-chart{display:flex;align-items:flex-end;gap:9px;padding:10px 16px 7px;background:repeating-linear-gradient(to bottom,var(--wv-bg) 0 22px,var(--wv-line) 22px 23px);}
.rfwv .wv-mini-chart i{flex:1 1 0;background:var(--preview-accent);border-radius:4px 4px 0 0;min-width:0;}
.rfwv .wv-mini-donut{width:66px;height:66px;border-radius:100%;background:conic-gradient(var(--preview-accent) 0 43%,#34a68b 43% 70%,#e4ac4e 70% 83%,var(--wv-line) 83%);position:relative;flex:none;}
.rfwv .wv-mini-donut:after{content:'';position:absolute;inset:17px;background:var(--wv-bg);border-radius:100%;}
.rfwv .wv-mini-split{display:flex;align-items:center;gap:12px;}
.rfwv .wv-mini-split .wv-mini-lines{flex:1;}
.rfwv .wv-mini-feed{display:grid;gap:7px;align-content:center;}
.rfwv .wv-mini-feed>div{display:flex;align-items:center;gap:7px;}
.rfwv .wv-mini-feed b{height:17px;width:17px;flex:none;background:color-mix(in srgb,var(--preview-accent) 22%,var(--wv-bg));border-radius:50%;}
.rfwv .wv-mini-feed i{height:7px;border-radius:8px;background:var(--wv-line);flex:1;}
.rfwv .wv-mini-feed em{height:6px;width:27%;border-radius:5px;background:var(--preview-accent);opacity:.7;}
.rfwv .wv-mini-thumbs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;}
.rfwv .wv-mini-thumbs>span{display:grid;place-items:center;border-radius:6px;border:1px solid var(--wv-line);background:var(--wv-panel);color:var(--preview-accent);}
.rfwv .wv-mini-form{display:grid;align-content:center;gap:6px;}
.rfwv .wv-mini-form b{height:5px;width:36%;background:var(--wv-line);border-radius:5px;}
.rfwv .wv-mini-form i{height:15px;border:1px solid var(--wv-line);border-radius:5px;}
.rfwv .wv-mini-form em{height:12px;width:36%;background:var(--preview-accent);border-radius:6px;}
.rfwv .wv-mini-flow{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:1fr 1fr 1fr;align-items:center;justify-items:center;background-image:radial-gradient(var(--wv-line) 1px,transparent 1px);background-size:10px 10px;}
.rfwv .wv-mini-flow b{width:70%;height:17px;border-radius:5px;background:var(--preview-accent);grid-column:2;grid-row:1;z-index:1;}
.rfwv .wv-mini-flow i{width:80%;height:16px;background:var(--wv-bg);border:1px solid var(--preview-accent);border-radius:5px;grid-row:3;z-index:1;}
.rfwv .wv-mini-flow:before{content:'';position:absolute;top:28%;bottom:25%;width:1px;background:var(--preview-accent);left:50%;}
.rfwv .wv-mini-flow:after{content:'';position:absolute;top:51%;left:17%;right:17%;bottom:25%;border:1px solid var(--preview-accent);border-bottom:0;border-radius:4px;}
.rfwv .wv-mini-map{background:repeating-linear-gradient(90deg,transparent 0 23%,var(--wv-line) 23% 24%),repeating-linear-gradient(0deg,transparent 0 23%,var(--wv-line) 23% 24%);}
.rfwv .wv-mini-map svg{position:absolute;color:var(--preview-accent);}
.rfwv .wv-mini-browser{display:grid;grid-template-rows:13px 1fr;gap:7px;}
.rfwv .wv-mini-browser>div:first-child{background:var(--wv-panel);border:1px solid var(--wv-line);border-radius:6px;}
.rfwv .wv-mini-browser>div:last-child{display:grid;place-items:center;background:var(--wv-panel);color:var(--preview-accent);border-radius:6px;}
.rfwv .wv-mini-note{display:grid;grid-template-columns:repeat(3,1fr);align-items:center;justify-items:center;gap:7px;background-image:radial-gradient(var(--wv-line) 1px,transparent 1px);background-size:9px 9px;}
.rfwv .wv-mini-note i{width:80%;height:50px;background:color-mix(in srgb,var(--preview-accent) 26%,var(--wv-bg));border:1px solid var(--wv-line);border-radius:4px;transform:rotate(-4deg);}
.rfwv .wv-mini-note i:nth-child(2){transform:rotate(5deg);}
.rfwv .wv-gantt-shell{border:1px solid var(--wv-line);border-radius:20px;overflow:hidden;min-width:0;}
.rfwv .wv-gantt-toolbar{display:flex;align-items:center;gap:7px;flex-wrap:wrap;justify-content:space-between;}
.rfwv .wv-gantt-toolbar .wv-field{width:auto;min-height:40px;font-size:12px;padding:8px 12px;}
.rfwv .wv-gantt-toolbar .wv-btn{min-height:40px;padding:8px 12px;}
.rfwv .wv-gantt-legend{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--wv-muted);}
.rfwv .wv-gantt-legend>span{display:inline-flex;align-items:center;gap:6px;}
.rfwv .wv-gantt-scroll{overflow:auto;overscroll-behavior:contain;max-height:min(68dvh,680px); min-height:150px;scrollbar-width:thin;scrollbar-color:var(--wv-line) transparent;}
.rfwv .wv-gantt-grid{--task-col:235px;width:max-content;min-width:100%;}
.rfwv .wv-gantt-head{position:sticky;top:0;z-index:8;background:var(--wv-bg);display:flex;}
.rfwv .wv-gantt-left{width:var(--task-col);flex:0 0 var(--task-col);position:sticky;left:0;z-index:3;background:var(--wv-bg);border-right:1px solid var(--wv-line);min-width:0;box-shadow:4px 0 6px -5px #0004;}
.rfwv .wv-gantt-head .wv-gantt-left{z-index:10;background:var(--wv-panel);display:flex;align-items:flex-end;padding:9px 12px;font-size:12px;font-weight:700;border-bottom:1px solid var(--wv-line);}
.rfwv .wv-gantt-top{position:relative;flex:none;background:var(--wv-panel);border-bottom:1px solid var(--wv-line);min-width:0;}
.rfwv .wv-gantt-band{display:flex;align-items:stretch;height:30px;border-bottom:1px solid var(--wv-line);}
.rfwv .wv-gantt-band:last-child{border:0;height:23px;}
.rfwv .wv-gantt-band>div{display:flex;align-items:center;justify-content:center;flex:none;border-right:1px solid var(--wv-line);min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:10px;font-weight:600;color:var(--wv-muted);}
.rfwv .wv-gantt-band.wv-q>div{background:color-mix(in srgb,var(--quarter-color) 14%,var(--wv-panel));color:var(--wv-ink);font-size:11px;font-weight:700;}
.rfwv .wv-gantt-band.wv-m>div{color:var(--wv-ink);font-size:11px;}
.rfwv .wv-gantt-row{display:flex;min-height:49px;border-bottom:1px solid var(--wv-line);}
.rfwv .wv-gantt-row:last-child{border-bottom:none;}
.rfwv .wv-gantt-row .wv-gantt-left{padding:7px 11px;display:flex;flex-direction:column;justify-content:center;gap:3px;}
.rfwv .wv-gantt-title{font-size:12px!important;font-weight:650!important;line-height:1.35;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.rfwv .wv-gantt-sub{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;color:var(--wv-muted);}
.rfwv .wv-gantt-plot{position:relative;flex:none;min-height:100%;background-color:var(--wv-bg);overflow:hidden;}
.rfwv .wv-gantt-plot.wv-group-plot{background-color:var(--wv-panel);}
.rfwv .wv-gantt-group-row{min-height:32px;}
.rfwv .wv-gantt-group-row .wv-gantt-left{background:var(--wv-panel);padding:6px 10px;}
.rfwv .wv-gantt-group-label{display:flex;align-items:center;gap:6px;min-width:0;font-size:11px;font-weight:700;}
.rfwv .wv-gantt-group-label span:nth-child(2){white-space:nowrap;text-overflow:ellipsis;overflow:hidden;}
.rfwv .wv-gantt-today{position:absolute;top:0;bottom:0;width:2px;background:#18a875;z-index:2;pointer-events:none;}
.rfwv .wv-gantt-today-label{position:absolute;z-index:4;top:1px;color:#fff;background:#159b6e;font-size:9px;font-weight:700;border-radius:5px;padding:2px 5px;white-space:nowrap;transform:translateX(-50%);pointer-events:none;}
.rfwv .wv-gantt-bar{position:absolute;top:50%;transform:translateY(-50%);height:25px;min-width:3px;display:flex;align-items:center;justify-content:flex-start;padding:0 7px;border:1px solid rgba(0,0,0,.06);border-radius:5px!important;background:var(--bar-color);color:white!important;font-size:10px!important;font-weight:650!important;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:left;z-index:1;transition:filter .15s;}

.rfwv .wv-gantt-bar>span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}
.rfwv .wv-gantt-diamond{position:absolute;top:50%;width:13px;height:13px;padding:0;border:1px solid rgba(0,0,0,.1);background:var(--bar-color);transform:translate(-50%,-50%) rotate(45deg);border-radius:3px!important;z-index:3;}
.rfwv .wv-gantt-diamond:after{content:'';position:absolute;inset:-8px;}
.rfwv .wv-gantt-empty{display:flex;align-items:center;justify-content:flex-start;width:min(320px,100%);padding:20px 12px;text-align:left;color:var(--wv-muted);font-size:12px;}
.rfwv .wv-gantt-bottom{padding:10px 14px;border-top:1px solid var(--wv-line);font-size:11px;color:var(--wv-muted);display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;background:var(--wv-panel);}
.rfwv .wv-cal{gap:3px;}
.rfwv .wv-day{min-height:90px;padding:7px;align-items:stretch;overflow:hidden;}
.rfwv .wv-cal-event{padding:3px 5px;border-left:2px solid var(--event-color);background:color-mix(in srgb,var(--event-color) 13%,var(--wv-bg));color:var(--wv-ink);border-radius:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:10px;}
.rfwv .wv-cal-dots{display:none!important;}
.rfwv .wv-day[data-today=true]>strong{background:var(--wv-accent);color:#fff!important;width:24px;height:24px;display:grid;place-items:center;border-radius:50%;}
.rfwv .wv-analysis-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px;}
.rfwv .wv-analysis-panel{min-width:0;padding:16px;border:1px solid var(--wv-line);border-radius:20px;background:var(--wv-bg);}
.rfwv .wv-chart-columns{display:flex;gap:10px;align-items:stretch;height:210px;margin-top:14px;}
.rfwv .wv-chart-column{display:flex;flex:1 1 0;min-width:0;flex-direction:column;justify-content:flex-end;align-items:center;gap:5px;}
.rfwv .wv-chart-column-track{height:155px;width:100%;max-width:54px;position:relative;border-radius:8px 8px 5px 5px;background:var(--wv-panel);display:flex;align-items:flex-end;}
.rfwv .wv-chart-column-fill{width:100%;border-radius:7px 7px 4px 4px;transition:height .24s ease;}
.rfwv .wv-chart-label{font-size:10px;text-align:center;color:var(--wv-muted);overflow-wrap:anywhere;}
.rfwv .wv-chart-donut{position:relative;width:min(160px,65%);aspect-ratio:1/1;border-radius:50%;flex:none;}
.rfwv .wv-chart-donut-center{position:absolute;inset:22%;border-radius:50%;background:var(--wv-bg);display:grid;place-content:center;text-align:center;font-size:20px;font-weight:700;}
.rfwv .wv-chart-donut-center span{font-size:10px;font-weight:500;color:var(--wv-muted);}
.rfwv .wv-chart-legend{display:grid;gap:10px;min-width:0;flex:1;}
.rfwv .wv-chart-legend>div{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--wv-muted);}
.rfwv .wv-chart-legend strong{margin-left:auto;color:var(--wv-ink);}
.rfwv .wv-tree-scroll{overflow:auto;border:1px solid var(--wv-line);border-radius:20px;padding:24px 14px;background:radial-gradient(var(--wv-line) 1px,transparent 1px);background-size:16px 16px;}
.rfwv .wv-tree-inner{width:max-content;min-width:100%;display:flex;flex-direction:column;align-items:center;}
.rfwv .wv-tree-root{max-width:260px;min-width:180px;padding:12px 17px;border:1px solid var(--wv-line);background:#3d5875;color:#fff;text-align:center;border-radius:15px;overflow-wrap:anywhere;}
.rfwv .wv-tree-stem{height:20px;background:var(--wv-muted);width:1px;}
.rfwv .wv-tree-branches{display:flex;gap:12px;align-items:flex-start;}
.rfwv .wv-tree-branch{width:185px;position:relative;padding-top:20px;}
.rfwv .wv-tree-branch:before{content:'';position:absolute;top:0;left:-6px;right:-6px;border-top:1px solid var(--wv-muted);}
.rfwv .wv-tree-branch:first-child:before{left:50%;}
.rfwv .wv-tree-branch:last-child:before{right:50%;}
.rfwv .wv-tree-branch:after{content:'';position:absolute;top:0;height:20px;left:50%;border-left:1px solid var(--wv-muted);}
.rfwv .wv-tree-node{width:100%;display:flex;align-items:center;justify-content:space-between;gap:5px;background:var(--wv-bg);border:1px solid var(--wv-line);border-top:3px solid var(--node-color);border-radius:13px!important;min-height:45px;font-size:12px!important;font-weight:650!important;padding:7px 10px;text-align:left;}
.rfwv .wv-tree-children{padding-top:12px;margin-left:16px;border-left:1px solid var(--wv-line);display:grid;gap:6px;}
.rfwv .wv-tree-child{position:relative;padding:8px 10px;margin-left:12px;border:1px solid var(--wv-line);background:var(--wv-bg);border-radius:10px!important;text-align:left;font-size:11px!important;overflow-wrap:anywhere;}
.rfwv .wv-tree-child:before{content:'';width:12px;position:absolute;left:-13px;top:50%;border-top:1px solid var(--wv-line);}
.rfwv .wv-team-photo{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;flex:none;background:var(--wv-active);color:var(--wv-accent);font-weight:700;font-size:14px;overflow:hidden;}
.rfwv .wv-team-photo img{width:100%;height:100%;object-fit:cover;}
.rfwv .wv-workload-meter{display:flex;height:11px;border-radius:999px;overflow:hidden;background:var(--wv-panel);}
.rfwv .wv-workload-meter i{min-width:0;flex:none;}
.rfwv .wv-sheet-table{border-collapse:collapse;}
.rfwv .wv-sheet-table th,.rfwv .wv-sheet-table td{border:1px solid var(--wv-line);}
.rfwv .wv-sheet-table td{padding:0!important;}
.rfwv .wv-sheet-table input{display:block;width:100%;min-height:37px;padding:7px 9px;font-size:12px!important;border:0;border-radius:0!important;background:var(--wv-bg);color:var(--wv-ink);}
.rfwv .wv-sheet-table input:focus,.rfwv .wv-sheet-table input:focus-visible{outline:none!important;box-shadow:inset 0 0 0 1.5px var(--wv-accent)!important;background:color-mix(in srgb,var(--wv-accent) 5%,var(--wv-bg));}
.rfwv .wv-sheet-table input:disabled{opacity:.7;}
.rfwv .wv-picker[data-compact=true] .wv-picker-grid{display:flex;flex-direction:column;}
.rfwv .wv-picker[data-compact=true] .wv-picker-list,.rfwv .wv-picker[data-compact=true] .wv-detail{flex:1;min-height:0;border:0;}
.rfwv .wv-picker[data-compact=true][data-detail=false] .wv-detail,.rfwv .wv-picker[data-compact=true][data-detail=true] .wv-picker-list{display:none;}
.rfwv .wv-picker[data-compact=true] .wv-picker-back{display:grid;}
.rfwv .wv-picker[data-compact=true] .wv-picker-item{min-height:44px;}
.rfwv .wv-picker[data-compact=true] .wv-picker-input input{font-size:16px;}
.rfwv .wv-gantt-unscheduled{display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:8px 10px;border-bottom:1px solid var(--wv-line);}
.rfwv .wv-gantt-unscheduled:last-child{border-bottom:none;}
.rfwv .wv-gantt-unscheduled .wv-btn{min-height:34px;padding:5px 11px;font-size:12px;}
.rfwv .wv-view-options{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.rfwv .wv-view-options .wv-btn{min-height:38px;padding:8px 10px;font-size:13px;}
.rfwv .wv-view-options .wv-wide-action{grid-column:1/-1;}

.rfwv .wv-sheet-table tbody th{position:sticky;left:0;z-index:2;width:38px;background:var(--wv-panel);text-align:right;}
@container rfwv (max-width:540px){.rfwv .wv-gantt-grid{--task-col:154px;}.rfwv .wv-gantt-head .wv-gantt-left,.rfwv .wv-gantt-row .wv-gantt-left{padding-inline:7px;}.rfwv .wv-gantt-title{font-size:11px!important;}.rfwv .wv-day{min-height:55px;padding:4px;}.rfwv .wv-cal-event{display:none;}.rfwv .wv-cal-dots{display:flex!important;}.rfwv .wv-chart-columns{gap:5px;}.rfwv .wv-tree-scroll{padding:14px 10px;}}
@media(prefers-reduced-motion:reduce){.rfwv .wv-content-enter,.rfwv .wv-detail-content{animation:none!important;}.rfwv .wv-btn,.rfwv .wv-icon-button,.rfwv .wv-chart-column-fill{transition:none!important;}}


.rfwv :is(.wv-search,.wv-picker-input){border-radius:9999px;min-height:44px;padding:0 14px;gap:10px;background:var(--wv-panel);box-sizing:border-box;}
.rfwv :is(.wv-search,.wv-picker-input):focus-within{border-color:var(--wv-muted);box-shadow:0 0 0 2px color-mix(in srgb,var(--wv-muted) 15%,transparent);}
.rfwv :is(.wv-search,.wv-picker-input) input{min-width:0;flex:1;min-height:40px;font-size:14px;color:var(--wv-ink);appearance:none;}
.rfwv :is(.wv-search,.wv-picker-input) input::-webkit-search-cancel-button{display:none;}
.rfwv :is(.wv-search,.wv-picker-input) input::placeholder{color:var(--wv-muted);}
.rfwv :is(.wv-search,.wv-picker-input) input:disabled{cursor:not-allowed;}
.rfwv .wv-picker-input button{width:30px;height:30px;flex-shrink:0;border-radius:9999px;}
@media(max-width:639px){.rfwv :is(.wv-search,.wv-picker-input) input{font-size:16px;}}
/* View picker sizing does not depend on the surrounding workspace container. */
.rfwv .wv-picker{color-scheme:light;}
.dark .rfwv .wv-picker,.rfwv.rfwv-dark .wv-picker{color-scheme:dark;}
.rfwv .wv-picker :is(.wv-picker-scroller,.wv-detail-content){
  scrollbar-width:thin;scrollbar-color:var(--wv-line) transparent;
  scrollbar-gutter:stable;min-height:0;
}
.rfwv .wv-picker :is(.wv-picker-scroller,.wv-detail-content)::-webkit-scrollbar{width:6px;height:6px;}
.rfwv .wv-picker :is(.wv-picker-scroller,.wv-detail-content)::-webkit-scrollbar-track{background:transparent;}
.rfwv .wv-picker :is(.wv-picker-scroller,.wv-detail-content)::-webkit-scrollbar-thumb{background:var(--wv-line);border-radius:999px;}
.rfwv .wv-picker[data-compact=false] .wv-picker-grid{grid-template-columns:minmax(0,218px) minmax(0,1fr);}
.rfwv .wv-picker[data-compact=true]{border-radius:24px;}
.rfwv .wv-picker[data-compact=true] .wv-pop-head{padding:10px 14px;}
.rfwv .wv-picker[data-compact=true] .wv-picker-search{padding:10px 12px 6px;gap:7px;}
.rfwv .wv-picker[data-compact=true] .wv-picker-item{min-height:44px;padding:5px 9px;gap:10px;}
.rfwv .wv-picker[data-compact=true] .wv-picker-item-name{font-size:14px;}
.rfwv .wv-picker[data-compact=true] .wv-picker-group{margin:4px 0 8px;}
.rfwv .wv-picker[data-compact=true] .wv-picker-tools{padding:6px 10px max(6px,env(safe-area-inset-bottom));gap:5px;}
.rfwv .wv-picker[data-compact=true] .wv-picker-tools button{flex:1 1 0;min-width:0;font-size:12px;padding:5px 3px;}
.rfwv .wv-picker[data-compact=true] .wv-picker-footer{flex-wrap:wrap;}
.rfwv .wv-picker[data-compact=true] .wv-picker-footer .wv-btn{flex:1 1 auto;white-space:normal;}
@media(max-height:420px){
  .rfwv .wv-picker .wv-pop-head{padding-block:5px;}
  .rfwv .wv-picker .wv-picker-search{padding-block:5px;}
  .rfwv .wv-picker .wv-picker-tools{padding-block:3px;}
}
@container rfwv (max-width:420px){.rfwv .wv-card{border-radius:24px;}.rfwv .wv-field,.rfwv .wv-textarea,.rfwv .wv-search input{font-size:16px;}}

/* ResearchFlow compact view system — matches the project workspace pills and surfaces. */
:where(.rf-existing-icon){display:inline-grid;}
.rfwv{--wv-radius:24px;--wv-panel:#fafafa;--wv-active:#edf2f6;--wv-hover:#f4f4f5;}
.dark .rfwv,.rfwv.rfwv-dark{--wv-panel:#222225;--wv-active:#303b47;--wv-hover:#2b2b2e;}
.rf-view-active{background:#3d5875!important;color:#fff!important;}
.rf-view-active .rf-view-tab,.rf-view-active [data-rf-tab-menu],.rf-view-active .rf-existing-icon{color:#fff!important;}
.dark .rf-view-active{background:#4b6582!important;}
.rf-view-active .rf-wv-tab-label{color:#fff;}
.rf-wv-nav-scroll{min-width:0;flex:1 1 auto;}
.rf-wv-nav-controls{flex:0 0 auto;}
.rfwv .wv-content-enter{padding:clamp(12px,2vw,20px);}
.rfwv .wv-header{align-items:center;gap:10px;padding-bottom:14px;margin-bottom:15px;border-bottom:1px solid var(--wv-line);}
.rfwv .wv-header .wv-heading{align-items:center;}
.rfwv .wv-heading>div{min-width:0;}
.rfwv .wv-heading h2{font-size:clamp(18px,2vw,21px);line-height:1.3;}
.rfwv .wv-scope{flex:none;font-weight:600;color:var(--wv-muted);}
.rfwv .wv-card,.rfwv .wv-analysis-panel{border-radius:var(--wv-radius);box-shadow:0 1px 2px rgb(24 24 27 / .025);}
.rfwv .wv-analysis-panel{padding:14px;}
.rfwv .wv-stack{gap:12px;}
.rfwv .wv-row{border-radius:20px;gap:10px;padding:11px 12px;}
.rfwv .wv-row-main{flex:1 1 105px;}
.rfwv .wv-row-main h3,.rfwv .wv-text-button{font-size:14px;line-height:1.45;}

.rfwv .wv-btn{min-height:42px;font-size:13px;padding:9px 15px;gap:7px;}
.rfwv .wv-icon-button{width:38px;height:38px;border:1px solid var(--wv-line);background:var(--wv-bg);}
.rfwv .wv-chip{white-space:nowrap;font-size:11px;min-height:25px;padding:5px 9px;}
.rfwv .wv-toolbar{display:flex;align-items:center;gap:8px;padding:7px;border:1px solid var(--wv-line);border-radius:999px;background:var(--wv-bg);min-width:0;}
.rfwv .wv-toolbar .wv-search{flex:1 1 0;min-width:0;border-color:transparent;}
.rfwv .wv-toolbar>.wv-chip{margin-right:5px;}
.rfwv .wv-toolbar>.wv-btn{flex:0 0 auto;white-space:nowrap;}
.rfwv .wv-filter-active{background:var(--wv-active);border-color:var(--wv-accent);}
.rfwv .wv-filter-panel{padding:12px;border:1px solid var(--wv-line);border-radius:22px;background:var(--wv-bg);animation:wv-enter .16s ease;}
.rfwv .wv-filter-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}
.rfwv .wv-filter-grid label{min-width:0;}
.rfwv .wv-filter-footer{display:flex;justify-content:flex-end;gap:8px;margin-top:12px;}
.rfwv .wv-result-heading{padding:2px 3px;margin:0;}
.rfwv .wv-result-heading h3{font-size:15px;}
.rfwv .wv-count{display:inline-flex;align-items:center;justify-content:center;min-width:21px;height:21px;padding:0 6px;border-radius:999px;background:var(--wv-active);color:var(--wv-ink);font-size:11px;font-weight:700;flex:none;font-variant-numeric:tabular-nums;}
.rfwv .wv-up{transform:rotate(180deg);}
.rfwv .wv-status-dot{display:inline-block;width:8px;height:8px;border-radius:50%;flex:none;}
.rfwv .wv-status{border:0;background:var(--wv-panel);color:var(--wv-muted);}
.rfwv .wv-status[data-status=completed]{color:#087f5b;background:#e8f8f0;}
.rfwv .wv-status[data-status=in_progress]{color:#1769ad;background:#eff6ff;}
.rfwv .wv-status[data-status=blocked]{color:#be3653;background:#fff0f2;}
.dark .rfwv .wv-status[data-status=completed],.rfwv.rfwv-dark .wv-status[data-status=completed]{color:#7edcb0;background:#153b2d;}
.dark .rfwv .wv-status[data-status=in_progress],.rfwv.rfwv-dark .wv-status[data-status=in_progress]{color:#a0ccff;background:#20344c;}
.dark .rfwv .wv-status[data-status=blocked],.rfwv.rfwv-dark .wv-status[data-status=blocked]{color:#fda4af;background:#442531;}
.rfwv .wv-task-meta{display:flex;flex-wrap:wrap;gap:5px 12px;margin-top:4px;font-size:12px;line-height:1.4;color:var(--wv-muted);}
.rfwv :is(.wv-task-meta>span,.wv-inline-meta,.wv-priority,.wv-leader){display:inline-flex;align-items:center;gap:6px;min-width:0;overflow-wrap:anywhere;}
.rfwv .wv-priority{text-transform:capitalize;color:var(--wv-muted);font-size:12px;}
.rfwv .wv-priority[data-priority=urgent],.rfwv .wv-overdue{color:var(--wv-danger)!important;}
.rfwv .wv-priority[data-priority=high],.rfwv .wv-leader{color:#b47816;}
.dark .rfwv :is(.wv-priority[data-priority=high],.wv-leader),.rfwv.rfwv-dark :is(.wv-priority[data-priority=high],.wv-leader){color:#fbbf24;}
.rfwv .wv-priority[data-priority=medium]{color:#3975c9;}
.dark .rfwv .wv-priority[data-priority=medium],.rfwv.rfwv-dark .wv-priority[data-priority=medium]{color:#93c5fd;}
.rfwv .wv-table-shell{border:1px solid var(--wv-line);border-radius:22px;}
.rfwv .wv-table-title{display:flex;align-items:center;gap:9px;min-width:0;}
.rfwv .wv-table-title .wv-text-button{min-width:0;flex:1;}
.rfwv .wv-responsive-table{min-width:650px;}
.rfwv .wv-responsive-table th{font-size:12px;font-weight:650;}
.rfwv .wv-responsive-table td{padding:12px 10px;}

.rfwv .wv-pagination,.rfwv .wv-more-rows{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:5px 0;}
.rfwv .wv-more-rows{justify-content:center;}
.rfwv .wv-board-scroll{display:flex;gap:10px;align-items:stretch;padding:1px 1px 8px;scroll-snap-type:x proximity;}
.rfwv .wv-board-col{min-width:245px;flex:1 0 245px;border-radius:22px;padding:10px;scroll-snap-align:start;}
.rfwv .wv-board-heading{display:flex;align-items:center;gap:8px;padding:5px 3px 8px;}
.rfwv .wv-board-heading h3{flex:1;}
.rfwv .wv-task-card{border-radius:18px;padding:12px;margin-top:7px;display:grid;gap:8px;}
.rfwv .wv-task-card .wv-task-meta{flex-direction:column;align-items:flex-start;gap:6px;margin:0;}
.rfwv .wv-task-card .rf-workspace-select-trigger{min-height:38px;font-size:12px;}
.rfwv .wv-board-more{margin-top:9px;width:100%;}
.rfwv .wv-board-empty{padding:18px 10px;border:1px dashed var(--wv-line);border-radius:14px;font-size:12px;text-align:center;color:var(--wv-muted);}
.rfwv .wv-stat{display:flex;align-items:center;gap:10px;padding:13px;background:var(--wv-bg);border-radius:22px;}
.rfwv .wv-stat strong{font-size:23px;line-height:1.2;margin-top:2px;font-variant-numeric:tabular-nums;}
.rfwv .wv-stat .wv-row-main{flex:1;}
.rfwv .wv-progress-value{font-size:26px;font-weight:700;color:var(--wv-good);font-variant-numeric:tabular-nums;}
.rfwv .wv-completion-panel .wv-bar{height:11px;margin-top:12px;}
.rfwv .wv-panel-title{margin-bottom:14px;}
.rfwv .wv-detail-list{display:grid;margin-top:10px;}
.rfwv .wv-detail-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--wv-line);font-size:12px;}
.rfwv .wv-detail-row>span{display:flex;align-items:center;gap:7px;color:var(--wv-muted);min-width:0;}
.rfwv .wv-detail-row strong{max-width:58%;text-align:right;overflow-wrap:anywhere;font-weight:650;}
.rfwv .wv-member-card .wv-heading{flex:initial;align-items:center;}
.rfwv .wv-team-photo{width:40px;height:40px;}
.rfwv .wv-gallery-card{display:grid;gap:12px;align-content:start;}
.rfwv .wv-gallery-card .wv-heading{align-items:center;min-height:48px;}
.rfwv .wv-gallery-card h3{overflow-wrap:anywhere;}
.rfwv .wv-gallery-open{width:100%;}
.rfwv .wv-timeline{display:grid;gap:10px;}
.rfwv .wv-timeline[style*="border-left"]>div{position:relative;}
.rfwv .wv-timeline[style*="border-left"]>div:before{content:"";position:absolute;left:-17px;top:6px;width:8px;height:8px;background:var(--wv-accent);border-radius:50%;box-shadow:0 0 0 3px var(--wv-bg);}
.rfwv .wv-activity-row{align-items:flex-start;}
.rfwv .wv-activity-row .wv-inline-meta{margin-top:5px;}
.rfwv .wv-empty{padding:25px 14px;border:1px dashed var(--wv-line);background:var(--wv-panel);border-radius:22px;}
.rfwv .wv-empty-icon{display:grid;place-items:center;width:46px;height:46px;margin:0 auto 10px;background:var(--wv-bg);border:1px solid var(--wv-line);border-radius:50%;color:var(--wv-muted);}
.rfwv .wv-empty-icon svg,.rfwv .wv-empty-icon .rf-existing-icon{margin:0!important;}
.rfwv .wv-view-loading{display:flex;align-items:center;justify-content:center;gap:10px;min-height:90px;color:var(--wv-muted);font-size:13px;}
.rfwv .wv-label{font-size:12px;}
.rfwv .wv-picker-item{border-radius:999px;min-height:44px;padding:6px 9px;}
.rfwv .wv-picker-item[aria-pressed=true]{background:var(--wv-active);font-weight:700;color:var(--wv-ink);}
.rfwv .wv-added{display:inline-flex;align-items:center;gap:3px;color:var(--wv-good);font-size:10px;}
.rfwv .wv-picker-selected-mark{transform:rotate(-90deg);}
.rfwv .wv-day{border-radius:13px;}
.dark .rfwv .wv-day[data-today=true]>strong,.rfwv.rfwv-dark .wv-day[data-today=true]>strong{color:#18181b!important;}
.rfwv .wv-cal-event{border-radius:7px;}
@container rfwv (min-width:750px){.rfwv .wv-filter-grid{grid-template-columns:repeat(4,minmax(0,1fr));}.rfwv .wv-analysis-panel{padding:17px;}}
@container rfwv (max-width:600px){.rfwv .wv-responsive-table{min-width:0;display:block;}.rfwv .wv-responsive-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);}.rfwv .wv-responsive-table tbody{display:grid;gap:9px;}.rfwv .wv-responsive-table tr{display:grid;grid-template-columns:1fr 1fr;gap:0;border:1px solid var(--wv-line);border-radius:20px;padding:6px 10px;}.rfwv .wv-responsive-table td{display:grid;gap:3px;padding:8px 6px;border:0;min-width:0;overflow-wrap:anywhere;}.rfwv .wv-responsive-table td:before{content:attr(data-label);font-size:10px;color:var(--wv-muted);}.rfwv .wv-responsive-table td:first-child{grid-column:1/-1;border-bottom:1px solid var(--wv-line);}.rfwv .wv-responsive-table td:first-child:before{display:none;}.rfwv .wv-responsive-table .wv-chip{justify-self:start;}.rfwv .wv-table-shell{border:0;}.rfwv .wv-board-col{min-width:226px;flex-basis:226px;}.rfwv .wv-board-scroll{scroll-snap-type:x mandatory;}}
@container rfwv (max-width:420px){.rfwv .wv-content-enter{padding:12px;}.rfwv .wv-header .wv-heading{flex-basis:100%;}.rfwv .wv-header{padding-bottom:10px;margin-bottom:12px;}.rfwv .wv-scope{margin-left:0;}.rfwv .wv-toolbar{padding:5px;gap:5px;}.rfwv .wv-toolbar>.wv-btn{font-size:11px;padding:8px 10px;gap:5px;}.rfwv .wv-toolbar>.wv-chip{font-size:10px;padding:4px 6px;margin-right:0;}.rfwv .wv-toolbar .wv-search{padding:0 9px;gap:5px;}.rfwv .wv-toolbar .wv-search input{font-size:16px;}.rfwv .wv-stat{padding:10px;gap:7px;}.rfwv .wv-stat strong{font-size:20px;}.rfwv .wv-stat .wv-muted{font-size:11px;}.rfwv .wv-task-row{flex-wrap:wrap;}.rfwv .wv-task-row .wv-row-main{flex-basis:60%;}.rfwv .wv-task-row .wv-status{margin-left:42px;}.rfwv .wv-detail-row{gap:6px;font-size:11px;}.rfwv .wv-filter-panel{padding:10px;}}
/* Workspace UI parity: local, responsive and theme-aware. */
.rfwv{--wv-radius:30px;}
.rfwv :is(.wv-card,.wv-analysis-panel,.wv-board-col,.wv-table-shell,.wv-filter-panel,.wv-toolbar,.wv-dialog,.wv-picker){border-radius:var(--wv-radius);}
.rfwv :is(.wv-row,.wv-task-card,.wv-gallery-card,.wv-stat,.wv-empty){border-radius:24px;}
.rfwv :is(.wv-btn,.wv-icon-button,.wv-chip,.wv-field,.wv-search,.rf-workspace-select-trigger){border-radius:999px;}
.rfwv .wv-textarea{border-radius:22px;}


.rfwv .wv-action-rabbit{display:inline-flex;flex:none;align-items:center;justify-content:center;line-height:1;color:inherit;}
.rfwv :is(button,[role=button]):has(.wv-action-rabbit){opacity:1!important;cursor:wait;}
.rfwv .wv-danger:has(.wv-action-rabbit){color:var(--wv-danger);}
.rfwv .wv-view-loading{width:100%;min-height:clamp(230px,40vh,400px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;border:1px solid var(--wv-line);border-radius:var(--wv-radius);background:var(--wv-bg);color:var(--wv-ink);font-size:14px;font-weight:600;padding:24px;text-align:center;}
.rfwv .wv-view-loading .rf-running-rabbit-speed{display:none;}
.rfwv .wv-moving-status{display:flex;justify-content:center;align-items:center;gap:7px;min-height:38px;padding:6px 10px;border:1px solid var(--wv-line);border-radius:999px;color:var(--wv-ink);font-size:12px;}
.rfwv .wv-collapse{display:grid;grid-template-rows:0fr;opacity:0;visibility:hidden;transition:grid-template-rows .3s ease-in-out,opacity .3s ease-in-out,visibility 0s .3s;min-width:0;}
.rfwv .wv-collapse[data-open=true]{grid-template-rows:1fr;opacity:1;visibility:visible;transition:grid-template-rows .3s ease-in-out,opacity .3s ease-in-out,visibility 0s;}
.rfwv .wv-collapse-inner{min-height:0;overflow:clip;}
.rfwv .wv-collapse .wv-filter-panel{animation:none;}
.rfwv .wv-board-col{min-width:245px;align-self:start;max-height:min(68vh,620px);overflow-y:auto;overscroll-behavior-y:contain;scrollbar-width:thin;}
.rfwv .wv-board-heading{position:sticky;top:-10px;z-index:1;background:var(--wv-panel);padding-top:10px;}
@container rfwv (max-width:480px){.rfwv{--wv-radius:24px;}.rfwv :is(.wv-row,.wv-task-card,.wv-gallery-card,.wv-stat){border-radius:20px;}.rfwv .wv-view-loading{min-height:245px;}.rfwv .wv-actions>*{max-width:100%;}.rfwv .wv-board-col{min-width:min(84cqw,270px);}}
@media(prefers-reduced-motion:reduce){.rfwv .wv-filter-panel{animation:none;}.rfwv .wv-collapse,.rfwv .wv-collapse[data-open=true]{transition:none;}}

/* Workspace polish — retain status/selection and keyboard focus, no hover-only design. */
.rfwv .wv-toolbar{border:0;padding:0;background:transparent;gap:10px;border-radius:999px;}
.rfwv .wv-toolbar .wv-search{border:1px solid var(--wv-line);min-height:44px;}
.rfwv .wv-toolbar>.wv-chip{margin:0;min-height:36px;padding:8px 12px;border-radius:999px;}
.rfwv :is(.wv-search,.wv-picker-input) input{background:transparent!important;border:0!important;border-radius:999px;box-shadow:none!important;outline:0;}
.rfwv :is(.wv-card,.wv-analysis-panel,.wv-dialog,.wv-picker,.wv-tree-scroll,.wv-gantt-shell,.wv-table-shell){border-radius:30px!important;}
.rfwv :is(.wv-row,.wv-task-card,.wv-preview,.wv-board-empty,.wv-empty,.wv-filter-panel,.wv-note){border-radius:24px;}
.rfwv .wv-tree-node,.rfwv .wv-tree-child{transform:none;}
.rfwv .wv-search input:focus-visible{outline:none!important;}
.rfwv .wv-tab-menu,.wv-tab-menu.rfwv{border-radius:24px!important;}
.rfwv :is(.wv-btn,.wv-icon-button,.wv-close,.wv-tile,.wv-picker-item,.wv-chip,.wv-field){border-radius:999px!important;}
.rfwv .wv-textarea,.rfwv canvas,.rfwv iframe{border-radius:24px!important;}
.rfwv .wv-cal-event{border-radius:999px;}
.rfwv .wv-unsaved-content{display:grid;gap:14px;}
.rfwv .wv-unsaved-content>p{font-size:14px;line-height:1.6;color:var(--wv-muted);}
.rfwv .wv-unsaved-content>.wv-btn{min-height:46px;width:100%;}
.rfwv .wv-unsaved-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.rfwv .wv-unsaved-actions>.wv-btn{padding-inline:9px;}
.rfwv .wv-mind-toolbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}
.rfwv .wv-mind-toolbar .wv-search{flex:1 1 200px;}
.rfwv .wv-mind-toolbar>.wv-actions{flex:0 0 auto;}
.rfwv .wv-tree-scroll{padding:26px 20px;background-color:var(--wv-panel);background-image:radial-gradient(color-mix(in srgb,var(--wv-muted) 22%,transparent) .75px,transparent .75px);background-size:20px 20px;min-width:0;}
.rfwv .wv-tree-inner{width:100%;min-width:0;}
.rfwv .wv-tree-root{display:flex;align-items:center;gap:12px;text-align:left;min-width:0;max-width:min(100%,350px);padding:14px 20px;background:var(--wv-bg);border:1px solid var(--wv-line);color:var(--wv-ink);border-radius:28px;box-shadow:0 2px 10px rgb(24 24 27 / .05);}
.rfwv .wv-tree-root strong{font-size:16px;line-height:1.3;overflow-wrap:anywhere;}
.rfwv .wv-tree-root>div{min-width:0;}
.rfwv .wv-tree-root p{font-size:12px;color:var(--wv-muted);margin-top:4px;}
.rfwv .wv-tree-root-icon{width:44px;height:44px;background:var(--wv-active);color:var(--wv-accent);border-radius:50%;display:grid;place-items:center;flex:none;}
.rfwv .wv-tree-stem{height:24px;background:var(--wv-line);}
.rfwv .wv-tree-branches{display:grid;grid-template-columns:repeat(var(--branch-count),minmax(0,1fr));width:100%;gap:12px;align-items:start;}
.rfwv .wv-tree-branch{width:auto;min-width:0;padding-top:22px;}
.rfwv .wv-tree-branch:before{border-color:var(--wv-line);left:-6px;right:-6px;}
.rfwv .wv-tree-branch:first-child:before{left:50%;border-top-left-radius:10px;}
.rfwv .wv-tree-branch:last-child:before{right:50%;border-top-right-radius:10px;}
.rfwv .wv-tree-branch:after{height:22px;border-color:var(--wv-line);}
.rfwv .wv-tree-node{display:flex;gap:8px;padding:10px;min-height:62px;border:1px solid color-mix(in srgb,var(--node-color) 28%,var(--wv-line));border-radius:24px!important;background:var(--wv-bg);text-align:left;}
.rfwv .wv-tree-status-icon{display:grid;place-items:center;border-radius:50%;width:34px;height:34px;flex:none;background:color-mix(in srgb,var(--node-color) 16%,var(--wv-bg));color:var(--node-color);}
.rfwv .wv-tree-stage{flex:1;min-width:0;font-size:13px;font-weight:650;line-height:1.3;overflow-wrap:anywhere;}
.rfwv .wv-tree-stage small{display:block;color:var(--wv-muted);font-size:11px;font-weight:500;margin-top:4px;}
.rfwv .wv-tree-chevron{color:var(--wv-muted);display:grid;place-items:center;width:16px;flex:none;transition:transform .3s ease-in-out;}
.rfwv .wv-tree-node[aria-expanded=true] .wv-tree-chevron{transform:rotate(180deg);}
.rfwv .wv-tree-children{margin:0 0 0 16px;padding:10px 0 2px 12px;border-left:1px solid var(--wv-line);gap:8px;}
.rfwv .wv-tree-child{display:flex;align-items:center;gap:7px;margin:0;min-width:0;padding:10px;border-radius:18px!important;min-height:48px;font-size:12px!important;}
.rfwv .wv-tree-task-dot{width:7px;height:7px;background:var(--node-color);border-radius:50%;flex:none;}
.rfwv .wv-tree-task-name{flex:1;min-width:0;overflow-wrap:anywhere;display:grid;gap:4px;}
.rfwv .wv-tree-task-name strong{font-size:12px;line-height:1.4;font-weight:600;}
.rfwv .wv-tree-child>svg{flex:none;color:var(--wv-muted);}
.rfwv .wv-tree-empty{border:1px dashed var(--wv-line);border-radius:18px;padding:12px;text-align:center;font-size:12px;color:var(--wv-muted);background:var(--wv-bg);}
.rfwv .wv-tree-child:before{width:12px;left:-13px;border-color:var(--wv-line);}
@container rfwv (max-width:900px){.rfwv .wv-tree-inner{align-items:stretch;}.rfwv .wv-tree-root{align-self:center;}.rfwv .wv-tree-stem{align-self:center;height:18px;}.rfwv .wv-tree-branches{grid-template-columns:1fr;gap:12px;padding-left:14px;border-left:1px solid var(--wv-line);margin-left:8px;width:calc(100% - 8px);}.rfwv .wv-tree-branch{padding-top:0;}.rfwv .wv-tree-branch:before{left:-15px!important;right:auto!important;width:15px;top:30px;border-radius:0!important;}.rfwv .wv-tree-branch:after{display:none;}.rfwv .wv-tree-children{margin-left:22px;}.rfwv .wv-tree-scroll{padding:18px 12px;}}
@container rfwv (max-width:480px){.rfwv :is(.wv-card,.wv-analysis-panel,.wv-tree-scroll,.wv-gantt-shell,.wv-table-shell){border-radius:24px!important;}.rfwv .wv-toolbar{gap:7px;}.rfwv .wv-toolbar>.wv-chip{padding:6px 9px;min-height:32px;}.rfwv .wv-mind-toolbar>.wv-actions{width:100%;}.rfwv .wv-mind-toolbar>.wv-actions>*{flex:1;}.rfwv .wv-tree-root{padding:12px 15px;}.rfwv .wv-tree-node{border-radius:22px!important;}}
@media(prefers-reduced-motion:reduce){.rfwv .wv-tree-chevron{transition:none;}}

/* Desktop: reveal options in the existing icon slot, not beside the icon.
   Keyboard focus and an open menu retain access; touch keeps active-tab options. */
.rf-view-icon-slot .rf-view-normal-icon,.rf-view-icon-slot .rf-view-hover-dots{transition:opacity 150ms ease;}
.rf-view-icon-slot .rf-view-hover-dots{opacity:0;pointer-events:none;}
.rf-view-icon-slot[data-has-options=true]:is(:has(:focus-visible),[data-options-open=true]) .rf-view-normal-icon,
.group:has(:focus-visible) .rf-view-icon-slot[data-has-options=true] .rf-view-normal-icon{opacity:0;}
.rf-view-icon-slot[data-has-options=true]:is(:has(:focus-visible),[data-options-open=true]) .rf-view-hover-dots,
.group:has(:focus-visible) .rf-view-icon-slot[data-has-options=true] .rf-view-hover-dots{opacity:1;pointer-events:auto;}
@media(hover:hover) and (pointer:fine){
  .group:hover .rf-view-icon-slot[data-has-options=true] .rf-view-normal-icon{opacity:0;}
  .group:hover .rf-view-icon-slot[data-has-options=true] .rf-view-hover-dots{opacity:1;pointer-events:auto;}
}
@media(hover:none),(pointer:coarse){
  .rf-view-active .rf-view-icon-slot[data-has-options=true] .rf-view-normal-icon{opacity:0;}
  .rf-view-active .rf-view-icon-slot[data-has-options=true] .rf-view-hover-dots{opacity:1;pointer-events:auto;}
}
@media(prefers-reduced-motion:reduce){.rf-view-icon-slot .rf-view-normal-icon,.rf-view-icon-slot .rf-view-hover-dots{transition:none;}}
`;

function Glyph({icon:Icon,tone='slate',small=false}){
  return <span className={'inline-flex shrink-0 items-center justify-center rounded-full '+(small?'h-8 w-8 ':'h-10 w-10 sm:h-11 sm:w-11 ')+(originalIconTones[tone]||originalIconTones.slate)}><Icon size={small?15:19}/></span>;
}
function Btn({children,primary=false,className='',...props}){
  return <button data-square-btn type="button" className={'wv-btn '+(primary?'wv-primary ':'')+className} {...props}>{children}</button>;
}
function IconBtn({icon:Icon,label,...props}){
  return <button data-square-btn type="button" className="wv-icon-button" aria-label={label} title={label} {...props}><Icon size={16}/></button>;
}
function Empty({title,description,icon:Icon=I.folder}){
  return <div className="wv-empty"><span className="wv-empty-icon"><Icon size={25}/></span><h3>{title}</h3>{description&&<p className="wv-muted">{description}</p>}</div>;
}
function ViewPreview({item}){
  const type=item.renderer||({noticeboard:'channel',archived:'table',attachments:'collection',backlog:'table',releases:'timeline','legacy-docs':'document','legacy-reports':'report','legacy-timeline':'timeline','legacy-forms':'form',task:'form'}[item.key])||'table';
  const lines=(count=4)=>Array.from({length:count},(_,i)=><i key={i} style={{width:[84,67,93,51,77][i%5]+'%'}}/>);
  let visual;
  if(type==='gantt')visual=<div className="wv-mini wv-mini-gantt"><aside>{lines(5)}</aside><div className="wv-mini-gantt-plot">{[[5,12,31],[20,32,46],[38,52,27],[48,72,43],[68,92,25]].map(([l,t,w],i)=><i key={i} style={{left:l+'%',top:t,width:w+'%',opacity:1-i*.10}}/>)}</div></div>;
  else if(item.key==='planner')visual=<div className="wv-mini wv-mini-feed">{[0,1,2,3].map(i=><div key={i}><b style={{borderRadius:4,fontSize:9,display:'grid',placeItems:'center'}}>{i+1}</b><i/><em style={{width:13+i*7+'%'}}/></div>)}</div>;
  else if(type==='calendar')visual=<div className="wv-mini wv-mini-calendar">{Array.from({length:28},(_,i)=><i key={i}>{i+1}</i>)}</div>;
  else if(type==='board')visual=<div className="wv-mini wv-mini-board">{[3,2,3].map((n,i)=><div key={i}><b/>{Array.from({length:n},(_,k)=><i key={k}/>)}</div>)}</div>;
  else if(item.key==='tracker'||item.key==='list')visual=<div className="wv-mini wv-mini-feed">{[0,1,2,3].map(i=><div key={i}><b style={{border:'1px solid var(--preview-accent)',background:i<2?'var(--preview-accent)':'transparent',borderRadius:5,color:'white',display:'grid',placeItems:'center'}}>{i<2&&<I.check size={11}/>}</b><i/><em style={{width:14+i*3+'%'}}/></div>)}</div>;
  else if(type==='sheet'||type==='table')visual=<div className="wv-mini wv-mini-table">{Array.from({length:20},(_,i)=><i key={i}/>)}</div>;
  else if(type==='dashboard'&&item.key!=='report'&&item.key!=='chart')visual=<div className="wv-mini" style={{display:'grid',gridTemplateRows:'30px 1fr',gap:7}}><div className="wv-mini-metrics"><i/><i/><i/></div><div className="wv-mini-split"><div className="wv-mini-donut" style={{width:52,height:52}}/><div className="wv-mini-lines">{lines(4)}</div></div></div>;
  else if(type==='report'||item.key==='report')visual=<div className="wv-mini wv-mini-split"><div className="wv-mini-donut"/><div className="wv-mini-lines">{lines(5)}</div></div>;
  else if(item.key==='chart')visual=<div className="wv-mini wv-mini-chart">{[40,74,26,91].map((h,i)=><i key={i} style={{height:h+'%',opacity:1-i*.13}}/>)}</div>;
  else if(type==='team')visual=<div className="wv-mini wv-mini-thumbs">{Array.from({length:6},(_,i)=><span key={i}><I.users size={19}/></span>)}</div>;
  else if(type==='channel')visual=<div className="wv-mini" style={{display:'grid',alignContent:'center',gap:7}}>{[0,1,2,3].map(i=><div key={i} style={{justifySelf:i%2?'end':'start',width:(50+i*8)+'%',height:17,border:'1px solid var(--wv-line)',borderRadius:7,background:i%2?'color-mix(in srgb,var(--preview-accent) 20%,var(--wv-bg))':'var(--wv-panel)'}}/>)}</div>;
  else if(type==='timeline')visual=<div className="wv-mini" style={{display:'grid',alignContent:'center'}}><div style={{borderLeft:'2px solid var(--preview-accent)',margin:'0 8px',paddingLeft:10,display:'grid',gap:8}}>{[0,1,2].map(i=><div key={i} style={{height:20,position:'relative',background:'var(--wv-panel)',border:'1px solid var(--wv-line)',borderRadius:5,width:(80-i*15)+'%'}}><b style={{width:7,height:7,background:'var(--preview-accent)',borderRadius:'50%',position:'absolute',left:-15,top:6}}/></div>)}</div></div>;
  else if(type==='workload'||type==='activity')visual=<div className="wv-mini wv-mini-feed">{[0,1,2,3].map(i=><div key={i}><b/><i style={{flexBasis:(40+i*9)+'%'}}/>{type==='workload'&&<em style={{width:(20+i*5)+'%'}}/>}</div>)}</div>;
  else if(type==='mindmap')visual=<div className="wv-mini wv-mini-flow"><b/><i/><i/><i/></div>;
  else if(type==='whiteboard')visual=<div className="wv-mini wv-mini-note"><i/><i/><i/></div>;
  else if(type==='map')visual=<div className="wv-mini wv-mini-map">{[[25,30],[60,16],[72,69]].map(([x,y],i)=><span key={i} style={{position:'absolute',left:x+'%',top:y+'%'}}><I.pinMap size={17}/></span>)}</div>;
  else if(type==='form')visual=<div className="wv-mini wv-mini-form"><b/><i/><b/><i/><em/></div>;
  else if(type==='gallery'||type==='portfolio'||type==='collection')visual=<div className="wv-mini wv-mini-thumbs">{Array.from({length:6},(_,i)=><span key={i}>{type==='collection'?<I.folder size={20}/>:<I.image size={18}/>}</span>)}</div>;
  else if(type==='embed'||type==='clip')visual=<div className="wv-mini wv-mini-browser"><div/><div>{type==='clip'?<I.video size={32}/>:<I.code size={32}/>}</div></div>;
  else if(type==='prompt')visual=<div className="wv-mini wv-mini-split"><span style={{color:'var(--preview-accent)'}}><item.icon size={39}/></span><div className="wv-mini-lines">{lines(5)}</div></div>;
  else visual=<div className="wv-mini wv-mini-lines" style={{padding:13}}>{lines(6)}</div>;
  return <div className="wv-preview" style={{'--preview-accent':colors[item.tone]||colors.slate}}><div className="wv-preview-head"><Glyph icon={item.icon} tone={item.tone} small/><span className="wv-preview-pill">Preview</span></div><div aria-hidden="true">{visual}</div></div>;
}
function Notice({children}){return <div className="wv-note"><I.info size={15}/><span>{children}</span></div>;}
function Search({value,onChange,placeholder='Search…'}){
  return <div className="wv-search"><I.search size={16}/><input type="search" aria-label={placeholder} placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)}/>{value&&<IconBtn icon={I.x} label="Clear search" onClick={()=>onChange('')}/>}</div>;
}
// Reuse the workspace mascot rather than introducing another spinner.
function Spinner(){return <span className="wv-action-rabbit" aria-hidden="true"><RunningRabbit running size={26}/></span>;}
async function withRabbit(request, minimumMs=360){
  const start=Date.now();
  try{return await request();}
  finally{const remaining=minimumMs-(Date.now()-start);if(remaining>0)await new Promise(resolve=>setTimeout(resolve,remaining));}
}
function Collapse({open,children}){
  const ref=useRef(null);
  useLayoutEffect(()=>{if(ref.current)ref.current.inert=!open;},[open]);
  return <div className="wv-collapse" data-open={open} aria-hidden={!open} ref={ref}><div className="wv-collapse-inner">{children}</div></div>;
}
function ViewLoading({children}){return <div className="wv-view-loading" role="status" aria-live="polite" aria-busy="true"><RunningRabbit running size={66}/><span>{children}</span></div>;}
function CloseButton({onClick,disabled}){return <button data-square-btn type="button" className="wv-close" aria-label="Close" disabled={disabled} onClick={onClick}><I.x size={14}/></button>;}
let nativeSurfaceCount=0;
let nativeSurfacePreviousOverflow='';
function useNativeSurface(ref){
  useLayoutEffect(()=>{
    const el=ref.current;if(!el)return;
    const previous=document.activeElement;
    if(nativeSurfaceCount++===0){nativeSurfacePreviousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';}
    if(!el.open)el.showModal();
    el.querySelector('[aria-label="Close"]')?.focus({preventScroll:true});
    return()=>{
      if(el.open)el.close();
      nativeSurfaceCount=Math.max(0,nativeSurfaceCount-1);
      if(nativeSurfaceCount===0)document.body.style.overflow=nativeSurfacePreviousOverflow;
      if(previous instanceof HTMLElement&&previous.isConnected&&previous.getClientRects().length)previous.focus({preventScroll:true});
    };
  },[ref]);
}
function backdropClick(e,onClose,busy){
  if(busy||e.target!==e.currentTarget)return;
  const r=e.currentTarget.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose();
}
function Modal({title,children,footer,onClose,busy=false,narrow=false,closing=false,icon=I.grid,tone='purple'}){
  const ref=useRef(null),titleId=useId();
  useNativeSurface(ref);
  return <div className="rfwv"><dialog ref={ref} aria-labelledby={titleId} aria-busy={busy||undefined} data-closing={closing} className={'wv-dialog'+(narrow?' wv-narrow':'')}
    onCancel={e=>{e.preventDefault();if(!busy)onClose();}} onClick={e=>backdropClick(e,onClose,busy)}>
    <header className="wv-dialog-head"><div className="wv-pop-heading"><Glyph icon={icon} tone={tone}/><h2 id={titleId}>{title}</h2></div><CloseButton disabled={busy||closing} onClick={onClose}/></header>
    <div className="wv-dialog-body">{children}</div>
    {footer&&<footer className="wv-dialog-footer">{footer}</footer>}
  </dialog></div>;
}
// Workspace navigation guard. Save failures keep the draft and dialog open.
export function UnsavedViewDialog({onSave,onDecision}){
  const [saving,setSaving]=useState(false),[closing,setClosing]=useState(false);
  const lock=useRef(false),timer=useRef(null);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const finish=allowed=>{
    if(closing)return;
    lock.current=true;setClosing(true);
    timer.current=setTimeout(()=>onDecision(allowed),window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:150);
  };
  const saveAndContinue=async()=>{
    if(lock.current||!onSave)return;
    lock.current=true;setSaving(true);
    try{if(await onSave()){finish(true);return;}}
    catch(e){toast.error(e?.message||'Could not save changes');}
    finally{setSaving(false);lock.current=false;}
  };
  return <div data-rf-unsaved-guard><style>{css}</style><Modal title="Unsaved changes" icon={I.save} tone="amber" narrow busy={saving||closing} closing={closing} onClose={()=>{if(!lock.current)finish(false);}}>
    <div className="wv-unsaved-content">
      <p>Save your changes before leaving this view.</p>
      <Btn primary disabled={saving||closing||!onSave} onClick={saveAndContinue} aria-busy={saving}>{saving?<><Spinner/>Saving…</>:<><I.save size={15}/>Save &amp; continue</>}</Btn>
      <div className="wv-unsaved-actions"><Btn disabled={saving||closing} onClick={()=>finish(false)}>Stay here</Btn><Btn className="wv-danger" disabled={saving||closing} onClick={()=>finish(true)}>Discard changes</Btn></div>
    </div>
  </Modal></div>;
}
// Keep the desktop panel aligned to the actual + button, including when
// there is not enough vertical space for a full-height dropdown.
function calculatePickerGeometry(r, viewport){
  const {width:vw,height:vh,left:ox=0,top:oy=0}=viewport;
  const compact=vw<=680;
  const gutter=Math.min(12,vw/8,vh/8);
  const gap=8;
  const bounds={left:ox+gutter,right:ox+vw-gutter,top:oy+gutter,bottom:oy+vh-gutter};
  const availableWidth=Math.max(1,bounds.right-bounds.left);
  const availableHeight=Math.max(1,bounds.bottom-bounds.top);
  const clamp=(n,min,max)=>Math.min(Math.max(n,min),Math.max(min,max));
  const width=Math.min(compact?440:610,availableWidth);
  const desired=Math.min(compact?520:465,availableHeight,compact?Math.max(260,Math.floor(vh*.78)):availableHeight);

  // A compact, inset bottom sheet leaves breathing room and has fixed
  // controls above/below its independently scrolling content.
  if(compact){
    return {left:ox+(vw-width)/2,top:bounds.bottom-desired,width,height:desired,compact,placement:'sheet'};
  }

  if(!r){
    return {left:bounds.right-width,top:bounds.top,width,height:desired,compact,placement:'fallback'};
  }

  const left=clamp(r.right-width,bounds.left,bounds.right-width);
  const below=Math.max(0,bounds.bottom-r.bottom-gap);
  const above=Math.max(0,r.top-bounds.top-gap);
  const minUsefulHeight=Math.min(desired,355);
  const makeVertical=(placement,room)=>{
    const height=Math.min(desired,room,availableHeight);
    const top=placement==='below'?r.bottom+gap:r.top-gap-height;
    return {left,top:clamp(top,bounds.top,bounds.bottom-height),width,height,compact,placement};
  };

  // Prefer opening below; flip above only if the available space requires it.
  if(below>=desired)return makeVertical('below',below);
  if(above>=desired)return makeVertical('above',above);
  if(below>=minUsefulHeight||above>=minUsefulHeight){
    return below>=above?makeVertical('below',below):makeVertical('above',above);
  }
  // No room on either vertical side: open beside the anchor instead of
  // jumping to the middle or far-left edge of the page.
  const sideLeft=r.left-gap-width;
  const sideRight=r.right+gap;
  const x=sideLeft>=bounds.left?sideLeft:sideRight+width<=bounds.right?sideRight:left;
  const y=clamp((r.top+r.bottom-desired)/2,bounds.top,bounds.bottom-desired);
  return {left:clamp(x,bounds.left,bounds.right-width),top:y,width,height:desired,compact,placement:'side'};
}
function getPickerGeometry(anchor){
  const v=window.visualViewport;
  return calculatePickerGeometry(anchor?.getBoundingClientRect(),{
    width:v?.width||window.innerWidth,
    height:v?.height||window.innerHeight,
    left:v?.offsetLeft||0,
    top:v?.offsetTop||0,
  });
}
function PickerSurface({anchorRef,children,detail,closing,busy,onClose,onBack}){
  const ref=useRef(null),titleId=useId();
  useLayoutEffect(()=>{
    const el=ref.current;
    if(!el)return;
    let frame=0;
    const place=()=>{
      const g=getPickerGeometry(anchorRef.current);
      for(const key of ['left','top','width','height'])el.style.setProperty('--wv-picker-'+key,g[key]+'px');
      el.dataset.compact=String(g.compact);
      el.dataset.placement=g.placement;
    };
    const schedule=(event)=>{
      if(event?.type==='scroll'&&event.target instanceof Node&&el.contains(event.target))return;
      cancelAnimationFrame(frame);frame=requestAnimationFrame(place);
    };
    place();
    // Recompute after the native dialog opens and body scroll locking settles.
    schedule();
    window.addEventListener('resize',schedule);
    window.addEventListener('scroll',schedule,true);
    window.visualViewport?.addEventListener('resize',schedule);
    window.visualViewport?.addEventListener('scroll',schedule);
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(schedule):null;
    if(anchorRef.current)observer?.observe(anchorRef.current);
    return()=>{
      cancelAnimationFrame(frame);observer?.disconnect();
      window.removeEventListener('resize',schedule);
      window.removeEventListener('scroll',schedule,true);
      window.visualViewport?.removeEventListener('resize',schedule);
      window.visualViewport?.removeEventListener('scroll',schedule);
    };
  },[anchorRef]);
  useNativeSurface(ref);
  return <div className="rfwv"><dialog ref={ref} className="wv-picker" aria-labelledby={titleId} data-rf-view-picker data-detail={detail} data-closing={closing} aria-busy={busy||closing||undefined}
    onCancel={e=>{e.preventDefault();if(!busy)onClose();}} onClick={e=>backdropClick(e,onClose,busy)}>
    <header className="wv-pop-head"><div className="wv-pop-heading">
      {detail&&<button data-square-btn type="button" className="wv-close wv-picker-back" aria-label="Back to all views" onClick={onBack} disabled={busy}><I.arrow size={15}/></button>}
      <Glyph icon={I.layers} tone="slate" small/><h2 id={titleId}>Add a view</h2>
    </div><CloseButton disabled={busy||closing} onClick={onClose}/></header>
    <div className="wv-picker-grid">{children}</div>
  </dialog></div>;
}

function initialData(item){
  const data={rf_workspace_version:1,rf_catalog_key:item.key,view_type:'rf-'+item.key,catalog_key:'rf-'+item.key,status_filter:'all'};
  if(item.renderer==='sheet')data.sheet=[['Item','Value','Notes'],['','',''],['','','']];
  if(item.renderer==='form')data.fields=[{id:idOf(),label:'Your feedback',type:'text',required:true}];
  if(item.renderer==='whiteboard')data.strokes=[];
  if(['map','collection'].includes(item.renderer))data.entries=[];
  if(item.renderer==='channel')data.messages=[];
  return data;
}

function getNavModel(store,personal){
  const theme=store.items.find(r=>r.kind==='theme');
  const nav=theme?.data?.navigation||{};
  const rows=[...store.items.filter(r=>r.kind==='view'),...personal.views];
  const tabs=[...DEFAULT_TABS,...rows.map(row=>{
    const meta=getWorkspaceCatalogEntry(row);
    const legacyKey=row.data?.catalog_key||row.data?.view_type;
    return {id:viewTab(row),title:row.title,icon:meta?.icon||I[LEGACY_ICONS[legacyKey]||'list'],tone:meta?.tone||'slate',row};
  })].map(t=>({...t,title:personal.labels[t.id]||nav.labels?.[t.id]||t.title}));
  const hidden=new Set([...array(nav.hidden).filter(id=>!personal.restored.includes(id)),...personal.hidden]);
  const rank=id=>{const a=personal.order.indexOf(id);if(a>=0)return a;const b=array(nav.order).indexOf(id);return b>=0?1000+b:10000;};
  const pinned=id=>personal.pinned.includes(id)?0:1;
  const visible=tabs.filter(t=>!hidden.has(t.id)).sort((a,b)=>pinned(a.id)-pinned(b.id)||rank(a.id)-rank(b.id));
  return {all:tabs,visible,hidden,theme};
}

/** Replaces WorkspaceTopNav while honoring existing shared navigation metadata. */
export default function ProjectWorkspaceView({
  tab,onSelect,store,personal,isLeader=false,canCreateShared=true,
  onCreateTask,canCreateTask=canCreateShared,canCreateAssign=isLeader,taskBusy=false,members=[],projectName='Project',
}){
  const [dialog,setDialogValue]=useState(null);
  const [closing,setClosing]=useState(false);
  const closeTimer=useRef(null);
  const dialogRef=useRef(null);
  const setDialog=next=>{
    clearTimeout(closeTimer.current);
    if(next===null&&dialogRef.current){
      setClosing(true);
      const duration=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:150;
      closeTimer.current=setTimeout(()=>{dialogRef.current=null;setDialogValue(null);setClosing(false);},duration);
    }else{
      dialogRef.current=next;setClosing(false);setDialogValue(next);
    }
  };
  useEffect(()=>()=>clearTimeout(closeTimer.current),[]);
  const [mobileDetail,setMobileDetail]=useState(false);
  const [pending,setPending]=useState(null);
  const [pendingTarget,setPendingTarget]=useState(null);
  const [pendingTheme,setPendingTheme]=useState(null);
  const [search,setSearch]=useState('');
  const [category,setCategory]=useState('all');
  const [selected,setSelected]=useState(null);
  const [name,setName]=useState('');
  const [privateView,setPrivateView]=useState(false);
  const [pin,setPin]=useState(false);
  const [busy,setBusy]=useState(false);
  const busyRef=useRef(false);
  const [target,setTarget]=useState(null);
  const [confirm,setConfirm]=useState(false);
  const [templateName,setTemplateName]=useState('');
  const [taskTitle,setTaskTitle]=useState('');
  const [priority,setPriority]=useState('medium');
  const [assignee,setAssignee]=useState('');
  const fileRef=useRef(null);
  const scrollRef=useRef(null);
  const navRef=useRef(null);
  const plusRef=useRef(null);
  const pan=useRef(null);
  const [menu,setMenu]=useState(null);
  const [drag,setDrag]=useState(null);
  const [over,setOver]=useState(null);
  const model=getNavModel(store,personal);
  const active=selected?CATALOG.get(selected):null;
  const visible=model.visible.length?model.visible:model.all.filter(t=>t.id==='overview');
  const canModify=row=>Boolean(row&&(localId(row.id)||(canCreateShared&&(isLeader||(store.userId&&row.created_by===store.userId)))));
  const report=e=>toast.error(e?.message||'Could not save workspace change');
  const updatePersonal=fn=>{try{personal.update(fn);return true;}catch(e){report(e);return false;}};
  const run=async (fn,operation='saving',id=null)=>{
    if(busyRef.current)return;
    busyRef.current=true;setBusy(true);setPending(operation);setPendingTarget(id);
    try{await fn();}catch(e){report(e);}
    finally{busyRef.current=false;setBusy(false);setPending(null);setPendingTarget(null);}
  };
  const reveal=id=>updatePersonal(v=>({...v,hidden:v.hidden.filter(x=>x!==id),restored:[...new Set([...v.restored,id])]}));
  const openCatalog=(group='all')=>{
    if(busyRef.current)return;
    if(dialogRef.current==='catalog'){setDialog(null);return;}
    setMenu(null);setSearch('');setCategory(group);setMobileDetail(false);
    const current=model.all.find(t=>t.id===tab);
    const currentEntry=getWorkspaceCatalogEntry(current?.row)||PROJECT_WORKSPACE_CATALOG.find(i=>i.builtin===tab)||PROJECT_WORKSPACE_CATALOG.find(i=>i.legacy&&(i.legacy===current?.row?.data?.catalog_key||i.legacy===current?.row?.data?.view_type));
    const initial=currentEntry||CATALOG.get('gantt');
    setSelected(initial.key);setName(initial.label);
    setPrivateView(!canCreateShared||store.isError);setPin(false);
    setDialog('catalog');
  };
  const choose=item=>{
    if(busyRef.current)return;
    if(item.action==='task'){if(!canCreateTask)return;setTaskTitle('');setPriority('medium');setAssignee('');setDialog('task');return;}
    setSelected(item.key);setName(item.label);setPin(false);setMobileDetail(true);
    setPrivateView(!item.legacy&&(!canCreateShared||store.isError));
  };
  const matching=item=>model.all.find(t=>!t.row&&t.id===item.builtin)||model.all.find(t=>getWorkspaceCatalogEntry(t.row)?.key===item.key)||model.all.find(t=>item.legacy&&(t.row?.data?.catalog_key===item.legacy||t.row?.data?.view_type===item.legacy));
  const openExisting=async item=>{
    if(busyRef.current)return false;
    const existing=matching(item);
    if(!existing)return false;
    if(await onSelect(existing.id,{checkOnly:true})===false)return false;
    const hiddenByTeam=array(model.theme?.data?.navigation?.hidden).includes(existing.id);
    if(isLeader&&hiddenByTeam&&!localId(existing.row?.id)){
      return run(async()=>{
        await saveSharedNavigation({hidden:array(model.theme?.data?.navigation?.hidden).filter(id=>id!==existing.id)});
        reveal(existing.id);await onSelect(existing.id,{force:true});setDialog(null);
      },'opening',existing.id);
    }
    if(model.hidden.has(existing.id)&&!reveal(existing.id))return false;
    await onSelect(existing.id,{force:true});setDialog(null);return true;
  };
  const create=async(item,title,isPrivate,isPinned)=>{
    if(!item||item.action)throw Error('Choose a view.');
    const label=trim(title)||item.label;
    if(!isPrivate&&(!canCreateShared||store.isLoading||store.isError))throw Error('Shared views are unavailable.');
    let row;
    if(item.legacy){
      if(isPrivate)throw Error('Existing modules use shared project data; add a shared shortcut instead.');
      row=await withRabbit(()=>store.save({kind:'view',title:label,data:{catalog_key:item.legacy,view_type:item.legacy,status_filter:'all'}}));
    }else{
      const payload={kind:'view',title:label,body:item.starter||'',data:initialData(item)};
      validateViewPayload(payload);
      row=isPrivate?await personal.save(payload):await withRabbit(()=>store.save(payload));
    }
    const id=viewTab(row);
    if(isPinned)updatePersonal(v=>({...v,pinned:[...new Set([...v.pinned,id])]}));
    return id;
  };
  const addSelected=async()=>{
    if(busyRef.current||await onSelect('view-pending',{checkOnly:true})===false)return;
    return run(async()=>{
    if(!active)return;
    if(!trim(name))throw Error('Enter a view name.');
    if(!privateView&&(!canCreateShared||store.isLoading||store.isError))throw Error('Shared views are unavailable. Choose a private tab or retry workspace loading.');
    const id=await create(active,name,privateView,pin);
    await onSelect(id,{force:true});setDialog(null);toast.success(privateView?'Private view added on this browser':'Shared project view added');
  },'adding',active?.key);};
  const selectTab=id=>onSelect(id);
  const openManage=()=>{setTarget(null);setConfirm(false);setDialog('manage');};
  const openOptions=t=>{setTarget(t.id);setName(t.title);setConfirm(false);setDialog('options');};
  const selectedTab=model.all.find(t=>t.id===target);
  const saveSharedNavigation=async(next)=>{
    if(!isLeader)throw Error('Only the project leader can change shared navigation.');
    const nav=model.theme?.data?.navigation||{};
    await withRabbit(()=>store.save({...(model.theme?{}:{kind:'theme'}),title:'Workspace appearance',data:{...model.theme?.data,navigation:{...nav,...next}}},model.theme?.id));
  };
  const move=(id,delta,shared=false)=>{
    const ordered=visible.map(t=>t.id),i=ordered.indexOf(id),n=i+delta;
    if(i<0||n<0||n>=ordered.length)return;
    if(personal.pinned.includes(id)!==personal.pinned.includes(ordered[n])){toast.error('Unpin the tab first to move it past pinned tabs.');return;}
    ordered.splice(n,0,ordered.splice(i,1)[0]);
    const row=model.all.find(t=>t.id===id)?.row;
    if(shared&&isLeader&&!localId(row?.id)&&!personal.pinned.length&&!personal.order.length){
      run(async()=>{await saveSharedNavigation({order:ordered.filter(id=>!localId(model.all.find(t=>t.id===id)?.row?.id))});toast.success('Tab order updated');},'reordering',id);
    }else updatePersonal(v=>({...v,order:ordered}));
    setMenu(null);
  };
  const removeTab=async(id,{shared=false,keepPicker=false}={})=>{
    if(busyRef.current)return;
    if(visible.length<=1){toast.error('Keep at least one visible tab.');return;}
    const next=visible.find(t=>t.id!==id)?.id||'overview';
    const removingActive=tab===id;
    // Ask about dirty content before mutating, but keep the current view until the save succeeds.
    if(removingActive&&await onSelect(next,{checkOnly:true})===false)return;
    return run(async()=>{
    if(shared){
      const nav=model.theme?.data?.navigation||{};
      await saveSharedNavigation({hidden:[...new Set([...array(nav.hidden),id])]});
      updatePersonal(v=>({...v,restored:v.restored.filter(x=>x!==id),hidden:v.hidden.filter(x=>x!==id)}));
    }else if(!updatePersonal(v=>({...v,hidden:[...new Set([...v.hidden,id])],restored:v.restored.filter(x=>x!==id)})))return;
    if(removingActive)await onSelect(next,{force:true});
    setMenu(null);
    if(!keepPicker)setDialog(null);
    toast.success('View removed from navigation');
  },'removing',id);};
  const hide=id=>removeTab(id);
  const rename=()=>run(async()=>{
    if(!selectedTab||!trim(name))return;
    const label=trim(name);
    if(localId(selectedTab.row?.id)){
      await personal.save({title:label},selectedTab.row.id);
      updatePersonal(v=>({...v,labels:{...v.labels,[selectedTab.id]:label}}));
    }else if(isLeader){
      // Preserve the old WorkspaceTopNav's shared rename behavior.
      await saveSharedNavigation({labels:{...model.theme?.data?.navigation?.labels,[selectedTab.id]:label}});
      if(isProjectWorkspaceCatalogView(selectedTab.row))await store.save({title:label},selectedTab.row.id);
      updatePersonal(v=>{const labels={...v.labels};delete labels[selectedTab.id];return {...v,labels};});
    }else{
      if(selectedTab.row&&canModify(selectedTab.row)&&isProjectWorkspaceCatalogView(selectedTab.row))await store.save({title:label},selectedTab.row.id);
      updatePersonal(v=>({...v,labels:{...v.labels,[selectedTab.id]:label}}));
    }
    setDialog(null);toast.success('View renamed');
  });
  const hideShared=id=>removeTab(id,{shared:true});
  const destroy=async()=>{
    if(busyRef.current)return;
    if(tab===selectedTab?.id&&await onSelect('overview',{checkOnly:true})===false)return;
    return run(async()=>{
    if(!selectedTab?.row||!canModify(selectedTab.row))return;
    const row=selectedTab.row;
    if(localId(row.id))await personal.remove(row.id);
    else await withRabbit(()=>store.remove(row.id));
    updatePersonal(v=>({...v,pinned:v.pinned.filter(id=>id!==selectedTab.id),hidden:v.hidden.filter(id=>id!==selectedTab.id),order:v.order.filter(id=>id!==selectedTab.id)}));
    if(tab===selectedTab.id)await onSelect('overview',{force:true});
    setDialog(null);toast.success('View removed');
  },'deleting',selectedTab?.id);};
  const applyTemplate=async(keys,source='import')=>{
    if(busyRef.current)return;
    if(await onSelect('view-pending',{checkOnly:true})===false)return;
    return run(async()=>{
    const valid=[...new Set(keys)].filter(k=>CATALOG.has(k)&&!CATALOG.get(k).action&&!CATALOG.get(k).legacy);
    if(!valid.length)throw Error('No compatible views in this template.');
    // Always add template tabs privately: no accidental changes to shared navigation.
    const existing=new Set(personal.views.map(r=>getWorkspaceCatalogEntry(r)?.key));
    let first;
    for(const key of valid){
      if(existing.has(key))continue;
      const item=CATALOG.get(key);
      const id=await create(item,item.label,true,false);if(!first)first=id;
    }
    if(first)await onSelect(first,{force:true});
    setDialog(null);toast.success(first?'Template added to your private tabs':'These private tabs already exist');
  },'template',source);};
  const exportLayout=()=>{const keys=[...new Set(model.all.filter(t=>!model.hidden.has(t.id)).map(t=>getWorkspaceCatalogEntry(t.row)?.key||DEFAULT_TABS.find(b=>b.id===t.id)&&({overview:'dashboard',list:'list',tasks:'board',forms:'form'}[t.id])).filter(Boolean))];downloadFile('researchflow-workspace-layout.json',JSON.stringify({version:1,keys},null,2));};
  const importLayout=async e=>{
    const file=e.target.files?.[0];e.target.value='';if(!file)return;
    try{
      if(file.size>100000)throw Error('Choose a layout JSON file under 100 KB.');
      const json=JSON.parse(await file.text());
      if(json.version!==1||!Array.isArray(json.keys)||!json.keys.length||json.keys.length>PROJECT_WORKSPACE_CATALOG.length||json.keys.some(k=>typeof k!=='string'||!CATALOG.has(k)))throw Error('Invalid ResearchFlow layout.');
      applyTemplate(json.keys);
    }catch(err){report(err);}
  };
  const filterItems=PROJECT_WORKSPACE_CATALOG.filter(item=>(item.action!=='task'||canCreateTask)&&(category==='all'||category===item.group)&&search.toLowerCase().trim().split(/\s+/).filter(Boolean).every(w=>(item.label+' '+item.description+' '+item.group).toLowerCase().includes(w)));
  const themes=['neutral','glacier','sage','warm','lavender'];
  const currentTheme=model.theme?.data?.preset||'neutral';
  const themeChange=preset=>run(async()=>{
    if(!isLeader)throw Error('Only the project leader can change shared appearance.');
    setPendingTheme(preset);
    try{await withRabbit(()=>store.save({...(model.theme?{}:{kind:'theme'}),title:'Workspace appearance',data:{...model.theme?.data,preset}},model.theme?.id));
      setDialog(null);toast.success('Appearance updated');
    }finally{setPendingTheme(null);}
  },'appearance');
  useEffect(()=>{
    const el=scrollRef.current?.querySelector('[aria-current="page"]');
    if(el&&scrollRef.current){const child=el.getBoundingClientRect(),parent=scrollRef.current.getBoundingClientRect();if(child.right>parent.right||child.left<parent.left)scrollRef.current.scrollTo({left:scrollRef.current.scrollLeft+child.left-parent.left-8,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
  },[tab]);

  useEffect(()=>{
    if(!menu)return;
    const outside=e=>{if(!busyRef.current&&!e.target.closest('[data-rf-tab-menu],[data-rf-unsaved-guard]'))setMenu(null);};
    const key=e=>{if(e.key==='Escape'&&!busyRef.current&&!document.querySelector('[data-rf-unsaved-guard]'))setMenu(null);};
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key);
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key);};
  },[menu]);

  return <section ref={navRef} data-rf-workspace-nav className={originalSurface+' relative !p-2'} aria-label="Project workspace view navigation">
    <style>{css}</style>
    <div className="rf-wv-nav-rail"><div ref={scrollRef}
      onWheel={e=>{if(e.shiftKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX))e.currentTarget.scrollLeft+=e.deltaY;}}
      onPointerDown={e=>{if(e.pointerType==='mouse'&&!e.target.closest('button,[draggable="true"]')){pan.current={x:e.clientX,left:e.currentTarget.scrollLeft};e.currentTarget.setPointerCapture(e.pointerId);}}}
      onPointerMove={e=>{if(pan.current)e.currentTarget.scrollLeft=pan.current.left+pan.current.x-e.clientX;}}
      onPointerUp={()=>{pan.current=null;}} onPointerCancel={()=>{pan.current=null;}}
      className="rf-wv-nav-scroll [touch-action:pan-x_pan-y]">
      <nav aria-label="Project views" className="flex w-max items-center gap-1 sm:gap-1.5">
        {visible.map((t,index)=>{
          const Icon=t.icon;
          const canShowOptions=isLeader||localId(t.row?.id)||Boolean(t.row&&t.row.created_by===store.userId);
          const canDrag=isLeader&&!busy&&typeof window!=='undefined'&&window.matchMedia('(pointer: fine)').matches;
          return <div key={t.id}
            draggable={canDrag}
            onDragStart={e=>{if(!canDrag)return;setDrag(t.id);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',t.id);}}
            onDragEnd={()=>{setDrag(null);setOver(null);}}
            onDragOver={e=>{if(drag&&isLeader){e.preventDefault();setOver(t.id);const el=scrollRef.current;if(el){const r=el.getBoundingClientRect();if(e.clientX<r.left+36)el.scrollLeft-=14;else if(e.clientX>r.right-36)el.scrollLeft+=14;}}}}
            onDrop={e=>{e.preventDefault();if(drag&&isLeader){const from=visible.findIndex(v=>v.id===drag);move(drag,index-from,true);}setDrag(null);setOver(null);}}
            className={'group flex shrink-0 items-center rounded-full transition-all duration-200 '+(tab===t.id?'rf-view-active ':'')+(drag===t.id?'scale-95 opacity-50 ':'')+(over===t.id&&drag!==t.id?'ring-2 ring-sky-400 ':'')}>
            <div className="rf-view-icon-slot relative ml-2 hidden h-7 w-7 shrink-0 place-items-center sm:grid" data-has-options={canShowOptions} data-options-open={menu?.id===t.id}>
              <span className="rf-view-normal-icon grid place-items-center" aria-hidden="true"><Icon size={15}/></span>
              {canShowOptions&&<button type="button" data-rf-tab-menu aria-label={'Options for '+t.title} aria-expanded={menu?.id===t.id}
                disabled={busy} className="rf-view-hover-dots absolute inset-0 grid h-7 w-7 place-items-center rounded-full text-zinc-500"
                onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setDialog(null);setMenu(menu?.id===t.id?null:{id:t.id,left:Math.max(8,Math.min(window.innerWidth-205,r.left)),top:Math.max(8,Math.min(r.bottom+6,window.innerHeight-312))});}}><I.dots size={15}/></button>}
            </div>
            <button type="button" onClick={()=>selectTab(t.id)} aria-label={t.title} title={t.title} aria-current={tab===t.id?'page':undefined}
              className="rf-view-tab inline-flex h-11 shrink-0 justify-center items-center gap-1.5 whitespace-nowrap rounded-full px-3 sm:h-10 sm:min-w-0 sm:pl-1 sm:pr-3 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
              <span className="sm:hidden"><Icon size={17}/></span><span className="rf-wv-tab-label">{t.title}</span>{pending==='reordering'&&pendingTarget===t.id&&<span role="status" aria-label="Reordering"><Spinner/></span>}
              {personal.pinned.includes(t.id)&&<span className="ml-1 hidden sm:inline text-zinc-500"><I.pin size={11}/></span>}
            </button>
            {canShowOptions&&tab===t.id&&<button type="button" data-rf-tab-menu aria-label={'Options for '+t.title} className="grid h-11 w-8 shrink-0 place-items-center text-zinc-500 sm:hidden" disabled={busy} onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setMenu({id:t.id,left:Math.max(8,Math.min(window.innerWidth-214,r.left)),top:Math.max(8,Math.min(r.bottom+6,window.innerHeight-312))});}}><I.dots size={14}/></button>}
          </div>;
        })}
      </nav>
    </div><div className="rf-wv-nav-controls">
        {isLeader&&<button type="button" aria-label="Appearance" title="Appearance" className={originalAction+' shrink-0 !h-11 !w-11 !p-0 sm:!w-auto sm:!px-4'} disabled={store.isError||store.isLoading} onClick={()=>{setMenu(null);setDialog('appearance');}}><I.settings size={17}/><span className="hidden sm:inline">Appearance</span></button>}
        <button ref={plusRef} type="button" data-rf-view-picker aria-label="Add view to navigation" aria-expanded={dialog==='catalog'} title="Add view to navigation"
          className={originalAction+' shrink-0 !h-11 !w-11 !p-0'} disabled={busy} onClick={()=>openCatalog()}><I.plus size={17}/></button>
      </div></div>

    {menu&&typeof document!=='undefined'&&createPortal((()=>{
      const t=visible.find(v=>v.id===menu.id);
      if(!t)return null;
      const index=visible.findIndex(v=>v.id===t.id);
      const pinned=personal.pinned.includes(t.id);
      return <div data-rf-tab-menu role="dialog" aria-label="Tab options"
        style={{position:'fixed',left:menu.left,top:menu.top,zIndex:9999,width:195}}
        className="wv-tab-menu rfwv space-y-1 rounded-2xl border border-zinc-200 bg-white p-2 text-zinc-900 shadow-xl dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
        {[
          ['Rename',()=>{openOptions(t);setMenu(null);},false],
          ['Move tab left',()=>move(t.id,-1,true),index===0],
          ['Move tab right',()=>move(t.id,1,true),index===visible.length-1],
          [pinned?'Unpin view':'Pin view',()=>{updatePersonal(v=>({...v,pinned:pinned?v.pinned.filter(x=>x!==t.id):[...v.pinned,t.id]}));setMenu(null);},false],
          ['View settings',()=>{openOptions(t);setMenu(null);},false],
        ].map(([label,fn,disabled])=><button key={label} type="button" disabled={disabled||busy} onClick={fn} className="block w-full rounded-full px-3 py-2 text-left text-sm disabled:opacity-40 ">{label}</button>)}
        <div className="border-t border-zinc-200 pt-1 dark:border-zinc-700">
          <button type="button" disabled={visible.length<=1||busy} className="w-full rounded-full px-3 py-2 text-left text-sm text-rose-600 disabled:opacity-40 "
            onClick={()=>{if(isLeader&&!localId(t.row?.id))hideShared(t.id);else hide(t.id);}}>{pending==='removing'&&pendingTarget===t.id?<span className="inline-flex items-center gap-2"><Spinner/>Removing…</span>:'Remove'}</button>
        </div>
      </div>;
    })(),document.body)}

    {dialog==='catalog'&&<PickerSurface anchorRef={plusRef} detail={mobileDetail} closing={closing} busy={busy} onClose={()=>setDialog(null)} onBack={()=>setMobileDetail(false)}>
      <div className="wv-picker-list">
        <div className="wv-picker-search">
          <div className="wv-picker-input">
            <I.search size={16}/>
            <input aria-label="Search workspace views" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search views…" disabled={busy}/>
            {search&&<button data-square-btn type="button" aria-label="Clear search" onClick={()=>setSearch('')} disabled={busy}><I.x size={13}/></button>}
          </div>
          <WorkspaceSelect aria-label="View category" value={category} onChange={e=>setCategory(e.target.value)} className="wv-picker-select" disabled={busy}>
            <option value="all">All views</option>{groups.map(([id,label])=><option key={id} value={id}>{label}</option>)}
          </WorkspaceSelect>
        </div>
        <div className="wv-picker-scroller">
          {groups.map(([id,label])=>{
            const items=filterItems.filter(i=>i.group===id);
            if(!items.length)return null;
            return <section key={id} className="wv-picker-group">
              <p className="wv-picker-group-title">{label}</p>
              {items.map(item=>{
                const added=matching(item),selectedItem=selected===item.key;
                return <button data-square-btn key={item.key} type="button" aria-pressed={selectedItem} disabled={busy} onClick={()=>choose(item)} className="wv-picker-item">
                  <span className={'grid h-8 w-8 shrink-0 place-items-center rounded-full '+(originalIconTones[item.tone]||originalIconTones.slate)}><item.icon size={15}/></span>
                  <span className="wv-picker-item-name">{item.label}</span>
                  {added&&!model.hidden.has(added.id)&&<span className="wv-added"><I.check size={12}/> Added</span>}{selectedItem&&<I.chevron size={12} className="wv-picker-selected-mark"/>}
                </button>;
              })}
            </section>;
          })}
          {!filterItems.length&&<div className="wv-empty" style={{margin:8}}><I.search size={21}/><h3>No matching views</h3><p className="wv-muted">Try another name or category.</p></div>}
        </div>
        <div className="wv-picker-tools">
          <button data-square-btn type="button" disabled={busy} onClick={()=>setDialog('templates')}><I.grid size={14}/>Templates</button>
          <button data-square-btn type="button" disabled={busy} onClick={openManage}><I.settings size={14}/>Customize tabs</button>
        </div>
      </div>
      <div className="wv-detail">
        {active&&(()=>{
          const existing=matching(active);
          const added=!!existing&&!model.hidden.has(existing.id);
          const removing=pending==='removing'&&existing?.id===pendingTarget;
          const unavailable=!privateView&&(!canCreateShared||store.isLoading||store.isError);
          const canRestore=existing&&(!isLeader||localId(existing.row?.id)||!array(model.theme?.data?.navigation?.hidden).includes(existing.id)||!store.isError);
          return <>
            <div className="wv-detail-content" key={active.key}>
              <ViewPreview item={active}/>
              <h3 className="wv-detail-title">{existing?.title||active.label}</h3>
              <p className="wv-detail-description">{active.description}</p>
              {existing?<div className="wv-picker-options">
                <div className="wv-note"><I.info size={15}/><span>{added?'Already in your navigation. Remove will hide this tab, not delete its project data.':'This view already exists. Add it back to your navigation without creating a duplicate.'}</span></div>
              </div>:<div className="wv-picker-options">
                <label><span className="wv-label">View name</span><input className="wv-field" maxLength={100} value={name} disabled={busy} onChange={e=>setName(e.target.value)}/></label>
                <div className="wv-checks">
                  <label><input type="checkbox" checked={pin} disabled={busy} onChange={e=>setPin(e.target.checked)}/>Pin view</label>
                  <label><input type="checkbox" checked={privateView} disabled={busy||!!active.legacy||!canCreateShared||store.isError} onChange={e=>setPrivateView(e.target.checked)}/>Private view</label>
                </div>
                {privateView&&<p className="wv-muted">Private tabs and custom content stay in this browser. Project task access is unchanged.</p>}
              </div>}
            </div>
            <div className="wv-picker-footer" aria-live="polite" aria-atomic="true">
              <Btn disabled={busy||closing} onClick={()=>setDialog(null)}><I.x size={14}/>Close</Btn>
              {(added||removing)&&<Btn className="wv-danger" disabled={busy||visible.length<=1} onClick={()=>removeTab(existing.id,{shared:isLeader&&!localId(existing.row?.id),keepPicker:true})} aria-busy={removing}>{removing?<><Spinner/>Removing…</>:'Remove'}</Btn>}
              {existing?<Btn primary disabled={busy||!canRestore} onClick={()=>openExisting(active)} aria-busy={pending==='opening'}>{pending==='opening'?<><Spinner/>Opening…</>:added?'Open':'Add view'}</Btn>:<Btn primary disabled={!trim(name)||busy||unavailable||(privateView&&!!active.legacy)} aria-busy={pending==='adding'} onClick={addSelected}>{pending==='adding'?<><Spinner/>Adding…</>:'Add view'}</Btn>}
            </div>
          </>;
        })()}
      </div>
    </PickerSurface>}
    {store.isError&&<p role="alert" className="mt-2 flex items-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-xs text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"><I.info size={14}/>Workspace views are currently unavailable. Refresh or try again.<button type="button" disabled={store.isFetching} onClick={()=>store.refetch()} className="ml-auto inline-flex items-center gap-1 font-semibold" aria-busy={store.isFetching}>{store.isFetching?<><Spinner/>Retrying…</>:'Retry'}</button></p>}

    {dialog==='manage'&&<Modal title="Customize workspace tabs" closing={closing} busy={busy} icon={I.settings} onClose={()=>setDialog(null)} narrow>
      <Notice>Pin, rename, hide and order tabs for this account on this browser. Shared views are not deleted by hiding them.</Notice>
      <div className="wv-stack" style={{marginTop:13}}>{visible.map((t,i)=><div className="wv-row" key={t.id}><Glyph icon={t.icon} tone={t.tone} small/><div className="wv-row-main"><strong className="wv-row-title">{t.title}</strong><span className="wv-small">{localId(t.row?.id)?'Private tab':t.row?'Shared view':'Built in'}</span></div><IconBtn icon={I.arrow} label={'Move '+t.title+' left'} disabled={i===0} onClick={()=>move(t.id,-1)}/><IconBtn icon={I.right} label={'Move '+t.title+' right'} disabled={i===visible.length-1} onClick={()=>move(t.id,1)}/><IconBtn icon={I.pin} label={(personal.pinned.includes(t.id)?'Unpin ':'Pin ')+t.title} onClick={()=>updatePersonal(v=>({...v,pinned:v.pinned.includes(t.id)?v.pinned.filter(x=>x!==t.id):[...v.pinned,t.id]}))}/><IconBtn icon={I.dots} label={'Options for '+t.title} onClick={()=>openOptions(t)}/></div>)}</div>
      {model.all.filter(t=>model.hidden.has(t.id)).length>0&&<div className="wv-group"><h3>Hidden tabs</h3><div className="wv-list" style={{marginTop:8}}>{model.all.filter(t=>model.hidden.has(t.id)).map(t=><div className="wv-row" key={t.id}><div className="wv-row-main">{t.title}</div><Btn onClick={()=>reveal(t.id)}>Restore</Btn></div>)}</div></div>}
      <div className="wv-divider"/><div className="wv-actions"><Btn onClick={()=>setDialog('templates')}><I.grid size={14}/>Templates</Btn><Btn onClick={exportLayout}><I.download size={14}/>Export layout</Btn><Btn onClick={()=>fileRef.current?.click()}><I.upload size={14}/>Import layout</Btn><input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={importLayout}/><Btn onClick={()=>updatePersonal(v=>({...v,pinned:[],order:[],hidden:[],restored:[],labels:{}}))}>Reset personal layout</Btn></div>
    </Modal>}
    {dialog==='options'&&selectedTab&&<Modal title="View options" closing={closing} icon={I.settings} busy={busy} onClose={()=>setDialog(null)} narrow>
      <div className="wv-view-options"><label className="wv-wide-action"><span className="wv-label">Name</span><input className="wv-field" value={name} maxLength={100} onChange={e=>setName(e.target.value)}/></label><Btn primary className="wv-wide-action" disabled={busy||!trim(name)||trim(name)===selectedTab.title} onClick={rename} aria-busy={pending==='saving'}>{pending==='saving'?<><Spinner/>Saving…</>:'Save name'}</Btn>
      <Btn onClick={()=>{const id=selectedTab.id;updatePersonal(v=>({...v,pinned:v.pinned.includes(id)?v.pinned.filter(x=>x!==id):[...v.pinned,id]}));setDialog(null);}}><I.pin size={15}/>{personal.pinned.includes(selectedTab.id)?'Unpin view':'Pin view'}</Btn>
      <Btn onClick={()=>hide(selectedTab.id)} disabled={busy||visible.length<=1}>{pending==='removing'&&pendingTarget===selectedTab.id?<><Spinner/>Removing…</>:'Hide from my tabs'}</Btn>
      {selectedTab.row&&canModify(selectedTab.row)&&(!confirm?<Btn className="wv-danger wv-wide-action" disabled={busy} onClick={()=>setConfirm(true)}><I.trash size={15}/>Delete view</Btn>:<div className="wv-wide-action wv-stack"><Notice>{localId(selectedTab.row.id)?'Delete this private view and its local content?':'Delete this shared view and its own content for the entire project? Tasks and separately stored channel messages or form responses are not deleted.'}</Notice><div className="wv-actions"><Btn onClick={()=>setConfirm(false)} disabled={busy}>Cancel</Btn><Btn className="wv-danger" disabled={busy} onClick={destroy} aria-busy={pending==='deleting'}>{pending==='deleting'?<><Spinner/>Deleting…</>:'Confirm deletion'}</Btn></div></div>)}</div>
    </Modal>}
    {dialog==='templates'&&<Modal title="Workspace templates" closing={closing} icon={I.layers} busy={busy} onClose={()=>setDialog(null)}>
      <Notice>Templates add personal browser tabs; they do not create tasks, replace shared tabs, or change team permissions.</Notice><div className="wv-grid-two" style={{marginTop:12}}>{TEMPLATE_PRESETS.map(t=><article key={t.name} className="wv-card" style={{borderRadius:24,padding:13}}><h3>{t.name}</h3><p className="wv-muted" style={{margin:'5px 0 9px'}}>{t.description}</p><Btn disabled={busy} onClick={()=>applyTemplate(t.keys,t.name)} aria-busy={pending==='template'&&pendingTarget===t.name}>{pending==='template'&&pendingTarget===t.name?<><Spinner/>Applying…</>:'Apply template'}</Btn></article>)}</div>
      <div className="wv-group"><h3>My templates</h3><div className="wv-actions" style={{marginTop:7}}><input className="wv-field" style={{flex:'1 1 170px',width:'auto'}} value={templateName} maxLength={60} placeholder="Template name" onChange={e=>setTemplateName(e.target.value)}/><Btn disabled={!trim(templateName)||busy||personal.templates.length>=20} onClick={()=>{const keys=[...new Set(model.visible.map(t=>getWorkspaceCatalogEntry(t.row)?.key).filter(Boolean))];if(!keys.length){toast.error('Add a custom view first.');return;}if(updatePersonal(v=>({...v,templates:[...v.templates,{id:idOf(),name:trim(templateName,60),keys}]}))){setTemplateName('');toast.success('Template saved on this browser');}}}>Save current layout</Btn></div>
      {personal.templates.map(t=><div className="wv-row" style={{marginTop:7}} key={t.id}><div className="wv-row-main">{t.name}</div><Btn onClick={()=>applyTemplate(t.keys,t.id)} disabled={busy} aria-busy={pending==='template'&&pendingTarget===t.id}>{pending==='template'&&pendingTarget===t.id?<><Spinner/>Applying…</>:'Use'}</Btn><IconBtn icon={I.trash} label={'Delete '+t.name} disabled={busy} onClick={()=>updatePersonal(v=>({...v,templates:v.templates.filter(x=>x.id!==t.id)}))}/></div>)}</div>
      <div className="wv-divider"/><div className="wv-actions"><Btn onClick={exportLayout}><I.download size={14}/>Export layout</Btn><Btn disabled={busy} onClick={()=>fileRef.current?.click()}><I.upload size={14}/>Import layout</Btn><input ref={fileRef} hidden type="file" accept=".json,application/json" onChange={importLayout}/></div>
    </Modal>}
    {dialog==='task'&&<Modal title="Create project task" closing={closing} icon={I.check} tone="green" busy={busy||taskBusy} onClose={()=>setDialog(null)} narrow>
      <form className="wv-stack" onSubmit={async e=>{e.preventDefault();if(busyRef.current||taskBusy||!trim(taskTitle)||await onSelect('tasks',{checkOnly:true})===false)return;run(async()=>{if(!trim(taskTitle))return;if(!canCreateTask)throw Error('Task creation is restricted by the project leader.');await withRabbit(()=>onCreateTask({title:trim(taskTitle),priority,assigned_to:canCreateAssign?assignee||undefined:undefined}));setDialog(null);await onSelect('tasks',{force:true});});}}>
        <label><span className="wv-label">Task title</span><input required className="wv-field" value={taskTitle} maxLength={200} onChange={e=>setTaskTitle(e.target.value)} placeholder="What needs to be done?"/></label>
        {canCreateAssign&&<><label><span className="wv-label">Priority</span><WorkspaceSelect aria-label="Task priority" className="wv-field" value={priority} onChange={e=>setPriority(e.target.value)}>{['low','medium','high','urgent'].map(x=><option key={x} value={x}>{x}</option>)}</WorkspaceSelect></label><label><span className="wv-label">Assign to</span><WorkspaceMemberSelect aria-label="Assign to" className="wv-field" members={members} value={assignee} onChange={e=>setAssignee(e.target.value)} disabled={busy||taskBusy}/></label></>}
        <Btn type="submit" primary disabled={busy||taskBusy||!trim(taskTitle)||!canCreateTask} aria-busy={busy||taskBusy}>{busy||taskBusy?<><Spinner/>Creating…</>:'Create task'}</Btn>
      </form>
    </Modal>}
    {dialog==='appearance'&&<Modal title="Workspace appearance" closing={closing} busy={busy} onClose={()=>setDialog(null)} narrow>
      <div className="wv-theme-list">{themes.map((preset,i)=><button key={preset} data-square-btn type="button" disabled={busy} className="wv-theme-row" aria-pressed={currentTheme===preset} onClick={()=>{if(currentTheme===preset){setDialog(null);return;}themeChange(preset);}}>
        <span className="wv-theme-dot" style={{background:['#a1a1aa','#38b9df','#34c995','#fbbf24','#a78bfa'][i]}}/>
        <span className="wv-theme-name">{preset}</span>{pendingTheme===preset?<Spinner/>:currentTheme===preset&&<span className="wv-theme-check"><I.check size={12}/></span>}
      </button>)}</div>
      {pending==='appearance'&&<div role="status" className="sr-only">Applying appearance…</div>}
    </Modal>}

  </section>;
}

/* -------------------------------------------------------
   Task renderers — use the already fetched project tasks.
------------------------------------------------------- */
const STATUSES = [
  ['todo','To do','#94a3b8'],['in_progress','In progress','#3975c9'],
  ['blocked','Blocked','#d24f66'],['completed','Completed','#26966d'],
];
const LABELS=Object.fromEntries(STATUSES.map(([key,label])=>[key,label]));
const STATUS_COLORS=Object.fromEntries(STATUSES.map(([key,_,color])=>[key,color]));
function statusName(v){return LABELS[v]||v||'Not specified';}
function dayKey(value){
  const raw=String(value||'').slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(raw))return '';
  const date=new Date(raw+'T00:00:00Z');
  return !Number.isNaN(date.getTime())&&date.toISOString().slice(0,10)===raw?raw:'';
}
function todayKey(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
const dayNum=v=>dayKey(v)?Date.parse(dayKey(v)+'T00:00:00Z')/86400000:null;
const displayDay=v=>dayKey(v)?new Date(dayKey(v)+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Not scheduled';
const shiftDay=(key,amount)=>new Date((dayNum(key)+amount)*86400000).toISOString().slice(0,10);
const memberId=t=>t?.assignee?.id??t?.assigned_to??null;
const nameOf=(members,id)=>members.find(m=>String(m.student_id)===String(id))?.student?.full_name||'Member';
const assigneeName=(task,members)=>task.assignee?.full_name||(memberId(task)?nameOf(members,memberId(task)):'Unassigned');
const taskMatches=(task,q,members)=>[task.title,task.description,task.priority,statusName(task.status),assigneeName(task,members)].filter(Boolean).join(' ').toLowerCase().includes(q.toLowerCase().trim());
function Status({value}){return <span className="wv-chip wv-status" data-status={value||'other'}><span className="wv-status-dot" style={{background:STATUS_COLORS[value]||'#94a3b8'}}/>{statusName(value)}</span>;}
function TaskTitle({task,onOpen}){return <button type="button" className="wv-text-button" onClick={()=>onOpen?.(task.id)}>{task.title||'Untitled task'}</button>;}
function isOverdue(task){return task.status!=='completed'&&Boolean(dayKey(task.due_date))&&dayKey(task.due_date)<todayKey();}
function Priority({value}){return <span className="wv-priority" data-priority={value||'none'}><I.priority size={13}/>{value||'Not set'}</span>;}
function TaskMeta({task,members}){return <div className="wv-task-meta"><span><I.user size={13}/>{assigneeName(task,members)}</span><span className={isOverdue(task)?'wv-overdue':''}><I.calendar size={13}/>{displayDay(task.due_date)}</span><Priority value={task.priority}/></div>;}
function TaskRow({task,members,onOpen}){return <div className="wv-row wv-task-row"><Glyph icon={task.status==='completed'?I.checkCircle:I.task} tone={task.status==='completed'?'green':task.status==='blocked'?'red':'blue'} small/><div className="wv-row-main"><TaskTitle task={task} onOpen={onOpen}/><TaskMeta task={task} members={members}/></div><Status value={task.status}/></div>;}
function ViewMetric({icon,tone,label,value}){return <div className="wv-stat"><Glyph icon={icon} tone={tone} small/><div className="wv-row-main"><p className="wv-muted">{label}</p><strong>{value}</strong></div></div>;}
function useVisibleRows(rows,initial=8){const [limit,setLimit]=useState(initial);return {items:rows.slice(0,limit),remaining:Math.max(0,rows.length-limit),showMore:()=>setLimit(n=>n+initial),showLess:()=>setLimit(initial),expanded:limit>initial};}
function MoreRows({remaining,expanded,showMore,showLess}){return (remaining>0||expanded)&&<div className="wv-more-rows">{remaining>0&&<Btn onClick={showMore}>See more <span className="wv-count">{remaining}</span><I.chevron size={13}/></Btn>}{expanded&&<Btn onClick={showLess}>Show less <I.chevron size={13} className="wv-up"/></Btn>}</div>;}
function TaskRows({tasks,members,onOpen,initial=8}){const shown=useVisibleRows(tasks,initial);return <><div className="wv-list">{shown.items.map(task=><TaskRow key={task.id} task={task} members={members} onOpen={onOpen}/>)}</div><MoreRows {...shown}/></>;}
// One person selector for task creation, filters, details and leadership.
function memberAvatarUrl(m) {
  const find = p => p && (p.avatar_url || p.avatarUrl || p.profile_picture || p.profilePicture ||
    p.profile_image || p.profileImage || p.profile_photo || p.profilePhoto || p.photo_url ||
    p.photoUrl || p.photo || p.image_url || p.imageUrl || p.image || p.avatar || p.picture ||
    p.user?.avatar_url || p.profile?.avatar_url || p.user_metadata?.avatar_url);
  const url = find(m?.student) || find(m) || find(m?.profile);
  return typeof url === 'string' ? url : '';
}
function WorkspaceOptionAvatar({option}) {
  const [failed,setFailed]=useState(false);
  useEffect(()=>setFailed(false),[option.avatar]);
  const initials=option.label.trim().split(/\s+/).slice(0,2).map(word=>word[0]?.toUpperCase()).join('')||'?';
  return <span aria-hidden="true" className="rf-person-avatar" style={{display:'inline-flex',alignItems:'center',justifyContent:'center',width:27,height:27,flex:'0 0 27px',borderRadius:'50%',overflow:'hidden',background:'#a1a1aa22',fontSize:10,fontWeight:700,color:'inherit'}}>
    {option.kind==='person'?(option.avatar&&!failed?<img src={option.avatar} alt="" onError={()=>setFailed(true)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>:initials):option.kind==='all'?<I.users size={15}/>:<I.user size={15}/>}
  </span>;
}
export function WorkspaceMemberSelect({members=[],value,emptyLabel='Unassigned',emptyValue='',includeAll=false,allLabel='All assignees',fallbackMember,onChange,...props}) {
  const people=members.filter(m=>m.student_id&&(m.membership_status==null||m.membership_status==='active'));
  const unknown=value!=null&&String(value)!==String(emptyValue)&&!(includeAll&&String(value)==='all')&&!people.some(m=>String(m.student_id)===String(value));
  return <WorkspaceSelect {...props} value={value} onChange={onChange}>
    {includeAll&&<option value="all" data-person-kind="all">{allLabel}</option>}
    <option value={emptyValue} data-person-kind="empty">{emptyLabel}</option>
    {people.map(m=><option key={m.student_id} value={m.student_id} data-person-kind="person" data-avatar={memberAvatarUrl(m)}>{m.student?.full_name||m.full_name||m.profile?.full_name||'Member'}</option>)}
    {unknown&&<option value={value} disabled data-person-kind="person" data-avatar={memberAvatarUrl(fallbackMember)}>{fallbackMember?.full_name||'Assigned member'}</option>}
  </WorkspaceSelect>;
}

export function WorkspaceSelect({ id: controlId, value, onChange, children, disabled, label, className = '', style, 'aria-label': ariaLabel, 'aria-required': required, 'aria-invalid': invalid, 'aria-describedby': describedBy }) {
  const options = Children.toArray(children).filter((option) => isValidElement(option) && option.type === 'option').map((option) => ({
    value: String(option.props.value ?? ''),
    label: Children.toArray(option.props.children).map((part) => String(part)).join(''),
    disabled: Boolean(option.props.disabled),
    kind: option.props['data-person-kind'], avatar: option.props['data-avatar'],
  }));
  const fieldLabel = ariaLabel || label || 'Choose option';
  const id = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [portalRoot, setPortalRoot] = useState(null);
  const [active, setActive] = useState(0);
  const selected = options.findIndex((option) => option.value === String(value ?? ""));
  const activeIndex = Math.min(Math.max(0, active), Math.max(0, options.length - 1));

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!rootRef.current?.contains(event.target) && !listRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('click', closeOutside);
    return () => document.removeEventListener('click', closeOutside);
  }, [open]);

  // Keep the portal anchored on scroll; flip only when there is insufficient
  // space below. If the field scrolls offscreen, pin the menu to the viewport edge.
  useLayoutEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const list = listRef.current;
    if (!trigger || !list) return;
    if (typeof list.showPopover === 'function') { try { list.showPopover(); } catch {} }
    if (disabled) { setOpen(false); return; }
    let frame = 0;
    function positionPopup() {
      const rect = trigger.getBoundingClientRect();
      const viewport = window.visualViewport;
      const left = viewport?.offsetLeft || 0;
      const top = viewport?.offsetTop || 0;
      const width = viewport?.width || document.documentElement.clientWidth;
      const height = viewport?.height || document.documentElement.clientHeight;
      const edge = 8, gap = 7;
      const topEdge = top + edge, bottomEdge = top + height - edge;
      const popupWidth = Math.min(rect.width, Math.max(1, width - 2 * edge));
      const maxHeight = Math.max(1, Math.min(280, height - 2 * edge, Math.max(112, Math.floor(height * .5))));
      list.style.width = popupWidth + 'px';
      list.style.maxHeight = maxHeight + 'px';
      const desired = Math.min(list.scrollHeight + 2, maxHeight);
      const below = Math.max(0, Math.min(bottomEdge - topEdge, bottomEdge - Math.max(topEdge, rect.bottom + gap)));
      const above = Math.max(0, Math.min(bottomEdge - topEdge, Math.min(bottomEdge, rect.top - gap) - topEdge));
      const placement = below >= desired || below >= above ? 'bottom' : 'top';
      const room = placement === 'bottom' ? below : above;
      // When a tall field occupies the visible area, preserve usable options.
      const menuHeight = Math.min(desired, room >= Math.min(88, desired) ? room : bottomEdge - topEdge);
      const anchorY = placement === 'bottom' ? rect.bottom + gap : rect.top - gap - menuHeight;
      const y = Math.max(topEdge, Math.min(anchorY, bottomEdge - menuHeight));
      const x = Math.max(left + edge, Math.min(rect.left, left + width - edge - popupWidth));
      list.style.left = x + 'px';
      list.style.top = y + 'px';
      list.style.maxHeight = menuHeight + 'px';
      list.style.visibility = 'visible';
      list.classList.toggle('rf-workspace-select-dark', Boolean(trigger.closest('.dark')));
      list.dataset.placement = placement;
      trigger.dataset.placement = placement;
    }
    function schedule(event) {
      if (event?.type === 'scroll' && event.target instanceof Node && list.contains(event.target)) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(positionPopup);
    }
    positionPopup();
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, true);
    window.visualViewport?.addEventListener('resize', schedule);
    window.visualViewport?.addEventListener('scroll', schedule);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    observer?.observe(trigger);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule, true);
      window.visualViewport?.removeEventListener('resize', schedule);
      window.visualViewport?.removeEventListener('scroll', schedule);
      observer?.disconnect();
      delete trigger.dataset.placement;
      if (typeof list.hidePopover === 'function') { try { list.hidePopover(); } catch {} }
    };
  }, [open, options.length, disabled]);

  useLayoutEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const row = list?.children[activeIndex];
    if (!row || !list) return;
    const parentRect = list.getBoundingClientRect();
    const rect = row.getBoundingClientRect();
    if (rect.top < parentRect.top + 4) list.scrollTop -= parentRect.top + 4 - rect.top;
    else if (rect.bottom > parentRect.bottom - 4) list.scrollTop += rect.bottom - parentRect.bottom + 4;
  }, [open, activeIndex]);

  function showList(index = Math.max(0, selected)) {
    if (disabled || !options.length) return;
    setPortalRoot(triggerRef.current?.closest('dialog[open]') || document.body);
    setActive(index);
    setOpen(true);
  }
  function choose(index) {
    if (disabled || !options[index] || options[index].disabled) return;
    const next = options[index].value;
    onChange?.({ target: { value: next }, currentTarget: { value: next } });
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }
  function onKeyDown(event) {
    const { key } = event;
    if (key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    } else if (key === 'Tab') {
      setOpen(false);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open) choose(activeIndex);
      else showList();
    } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
      event.preventDefault();
      if (key === 'Home') showList(0);
      else if (key === 'End') showList(options.length - 1);
      else if (!open) showList();
      else setActive((i) => Math.max(0, Math.min(options.length - 1, i + (key === 'ArrowDown' ? 1 : -1))));
    } else if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const next = options.findIndex((option, i) => i > (open ? activeIndex : selected) && option.label.toLowerCase().startsWith(key.toLowerCase()));
      const first = next >= 0 ? next : options.findIndex((option) => option.label.toLowerCase().startsWith(key.toLowerCase()));
      if (first >= 0) { event.preventDefault(); showList(first); }
    }
  }

  return (
    <div ref={rootRef} className="rf-workspace-select" style={style}>
      <button ref={triggerRef} type="button" id={controlId} role="combobox" aria-label={ariaLabel || label || (!controlId ? fieldLabel : undefined)} disabled={disabled} aria-required={required} aria-invalid={invalid} aria-describedby={describedBy}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined}
        aria-activedescendant={open && options.length ? id + '-' + activeIndex : undefined}
        className={`rf-workspace-select-trigger ${className}`}
        onClick={() => open ? setOpen(false) : showList()}
        onKeyDown={onKeyDown}
        onBlur={(event) => { if (event.relatedTarget && !rootRef.current?.contains(event.relatedTarget) && !listRef.current?.contains(event.relatedTarget)) setOpen(false); }}
      >
        
        {options[selected]?.kind&&<WorkspaceOptionAvatar option={options[selected]}/>}
        <span className="rf-workspace-select-value" title={options[selected]?.label}>{options[selected]?.label || String(value || fieldLabel)}</span>
        <WorkspacePngIcon file="rf-chevron-down.png" path="M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z" size={15} className="rf-workspace-select-chevron"/>
      </button>
      {open && portalRoot && createPortal(
        <div ref={listRef} id={id} role="listbox" aria-label={fieldLabel} popover={typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype ? 'manual' : undefined} className="rf-workspace-select-list">
          {options.map((option, index) => (
            <div key={option.value} id={id + '-' + index} role="option"
              aria-selected={option.value === String(value ?? "")} aria-disabled={option.disabled || undefined} data-active={index === activeIndex}
              className="rf-workspace-select-option"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
            >
              <span style={{display:'flex',alignItems:'center',gap:10,minWidth:0}}>{option.kind&&<WorkspaceOptionAvatar option={option}/>}<span style={{minWidth:0,overflowWrap:'anywhere'}}>{option.label}</span></span>
              {option.value === String(value ?? "") && <I.check size={15} className={option.kind?"shrink-0 text-emerald-600 dark:text-emerald-400":"shrink-0"} />}
            </div>
          ))}
        </div>, portalRoot
      )}
    </div>
  );
}


function TaskCollection({tasks,members,onOpen,table=true}){
  const [query,setQuery]=useState(''),[status,setStatus]=useState('all'),[assignee,setAssignee]=useState('all'),[priority,setPriority]=useState('all'),[sort,setSort]=useState('due'),[filtersOpen,setFiltersOpen]=useState(false),[page,setPage]=useState(1);
  const priorities=['urgent','high','medium','low'];
  const shown=useMemo(()=>{
    const rows=tasks.filter(t=>taskMatches(t,query,members)&&(status==='all'||t.status===status)&&(priority==='all'||t.priority===priority)&&(assignee==='all'||(assignee==='none'?!memberId(t):String(memberId(t))===assignee)));
    const rank=v=>priorities.includes(v)?priorities.indexOf(v):priorities.length;
    return rows.sort((a,b)=>sort==='name'?String(a.title||'').localeCompare(String(b.title||'')):sort==='priority'?rank(a.priority)-rank(b.priority):(dayNum(a.due_date)??Number.MAX_SAFE_INTEGER)-(dayNum(b.due_date)??Number.MAX_SAFE_INTEGER));
  },[tasks,members,query,status,priority,assignee,sort]);
  const filterCount=Number(status!=='all')+Number(assignee!=='all')+Number(priority!=='all')+Number(sort!=='due');
  const size=12,pages=Math.max(1,Math.ceil(shown.length/size)),current=Math.min(page,pages),visible=shown.slice((current-1)*size,current*size);
  const change=setter=>value=>{setter(value);setPage(1);};
  const reset=()=>{setStatus('all');setAssignee('all');setPriority('all');setSort('due');setQuery('');setPage(1);};
  return <div className="wv-stack">
    <div className="wv-toolbar"><Search value={query} onChange={change(setQuery)} placeholder="Search project tasks…"/><Btn aria-expanded={filtersOpen} className={filtersOpen?'wv-filter-active':''} onClick={()=>setFiltersOpen(v=>!v)}><I.filter size={16}/>Filter {filterCount>0&&<span className="wv-count">{filterCount}</span>}<I.chevron size={13} className={filtersOpen?'wv-up':''}/></Btn></div>
    <Collapse open={filtersOpen}><div className="wv-filter-panel"><div className="wv-filter-grid"><label><span className="wv-label">Status</span><WorkspaceSelect aria-label="Task status" value={status} onChange={e=>change(setStatus)(e.target.value)}><option value="all">All statuses</option>{STATUSES.map(([key,label])=><option key={key} value={key}>{label}</option>)}</WorkspaceSelect></label><label><span className="wv-label">Assignee</span><WorkspaceMemberSelect aria-label="Assignee" value={assignee} onChange={e=>change(setAssignee)(e.target.value)} members={members} includeAll emptyValue="none"/></label><label><span className="wv-label">Priority</span><WorkspaceSelect aria-label="Priority" value={priority} onChange={e=>change(setPriority)(e.target.value)}><option value="all">All priorities</option>{['low','medium','high','urgent'].map(p=><option key={p} value={p}>{p[0].toUpperCase()+p.slice(1)}</option>)}</WorkspaceSelect></label><label><span className="wv-label">Sort by</span><WorkspaceSelect aria-label="Sort tasks" value={sort} onChange={e=>change(setSort)(e.target.value)}><option value="due">Due date</option><option value="name">Name</option><option value="priority">Priority</option></WorkspaceSelect></label></div><div className="wv-filter-footer"><Btn onClick={reset}><I.reset size={14}/>Reset</Btn><Btn primary onClick={()=>setFiltersOpen(false)}>Done</Btn></div></div></Collapse>
    <div className="wv-section-title wv-result-heading"><h3>Project tasks</h3><span className="wv-chip"><I.task size={13}/>{shown.length} of {tasks.length}</span></div>
    {!shown.length?<Empty title="No matching tasks" description={tasks.length?'Change your search or filters.':'Create tasks in the project workspace.'} icon={I.task}/>:table?<div className="wv-scroll wv-table-shell"><table className="wv-table wv-responsive-table"><thead><tr><th>Task</th><th>Status</th><th>Assignee</th><th>Priority</th><th>Due date</th></tr></thead><tbody>{visible.map(t=><tr key={t.id}><td data-label="Task"><div className="wv-table-title"><Glyph icon={I.task} tone={t.status==='completed'?'green':'slate'} small/><TaskTitle task={t} onOpen={onOpen}/></div></td><td data-label="Status"><Status value={t.status}/></td><td data-label="Assignee"><span className="wv-inline-meta"><I.user size={14}/>{assigneeName(t,members)}</span></td><td data-label="Priority"><Priority value={t.priority}/></td><td data-label="Due date"><span className={'wv-inline-meta '+(isOverdue(t)?'wv-overdue':'')}><I.calendar size={14}/>{displayDay(t.due_date)}</span></td></tr>)}</tbody></table></div>:<div className="wv-list">{visible.map(t=><TaskRow key={t.id} task={t} members={members} onOpen={onOpen}/>)}</div>}
    {pages>1&&<div className="wv-pagination"><span className="wv-muted">{(current-1)*size+1}–{Math.min(current*size,shown.length)} of {shown.length}</span><div className="wv-actions"><IconBtn icon={I.arrow} label="Previous page" disabled={current===1} onClick={()=>setPage(current-1)}/><span className="wv-small">{current} / {pages}</span><IconBtn icon={I.right} label="Next page" disabled={current===pages} onClick={()=>setPage(current+1)}/></div></div>}
  </div>;
}
function Board({tasks,members,onOpen,onMove,canMove,onClaim,canClaim=()=>false,assignmentLocked=()=>false}){
  const [query,setQuery]=useState(''),[moving,setMoving]=useState(null),[claiming,setClaiming]=useState(false),[limits,setLimits]=useState({});
  const busyRef=useRef(false);
  const filtered=tasks.filter(t=>taskMatches(t,query,members));
  const stages=[...STATUSES];if(filtered.some(t=>!LABELS[t.status]))stages.push(['other','Other','#64748b']);
  const claim=async task=>{
    if(!canClaim(task)||busyRef.current)return;
    busyRef.current=true;setMoving(task.id);setClaiming(true);
    try{await withRabbit(()=>onClaim(task));}catch(e){/* Shared mutation displays the error. */}
    finally{busyRef.current=false;setMoving(null);setClaiming(false);}
  };
  const move=async(task,status)=>{
    if(!canMove(task)||busyRef.current||status===task.status)return;
    busyRef.current=true;setMoving(task.id);
    try{await withRabbit(()=>onMove(task,status));}catch(e){/* Existing mutation shows its own error. */}
    finally{busyRef.current=false;setMoving(null);}
  };
  return <div className="wv-stack"><div className="wv-toolbar"><Search value={query} onChange={v=>{setQuery(v);setLimits({});}} placeholder="Search board…"/><span className="wv-chip"><I.task size={14}/>{filtered.length} tasks</span></div><div className="wv-scroll wv-board-scroll" role="region" aria-label="Task board" tabIndex={0}>{stages.map(([key,label,color])=>{const items=filtered.filter(t=>key==='other'?!LABELS[t.status]:t.status===key);const limit=limits[key]||6;return <section className="wv-board-col" key={key}><div className="wv-board-heading"><span className="wv-status-dot" style={{background:color}}/><h3>{label}</h3><span className="wv-count">{items.length}</span></div>{items.slice(0,limit).map(t=><article className="wv-task-card" key={t.id}><div className="wv-table-title"><Glyph icon={I.task} tone={t.status==='completed'?'green':'slate'} small/><TaskTitle task={t} onOpen={onOpen}/></div><TaskMeta task={t} members={members}/>{assignmentLocked(t)&&<span className="wv-chip">Assignment locked</span>}{canClaim(t)&&<Btn disabled={moving!==null} aria-busy={moving===t.id&&claiming} onClick={()=>claim(t)}>{moving===t.id&&claiming?<Spinner/>:<I.user size={14}/>} {moving===t.id&&claiming?'Assigning…':'Assign to me'}</Btn>}{canMove(t)&&(moving===t.id&&!claiming?<div className="wv-moving-status" role="status" aria-busy="true"><Spinner/>Moving…</div>:<WorkspaceSelect aria-label={(memberId(t)?'Move ':'Assign to me and move ')+t.title} value={t.status} disabled={moving!==null} onChange={e=>move(t,e.target.value)}>{!LABELS[t.status]&&<option value={t.status||''}>Other</option>}{STATUSES.map(([status,label])=><option key={status} value={status}>{label}</option>)}</WorkspaceSelect>)}</article>)}{items.length>limit&&<Btn className="wv-board-more" onClick={()=>setLimits(v=>({...v,[key]:limit+6}))}>See more ({items.length-limit})</Btn>}{limit>6&&<Btn className="wv-board-more" onClick={()=>setLimits(v=>({...v,[key]:6}))}>Show less</Btn>}{!items.length&&<p className="wv-board-empty">No tasks</p>}</section>;})}</div></div>;
}
function CalendarView({tasks,members,onOpen}){
  const [month,setMonth]=useState(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1);});
  const [selected,setSelected]=useState(todayKey());
  const monthKey=`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,'0')}`;
  const first=new Date(month.getFullYear(),month.getMonth(),1);
  const start=shiftDay(monthKey+'-01',-first.getDay());
  const byDay=new Map();
  for(const task of tasks){const key=dayKey(task.due_date);if(key)byDay.set(key,[...(byDay.get(key)||[]),task]);}
  const change=n=>{const d=new Date(month.getFullYear(),month.getMonth()+n,1);setMonth(d);setSelected(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-01`);};
  const due=byDay.get(selected)||[];
  return <div className="wv-stack">
    <div className="wv-actions" style={{justifyContent:'space-between'}}><h3>{month.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</h3><div className="wv-actions"><Btn onClick={()=>change(-1)} aria-label="Previous month"><I.arrow size={14}/></Btn><Btn onClick={()=>{const d=new Date();setMonth(new Date(d.getFullYear(),d.getMonth(),1));setSelected(todayKey());}}>Today</Btn><Btn onClick={()=>change(1)} aria-label="Next month"><I.right size={14}/></Btn></div></div>
    <div className="wv-cal">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><span className="wv-small" key={d} style={{textAlign:'center',padding:4}}>{d}</span>)}{Array.from({length:42},(_,i)=>shiftDay(start,i)).map(day=>{const items=byDay.get(day)||[];return <button data-square-btn type="button" className="wv-day" key={day} aria-label={displayDay(day)+', '+items.length+' deadlines'} aria-pressed={selected===day} data-today={day===todayKey()} style={{opacity:day.startsWith(monthKey)?1:.5}} onClick={()=>setSelected(day)}><strong style={{color:day===todayKey()?'#3975c9':undefined}}>{Number(day.slice(-2))}</strong><span className="wv-cal-dots" style={{gap:3,flexWrap:'wrap'}}>{items.slice(0,3).map(t=><span key={t.id} style={{width:6,height:6,borderRadius:'50%',background:STATUS_COLORS[t.status]||'#94a3b8'}}/>)}</span>{items.slice(0,2).map(t=><span key={t.id} className="wv-cal-event" style={{'--event-color':STATUS_COLORS[t.status]||'#94a3b8'}} title={t.title}>{t.title}</span>)}{items.length>2&&<span className="wv-small">+{items.length-2} more</span>}</button>;})}</div>
    <div className="wv-card" style={{borderRadius:24,padding:12}}><div className="wv-section-title"><h3>{displayDay(selected)}</h3><span className="wv-small">{due.length} deadlines</span></div>{due.length?<TaskRows key={selected} tasks={due} members={members} onOpen={onOpen} initial={6}/>:<p className="wv-muted">No tasks due on this date.</p>}</div>
  </div>;
}
const keyFromNum=n=>new Date(n*86400000).toISOString().slice(0,10);
const monthStart=key=>dayKey(key)?key.slice(0,7)+'-01':todayKey().slice(0,7)+'-01';
function shiftMonth(key,n){const d=new Date(monthStart(key)+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,10);}
const shortMonth=key=>new Date(key+'T00:00:00Z').toLocaleDateString('en-GB',{month:'short',year:'numeric',timeZone:'UTC'});
function buildGanttScale(anchor,months){
  const start=monthStart(anchor),end=shiftMonth(start,months),base=dayNum(start),last=dayNum(end),days=last-base;
  const monthsList=Array.from({length:months},(_,i)=>{const key=shiftMonth(start,i),next=shiftMonth(start,i+1);return {key,from:dayNum(key)-base,days:dayNum(next)-dayNum(key),label:shortMonth(key),quarter:'Q'+Math.ceil(Number(key.slice(5,7))/3)+' '+key.slice(0,4)};});
  const quarters=[];for(const m of monthsList){const q=quarters.at(-1);if(q?.label===m.quarter)q.days+=m.days;else quarters.push({label:m.quarter,days:m.days,key:m.key});}
  const unit=months===1?28:months===3?12:months===6?6:4;
  const ticks=[];let d=base;
  while(d<last){const weekday=new Date(d*86400000).getUTCDay(),step=months===1?1:Math.min(last-d,weekday===1?7:(8-weekday)%7||7);ticks.push({key:keyFromNum(d),from:d-base,days:step});d+=step;}
  return {start,end,base,last,days,months:monthsList,quarters,ticks,unit,width:days*unit};
}
function buildGanttRows(tasks,store){
  const meta=new Map(array(store?.items).filter(r=>r.kind==='task_meta').map(r=>[String(r.task_id),r.data||{}]));
  const all=[...tasks.map(t=>({...t,start_date:dayKey(meta.has(String(t.id))&&Object.prototype.hasOwnProperty.call(meta.get(String(t.id)),'start_date')?meta.get(String(t.id)).start_date:t.start_date),rowType:'task'})),...array(store?.items).filter(r=>r.kind==='timeline'&&!r.data?.workspace_section).map(r=>({...r,start_date:dayKey(r.data?.start_date),status:r.data?.status||'todo',rowType:'milestone'}))];
  return all.map(task=>{
    const start=dayKey(task.start_date),due=dayKey(task.due_date),a=dayNum(start),b=dayNum(due);
    const reversed=a!==null&&b!==null&&a>b;
    const from=reversed?b:a??b;const to=reversed?b:b??a;
    return {id:task.rowType+'-'+task.id,task,start,due,from,to,reversed,milestone:a===null||b===null||a===b||reversed};
  }).sort((a,b)=>(a.from??Infinity)-(b.from??Infinity)||String(a.task.title).localeCompare(String(b.task.title)));
}
function Gantt({tasks,members,onOpen,store,project,onNavigate,canEditTask=()=>false}){
  const rows=useMemo(()=>buildGanttRows(tasks,store),[tasks,store?.items]);
  const scheduled=rows.filter(r=>r.from!==null&&r.to!==null);
  const [anchor,setAnchor]=useState(()=>monthStart(scheduled[0]?.start||scheduled[0]?.due||todayKey()));
  const [months,setMonths]=useState(3);
  const [filtersOpen,setFiltersOpen]=useState(false);
  const hadScheduled=useRef(scheduled.length>0);
  useEffect(()=>{
    if(!hadScheduled.current&&scheduled.length){
      setAnchor(monthStart(scheduled[0].start||scheduled[0].due||todayKey()));
    }
    hadScheduled.current=scheduled.length>0;
  },[scheduled.length,scheduled[0]?.start,scheduled[0]?.due]);
  const [groupBy,setGroupBy]=useState('status');
  const [query,setQuery]=useState('');
  const [status,setStatus]=useState('all');
  const [collapsed,setCollapsed]=useState([]);
  const [selectedMilestone,setSelectedMilestone]=useState(null);
  const [closingMilestone,setClosingMilestone]=useState(false);
  const milestoneTimer=useRef(null),scrollRef=useRef(null);
  useEffect(()=>()=>clearTimeout(milestoneTimer.current),[]);
  const closeMilestone=()=>{if(closingMilestone)return;setClosingMilestone(true);milestoneTimer.current=setTimeout(()=>{setSelectedMilestone(null);setClosingMilestone(false);},window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:150);};
  const scale=useMemo(()=>buildGanttScale(anchor,months),[anchor,months]);
  const today=dayNum(todayKey()),todayX=today>=scale.base&&today<scale.last?(today-scale.base+.5)*scale.unit:null;
  const filter=r=>taskMatches(r.task,query,members)&&(status==='all'||r.task.status===status);
  const inPeriod=scheduled.filter(r=>filter(r)&&r.to>=scale.base&&r.from<scale.last);
  const visible=rows.filter(filter);
  const unscheduled=rows.filter(r=>r.from===null&&filter(r));
  const byGroup=new Map();
  for(const r of visible){const key=r.task.rowType==='milestone'?'milestones':groupBy==='assignee'?(memberId(r.task)?String(memberId(r.task)):'unassigned'):groupBy==='status'?(LABELS[r.task.status]?r.task.status:'other'):'all';byGroup.set(key,[...(byGroup.get(key)||[]),r]);}
  const groups=Array.from(byGroup.entries()).sort(([a],[b])=>{const rank=k=>k==='milestones'?99:k==='other'?90:STATUSES.findIndex(([id])=>id===k);return groupBy==='status'?rank(a)-rank(b):a.localeCompare(b);});
  const groupLabel=k=>k==='milestones'?'Project milestones':groupBy==='assignee'?(k==='unassigned'?'Unassigned':nameOf(members,k)):groupBy==='status'?(LABELS[k]||'Other tasks'):'Project tasks';
  const go=n=>{setAnchor(a=>shiftMonth(a,n));if(scrollRef.current)scrollRef.current.scrollLeft=0;};
  const goToday=()=>{setAnchor(monthStart(todayKey()));requestAnimationFrame(()=>{if(scrollRef.current)scrollRef.current.scrollLeft=0;});};
  const open=r=>r.task.rowType==='task'?onOpen?.(r.task.id):setSelectedMilestone(r);
  // One repeated grid background per row, not one cell per date/task; month boundaries remain calendar-accurate.
  const monthStops=scale.months.map((m,i)=>`${i%2===0?'transparent':'color-mix(in srgb,var(--wv-accent) 3%,transparent)'} ${m.from*scale.unit}px ${(m.from+m.days)*scale.unit}px`).join(',');
  const gridLine=scale.unit*(months===1?1:7),firstTick=scale.ticks[0]?.days*scale.unit||gridLine;
  const plotStyle={width:scale.width,backgroundImage:`repeating-linear-gradient(to right,var(--wv-line) 0 1px,transparent 1px ${gridLine}px),linear-gradient(to right,${monthStops},transparent ${scale.width}px)`,backgroundPosition:`${firstTick}px 0,0 0`};
  const line=()=>todayX!==null?<span className="wv-gantt-today" style={{left:todayX}}/>:null;
  const exportSchedule=()=>{const csv=v=>{let x=String(v??'');if(/^[\t\r\n ]*[=+\-@]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"';};downloadFile('researchflow-schedule.csv',[['Task','Type','Status','Assignee','Start','Due'],...rows.filter(filter).map(r=>[r.task.title,r.task.rowType,statusName(r.task.status),r.task.rowType==='milestone'?'':assigneeName(r.task,members),r.start,r.due])].map(r=>r.map(csv).join(',')).join('\r\n'),'text/csv;charset=utf-8');};
  return <div className="wv-stack">
    <div className="wv-gantt-toolbar"><div className="wv-actions"><h3 style={{fontSize:15}}>{shortMonth(scale.start)} – {shortMonth(shiftMonth(scale.end,-1))}</h3><span className="wv-chip">{scheduled.length} scheduled</span></div><div className="wv-actions"><Btn onClick={()=>go(-months)} aria-label="Previous schedule period"><I.arrow size={14}/></Btn><Btn onClick={goToday}>Today</Btn>{scheduled.length>0&&!inPeriod.length&&<Btn onClick={()=>{setAnchor(monthStart(scheduled[0].start||scheduled[0].due));setStatus('all');setQuery('');if(scrollRef.current)scrollRef.current.scrollLeft=0;}}>Jump to work</Btn>}<Btn onClick={()=>go(months)} aria-label="Next schedule period"><I.right size={14}/></Btn><Btn onClick={exportSchedule}><I.download size={14}/>CSV</Btn></div></div>
    <div className="wv-toolbar"><Search value={query} onChange={setQuery} placeholder="Find tasks or milestones…"/><Btn aria-expanded={filtersOpen} onClick={()=>setFiltersOpen(v=>!v)}>Filter {filtersOpen?"▴":"▾"}</Btn></div>
    <Collapse open={filtersOpen}><div className="wv-filter-panel"><div className="wv-filter-grid"><input type="month" aria-label="Schedule start month" className="wv-field" value={anchor.slice(0,7)} onChange={e=>{const d=dayKey(e.target.value+'-01');if(d)setAnchor(d);}}/><WorkspaceSelect aria-label="Schedule zoom" className="wv-field" value={months} onChange={e=>{setMonths(Number(e.target.value));if(scrollRef.current)scrollRef.current.scrollLeft=0;}}>{[1,3,6,12].map(n=><option key={n} value={n}>{n} {n===1?'month':'months'}</option>)}</WorkspaceSelect><WorkspaceSelect aria-label="Group schedule" className="wv-field" value={groupBy} onChange={e=>{setGroupBy(e.target.value);setCollapsed([]);}}><option value="status">By status</option><option value="assignee">By assignee</option><option value="none">No grouping</option></WorkspaceSelect><WorkspaceSelect aria-label="Filter schedule status" className="wv-field" value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All statuses</option>{STATUSES.map(([k,label])=><option value={k} key={k}>{label}</option>)}</WorkspaceSelect></div></div></Collapse>
    <div className="wv-gantt-legend">{STATUSES.map(([k,label,color])=><span key={k}><i style={{background:color,width:9,height:9,borderRadius:3}}/>{label}</span>)}<span><i style={{width:9,height:9,background:'#8555ba',transform:'rotate(45deg)',borderRadius:2}}/>Milestone</span><span><i style={{width:2,height:13,background:'#18a875'}}/>Today</span></div>
    <div className="wv-gantt-shell"><div ref={scrollRef} className="wv-gantt-scroll" role="region" aria-label="Scrollable Gantt schedule" tabIndex={0}><div className="wv-gantt-grid">
      <div className="wv-gantt-head"><div className="wv-gantt-left">Task / milestone</div><div className="wv-gantt-top" style={{width:scale.width}}>
        <div className="wv-gantt-band wv-q">{scale.quarters.map((q,i)=><div key={q.key} style={{width:q.days*scale.unit,'--quarter-color':['#426a91','#34977c','#8f68c4','#cf9543'][i%4]}}>{q.label}</div>)}</div>
        <div className="wv-gantt-band wv-m">{scale.months.map(m=><div key={m.key} style={{width:m.days*scale.unit}}>{m.label}</div>)}</div>
        <div className="wv-gantt-band">{scale.ticks.map(t=><div title={displayDay(t.key)} key={t.key} style={{width:t.days*scale.unit}}>{Number(t.key.slice(-2))}</div>)}</div>
        {line()}{todayX!==null&&<span className="wv-gantt-today-label" style={{left:Math.min(scale.width-19,Math.max(19,todayX))}}>Today</span>}
      </div></div>
      {groups.map(([key,items])=><div key={key}>
        <div className="wv-gantt-row wv-gantt-group-row"><div className="wv-gantt-left"><button data-square-btn type="button" className="wv-gantt-group-label" aria-expanded={!collapsed.includes(key)} onClick={()=>setCollapsed(c=>c.includes(key)?c.filter(x=>x!==key):[...c,key])}><span aria-hidden="true">{collapsed.includes(key)?'▸':'▾'}</span><span>{groupLabel(key)}</span><span className="wv-small">{items.length}</span></button></div><div className="wv-gantt-plot wv-group-plot" style={plotStyle}>{line()}</div></div>
        <Collapse open={!collapsed.includes(key)}>{items.map(r=>{
          if(r.from===null||r.to<scale.base||r.from>=scale.last){const missing=r.from===null;return <div className="wv-gantt-row" key={r.id}><div className="wv-gantt-left"><button type="button" data-square-btn className="wv-gantt-title" onClick={()=>open(r)}>{r.task.title}</button><span className="wv-gantt-sub">{assigneeName(r.task,members)} · {statusName(r.task.status)}</span></div><div className="wv-gantt-plot" style={plotStyle}>{line()}<div style={{position:'relative',zIndex:2,display:'flex',alignItems:'center',gap:8,padding:'8px 12px',width:'max-content'}}><span className="wv-muted">{missing?'Not scheduled':'Outside selected period'}</span><Btn onClick={()=>missing?open(r):setAnchor(monthStart(r.start||r.due))}>{missing?(canEditTask(r.task)?'Schedule':'Details'):'Jump to dates'}</Btn></div></div></div>;}
          const start=Math.max(scale.base,r.from),end=Math.min(scale.last-1,r.to),left=(start-scale.base)*scale.unit,width=(end-start+1)*scale.unit,color=r.milestone?'#8555ba':({todo:'#64748b',in_progress:'#2c65a8',blocked:'#a85d17',completed:'#187a58'}[r.task.status]||'#64748b');
          const label=r.reversed?'Invalid date order · due date marker':r.milestone?(r.start&&r.due?'One day':'Single recorded date'):`${r.to-r.from+1} days`;
          const title=`${r.task.title} · ${r.start?displayDay(r.start):'No start date'} – ${r.due?displayDay(r.due):'No due date'} · ${label}`;
          return <div className="wv-gantt-row" key={r.id}><div className="wv-gantt-left"><button data-square-btn type="button" className="wv-gantt-title" onClick={()=>open(r)} title={r.task.title}>{r.task.title}</button><span className="wv-gantt-sub" title={title}>{r.reversed?'Check dates':r.task.rowType==='milestone'?'Milestone':assigneeName(r.task,members)} · {r.due?displayDay(r.due):displayDay(r.start)}</span></div><div className="wv-gantt-plot" style={plotStyle}>{r.milestone?<button data-square-btn type="button" aria-label={'Open '+title} title={title} className="wv-gantt-diamond" style={{left:Math.min(scale.width-7,Math.max(7,left+scale.unit/2)),'--bar-color':color}} onClick={()=>open(r)}/>:<button data-square-btn type="button" aria-label={'Open '+title} title={title} className="wv-gantt-bar" style={{left,width,'--bar-color':color,paddingInline:width<25?0:7}} onClick={()=>open(r)}><span>{width>70?r.task.title:''}</span></button>}{line()}</div></div>;
        })}</Collapse>
      </div>)}
      {!visible.length&&<div className="wv-gantt-row"><div className="wv-gantt-left"><span className="wv-muted">No matching tasks</span></div><div className="wv-gantt-plot" style={{...plotStyle,minHeight:74}}>{line()}<div className="wv-gantt-empty">No tasks match your filters.</div></div></div>}
    </div></div><div className="wv-gantt-bottom"><span>{visible.length} tasks · {inPeriod.length} in period · {scheduled.length} scheduled · {rows.length-scheduled.length} unscheduled</span><span>Scroll horizontally to explore dates · Click a bar to open details</span></div></div>


    {selectedMilestone&&<Modal title={selectedMilestone.task.title||'Project milestone'} closing={closingMilestone} icon={I.gantt} tone="purple" narrow onClose={closeMilestone}><div className="wv-stack"><Status value={selectedMilestone.task.status}/><div className="wv-grid-two"><div><p className="wv-muted">Start</p><strong>{displayDay(selectedMilestone.start)}</strong></div><div><p className="wv-muted">Due</p><strong>{displayDay(selectedMilestone.due)}</strong></div></div><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{selectedMilestone.task.body||'No description'}</p><Btn primary onClick={()=>{closeMilestone();onNavigate?.('timeline');}}>Open project timeline</Btn></div></Modal>}
  </div>;
}
function Timeline({tasks,members,onOpen,store}){
  const dated=tasks.filter(t=>dayKey(t.due_date)||dayKey(t.start_date)).sort((a,b)=>String(a.due_date||a.start_date).localeCompare(String(b.due_date||b.start_date)));
  const milestones=array(store?.items).filter(r=>r.kind==='timeline'&&dayKey(r.due_date)).map(r=>({...r,isMilestone:true}));
  const rows=[...dated,...milestones].sort((a,b)=>String(a.due_date||a.start_date).localeCompare(String(b.due_date||b.start_date)));
  const shown=useVisibleRows(rows,8);
  return rows.length?<div className="wv-stack"><div className="wv-timeline" style={{borderLeft:'2px solid var(--wv-line)',paddingLeft:12}}>{shown.items.map(t=><div key={(t.isMilestone?'milestone-':'task-')+t.id}><p className="wv-muted" style={{marginBottom:4}}>{displayDay(t.due_date||t.start_date)}</p>{t.isMilestone?<div className="wv-row"><Glyph icon={I.timeline} tone="purple" small/><div className="wv-row-main"><h3>{t.title}</h3><p className="wv-muted">{t.body||'Project milestone'}</p></div></div>:<TaskRow task={t} members={members} onOpen={onOpen}/>}</div>)}</div><MoreRows {...shown}/></div>:<Empty title="No scheduled work" description="Set task due dates or create milestones in the existing Timeline." icon={I.timeline}/>;
}
function Dashboard({tasks,members,project}){
  const total=tasks.length,done=tasks.filter(t=>t.status==='completed').length,open=total-done,overdue=tasks.filter(isOverdue).length;
  const pct=total?Math.round(done/total*100):0;
  const statuses=[...STATUSES];if(tasks.some(t=>!LABELS[t.status]))statuses.push(['other','Other','#64748b']);
  return <div className="wv-stack"><div className="wv-metrics">{[[I.task,'blue','Tasks',total],[I.clock,'amber','Open',open],[I.checkCircle,'green','Completed',done],[I.deadline,'red','Overdue',overdue]].map(([icon,tone,label,value])=><ViewMetric key={label} icon={icon} tone={tone} label={label} value={value}/>)}</div>
    <div className="wv-analysis-panel wv-completion-panel"><div className="wv-section-title"><div className="wv-heading"><Glyph icon={I.target} tone="green"/><div><h3>Task completion</h3><p className="wv-muted">{done} of {total} tasks completed</p></div></div><strong className="wv-progress-value">{pct}%</strong></div><div className="wv-bar" role="progressbar" aria-label="Task completion" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="wv-bar-fill" style={{width:pct+'%',background:'#26966d'}}/></div></div>
    <div className="wv-grid-two"><div className="wv-analysis-panel"><div className="wv-heading wv-panel-title"><Glyph icon={I.chart} tone="blue" small/><h3>Work by status</h3></div><div className="wv-stack">{statuses.map(([id,label,color])=>{const count=tasks.filter(t=>id==='other'?!LABELS[t.status]:t.status===id).length;return <div key={id}><div className="wv-section-title" style={{marginBottom:5}}><span className="wv-inline-meta"><span className="wv-status-dot" style={{background:color}}/>{label}</span><strong>{count}</strong></div><div className="wv-bar"><div className="wv-bar-fill" style={{background:color,width:(total?count/total*100:0)+'%'}}/></div></div>;})}</div></div><div className="wv-analysis-panel"><div className="wv-heading wv-panel-title"><Glyph icon={I.folder} tone="slate" small/><h3>Project information</h3></div><div className="wv-detail-list">{[[I.doc,'Project',project?.title||'Project'],[I.users,'Team members',members.length],[I.calendar,'Target date',displayDay(project?.target_end_date||project?.end_date)],[I.user,'Unassigned tasks',tasks.filter(t=>!memberId(t)).length]].map(([Icon,label,value])=><div key={label} className="wv-detail-row"><span><Icon size={16}/>{label}</span><strong>{value}</strong></div>)}</div></div></div></div>;
}
function Planner({tasks,members,onOpen}){
  const [q,setQ]=useState(''),[filter,setFilter]=useState('all');
  const today=todayKey(),next=shiftDay(today,7);
  const matching=tasks.filter(t=>taskMatches(t,q,members)&&(filter==='all'||t.status===filter));
  const buckets=[
    ['Overdue',matching.filter(t=>t.status!=='completed'&&dayKey(t.due_date)&&dayKey(t.due_date)<today)],
    ['Today',matching.filter(t=>dayKey(t.due_date)===today)],
    ['Next 7 days',matching.filter(t=>dayKey(t.due_date)>today&&dayKey(t.due_date)<=next)],
    ['Later',matching.filter(t=>dayKey(t.due_date)>next)],
    ['No deadline',matching.filter(t=>!dayKey(t.due_date))],
    ['Earlier completed',matching.filter(t=>t.status==='completed'&&dayKey(t.due_date)&&dayKey(t.due_date)<today)],
  ];
  return <div className="wv-stack"><div className="wv-actions"><Search value={q} onChange={setQ} placeholder="Find planned work…"/><WorkspaceSelect className="wv-field" style={{width:'auto'}} value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Planner status"><option value="all">All statuses</option>{STATUSES.map(([k,l])=><option key={k} value={k}>{l}</option>)}</WorkspaceSelect></div><div className="wv-analysis-grid">{buckets.map(([label,items])=><section key={label} className="wv-analysis-panel"><div className="wv-section-title"><h3 style={{color:label==='Overdue'?'var(--wv-danger)':undefined}}>{label}</h3><span className="wv-chip">{items.length}</span></div><div className="wv-list">{items.length?<TaskRows key={q+filter+label} tasks={items.slice().sort((a,b)=>String(a.due_date||'').localeCompare(String(b.due_date||'')))} members={members} onOpen={onOpen} initial={4}/>:<p className="wv-muted" style={{padding:'9px 0'}}>No tasks</p>}</div></section>)}</div></div>;
}
function Tracker({tasks,members,onOpen}){
  const [query,setQuery]=useState(''),[filter,setFilter]=useState('all');
  const done=tasks.filter(t=>t.status==='completed').length,percentage=tasks.length?Math.round(done/tasks.length*100):0;
  const visible=tasks.filter(t=>taskMatches(t,query,members)&&(filter==='all'||(filter==='open'?t.status!=='completed':filter==='overdue'?t.status!=='completed'&&dayKey(t.due_date)&&dayKey(t.due_date)<todayKey():t.status==='completed')));
  return <div className="wv-stack"><div className="wv-analysis-panel"><div className="wv-section-title"><h3>Project completion</h3><strong>{percentage}%</strong></div><div className="wv-bar"><div className="wv-bar-fill" style={{width:percentage+'%',background:'#26966d'}}/></div><p className="wv-muted" style={{marginTop:6}}>{done} of {tasks.length} tasks completed</p></div><div className="wv-actions"><Search value={query} onChange={setQuery}/>{[['all','All'],['open','Open'],['overdue','Overdue'],['completed','Completed']].map(([k,label])=><button data-square-btn type="button" key={k} className="wv-chip" aria-pressed={filter===k} onClick={()=>setFilter(k)}>{label}</button>)}</div>{visible.length?<TaskRows key={query+filter} tasks={visible} members={members} onOpen={onOpen}/>:<Empty title="No matching tasks" icon={I.target}/>}</div>;
}
function ChartView({tasks}){
  const [dimension,setDimension]=useState('status');
  const bins=dimension==='status'?STATUSES:[['urgent','Urgent','#d24f66'],['high','High','#d37b28'],['medium','Medium','#3975c9'],['low','Low','#26966d']];
  const rows=bins.map(([key,label,color])=>({key,label,color,count:tasks.filter(t=>t[dimension]===key).length}));
  const other=tasks.length-rows.reduce((n,r)=>n+r.count,0);if(other>0)rows.push({key:'other',label:'Other',color:'#94a3b8',count:other});
  const max=Math.max(1,...rows.map(r=>r.count));
  let offset=0;const stops=rows.filter(r=>r.count>0).map(r=>{const start=offset;offset+=r.count/Math.max(1,tasks.length)*100;return r.color+' '+start+'% '+offset+'%';});
  const donut=stops.length?'conic-gradient('+stops.join(',')+',var(--wv-line) '+offset+'% 100%)':'var(--wv-line)';
  return <div className="wv-stack"><div className="wv-actions" style={{justifyContent:'space-between'}}><h3>Task distribution</h3><div className="wv-actions">{[['status','Status'],['priority','Priority']].map(([k,label])=><button type="button" key={k} className="wv-chip" aria-pressed={dimension===k} onClick={()=>setDimension(k)}>{label}</button>)}</div></div><div className="wv-analysis-grid"><div className="wv-analysis-panel"><h3>Tasks by {dimension}</h3><div className="wv-chart-columns" role="img" aria-label={rows.map(r=>r.label+': '+r.count).join(', ')}>{rows.map(r=><div key={r.key} className="wv-chart-column"><strong style={{fontSize:13}}>{r.count}</strong><div className="wv-chart-column-track"><div className="wv-chart-column-fill" style={{height:r.count/max*100+'%',background:r.color}}/></div><span className="wv-chart-label">{r.label}</span></div>)}</div></div><div className="wv-analysis-panel"><h3>Share of total tasks</h3><div className="wv-actions" style={{alignItems:'center',justifyContent:'center',marginTop:18,flexWrap:'wrap'}}><div className="wv-chart-donut" style={{background:donut}} role="img" aria-label={rows.map(r=>r.label+': '+r.count).join(', ')}><div className="wv-chart-donut-center">{tasks.length}<span>Tasks</span></div></div><div className="wv-chart-legend">{rows.map(r=><div key={r.key}><i style={{width:9,height:9,background:r.color,borderRadius:3,flex:'none'}}/><span>{r.label}</span><strong>{tasks.length?Math.round(r.count/tasks.length*100):0}%</strong></div>)}</div></div></div></div></div>;
}
function ReportView({tasks,members,project}){
  const grouped=[...members.map(m=>({id:String(m.student_id),name:m.student?.full_name||'Member'})),{id:'unassigned',name:'Unassigned'}].map(owner=>{const list=tasks.filter(t=>owner.id==='unassigned'?!memberId(t):String(memberId(t))===owner.id);const done=list.filter(t=>t.status==='completed').length;return {...owner,total:list.length,done,overdue:list.filter(t=>t.status!=='completed'&&dayKey(t.due_date)&&dayKey(t.due_date)<todayKey()).length};});
  const known=new Set(members.map(m=>String(m.student_id))),other=tasks.filter(t=>memberId(t)&&!known.has(String(memberId(t))));if(other.length)grouped.push({id:'other',name:'Other assignees',total:other.length,done:other.filter(t=>t.status==='completed').length,overdue:other.filter(t=>t.status!=='completed'&&dayKey(t.due_date)&&dayKey(t.due_date)<todayKey()).length});
  const exportReport=()=>{const csv=v=>{let x=String(v??'');if(/^[\t\r\n ]*[=+\-@]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"';};downloadFile('researchflow-progress-report.csv',[['Member','Tasks','Completed','Open','Overdue','Completion'],...grouped.map(r=>[r.name,r.total,r.done,r.total-r.done,r.overdue,r.total?Math.round(r.done/r.total*100)+'%':'0%'])].map(r=>r.map(csv).join(',')).join('\r\n'),'text/csv;charset=utf-8');};
  return <div className="wv-stack"><div className="wv-actions" style={{justifyContent:'space-between'}}><div><h3>{project?.title||'Project'} · Progress report</h3><p className="wv-muted">As of {displayDay(todayKey())}</p></div><Btn onClick={exportReport}><I.download size={14}/>Export CSV</Btn></div><ChartView tasks={tasks}/><div className="wv-analysis-panel"><h3 style={{marginBottom:12}}>Team delivery summary</h3><div className="wv-scroll"><table className="wv-table"><thead><tr>{['Member','Tasks','Completed','Open','Overdue','Completion'].map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{grouped.map(r=><tr key={r.id}><td>{r.name}</td><td>{r.total}</td><td>{r.done}</td><td>{r.total-r.done}</td><td>{r.overdue}</td><td>{r.total?Math.round(r.done/r.total*100):0}%</td></tr>)}</tbody></table></div></div></div>;
}
function TeamAvatar({name,photo}){
  const [failed,setFailed]=useState('');
  return <span className="wv-team-photo" aria-hidden="true">{photo&&failed!==photo?<img src={photo} alt="" loading="lazy" decoding="async" onError={()=>setFailed(photo)}/>:String(name||'Member').trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()).join('')}</span>;
}
function TeamView({tasks,members,workload=false,directory=false,onNavigate}){
  const [q,setQ]=useState('');
  const rows=[...members.map(m=>({id:m.student_id,name:m.student?.full_name||m.full_name||'Member',role:m.team_role,photo:m.student?.avatar_url||m.avatar_url||m.student?.profile_picture||m.student?.profile_image||m.profile_picture||'',registration:m.student?.registration_number||m.registration_number,roll:m.student?.roll_number||m.roll_number,items:tasks.filter(t=>String(memberId(t))===String(m.student_id))})),...(workload?[{id:'none',name:'Unassigned',role:'',items:tasks.filter(t=>!memberId(t))}]:[])].filter(r=>[r.name,r.role,r.registration,r.roll].filter(Boolean).join(' ').toLowerCase().includes(q.toLowerCase().trim()));
  const max=Math.max(1,...rows.map(r=>r.items.length)),shown=useVisibleRows(rows,8);
  return <div className="wv-stack"><div className="wv-toolbar"><Search value={q} onChange={v=>{setQ(v);shown.showLess();}} placeholder={workload?'Find member workload…':'Search team members…'}/><Btn onClick={()=>onNavigate?.('team')}><I.users size={15}/>Open team</Btn></div>
    <div className="wv-section-title wv-result-heading"><h3>{workload?'Task allocation':'Team members'}</h3><span className="wv-chip"><I.users size={13}/>{rows.length}</span></div>
    {workload&&<div className="wv-gantt-legend">{STATUSES.map(([k,label,color])=><span key={k}><i className="wv-status-dot" style={{background:color}}/>{label}</span>)}</div>}
    {!rows.length?<Empty title="No matching team members" icon={I.users}/>:<div className={workload?'wv-stack':'wv-analysis-grid'}>{shown.items.map(r=>{const done=r.items.filter(t=>t.status==='completed').length;return <article className="wv-analysis-panel wv-member-card" key={r.id}><div className="wv-heading"><TeamAvatar name={r.name} photo={r.photo}/><div className="wv-row-main"><h3>{r.name}</h3><p className="wv-muted" style={{textTransform:'capitalize'}}>{r.role==='leader'?<span className="wv-leader"><I.leader size={13}/> Team leader</span>:r.role||'Task allocation'}</p></div><span className="wv-chip"><I.task size={13}/>{r.items.length}</span></div>
      {!workload&&(r.registration||r.roll)&&<div className="wv-detail-list">{r.registration&&<div className="wv-detail-row"><span><I.registration size={15}/>Registration</span><strong>{r.registration}</strong></div>}{r.roll&&<div className="wv-detail-row"><span><I.hash size={15}/>Roll number</span><strong>{r.roll}</strong></div>}</div>}
      {workload?<><div className="wv-workload-meter" style={{marginTop:12}}>{STATUSES.map(([k,l,color])=><i key={k} title={l+': '+r.items.filter(t=>t.status===k).length} style={{background:color,width:r.items.filter(t=>t.status===k).length/max*100+'%'}}/>)}</div><p className="wv-muted" style={{marginTop:7}}>{done} completed · {r.items.length-done} open</p></>:!directory?<><div className="wv-bar" style={{marginTop:12}}><div className="wv-bar-fill" style={{width:(r.items.length?done/r.items.length*100:0)+'%',background:'#26966d'}}/></div><p className="wv-muted" style={{marginTop:7}}>{done} of {r.items.length} complete</p></>:null}</article>;})}</div>}<MoreRows {...shown}/></div>;
}
function MindMap({tasks,project,onOpen}){
  const [expanded,setExpanded]=useState([...STATUSES.map(([key])=>key),'other']);
  const [query,setQuery]=useState('');
  const [limits,setLimits]=useState({});
  const nodes=tasks.filter(t=>String(t.title||'').toLowerCase().includes(query.toLowerCase().trim()));
  const stages=[...STATUSES];if(nodes.some(t=>!LABELS[t.status]))stages.push(['other','Other','#64748b']);
  const icons={todo:I.task,in_progress:I.clock,blocked:I.info,completed:I.checkCircle,other:I.layers};
  const allOpen=stages.every(([key])=>expanded.includes(key));
  return <div className="wv-stack">
    <div className="wv-mind-toolbar">
      <Search value={query} onChange={v=>{setQuery(v);setLimits({});}} placeholder="Find task nodes…"/>
      <div className="wv-actions"><Btn disabled={allOpen} onClick={()=>setExpanded(stages.map(([key])=>key))}>Expand all</Btn><Btn disabled={!expanded.length} onClick={()=>setExpanded([])}>Collapse all</Btn></div>
    </div>
    <div className="wv-tree-scroll" role="region" aria-label="Project mind map" tabIndex={0}>
      <div className="wv-tree-inner">
        <div className="wv-tree-root"><span className="wv-tree-root-icon"><I.folder size={21}/></span><div><strong>{project?.title||'Project'}</strong><p>{nodes.length} {nodes.length===1?'task':'tasks'}{query?' matched':''}</p></div></div>
        <div className="wv-tree-stem"/>
        <div className="wv-tree-branches" style={{'--branch-count':stages.length}}>
          {stages.map(([key,label,color])=>{
            const list=nodes.filter(t=>key==='other'?!LABELS[t.status]:t.status===key),open=expanded.includes(key),limit=limits[key]||5,Icon=icons[key]||I.task;
            return <section className="wv-tree-branch" key={key} style={{'--node-color':color}}>
              <button data-square-btn className="wv-tree-node" type="button" aria-expanded={open} onClick={()=>setExpanded(v=>v.includes(key)?v.filter(x=>x!==key):[...v,key])}>
                <span className="wv-tree-status-icon"><Icon size={16}/></span><span className="wv-tree-stage">{label}<small>{list.length} {list.length===1?'task':'tasks'}</small></span><span className="wv-tree-chevron"><I.chevron size={13}/></span>
              </button>
              <Collapse open={open}>
                <div className="wv-tree-children">
                  {list.slice(0,limit).map(t=><button data-square-btn type="button" key={t.id} className="wv-tree-child" onClick={()=>onOpen?.(t.id)}><span className="wv-tree-task-dot"/><span className="wv-tree-task-name"><strong>{t.title}</strong>{t.priority&&<Priority value={t.priority}/>}</span><I.right size={12}/></button>)}
                  {!list.length&&<div className="wv-tree-empty">No tasks</div>}
                  {list.length>limit&&<Btn onClick={()=>setLimits(v=>({...v,[key]:limit+5}))}>Show more ({list.length-limit})</Btn>}
                  {limit>5&&<Btn onClick={()=>setLimits(v=>({...v,[key]:5}))}>Show less</Btn>}
                </div>
              </Collapse>
            </section>;
          })}
        </div>
      </div>
    </div>
  </div>;
}
function ActivityView({activity,activityReady,activityFailed,activityHistory,members,tasks,onOpenTask}){
  const [query,setQuery]=useState(''),[category,setCategory]=useState('all');
  const rows=activity.filter(r=>(category==='all'||activityCategory(r)===category)&&activitySearchText(r,members,tasks).includes(query.trim().toLowerCase()));
  const shown=useVisibleRows(rows,10);
  return <div className="wv-stack"><div className="wv-toolbar"><Search value={query} onChange={v=>{setQuery(v);shown.showLess();}} placeholder="Search actor, task, assignee…"/><WorkspaceSelect aria-label="Activity category" style={{width:'auto',minWidth:140}} value={category} onChange={e=>{setCategory(e.target.value);shown.showLess();}}>{[['all','All activity'],['task','Tasks'],['technology','Technologies'],['file','Files'],['link','Links'],['workspace','Workspace'],['member','Members'],['module','Modules'],['milestone','Milestones']].map(([id,label])=><option key={id} value={id}>{label}</option>)}</WorkspaceSelect><span className="wv-chip"><I.activity size={14}/>{rows.length} {rows.length===1?'update':'updates'}</span></div>
    {activityFailed?<Notice>Activity could not be loaded. Refresh the workspace.</Notice>:!activityReady?<ViewLoading>Loading activity…</ViewLoading>:!rows.length?<Empty title="No matching activity" icon={I.activity}/>:<div className="wv-timeline">{shown.items.map(r=><WorkspaceActivityEvent key={r.id} row={r} members={members} tasks={tasks} onOpenTask={onOpenTask} compact/>)}</div>}
    {activityReady&&!activityFailed&&<MoreRows {...shown}/>}<ActivityHistoryFooter history={activityHistory}/></div>;
}

function Gallery({files,filesReady,filesFailed,onDownload,onNavigate,downloadingIds=[]}){
  const [query,setQuery]=useState('');
  const rows=files.filter(f=>String(f.original_name||'').toLowerCase().includes(query.toLowerCase().trim()));
  const shown=useVisibleRows(rows,9);
  return <div className="wv-stack"><div className="wv-toolbar"><Search value={query} onChange={v=>{setQuery(v);shown.showLess();}} placeholder="Search uploaded files…"/><Btn onClick={()=>onNavigate?.('files')}><I.folder size={15}/>Project files</Btn></div><div className="wv-section-title wv-result-heading"><h3>Files</h3><span className="wv-chip">{rows.length}</span></div>
    {filesFailed?<Notice>Files could not be loaded. Refresh this workspace.</Notice>:!filesReady?<ViewLoading>Loading project files…</ViewLoading>:!rows.length?<Empty title="No matching files" description="Upload project files from the Files section." icon={I.image}/>:<div className="wv-grid-three">{shown.items.map(f=><article className="wv-analysis-panel wv-gallery-card" key={f.id}><div className="wv-heading"><Glyph icon={String(f.mime_type||'').startsWith('image/')?I.image:String(f.mime_type||'').startsWith('video/')?I.video:I.doc} tone="blue"/><div className="wv-row-main"><h3>{f.original_name||'File'}</h3><p className="wv-muted">{Math.max(0,Math.round((Number(f.size_bytes)||0)/1024))} KB · {f.mime_type?.split('/')[1]?.toUpperCase()||'File'}</p></div></div><Btn className="wv-gallery-open" disabled={downloadingIds.includes(f.id)} aria-busy={downloadingIds.includes(f.id)} onClick={()=>onDownload?.(f.id)}>{downloadingIds.includes(f.id)?<><Spinner/>Opening…</>:<><I.download size={15}/>Open / download</>}</Btn></article>)}</div>}
    {filesReady&&!filesFailed&&<MoreRows {...shown}/>}</div>;
}

/* -------------------------------------------------------
   Resource editors — explicit saves through existing store.
   The row's body/data are the only fields updated.
------------------------------------------------------- */
const DirtyContext=createContext(null);
function useViewEditor(row,save){
  const onDirtyChange=useContext(DirtyContext);
  const incoming=JSON.stringify({body:row.body||'',data:row.data||{}});
  const [draft,setDraft]=useState(()=>JSON.parse(incoming));
  const [saved,setSaved]=useState(incoming);
  const incomingRef=useRef(incoming);
  const draftRef=useRef(draft);
  const [saving,setSaving]=useState(false);
  const busyRef=useRef(false),savedRef=useRef(saved);
  const dirty=JSON.stringify(draft)!==saved;
  const apply=next=>{draftRef.current=next;setDraft(next);};

  const updateData=fn=>{if(busyRef.current)return;const v=draftRef.current;apply({...v,data:typeof fn==='function'?fn(v.data):fn});};
  const updateBody=body=>{if(!busyRef.current)apply({...draftRef.current,body});};
  const persist=async()=>{
    const value=draftRef.current;
    if(busyRef.current)return false;
    if(JSON.stringify(value)===savedRef.current)return true;
    busyRef.current=true;setSaving(true);
    try{
      validateViewPayload(value);
      const next=await withRabbit(()=>save(value,row.id));
      const committed={body:next?.body??value.body,data:next?.data??value.data};
      const str=JSON.stringify(committed);
      savedRef.current=str;setSaved(str);apply(committed);onDirtyChange?.(false);toast.success('Workspace content saved');return true;
    }catch(e){toast.error(e?.message||'Could not save content');return false;}
    finally{busyRef.current=false;setSaving(false);}
  };
  const reset=()=>{if(!busyRef.current)apply(JSON.parse(savedRef.current));};
  useLayoutEffect(()=>{onDirtyChange?.(dirty,{dirty,save:persist,isSaving:()=>busyRef.current});});
  useLayoutEffect(()=>()=>onDirtyChange?.(false),[onDirtyChange]);
  useEffect(()=>{
    if(incoming===incomingRef.current)return;
    const wasClean=JSON.stringify(draftRef.current)===savedRef.current;
    incomingRef.current=incoming;
    if(wasClean&&!busyRef.current){savedRef.current=incoming;setSaved(incoming);apply(JSON.parse(incoming));}
  },[incoming]);
  useEffect(()=>{
    if(!dirty)return;
    const handler=e=>{e.preventDefault();e.returnValue='';};
    window.addEventListener('beforeunload',handler);
    return()=>window.removeEventListener('beforeunload',handler);
  },[dirty]);
  return {draft,updateData,updateBody,dirty,saving,persist,reset};
}
function SaveStrip({editor,canEdit}){
  if(!canEdit)return <Notice>Read-only: the view creator or project leader can edit shared content.</Notice>;
  return <div className="wv-actions" style={{justifyContent:'space-between',paddingTop:10,borderTop:'1px solid var(--wv-line)'}}><span className="wv-muted">{editor.saving?'Saving…':editor.dirty?'Unsaved changes — save before switching tabs':'All changes saved'}</span><div className="wv-actions"><Btn disabled={!editor.dirty||editor.saving} onClick={editor.reset}><I.reset size={14}/>Discard changes</Btn><Btn primary disabled={!editor.dirty||editor.saving} onClick={editor.persist} aria-busy={editor.saving}>{editor.saving?<><Spinner/>Saving…</>:<><I.save size={15}/>Save changes</>}</Btn></div></div>;
}
function DocumentEditor({row,save,canEdit,prompt=false,meta}){
  const editor=useViewEditor(row,save);
  const [preview,setPreview]=useState(!canEdit);
  const copy=async()=>{try{await navigator.clipboard.writeText(editor.draft.body);toast.success('Copied');}catch{toast.error('Could not copy. Select the text manually.');}};
  return <div className="wv-stack">
    {prompt&&<Notice>This editor prepares instructions for ResearchFlow AI or an external assistant. It does not run a model, agent, or background task.</Notice>}
    {meta?.key==='app'&&<Notice>Draft app requirements here. This view is a specification editor, not an executable app builder.</Notice>}
    <div className="wv-actions"><button type="button" className="wv-chip" aria-pressed={!preview} onClick={()=>setPreview(false)} disabled={!canEdit}><I.pen size={14}/>Edit</button><button type="button" className="wv-chip" aria-pressed={preview} onClick={()=>setPreview(true)}><I.eye size={14}/>Preview</button><Btn onClick={copy}><I.copy size={14}/>Copy {prompt?'prompt':'text'}</Btn><Btn onClick={()=>downloadFile((row.title||'document').replace(/[^a-zA-Z0-9_-]/g,'-')+'.txt',editor.draft.body,'text/plain')}><I.download size={14}/>Export text</Btn><span className="wv-muted">{editor.draft.body.length.toLocaleString()} characters</span></div>
    {preview?<div className="wv-card" style={{minHeight:220,whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontSize:14,lineHeight:1.7}}>{editor.draft.body||'No content yet.'}</div>:<textarea className="wv-textarea" aria-label="Document content" value={editor.draft.body} maxLength={30000} disabled={!canEdit||editor.saving} style={{minHeight:260}} placeholder="Write research notes, project requirements or instructions…" onChange={e=>editor.updateBody(e.target.value)}/>}
    <SaveStrip editor={editor} canEdit={canEdit}/>
  </div>;
}
function Sheet({row,save,canEdit}){
  const editor=useViewEditor(row,save);
  const tableRef=useRef(null);
  const sheet=data=>Array.isArray(data.sheet)&&data.sheet.length?data.sheet:[['Item','Value'],['','']];
  const rows=sheet(editor.draft.data);
  const cols=Math.min(10,Math.max(2,...rows.map(r=>array(r).length)));
  const change=(i,j,value)=>editor.updateData(data=>({...data,sheet:sheet(data).map((r,index)=>index===i?Array.from({length:cols},(_,n)=>n===j?value:text(r[n])):r)}));
  const safeCsv=value=>{let v=String(value??'');if(/^[\t\r\n ]*[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';};
  const exportCSV=()=>downloadFile('researchflow-sheet.csv',rows.map(r=>Array.from({length:cols},(_,i)=>safeCsv(r[i])).join(',')).join('\r\n'),'text/csv;charset=utf-8');
  const move=(e,i,j)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();void editor.persist();return;}if(e.key==='Enter'){e.preventDefault();tableRef.current?.querySelector(`[data-cell="${Math.max(0,Math.min(rows.length-1,i+(e.shiftKey?-1:1)))}-${j}"]`)?.focus();}};
  return <div className="wv-stack"><div className="wv-actions"><Btn disabled={!canEdit||rows.length>=35||editor.saving} onClick={()=>editor.updateData(d=>({...d,sheet:[...sheet(d),Array(cols).fill('')]}))}><I.plus size={14}/>Row</Btn><Btn disabled={!canEdit||cols>=10||editor.saving} onClick={()=>editor.updateData(d=>({...d,sheet:sheet(d).map(r=>[...Array.from({length:cols},(_,i)=>text(r[i])), ''])}))}><I.plus size={14}/>Column</Btn><Btn disabled={!canEdit||rows.length<=2||editor.saving} onClick={()=>editor.updateData(d=>({...d,sheet:sheet(d).slice(0,-1)}))}>Remove last row</Btn><Btn disabled={!canEdit||cols<=2||editor.saving} onClick={()=>editor.updateData(d=>({...d,sheet:sheet(d).map(r=>r.slice(0,cols-1))}))}>Remove last column</Btn><Btn onClick={exportCSV}><I.download size={14}/>CSV</Btn></div><div className="wv-scroll" style={{border:'1px solid var(--wv-line)',borderRadius:14}}><table ref={tableRef} className="wv-table wv-sheet-table" style={{minWidth:Math.max(330,cols*125),tableLayout:'fixed'}}><thead><tr><th style={{width:38}}>#</th>{Array.from({length:cols},(_,i)=><th key={i}>{String.fromCharCode(65+i)}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}><th>{i+1}</th>{Array.from({length:cols},(_,j)=><td key={j}><input data-cell={i+'-'+j} aria-label={`Cell ${String.fromCharCode(65+j)}${i+1}`} className="wv-sheet-input" value={text(r[j])} maxLength={120} disabled={!canEdit||editor.saving} onKeyDown={e=>move(e,i,j)} onChange={e=>change(i,j,e.target.value)}/></td>)}</tr>)}</tbody></table></div><p className="wv-muted">{rows.length} rows · {cols} columns · Enter to move down · Ctrl/⌘+S to save. Formulas are not supported.</p><SaveStrip editor={editor} canEdit={canEdit}/></div>;
}
const PALETTE=['#26354a','#3975c9','#26966d','#d24f66','#d37b28','#8555ba'];
function Whiteboard({row,save,canEdit}){
  const editor=useViewEditor(row,save);
  const canvas=useRef(null),drawing=useRef(null);
  const [color,setColor]=useState(PALETTE[0]);
  const [width,setWidth]=useState(4);
  const [clearOpen,setClearOpen]=useState(false),[clearClosing,setClearClosing]=useState(false);
  const clearTimer=useRef(null);
  useEffect(()=>()=>clearTimeout(clearTimer.current),[]);
  const closeClear=()=>{setClearClosing(true);clearTimeout(clearTimer.current);clearTimer.current=setTimeout(()=>{setClearOpen(false);setClearClosing(false);},window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:150);};
  const strokes=array(editor.draft.data.strokes);
  const paint=()=>{
    const el=canvas.current;if(!el)return;
    const ctx=el.getContext('2d');if(!ctx)return;
    ctx.clearRect(0,0,el.width,el.height);ctx.fillStyle='#fff';ctx.fillRect(0,0,el.width,el.height);
    for(const stroke of [...strokes,...(drawing.current?[drawing.current]:[])]){
      const points=array(stroke.points);if(!points.length)continue;
      ctx.strokeStyle=PALETTE.includes(stroke.color)?stroke.color:PALETTE[0];ctx.lineWidth=Math.min(12,Math.max(2,Number(stroke.width)||4));ctx.lineCap='round';ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
      if(points.length===1)ctx.lineTo(points[0][0]+.1,points[0][1]+.1);
      for(const point of points.slice(1))ctx.lineTo(Number(point[0]),Number(point[1]));
      ctx.stroke();
    }
  };
  useEffect(paint,[strokes]);
  const position=e=>{const r=canvas.current.getBoundingClientRect();return [Math.round((e.clientX-r.left)/r.width*1000),Math.round((e.clientY-r.top)/r.height*550)];};
  const total=strokes.reduce((n,s)=>n+array(s.points).length,0);
  const start=e=>{if(!canEdit||editor.saving||total>=950)return;e.currentTarget.setPointerCapture(e.pointerId);drawing.current={color,width,points:[position(e)]};paint();};
  const move=e=>{if(!drawing.current)return;const point=position(e),last=drawing.current.points.at(-1);if(Math.hypot(point[0]-last[0],point[1]-last[1])<4||total+drawing.current.points.length>=950)return;drawing.current.points.push(point);paint();};
  const end=e=>{if(!drawing.current)return;const stroke=drawing.current;drawing.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);editor.updateData(d=>({...d,strokes:[...array(d.strokes),stroke]}));};
  return <div className="wv-stack"><div className="wv-actions">{PALETTE.map(c=><button data-square-btn type="button" key={c} aria-label={'Pen color '+c} aria-pressed={color===c} disabled={!canEdit} onClick={()=>setColor(c)} style={{width:27,height:27,background:c,border:color===c?'3px solid #fff':'1px solid var(--wv-line)',boxShadow:color===c?'0 0 0 2px var(--wv-accent)':undefined,borderRadius:50}}/>)}<WorkspaceSelect className="wv-field" style={{width:'auto'}} aria-label="Brush size" value={width} disabled={!canEdit} onChange={e=>setWidth(Number(e.target.value))}>{[2,4,7,10].map(w=><option value={w} key={w}>{w} px</option>)}</WorkspaceSelect><Btn disabled={!canEdit||!strokes.length||editor.saving} onClick={()=>editor.updateData(d=>({...d,strokes:strokes.slice(0,-1)}))}>Undo</Btn><Btn disabled={!canEdit||!strokes.length||editor.saving} onClick={()=>setClearOpen(true)}>Clear</Btn><Btn onClick={()=>{const data=canvas.current?.toDataURL('image/png');if(data){const a=document.createElement('a');a.href=data;a.download='researchflow-whiteboard.png';a.click();}}}><I.download size={14}/>PNG</Btn></div><canvas className="wv-canvas" ref={canvas} width={1000} height={550} aria-label="Draw a research diagram" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end}/><p className="wv-muted">{total}/950 drawing points · use Undo to free space.</p><SaveStrip editor={editor} canEdit={canEdit}/>{clearOpen&&<Modal title="Clear whiteboard?" narrow tone="red" icon={I.trash} closing={clearClosing} onClose={closeClear}><p className="wv-muted">This clears the drawing in your draft. Existing saved content stays until you save the changes.</p><div className="wv-actions" style={{justifyContent:'flex-end',marginTop:14}}><Btn onClick={closeClear}>Cancel</Btn><Btn className="wv-danger" onClick={()=>{editor.updateData(d=>({...d,strokes:[]}));closeClear();}}>Clear drawing</Btn></div></Modal>}</div>;
}
function CollectionEditor({row,save,canEdit,map=false}){
  const editor=useViewEditor(row,save);
  const [title,setTitle]=useState('');
  const [url,setUrl]=useState('');
  const [lat,setLat]=useState('');
  const [lng,setLng]=useState('');
  const entries=array(editor.draft.data.entries);
  const add=e=>{
    e.preventDefault();
    if(!canEdit||!trim(title)||entries.length>=42)return;
    if(map){
      const latitude=Number(lat),longitude=Number(lng);
      if(!lat.trim()||!lng.trim()||!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180){toast.error('Enter valid latitude and longitude.');return;}
      editor.updateData(d=>({...d,entries:[...entries,{id:idOf(),title:trim(title,100),lat:latitude,lng:longitude}]}));
    }else{
      const href=validUrl(url);if(!href){toast.error('Enter a valid http or https link.');return;}
      editor.updateData(d=>({...d,entries:[...entries,{id:idOf(),title:trim(title,100),url:href.slice(0,1000)}]}));
    }
    setTitle('');setUrl('');setLat('');setLng('');
  };
  return <div className="wv-stack">
    {map&&<><Notice>Coordinate plot for fieldwork: enter known locations manually. No live location tracking or map-tile service is used.</Notice><div className="wv-coordinate" aria-label="Latitude and longitude grid"><span className="wv-small" style={{position:'absolute',top:4,left:5}}>90° N</span><span className="wv-small" style={{position:'absolute',bottom:4,left:5}}>90° S</span>{entries.filter(r=>Number.isFinite(r.lat)&&Number.isFinite(r.lng)).map(r=><button title={r.title} aria-label={r.title+', '+r.lat+', '+r.lng} data-square-btn className="wv-map-dot" key={r.id} style={{left:Math.min(99,Math.max(1,(r.lng+180)/360*100))+'%',top:Math.min(99,Math.max(1,(90-r.lat)/180*100))+'%'}} onClick={()=>window.open('https://www.openstreetmap.org/?mlat='+encodeURIComponent(r.lat)+'&mlon='+encodeURIComponent(r.lng)+'#map=13/'+encodeURIComponent(r.lat)+'/'+encodeURIComponent(r.lng),'_blank','noopener,noreferrer')}/>)}</div></>}
    {canEdit&&<form onSubmit={add} className="wv-card wv-stack" style={{borderRadius:24,padding:12}}><label><span className="wv-label">{map?'Location name':'Resource title'}</span><input className="wv-field" required maxLength={100} value={title} onChange={e=>setTitle(e.target.value)}/></label>{map?<div className="wv-grid-two"><label><span className="wv-label">Latitude (−90 to 90)</span><input required type="number" min="-90" max="90" step="any" className="wv-field" value={lat} onChange={e=>setLat(e.target.value)}/></label><label><span className="wv-label">Longitude (−180 to 180)</span><input required type="number" min="-180" max="180" step="any" className="wv-field" value={lng} onChange={e=>setLng(e.target.value)}/></label></div>:<label><span className="wv-label">URL</span><input required type="url" maxLength={1000} className="wv-field" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://..."/></label>}<Btn primary type="submit" disabled={!trim(title)||entries.length>=42||editor.saving}><I.plus size={14}/>Add {map?'location':'resource'}</Btn></form>}
    {!entries.length?<Empty title={map?'No locations added':'No resources added'} icon={map?I.pinMap:I.folder}/>:entries.map(entry=><div key={entry.id} className="wv-row"><Glyph icon={map?I.pinMap:I.link} tone={map?'orange':'blue'} small/><div className="wv-row-main"><h3>{entry.title}</h3><p className="wv-muted" style={{overflowWrap:'anywhere'}}>{map?`${entry.lat}, ${entry.lng}`:entry.url}</p></div>{map&&Number.isFinite(entry.lat)&&Number.isFinite(entry.lng)?<a className="wv-btn" target="_blank" rel="noopener noreferrer" href={'https://www.openstreetmap.org/?mlat='+entry.lat+'&mlon='+entry.lng+'#map=13/'+entry.lat+'/'+entry.lng}>Map</a>:validUrl(entry.url)?<a className="wv-btn" href={validUrl(entry.url)} target="_blank" rel="noopener noreferrer">Open</a>:null}{canEdit&&<IconBtn icon={I.trash} label={'Remove '+entry.title} onClick={()=>editor.updateData(d=>({...d,entries:entries.filter(r=>r.id!==entry.id)}))}/>}</div>)}
    <SaveStrip editor={editor} canEdit={canEdit}/>
  </div>;
}
function EmbedEditor({row,save,canEdit,clip=false}){
  const editor=useViewEditor(row,save);
  const [preview,setPreview]=useState(false);
  const url=validUrl(editor.draft.data.url);
  return <div className="wv-stack"><Notice>{clip?'Save an existing recording link or open a project video file. This view does not record your screen.':'External previews load only when requested. Some websites block embedded previews; open them in a separate tab instead.'}</Notice><label><span className="wv-label">{clip?'Recording URL':'External URL'}</span><input className="wv-field" type="url" maxLength={1000} disabled={!canEdit||editor.saving} value={text(editor.draft.data.url)} placeholder="https://..." onChange={e=>{setPreview(false);editor.updateData(d=>({...d,url:e.target.value}));}}/></label><label><span className="wv-label">Notes</span><textarea className="wv-textarea" value={editor.draft.body} maxLength={30000} disabled={!canEdit||editor.saving} onChange={e=>editor.updateBody(e.target.value)}/></label>{url&&<div className="wv-actions"><a className="wv-btn" href={url} target="_blank" rel="noopener noreferrer">Open resource</a>{!clip&&<Btn onClick={()=>setPreview(v=>!v)}>{preview?'Hide preview':'Load sandboxed preview'}</Btn>}</div>}{preview&&url&&!clip&&<iframe title="External resource preview" src={url} sandbox="" referrerPolicy="no-referrer" style={{width:'100%',height:350,border:'1px solid var(--wv-line)',borderRadius:15}}/>}<SaveStrip editor={editor} canEdit={canEdit}/></div>;
}
function FormView({row,save,canEdit,store,personal,canCreateShared,members}){
  const editor=useViewEditor(row,save);
  const [mode,setMode]=useState(canEdit?'build':'respond');
  const [answers,setAnswers]=useState({});
  const [sending,setSending]=useState(false);
  const sendingRef=useRef(false);
  const local=localId(row.id);
  const fields=array(editor.draft.data.fields);
  const committedFields=array(row.data?.fields);
  const responses=local?array(row.data?.responses):store.items.filter(r=>r.kind==='doc'&&r.data?.workspace_section==='rf-form-response'&&r.data?.view_id===row.id).map(r=>({id:r.id,created_at:r.created_at,created_by:r.created_by,answers:r.data?.answers||{}}));
  const editField=(id,patch)=>editor.updateData(d=>({...d,fields:fields.map(f=>f.id===id?{...f,...patch}:f)}));
  const submit=async e=>{
    e.preventDefault();if(sendingRef.current||!committedFields.length)return;
    const values={};for(const field of committedFields){const v=text(answers[field.id]).slice(0,500);if(field.required&&!v.trim()){toast.error('Complete required fields.');return;}values[field.id]=v;}
    sendingRef.current=true;setSending(true);
    try{
      if(local){
        const data={...row.data,responses:[...responses,{id:idOf(),created_at:new Date().toISOString(),created_by:personal.userId,answers:values}]};
        if(responses.length>=25)throw Error('This private form has reached its response limit.');
        validateViewPayload({data});await withRabbit(()=>save({data},row.id));
      }else{
        if(!canCreateShared)throw Error('Only active project members can submit a response.');
        const data={workspace_section:'rf-form-response',view_id:row.id,answers:values};validateViewPayload({data});
        await withRabbit(()=>store.save({kind:'doc',title:'Form response: '+trim(row.title,150),body:'',data}));
      }
      setAnswers({});toast.success('Response submitted');
    }catch(err){toast.error(err?.message||'Could not submit response');}
    finally{sendingRef.current=false;setSending(false);}
  };
  return <div className="wv-stack"><div className="wv-actions">{[...(canEdit?[['build','Build']]:[]),['respond','Respond'],['responses','Responses']].map(([key,label])=><button type="button" className="wv-chip" key={key} aria-pressed={mode===key} onClick={()=>setMode(key)}>{label}{key==='responses'?' ('+responses.length+')':''}</button>)}</div>
    {mode==='build'&&canEdit&&<><Notice>Save the form before collecting responses. Shared responses are visible to active members of this project.</Notice>{fields.map((field,i)=><div className="wv-card wv-stack" key={field.id} style={{borderRadius:24,padding:12}}><div className="wv-actions" style={{justifyContent:'space-between'}}><h3>Question {i+1}</h3><IconBtn icon={I.trash} label={'Remove question '+(i+1)} onClick={()=>editor.updateData(d=>({...d,fields:fields.filter(f=>f.id!==field.id)}))}/></div><input className="wv-field" aria-label={'Question '+(i+1)} maxLength={120} value={text(field.label)} onChange={e=>editField(field.id,{label:e.target.value})}/><div className="wv-grid-two"><WorkspaceSelect className="wv-field" aria-label="Question type" value={field.type} onChange={e=>editField(field.id,{type:e.target.value})}>{['text','paragraph','number','email','choice'].map(t=><option value={t} key={t}>{t}</option>)}</WorkspaceSelect><label className="wv-actions"><input type="checkbox" checked={!!field.required} onChange={e=>editField(field.id,{required:e.target.checked})}/>Required</label></div>{field.type==='choice'&&<label><span className="wv-label">Options, separated by commas</span><input className="wv-field" value={text(field.options)} maxLength={300} onChange={e=>editField(field.id,{options:e.target.value})}/></label>}</div>)}<Btn disabled={fields.length>=12||editor.saving} onClick={()=>editor.updateData(d=>({...d,fields:[...fields,{id:idOf(),label:'New question',type:'text',required:false}]}))}><I.plus size={14}/>Add question</Btn><SaveStrip editor={editor} canEdit={canEdit}/></>}
    {mode==='respond'&&<form className="wv-stack" onSubmit={submit}>{editor.dirty&&<Notice>Unsaved builder changes are not part of this response form.</Notice>}{!committedFields.length?<Empty title="No questions yet" description="The view creator must configure the form first." icon={I.form}/>:committedFields.map(field=><label key={field.id}><span className="wv-label">{field.label}{field.required?' *':''}</span>{field.type==='paragraph'?<textarea className="wv-textarea" required={field.required} maxLength={500} value={answers[field.id]||''} onChange={e=>setAnswers(v=>({...v,[field.id]:e.target.value}))}/>:field.type==='choice'?<WorkspaceSelect className="wv-field" required={field.required} value={answers[field.id]||''} onChange={e=>setAnswers(v=>({...v,[field.id]:e.target.value}))}><option value="">Choose an option</option>{[...new Set(text(field.options).split(',').map(x=>x.trim()).filter(Boolean))].map(option=><option key={option}>{option}</option>)}</WorkspaceSelect>:<input className="wv-field" type={['number','email'].includes(field.type)?field.type:'text'} required={field.required} maxLength={500} value={answers[field.id]||''} onChange={e=>setAnswers(v=>({...v,[field.id]:e.target.value}))}/>}</label>)}<Btn primary type="submit" disabled={sending||!committedFields.length||(!local&&!canCreateShared)} aria-busy={sending}>{sending?<><Spinner/>Submitting…</>:'Submit response'}</Btn></form>}
    {mode==='responses'&&(!responses.length?<Empty title="No responses yet" icon={I.form}/>:responses.map(response=><div className="wv-card" key={response.id} style={{borderRadius:24,padding:12}}><h3>{nameOf(members,response.created_by)} · {displayDay(response.created_at)}</h3>{Object.entries(response.answers||{}).map(([id,value])=><div key={id} style={{marginTop:8}}><p className="wv-muted">{committedFields.find(f=>f.id===id)?.label||'Previous question'}</p><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{String(value)}</p></div>)}</div>))}
  </div>;
}
function Channel({row,save,store,personal,canCreateShared,members}){
  const [body,setBody]=useState('');
  const [busy,setBusy]=useState(false);
  const sendingRef=useRef(false);
  const local=localId(row.id);
  const rows=(local?array(row.data?.messages):store.items.filter(r=>r.kind==='doc'&&r.data?.workspace_section==='rf-channel-message'&&r.data?.view_id===row.id)).slice().sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at)));
  const send=async e=>{
    e.preventDefault();if(sendingRef.current||!trim(body,2000))return;sendingRef.current=true;setBusy(true);
    try{
      if(local){if(rows.length>=30)throw Error('Private channel message limit reached.');const data={...row.data,messages:[...rows,{id:idOf(),body:trim(body,2000),created_by:personal.userId,created_at:new Date().toISOString()}]};validateViewPayload({data});await withRabbit(()=>save({data},row.id));}
      else{if(!canCreateShared)throw Error('Only active members can post.');await withRabbit(()=>store.save({kind:'doc',title:'Channel message: '+trim(row.title,140),body:trim(body,2000),data:{workspace_section:'rf-channel-message',view_id:row.id}}));}
      setBody('');toast.success('Message posted');
    }catch(err){toast.error(err?.message||'Could not post message');}finally{sendingRef.current=false;setBusy(false);}
  };
  return <div className="wv-stack"><Notice>{local?'Private notes on this browser only.':'A project discussion thread stored in the existing workspace. Refresh to see updates from other members; this is not live chat.'}</Notice>{!rows.length?<Empty title="No messages yet" icon={I.message}/>:rows.map(r=><div className="wv-row" style={{alignItems:'flex-start'}} key={r.id}><Glyph icon={I.message} tone="blue" small/><div className="wv-row-main"><h3>{String(r.created_by)===String(store.userId)?'You':nameOf(members,r.created_by)}</h3><p className="wv-small">{displayDay(r.created_at)}</p><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',marginTop:6,fontSize:14}}>{r.body}</p></div></div>)}{(canCreateShared||local)&&<form className="wv-stack" onSubmit={send}><textarea className="wv-textarea" aria-label="Message" placeholder="Write a project update…" maxLength={2000} value={body} onChange={e=>setBody(e.target.value)}/><div className="wv-actions"><Btn primary type="submit" disabled={busy||!trim(body,2000)} aria-busy={busy}>{busy?<><Spinner/>Posting…</>:'Post message'}</Btn></div></form>}</div>;
}

/** Actual content for the newly added rf-* views. Existing legacy views keep WorkspaceExtraView. */
export function ProjectWorkspaceViewContent({
  row,store,personal,tasks=[],tasksReady=true,tasksFailed=false,members=[],project,
  files=[],filesReady=false,filesFailed=false,activity=[],activityReady=false,activityFailed=false,activityHistory=null,
  isLeader=false,canCreateShared=false,onOpenTask,onMoveTask,canMoveTask=()=>false,canEditTask=()=>false,canClaimTask=()=>false,onClaimTask,assignmentLocked=()=>false,onNavigate,onDownload,downloadingIds=[],onDirtyChange,
}){
  const item=getWorkspaceCatalogEntry(row);
  if(!item)return null;
  const local=localId(row.id);
  const canEdit=local||(canCreateShared&&(isLeader||Boolean(store.userId&&String(store.userId)===String(row.created_by))));
  const save=async(payload,id)=>{
    validateViewPayload(payload);
    return local?personal.save(payload,id):store.save(payload,id);
  };
  const taskMeta=item.renderer==='timeline'?new Map(array(store?.items).filter(r=>r.kind==='task_meta').map(r=>[String(r.task_id),r.data||{}])):new Map();
  const timelineTasks=item.renderer==='timeline'?tasks.map(t=>({...t,start_date:dayKey(taskMeta.has(String(t.id))&&Object.prototype.hasOwnProperty.call(taskMeta.get(String(t.id)),'start_date')?taskMeta.get(String(t.id)).start_date:t.start_date)})):tasks;
  const taskProps={tasks,members,onOpen:onOpenTask};
  const galleryProps={files,filesReady,filesFailed,onDownload,onNavigate,downloadingIds};
  const isTaskView=['table','board','calendar','gantt','timeline','dashboard','team','workload','mindmap'].includes(item.renderer);
  const loadingLabel=isTaskView&&!tasksReady&&!tasksFailed?'Loading project tasks…':
    item.renderer==='activity'&&!activityReady&&!activityFailed?'Loading activity…':
    ['gallery','portfolio'].includes(item.renderer)&&!filesReady&&!filesFailed?'Loading project files…':null;
  if(loadingLabel)return <section className="rfwv" aria-label={row.title}><style>{css}</style><ViewLoading>{loadingLabel}</ViewLoading></section>;
  let content;
  if(isTaskView&&tasksFailed)content=<Notice>Project tasks could not be loaded. Use Refresh and try again.</Notice>;
  else switch(item.renderer){
    case 'table':content=item.key==='tracker'?<Tracker {...taskProps}/>:<TaskCollection {...taskProps} table={item.key!=='list'}/>;break;
    case 'board':content=<Board {...taskProps} onMove={onMoveTask} canMove={canMoveTask} onClaim={onClaimTask} canClaim={canClaimTask} assignmentLocked={assignmentLocked}/>;break;
    case 'calendar':content=item.key==='planner'?<Planner {...taskProps}/>:<CalendarView {...taskProps}/>;break;
    case 'gantt':content=<Gantt {...taskProps} store={store} project={project} onNavigate={onNavigate} canEditTask={canEditTask}/>;break;
    case 'timeline':content=<Timeline {...taskProps} tasks={timelineTasks} store={store}/>;break;
    case 'dashboard':content=item.key==='chart'?<ChartView tasks={tasks}/>:item.key==='report'?<ReportView tasks={tasks} members={members} project={project}/>:<Dashboard tasks={tasks} members={members} project={project}/>;break;
    case 'team':case 'workload':content=<TeamView tasks={tasks} members={members} workload={item.renderer==='workload'} directory={item.key==='directory'} onNavigate={onNavigate}/>;break;
    case 'mindmap':content=<MindMap {...taskProps} project={project}/>;break;
    case 'activity':content=<ActivityView activity={activity} activityReady={activityReady} activityFailed={activityFailed} activityHistory={activityHistory} members={members} tasks={tasks} onOpenTask={onOpenTask}/>;break;
    case 'gallery':content=<Gallery {...galleryProps}/>;break;
    case 'portfolio':content=<div className="wv-stack"><div className="wv-card" style={{borderRadius:24}}><h2>{project?.title||'Project'}</h2><p className="wv-muted" style={{marginTop:6,whiteSpace:'pre-wrap'}}>{project?.short_description||'No project description provided.'}</p></div><Gallery {...galleryProps}/></div>;break;
    case 'document':case 'prompt':content=<DocumentEditor row={row} save={save} canEdit={canEdit} prompt={item.renderer==='prompt'} meta={item}/>;break;
    case 'sheet':content=<Sheet row={row} save={save} canEdit={canEdit}/>;break;
    case 'whiteboard':content=<Whiteboard row={row} save={save} canEdit={canEdit}/>;break;
    case 'collection':case 'map':content=<CollectionEditor row={row} save={save} canEdit={canEdit} map={item.renderer==='map'}/>;break;
    case 'embed':case 'clip':content=<div className="wv-stack"><EmbedEditor row={row} save={save} canEdit={canEdit} clip={item.renderer==='clip'}/>{item.renderer==='clip'&&<Gallery {...galleryProps} files={files.filter(f=>String(f.mime_type||'').startsWith('video/'))}/>}</div>;break;
    case 'form':content=<FormView row={row} save={save} canEdit={canEdit} store={store} personal={personal} canCreateShared={canCreateShared} members={members}/>;break;
    case 'channel':content=<Channel row={row} save={save} store={store} personal={personal} canCreateShared={canCreateShared} members={members}/>;break;
    default:content=<Empty title="View unavailable" description="Choose another workspace view."/>;
  }
  return <section className="rfwv" aria-label={row.title}>
    <style>{css}</style><div className={originalSurface+" wv-card wv-content-enter"}>
      <div className="wv-header"><div className="wv-heading"><Glyph icon={item.icon} tone={item.tone}/><div style={{minWidth:0}}><h2 style={{overflowWrap:'anywhere'}}>{row.title}</h2><p className="wv-muted">{item.description}</p></div></div><span className="wv-chip wv-scope">{local?<><I.lock size={13}/>Private view</>:<><I.users size={14}/>Shared view</>}</span></div>
      <DirtyContext.Provider value={onDirtyChange}>{content}</DirtyContext.Provider>
    </div>
  </section>;
}
