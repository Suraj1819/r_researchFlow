import { createPortal } from 'react-dom';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '../../lib/supabase';
import { WorkspaceSelect, WorkspaceMemberSelect, WorkspacePngIcon } from './ProjectWorkspaceView';
import { WorkspaceActivityEvent, ActivityHistoryFooter } from './WorkspaceActivity';
import RunningRabbit from '../../components/ui/RunningRabbit';

/* -------------------------------------------------------
   Solid-Filled Geometric Icons (Matching ProjectsPage)
------------------------------------------------------- */

function solidIcon(path, file, rule = 'evenodd') {
    return function SolidIcon({ size = 16, className = '' }) {
        return <WorkspacePngIcon file={file} path={path} rule={rule} size={size} className={className}/>;
    };
}

const LayoutDashboard = solidIcon('M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z', 'rf-view-grid.png');
const List = solidIcon('M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z', 'rf-view-list.png');
const Columns3 = solidIcon('M3 4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4Zm7 0a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2V4Zm7 0a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2V4Z', 'rf-folder-kanban.png');
const ClipboardList = solidIcon('M9 2a2 2 0 0 0-2 2v1H5.5A2.5 2.5 0 0 0 3 7.5v12A2.5 2.5 0 0 0 5.5 22h13a2.5 2.5 0 0 0 2.5-2.5v-12A2.5 2.5 0 0 0 18.5 5H17V4a2 2 0 0 0-2-2H9Zm0 2h6v2H9V4Zm-1.5 7.25a.9.9 0 0 1 .9-.9h7.2a.9.9 0 1 1 0 1.8H8.4a.9.9 0 0 1-.9-.9Zm0 4a.9.9 0 0 1 .9-.9h5.2a.9.9 0 1 1 0 1.8H8.4a.9.9 0 0 1-.9-.9Z', 'rf-clipboard-list.png');
const CalendarDays = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z', 'rf-calendar-days.png');
const FileText = solidIcon('M6 2a2.5 2.5 0 0 0-2.5 2.5v15A2.5 2.5 0 0 0 6 22h12a2.5 2.5 0 0 0 2.5-2.5V8.75a1 1 0 0 0-.29-.71l-5.75-5.75A1 1 0 0 0 13.75 2H6Zm7.5 1.81L18.69 9H14.5a1 1 0 0 1-1-1V3.81ZM7.75 13a.9.9 0 0 1 .9-.9h6.7a.9.9 0 1 1 0 1.8h-6.7a.9.9 0 0 1-.9-.9Zm0 3.75a.9.9 0 0 1 .9-.9h4.7a.9.9 0 1 1 0 1.8h-4.7a.9.9 0 0 1-.9-.9Z', 'rf-file-text.png');
const Plus = solidIcon('M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z', 'rf-add.png');
const X = solidIcon('M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z', 'rf-close.png');
const Crown = solidIcon('M3 18h18v2H3v-2Zm0-11 4.5 4.5L12 5l4.5 6.5L21 7l-1.5 9h-15L3 7Z', 'rf-team-leader.png');
const Link2 = solidIcon('M10.5 13.5a1 1 0 0 1 0-1.41l3-3a1 1 0 1 1 1.41 1.41l-3 3a1 1 0 0 1-1.41 0ZM7.5 18.25a4.25 4.25 0 0 1 0-6l2-2a1 1 0 1 1 1.41 1.41l-2 2a2.25 2.25 0 0 0 3.18 3.18l2-2a1 1 0 1 1 1.41 1.41l-2 2a4.25 4.25 0 0 1-6 0Zm6.91-12.5a4.25 4.25 0 0 1 6 6l-2 2a1 1 0 1 1-1.41-1.41l2-2a2.25 2.25 0 0 0-3.18-3.18l-2 2a1 1 0 1 1-1.41 1.41l2-2Z', 'rf-link.png');
const CheckSquare = solidIcon('M5 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5Zm11.7 6.3a1 1 0 0 0-1.4-1.4L10.5 12.7l-1.8-1.8a1 1 0 1 0-1.4 1.4l2.5 2.5a1 1 0 0 0 1.4 0l5.5-5.5Z', 'rf-check-square.png');
const MessageSquare = solidIcon('M4 4a2.5 2.5 0 0 0-2.5 2.5v10A2.5 2.5 0 0 0 4 19h3.25l3.8 2.85a1 1 0 0 0 1.6-.8V19H20a2.5 2.5 0 0 0 2.5-2.5v-10A2.5 2.5 0 0 0 20 4H4Zm3 5.25a.9.9 0 0 1 .9-.9h8.2a.9.9 0 1 1 0 1.8H7.9a.9.9 0 0 1-.9-.9Zm0 3.75a.9.9 0 0 1 .9-.9h5.2a.9.9 0 1 1 0 1.8H7.9a.9.9 0 0 1-.9-.9Z', 'rf-message-square.png');
const Clock = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z', 'rf-clock.png');
const Paperclip = solidIcon('M16.5 6.25a3.75 3.75 0 0 0-5.3 0L5.3 12.15a5.25 5.25 0 0 0 7.42 7.42l5.9-5.9a1 1 0 1 0-1.41-1.41l-5.9 5.9a3.25 3.25 0 0 1-4.6-4.6l5.9-5.9a1.75 1.75 0 1 1 2.47 2.47l-5.9 5.9a.75.75 0 0 1-1.06-1.06l5.2-5.2a1 1 0 1 0-1.42-1.41l-5.2 5.2a2.75 2.75 0 0 0 3.89 3.89l5.9-5.9a3.75 3.75 0 0 0 0-5.3Z', 'rf-attachment.png');
const Trash2 = solidIcon('M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z', 'rf-trash.png');
const Pencil = solidIcon('M16.8 2 22 7.2l-2.7 2.7-5.2-5.2zM12.8 6l5.2 5.2-9.8 9.9L2 22l.9-6.2z', 'rf-edit.png');
const Loader2 = solidIcon('M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z', 'rf-loader.png');
const Search = solidIcon('M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z', 'rf-search.png');
const AlertCircle = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z', 'rf-alert-circle.png');
const CheckCircle2 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z', 'rf-check-circle.png');
const ArrowUpRight = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z', 'rf-arrow-up-right.png');
const Archive = solidIcon('M4 4h16v4H4V4Zm1 6h14v10H5V10Zm4 3v2h6v-2H9Z', 'rf-archive.png');
const Layers = solidIcon('M12 3 2 8l10 5 10-5-10-5Zm0 12.2L4.2 11.3 2 12.4l10 5 10-5-2.2-1.1L12 15.2Zm0 4L4.2 15.3 2 16.4l10 5 10-5-2.2-1.1L12 19.2Z', 'rf-layers.png');
const Flag = solidIcon('M5 3h2v18H5V3Zm3 1h11l-2 4.5 2 4.5H8V4Z', 'rf-priority.png');
const BarChart3 = solidIcon('M4 19h16v2H4v-2Zm2-7h3v6H6v-6Zm5-5h3v11h-3V7Zm5-3h3v14h-3V4Z', 'rf-view-chart.png');

const Megaphone = solidIcon('M3 9h4l12-5v16L7 15H3zM5 16h4l2 5H7zM21 9h2v6h-2z', 'rf-megaphone.png');
const TimelineIcon = solidIcon('M3 3h3v18H3zM8 4h12v4H8zM8 10h8v4H8zM8 16h13v4H8z', 'rf-view-timeline.png');
const RestoreIcon = solidIcon('M12 3a9 9 0 1 1-8 13l2-1a7 7 0 1 0 1-8l3 3H2V2l3 3a9 9 0 0 1 7-2z', 'rf-rotate-ccw.png');
const Filter = solidIcon('M3 5h18v2H3zm4 6h10v2H7zm3 6h4v2h-4z','rf-sliders.png');
const Chevron = solidIcon('M5 8l7 7 7-7 2 2-9 9-9-9z','rf-chevron-down.png');
const User = solidIcon('M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM3 22v-3a9 9 0 0 1 18 0v3z','rf-user.png');
const Sparkles = solidIcon('M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z','rf-sparkles.png');
const Tag = solidIcon('M3 3h9l10 10-9 9L3 12zm4 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z','rf-tag.png');
const Settings = solidIcon('M10 2h4l1 3 3 1 3 4-2 3v3l-3 4-3-1-3 1-4-3v-3l-2-3 2-4 3-1zm2 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8z','rf-settings.png');
const Right = solidIcon('M8 5l7 7-7 7 2 2 9-9-9-9z','rf-chevron-right.png');
const More = solidIcon('M5 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z','rf-view-more.png');
function DetailIcon({icon: Icon, tone='neutral', small=false}) {
 return <span className={`${iconBox} ${small?'h-8 w-8':'h-10 w-10 sm:h-11 sm:w-11'} ${TONES[tone]||TONES.neutral}`}><Icon size={small?15:20}/></span>;
}
function DetailLine({icon: Icon, children}) {
 return <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"><Icon size={13}/><span className="break-words">{children}</span></span>;
}
/* -------------------------------------------------------
   Design Tokens (Matching ProjectsPage)
------------------------------------------------------- */

const surface =
    'rf-ws-surface min-w-0 rounded-[28px] border border-zinc-200 bg-white p-3 shadow-sm transition-colors duration-200 dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none sm:rounded-[28px] sm:p-4';
const field =
    'min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400';
const textareaField =
    'w-full min-w-0 rounded-[22px] border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400';
const action =
    'inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/70';
const primary =
    'inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[#3D5875] bg-[#3D5875] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#324a63] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D5875] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#6885A5] dark:bg-[#4B6582]';
const iconBox = 'inline-flex shrink-0 items-center justify-center rounded-full';
const muted = 'text-sm text-zinc-500 dark:text-zinc-400';
const viewMotion = `@media (prefers-reduced-motion: no-preference) { .rf-ws-view { animation: rfWsViewEnter .26s cubic-bezier(.16,1,.3,1) both; } @keyframes rfWsViewEnter { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } } }`;

const TONES = {
    sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
    red: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
    neutral: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
};

const statuses = {
    todo: 'To do',
    in_progress: 'In progress',
    blocked: 'Blocked',
    completed: 'Completed'
};

const statusColors = {
    todo: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
    in_progress: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
    blocked: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
};

const dateLabel = (v) => {
    if (!v) return 'Not specified';
    const d = new Date(String(v).length === 10 ? v + 'T00:00:00' : v);
    return Number.isNaN(d.getTime())
        ? 'Not specified'
        : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const nameOf = (members, id) => members.find(m => m.student_id === id)?.student?.full_name || 'Member';

const safeUrl = (v) => {
    try {
        const u = new URL(v);
        return ['https:', 'http:'].includes(u.protocol) ? u.href : null;
    } catch {
        return null;
    }
};

const checked = ({ data, error }) => {
    if (error) throw error;
    return data;
};

const report = (e) => toast.error(e.message || 'Could not save change');

/* -------------------------------------------------------
   PendingLabel, InlineConfirm & Clean CompactSearch
------------------------------------------------------- */

function PendingLabel({ pending, label, children }) {
    return pending ? (
        <span role="status" className="inline-flex items-center gap-2 whitespace-nowrap">
            <span className="inline-flex shrink-0 items-center justify-center"><RunningRabbit size={24}/></span>
            {label}
        </span>
    ) : children;
}

function InlineDeleteButton({ id, armedId, setArmedId, busy, onConfirm, ariaLabel = 'Delete', size = 15, compact = true }) {
    const armed=armedId===id;
    const compactRef=useRef(null);
    useEffect(()=>{
        if(!armed)return;
        const outside=e=>{if(!busy&&!compactRef.current?.contains(e.target))setArmedId(null);};
        const key=e=>{if(e.key==='Escape'&&!busy){e.preventDefault();setArmedId(null);}};
        document.addEventListener('pointerdown',outside);
        document.addEventListener('keydown',key);
        return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key);};
    },[armed,busy,setArmedId]);
    return <span ref={compactRef} className="inline-flex max-w-full flex-wrap items-center gap-1.5" onClick={e=>e.stopPropagation()}>
        {!armed?<button type="button" aria-label={ariaLabel} aria-expanded={false} disabled={Boolean(busy)} className={action+(compact?' !px-3':' !min-h-8 !px-2.5')+' !text-rose-600 dark:!text-rose-400'} onClick={()=>setArmedId(id)}><Trash2 size={size}/></button>:
        <span role="group" aria-label="Confirm deletion" className="inline-flex flex-wrap items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-700 dark:bg-zinc-800">
            <button type="button" disabled={Boolean(busy)} aria-label="Cancel deletion" className={action+' !min-h-8 !px-2.5 !text-xs'} onClick={()=>setArmedId(null)}>Cancel</button>
            <button type="button" disabled={Boolean(busy)} aria-label="Confirm deletion" className="rounded-full bg-rose-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50" onClick={onConfirm}><PendingLabel pending={busy} label="Deleting…">Delete</PendingLabel></button>
        </span>}
    </span>;
}

function CompactSearch({value,onChange,placeholder,label}) {
    return <div className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 focus-within:border-slate-500 focus-within:ring-2 focus-within:ring-slate-500/10 dark:border-zinc-700 dark:bg-zinc-800/60">
        <Search size={16} className="text-zinc-400"/>
        <input aria-label={label} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent py-2.5 text-base outline-none placeholder:text-zinc-400 sm:text-sm"/>
        {value&&<button type="button" aria-label="Clear search" onClick={()=>onChange('')} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700"><X size={14}/></button>}
    </div>;
}

function LimitedList({rows,render,initial=6,className='space-y-2'}) {
    const [limit,setLimit]=useState(initial);
    const count=Math.min(rows.length,limit);
    return <><div className={className}>{rows.slice(0,count).map(render)}</div>
        {rows.length>initial&&<div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">{count} of {rows.length}</span>
            {count<rows.length&&<button type="button" className={action+' !min-h-9 !text-xs'} onClick={()=>setLimit(n=>n+initial)}>See more <Chevron size={13}/></button>}
            {limit>initial&&<button type="button" className={action+' !min-h-9 !text-xs'} onClick={()=>setLimit(initial)}>Show less <Chevron size={13} className="rotate-180"/></button>}
        </div>}
    </>;
}

function SmoothDisclosure({ open, children }) {
    const [mounted, setMounted] = useState(open);
    const [visible, setVisible] = useState(open);
    const [settled, setSettled] = useState(open);
    useLayoutEffect(() => {
        let frame, next, timer;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (open) {
            setMounted(true);
            setSettled(reduced);
            if (!reduced) timer = setTimeout(() => setSettled(true), 350);
            if (reduced) setVisible(true);
            else frame = requestAnimationFrame(() => { next = requestAnimationFrame(() => setVisible(true)); });
        } else {
            setVisible(false);
            setSettled(false);
            if (reduced) setMounted(false);
            else timer = setTimeout(() => setMounted(false), 300);
        }
        return () => { cancelAnimationFrame(frame); cancelAnimationFrame(next); clearTimeout(timer); };
    }, [open]);
    if (!mounted) return null;
    return <div aria-hidden={!open} inert={!open ? true : undefined} className="grid min-w-0 motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.22,1,.36,1)]" style={{gridTemplateRows: visible ? '1fr' : '0fr', opacity: visible ? 1 : 0}}><div className="min-h-0 min-w-0 overflow-hidden" style={{overflow: settled && visible && open ? 'visible' : 'hidden'}}>{children}</div></div>;
}

function ReadMoreText({value,className=''}) {
    const [expanded,setExpanded]=useState(false);
    const long=String(value||'').length>240||String(value||'').split('\n').length>4;
    return <div className={className}><p className={'whitespace-pre-wrap [overflow-wrap:anywhere] text-sm text-zinc-700 dark:text-zinc-300 '+(long&&!expanded?'line-clamp-4':'')}>{value}</p>{long&&<button type="button" aria-expanded={expanded} className="mt-1 inline-flex items-center gap-1 rounded-full py-1 text-xs font-semibold text-sky-700 dark:text-sky-400" onClick={()=>setExpanded(v=>!v)}>{expanded?'Show less':'Read more'}<Chevron size={12} className={expanded?'rotate-180':''}/></button>}</div>;
}

const LoadingPanel=({children})=><div role="status" className="flex min-h-20 items-center justify-center gap-3 text-sm text-zinc-500 dark:text-zinc-400"><RunningRabbit size={28}/>{children}</div>;
const FieldCaption=({icon:Icon,children})=><span className="flex items-center gap-2"><Icon size={15} className="text-sky-600 dark:text-sky-400"/>{children}</span>;
const timeLabel=v=>{if(!v)return 'Not specified';const d=new Date(v);return Number.isNaN(d.getTime())?'Not specified':d.toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});};


/* -------------------------------------------------------
   Low-Egress Data Hooks
------------------------------------------------------- */

const ITEM_COLUMNS = 'id,project_id,task_id,related_task_id,kind,title,body,due_date,data,created_by,created_at,updated_at';

export function useWorkspaceItems(projectId, userId, enabled) {
    const client = useQueryClient();
    const key = ['workspace-items', projectId, userId];

    const query = useQuery({
        queryKey: key,
        enabled: !!(projectId && userId && enabled),
        retry: 1,
        staleTime: 5 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        queryFn: async () => {
            const rows = [];
            for (let i = 0; ; i += 500) {
                const page = checked(
                    await supabase
                        .from('project_workspace_items')
                        .select(ITEM_COLUMNS)
                        .eq('project_id', projectId)
                        .order('created_at')
                        .order('id')
                        .range(i, i + 499)
                );
                rows.push(...page);
                if (page.length < 500) return rows;
            }
        }
    });

    const save = async (value, id) => {
        await client.cancelQueries({queryKey:key,exact:true});
        const q = supabase.from('project_workspace_items');
        const row = checked(
            await (id
                ? q.update(value).eq('id', id).eq('project_id', projectId)
                : q.insert({ ...value, project_id: projectId, created_by: userId })
            ).select(ITEM_COLUMNS).single()
        );
        client.setQueryData(key, old => {const rows=old||[];return rows.some(r=>r.id===row.id)?rows.map(r=>r.id===row.id?row:r):[...rows,row];});
        if(row.task_id)void client.invalidateQueries({queryKey:['activity',projectId]});
        return row;
    };

    const remove = async (id) => {
        await client.cancelQueries({queryKey:key,exact:true});
        checked(
            await supabase
                .from('project_workspace_items')
                .delete()
                .eq('id', id)
                .eq('project_id', projectId)
                .select('id')
                .single()
        );
        client.setQueryData(key, old => (old || []).filter(r => r.id !== id));
        void client.invalidateQueries({queryKey:['activity',projectId]});
    };

    return { ...query, items: query.data || [], save, remove, userId };
}

export function useWorkspaceAcademics(projectId, userId, enabled) {
    return useQuery({
        queryKey: ['workspace-academics', projectId, userId],
        enabled: !!(projectId && userId && enabled),
        retry: 1,
        staleTime: 15 * 60 * 1000,
        refetchOnWindowFocus: false,
        queryFn: async () => checked(await supabase.rpc('rf_workspace_member_academics', { p_project: projectId }))
    });
}

export async function transferLeadership(projectId, studentId) {
    return checked(await supabase.rpc('rf_workspace_transfer_leadership', { p_project: projectId, p_new_leader: studentId }));
}

/* -------------------------------------------------------
   Modal & Shared UI
------------------------------------------------------- */


const extensionDialogStyles = `
dialog.rf-ws-dialog[open] {position:fixed;inset:0;display:flex;flex-direction:column;box-sizing:border-box;overflow:hidden;margin:auto;width:min(520px,calc(100vw - 24px));max-width:calc(100vw - 24px);max-height:min(88dvh,840px);padding:0;border-radius:28px;}
dialog.rf-ws-dialog[data-rf-dialog-size="wide"][open] {width:min(960px,calc(100vw - 32px));}
dialog.rf-ws-dialog::backdrop {background:rgb(15 23 42 / .48);backdrop-filter:blur(2px);}
dialog.rf-ws-dialog > header,dialog.rf-ws-dialog > footer {flex-shrink:0;}
dialog.rf-ws-dialog > .rf-ws-dialog-body {flex:1 1 auto;min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;}
dialog.rf-ws-dialog textarea {resize:vertical;}
dialog.rf-ws-dialog .rf-ws-dialog-body form .rf-workspace-select {min-width:0;}
dialog.rf-ws-dialog .rf-task-entry {min-width:0;flex-wrap:wrap;border:1px solid rgb(161 161 170 / .20);border-radius:18px;padding:8px 10px;overflow-wrap:anywhere;}
dialog.rf-ws-dialog .rf-task-entry > .flex-1 {min-width:0;}
@media(max-width:639px) {
 dialog.rf-ws-dialog[open],dialog.rf-ws-dialog[data-rf-dialog-size="wide"][open] {width:calc(100vw - 16px);max-width:calc(100vw - 16px);max-height:calc(100dvh - 16px);border-radius:24px;}
 dialog.rf-ws-dialog .rf-ws-dialog-body {padding:12px;}
 dialog.rf-ws-dialog :is(input,textarea,select):not([type=checkbox]):not([type=radio]),dialog.rf-ws-dialog .rf-workspace-select-trigger {font-size:16px;}
 dialog.rf-ws-dialog .rf-dialog-actions {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
 dialog.rf-ws-dialog .rf-dialog-actions > button {width:100%;min-width:0;white-space:normal;padding-inline:10px;}
 dialog.rf-ws-dialog > footer > span[role=status] {width:100%;}
 dialog.rf-ws-dialog > footer > button {flex:1 1 0;min-width:0;white-space:normal;padding-inline:10px;}
}
@media(prefers-reduced-motion:no-preference) {
 dialog.rf-ws-dialog[open] {animation:rfExtensionEnter .28s cubic-bezier(.16,1,.3,1) both;}
 dialog.rf-ws-dialog[open][data-closing=true] {animation:rfExtensionExit .22s ease both;}
 @keyframes rfExtensionEnter {from {opacity:0;transform:translateY(8px) scale(.98);}to {opacity:1;transform:none;}}
 @keyframes rfExtensionExit {to {opacity:0;transform:translateY(5px) scale(.99);}}
}
`;

const taskDialogStyles = `
dialog.rf-ws-dialog[data-rf-task-dialog="true"][data-rf-dialog-size="wide"][open] {
    position:fixed; inset:0; margin:auto; box-sizing:border-box;
    display:flex; flex-direction:column; overflow:hidden;
    width:min(1180px,calc(100vw - 40px)); max-width:min(1180px,calc(100vw - 40px));
    max-height:min(90dvh, 900px); border-radius:30px; padding:0;
}
dialog[data-rf-task-dialog="true"] > header { min-height:64px; padding:14px 20px; }
dialog[data-rf-task-dialog="true"] > header h2 { font-size:17px; }
dialog[data-rf-task-dialog="true"] > header > button:focus-visible { outline:2px solid #9ca3af; outline-offset:2px; }
dialog.rf-ws-dialog[data-rf-task-dialog="true"] > .rf-ws-dialog-body {
    flex:1 1 auto; min-height:0; min-width:0; width:100%; box-sizing:border-box;
    overflow-y:auto; overflow-x:hidden; overscroll-behavior:contain;
    scrollbar-width:thin; scrollbar-gutter:stable; padding:18px;
}
dialog[data-rf-task-dialog="true"] .rf-task-details-grid {
    display:grid; grid-template-columns:minmax(0,1.65fr) minmax(280px,1fr);
    align-items:start; gap:16px; min-width:0;
}
dialog[data-rf-task-dialog="true"] .rf-task-aside .rf-workspace-select-trigger {min-height:44px;padding-inline:16px;font-size:14px;}
@media(max-width:639px){dialog[data-rf-task-dialog="true"] .rf-task-aside .rf-workspace-select-trigger{font-size:16px;}}
dialog[data-rf-task-dialog="true"] .rf-task-main { display:flex; flex-direction:column; min-width:0; gap:14px; }
dialog.rf-ws-dialog[data-rf-task-dialog="true"] .rf-ws-surface {
    border-radius:25px; padding:18px; box-shadow:none; min-width:0;
}
dialog[data-rf-task-dialog="true"] .rf-task-details-grid h3 { font-size:15px; line-height:1.4; }
dialog[data-rf-task-dialog="true"] .rf-task-details-grid label { min-width:0; overflow-wrap:anywhere; }
dialog[data-rf-task-dialog="true"] .rf-task-details-grid :is(input,select,textarea):not([type="checkbox"]):not([type="radio"]) {
    min-width:0; max-width:100%; box-sizing:border-box;
}
dialog[data-rf-task-dialog="true"] .rf-task-details-grid :is(input,select):not([type="checkbox"]):not([type="radio"]) { min-height:42px; }
dialog[data-rf-task-dialog="true"] .rf-task-details-grid :is(input,select,textarea):not([type="checkbox"]):not([type="radio"]):focus {
    outline:none!important; border-color:#6885a5; box-shadow:0 0 0 2px rgb(104 133 165 / .18)!important;
}
dialog[data-rf-task-dialog="true"] .rf-task-details-grid textarea { border-radius:19px; resize:vertical; }
dialog[data-rf-task-dialog="true"] .rf-task-details-grid .rf-task-description { min-height:112px; }
dialog[data-rf-task-dialog="true"] .rf-task-details-grid form.flex > :is(input,select) { flex:1 1 0; min-width:0; }
dialog[data-rf-task-dialog="true"] .rf-task-details-grid .rf-task-aside { min-width:0; align-self:start; }
dialog[data-rf-task-dialog="true"] .rf-task-footer { padding:10px 18px; }
@media(max-width:767px) {
    dialog.rf-ws-dialog[data-rf-task-dialog="true"][data-rf-dialog-size="wide"][open] {
        width:calc(100vw - 20px); max-width:calc(100vw - 20px); max-height:calc(100dvh - 20px); border-radius:22px;
    }
    dialog[data-rf-task-dialog="true"] > header { min-height:56px; padding:10px 14px; }
    dialog.rf-ws-dialog[data-rf-task-dialog="true"] > .rf-ws-dialog-body { padding:12px; scrollbar-gutter:auto; }
    dialog[data-rf-task-dialog="true"] .rf-task-details-grid { grid-template-columns:minmax(0,1fr); gap:12px; }
    dialog[data-rf-task-dialog="true"] .rf-task-main { display:contents; }
    dialog[data-rf-task-dialog="true"] #rf-task-core { order:0; }
    dialog[data-rf-task-dialog="true"] .rf-task-aside { order:1; }
    dialog[data-rf-task-dialog="true"] .rf-task-main > :not(#rf-task-core) { order:2; }
    dialog.rf-ws-dialog[data-rf-task-dialog="true"] .rf-ws-surface { padding:14px; border-radius:20px; }
    dialog[data-rf-task-dialog="true"] .rf-task-details-grid :is(input,select,textarea):not([type="checkbox"]):not([type="radio"]) { font-size:16px; }
    dialog[data-rf-task-dialog="true"] .rf-task-footer { padding:9px 12px; }
}
@media(max-width:767px) {
    dialog[data-rf-task-dialog="true"] .rf-task-footer {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:8px;padding:10px 12px max(10px,env(safe-area-inset-bottom));}
    dialog[data-rf-task-dialog="true"] .rf-task-save-status {grid-column:1/-1;width:100%;margin:0;text-align:center;min-height:18px;}
    dialog[data-rf-task-dialog="true"] .rf-task-footer > button {width:100%;min-width:0;min-height:44px;white-space:nowrap;font-size:13px;padding:8px;}
    dialog[data-rf-task-dialog="true"] .rf-task-activity-tabs {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;overflow:visible;}
    dialog[data-rf-task-dialog="true"] .rf-task-activity-tabs > button {min-width:0;justify-content:center;flex-wrap:wrap;gap:4px;padding:8px 3px;font-size:11px;line-height:1.2;white-space:normal;}
    dialog[data-rf-task-dialog="true"] .rf-task-activity-tabs > button svg {flex-shrink:0;width:12px;height:12px;}
    dialog[data-rf-task-dialog="true"] .rf-task-details-grid form.flex > .rf-workspace-select {flex:1 1 0;min-width:0;}
}
@media(max-width:360px) {
    dialog[data-rf-task-dialog="true"] .rf-task-details-grid form.flex { flex-wrap:wrap; }
    dialog[data-rf-task-dialog="true"] .rf-task-details-grid form.flex > :is(input,select) { flex-basis:100%; }
}
`;

function Modal({ title, children, onClose, wide = false, busy = false, icon: Icon, tone = 'violet', footer, taskDetails = false }) {
    const ref = useRef(null), body = useRef(null), closeTimer = useRef(null);
    const [closing, setClosing] = useState(false);
    const headingId = useId();
    useEffect(() => {
        const d = ref.current;
        if (!d) return;
        const previous = document.activeElement;
        const overflow = document.body.style.overflow;
        if (!d.open) d.showModal();
        document.body.style.overflow = 'hidden';
        d.querySelector('[aria-label="Close"]')?.focus({ preventScroll:true });
        if (body.current) body.current.scrollTop = 0;
        return () => {
            clearTimeout(closeTimer.current);
            if (d.open) d.close();
            document.body.style.overflow = overflow;
            if (previous instanceof HTMLElement && previous.isConnected) previous.focus({preventScroll:true});
        };
    }, []);
    const close = () => {
        if (busy || closing) return;
        setClosing(true);
        closeTimer.current = setTimeout(onClose, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
    };
    return (
        <dialog ref={ref} aria-labelledby={headingId} aria-busy={Boolean(busy)||undefined}
            data-rf-dialog-size={wide?'wide':'compact'} data-rf-task-dialog={taskDetails? 'true':undefined} data-closing={closing}
            onCancel={e=>{e.preventDefault();close();}}
            onClick={e=>{if(e.target!==e.currentTarget)return;const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}
            className="rf-ws-dialog border border-zinc-200 bg-white p-0 text-zinc-950 shadow-2xl dark:border-zinc-700/60 dark:bg-zinc-900 dark:text-white">
            <style>{extensionDialogStyles}{taskDetails ? taskDialogStyles : ""}{`.rf-ws-dialog button:disabled:has([role="status"]) { opacity: 1; cursor: wait; }`}</style>
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-zinc-100 bg-white px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-900 sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                    {Icon && <span className={`${iconBox} h-9 w-9 ${TONES[tone]}`}><Icon size={17}/></span>}
                    <h2 id={headingId} className="min-w-0 break-words text-base font-bold tracking-tight text-zinc-950 dark:text-white">{title}</h2>
                </div>
                <button type="button" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 disabled:opacity-50" disabled={Boolean(busy)||closing} onClick={close} aria-label="Close"><X size={16}/></button>
            </header>
            <div ref={body} className="rf-ws-dialog-body space-y-3 p-4 sm:p-5">{children}</div>
            {footer&&<footer className={(taskDetails?'rf-task-footer ':'')+'flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-zinc-200 bg-white px-4 py-3 dark:border-zinc-700 dark:bg-zinc-900 sm:px-5'}>{typeof footer==='function'?footer(close):footer}</footer>}
        </dialog>
    );
}

const builtins = [
    ['overview', 'Summary', LayoutDashboard],
    ['list', 'List', List],
    ['tasks', 'Board', Columns3],
    ['forms', 'Forms', ClipboardList]
];

const extraTypes = {
    list: 'Task list',
    timeline: 'Timeline',
    docs: 'Docs',
    forms: 'Forms'
};

const NAV_CATALOG = [
    { key: 'noticeboard', label: 'Noticeboard', viewType: 'noticeboard', statusFilter: 'all', description: 'Publish team announcements and important updates.', icon: Megaphone, tone: 'amber' },
    { key: 'archived', label: 'Archived work items', viewType: 'list', statusFilter: 'completed', description: 'Archive completed work explicitly and restore it when needed.', icon: Archive, tone: 'neutral' },
    { key: 'attachments', label: 'Attachments', viewType: 'docs', statusFilter: 'all', description: 'Browse shared links, specs, and project references in one place.', icon: Paperclip, tone: 'sky' },
    { key: 'backlog', label: 'Backlog', viewType: 'list', statusFilter: 'todo', description: 'Focus on queued tasks waiting to be picked up by the team.', icon: Layers, tone: 'amber' },
    { key: 'calendar', label: 'Calendar', viewType: 'timeline', statusFilter: 'all', description: 'Track scheduled deadlines and upcoming project dates.', icon: CalendarDays, tone: 'emerald' },
    { key: 'docs', label: 'Docs', viewType: 'docs', statusFilter: 'all', description: 'Create shared notes, architecture specs, and meeting minutes.', icon: FileText, tone: 'violet' },
    { key: 'list', label: 'List', viewType: 'list', statusFilter: 'all', description: 'Inspect all tasks in a clean filterable table or card view.', icon: List, tone: 'sky' },
    { key: 'releases', label: 'Releases', viewType: 'timeline', statusFilter: 'all', description: 'Coordinate milestones, freeze dates, and delivery checkpoints.', icon: Flag, tone: 'amber' },
    { key: 'reports', label: 'Reports', viewType: 'list', statusFilter: 'in_progress', description: 'Monitor active in-progress work and team bottlenecks.', icon: BarChart3, tone: 'emerald' },
    { key: 'timeline', label: 'Timeline', viewType: 'timeline', statusFilter: 'all', description: 'Plan milestones and deadlines along a chronological schedule.', icon: CalendarDays, tone: 'violet' },
];

export const workspaceThemes = {
    neutral: '',
    glacier: 'bg-gradient-to-br from-sky-50 to-white dark:from-sky-950 dark:to-zinc-900',
    sage: 'bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950 dark:to-zinc-900',
    warm: 'bg-gradient-to-br from-amber-50 to-white dark:from-amber-950 dark:to-zinc-900',
    lavender: 'bg-gradient-to-br from-violet-50 to-white dark:from-violet-950 dark:to-zinc-900',
};

function ThemePicker({ store }) {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const theme = store.items.find(r => r.kind === 'theme');
    const selected = theme?.data?.preset || 'neutral';

    async function choose(preset) {
        setBusy(preset);
        try {
            await store.save({ ...(theme ? {} : { kind: 'theme' }), title: 'Workspace appearance', data: { ...theme?.data, preset } }, theme?.id);
            toast.success('Appearance saved');
            setOpen(false);
        } catch (e) {
            report(e);
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <button type="button" aria-label="Appearance" title="Appearance" className={action + ' shrink-0 !h-11 !w-11 !p-0 sm:!w-auto sm:!px-4'} disabled={store.isError || store.isLoading} onClick={() => setOpen(true)}>
                <Settings size={17}/><span className="hidden sm:inline">Appearance</span>
            </button>
            {open && (
                <Modal title="Workspace appearance" busy={busy} onClose={() => setOpen(false)} icon={Settings} tone="violet">
                    <div className="space-y-1">{Object.keys(workspaceThemes).map(key => <button key={key} type="button" disabled={!!busy} onClick={()=>choose(key)} className={'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium capitalize hover:bg-zinc-100 dark:hover:bg-zinc-800 '+(selected===key?'bg-zinc-100 dark:bg-zinc-800':'')}><span className={'h-5 w-5 rounded-full '+({neutral:'bg-zinc-400',glacier:'bg-sky-400',sage:'bg-emerald-400',warm:'bg-amber-400',lavender:'bg-violet-400'}[key])}/><PendingLabel pending={busy===key} label="Saving…">{key}</PendingLabel>{selected===key && <CheckCircle2 className="ml-auto text-emerald-500"/>}</button>)}</div>
                </Modal>
            )}
        </>
    );
}

/* -------------------------------------------------------
   WorkspaceTopNav (Default: Summary, List, Board, Forms + Add to navigation popover)
------------------------------------------------------- */

export function WorkspaceTopNav({ tab, onSelect, store, isLeader }) {
    const [pickerOpen, setPickerOpen] = useState(false);
    const [selectedKey, setSelectedKey] = useState('archived');
    const [customOpen, setCustomOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [view, setView] = useState('list');
    const [filter, setFilter] = useState('all');
    const [busy, setBusy] = useState(false);
    const [armedDelete, setArmedDelete] = useState(null);
    const pickerRef = useRef(null);
    const plusRef = useRef(null);
    const [pickerPosition,setPickerPosition] = useState({left:8,top:0,width:320});
    useEffect(() => {
        if (!pickerOpen) return;
        const update = () => {
            const r = plusRef.current?.getBoundingClientRect();
            if (!r) return;
            const mobile = window.innerWidth < 640;
            const width = Math.min(620, window.innerWidth - 24);
            setPickerPosition(mobile ? {position:'fixed', left:'50%', top:'50%', transform:'translate(-50%, -50%)', width, maxHeight:'calc(100dvh - 32px)'} : {position:'fixed',left:Math.max(12,Math.min(r.right-width,window.innerWidth-width-12)),top:Math.max(12,Math.min(r.bottom+8,window.innerHeight-Math.min(440,window.innerHeight-24))),width,maxHeight:'min(440px,calc(100dvh - 24px))'});
        };
        update();
        window.addEventListener('resize', update);
        window.addEventListener('scroll',update,true);
        const el = scrollRef.current;
        el?.addEventListener('scroll', update);
        return () => {window.removeEventListener('resize', update);window.removeEventListener('scroll',update,true);el?.removeEventListener('scroll', update);};
    }, [pickerOpen]);
    const scrollRef = useRef(null);
    const pan = useRef(null);


    useEffect(() => {
        if (!pickerOpen) return;
        const onDown = (e) => {
            if (!pickerRef.current?.contains(e.target) && !plusRef.current?.contains(e.target)) setPickerOpen(false);
        };
        const onKey = (e) => {
            if (e.key === 'Escape') setPickerOpen(false);
        };
        document.addEventListener('pointerdown', onDown);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('pointerdown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [pickerOpen]);

    const views = store.items.filter(r => r.kind === 'view');
    const allTabs = [
        ...builtins,
        ...views.map(r => {
            const catalogEntry = NAV_CATALOG.find(c => c.key === r.data?.catalog_key);
            const fallbackIcon = r.data?.view_type === 'timeline' ? CalendarDays : r.data?.view_type === 'docs' ? FileText : List;
            return ['view-' + r.id, r.title, catalogEntry?.icon || fallbackIcon];
        })
    ];

    const themeRow = store.items.find(r=>r.kind==='theme');
    const nav = themeRow?.data?.navigation || {};
    const [menu,setMenu] = useState(null);
    const [rename,setRename] = useState(null);
    const [drag,setDrag] = useState(null);
    const [over,setOver] = useState(null);
    const [confirmRemove,setConfirmRemove] = useState(false);
    const tabs = [...allTabs].filter(t=>!(nav.hidden||[]).includes(t[0])).sort((a,b)=>{const rank=id=>{const i=(nav.order||[]).indexOf(id);return i<0?10000:i;};return rank(a[0])-rank(b[0]);}).map(t=>[t[0],nav.labels?.[t[0]]||t[1],t[2]]);
    async function saveNav(next) { if(busy)return false; setBusy('navigation'); try {await store.save({...(themeRow?{}:{kind:'theme'}),title:'Workspace appearance',data:{...themeRow?.data,navigation:{...nav,...next}}},themeRow?.id);return true;} catch(e){report(e);return false;} finally{setBusy(false);} }
    async function move(id,target) {const order=tabs.map(t=>t[0]);const from=order.indexOf(id);if(from<0||target<0||target>=order.length||from===target)return;order.splice(target,0,order.splice(from,1)[0]);await saveNav({order});setMenu(null);}
    useEffect(()=>{if(!menu)return;const close=e=>{if(!e.target.closest('[data-rf-tab-menu]')){setMenu(null);setConfirmRemove(false);}};const key=e=>{if(e.key==='Escape'){setMenu(null);setConfirmRemove(false);}};document.addEventListener('pointerdown',close);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',key);};},[menu]);
    const activeCatalog = NAV_CATALOG.find(c => c.key === selectedKey) || NAV_CATALOG[0];
    const ActivePreviewIcon = activeCatalog.icon;
    const catalogTabIds = item => [
        ...(item.key === 'list' ? ['list'] : []),
        ...views.filter(r => r.data?.catalog_key ? r.data.catalog_key === item.key : r.title.toLowerCase() === item.label.toLowerCase()).map(r => 'view-' + r.id)
    ];
    const visibleCatalogTab = item => catalogTabIds(item).find(id => tabs.some(t => t[0] === id));
    const alreadyInNav = !!visibleCatalogTab(activeCatalog);

    async function addCatalogToNav() {
        if (busy) return;
        const visible = visibleCatalogTab(activeCatalog);
        if (visible) {
            onSelect(visible);
            setPickerOpen(false);
            return;
        }
        const hiddenId = catalogTabIds(activeCatalog).find(id => (nav.hidden || []).includes(id));
        if (hiddenId) {
            if (await saveNav({hidden: (nav.hidden || []).filter(id => id !== hiddenId), order: [...tabs.map(t => t[0]), hiddenId]})) {
                onSelect(hiddenId);
                setPickerOpen(false);
                toast.success(`${activeCatalog.label} added to navigation`);
            }
            return;
        }
        setBusy('catalog');
        try {
            const row = await store.save({
                kind: 'view',
                title: activeCatalog.label,
                data: {
                    view_type: ['reports','attachments','calendar','releases','archived','backlog','noticeboard'].includes(activeCatalog.key) ? activeCatalog.key : activeCatalog.viewType,
                    status_filter: activeCatalog.statusFilter,
                    catalog_key: activeCatalog.key
                }
            });
            onSelect('view-' + row.id);
            setPickerOpen(false);
            toast.success(`${activeCatalog.label} added to navigation`);
        } catch (e) {
            report(e);
        } finally {
            setBusy(false);
        }
    }

    async function add(e) {
        e.preventDefault();
        setBusy('custom');
        try {
            const row = await store.save({
                kind: 'view',
                title: title.trim(),
                data: { view_type: view, status_filter: filter }
            });
            onSelect('view-' + row.id);
            setCustomOpen(false);
            setTitle('');
            toast.success('View added');
        } catch (e) {
            report(e);
        } finally {
            setBusy(false);
        }
    }

    const current = views.find(r => 'view-' + r.id === tab);

    return (
        <section className={surface + ' relative !p-2'}>
            <div ref={scrollRef} onWheel={e=>{if(e.shiftKey && Math.abs(e.deltaY)>Math.abs(e.deltaX)) e.currentTarget.scrollLeft+=e.deltaY;}} onPointerDown={e=>{if(e.pointerType==='mouse' && !e.target.closest('button,[draggable="true"]')){pan.current={x:e.clientX,left:e.currentTarget.scrollLeft};e.currentTarget.setPointerCapture(e.pointerId);}}} onPointerMove={e=>{if(pan.current)e.currentTarget.scrollLeft=pan.current.left+pan.current.x-e.clientX;}} onPointerUp={()=>{pan.current=null;}} onPointerCancel={()=>{pan.current=null;}} className="min-w-0 w-full overflow-x-auto overscroll-x-contain [touch-action:pan-x_pan-y] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <nav aria-label="Project views" className="flex w-max min-w-full items-center gap-1 sm:gap-1.5">
                    {tabs.map(([id,label,Icon],index)=><div key={id} draggable={!!isLeader&&!busy && typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches} onDragStart={e=>{setDrag(id);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',id);}} onDragEnd={()=>{setDrag(null);setOver(null);}} onDragOver={e=>{if(drag&&isLeader){e.preventDefault();setOver(id);const el=scrollRef.current;if(el){const r=el.getBoundingClientRect();if(e.clientX<r.left+36)el.scrollLeft-=14;else if(e.clientX>r.right-36)el.scrollLeft+=14;}}}} onDrop={e=>{e.preventDefault();if(drag&&isLeader)move(drag,index);setDrag(null);setOver(null);}} className={'group flex shrink-0 items-center rounded-full transition-all duration-200 '+(tab===id?'bg-slate-100 dark:bg-slate-800 ':'')+(drag===id?'scale-95 opacity-50 ':'')+(over===id&&drag!==id?'ring-2 ring-sky-400 ':'')}>
                    <div className="relative hidden sm:grid ml-2 h-7 w-7 shrink-0 place-items-center"><Icon size={15} className={isLeader?'group-hover:opacity-0 group-focus-within:opacity-0':''}/>{isLeader&&<button type="button" data-rf-tab-menu aria-label={'Options for '+label} className="absolute inset-0 grid place-items-center rounded-full text-zinc-500 opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 hover:bg-zinc-200 dark:hover:bg-zinc-700" onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setConfirmRemove(false);setMenu(menu?.id===id?null:{id,label,index,left:Math.max(8,Math.min(innerWidth-205,r.left)),top:Math.min(r.bottom+6,innerHeight-220)});}}><More size={15}/></button>}</div>
                    <button type="button" onClick={()=>onSelect(id)} aria-label={label} title={label} aria-current={tab===id?'page':undefined} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 sm:pl-1 text-sm font-semibold text-zinc-700 dark:text-zinc-200"><Icon size={16} className="sm:hidden"/><span>{label}</span></button></div>)}
                {isLeader && <ThemePicker store={store} />}
                <button
                    type="button"
                    ref={plusRef}
                    aria-label="Add view to navigation"
                    aria-expanded={pickerOpen}
                    title="Add view to navigation"
                    className={action + ' shrink-0 !h-11 !w-11 !p-0'}
                    disabled={store.isError || store.isLoading}
                    onClick={() => setPickerOpen(v => !v)}
                >
                    <Plus size={16} />
                </button>
                </nav>
            </div>

            {menu && createPortal(<div data-rf-tab-menu role="dialog" aria-label="Tab options" style={{position:'fixed',left:menu.left,top:Math.max(8,menu.top),zIndex:9999,width:195}} className="space-y-1 rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">{[['Rename',()=>{setRename({id:menu.id,value:menu.label});setMenu(null);},false],['Move tab left',()=>move(menu.id,menu.index-1),menu.index===0],['Move tab right',()=>move(menu.id,menu.index+1),menu.index===tabs.length-1]].map(([label,fn,disabled])=><button key={label} type="button" disabled={disabled||!!busy} onClick={fn} className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-zinc-100 disabled:opacity-40 dark:hover:bg-zinc-800">{label}</button>)}<div className="border-t border-zinc-200 pt-1 dark:border-zinc-700"><button type="button" disabled={tabs.length<=1||!!busy} onClick={async()=>{const id=menu.id;if(await saveNav({hidden:[...new Set([...(nav.hidden||[]),id])]})){if(tab===id)onSelect(tabs.find(t=>t[0]!==id)?.[0]||'overview');setMenu(null);}}} className="w-full rounded-xl px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50 disabled:opacity-40"><PendingLabel pending={busy==='navigation'} label="Removing…">Remove</PendingLabel></button></div></div>,document.body)}
            {rename&&<Modal title="Rename tab" busy={!!busy} onClose={()=>setRename(null)}><form onSubmit={async e=>{e.preventDefault();if(rename.value.trim()&&await saveNav({labels:{...nav.labels,[rename.id]:rename.value.trim()}}))setRename(null);}}><input className={field} maxLength={80} required value={rename.value} onChange={e=>setRename({...rename,value:e.target.value})}/><button className={primary+' mt-3'} disabled={!!busy||!rename.value.trim()}><PendingLabel pending={busy==='navigation'} label="Saving…">Save</PendingLabel></button></form></Modal>}
            {pickerOpen && createPortal(
                <>
                <div className="fixed inset-0 z-[9999] bg-black/25 sm:hidden" onClick={()=>setPickerOpen(false)} aria-hidden="true" />
                <div data-rf-view-picker ref={pickerRef}
                    role="dialog"
                    aria-label="Views catalog"
                    style={pickerPosition} className="z-[10000] grid min-w-0 max-h-[65dvh] overflow-y-auto overscroll-contain rounded-[24px] border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900 sm:grid-cols-[225px_1fr] rf-ws-view"
                >
                    <div className="min-h-0 max-h-[42dvh] sm:max-h-72 overflow-y-auto border-b border-zinc-100 p-2 dark:border-zinc-800 sm:border-b-0 sm:border-r">
                        <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">Views</p>
                        {allTabs.filter(t=>(nav.hidden||[]).includes(t[0]) && !NAV_CATALOG.some(item => catalogTabIds(item).includes(t[0]))).map(([id,label,Icon])=><button key={id} disabled={!isLeader||!!busy} type="button" className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={async()=>{if(await saveNav({hidden:nav.hidden.filter(x=>x!==id)})){onSelect(id);setPickerOpen(false);}}}><Icon size={15}/>Restore {nav.labels?.[id]||label}</button>)}
                        {NAV_CATALOG.map(item => {
                            const Icon = item.icon;
                            const selected = item.key === activeCatalog.key;
                            const added = !!visibleCatalogTab(item);
                            return (
                                <button
                                    key={item.key}
                                    type="button"
                                    onClick={() => setSelectedKey(item.key)}
                                    className={
                                        'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ' +
                                        (selected
                                            ? 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
                                            : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800')
                                    }
                                >
                                    <span className="flex min-w-0 items-center gap-2.5">
                                        <Icon size={15} />
                                        <span className="truncate">{item.label}</span>
                                    </span>
                                    {added && <span className="shrink-0 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">Added</span>}
                                </button>
                            );
                        })}
                        <button
                            type="button"
                            onClick={() => {
                                setPickerOpen(false);
                                setCustomOpen(true);
                            }}
                            className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                        >
                            <Plus size={14} /> Custom view…
                        </button>
                    </div>

                    <div className="min-w-0 flex flex-col justify-between p-3 sm:p-5">
                        <div>
                            <div className="hidden sm:block rounded-2xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/70">
                                <div className="flex items-center justify-between gap-2">
                                    <span className={`${iconBox} h-10 w-10 ${TONES[activeCatalog.tone]}`}>
                                        <ActivePreviewIcon size={18} />
                                    </span>
                                    <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
                                        {extraTypes[activeCatalog.viewType] || 'View'}
                                    </span>
                                </div>
                                <div className="mt-3 space-y-1.5">
                                    <div className="h-2 w-4/5 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                                    <div className="h-2 w-3/5 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                                    <div className="h-2 w-2/3 rounded-full bg-sky-200 dark:bg-sky-500/30" />
                                </div>
                            </div>
                            <h3 className="mt-4 text-base font-bold text-zinc-950 dark:text-white">{activeCatalog.label}</h3>
                            <p className={muted + ' mt-1 hidden sm:block'}>{activeCatalog.description}</p>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-end gap-2 sm:mt-5">
                            <button type="button" className={action} onClick={() => setPickerOpen(false)}>Close</button>
                            <button type="button" disabled={!!busy} onClick={addCatalogToNav} className={primary}>
                                <PendingLabel pending={busy === 'catalog' || busy === 'navigation'} label="Adding…">
                                    {alreadyInNav ? 'Open in navigation' : 'Add to navigation'}
                                </PendingLabel>
                            </button>
                        </div>
                    </div>
                </div></>, document.body
            )}

            {store.isError && (
                <p role="alert" className="mt-2 flex items-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-xs text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                    <AlertCircle size={14} />
                    Workspace extensions unavailable. Run workspace_upgrade.sql, then refresh.
                    <button type="button" disabled={store.isFetching} onClick={() => store.refetch()} className="ml-auto font-semibold underline">
                        <PendingLabel pending={store.isFetching} label="Retrying…">Retry</PendingLabel>
                    </button>
                </p>
            )}

            {customOpen && (
                <Modal title="Add a custom navigation view" busy={!!busy} onClose={() => setCustomOpen(false)} icon={Plus} tone="sky">
                    <form onSubmit={add} className="space-y-4">
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                            View name
                            <input required maxLength={80} className={field + ' mt-1.5'} value={title} onChange={e => setTitle(e.target.value)} />
                        </label>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                            View type
                            <WorkspaceSelect aria-label="View type" className={field + ' mt-1.5'} value={view} onChange={e => setView(e.target.value)}>
                                {Object.entries(extraTypes).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                            </WorkspaceSelect>
                        </label>
                        {view === 'list' && (
                            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                Task status
                                <WorkspaceSelect aria-label="Task status" className={field + ' mt-1.5'} value={filter} onChange={e => setFilter(e.target.value)}>
                                    <option value="all">All tasks</option>
                                    {Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </WorkspaceSelect>
                            </label>
                        )}
                        <div className="rf-dialog-actions flex flex-wrap justify-end gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                            <button type="button" className={action} disabled={!!busy} onClick={() => setCustomOpen(false)}>Cancel</button>
                            <button disabled={!!busy || !title.trim()} className={primary}>
                                <PendingLabel pending={busy === 'custom'} label="Creating…">Add to navigation</PendingLabel>
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </section>
    );
}

/* -------------------------------------------------------
   Status / Priority / Avatar / Empty
------------------------------------------------------- */

function StatusPill({ status }) {
    return (
        <span className={'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ' + (statusColors[status] || statusColors.todo)}>
            <span className="h-2 w-2 rounded-full bg-current" />
            {statuses[status] || status || 'Not specified'}
        </span>
    );
}

function PriorityPill({ priority }) {
    const tones = {
        low: 'text-zinc-500 dark:text-zinc-400',
        medium: 'text-amber-600 dark:text-amber-400',
        high: 'text-orange-600 dark:text-orange-400',
        urgent: 'text-rose-600 dark:text-rose-400'
    };
    return (
        <span className={'inline-flex items-center gap-1.5 text-xs font-semibold capitalize ' + (tones[priority] || tones.low)}>
            <span className="h-2 w-2 rounded-full bg-current" />
            {priority || 'Not specified'}
        </span>
    );
}

function MemberAvatar({ name, src }) {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [src]);
    return (
        <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-zinc-100 text-xs font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            {src && !failed ? (
                <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} className="h-full w-full object-cover" />
            ) : (
                String(name||'Member').trim().split(/\s+/).slice(0, 2).map(v => v[0]||'').join('').toUpperCase()
            )}
        </span>
    );
}

function TaskAssignee({ task, members }) {
    const student = task.assignee || members.find(m => m.student_id === task.assigned_to)?.student;
    const name = student?.full_name || (task.assigned_to ? 'Member' : 'Unassigned');
    return (
        <div className="flex min-w-0 items-center gap-2">
            <MemberAvatar name={name} src={student?.avatar_url || student?.profile_picture} />
            <span className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">{name}</span>
        </div>
    );
}

function EmptyPanel({ title, description, icon: Icon = List, tone = 'neutral' }) {
    return (
        <div className="rounded-[28px] border border-dashed border-zinc-200 px-4 py-8 text-center dark:border-zinc-700">
            <span className={`${iconBox} mx-auto h-14 w-14 ${TONES[tone]}`}>
                <Icon size={24} />
            </span>
            <h3 className="mt-4 text-base font-semibold text-zinc-950 dark:text-white">{title}</h3>
            <p className={muted + ' mx-auto mt-2 max-w-md'}>{description}</p>
        </div>
    );
}

/* -------------------------------------------------------
   WorkspaceTaskList (Status cards & completion bar removed)
------------------------------------------------------- */

export function WorkspaceTaskList({ tasks=[], members=[], onOpen, initialFilter = 'all', failed = false }) {
    const [search,setSearch]=useState('');
    const [settledSearch,setSettledSearch]=useState('');
    useEffect(()=>{const timer=setTimeout(()=>setSettledSearch(search),220);return()=>clearTimeout(timer);},[search]);
    const searching=search!==settledSearch;
    const [status,setStatus]=useState(initialFilter||'all');
    const [priority,setPriority]=useState('all');
    const [sort,setSort]=useState('default');
    const [layout,setLayout]=useState('list');
    const [mobile,setMobile]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(max-width:639px)').matches);
    useEffect(()=>{const mq=window.matchMedia('(max-width:639px)');const update=()=>setMobile(mq.matches);mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update);},[]);
    const tableMode=!mobile&&layout==='list';
    const [filterOpen,setFilterOpen]=useState(false);
    const [limit,setLimit]=useState(10);
    useEffect(()=>setStatus(initialFilter||'all'),[initialFilter]);
    useEffect(()=>setLimit(10),[search,status,priority,sort,layout]);
    const rows=useMemo(()=>{
        const term=settledSearch.trim().toLowerCase();
        const filtered=tasks.filter(t=>(status==='all'||t.status===status)&&(priority==='all'||t.priority===priority)&&[t.title,t.description,t.assignee?.full_name,t.assigned_to?nameOf(members,t.assigned_to):''].join(' ').toLowerCase().includes(term));
        if(sort==='title')return [...filtered].sort((a,b)=>String(a.title).localeCompare(String(b.title)));
        if(sort==='due')return [...filtered].sort((a,b)=>String(a.due_date||'9999').localeCompare(String(b.due_date||'9999')));
        return filtered;
    },[tasks,members,settledSearch,status,priority,sort]);
    const activeFilters=Number(status!=='all')+Number(priority!=='all')+Number(sort!=='default');
    const visible=rows.slice(0,limit);
    return <section className={surface+' rf-ws-view space-y-4'}>
        <style>{viewMotion}</style>
        <div className="flex items-center gap-3"><DetailIcon icon={List} tone="sky"/><div className="min-w-0 flex-1"><h2 className="font-bold text-zinc-950 dark:text-white">Task list</h2><p className="text-xs text-zinc-500 dark:text-zinc-400">{rows.length} of {tasks.length} tasks</p></div>
            <div className="hidden rounded-full border border-zinc-200 p-1 dark:border-zinc-700 sm:flex">{[['list','List',List],['cards','Cards',LayoutDashboard]].map(([key,label,Icon])=><button key={key} type="button" aria-pressed={layout===key} onClick={()=>setLayout(key)} className={'inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold '+(layout===key?'bg-[#3D5875] text-white':'text-zinc-500 dark:text-zinc-400')}><Icon size={15}/>{label}</button>)}</div>
        </div>
        <div className="flex min-w-0 items-center gap-2">
            <CompactSearch label="Search tasks" placeholder="Search tasks or members…" value={search} onChange={setSearch}/>
            <button type="button" aria-expanded={filterOpen} className={action.replace(/(?:dark:)?hover:[^ ]+ ?/g,'')+' !min-h-11 !px-3'} onClick={()=>setFilterOpen(v=>!v)}><Filter size={16}/>Filter{activeFilters>0&&<span className="rounded-full bg-slate-100 px-1.5 text-xs text-slate-700 dark:bg-slate-700 dark:text-white">{activeFilters}</span>}<Chevron size={13} className={'motion-safe:transition-transform motion-safe:duration-300 '+(filterOpen?'rotate-180':'')}/></button>
        </div>
        <SmoothDisclosure open={filterOpen}><div className="grid gap-2 rounded-[28px] border border-zinc-200 p-3 dark:border-zinc-700 sm:grid-cols-3">
            <div className="min-w-0"><FieldCaption icon={CheckSquare}>Status</FieldCaption><WorkspaceSelect aria-label="Filter tasks by status" value={status} onChange={e=>setStatus(e.target.value)} className={field+' mt-1'}><option value="all">All statuses</option>{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}</WorkspaceSelect></div>
            <div className="min-w-0"><FieldCaption icon={Flag}>Priority</FieldCaption><WorkspaceSelect aria-label="Filter by priority" value={priority} onChange={e=>setPriority(e.target.value)} className={field+' mt-1'}><option value="all">All priorities</option>{['low','medium','high','urgent'].map(v=><option key={v} value={v}>{v[0].toUpperCase()+v.slice(1)}</option>)}</WorkspaceSelect></div>
            <div className="min-w-0"><FieldCaption icon={Clock}>Sort by</FieldCaption><WorkspaceSelect aria-label="Sort tasks" value={sort} onChange={e=>setSort(e.target.value)} className={field+' mt-1'}><option value="default">Default order</option><option value="title">Title A–Z</option><option value="due">Due date</option></WorkspaceSelect></div>
            <button type="button" className={action.replace(/(?:dark:)?hover:[^ ]+ ?/g,'')+' justify-self-start'} onClick={()=>{setStatus('all');setPriority('all');setSort('default');}}> <RestoreIcon size={15}/>Reset filters</button>
        </div></SmoothDisclosure>
        {failed?<EmptyPanel title="Unable to load tasks" description="Refresh the workspace to try again." icon={AlertCircle} tone="red"/>:searching?<LoadingPanel>Searching tasks…</LoadingPanel>:!rows.length?<EmptyPanel title={tasks.length?'No matching tasks':'No tasks yet'} description={tasks.length?'Try a different search or filter.':'New project tasks will appear here.'} icon={tasks.length?Search:CheckSquare}/>:<>
            {tableMode?<div className="overflow-x-auto rounded-[28px] border border-zinc-200 dark:border-zinc-700">
                <table className="w-full min-w-[660px] text-left text-sm"><thead className="bg-zinc-50 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"><tr>{['Task','Status','Priority','Assignee','Due date'].map(v=><th scope="col" key={v} className="px-4 py-3">{v}</th>)}</tr></thead><tbody>{visible.map(t=><tr key={t.id} onClick={()=>onOpen(t.id)} className="cursor-pointer border-t border-zinc-100 dark:border-zinc-800"><td className="max-w-xs px-4 py-3"><button type="button" className="flex min-w-0 items-center gap-2 text-left font-semibold [overflow-wrap:anywhere]" onClick={e=>{e.stopPropagation();onOpen(t.id);}}><CheckSquare size={15} className="text-sky-600"/>{t.title}<ArrowUpRight size={13} className="text-zinc-400"/></button></td><td className="px-4 py-3"><StatusPill status={t.status}/></td><td className="px-4 py-3"><PriorityPill priority={t.priority}/></td><td className="px-4 py-3"><TaskAssignee task={t} members={members}/></td><td className="whitespace-nowrap px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">{dateLabel(t.due_date)}</td></tr>)}</tbody></table>
            </div>:<div className="grid min-w-0 gap-3 lg:grid-cols-2">
                {visible.map(t=><article key={t.id} className="flex min-w-0 flex-col rounded-[28px] border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900 sm:p-5">
                    <div className="mb-3 flex items-start gap-2.5"><DetailIcon icon={CheckSquare} tone={t.status==='completed'?'emerald':t.status==='blocked'?'red':'sky'} small/><div className="min-w-0 flex-1"><button type="button" onClick={()=>onOpen(t.id)} className="text-left text-sm font-semibold [overflow-wrap:anywhere]">{t.title}</button><div className="mt-1.5 flex flex-wrap items-center gap-2"><StatusPill status={t.status}/><PriorityPill priority={t.priority}/></div></div><button type="button" aria-label={'Open '+t.title} className={action.replace(/(?:dark:)?hover:[^ ]+ ?/g,'')+' !min-h-9 !w-9 !p-0'} onClick={()=>onOpen(t.id)}><ArrowUpRight size={15}/></button></div>
                    {t.description&&<p className="mb-3 line-clamp-2 text-xs text-zinc-500 [overflow-wrap:anywhere] dark:text-zinc-400">{t.description}</p>}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800"><TaskAssignee task={t} members={members}/><DetailLine icon={CalendarDays}>{dateLabel(t.due_date)}</DetailLine></div>
                </article>)}
            </div>}
            {rows.length>10&&<div className="flex flex-wrap items-center justify-center gap-2"><span className="text-xs text-zinc-500">{visible.length} of {rows.length}</span>{visible.length<rows.length&&<button type="button" className={action} onClick={()=>setLimit(v=>v+10)}>See more <Chevron size={14}/></button>}{limit>10&&<button type="button" className={action} onClick={()=>setLimit(10)}>Show less</button>}</div>}
        </>}
    </section>;
}

/* -------------------------------------------------------
   ItemEditor, RequestForm & WorkspaceExtraView
------------------------------------------------------- */

// Local calendar dates: never use UTC conversion for a date-only database value.
function rfDateKey(d) {
    return String(d.getFullYear()).padStart(4,'0')+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function rfReadDate(value) {
    const key=String(value||'').slice(0,10);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(key))return null;
    const [year,month,day]=key.split('-').map(Number);
    const d=new Date(0);d.setHours(12,0,0,0);d.setFullYear(year,month-1,day);
    return year>=1&&rfDateKey(d)===key?d:null;
}
function rfMonthStart(d,offset=0) {
    const next=new Date(d);next.setDate(1);next.setMonth(next.getMonth()+offset);return next;
}
function rfCalendarDays(month) {
    const first=rfMonthStart(month);
    const last=rfMonthStart(first,1);last.setDate(0);const total=last.getDate();
    return Array.from({length:Math.ceil((first.getDay()+total)/7)*7},(_,i)=>{
        const d=new Date(first);d.setDate(i-first.getDay()+1);return d;
    });
}
function rfDateAllowed(key,min,max) {
    return Boolean(rfReadDate(key))&&(!min||key>=min)&&(!max||key<=max);
}

// An in-flow disclosure, not a native browser popup. The existing dialog body
// owns scrolling, so the calendar cannot escape the card or the viewport.
function WorkspaceDateField({value,onChange,min,max,required=false,disabled=false,className='',label='Date'}) {
    const id=useId(),root=useRef(null),panel=useRef(null),trigger=useRef(null);
    const selected=rfReadDate(value), selectedKey=selected?rfDateKey(selected):'';
    const minKey=rfReadDate(min)?rfDateKey(rfReadDate(min)):'';
    const maxKey=rfReadDate(max)?rfDateKey(rfReadDate(max)):'';
    const today=rfDateKey(new Date());
    const initial=()=>{
        const key=selectedKey||today;
        return rfReadDate(minKey&&key<minKey?minKey:maxKey&&key>maxKey?maxKey:key)||new Date();
    };
    const [open,setOpen]=useState(false);
    const [month,setMonth]=useState(()=>rfMonthStart(initial()));
    const [focused,setFocused]=useState(()=>rfDateKey(initial()));
    const allowed=key=>rfDateAllowed(key,minKey,maxKey);
    const close=(restore=false)=>{setOpen(false);if(restore)trigger.current?.focus({preventScroll:true});};
    function openPicker(){
        if(disabled)return;
        if(open){close(true);return;}
        const d=initial();setMonth(rfMonthStart(d));setFocused(rfDateKey(d));setOpen(true);
    }
    useLayoutEffect(()=>{
        if(!open||disabled)return;
        const frame=requestAnimationFrame(()=>{
            const el=panel.current;
            const scroller=el?.closest('.rf-ws-dialog-body');
            if(el&&scroller){
                const rect=el.getBoundingClientRect(),bounds=scroller.getBoundingClientRect();
                // Scroll only the modal's inner content, never the document.
                if(rect.bottom>bounds.bottom-8)scroller.scrollTop+=Math.min(rect.bottom-bounds.bottom+8,Math.max(0,rect.top-bounds.top-8));
            }
            el?.querySelector('[data-date-focus="true"]')?.focus({preventScroll:true});
        });
        return()=>cancelAnimationFrame(frame);
    },[open,disabled]);
    useEffect(()=>{
        if(!open)return;
        const outside=e=>{if(root.current&&!root.current.contains(e.target))setOpen(false);};
        document.addEventListener('click',outside);
        return()=>document.removeEventListener('click',outside);
    },[open]);
    useEffect(()=>{if(disabled)setOpen(false);},[disabled]);
    const choose=key=>{
        if(disabled||(!key&&required)||(key&&!allowed(key)))return;
        onChange?.({target:{value:key},currentTarget:{value:key}});
        close(true);
    };
    const monthAllowed=d=>{
        const start=rfMonthStart(d),end=rfMonthStart(d,1);end.setDate(0);
        return start.getFullYear()>=1&&start.getFullYear()<=9999&&(!minKey||rfDateKey(end)>=minKey)&&(!maxKey||rfDateKey(start)<=maxKey);
    };
    const shift=amount=>{
        const next=rfMonthStart(month,amount);
        if(!monthAllowed(next))return;
        setMonth(next);
        const first=rfDateKey(next);
        setFocused(minKey&&first<minKey?minKey:first);
    };
    function dayKeydown(e,key){
        const d=rfReadDate(key);if(!d)return;
        const shifts={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-d.getDay(),End:6-d.getDay()};
        if(!(e.key in shifts)&&!['PageUp','PageDown'].includes(e.key))return;
        e.preventDefault();
        if(e.key in shifts)d.setDate(d.getDate()+shifts[e.key]);
        else {
            const day=d.getDate(),m=rfMonthStart(d,(e.key==='PageUp'?-1:1)*(e.shiftKey?12:1));
            const last=rfMonthStart(m,1);last.setDate(0);m.setDate(Math.min(day,last.getDate()));d.setTime(m.getTime());
        }
        const next=rfDateKey(d);if(!allowed(next))return;
        setFocused(next);setMonth(rfMonthStart(d));
        requestAnimationFrame(()=>panel.current?.querySelector('[data-date-focus="true"]')?.focus({preventScroll:true}));
    }
    const heading=month.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
    const nav='grid h-11 w-11 shrink-0 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 disabled:opacity-35 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700';
    const footerButton='min-w-0 rounded-full border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800';
    return <div ref={root} className="w-full min-w-0" onKeyDown={e=>{if(open&&e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);}}}>
        <button ref={trigger} data-square-btn type="button" disabled={disabled} aria-label={label+(required?' (required)':'')+': '+(selectedKey?dateLabel(selectedKey):'Select date')} aria-expanded={open} aria-controls={open?id:undefined}
            className={className+' flex min-w-0 items-center justify-between gap-2 text-left'} onClick={openPicker}>
            <span className={'min-w-0 flex-1 truncate '+(!selectedKey?'text-zinc-500 dark:text-zinc-400':'')}>{selectedKey?dateLabel(selectedKey):'Select date'}</span>
            <CalendarDays size={17} className={selectedKey?'text-sky-600 dark:text-sky-400':'text-zinc-400'}/>
        </button>
        <SmoothDisclosure open={open&&!disabled}><section id={id} ref={panel} aria-label={label+' calendar'} className="mt-2 w-full min-w-0 max-w-full rounded-[22px] border border-zinc-200 bg-white p-2.5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 sm:p-3">
            <div className="flex min-w-0 items-center justify-between gap-1">
                <button data-square-btn type="button" className={nav} aria-label="Previous month" onClick={()=>shift(-1)} disabled={!monthAllowed(rfMonthStart(month,-1))}><Right size={15} className="rotate-180"/></button>
                <span aria-live="polite" className="min-w-0 flex-1 text-center text-sm font-semibold leading-tight text-zinc-900 dark:text-zinc-100">{heading}</span>
                <button data-square-btn type="button" className={nav} aria-label="Next month" onClick={()=>shift(1)} disabled={!monthAllowed(rfMonthStart(month,1))}><Right size={15}/></button>
            </div>
            <div className="mt-2 grid grid-cols-7 gap-0.5 text-center" role="group" aria-label={heading}>
                {['Su','Mo','Tu','We','Th','Fr','Sa'].map(day=><span key={day} className="py-1 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">{day}</span>)}
                {rfCalendarDays(month).map(d=>{
                    const key=rfDateKey(d),inMonth=d.getMonth()===month.getMonth(),active=key===selectedKey,isToday=key===today;
                    const enabled=inMonth&&allowed(key);
                    return <button data-square-btn key={key} type="button" disabled={!enabled} tabIndex={enabled&&key===focused?0:-1} data-date-focus={enabled&&key===focused?'true':undefined}
                        aria-label={dateLabel(key)} aria-pressed={active} aria-current={isToday?'date':undefined}
                        onClick={()=>choose(key)} onKeyDown={e=>dayKeydown(e,key)}
                        className={'grid min-h-[30px] min-w-0 place-items-center rounded-full px-0 py-1 text-xs tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-[#3D5875] sm:min-h-[34px] '+(active?'bg-[#3D5875] font-bold text-white':isToday&&enabled?'border border-sky-300 font-semibold text-sky-700 dark:border-sky-700 dark:text-sky-300':enabled?'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800':'text-zinc-300 dark:text-zinc-600')}>
                        {d.getDate()}
                    </button>;
                })}
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 border-t border-zinc-100 pt-2 dark:border-zinc-800">
                {!required&&<button data-square-btn type="button" className={footerButton} disabled={!selectedKey} onClick={()=>choose('')}>Clear</button>}
                <button data-square-btn type="button" className={footerButton} disabled={!allowed(today)} onClick={()=>choose(today)}>Today</button>
                <button data-square-btn type="button" className={footerButton+' ml-auto'} onClick={()=>close(true)}>Close</button>
            </div>
        </section></SmoothDisclosure>
    </div>;
}

function ItemEditor({ kind, item, preset, onClose, store }) {
    const [title, setTitle] = useState(item?.title || preset?.title || '');
    const [body, setBody] = useState(item?.body || preset?.body || '');
    const [date, setDate] = useState(item?.due_date || '');
    const [startDate,setStartDate]=useState(item?.data?.start_date||'');
    const [milestoneStatus,setMilestoneStatus]=useState(item?.data?.status||'todo');
    const [busy, setBusy] = useState(false);

    async function submit(e) {
        e.preventDefault();
        if(busy)return;
        if(title.trim().length<2)return toast.error('Enter a title with at least 2 characters');
        if(kind==='timeline'&&!rfReadDate(date))return toast.error('Select a due date');
        if(kind==='timeline'&&startDate&&(!rfReadDate(startDate)||startDate>date))return toast.error('Start date must be on or before the due date');
        setBusy(true);
        try {
            await store.save(
                { ...(item ? {} : { kind }), title: title.trim(), body, due_date: kind === 'timeline' ? date : null, ...(kind==='timeline'?{data:{...item?.data,start_date:startDate||null,status:milestoneStatus,completed_at:milestoneStatus==='completed'?(item?.data?.completed_at||new Date().toISOString()):null}}:{}) },
                item?.id
            );
            toast.success('Saved');
            onClose();
        } catch (e) {
            report(e);
        } finally {
            setBusy(false);
        }
    }

    const Icon = kind === 'timeline' ? CalendarDays : kind === 'form' ? ClipboardList : FileText;

    return (
        <Modal
            title={item ? 'Edit ' + kind : 'New ' + ({ doc: 'document', timeline: 'milestone', form: 'form' }[kind])}
            busy={busy}
            onClose={onClose}
            icon={Icon}
            tone={kind === 'timeline' ? 'amber' : kind === 'form' ? 'sky' : 'violet'}
        >
            <form className="space-y-4" onSubmit={submit}>
                <button
                    type="button"
                    className={action}
                    onClick={() => {
                        if (!title.trim()) setTitle(kind === 'form' ? 'Project request' : kind === 'timeline' ? 'Project milestone' : 'Project notes');
                        if (!body.trim()) setBody(preset?.body || (kind === 'form' ? 'Describe the request, expected outcome and acceptance criteria.' : kind === 'timeline' ? 'Define the deliverable, owner and completion criteria.' : 'Purpose, key details, decisions and next steps.'));
                        if (kind === 'timeline' && !date) {
                            const d = new Date();
                            d.setDate(d.getDate() + 7);
                            setDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
                        }
                    }}
                >
                    <Sparkles size={16} className="text-sky-600"/> Auto fill
                </button>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Title
                    <input className={field + ' mt-1.5'} required maxLength={200} value={title} onChange={e => setTitle(e.target.value)} />
                </label>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    {kind === 'form' ? 'Instructions for request' : 'Description'}
                    <textarea
                        className={textareaField + ' mt-1.5'}
                        rows={kind === 'doc' ? 8 : 4}
                        maxLength={kind === 'form' ? 900 : 30000}
                        value={body}
                        onChange={e => setBody(e.target.value)}
                    />
                </label>
                {kind === 'timeline' && <div className="grid min-w-0 gap-3"><div className="text-sm font-medium">Start date<WorkspaceDateField label="Start date" max={date||undefined} className={field+" mt-1.5"} value={startDate} disabled={busy} onChange={e=>setStartDate(e.target.value)}/></div><label>Status<WorkspaceSelect aria-label="Milestone status" className={field+" mt-1"} value={milestoneStatus} onChange={e=>setMilestoneStatus(e.target.value)}>{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}</WorkspaceSelect></label></div>}
                {kind === 'timeline' && (
                    <div className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        Due date
                        <WorkspaceDateField label="Due date" className={field + ' mt-1.5'} required min={startDate||undefined} disabled={busy} value={date} onChange={e => setDate(e.target.value)} />
                    </div>
                )}
                <div className="rf-dialog-actions flex flex-wrap justify-end gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                    <button type="button" className={action} disabled={busy} onClick={onClose}>Cancel</button>
                    <button className={primary} disabled={busy || !title.trim()}>
                        <PendingLabel pending={busy} label={item ? 'Saving…' : 'Creating…'}>
                            {item ? 'Save changes' : 'Create'}
                        </PendingLabel>
                    </button>
                </div>
            </form>
        </Modal>
    );
}

function RequestForm({ item, onClose, onCreate }) {
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [priority, setPriority] = useState('medium');
    const [busy, setBusy] = useState(false);

    async function submit(e) {
        e.preventDefault();
        if(busy||title.trim().length<2||!body.trim())return;
        setBusy(true);
        try {
            await onCreate({
                title: title.trim(),
                description: ('Request: ' + item.title + '\n' + body).slice(0, 2000),
                priority
            });
            onClose();
        } catch (e) {
            report(e);
        } finally {
            setBusy(false);
        }
    }

    return (
        <Modal title={item.title} onClose={onClose} busy={busy} icon={ClipboardList} tone="sky">
            {item.body && <p className={muted + ' whitespace-pre-wrap'}>{item.body}</p>}
            <form onSubmit={submit} className="space-y-4">
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Task title
                    <input className={field + ' mt-1.5'} required minLength={2} maxLength={200} value={title} onChange={e => setTitle(e.target.value)} />
                </label>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Request details
                    <textarea className={textareaField + ' mt-1.5'} required maxLength={1750} rows={5} value={body} onChange={e => setBody(e.target.value)} />
                </label>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Priority
                    <WorkspaceSelect aria-label="Priority" className={field + ' mt-1.5 capitalize'} value={priority} onChange={e => setPriority(e.target.value)}>
                        {['low', 'medium', 'high', 'urgent'].map(p => <option key={p} value={p}>{p}</option>)}
                    </WorkspaceSelect>
                </label>
                <div className="rf-dialog-actions flex flex-wrap justify-end gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                    <button type="button" className={action} disabled={busy} onClick={onClose}>Cancel</button>
                    <button disabled={busy || title.trim().length < 2} className={primary}>
                        <PendingLabel pending={busy} label="Submitting…">Submit as task</PendingLabel>
                    </button>
                </div>
            </form>
        </Modal>
    );
}

const formTemplates = [
    { title: 'Blank form', icon: FileText, body: '' },
    { title: 'Feature request', icon: Plus, body: 'Describe the proposed feature, user need, expected outcome and acceptance criteria.' },
    { title: 'Bug report', icon: X, body: 'Describe the issue, steps to reproduce, expected and actual behavior, and environment.' },
    { title: 'Incident report', icon: Clock, body: 'Describe the incident, impact, affected services and immediate actions.' },
    { title: 'Technical review', icon: CheckSquare, body: 'Provide the review scope, technical concerns, evidence and recommendations.' },
    { title: 'Change request', icon: Link2, body: 'Describe the requested change, rationale, impact and proposed timeline.' },
];

function TemplateGrid({templates,onTemplate,tone='sky'}) {
    return <div className="space-y-2"><h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Create from a template</h3>
        <div className="grid min-w-0 gap-2 sm:grid-cols-2 xl:grid-cols-3">{templates.map(({title,body,icon:Icon})=><button key={title} type="button" onClick={()=>onTemplate({title,body})} className="flex min-w-0 items-center gap-3 rounded-[22px] border border-zinc-200 bg-white p-3 text-left dark:border-zinc-700 dark:bg-zinc-900"><DetailIcon icon={Icon} tone={tone}/><span className="min-w-0 flex-1"><span className="block text-sm font-semibold [overflow-wrap:anywhere]">{title}</span>{body&&<span className="mt-0.5 block line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">{body}</span>}</span><Plus size={15} className="text-sky-600 dark:text-sky-400"/></button>)}</div>
    </div>;
}

function FormsWelcome({onTemplate}) {
    return <TemplateGrid templates={formTemplates} onTemplate={onTemplate}/>;
}
function ViewWelcome({type,onTemplate}) {
    const timeline=type==='timeline';
    const presets=timeline?[['Planning','Define scope, requirements and deliverables.',ClipboardList],['Development','Implement and integrate features.',Layers],['Testing','Validate functionality and resolve defects.',CheckSquare],['Final submission','Prepare deliverables and review.',Flag]]:[['Project overview','Purpose, scope, objectives and deliverables.',FileText],['Meeting notes','Agenda, decisions and action items.',MessageSquare],['Technical documentation','Architecture, setup, APIs and implementation notes.',Layers],['Research notes','Research question, findings and references.',FileText]];
    return <TemplateGrid templates={presets.map(([title,body,icon])=>({title,body,icon}))} onTemplate={onTemplate} tone={timeline?'amber':'violet'}/>;
}

function ReportCharts({tasks, failed}) {
    const [active,setActive]=useState(null);
    const colors=['#94a3b8','#0284c7','#e11d48','#059669'];
    const groups=Object.entries(statuses).map(([key,label],i)=>({label,count:tasks.filter(t=>t.status===key).length,color:colors[i]}));
    const total=tasks.length;
    const selected=groups.find(g=>g.label===active);
    const pct=g=>total?Math.round(g.count/total*100):0;
    let offset=0;
    return <section className={surface+' min-w-0'}>
      <div className="flex items-center gap-3"><DetailIcon icon={BarChart3} tone="sky"/><div className="min-w-0"><h2 className="text-xl font-bold">Project reports</h2><p className={muted}>Live task distribution and delivery performance</p></div></div>
      {failed?<p role="alert">Unable to load tasks. Refresh and retry.</p>:<div className="mt-5 grid min-w-0 gap-4 lg:grid-cols-2">
        <article className="min-w-0 rounded-[28px] border border-zinc-200 p-4 sm:p-6 dark:border-zinc-700">
          <div className="flex items-center gap-2"><DetailIcon icon={Layers} tone="violet" small/><h3 className="font-semibold">Status distribution</h3></div>
          <svg viewBox="0 0 140 140" className="mx-auto my-5 w-56 max-w-full overflow-visible" role="group" aria-label="Interactive task status distribution">
            <circle cx="70" cy="70" r="48" fill="none" stroke="currentColor" opacity=".1" strokeWidth="16"/>
            {groups.map(g=>{const circumference=2*Math.PI*48;const length=total?g.count/total*circumference:0;const start=offset;offset+=length;return g.count>0&&<circle key={g.label} cx="70" cy="70" r="48" fill="none" stroke={g.color} strokeWidth={active===g.label?21:16} strokeDasharray={`${length} ${circumference-length}`} strokeDashoffset={-start} transform="rotate(-90 70 70)" className="cursor-pointer transition-all duration-200" opacity={active&&active!==g.label?0.45:1} tabIndex={0} role="button" aria-label={`${g.label}: ${g.count} tasks, ${pct(g)} percent`} onMouseEnter={()=>setActive(g.label)} onMouseLeave={()=>setActive(null)} onFocus={()=>setActive(g.label)} onBlur={()=>setActive(null)} onClick={()=>setActive(v=>v===g.label?null:g.label)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setActive(g.label);}}}/>})}
            <text x="70" y="68" textAnchor="middle" fill="currentColor" fontSize="19" fontWeight="700">{selected?`${pct(selected)}%`:total}</text>
            <text x="70" y="83" textAnchor="middle" fill="currentColor" fontSize="8">{selected?`${selected.count} tasks`:'Total tasks'}</text>
          </svg>
          <div aria-live="polite" className="min-h-8 text-center text-xs font-medium text-zinc-500">{selected?`${selected.label} · ${selected.count} tasks · ${pct(selected)}%`:'Hover or tap a segment for details'}</div>
          {groups.map(g=><button type="button" key={g.label} onMouseEnter={()=>setActive(g.label)} onMouseLeave={()=>setActive(null)} onFocus={()=>setActive(g.label)} onBlur={()=>setActive(null)} onClick={()=>setActive(v=>v===g.label?null:g.label)} className="flex w-full items-center gap-3 rounded-full px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"><span className="h-3 w-3 shrink-0 rounded-full" style={{background:g.color}}/><span className="flex-1">{g.label}</span><span>{g.count} · {pct(g)}%</span></button>)}
        </article>
        <article className="min-w-0 rounded-[28px] border border-zinc-200 p-4 sm:p-6 dark:border-zinc-700"><div className="flex items-center gap-2"><DetailIcon icon={BarChart3} tone="sky" small/><h3 className="font-semibold">Work by status</h3></div><div className="mt-6 space-y-6">{groups.map(g=><div key={g.label}><div className="flex justify-between gap-2 text-sm"><span>{g.label}</span><span>{g.count} · {pct(g)}%</span></div><div className="mt-2 h-3 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"><div className="h-full rounded-full transition-all duration-300" style={{width:`${pct(g)}%`,background:g.color}}/></div></div>)}</div></article>
      </div>}{!failed&&!total&&<p className={muted+' mt-3'}>Create tasks to populate these charts.</p>}
    </section>;
}

function TimelineSchedule({entries,onOpen,onEdit,canEdit,onDelete,armedDelete,setArmedDelete,deleting}) {
    const date=r=>r.data?.start_date||r.start_date||r.due_date||'';
    const sorted=[...entries].sort((a,b)=>(date(a)||'9999').localeCompare(date(b)||'9999'));
    const scheduled=sorted.filter(r=>date(r)), unscheduled=sorted.filter(r=>!date(r));
    const row=r=>{
        const status=r.kind==='task'?r.status:r.data?.status||'todo';
        return <article key={r.kind+r.id} className="flex min-w-0 flex-wrap items-center gap-2.5 border-b border-zinc-200 px-3 py-3 last:border-b-0 dark:border-zinc-700">
            <DetailIcon icon={status==='completed'?CheckCircle2:r.kind==='task'?CheckSquare:Flag} tone={status==='completed'?'emerald':status==='blocked'?'red':'sky'} small/>
            <div className="min-w-0 flex-1">
                {r.kind==='task'||canEdit(r)?<button type="button" className="block break-words text-left text-sm font-semibold" onClick={()=>r.kind==='task'?onOpen(r.id):onEdit(r)}>{r.title}</button>:<h3 className="text-sm font-semibold break-words">{r.title}</h3>}
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{date(r)?[r.data?.start_date||r.start_date?'Start '+dateLabel(r.data?.start_date||r.start_date):null,r.due_date?'Due '+dateLabel(r.due_date):null,r.completed_at?'Completed '+dateLabel(r.completed_at):null].filter(Boolean).join(' · '):'Not scheduled'}</p>
            </div><StatusPill status={status}/>
            {r.kind==='task'&&!date(r)&&<button type="button" className={action} onClick={()=>onOpen(r.id)}>Open task</button>}
            {r.kind!=='task'&&canEdit(r)&&<><button type="button" className={action+' !px-3'} aria-label="Edit milestone" onClick={()=>onEdit(r)}><Pencil size={14}/></button><InlineDeleteButton id={r.kind+'-'+r.id} armedId={armedDelete} setArmedId={setArmedDelete} busy={deleting===r.id} onConfirm={()=>onDelete(r)}/></>}
        </article>;
    };
    return <div className="space-y-4">{[['Scheduled',scheduled],['Unscheduled',unscheduled]].map(([label,rows])=><section key={label}><div className="mb-2 flex items-center gap-2"><h3 className="text-sm font-semibold">{label}</h3><span className="text-xs text-zinc-500">{rows.length}</span></div>{rows.length?<div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-700"><LimitedList rows={rows} render={row} initial={8} className="divide-y divide-zinc-100 dark:divide-zinc-800"/></div>:<p className="rounded-2xl border border-dashed border-zinc-200 p-3 text-sm text-zinc-500 dark:border-zinc-700">No {label.toLowerCase()} work.</p>}</section>)}</div>;
}

function AttachmentPreview({url,title}) {
    const [open,setOpen]=useState(false),[failed,setFailed]=useState(false);
    return <div><button type="button" className={action+' !min-h-9 !text-xs'} aria-expanded={open} onClick={()=>setOpen(x=>!x)}>{open?'Hide preview':'Preview image'}<Chevron size={13} className={'motion-safe:transition-transform motion-safe:duration-300 '+(open?'rotate-180':'')}/></button>
    <SmoothDisclosure open={open}>{failed?<p className="mt-2 text-xs text-zinc-500">Preview unavailable. Use Open link.</p>:<img src={url} alt={title} loading="lazy" decoding="async" onError={()=>setFailed(true)} className="mt-2 max-h-44 w-full rounded-xl bg-zinc-100 object-contain dark:bg-zinc-800"/>}</SmoothDisclosure></div>;
}
function SpecializedView({type,store,tasks,onOpen}) {
    const [search,setSearch]=useState('');
    const reports=type==='reports';
    const rows=store.items.filter(r=>r.kind==='attachment');
    const filtered=rows.filter(r=>String(r.title||'').toLowerCase().includes(search.toLowerCase()));
    const total=tasks.length;
    const done=tasks.filter(t=>t.status==='completed').length;
    return <section className={surface+' rf-ws-view'}><style>{viewMotion}</style><div className="mb-5 flex items-center gap-3"><span className={`${iconBox} h-11 w-11 ${TONES.sky}`}>{reports?<BarChart3 size={20}/>:<Paperclip size={20}/>}</span><div><h2 className="text-xl font-bold">{reports?'Project reports':'Attachments'}</h2><p className={muted}>{reports?'Track work distribution and delivery progress.':'Browse files and links attached to project tasks.'}</p></div></div>
    {reports?<ReportCharts tasks={tasks} failed={false}/>:<><div className="mb-4 flex items-center gap-3"><CompactSearch value={search} onChange={setSearch} label="Search attachments" placeholder="Search attachments…"/><span className={muted}>{filtered.length} files</span></div>{store.isLoading?<LoadingPanel>Loading attachments…</LoadingPanel>:store.isError?<EmptyPanel title="Unable to load attachments" description="Refresh and try again." icon={AlertCircle}/>:!filtered.length?<EmptyPanel title={rows.length?'No matching attachments':'No attachments yet'} description="Attach a file or link from a task to see it here." icon={Paperclip} tone="sky"/>:<LimitedList key={search} rows={filtered} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" render={r=>{const url=safeUrl(r.data?.url);return <article key={r.id} className="min-w-0 rounded-[28px] border border-zinc-200 p-4 dark:border-zinc-700"><DetailIcon icon={Paperclip} tone="sky"/><h3 className="mt-2 break-words text-sm font-semibold">{r.title}</h3><p className={muted}>{dateLabel(r.created_at)}</p><div className="mt-3 flex flex-wrap gap-2">{url&&<a href={url} target="_blank" rel="noopener noreferrer" className={action}>Open link</a>}{r.task_id&&<button type="button" className={action} onClick={()=>onOpen(r.task_id)}>Open task</button>}</div>{url&&/\.(png|jpe?g|webp|gif)(?:[?#]|$)/i.test(url)&&<div className="mt-2"><AttachmentPreview url={url} title={r.title}/></div>}</article>}}/>}</> }</section>;
}

function CalendarWorkspace({month,setMonth,selectedDay,setSelectedDay,records,tasks,milestones,onOpen,onEdit,onAdd,canEdit}) {
 const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const today=key(new Date()); const monthKey=key(month).slice(0,7);
 const items=[...records.map(r=>({...r,category:'Event'})),...tasks.map(r=>({...r,category:'Task'})),...milestones.map(r=>({...r,category:'Milestone'}))].filter(r=>r.due_date);
 const date=r=>String(r.due_date).slice(0,10);
 const selected=selectedDay?.startsWith(monthKey)?selectedDay:today.startsWith(monthKey)?today:key(month);
 const dayItems=items.filter(r=>date(r)===selected);
 const shift=n=>{setMonth(new Date(month.getFullYear(),month.getMonth()+n,1));setSelectedDay(null);};
 const start=new Date(month.getFullYear(),month.getMonth(),1-month.getDay());
 const cells=Array.from({length:42},(_,i)=>new Date(start.getFullYear(),start.getMonth(),start.getDate()+i));
 const color=r=>r.category==='Event'?'bg-violet-500':r.category==='Milestone'?'bg-amber-500':r.status==='completed'?'bg-emerald-500':'bg-sky-500';
 return <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(240px,0.45fr)]"><div className="min-w-0 rounded-[28px] border border-zinc-200 p-2 sm:p-5 dark:border-zinc-700"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><DetailIcon icon={CalendarDays} tone="sky" small/><h3 className="font-semibold">{month.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h3></div><div className="flex gap-1"><button className={action+' !px-3'} aria-label="Previous month" onClick={()=>shift(-1)}><Right size={15} className="rotate-180"/></button><button className={action+' !px-3'} onClick={()=>{setMonth(new Date(new Date().getFullYear(),new Date().getMonth(),1));setSelectedDay(today);}}>Today</button><button className={action+' !px-3'} aria-label="Next month" onClick={()=>shift(1)}><Right size={15}/></button></div></div><div className="grid grid-cols-7 gap-1 sm:gap-2">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><div key={d} className="text-center text-[10px] font-medium text-zinc-500 sm:text-xs">{d}</div>)}{cells.map(d=>{const k=key(d), list=items.filter(r=>date(r)===k);return <button type="button" key={k} aria-pressed={k===selected} aria-label={`${k}, ${list.length} items`} onClick={()=>{setMonth(new Date(d.getFullYear(),d.getMonth(),1));setSelectedDay(k);}} className={'min-w-0 min-h-[44px] rounded-xl border p-1 text-left sm:min-h-[90px] sm:p-2 '+(k===selected?'border-[#3D5875] bg-slate-100 dark:bg-slate-800':'border-zinc-100 dark:border-zinc-800')+(k.startsWith(monthKey)?'':' opacity-40')}><span className={'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs '+(k===today?'bg-[#3D5875] text-white':'')}>{d.getDate()}</span><span className="flex flex-wrap gap-1 sm:hidden">{list.slice(0,3).map((r,i)=><span key={i} className={'h-1.5 w-1.5 rounded-full '+color(r)}/>)}{list.length>3&&<span className="text-[9px]">+{list.length-3}</span>}</span><span className="hidden space-y-1 sm:block">{list.slice(0,2).map((r,i)=><span key={i} className="flex items-center gap-1 truncate text-[10px]"><span className={'h-2 w-2 shrink-0 rounded-full '+color(r)}/><span className="truncate">{r.title}</span></span>)}{list.length>2&&<span className="text-[10px] text-zinc-500">+{list.length-2} more</span>}</span></button>})}</div><div className="mt-4 flex flex-wrap gap-3 text-xs text-zinc-500">{[['Event','bg-violet-500'],['Milestone','bg-amber-500'],['Task','bg-sky-500'],['Completed','bg-emerald-500']].map(([label,c])=><span key={label} className="flex items-center gap-1"><span className={'h-2 w-2 rounded-full '+c}/>{label}</span>)}</div></div><aside className="min-w-0 rounded-[28px] border border-zinc-200 p-4 dark:border-zinc-700"><div className="flex items-center justify-between gap-2"><div><h3 className="font-semibold">{dateLabel(selected)}</h3><p className={muted}>{dayItems.length} scheduled items</p></div><button className={action+' !px-3'} onClick={()=>onAdd(selected)} aria-label="Add event"><Plus size={16}/></button></div><div className="mt-4 space-y-3"><LimitedList key={selected} rows={dayItems} initial={4} render={r=><article key={r.category+r.id} className="rounded-[24px] border border-zinc-200 p-3 dark:border-zinc-700"><div className="flex items-center gap-2"><DetailIcon icon={r.category==='Task'?CheckSquare:r.category==='Milestone'?Flag:CalendarDays} tone="sky" small/><div className="min-w-0 flex-1"><h4 className="break-words text-sm font-semibold">{r.title}</h4><p className={muted}>{r.category}</p></div></div>{(r.body||r.description)&&<p className="mt-2 break-words text-xs text-zinc-500">{r.body||r.description}</p>}{r.status&&<div className="mt-2"><StatusPill status={r.status}/></div>}{r.category==='Task'?<button className={action+' mt-3'} onClick={()=>onOpen(r.id)}>Open task</button>:r.category==='Event'&&canEdit(r)?<button className={action+' mt-3'} onClick={()=>onEdit(r)}><Pencil size={14}/>Edit event</button>:null}</article>}/>{!dayItems.length&&<p className={muted}>No scheduled work for this day.</p>}</div></aside></div>;
}

function FunctionalView({type,store,tasks,onOpen,isLeader,onCreate}) {
    const [month,setMonth]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1));
    const [selectedDay,setSelectedDay]=useState(null);
    const [archivePending,setArchivePending]=useState(null);
    const [editing,setEditing]=useState(null);
    const [busy,setBusy]=useState(false);
    const [armed,setArmed]=useState(null);
    const [search,setSearch]=useState('');
    const catalog=NAV_CATALOG.find(x=>x.key===type);
    const Icon=catalog.icon;
    const records=store.items.filter(r=>r.data?.workspace_section===type);
    const archived=new Set(store.items.filter(r=>r.kind==='task_meta'&&r.data?.archived).map(r=>r.task_id));
    const visible=tasks.filter(t=>!archived.has(t.id));
    const matches=r=>String(r.title||'').toLowerCase().includes(search.toLowerCase());
    const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const run=async(fn)=>{if(busy)return;setBusy(true);try{await fn();}catch(e){report(e);}finally{setBusy(false);}};
    const archive=async(t,value)=>{if(busy)return;setArchivePending({id:t.id,value});try{await run(async()=>{const row=store.items.find(r=>r.kind==='task_meta'&&r.task_id===t.id);await store.save({...(row?{}:{kind:'task_meta',task_id:t.id}),title:'Task metadata',data:{...row?.data,archived:value,archived_at:value?new Date().toISOString():null}},row?.id);toast.success(value?'Archived':'Restored');});}finally{setArchivePending(null);}};
    const entry=(r)=> <article key={r.id} className="min-w-0 rounded-[28px] border border-zinc-200 p-3 sm:p-5 dark:border-zinc-700"><div className="flex flex-wrap items-center gap-2"><DetailIcon icon={Icon} tone={catalog.tone}/><h3 className="min-w-0 flex-1 break-words font-semibold">{r.title}</h3>{r.due_date&&<span className={muted}>{dateLabel(r.due_date)}</span>}{(isLeader||r.created_by===store.userId)&&<><button className={action} onClick={()=>setEditing(r)} aria-label="Edit"><Pencil size={15}/></button><InlineDeleteButton id={r.id} armedId={armed} setArmedId={setArmed} busy={busy} onConfirm={()=>run(async()=>{await store.remove(r.id);setArmed(null);})}/></>}</div>{r.body&&<ReadMoreText value={r.body} className="mt-2"/>}<div className="mt-3 flex flex-wrap gap-3"><DetailLine icon={Clock}>Created {dateLabel(r.created_at)}</DetailLine>{r.data?.state&&<DetailLine icon={Flag}>{r.data.state}</DetailLine>}</div></article>;
    const taskRow=(t,control)=> <div key={t.id} className="flex flex-wrap items-center gap-2 rounded-[28px] border border-zinc-200 p-3 dark:border-zinc-700"><DetailIcon icon={archived.has(t.id)?Archive:CheckSquare} tone={archived.has(t.id)?'neutral':'sky'}/><div className="min-w-0 flex-1"><button className="break-words text-left font-medium" onClick={()=>onOpen(t.id)}>{t.title}</button><div className="mt-1 flex flex-wrap gap-2"><DetailLine icon={Clock}>{archived.has(t.id)?'Archived '+dateLabel(store.items.find(r=>r.kind==='task_meta'&&r.task_id===t.id)?.data?.archived_at):'Due '+dateLabel(t.due_date)}</DetailLine><PriorityPill priority={t.priority}/></div></div><StatusPill status={t.status}/>{control}</div>;
    const recordType=type==='noticeboard'||type==='releases'||type==='calendar';
    return <section className={surface+' min-w-0 overflow-hidden'}><div className="mb-4 flex flex-wrap items-center gap-3"><span className={`${iconBox} h-10 w-10 ${TONES[catalog.tone]}`}><Icon size={20}/></span><div className="min-w-0 flex-1"><h2 className="font-bold">{catalog.label}</h2><p className={muted}>{catalog.description}</p></div>{recordType&&<button disabled={busy||store.isLoading||store.isError} className={primary} onClick={()=>setEditing({title:'',body:'',due_date:type==='calendar'?dateKey(new Date()):'',data:{state:'Planned'}})}><Plus size={16}/>{type==='noticeboard'?'Notice':type==='releases'?'Release':'Event'}</button>}{type==='backlog'&&<button disabled={busy||store.isLoading||store.isError} className={primary} onClick={()=>setEditing({title:'',body:''})}><Plus size={16}/>Task</button>}</div>
    {store.isLoading?<LoadingPanel>Loading workspace…</LoadingPanel>:store.isError?<p>Unable to load workspace data.</p>:<>
    {type==='calendar'&&<CalendarWorkspace month={month} setMonth={setMonth} selectedDay={selectedDay} setSelectedDay={setSelectedDay} records={records} tasks={visible} milestones={store.items.filter(r=>r.kind==='timeline'&&!r.data?.workspace_section)} onOpen={onOpen} onEdit={r=>setEditing(r)} onAdd={day=>setEditing({title:'',body:'',due_date:day,data:{}})} canEdit={r=>isLeader||r.created_by===store.userId}/>}
    {type==='archived'&&<div className="space-y-3"><h3 className="font-semibold">Archived tasks</h3><LimitedList rows={tasks.filter(t=>archived.has(t.id))} render={t=>taskRow(t,isLeader&&<button disabled={busy} className={action} onClick={()=>archive(t,false)}><PendingLabel pending={archivePending?.id===t.id&&!archivePending.value} label="Restoring…"><RestoreIcon size={15}/>Restore</PendingLabel></button>)}/>{!archived.size&&<p className={muted}>No archived tasks.</p>}{isLeader&&<><h3 className="font-semibold">Completed tasks available to archive</h3><LimitedList rows={visible.filter(t=>t.status==='completed')} render={t=>taskRow(t,<button disabled={busy} className={action} onClick={()=>archive(t,true)}><PendingLabel pending={archivePending?.id===t.id&&archivePending.value} label="Archiving…"><Archive size={15}/>Archive</PendingLabel></button>)}/></>}</div>}
    {type==='backlog'&&<div className="space-y-2"><LimitedList rows={visible.filter(t=>t.status==='todo')} render={t=>taskRow(t)}/>{!visible.some(t=>t.status==='todo')&&<EmptyPanel title="Backlog is clear" description="Create a task to plan upcoming work."/>}</div>}
    {recordType&&<div className="mt-4 space-y-3"><CompactSearch value={search} onChange={setSearch} label="Search" placeholder="Search items…"/><LimitedList key={search} rows={records.filter(matches)} render={entry}/>
    {records.length>0&&!records.some(matches)&&<EmptyPanel title="No matching items" description="Try a different search." icon={Search}/>}{!records.length&&<EmptyPanel title={'No '+(type==='calendar'?'events':type==='releases'?'releases':'notices')+' yet'} description="Create an item to get started." icon={Icon}/>}</div>}</>}
    {editing&&<Modal title={(editing.id?'Edit ':'Create ')+(type==='noticeboard'?'notice':type==='releases'?'release':type==='calendar'?'event':'task')} onClose={()=>setEditing(null)} busy={busy} icon={Icon}><form className="space-y-3" onSubmit={e=>{e.preventDefault();if(editing.title.trim().length<2)return toast.error('Enter a title');if(type!=='backlog'&&type!=='noticeboard'&&!rfReadDate(editing.due_date))return toast.error('Select a due date');run(async()=>{if(type==='backlog'){await onCreate({title:editing.title.trim(),description:editing.body,status:'todo',priority:'medium'});}else{await store.save({...(editing.id?{}:{kind:type==='noticeboard'?'doc':'timeline'}),title:editing.title.trim(),body:editing.body,due_date:editing.due_date||null,data:{...editing.data,workspace_section:type}},editing.id);}setEditing(null);toast.success('Saved');});}}><label className="block text-sm font-medium">Title<input required minLength={2} maxLength={200} autoComplete="off" className={field+' mt-1.5'} placeholder="Enter title" value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})}/></label><label className="block text-sm font-medium">Details<textarea rows={4} maxLength={6000} className={textareaField+' mt-1.5'} placeholder="Write details…" value={editing.body||''} onChange={e=>setEditing({...editing,body:e.target.value})}/></label>{type!=='backlog'&&type!=='noticeboard'&&<WorkspaceDateField label="Due date" required disabled={busy} className={field} value={editing.due_date||''} onChange={e=>setEditing({...editing,due_date:e.target.value})}/>}{type==='releases'&&<WorkspaceSelect aria-label="Release status" className={field} value={editing.data?.state||'Planned'} onChange={e=>setEditing({...editing,data:{...editing.data,state:e.target.value}})}>{['Planned','In progress','Released'].map(x=><option key={x} value={x}>{x}</option>)}</WorkspaceSelect>}<div className="rf-dialog-actions flex flex-wrap justify-end gap-2"><button type="button" disabled={busy} className={action} onClick={()=>setEditing(null)}>Cancel</button><button type="submit" disabled={busy||editing.title.trim().length<2} className={primary}><PendingLabel pending={busy} label="Saving…">Save</PendingLabel></button></div></form></Modal>}
    </section>;
}

export function WorkspaceExtraView({ type, title, store, tasks, members, isLeader, onOpen, onCreate, filter, failed }) {
    const [editor, setEditor] = useState(null);
    const [request, setRequest] = useState(null);
    const [itemSearch, setItemSearch] = useState('');
    const [deleting, setDeleting] = useState(null);
    const [armedDelete, setArmedDelete] = useState(null);

    useEffect(() => {
        setEditor(null);
        setRequest(null);
        setItemSearch('');
        setArmedDelete(null);
    }, [type]);

    if (['calendar','releases','archived','backlog','noticeboard'].includes(type)) return <FunctionalView type={type} store={store} tasks={tasks} onOpen={onOpen} isLeader={isLeader} onCreate={onCreate}/>;
    if (type === 'reports') return <ReportCharts tasks={tasks} failed={failed}/>;
    if (type === 'attachments') return <SpecializedView type={type} store={store} tasks={tasks} onOpen={onOpen}/>;
    if (type === 'list') {
        return <WorkspaceTaskList tasks={tasks} members={members} onOpen={onOpen} initialFilter={filter} failed={failed} />;
    }

    const kind = { timeline: 'timeline', docs: 'doc', forms: 'form' }[type];
    if (!kind) return <section className={surface}>View not found.</section>;
    if (store.isError) return <section className={surface}>Workspace data could not be loaded. Run the migration and refresh.</section>;
    if (store.isLoading) {
        return (
            <section className={surface}><LoadingPanel>Loading workspace…</LoadingPanel></section>
        );
    }

    const rows = store.items.filter(r => r.kind === kind && !r.data?.workspace_section);
    const allEntries =
        type === 'timeline'
            ? [...rows, ...tasks.map(t => ({ ...t, kind: 'task', start_date: store.items.find(r=>r.kind==='task_meta'&&r.task_id===t.id)?.data?.start_date ?? t.start_date }))].sort((a, b) =>
                  String(a.due_date || '9999').localeCompare(String(b.due_date || '9999'))
              )
            : rows;
    const entries = allEntries.filter(r => [r.title, r.body].join(' ').toLowerCase().includes(itemSearch.trim().toLowerCase()));
    const isEmpty = allEntries.length === 0;
    const Icon = type === 'timeline' ? TimelineIcon : type === 'forms' ? ClipboardList : FileText;
    const tone = type === 'timeline' ? 'amber' : type === 'forms' ? 'sky' : 'violet';

    return (
        <section key={type} className={surface + ' rf-ws-view'}>
            <style>{viewMotion}</style>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span className={`${iconBox} h-11 w-11 ${TONES[tone]}`}>
                        <Icon size={20} />
                    </span>
                    <div>
                        <h2 className="text-lg font-bold tracking-tight text-zinc-950 dark:text-white">{title || extraTypes[type]}</h2>
                        <p className={muted}>
                            {type === 'forms'
                                ? 'Reusable requests create tasks on your board.'
                                : type === 'timeline'
                                ? 'Milestones and scheduled tasks.'
                                : 'Project documents shared with active members.'}
                        </p>
                    </div>
                </div>
                <button type="button" className={primary} onClick={() => setEditor({})}>
                    <Plus size={16} />
                    {type === 'timeline' ? 'Milestone' : type === 'forms' ? 'Form' : 'Document'}
                </button>
            </div>

            
            {isEmpty ? (
                type === 'forms' ? (
                    <FormsWelcome onTemplate={preset => setEditor({ preset: preset.title === 'Blank form' ? {} : preset })} />
                ) : (
                    <ViewWelcome type={type} onTemplate={preset => setEditor({ preset })} />
                )
            ) : (
                <>
                    <div className="mb-5 flex flex-wrap items-center gap-3">
                        <CompactSearch label="Search workspace items" placeholder="Search this view…" value={itemSearch} onChange={setItemSearch} />
                        <span className={muted}>{entries.length} of {allEntries.length} items</span>
                    </div>

                    {type==='timeline'?<TimelineSchedule entries={entries} onOpen={onOpen} onEdit={setEditor} canEdit={r=>isLeader||r.created_by===store.userId} armedDelete={armedDelete} setArmedDelete={setArmedDelete} deleting={deleting} onDelete={async r=>{setDeleting(r.id);try{await store.remove(r.id);setArmedDelete(null);}catch(e){report(e);}finally{setDeleting(null);}}}/>:<LimitedList key={type+itemSearch} rows={entries} className="grid gap-3 xl:grid-cols-2" render={r => (
                            <article key={r.kind + r.id} className="min-w-0 rounded-[24px] border border-zinc-200 bg-white p-3 dark:border-zinc-700/60 dark:bg-zinc-900 sm:p-4">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <DetailIcon icon={r.kind==='task'?CheckSquare:Icon} tone={tone}/><div className="min-w-0 flex-1">
                                        <h3 className="font-semibold break-words text-zinc-950 dark:text-white">
                                            {r.kind === 'task' ? (
                                                <button type="button" className="text-left hover:underline" onClick={() => onOpen(r.id)}>
                                                    {r.title}
                                                </button>
                                            ) : r.title}
                                        </h3>
                                        {r.due_date && (
                                            <p className={muted + ' mt-0.5 text-xs'}>
                                                {dateLabel(r.due_date)} · {r.kind === 'task' ? 'Task' : 'Milestone'}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {r.kind === 'form' && (
                                            <button type="button" className={action} onClick={() => setRequest(r)}>Open form</button>
                                        )}
                                        {r.kind !== 'task' && (r.created_by === store.userId || isLeader) && (
                                            <>
                                                <button type="button" className={action + ' !px-3'} aria-label="Edit" onClick={() => setEditor(r)}>
                                                    <Pencil size={15} className="text-violet-600 dark:text-violet-400" />
                                                </button>
                                                <InlineDeleteButton
                                                    id={r.kind + '-' + r.id}
                                                    armedId={armedDelete}
                                                    setArmedId={setArmedDelete}
                                                    busy={deleting === r.id}
                                                    onConfirm={async () => {
                                                        setDeleting(r.id);
                                                        try {
                                                            await store.remove(r.id);
                                                            setArmedDelete(null);
                                                        } catch (e) {
                                                            report(e);
                                                        } finally {
                                                            setDeleting(null);
                                                        }
                                                    }}
                                                />
                                            </>
                                        )}
                                    </div>
                                </div>
                                {r.body&&<ReadMoreText value={r.body} className="mt-3"/>}<div className="mt-3 flex flex-wrap gap-3"><DetailLine icon={Clock}>Created {dateLabel(r.created_at)}</DetailLine>{r.updated_at&&<DetailLine icon={Pencil}>Updated {dateLabel(r.updated_at)}</DetailLine>}</div>
                            </article>
                        )}/>}

                    {!entries.length && (
                        <EmptyPanel
                            icon={Search}
                            tone={tone}
                            title="No matching items"
                            description="Try another search term in this view."
                        />
                    )}
                </>
            )}

            {editor && <ItemEditor kind={kind} item={editor.id ? editor : null} preset={editor.preset} store={store} onClose={() => setEditor(null)} />}
            {request && <RequestForm item={request} onClose={() => setRequest(null)} onCreate={onCreate} />}
        </section>
    );
}

/* -------------------------------------------------------
   LeaderTransfer
------------------------------------------------------- */

export function LeaderTransfer({ members, userId, onTransfer }) {
    const [open, setOpen] = useState(false);
    const [target, setTarget] = useState('');
    const [busy, setBusy] = useState(false);
    const others = members.filter(m => m.student_id !== userId && (!m.membership_status || m.membership_status === 'active') && (!m.status || ['active', 'accepted', 'approved'].includes(m.status)));
    if (!others.length) return null;

    return (
        <section className={surface + ' flex flex-wrap items-center justify-between gap-3'}>
            <div className="flex items-center gap-3">
                <span className={`${iconBox} h-11 w-11 ${TONES.amber}`}>
                    <Crown size={20} />
                </span>
                <div>
                    <h3 className="font-semibold text-zinc-950 dark:text-white">Transfer leadership</h3>
                    <p className={muted}>The project creator remains the owner.</p>
                </div>
            </div>
            <button type="button" className={action} onClick={() => {setTarget('');setOpen(true);}}><Crown size={15} className="text-amber-600"/>Transfer leader</button>
            {open && (
                <Modal title="Transfer project leadership" busy={busy} onClose={() => setOpen(false)} icon={Crown} tone="amber">
                    <div className="flex items-start gap-2 rounded-[20px] border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-500/10 dark:text-amber-300"><AlertCircle size={17}/>Your leader permissions will move to the selected active member. Project ownership will not change.</div>
                    <form
                        className="space-y-4"
                        onSubmit={async (e) => {
                            e.preventDefault();
                            if(busy||!others.some(m=>m.student_id===target))return;
                            setBusy(true);
                            try {
                                await onTransfer(target);
                                toast.success('Leadership transferred');
                                setOpen(false);
                            } catch (e) {
                                report(e);
                            } finally {
                                setBusy(false);
                            }
                        }}
                    >
                        <WorkspaceMemberSelect aria-label="New leader" aria-required={true} disabled={busy} value={target} onChange={e => setTarget(e.target.value)} className={field} members={others} emptyLabel="Select a team member"/>
                        <div className="rf-dialog-actions flex flex-wrap justify-end gap-2">
                            <button type="button" className={action} disabled={busy} onClick={() => setOpen(false)}>Cancel</button>
                            <button disabled={!target || busy} className={primary}>
                                <PendingLabel pending={busy} label="Transferring…">Confirm transfer</PendingLabel>
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </section>
    );
}

/* -------------------------------------------------------
   TaskDetailDialog
------------------------------------------------------- */

export function TaskDetailDialog({ task, tasks, members, files, activity, store, canEdit, isLeader, canChangeStatus = canEdit && (isLeader || task.status !== 'completed'), canClaim=false, assignmentLocked=false, taskHistory=null, onClaim, onSave, onClose, onDownload }) {
    const [draft, setDraft] = useState({
        title: task.title,
        description: task.description || '',
        status: task.status,
        priority: task.priority || 'medium',
        assigned_to: task.assigned_to || '',
        due_date: String(task.due_date||'').slice(0,10)
    });
    const [section, setSection] = useState('comment');
    const [entry, setEntry] = useState('');
    const [subtask, setSubtask] = useState('');
    const [link, setLink] = useState('');
    const [file, setFile] = useState('');
    const [relatedTask,setRelatedTask]=useState('');
    const [minutes, setMinutes] = useState('');
    const [busy, setBusy] = useState(false);
    const busyRef=useRef(false);
    const [armedDelete, setArmedDelete] = useState(null);

    const rows = useMemo(() => store.items.filter(r => r.task_id === task.id), [store.items, task.id]);
    const meta = rows.find(r => r.kind === 'task_meta');
    const [labels, setLabels] = useState(Array.isArray(meta?.data?.labels) ? meta.data.labels.join(', ') : '');
    const recordedStart=String(meta?.data&&Object.prototype.hasOwnProperty.call(meta.data,'start_date')?(meta.data.start_date||''):(task.start_date||'')).slice(0,10);
    const [startDate, setStartDate] = useState(recordedStart);

    useEffect(() => {
        setLabels(Array.isArray(meta?.data?.labels) ? meta.data.labels.join(', ') : '');
        setStartDate(recordedStart);
    }, [meta?.id, meta?.updated_at, task.start_date]);

    const patch = (k, v) => setDraft(d => ({ ...d, [k]: v }));
    const run = async (fn, operation = 'update') => {
        if (busyRef.current) return;
        busyRef.current=true;setBusy(operation);
        try {
            await fn();
        } catch (e) {
            report(e);
        } finally {
            busyRef.current=false;setBusy(false);
        }
    };

    const add = (kind, value, operation = kind) =>
        run(async () => {
            await store.save({ task_id: task.id, kind, ...value });
            if(kind==='subtask')setSubtask('');
            if(operation==='attachment-link')setLink('');
            if(operation==='attachment-file')setFile('');
            if(kind==='task_link')setRelatedTask('');
            if(kind==='comment'||kind==='worklog'){setEntry('');setMinutes('');}
        }, operation);

    const mayEditMeta = canEdit && !store.isError && !store.isLoading && (!meta || isLeader || meta.created_by===store.userId);
    const initialStart=recordedStart;
    const initialLabels=Array.isArray(meta?.data?.labels)?meta.data.labels.join(', '):'';
    const metaChanged=mayEditMeta&&(startDate!==initialStart||labels!==initialLabels);
    const coreData = () => {
        const next=canEdit?{title:draft.title.trim(),description:draft.description,priority:draft.priority,due_date:draft.due_date||null}:{};
        if (canChangeStatus) next.status=draft.status;
        if (isLeader && canEdit && !assignmentLocked) next.assigned_to=draft.assigned_to||null;
        return Object.fromEntries(Object.entries(next).filter(([k,v])=>{
            const old=k==='due_date'?(String(task.due_date||'').slice(0,10)||null):k==='assigned_to'?(task.assigned_to||null):k==='description'?(task.description||''):k==='priority'?(task.priority||'medium'):task[k];
            return v!==old;
        }));
    };
    const dirty=Boolean(Object.keys(coreData()).length||metaChanged);
    const persistMetadata = () => store.save({
        ...(meta?{}:{kind:'task_meta',task_id:task.id}),title:'Task metadata',
        data:{...meta?.data,start_date:startDate||null,labels:labels.split(',').map(v=>v.trim()).filter(Boolean)}
    },meta?.id);
    const saveMetadata = async () => {
        if(!metaChanged||busyRef.current)return;
        if(startDate&&draft.due_date&&startDate>draft.due_date)return toast.error('Start date must be on or before the due date');
        const savedDue=String(task.due_date||'').slice(0,10);
        if(startDate&&savedDue&&startDate>savedDue)return toast.error('Save task details to update the start and due dates together');
        await run(async()=>{await persistMetadata();toast.success('Start date and labels saved');},'metadata');
    };
    const saveDetails = async (closeAfterSave = false) => {
        if ((!canEdit&&!canChangeStatus)||busy||(canEdit&&draft.title.trim().length<2)||!dirty) return;
        if (canEdit&&startDate && draft.due_date && startDate>draft.due_date) return toast.error('Start date must be on or before the due date');
        await run(async()=>{
            const changes=coreData();
            if (Object.keys(changes).length) {
                const result=await onSave(changes);
                if(result?.task){
                    const saved=result.task;
                    setDraft({title:saved.title,description:saved.description||'',status:saved.status,priority:saved.priority||'medium',assigned_to:saved.assigned_to||'',due_date:String(saved.due_date||'').slice(0,10)});
                }
            }
            if (metaChanged) {await persistMetadata();if(!Object.keys(changes).length)toast.success('Task changes saved');}
            if (closeAfterSave) onClose();
        },'update');
    };

    const canModify = r => r.created_by === store.userId || isLeader;
    const deleteBtn = r =>
        canModify(r) && (
            <InlineDeleteButton
                id={r.id}
                armedId={armedDelete}
                setArmedId={setArmedDelete}
                busy={busy === 'delete-' + r.id}
                ariaLabel={'Delete ' + r.title}
                size={14}
                compact={false}
                onConfirm={() => run(async () => {
                    await store.remove(r.id);
                    setArmedDelete(null);
                }, 'delete-' + r.id)}
            />
        );

    const items = kind => rows.filter(r => r.kind === kind);
    const histories = activity.filter(a => a.entity_id === task.id || a.metadata?.task_id === task.id);
    const subtaskDone = items('subtask').filter(r => r.data?.done).length;
    const subtaskTotal = items('subtask').length;
    const subtaskPct = subtaskTotal ? Math.round((subtaskDone / subtaskTotal) * 100) : 0;

    return (
        <Modal title="Task details" wide taskDetails busy={busy} onClose={onClose} icon={CheckSquare} tone="emerald" footer={(canEdit||canChangeStatus)?(close)=><><span className="rf-task-save-status mr-auto text-xs text-zinc-500 dark:text-zinc-300" aria-live="polite"><PendingLabel pending={Boolean(busy)} label={String(busy).startsWith('delete-')?'Removing…':String(busy).startsWith('download-')?'Downloading…':busy==='update'||busy==='metadata'?'Saving…':'Processing…'}>{dirty?'Unsaved changes':'All changes saved'}</PendingLabel></span><button type="button" disabled={Boolean(busy)} className={action} onClick={close}>Close</button><button type="submit" form="rf-task-core" data-close-after-save="true" disabled={Boolean(busy)||!dirty||(canEdit&&draft.title.trim().length<2)} className={primary}><PendingLabel pending={busy==='update'} label="Saving…"><CheckCircle2 size={15}/>{canEdit?'Save all changes':'Save status'}</PendingLabel></button></>:null}>
            <div className="rf-task-details-grid">
                <div className="rf-task-main">
                    <form
                        id="rf-task-core"
                        className={surface + ' space-y-4'}
                        onSubmit={e=>{e.preventDefault();void saveDetails(e.nativeEvent.submitter?.dataset.closeAfterSave === "true");}}
                    >
                        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                            <FieldCaption icon={FileText}>Title</FieldCaption>
                            <input
                                disabled={!canEdit || busy}
                                className={field + ' mt-1.5 text-base font-bold'}
                                required
                                minLength={2}
                                maxLength={200}
                                value={draft.title}
                                onChange={e => patch('title', e.target.value)}
                            />
                        </label>
                        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                            <FieldCaption icon={MessageSquare}>Description</FieldCaption>
                            <textarea
                                disabled={!canEdit || busy}
                                className={textareaField + ' mt-1.5 rf-task-description'}
                                rows={4}
                                maxLength={2000}
                                value={draft.description}
                                onChange={e => patch('description', e.target.value)}
                            />
                        </label>
                        {canEdit&&<button type="submit" className={primary} disabled={Boolean(busy)||!dirty||draft.title.trim().length<2}>
                            <PendingLabel pending={busy==='update'} label="Saving…"><CheckCircle2 size={15}/>Save task details</PendingLabel>
                        </button>}
                    </form>

                    {store.isError ? (
                        <p role="alert" className={muted}>Task extras unavailable. Run workspace_upgrade.sql.</p>
                    ) : store.isLoading ? <LoadingPanel>Loading task activity…</LoadingPanel> : (
                        <>
                            <section className={surface + ' space-y-3'}>
                                <h3 className="flex items-center gap-2 font-bold text-zinc-950 dark:text-white">
                                    <span className={`${iconBox} h-8 w-8 ${TONES.emerald}`}><CheckSquare size={15} /></span>
                                    Subtasks <span className={muted}>{subtaskDone}/{subtaskTotal}</span>
                                </h3>
                                <div className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" role="progressbar" aria-label="Subtask completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={subtaskPct}>
                                    <div className="h-full rounded-full bg-emerald-500 transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${subtaskPct}%` }} />
                                </div>
                                <LimitedList rows={items('subtask')} initial={5} render={r => (
                                    <div key={r.id} className="rf-task-entry flex items-center gap-2.5">
                                        <input aria-label={r.title} type="checkbox" className="h-4 w-4 accent-[#3D5875]" checked={!!r.data?.done} disabled={busy || !canModify(r)} onChange={e => run(() => store.save({ data: { ...r.data, done: e.target.checked } }, r.id))} />
                                        <span className={'min-w-0 flex-1 text-sm [overflow-wrap:anywhere] ' + (r.data?.done ? 'line-through opacity-60' : '')}>{r.title}</span>
                                        {deleteBtn(r)}
                                    </div>
                                )}/>
                                <form className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2" onSubmit={e => { e.preventDefault(); const v=subtask.trim(); if(v)add('subtask',{title:v,data:{done:false}}); }}>
                                    <input name="subtask" required maxLength={200} className={field} aria-label="New subtask" placeholder="Add a subtask" value={subtask} onChange={e=>setSubtask(e.target.value)} disabled={Boolean(busy)} />
                                    <button disabled={busy} className={action}>
                                        <PendingLabel pending={busy === 'subtask'} label="Adding…"><Plus size={15} /> Add</PendingLabel>
                                    </button>
                                </form>
                            </section>

                            <section className={surface + ' space-y-3'}>
                                <h3 className="flex items-center gap-2 font-bold text-zinc-950 dark:text-white">
                                    <span className={`${iconBox} h-8 w-8 ${TONES.sky}`}><Paperclip size={15} /></span>
                                    Attachments <span className={muted}>{items('attachment').length}</span>
                                </h3>
                                <LimitedList rows={items('attachment')} initial={5} render={r => (
                                    <div key={r.id} className="rf-task-entry flex items-center gap-2 text-sm">
                                        <div className="min-w-0 flex-1 break-all">
                                            {r.data?.file_id ? (
                                                <button className="font-medium text-sky-600 underline dark:text-sky-400" type="button" disabled={!!busy} onClick={() => run(() => onDownload(r.data.file_id), 'download-' + r.id)}>
                                                    <PendingLabel pending={busy === 'download-' + r.id} label="Downloading…">{r.title}</PendingLabel>
                                                </button>
                                            ) : safeUrl(r.data?.url) ? (
                                                <a href={safeUrl(r.data.url)} target="_blank" rel="noopener noreferrer" className="font-medium text-sky-600 underline dark:text-sky-400">{r.title}</a>
                                            ) : r.title}
                                        </div>
                                        {deleteBtn(r)}
                                    </div>
                                )}/>
                                <form className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2" onSubmit={e => { e.preventDefault(); if (!safeUrl(link)) return toast.error('Enter a valid HTTP(S) URL'); add('attachment', { title: link.slice(0, 200), data: { url: link } }, 'attachment-link'); }}>
                                    <input type="url" required aria-label="Attachment URL" placeholder="https://…" className={field} disabled={Boolean(busy)} value={link} onChange={e => setLink(e.target.value)} />
                                    <button className={action} disabled={busy}><PendingLabel pending={busy === 'attachment-link'} label="Linking…">Link</PendingLabel></button>
                                </form>
                                {files.length > 0 && (
                                    <form className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2" onSubmit={e => { e.preventDefault(); const f = files.find(f => f.id === file); if (f) add('attachment', { title: (f.original_name || 'Project file').slice(0, 200), data: { file_id: f.id } }, 'attachment-file'); }}>
                                        <WorkspaceSelect className={field} aria-label="Existing project file" disabled={Boolean(busy)} value={file} onChange={e => setFile(e.target.value)}>
                                            <option value="">Select existing project file</option>
                                            {files.map(f => <option key={f.id} value={f.id}>{f.original_name}</option>)}
                                        </WorkspaceSelect>
                                        <button disabled={busy || !file} className={action}><PendingLabel pending={busy === 'attachment-file'} label="Attaching…">Attach</PendingLabel></button>
                                    </form>
                                )}
                            </section>

                            <section className={surface + ' space-y-3'}>
                                <h3 className="flex items-center gap-2 font-bold text-zinc-950 dark:text-white">
                                    <span className={`${iconBox} h-8 w-8 ${TONES.violet}`}><Link2 size={15} /></span>
                                    Linked tasks <span className={muted}>{items('task_link').length}</span>
                                </h3>
                                <LimitedList rows={items('task_link')} initial={5} render={r => (
                                    <div className="rf-task-entry flex items-center gap-2" key={r.id}>
                                        <span className="min-w-0 flex-1 text-sm font-medium [overflow-wrap:anywhere]">{tasks.find(t => t.id === r.related_task_id)?.title || r.title}</span>
                                        {deleteBtn(r)}
                                    </div>
                                )}/>
                                <form className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2" onSubmit={e => { e.preventDefault(); const t = tasks.find(t => t.id === relatedTask); if (t) add('task_link', { title: t.title, related_task_id: t.id }); }}>
                                    <WorkspaceSelect aria-label="Related task" aria-required={true} value={relatedTask} onChange={e=>setRelatedTask(e.target.value)} className={field} disabled={Boolean(busy)}>
                                        <option value="">Choose another task</option>
                                        {tasks.filter(t => t.id !== task.id && !items('task_link').some(r => r.related_task_id === t.id)).map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                                    </WorkspaceSelect>
                                    <button className={action} disabled={busy||!relatedTask}><PendingLabel pending={busy === 'task_link'} label="Linking…">Link</PendingLabel></button>
                                </form>
                            </section>

                            <section className={surface + ' space-y-3'}>
                                <h3 className="flex items-center gap-2 font-bold tracking-tight"><DetailIcon icon={MessageSquare} tone="sky" small/>Activity</h3>
                                <div className="rf-task-activity-tabs flex min-w-0 gap-1 rounded-[20px] border border-zinc-200 p-1 dark:border-zinc-700">
                                    {[['comment', 'Comments', MessageSquare], ['history', 'History', Clock], ['worklog', 'Work log', Clock]].map(([k, label, Icon]) => (
                                        <button
                                            key={k}
                                            type="button"
                                            className={
                                                'inline-flex shrink-0 min-h-9 items-center gap-2 rounded-full px-3 text-xs font-semibold transition-colors ' +
                                                (section === k ? 'bg-[#3D5875] text-white dark:bg-[#4B6582]' : 'border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300')
                                            }
                                            disabled={Boolean(busy)} aria-pressed={section===k} onClick={() => { setSection(k); setEntry(''); }}
                                        >
                                            <Icon size={14} />{label}<span className="opacity-75">{k==='history'?histories.length:items(k).length}</span>
                                        </button>
                                    ))}
                                </div>

                                {section === 'history' ? (
                                    <div className="space-y-2">
                                        {histories.length ? <LimitedList rows={histories} initial={5} render={a=><WorkspaceActivityEvent key={a.id} row={a} members={members} tasks={tasks} compact/>}/>:!taskHistory?.isFetching&&<p className={muted}>No recorded task changes yet.</p>}
                                        <ActivityHistoryFooter history={taskHistory}/>
                                    </div>
                                ) : (
                                    <>
                                        <div className="space-y-3">
                                            <LimitedList key={section} rows={items(section)} initial={5} render={r => (
                                                <div key={r.id} className="rounded-[20px] border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700/60 dark:bg-zinc-950">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                                                            {nameOf(members, r.created_by)} · {timeLabel(r.created_at)}{section === 'worklog' ? ' · ' + r.data?.minutes + ' min' : ''}
                                                        </p>
                                                        {deleteBtn(r)}
                                                    </div>
                                                    {r.body&&<ReadMoreText value={r.body} className="mt-2"/>}
                                                </div>
                                            )}/>
                                        </div>
                                        <form className="space-y-2.5" onSubmit={e => { e.preventDefault(); if (!entry.trim()) return; add(section, { title: section === 'comment' ? 'Comment' : 'Work log', body: entry.trim(), data: section === 'worklog' ? { minutes: Number(minutes) } : {} }); }}>
                                            {section === 'worklog' && (
                                                <input type="number" required min="1" max="1440" aria-label="Minutes worked" placeholder="Minutes worked" className={field} disabled={Boolean(busy)} value={minutes} onChange={e => setMinutes(e.target.value)} />
                                            )}
                                            <textarea required rows={3} maxLength={6000} disabled={Boolean(busy)} aria-label={section==='comment'?'Comment':'Work log'} className={textareaField} placeholder={section === 'comment' ? 'Write a comment…' : 'What did you work on?'} value={entry} onChange={e => setEntry(e.target.value)} />
                                            <button className={primary} disabled={busy || !entry.trim()}>
                                                <PendingLabel pending={busy === section} label={section === 'comment' ? 'Posting…' : 'Logging…'}>
                                                    {section === 'comment' ? 'Post comment' : 'Log work'}
                                                </PendingLabel>
                                            </button>
                                        </form>
                                    </>
                                )}
                            </section>
                        </>
                    )}
                </div>

                <aside className={surface + ' rf-task-aside h-fit space-y-4'}>
                    <h3 className="font-bold tracking-tight text-zinc-950 dark:text-white">Details</h3>
                    {!canEdit && <p className={muted}>{canChangeStatus?'Change the status to assign this task to yourself. Other details are read-only.':'Read-only task details. You can still collaborate below.'}</p>}
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        <FieldCaption icon={CheckSquare}>Status</FieldCaption>
                        <WorkspaceSelect aria-label="Status" className={field + ' mt-1.5'} disabled={!canChangeStatus || busy} value={draft.status} onChange={e => patch('status', e.target.value)}>
                            {Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </WorkspaceSelect>
                    </label>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        <FieldCaption icon={User}>Assignee</FieldCaption>
                        <WorkspaceMemberSelect aria-label="Assignee" className={field + ' mt-1.5'} disabled={!isLeader || !!busy || assignmentLocked} value={draft.assigned_to} onChange={e => patch('assigned_to', e.target.value)} members={members} fallbackMember={task.assignee}/>
                    </label>
                    {assignmentLocked&&<p className="flex items-center gap-1.5 rounded-2xl bg-zinc-100 px-3 py-2 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">Completed task assignment is locked.</p>}
                    {canClaim&&<button type="button" className={action+' w-full'} disabled={!!busy||dirty} aria-busy={busy==='claim'} onClick={()=>run(async()=>{
                        const result=await onClaim();
                        const saved=result?.task;
                        if(saved)setDraft({title:saved.title,description:saved.description||'',status:saved.status,priority:saved.priority||'medium',assigned_to:saved.assigned_to||'',due_date:String(saved.due_date||'').slice(0,10)});
                    },'claim')}><PendingLabel pending={busy==='claim'} label="Assigning…"><User size={15}/> Assign to me</PendingLabel></button>}
                    {canClaim&&dirty&&<p className={muted}>Save your changes before taking ownership.</p>}
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        <FieldCaption icon={Flag}>Priority</FieldCaption>
                        <WorkspaceSelect aria-label="Priority" className={field + ' mt-1.5 capitalize'} disabled={!canEdit || busy} value={draft.priority} onChange={e => patch('priority', e.target.value)}>
                            {['low', 'medium', 'high', 'urgent'].map(v => <option key={v} value={v}>{v}</option>)}
                        </WorkspaceSelect>
                    </label>
                    <div className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        <FieldCaption icon={CalendarDays}>Due date</FieldCaption>
                        <WorkspaceDateField label="Due date" min={startDate||undefined} className={field + ' mt-1.5'} disabled={!canEdit || busy} value={draft.due_date} onChange={e => patch('due_date', e.target.value)} />
                    </div>

                    {!store.isError && (
                        <div className="space-y-3 border-t border-zinc-200 pt-3 dark:border-zinc-700/60">
                            <div className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                <FieldCaption icon={CalendarDays}>Start date</FieldCaption>
                                <WorkspaceDateField label="Start date" max={draft.due_date||undefined} className={field + ' mt-1.5'} disabled={!mayEditMeta || Boolean(busy)} value={startDate} onChange={e => setStartDate(e.target.value)} />
                            </div>
                            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                <FieldCaption icon={Tag}>Labels (comma separated)</FieldCaption>
                                <input className={field + ' mt-1.5'} maxLength={500} disabled={!mayEditMeta || Boolean(busy)} value={labels} onChange={e => setLabels(e.target.value)} />
                            </label>
                            {mayEditMeta&&<button type="button" className={action+' w-full'} disabled={Boolean(busy)||!metaChanged} onClick={saveMetadata}>
                                <PendingLabel pending={busy==='metadata'} label="Saving…">Save start date and labels</PendingLabel>
                            </button>}
                        </div>
                    )}

                    <div className="border-t border-zinc-100 pt-3 dark:border-zinc-800">
                        <p className={muted}><FieldCaption icon={User}>Reporter</FieldCaption></p>
                        <p className="font-semibold text-zinc-950 dark:text-white">{nameOf(members, task.created_by)}</p>
                    </div>
                    <div>
                        <p className={muted}><FieldCaption icon={Clock}>Created</FieldCaption></p>
                        <p className="text-sm">{timeLabel(task.created_at)}</p>
                    </div>


                </aside>
            </div>
        </Modal>
    );
}