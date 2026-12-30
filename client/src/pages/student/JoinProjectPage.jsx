import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { api } from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';
import { useProjectJoinRequests } from '../../lib/projectJoinRequests';
import SharedRunningRabbit from '../../components/ui/RunningRabbit';
import { cn, formatDate } from '../../lib/utils';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';

/* Semantic PNG icons: reuse the shared asset set; currentColor works in both themes. */
const JOIN_ICON_BASE = '/researchFlowIcons';

function solidIcon(file, path, rule = 'evenodd') {
  return function SolidIcon({size = 16, className, style, ...props}) {
    const [status, setStatus] = useState('loading');
    const url = JOIN_ICON_BASE + '/' + file;
    return (
      <span {...props} aria-hidden="true" className={cn('rf-join-glyph shrink-0',className)}
        style={{display:'inline-grid',width:size,height:size,gridTemplate:'100% / 100%',verticalAlign:'middle',...style}}>
        {status !== 'error' && <img src={url} alt="" draggable={false} width={size} height={size}
          onLoad={() => setStatus('loaded')} onError={() => setStatus('error')}
          style={{gridArea:'1 / 1',width:'100%',height:'100%',opacity:0,pointerEvents:'none'}} />}
        {status === 'loaded' ? <span style={{gridArea:'1 / 1',width:'100%',height:'100%',backgroundColor:'currentColor',
          mask: 'url("' + url + '") center / contain no-repeat', WebkitMask: 'url("' + url + '") center / contain no-repeat',transform:'scale(1.14)'}}/>
          : <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{gridArea:'1 / 1'}}><path d={path} fillRule={rule} clipRule={rule}/></svg>}
      </span>
    );
  };
}

const Hash = solidIcon('rf-hash.png', 'M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z', 'evenodd');
const Search = solidIcon('rf-search.png', 'M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z', 'evenodd');
const ArrowRight = solidIcon('rf-arrow-right.png', 'M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z', 'evenodd');
const Users = solidIcon('rf-users.png', 'M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z', 'evenodd');
const CalendarDays = solidIcon('rf-calendar.png', 'M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z', 'evenodd');
const Layers = solidIcon('rf-layers.png', 'M12 2.5 2.5 7l9.5 4.5L21.5 7 12 2.5Zm-8.5 7.4L12 14l8.5-4.1 1 2L12 16.5 2.5 11.9l1-2Zm0 4.5L12 18.5l8.5-4.1 1 2L12 21 2.5 16.4l1-2Z', 'nonzero');
const CheckCircle2 = solidIcon('rf-check-circle.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z', 'evenodd');
const AlertCircle = solidIcon('rf-alert.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm1.1 5.05a1.1 1.1 0 0 0-2.2 0v4.4a1.1 1.1 0 0 0 2.2 0V7.3Zm-.1 9.55a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z', 'evenodd');
const UserPlus = solidIcon('rf-project-join.png', 'M3.5 3h6.8l2.1 2.5h7.1A2.5 2.5 0 0 1 22 8v10a2.5 2.5 0 0 1-2.5 2.5H10v-3h9V9H5v3H2V5a2 2 0 0 1 1.5-2ZM2 15h7l-2.6-2.6 1.8-1.8 5.9 5.9-5.9 5.9-1.8-1.8L9 18H2Z', 'evenodd');
const Info = solidIcon('rf-info.png', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 8h2v7h-2Zm1-4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z', 'evenodd');
const RotateCcw = solidIcon('rf-reset.png', 'M12 3.25a8.75 8.75 0 1 1-8.55 10.61 1.1 1.1 0 1 1 2.15-.46A6.55 6.55 0 1 0 6.89 8.05h1.94a1.1 1.1 0 1 1 0 2.2H4.18a1.1 1.1 0 0 1-1.1-1.1V4.5a1.1 1.1 0 1 1 2.2 0v1.9A8.75 8.75 0 0 1 12 3.25Z', 'evenodd');
const RefreshCw = solidIcon('rf-refresh.png', 'M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z', 'evenodd');
const FolderOpen = solidIcon('rf-projects.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z', 'evenodd');
const FileCode2 = solidIcon('rf-file.png', 'M5 2h9l5 5v15H5Zm9 2v4h4ZM9 11l-3 3 3 3 1-1.2L8.2 14l1.8-1.8Zm6 0-1 1.2 1.8 1.8-1.8 1.8 1 1.2 3-3Z', 'evenodd');
const Clock3 = solidIcon('rf-clock.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z', 'evenodd');
const Crown = solidIcon('rf-team-leader.png', 'M2.2 6.2 7 8.8l4-5.6a1.25 1.25 0 0 1 2 0l4 5.6 4.8-2.6-2 10.3H4.2ZM5 18.5h14v2.7H5Z', 'evenodd');
const CalendarCheck = solidIcon('rf-deadline.png', 'M3 2h2v2h16l-3 5 3 5H5v8H3Z', 'evenodd');
const Plus = solidIcon('rf-project-new.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm7 6.25a1 1 0 0 1 1 1v1.75h1.75a1 1 0 1 1 0 2H13v1.75a1 1 0 1 1-2 0V14.5H9.25a1 1 0 1 1 0-2H11v-1.75a1 1 0 0 1 1-1Z', 'evenodd');
const Loader2 = solidIcon('rf-loader.png', 'M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z', 'evenodd');
const FolderKanban = solidIcon('rf-projects.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z', 'evenodd');
const ArrowUpRight = solidIcon('rf-arrow-up-right.png', 'M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z', 'evenodd');
const Lock = solidIcon('rf-lock.png', 'M7 9V6a5 5 0 1 1 10 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm2 0h6V6a3 3 0 1 0-6 0Zm3 4a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7Z', 'evenodd');
const Copy = solidIcon('rf-copy.png', 'M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z', 'evenodd');
const ChevronDown = solidIcon('rf-chevron-down.png', 'M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z', 'evenodd');
const ProjectType = solidIcon('rf-project-type.png', 'M9 2h6a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3V4a2 2 0 0 1 2-2Zm0 2v2h6V4ZM4 12v2h7v2h2v-2h7v-2Z', 'evenodd');
const ProjectStage = solidIcon('rf-project-stage.png', 'M5 2.5a2.5 2.5 0 0 1 1.25 4.66V10h11.5V7.16a2.5 2.5 0 1 1 2.5 0V11a1.5 1.5 0 0 1-1.5 1.5H6.25v4.34a2.5 2.5 0 1 1-2.5 0V7.16A2.5 2.5 0 0 1 5 2.5Zm11 12h5v7h-5l-2.5-3.5Z', 'evenodd');
const DraftIcon = solidIcon('rf-project-draft.png', 'M4 2h10l5 5v3h-3V8h-4V4H6v16h3v2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm13 9 4 4-6 6-5 1 1-5Zm2-2 1-1 4 4-1 1Z', 'evenodd');
const SubmittedIcon = solidIcon('rf-status-submitted.png', 'M2 3 23 12 2 21l2-7 11-2L4 10z', 'evenodd');
const PendingIcon = solidIcon('rf-status-pending.png', 'M6 2.5h12a1.15 1.15 0 0 1 .2 2.28v.97c0 2.7-1.35 4.64-3.66 6.25 2.31 1.61 3.66 3.55 3.66 6.25v.97A1.15 1.15 0 0 1 18 21.5H6a1.15 1.15 0 0 1-.2-2.28v-.97c0-2.7 1.35-4.64 3.66-6.25C7.15 10.39 5.8 8.45 5.8 5.75v-.97A1.15 1.15 0 0 1 6 2.5Zm1.9 3.25c0 1.65.85 2.95 2.55 4.15L12 11l1.55-1.1c1.7-1.2 2.55-2.5 2.55-4.15v-1H7.9v1Zm.25 12.55v.95h7.7v-.95c0-1.35-.85-2.6-2.25-3.6L12 13.6l-1.6 1.1c-1.4 1-2.25 2.25-2.25 3.6Z', 'evenodd');
const ReviewIcon = solidIcon('rf-review.png', 'M8 3h8a1.5 1.5 0 0 1 1.5 1.5V5h1.25A2.75 2.75 0 0 1 21.5 7.75v12A2.75 2.75 0 0 1 18.75 22H5.25A2.75 2.75 0 0 1 2.5 19.75v-12A2.75 2.75 0 0 1 5.25 5H6.5v-.5A1.5 1.5 0 0 1 8 3Zm.5 2v2h7V5h-7Zm7.85 5.75a1 1 0 0 0-1.42 0l-4.05 4.05-1.9-1.9a1 1 0 1 0-1.41 1.42l2.6 2.61a1 1 0 0 0 1.42 0l4.76-4.76a1 1 0 0 0 0-1.42Z', 'evenodd');
const ChangesIcon = solidIcon('rf-status-changes.png', 'M4.75 3.25h9.5L19 8v2.5h-2V9h-4.75V5.25h-7v13.5h4v2h-4.5A2.5 2.5 0 0 1 2.25 18.25V5.75a2.5 2.5 0 0 1 2.5-2.5ZM15.35 13a4.7 4.7 0 0 1 5.25 1.05V12.5a.9.9 0 0 1 1.8 0v4.2h-4.2a.9.9 0 0 1 0-1.8h1.05a2.95 2.95 0 0 0-4.23 4.08 2.95 2.95 0 0 0 4.65-.78.9.9 0 0 1 1.62.78 4.75 4.75 0 1 1-5.94-5.98Z', 'evenodd');
const DeclinedIcon = solidIcon('rf-status-declined.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm3.54 6.22a1 1 0 0 0-1.42 0L12 10.59 9.88 8.47a1 1 0 0 0-1.42 1.42L10.59 12l-2.13 2.12a1 1 0 1 0 1.42 1.42L12 13.41l2.12 2.13a1 1 0 0 0 1.42-1.42L13.41 12l2.13-2.12a1 1 0 0 0 0-1.41Z', 'evenodd');
const ArchiveIcon = solidIcon('rf-archive.png', 'M4 3h16a2 2 0 0 1 2 2v3H2V5a2 2 0 0 1 2-2Zm-.5 7h17v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9ZM9 13a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2H9Z', 'evenodd');
const WarningIcon = solidIcon('rf-warning.png', 'M10.27 3.75a2 2 0 0 1 3.46 0l8 14a2 2 0 0 1-1.73 3H4a2 2 0 0 1-1.73-3l8-14ZM12 8.25a1.1 1.1 0 0 0-1.1 1.1v3.9a1.1 1.1 0 0 0 2.2 0v-3.9a1.1 1.1 0 0 0-1.1-1.1Zm0 7.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z', 'evenodd');
const ActivityIcon = solidIcon('rf-activity.png', 'M3 12.5h4.2l2.3-7.2 4.1 13.4 2.7-6.2H21v-2h-5.9l-1.5 3.4L9.5 2.4 5.8 10.5H3v2Z', 'evenodd');
const GraduationCap = solidIcon('rf-graduation-cap.png', 'M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z', 'evenodd');
const BookOpen = solidIcon('rf-book-open.png', 'M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z', 'nonzero');
const MemberIcon = solidIcon('rf-user.png', 'M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z', 'nonzero');
const FacultyIcon = solidIcon('rf-faculty.png', 'M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z', 'evenodd');
const Eye = solidIcon('rf-eye.png', 'M12 4c4.2 0 8 3 10 8-2 5-5.8 8-10 8S4 17 2 12c2-5 5.8-8 10-8Zm0 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 1 1 0-6Z', 'evenodd');
const ShieldCheck = solidIcon('rf-shield-check.png', 'M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z', 'evenodd');
const KeyRound = solidIcon('rf-key.png', 'M8 2a6 6 0 1 0 3.7 10.7L14 15v3h3v3h4v-4l-7.2-7.2A6 6 0 0 0 8 2ZM7 5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z', 'evenodd');
const CircleHelp = solidIcon('rf-faq.png', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4c2 0 3.5 1.3 3.5 3.1 0 2.5-2.5 3-2.5 4.9h-2c0-3 2.5-3.4 2.5-4.9 0-.7-.6-1.1-1.5-1.1s-1.5.5-1.5 1.3h-2C8.5 7.4 10 6 12 6Zm0 9.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z', 'evenodd');
const ArrowLeft = ({style, ...props}) => <ArrowRight {...props} style={{rotate:'180deg',...style}}/>;

/* -------------------------------------------------------
   Styles
------------------------------------------------------- */

const layoutStyles = `
  .join-project-page {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    container: join-project / inline-size;
    padding-inline: clamp(0.5rem, 1.4%, 1.25rem);
    overflow-wrap: break-word;
    word-break: normal;
    overflow-x: clip;
    overflow-y: visible;
  }

  .join-project-page .join-project-card { border-radius: 34px; }
  .join-member-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:1rem; }
  @container join-preview (min-width: 33rem) { .join-member-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }

  @media (max-width: 767px) {
    .join-project-page .join-project-card {border-radius:26px;}
    .join-project-page .join-project-lookup {position:static;max-height:none;overflow:visible;}
    .join-project-page .join-project-preview {scroll-margin-top:5rem;}
  }
  .join-project-page .join-project-panel { border-radius: 28px; }
  .join-project-page .join-project-option { border-radius: 24px; }
  .join-project-control { border-radius: 9999px; }
  .join-project-page .join-project-icon { border-radius: 9999px; }
  .join-project-page * { min-inline-size: 0; }
  .join-project-page :is(button,a,summary):focus-visible { outline: 2px solid #71717a; outline-offset: 2px; }
  .join-project-page :is(a,button) { -webkit-tap-highlight-color:transparent; }
  .join-project-page :is(a,button):focus:not(:focus-visible) { outline:none; box-shadow:none; }
  .join-project-page .join-project-icon { background:#f4f4f5; }
  .dark .join-project-page .join-project-icon { background:#27272a; }
  .join-project-page .join-project-icon[data-tone="violet"] {background:#f5f3ff;color:#7c3aed;}
  .join-project-page .join-project-icon[data-tone="yellow"] {background:#fefce8;color:#a16207;}
  .join-project-page .join-project-icon[data-tone="sky"] {background:#f0f9ff;color:#0369a1;}
  .dark .join-project-page .join-project-icon[data-tone="violet"] {background:rgb(139 92 246 / .15);color:#c4b5fd;}
  .dark .join-project-page .join-project-icon[data-tone="yellow"] {background:rgb(234 179 8 / .15);color:#fde047;}
  .dark .join-project-page .join-project-icon[data-tone="sky"] {background:rgb(14 165 233 / .15);color:#7dd3fc;}
  .join-recent-grid {display:grid;grid-template-columns:minmax(0,1fr);gap:0.875rem;}
  @container join-project (min-width:38rem) {.join-recent-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}
  @container join-project (min-width:78rem) {.join-recent-grid{grid-template-columns:repeat(4,minmax(0,1fr));}}
  .join-project-page .join-recent-card:focus-within {border-color:#a1a1aa;}
  .join-project-page .join-preview-meta {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;}
  .join-project-page .join-preview-meta > * {border-bottom:1px solid #f4f4f5;}
  .dark .join-project-page .join-preview-meta > * {border-color:#27272a;}
  .join-project-page .join-preview-meta > :nth-child(even) {border-inline-start:1px solid #f4f4f5;}
  .dark .join-project-page .join-preview-meta > :nth-child(even) {border-color:#27272a;}
  .join-project-page .join-code-input:focus {box-shadow:none !important;}
  .join-project-page .join-project-icon .rf-join-glyph {flex-shrink:0;}
  /* A small running rabbit, shown only while the lookup request is in flight. */
  .join-project-page .join-search-button[data-searching="true"] {
    opacity:1;cursor:wait;
  }
  .join-rabbit-track {
    display:inline-flex;position:relative;flex:0 0 42px;width:42px;height:27px;
    align-items:center;justify-content:center;color:inherit;pointer-events:none;
  }
  .join-rabbit-runner {
    position:absolute;left:7px;top:2px;width:30px;height:24px;
    transform-origin:50% 75%;animation:joinRabbitGallop .58s ease-in-out infinite;
  }
  .join-rabbit-runner > span {position:absolute;display:block;background:currentColor;}
  .join-rabbit-body {left:5px;top:10px;width:20px;height:11px;border-radius:65% 55% 46% 55%;transform:rotate(-10deg);}
  .join-rabbit-head {left:20px;top:6px;width:10px;height:10px;border-radius:58% 58% 50% 55%;}
  .join-rabbit-eye {left:26px;top:9px;width:2px;height:2px;border-radius:50%;background:#3d5875!important;}
  .join-rabbit-ear {top:-1px;width:4px;height:11px;border-radius:80% 80% 55% 55%;transform-origin:50% 90%;}
  .join-rabbit-ear.back {left:20px;transform:rotate(-35deg);animation:joinRabbitEarBack .58s ease-in-out infinite;}
  .join-rabbit-ear.front {left:24px;transform:rotate(-16deg);animation:joinRabbitEar .58s ease-in-out infinite;}
  .join-rabbit-tail {left:1px;top:11px;width:7px;height:7px;border-radius:50%;}
  .join-rabbit-leg {height:4px;border-radius:999px;transform-origin:70% 50%;}
  .join-rabbit-leg.hind {left:3px;top:18px;width:14px;animation:joinRabbitHind .58s ease-in-out infinite;}
  .join-rabbit-leg.fore {left:20px;top:16px;width:10px;animation:joinRabbitFore .58s ease-in-out infinite;}
  .join-rabbit-speed {position:absolute;left:0;top:11px;width:7px;height:1.5px;border-radius:2px;background:currentColor;opacity:.62;animation:joinRabbitTrail .58s linear infinite;}
  .join-rabbit-speed.second {top:17px;width:5px;animation-delay:.19s;}
  @keyframes joinRabbitGallop {0%,100%{transform:translate(0,1px) rotate(5deg) scale(.94,1.04);}35%{transform:translate(2px,-3px) rotate(-9deg) scale(1.06,.96);}68%{transform:translate(4px,-1px) rotate(1deg) scale(1.03,1);}}
  @keyframes joinRabbitHind {0%,100%{transform:rotate(-36deg) translateX(3px);}35%{transform:rotate(19deg) translateX(-4px);}68%{transform:rotate(6deg) translateX(-1px);}}
  @keyframes joinRabbitFore {0%,100%{transform:rotate(48deg) translateX(-2px);}35%{transform:rotate(-12deg) translateX(3px);}68%{transform:rotate(24deg) translateX(2px);}}
  @keyframes joinRabbitEar {0%,100%{transform:rotate(-16deg);}35%{transform:rotate(-39deg);}68%{transform:rotate(-24deg);}}
  @keyframes joinRabbitEarBack {0%,100%{transform:rotate(-35deg);}35%{transform:rotate(-53deg);}68%{transform:rotate(-40deg);}}
  @keyframes joinRabbitTrail {0%{transform:translateX(4px);opacity:0;}40%{opacity:.7;}100%{transform:translateX(-4px);opacity:0;}}
  @media (prefers-reduced-motion: reduce) {
    .join-rabbit-track *, .join-rabbit-runner {animation:none!important;}
    .join-rabbit-speed {display:none;}
  }
  @media (prefers-reduced-motion: reduce) { .join-project-page * { animation-duration: .01ms !important; transition-duration: .01ms !important; } }

  .join-project-layout { grid-template-columns: minmax(0, 1fr); }
  @container join-project (min-width: 48rem) {
    .join-project-layout { grid-template-columns: repeat(2,minmax(0,1fr)); }
    .join-project-lookup { position: sticky; top: var(--join-sticky-offset, 5.5rem); align-self: start; max-height: calc(100dvh - var(--join-sticky-offset, 5.5rem) - 2rem); overflow-y: auto; scrollbar-width: thin; }
  }
  @media (min-width: 1024px) { .join-project-page { --join-sticky-offset: 5.5rem; } }
  @media (max-width: 1023px) { .join-project-page .join-project-lookup { position: static; max-height: none; overflow-y: visible; } }
  .join-project-preview { container: join-preview / inline-size; min-width:0; }
  .join-project-page .join-empty-preview {
    display:flex; flex-direction:column; width:100%; min-height:18rem;
    border:1.5px dotted #d4d4d8; background:#fafafa;
  }
  .dark .join-project-page .join-empty-preview {border-color:#52525b;background:#18181b;}
  @container join-project (min-width:48rem) {
    .join-project-layout-empty {align-items:stretch;}
    .join-project-layout-empty > .join-project-lookup {align-self:stretch;position:static;max-height:none;overflow-y:visible;display:flex;flex-direction:column;}
    .join-project-layout-empty > .join-project-preview {align-self:stretch;display:flex;flex-direction:column;}
    .join-project-layout-empty .join-empty-preview {flex:1;}
  }
`;

const card =
  'join-project-card min-w-0 rounded-[34px] border border-zinc-200 bg-white dark:border-zinc-700/60 dark:bg-zinc-900';

const panelSurface = 'border-zinc-100 bg-zinc-50/70 dark:border-zinc-700/60 dark:bg-zinc-800/50';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox = 'join-project-icon inline-flex shrink-0 items-center justify-center';

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  yellow: 'text-yellow-700 dark:text-yellow-300',
  violet: 'text-violet-600 dark:text-violet-400',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  orange: 'text-orange-600 dark:text-orange-300',
  red: 'text-red-600 dark:text-red-300',
  rose: 'text-rose-600 dark:text-rose-300',
  neutral: 'text-zinc-500 dark:text-zinc-400',
};

const buttonBase =
  'join-project-control inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryButton = cn(
  buttonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white hover:bg-[#304a65] dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#577593]',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
);

const fieldClass =
  'min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-zinc-50 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm pl-10 pr-4 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-rose-400 aria-[invalid=true]:focus:ring-rose-400/15';

/* Pick the right tone for a member based on role */
function getMemberTone(role) {
  const r = String(role || '').toLowerCase();
  if (r.includes('leader') || r.includes('supervisor')) return 'amber';
  if (r.includes('frontend')) return 'sky';
  if (r.includes('backend')) return 'violet';
  if (r.includes('design')) return 'rose';
  if (r.includes('research')) return 'emerald';
  if (r.includes('test')) return 'orange';
  return 'neutral';
}


const STATUS_TONES = {
  neutral:'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
  violet:'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  yellow:'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-300',
  amber:'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  orange:'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  sky:'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  emerald:'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  red:'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
};
const STATUS_CONFIG = {
  draft:{label:'Draft',tone:'neutral',icon:DraftIcon,bar:'bg-zinc-400'},
  personal:{label:'Personal project',tone:'violet',icon:Lock,bar:'bg-violet-500'},
  team_project:{label:'Team project',tone:'yellow',icon:Users,bar:'bg-yellow-500'},
  awaiting_members:{label:'Awaiting members',tone:'orange',icon:PendingIcon,bar:'bg-orange-500'},
  pending:{label:'Pending',tone:'amber',icon:PendingIcon,bar:'bg-amber-500'},
  submitted:{label:'Submitted',tone:'sky',icon:SubmittedIcon,bar:'bg-sky-500'},
  under_review:{label:'Under review',tone:'sky',icon:ReviewIcon,bar:'bg-sky-500'},
  approved:{label:'Approved',tone:'emerald',icon:CheckCircle2,bar:'bg-emerald-500'},
  active:{label:'Active',tone:'sky',icon:FolderOpen,bar:'bg-sky-500'},
  in_progress:{label:'In progress',tone:'sky',icon:ActivityIcon,bar:'bg-sky-500'},
  changes_requested:{label:'Changes requested',tone:'orange',icon:ChangesIcon,bar:'bg-orange-500'},
  rejected:{label:'Rejected',tone:'red',icon:DeclinedIcon,bar:'bg-rose-500'},
  blocked:{label:'Blocked',tone:'red',icon:WarningIcon,bar:'bg-rose-500'},
  completed:{label:'Completed',tone:'emerald',icon:CheckCircle2,bar:'bg-emerald-500'},
  archived:{label:'Archived',tone:'neutral',icon:ArchiveIcon,bar:'bg-zinc-400'},
  cancelled:{label:'Cancelled',tone:'red',icon:DeclinedIcon,bar:'bg-rose-500'},
  closed:{label:'Closed',tone:'neutral',icon:Lock,bar:'bg-zinc-400'},
};
function normalizeStatusKey(raw) {
  if (!raw) return '';
  const s=String(raw).toLowerCase().trim().replace(/[\s-]+/g,'_');
  if (['draft','draft_project','in_draft','unpublished'].includes(s)) return 'draft';
  if (['approve','accept','accepted','final_approved','approved_final','accepted_final'].includes(s)) return 'approved';
  if (['reject','declined','denied','final_rejected','rejected_final'].includes(s)) return 'rejected';
  if (['submit','submission','project_submitted'].includes(s)) return 'submitted';
  if (['review','reviewing','in_review'].includes(s)) return 'under_review';
  if (['waiting','awaiting','waiting_members'].includes(s)) return 'awaiting_members';
  if (['change_requested','changes','revision','rework'].includes(s)) return 'changes_requested';
  if (['personal','private','finalized','finalize','private_final','solo'].includes(s)) return 'personal';
  if (['team','team_only','team_finalized'].includes(s)) return 'team_project';
  if (['complete','done'].includes(s)) return 'completed';
  if (['ongoing','progress'].includes(s)) return 'in_progress';
  return s;
}
const PROJECT_NOT_FOUND = 'No project was found with this Project ID.';
function isDraftProject(project) {
  if (!project) return false;
  const lifecycle = [project.status, project.project_status, project.workflow_status];
  return project.is_draft === true ||
    lifecycle.some(value => normalizeStatusKey(value) === 'draft');
}
function getProjectStatus(project) {
  // Draft takes precedence over stale approval and review metadata.
  if (isDraftProject(project)) return 'draft';
  let status=normalizeStatusKey(project.status || project.project_status || project.workflow_status || project.approval_status) || 'draft';
  if (status === 'personal' && ['team','team_only'].includes(normalizeVisibility(project.visibility))) status='team_project';
  // Some lookup responses separate the workflow from the ownership or generic lifecycle.
  // A specific main status takes precedence over secondary fields.
  if (['personal','team_project','active'].includes(status)) {
    const secondary = [project.project_status,project.workflow_status,project.approval_status,project.review_status].map(normalizeStatusKey).find(value=>['approved','rejected','under_review','submitted','changes_requested','completed'].includes(value));
    if (secondary) status=secondary;
  }
  return status;
}
function normalizeVisibility(value) {return String(value || '').trim().toLowerCase().replace(/[\s-]+/g,'_');}

const STAGE_LABELS = {
  ideation: 'Ideation',
  planning: 'Planning',
  development: 'Development',
  review: 'Review',
  deployment: 'Deployment',
  maintenance: 'Maintenance',
};

function getProjectFromResponse(response) {
  if (!response) return null;
  if (response.project) return response.project;
  if (response.data?.project) return response.data.project;
  if (response.data && !Array.isArray(response.data)) {
    return response.data;
  }
  return response;
}

function normalizeMember(member, index = 0) {
  const profile = member?.profile || member?.user || member?.student || {};

  return {
    id:
      member?.user_id ||
      member?.student_id ||
      member?.id ||
      profile?.id ||
      `member-${index}`,
    name:
      member?.name ||
      member?.full_name ||
      profile?.full_name ||
      profile?.name ||
      profile?.username ||
      member?.username ||
      'Team member',
    email: member?.email || profile?.email || '',
    registration: member?.registration_number || profile?.registration_number,
    roll: member?.roll_number || profile?.roll_number,
    branch: member?.branch || member?.department?.name || (typeof member?.department === 'string' ? member.department : null) || profile?.branch || profile?.department?.name,
    semester: member?.semester ?? profile?.semester,
    session: member?.session || profile?.session,
    academicYear: member?.academic_year || profile?.academic_year,
    responsibility: member?.responsibility || profile?.responsibility,
    joinedAt: member?.joined_at || member?.accepted_at || member?.created_at,
    isOwner: member?.is_owner === true,
    isSelf: member?.is_self === true || member?.is_me === true,
    role: member?.team_role || member?.role || member?.member_role || 'Member',
    avatar:
      member?.avatar_url ||
      member?.avatar ||
      profile?.avatar_url ||
      profile?.avatar ||
      '',
    isLeader:
      member?.is_leader === true ||
      member?.team_role === 'leader' || member?.role === 'leader' ||
      false,
  };
}

function projectOwnership(project) {
  const mode=String(project.ownership_mode || '').trim().toLowerCase();
  if (['solo','personal','private'].includes(mode)) return 'solo';
  if (mode === 'team') return 'team';
  const visibility=normalizeVisibility(project.visibility);
  const state=normalizeStatusKey(project.status || project.project_status);
  if (['team','team_only'].includes(visibility) || state === 'team_project') return 'team';
  if (visibility === 'private' || state === 'personal') return 'solo';
  return null;
}
function ownershipTone(project) {
  const mode=projectOwnership(project);
  return mode === 'solo' ? 'violet' : mode === 'team' ? 'yellow' : normalizeVisibility(project.visibility) === 'faculty' ? 'sky' : 'neutral';
}
function OwnershipBadge({ project }) {
  const mode=projectOwnership(project);
  if (!mode || ['personal','team_project'].includes(project.status)) return null;
  const solo=mode === 'solo';
  return <span className={cn('inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',STATUS_TONES[solo ? 'violet':'yellow'])}>{solo ? <Lock size={12}/> : <Users size={12}/>} {solo ? 'Personal project':'Team project'}</span>;
}
function ProjectBadges({ project }) {
  return <div className="flex flex-wrap items-center gap-1.5">
    <StatusBadge status={project.status}/><OwnershipBadge project={project}/>
    {['faculty','faculty_visible'].includes(normalizeVisibility(project.visibility)) && <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',STATUS_TONES.sky)}><FacultyIcon size={12}/>Faculty</span>}
  </div>;
}

function normalizeProject(rawProject) {
  if (!rawProject) return null;

  const rawMembers =
    rawProject.members ||
    rawProject.project_members ||
    rawProject.team_members ||
    rawProject.team ||
    rawProject.students ||
    [];

  let members = Array.isArray(rawMembers)
    ? rawMembers.map(normalizeMember)
    : [];

  // If API only sends a count, keep empty list but preserve count below
  const memberCountHint =
    rawProject.member_count ??
    rawProject.members_count ??
    rawProject.team_size ??
    rawProject.total_members ??
    null;

  const leader =
    rawProject.leader ||
    rawProject.project_leader ||
    members.find((member) => member.isLeader) ||
    null;

  return {
    ...rawProject,
    ownership_mode: projectOwnership(rawProject),
    id: rawProject.id || rawProject.project_id,
    project_id: rawProject.project_id || rawProject.id,
    title:
      rawProject.title ||
      rawProject.project_title ||
      rawProject.name ||
      'Untitled project',
    description: rawProject.description || rawProject.short_description || rawProject.summary || '',
    code:
      rawProject.project_code ||
      rawProject.code ||
      rawProject.join_code ||
      '',
    status: getProjectStatus(rawProject),
    join_request_status: rawProject.join_request_status || rawProject.join_request?.status || null,
    visibility: normalizeVisibility(rawProject.visibility),
    project_type: rawProject.category?.name || rawProject.project_type || rawProject.type || (typeof rawProject.category === 'string' ? rawProject.category : '') || 'Academic project',
    stage: rawProject.stage || rawProject.current_stage || 'ideation',
    created_at: rawProject.created_at || rawProject.createdAt || null,
    updated_at: rawProject.updated_at || rawProject.updatedAt || null,
    start_date: rawProject.start_date || rawProject.startDate || null,
    end_date: rawProject.submission_deadline || rawProject.deadline || rawProject.target_end_date || rawProject.end_date || rawProject.endDate || null,
    members,
    leader: leader ? (members.find(m => m === leader) || normalizeMember(leader)) : null,
    max_members:
      rawProject.max_members ||
      rawProject.max_team_size ||
      null,
    member_count: Math.max(members.length, memberCountHint != null && Number.isFinite(Number(memberCountHint)) ? Number(memberCountHint) : 0),
  };
}

function displayDate(value) {
  if (!value) return 'Not specified';

  try {
    return formatDate(value);
  } catch {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not specified';
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

function StatusBadge({ status }) {
  const key=normalizeStatusKey(status) || 'draft';
  const config=STATUS_CONFIG[key] || {label:key.replace(/_/g,' '),tone:'neutral',icon:FileCode2};
  const Glyph=config.icon;
  return <span className={cn('inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize',STATUS_TONES[config.tone])}><Glyph size={12} className="shrink-0"/><span className="break-words">{config.label}</span></span>;
}

function CopyProjectId({ code }) {
  const [copied,setCopied]=useState(false);
  if (!code) return null;
  async function copy() {
    try { await navigator.clipboard.writeText(String(code)); setCopied(true); toast.success('Project ID copied'); }
    catch { toast.error('Could not copy Project ID'); }
  }
  return <button type="button" onClick={copy} title="Copy Project ID" aria-label="Copy Project ID" className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1.5 font-mono text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
    <Hash size={12} className={cn('shrink-0',ICON.violet)}/><span className="truncate">{code}</span>{copied ? <CheckCircle2 size={13} className={cn('shrink-0',ICON.emerald)}/> : <Copy size={13} className={cn('shrink-0',ICON.sky)}/>}
  </button>;
}
function getProgress(project) {
  const raw=project.progress ?? project.progress_percentage ?? project.completion_percentage;
  if (raw == null || raw === '' || !Number.isFinite(Number(raw))) return null;
  return Math.min(100,Math.max(0,Math.round(Number(raw))));
}
function ProjectProgress({ project }) {
  const progress=getProgress(project);
  if (progress === null) return null;
  const tone=progress===100 ? 'bg-emerald-500' : (STATUS_CONFIG[project.status]?.bar || 'bg-zinc-400');
  return <div>
    <div className="mb-2 flex items-center justify-between gap-2 text-xs"><span className={muted}>Progress</span><span className="font-semibold tabular-nums text-zinc-900 dark:text-white">{progress}%</span></div>
    <div role="progressbar" aria-label="Project progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"><div className={cn('h-full rounded-full',tone)} style={{width:`${progress}%`}}/></div>
  </div>;
}

function Avatar({ name, src, size = 'md' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const initials = (name || 'U')
    .trim().split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-[11px]'
      : size === 'lg'
        ? 'h-16 w-16 text-lg'
        : 'h-10 w-10 text-xs';

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 font-semibold text-zinc-600 dark:border-white/10 dark:bg-white/[0.08] dark:text-zinc-300',
        sizeClass,
      )}
      title={name || 'Team member'}
    >
      {src && failedSrc !== src ? (
        <img
          src={src}
          alt={name || 'Team member'}
          className="h-full w-full object-cover"
          onError={(event) => {
            setFailedSrc(src);
          }}
        />
      ) : (
        initials
      )}
    </div>
  );
}

function MetaItem({ icon: Icon, label, value, tone = 'neutral' }) {
  return (
    <div className={cn('join-project-option min-w-0 border p-3 sm:p-4 transition-colors', panelSurface)}>
      <div className={cn('flex items-center gap-2 text-xs font-medium', muted)}>
        <span className={cn(iconBox, 'h-6 w-6', ICON[tone])}>
          <Icon size={13} />
        </span>
        <span>{label}</span>
      </div>
      <p className="mt-2 break-words text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        {value || 'Not specified'}
      </p>
    </div>
  );
}

function SectionHeading({ icon: Icon, title, description, action, tone = 'violet' }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <div className={cn(iconBox, 'h-11 w-11', ICON[tone])}>
          <Icon size={19} />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            {title}
          </h2>
          {description && (
            <p className={cn('mt-1 text-sm leading-5', muted)}>{description}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}

function MemberProfileCard({ member, showAcademic }) {
  const fields = [
    ['Registration no.', member.registration, Hash, 'violet'],
    ['Roll no.', member.roll, CheckCircle2, 'emerald'],
    ['Branch', member.branch, BookOpen, 'emerald'],
    ['Semester', member.semester, GraduationCap, 'orange'],
    ['Session', member.session, CalendarDays, 'sky'],
    ['Academic year', member.academicYear, Layers, 'violet'],
  ];
  const [expanded, setExpanded] = useState(false);
  return (
    <article className={cn(card, 'join-member self-start p-4 sm:p-5')}>
      <div className="flex items-center gap-3">
        <Avatar name={member.name} src={member.avatar} size="lg" />
        <div className="min-w-0 flex-1">
          <p className={cn('text-[11px] font-semibold uppercase tracking-wide', muted)}>Team member</p>
          <h4 className="mt-1 break-words text-base font-bold text-zinc-950 dark:text-white">{member.name}</h4>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold', member.isLeader ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300' : 'border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200')}>{member.isLeader ? <Crown size={12}/> : <MemberIcon size={12}/>} {member.isLeader ? 'Leader' : 'Member'}</span>
            {member.isOwner && <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950 dark:text-sky-300">Owner</span>}
            {member.isSelf && <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950 dark:text-sky-300">You</span>}
          </div>
        </div>
      </div>
      {member.responsibility && <p className={cn('mt-3 break-words text-sm', muted)}>{member.responsibility}</p>}
      {showAcademic && <div className="mt-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(v => !v)} className="flex w-full items-center justify-between gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-3 text-left text-sm font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"><span className="flex items-center gap-2"><GraduationCap size={15} className={ICON.sky}/>Academic details</span><ChevronDown size={16} className={cn('shrink-0 transition-transform', expanded && 'rotate-180')}/></button>
        <div inert={!expanded} aria-hidden={!expanded} className="grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none" style={{gridTemplateRows: expanded ? '1fr' : '0fr'}}><div className="min-h-0 overflow-hidden"><dl className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800">
          {fields.map(([label, value, Glyph, tone]) => {
            const missing = value == null || String(value).trim() === '' || String(value).trim().toLowerCase() === 'not specified';
            return (
              <div key={label} className="flex items-start justify-between gap-3 py-3.5 text-sm leading-6">
                <dt className={cn('flex min-w-0 items-center gap-2.5', muted)}>
                  <Glyph size={17} className={cn('shrink-0', missing ? 'text-zinc-400 dark:text-zinc-500' : ICON[tone])} />
                  <span>{label}</span>
                </dt>
                <dd className={cn('min-w-0 break-words text-right', missing ? 'font-normal text-zinc-500 dark:text-zinc-400' : 'font-semibold text-zinc-900 dark:text-zinc-100')}>
                  {missing ? 'Not specified' : value}
                </dd>
              </div>
            );
          })}
        </dl></div></div>
      </div>}
      {member.joinedAt && <div className="mt-4 flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-800"><CalendarDays size={15} className={ICON.sky}/><span>Member since {displayDate(member.joinedAt)}</span></div>}
    </article>
  );
}

function ProjectPreviewCard({
  project,
  onJoin,
  onOpen,
  joining,
  isAlreadyMember,
  onReset,
}) {
  const [teamExpanded, setTeamExpanded] = useState(false);
  if (!project || isDraftProject(project)) return null;

  const members = project.members || [];
  const leader =
    project.leader || members.find((member) => member.isLeader) || null;

  const memberCount =
    Math.max(members.length, project.member_count ?? 0);
  const requestStatus = project.join_request_status;
  const pendingRequest = requestStatus === 'pending';
  const rejectedRequest = requestStatus === 'rejected';
  const joinLocked = project.join_requests_allowed === false;
  const stageLabel =
    STAGE_LABELS[project.stage] ||
    project.stage?.replaceAll('_', ' ') ||
    'Ideation';

  return (
    <div className={cn(card, 'join-preview min-w-0 overflow-hidden')}>
      <div className="border-b border-zinc-100 px-4 py-4 dark:border-zinc-700/60 sm:px-5">
        <div className="flex min-w-0 items-start gap-3">
          <span data-tone={ownershipTone(project)} className={cn(iconBox,'h-12 w-12')}><FolderKanban size={23}/></span>
          <div className="min-w-0 flex-1">
            <h2 className="break-words text-xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">{project.title}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2"><CopyProjectId key={project.code} code={project.code}/><span className={cn('inline-flex items-center gap-1.5 text-xs',muted)}><ProjectType size={13}/>{project.project_type}</span></div>
          </div>
        </div>
        <div className="mt-4"><ProjectBadges project={project}/></div>
        {project.description && <p className={cn('mt-3 whitespace-pre-line break-words text-sm leading-6',muted)}>{project.description}</p>}
        {getProgress(project)!==null && <div className="mt-4"><ProjectProgress project={project}/></div>}
      </div>

      <div className="join-preview-meta">
        <PreviewFact icon={Users} label="Members" tone="emerald" value={project.max_members ? `${memberCount} / ${project.max_members}` : `${memberCount} member${memberCount===1?'':'s'}`}/>
        <PreviewFact icon={ProjectStage} label="Current stage" tone="violet" value={stageLabel}/>
        <PreviewFact icon={CalendarDays} label="Created on" tone="sky" value={displayDate(project.created_at)}/>
        <PreviewFact icon={CalendarCheck} label="Deadline" tone="amber" value={displayDate(project.end_date)}/>
      </div>

      <div className="space-y-4 p-3.5 sm:space-y-5 sm:p-6">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">{project.ownership_mode === 'solo' ? 'Project owner' : 'Project team'}</h3>
            <span className={cn('hidden text-xs md:inline', muted)}>
              {memberCount} {memberCount === 1 ? 'member' : 'members'}
            </span>
            <button type="button" aria-expanded={teamExpanded} onClick={() => setTeamExpanded(v => !v)} className={cn(secondaryButton, 'md:hidden min-h-9 gap-1.5 px-3 text-xs')}>
              {memberCount} {memberCount === 1 ? 'member' : 'members'} <ChevronDown size={14} className={cn('transition-transform',teamExpanded && 'rotate-180')}/>
            </button>
          </div>

          <div className={cn(!teamExpanded && 'hidden md:block')}>
          {members.length > 0 ? (
            <div className="join-member-grid mt-4">
              {members.map((member) => <MemberProfileCard key={`${project.id}-${member.id}`} member={member} showAcademic={isAlreadyMember} />)}
            </div>
          ) : <p className={cn('mt-3 rounded-[24px] border border-dashed border-zinc-200 p-4 text-sm dark:border-zinc-700', muted)}>Team member details are not available yet.</p>}
          {leader && !members.some(member => member.id === leader.id) && <div className="mt-3"><MemberProfileCard member={{...leader, isLeader:true}} showAcademic={isAlreadyMember} /></div>}
          </div>
        </div>

        {project.start_date && <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-3 text-sm dark:border-zinc-700/60"><span className={cn('flex items-center gap-2',muted)}><CalendarDays size={15} className={ICON.sky}/>Start date</span><span className="font-semibold">{displayDate(project.start_date)}</span></div>}

        {isAlreadyMember ? (
          <div className="join-project-option border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-500/20 dark:bg-zinc-800">
            <div className="flex items-start gap-3">
              <CheckCircle2
                size={19}
                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-300">
                  You are already a member
                </p>
                <p className="mt-1 text-sm leading-5 text-zinc-700 dark:text-zinc-400">
                  This project is already associated with your account.
                </p>
                <button
                  type="button"
                  onClick={onOpen}
                  className={cn(primaryButton, 'mt-3')}
                >
                  <FolderOpen size={15} />
                  Go to Project
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        ) : pendingRequest || rejectedRequest ? (
          <div className={cn('join-project-option border p-4', pendingRequest ? 'border-amber-200 bg-amber-50/70 dark:border-amber-500/25 dark:bg-amber-500/10' : 'border-rose-200 bg-rose-50/70 dark:border-rose-500/25 dark:bg-rose-500/10')}>
            <div className="flex items-start gap-3">
              <span className={cn(iconBox,'h-10 w-10 bg-white/80 dark:bg-zinc-800')} data-tone={pendingRequest?'yellow':'red'}>
                {pendingRequest?<PendingIcon size={19}/>:<AlertCircle size={19}/>}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-zinc-950 dark:text-white">{pendingRequest?'Request sent · Awaiting approval':'Request declined'}</p>
                <p className={cn('mt-1 text-sm leading-5',muted)}>{pendingRequest?'The project owner has been notified. You can access the workspace only after approval.':'The owner declined this request. You have not been added to the team.'}</p>
                <Link to="/app/invitations" className={cn(secondaryButton,'mt-3 min-h-10 text-xs')}>View invitations <ArrowRight size={14}/></Link>
                {rejectedRequest && !joinLocked && <button type="button" onClick={onJoin} disabled={joining} className={cn(primaryButton,'mt-3 ml-2 min-h-10')}>{joining ? 'Sending…' : 'Request again'}</button>}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3 border-t border-zinc-100 pt-4 dark:border-white/[0.06]">
            {(project.ownership_mode === 'solo' || project.visibility === 'private') && <p className={cn('flex items-center gap-2 text-sm',muted)}><Lock size={15} className={ICON.violet}/>This project is private and cannot be joined.</p>}
            {joinLocked ? <p className={cn('flex items-center gap-2 text-sm',muted)}><Lock size={15}/>This project is not accepting new join requests.</p> : <p className={cn('text-xs leading-5',muted)}>The project owner must approve your request before you can join.</p>}
            <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onReset}
              disabled={joining}
              className={cn(secondaryButton, 'hidden min-h-11 w-full md:inline-flex')}
            >
              <RotateCcw size={15} />
              Reset
            </button>
            <button
              type="button"
              onClick={onJoin}
              disabled={joining || joinLocked || isDraftProject(project) || project.ownership_mode === 'solo' || project.visibility === 'private'}
              className={cn(primaryButton, 'min-h-11 w-full')}
            >
              {joining ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Sending request…
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  Request to join
                </>
              )}
            </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PreviewFact({icon:Glyph,label,value,tone='neutral'}) {
  return <div className="min-w-0 px-4 py-3.5 sm:px-5"><p className={cn('flex items-center gap-2 text-xs',muted)}><Glyph size={15} className={cn('shrink-0',ICON[tone])}/>{label}</p><p className="mt-1.5 break-words text-sm font-semibold text-zinc-950 dark:text-white">{value || 'Not specified'}</p></div>;
}

function ProjectSkeleton() {
  return (
    <div className={cn(card, 'animate-pulse overflow-hidden')}>
      <div className="space-y-4 border-b border-zinc-100 p-5 dark:border-white/[0.06] sm:p-6">
        <div className="h-11 w-11 rounded-xl bg-zinc-100 dark:bg-white/[0.08]" />
        <div className="h-3 w-28 rounded bg-zinc-100 dark:bg-white/[0.08]" />
        <div className="h-6 w-3/4 rounded bg-zinc-100 dark:bg-white/[0.08]" />
        <div className="h-4 w-full rounded bg-zinc-100 dark:bg-white/[0.08]" />
        <div className="h-4 w-2/3 rounded bg-zinc-100 dark:bg-white/[0.08]" />
      </div>
      <div className="space-y-4 p-5 sm:p-6">
        <div className="h-4 w-32 rounded bg-zinc-100 dark:bg-white/[0.08]" />
        {[1, 2, 3].map((item) => (
          <div key={item} className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-zinc-100 dark:bg-white/[0.08]" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/2 rounded bg-zinc-100 dark:bg-white/[0.08]" />
              <div className="h-3 w-1/3 rounded bg-zinc-100 dark:bg-white/[0.08]" />
            </div>
          </div>
        ))}
        <div className="h-11 rounded-xl bg-zinc-100 dark:bg-white/[0.08]" />
      </div>
    </div>
  );
}

function RecentProjectRow({ project }) {
  const id=project.id || project.project_id;
  return (
    <article className={cn(card,'join-recent-card flex min-w-0 flex-col overflow-hidden')}>
      <div className="flex min-w-0 items-start justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60">
        <div className="flex min-w-0 items-center gap-3">
          <span data-tone={ownershipTone(project)} className={cn(iconBox,'h-11 w-11')}><FolderOpen size={21}/></span>
          <div className="min-w-0"><h3 className="break-words text-base font-semibold text-zinc-950 dark:text-white">{project.title}</h3>{project.code && <p className={cn('mt-0.5 break-all font-mono text-[11px]',muted)}>{project.code}</p>}</div>
        </div>
        {id && <Link to={`/app/projects/${encodeURIComponent(id)}`} aria-label={`Open ${project.title}`} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400"><ArrowUpRight size={17}/></Link>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <ProjectBadges project={project}/>
        {project.description && <p className={cn('mt-3 line-clamp-2 break-words text-sm leading-5',muted)}>{project.description}</p>}
        {getProgress(project)!==null && <div className="mt-4"><ProjectProgress project={project}/></div>}
        <div className="mt-auto pt-4"><div className="space-y-2.5 border-t border-zinc-100 pt-3 dark:border-zinc-700/60">
          <RecentMeta icon={ProjectType} label="Category" tone="violet">{project.project_type}</RecentMeta>
          <RecentMeta icon={Users} label="Members" tone="emerald">{project.member_count ?? project.members?.length ?? 0}</RecentMeta>
          <RecentMeta icon={CalendarDays} label="Updated" tone="sky">{displayDate(project.updated_at || project.created_at)}</RecentMeta>
        </div></div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 bg-zinc-50 px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-800/50">
        <CopyProjectId code={project.code}/>
        {id && <Link to={`/app/projects/${encodeURIComponent(id)}`} className={cn(secondaryButton,'ml-auto min-h-9 px-3 text-xs')}>Open <ArrowRight size={13}/></Link>}
      </div>
    </article>
  );
}
function RecentMeta({icon:Glyph,label,tone,children}) {
  return <div className="flex min-w-0 items-center justify-between gap-2 text-xs"><span className={cn('inline-flex shrink-0 items-center gap-2',muted)}><Glyph size={14} className={ICON[tone]}/>{label}</span><span className="min-w-0 break-words text-right font-semibold text-zinc-800 dark:text-zinc-200">{children}</span></div>;
}

function RunningRabbit() {
  return (
    <span className="join-rabbit-track" aria-hidden="true">
      <span className="join-rabbit-speed"/>
      <span className="join-rabbit-speed second"/>
      <span className="join-rabbit-runner">
        <span className="join-rabbit-tail"/>
        <span className="join-rabbit-leg hind"/>
        <span className="join-rabbit-leg fore"/>
        <span className="join-rabbit-ear back"/>
        <span className="join-rabbit-ear front"/>
        <span className="join-rabbit-body"/>
        <span className="join-rabbit-head"/>
        <span className="join-rabbit-eye"/>
      </span>
    </span>
  );
}

function EmptyProjectPreview({ error, onFocusInput }) {
  return <section className={cn(card,'join-empty-preview overflow-hidden')} aria-label="Project preview">
    <div className="flex min-w-0 items-center gap-3 px-4 py-4 sm:px-5">
      <span data-tone="violet" className={cn(iconBox,'h-11 w-11')}><FolderKanban size={20}/></span>
      <div className="min-w-0"><h2 className="text-base font-semibold text-zinc-950 dark:text-white">Project preview</h2><p className={cn('mt-1 text-sm leading-5',muted)}>Review a project before requesting to join.</p></div>
    </div>
    <div className="flex flex-1 min-w-0 flex-col items-center justify-center px-5 py-10 text-center sm:px-8 sm:py-12">
      <span className={cn(iconBox,'h-16 w-16',error ? ICON.red : ICON.violet)}>{error ? <AlertCircle size={28}/> : <FileCode2 size={28}/>}</span>
      <h3 className="mt-5 text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">{error ? 'Project could not be loaded' : 'Find a project by ID'}</h3>
      <p className={cn('mt-2 max-w-sm text-sm leading-6',muted)}>{error ? 'Check the Project ID and try the search again.' : 'Your project details will appear here after you enter a valid Project ID and search.'}</p>
      <button type="button" onClick={onFocusInput} className={cn(secondaryButton,'mt-6 min-h-10 px-4 text-xs font-medium')}>
        {error ? <AlertCircle size={14} className={ICON.red}/> : <CircleHelp size={14} className={ICON.neutral}/>}
        {error ? 'Check Project ID' : 'Waiting for a Project ID'}
      </button>
    </div>
  </section>;
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

function MyJoinRequests() {
  const heading = "font-semibold text-zinc-950 dark:text-white break-words";
  const TONES = {sky:"bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",amber:"bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",emerald:"bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",red:"bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"};
  const { session, profile } = useAuth();
  const userId = session?.user?.id || profile?.id;
  const client = useQueryClient();
  const { query, sent, remove } = useProjectJoinRequests(userId, [], true);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('all');
  const [limit, setLimit] = useState(5);
  const retry = useMutation({
    mutationFn: row => api.joinByCode(row.project.project_code),
    onSuccess: async result => {
      if (result?.status === 'pending') toast.success('Request sent. Awaiting approval.');
      else if (result?.already_member) toast.info('You are already a member.');
      else toast.error('Request was not renewed. Check the server migration.');
      await Promise.all([client.invalidateQueries({queryKey:['project-join-requests',userId]}),client.invalidateQueries({queryKey:['projects']}),client.invalidateQueries({queryKey:['notifications']})]);
    },
    onError: error => toast.error(error.message || 'Could not send request.'),
  });
  const rows = sent.filter(row => status === 'all' || row.status === status);
  const pending = sent.filter(row => row.status === 'pending').length;
  const options = [
    { value: 'all', label: 'All', glyph: FolderKanban, tone: 'sky' },
    { value: 'pending', label: 'Pending', glyph: AlertCircle, tone: 'amber' },
    { value: 'approved', label: 'Approved', glyph: CheckCircle2, tone: 'emerald' },
    { value: 'rejected', label: 'Rejected', glyph: DeclinedIcon, tone: 'red' },
  ];
  const dateTime = value => value && Number.isFinite(new Date(value).getTime())
    ? new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—';
  return (
    <section className={cn(card, 'overflow-hidden')}>
      <div className="flex items-center gap-2 p-3 sm:px-5 sm:py-4">
        <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500">
          <span className={cn(iconBox, 'h-11 w-11', TONES.sky)}><Users size={19}/></span>
          <span className="min-w-0 flex-1"><span className={cn(heading, 'block text-base')}>My join requests</span><span className={cn('block text-xs', muted)}>{sent.length} {sent.length === 1 ? 'request' : 'requests'} · Track your responses</span></span>
          {pending > 0 && <span className="rounded-full bg-red-600 px-2 py-1 text-xs font-semibold text-white">{pending > 99 ? '99+' : pending}</span>}
          <ChevronDown size={16} className={cn(ICON.neutral, 'transition-transform', open && 'rotate-180')}/>
        </button>
        <button type="button" aria-label="Refresh join requests" aria-busy={query.isFetching} disabled={query.isFetching} onClick={() => query.refetch()} className={cn(secondaryButton, 'h-11 w-11 shrink-0 px-0', query.isFetching && 'disabled:opacity-100')}>{query.isFetching ? <SharedRunningRabbit size={25}/> : <RefreshCw size={16} className={ICON.emerald}/>}</button>
      </div>
      {open && <div className="space-y-2 border-t border-zinc-100 p-2.5 dark:border-zinc-700/60 sm:px-4 sm:py-3">
        <div className="min-w-0 max-w-full overflow-x-auto rounded-full border border-zinc-200 bg-white p-1.5 shadow-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden overscroll-x-contain dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none" role="group" aria-label="Filter join requests">
          <div className="flex divide-x divide-zinc-200 dark:divide-zinc-700/60" style={{ display: 'flex', width: '100%', minWidth: 720 }}>
            {options.map(({value,label,glyph: Glyph,tone}) => {
              const count = value === 'all' ? sent.length : sent.filter(r => r.status === value).length;
              return <div key={value} className="min-w-0" style={{ flex: '1 0 180px', minWidth: 180 }}><button type="button" aria-pressed={status === value} onClick={() => {setStatus(value); setLimit(5);}} className="flex w-full min-h-10 min-w-[145px] items-center gap-2 whitespace-nowrap !rounded-none !border-0 !bg-transparent px-4 py-2 text-left text-xs sm:text-sm font-medium text-zinc-800 !shadow-none hover:!bg-transparent active:!bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sky-500 dark:text-zinc-200 sm:px-5">
                <Glyph size={18} className={cn('shrink-0', ICON[count ? tone : 'neutral'])}/>
                <span className="whitespace-nowrap">{value === 'all' ? 'Total' : label}</span>
                <span className={cn('ml-auto shrink-0 text-sm font-semibold tabular-nums xl:text-base', count ? 'text-zinc-950 dark:text-white' : muted)}>{count}</span>
              </button></div>;
            })}
          </div>
        </div>
        {query.isError ? <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">{query.error?.message || 'Unable to load requests.'}</p> : query.isLoading ? <div className={cn('flex items-center justify-center gap-2 py-5 text-sm',muted)}><SharedRunningRabbit size={32}/> Loading requests…</div> : rows.length === 0 ? <div className="flex items-center justify-center gap-2 py-2"><FolderKanban size={19} className={ICON.neutral}/><p className={cn('text-sm',muted)}>No requests to show.</p></div> : <div className="flex flex-col gap-2">
          {rows.slice(0,limit).map(row => {
            const meta = options.find(o => o.value === row.status) || options[0];
            const Glyph = meta.glyph;
            const tone = meta.tone;
            const canRetry = row.status === 'rejected' && row.project?.join_requests_allowed && row.project?.project_code;
            const sending = retry.isPending && retry.variables?.id === row.id;
            return <article key={row.id} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-[28px] border border-zinc-200/90 bg-white px-3.5 py-3 dark:border-zinc-700/60 dark:bg-zinc-900 lg:flex-nowrap sm:px-4">
              <span className={cn(iconBox,'h-10 w-10 rounded-full',TONES[tone])}><FolderKanban size={19}/></span>
              <div className="min-w-0 flex-1 basis-[65%] lg:basis-auto">
                <h3 className={cn(heading,'break-words text-sm leading-5')}>{row.project?.title || 'Project'}</h3>
                <div className={cn('mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs',muted)}>
                  <span className="inline-flex items-center gap-1 font-medium"><Hash size={12}/>{row.project?.project_code || '—'}</span>
                  <span className="inline-flex items-center gap-1"><CalendarDays size={12}/>Requested: {dateTime(row.created_at)}</span>
                  {row.responded_at && <span className="inline-flex items-center gap-1"><Glyph size={12}/>Responded: {dateTime(row.responded_at)}</span>}
                </div>
              </div>
              <div className="flex w-full flex-col items-start gap-2 border-t border-zinc-100 pt-2 dark:border-zinc-800 lg:w-auto lg:shrink-0 lg:flex-row lg:items-center lg:border-0 lg:pt-0">
                <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold capitalize',TONES[tone])}><Glyph size={13}/>{row.status || 'Unknown'}</span>
                <div className={cn("grid w-full gap-2 lg:flex lg:w-auto", row.already_member || canRetry ? "grid-cols-2" : "grid-cols-1")}>{row.already_member ? <Link className={cn(secondaryButton,'!min-h-10 !rounded-full !min-w-0 !w-full justify-center px-2 text-xs lg:!w-auto lg:px-4')} to={`/app/projects/${row.project_id}`}>Open project <ArrowUpRight size={13}/></Link> : canRetry ? <button type="button" disabled={retry.isPending || remove.isPending} onClick={() => retry.mutate(row)} className={cn(secondaryButton,'!min-h-10 !rounded-full !min-w-0 !w-full justify-center px-2 text-xs lg:!w-auto lg:px-4')}>{sending ? <SharedRunningRabbit size={22}/> : <SubmittedIcon size={13} className={ICON.sky}/>} {sending ? 'Sending…' : 'Request again'}</button> : null}
                <button type="button" disabled={remove.isPending || retry.isPending || query.isError} aria-busy={remove.isPending && remove.variables?.id === row.id} onClick={() => remove.mutate({direction:'sent',id:row.id})} className={cn(secondaryButton,'!min-h-10 !rounded-full !min-w-0 !w-full justify-center px-2 text-xs lg:!w-auto lg:px-3 !text-rose-600 dark:!text-rose-400 !border-rose-200 dark:!border-rose-500/30')}>{remove.isPending && remove.variables?.id === row.id ? <Loader2 size={14} className="animate-spin"/> : <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z"/></svg>} {remove.isPending && remove.variables?.id === row.id ? 'Deleting…' : 'Delete'}</button></div>
              </div>
            </article>;
          })}
        </div>}
        {rows.length > limit && <div className="flex items-center justify-center gap-3"><span className={cn('text-xs',muted)}>{limit} of {rows.length}</span><button type="button" className={cn(secondaryButton,'min-h-9 px-4')} onClick={() => setLimit(n => n + 5)}>Show more <ChevronDown size={14}/></button></div>}
      </div>}
    </section>
  );
}

export default function JoinProjectPage() {
  const joinCache = useQueryClient();
  const pageRef = useRef(null);

  useLayoutEffect(() => {
    function resetScroll() {
      window.scrollTo({ top: 0, behavior: 'instant' });

      // The app shell can scroll independently of the browser window.
      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop !== 0) parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useLayoutEffect(() => {
    const page = pageRef.current;
    const breadcrumb = page?.querySelector('.student-breadcrumb');
    if (!page || !breadcrumb) return;
    const update = () => {
      const top = parseFloat(window.getComputedStyle(breadcrumb).top) || 0;
      const height = breadcrumb.getBoundingClientRect().height;
      page.style.setProperty('--join-sticky-offset', `${Math.ceil(top + height + 16)}px`);
    };
    update();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    observer?.observe(breadcrumb);
    window.addEventListener('resize', update);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', update);
      page.style.removeProperty('--join-sticky-offset');
    };
  }, []);

  const navigate = useNavigate();

  const [code, setCode] = useState('');
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [looking, setLooking] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const lookupRequestRef = useRef(0);

  const [refreshing, setRefreshing] = useState(false);

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.listProjects(),
    retry: 1,
  });

  const allProjects = useMemo(() => {
    const response = projectsQuery.data;
    let list = [];
    if (Array.isArray(response)) list = response;
    else if (Array.isArray(response?.projects)) list = response.projects;
    else if (Array.isArray(response?.data?.projects)) list = response.data.projects;
    else if (Array.isArray(response?.data)) list = response.data;
    else if (Array.isArray(response?.items)) list = response.items;
    else if (Array.isArray(response?.data?.items)) list = response.data.items;
    else if (Array.isArray(response?.results)) list = response.results;

    return list.map(normalizeProject).filter(project => project && !isDraftProject(project));
  }, [projectsQuery.data]);

  const recentProjects = [...allProjects].sort((a,b)=>(Date.parse(b.updated_at || b.created_at) || 0) - (Date.parse(a.updated_at || a.created_at) || 0)).slice(0,4);

  const isAlreadyMember = useMemo(() => {
    if (!preview) return false;
    if (typeof preview.already_member === 'boolean') return preview.already_member;

    return allProjects.some((project) => {
      const sameId =
        (project.id != null && preview.id != null && String(project.id) === String(preview.id)) ||
        (project.project_id != null && preview.project_id != null && String(project.project_id) === String(preview.project_id));

      const sameCode =
        project.code &&
        preview.code &&
        String(project.code).toLowerCase() === String(preview.code).toLowerCase();

      return Boolean(sameId || sameCode);
    });
  }, [preview, allProjects]);

  const onCodeChange = (event) => {
    const value = event.target.value.replace(/\s/g, '').slice(0, 80);
    lookupRequestRef.current += 1;
    setLooking(false);
    setCode(value);
    setLookupError('');
    setPreview(null);
  };

  const lookup = async (event, { quiet = false } = {}) => {
    event?.preventDefault();
    const fail = (message) => {
      setLookupError(message);
      if (!quiet) toast.error(message);
      return { ok: false, message };
    };

    const searchCode = code.trim().toUpperCase();

    if (!searchCode) {
      return fail('Please enter a Project ID to continue.');
    }

    const requestId = ++lookupRequestRef.current;
    setLooking(true);
    setLookupError('');
    setPreview(null);

    try {
      let response;

      if (typeof api.getProjectByCode === 'function') {
        response = await api.getProjectByCode(searchCode);
      } else {
        throw new Error(
          'Project code lookup is not configured. Add getProjectByCode to api.js.',
        );
      }

      if (requestId !== lookupRequestRef.current) return { ok: false, cancelled: true };
      const project = normalizeProject(getProjectFromResponse(response));

      if (!project || isDraftProject(project) || (!project.id && !project.project_id && !project.code)) {
        throw new Error(PROJECT_NOT_FOUND);
      }

      const knownMember=project.already_member === true || allProjects.some(item=>
        (item.id && project.id && String(item.id)===String(project.id)) ||
        (item.code && project.code && String(item.code).toLowerCase()===String(project.code).toLowerCase()));
      if ((project.ownership_mode === 'solo' || project.visibility === 'private') && !knownMember) {
        return fail('This is a personal or private project and cannot be joined.');
      }
      setPreview(project);
      if (!quiet) toast.success(knownMember ? 'Project found. You are already a member.' : 'Project found. Review the details before sending a request.');
      return { ok: true };
    } catch (error) {
      if (requestId !== lookupRequestRef.current) return { ok: false, cancelled: true };
      return fail(
        error?.response?.data?.message ||
          error?.message ||
          'Unable to find this project. Check the Project ID and try again.',
      );
    } finally {
      if (requestId === lookupRequestRef.current) setLooking(false);
    }
  };

  const refresh = async () => {
    if (refreshing || looking || loading) return;
    setRefreshing(true);

    try {
      const results = await Promise.allSettled([
        projectsQuery.refetch({ throwOnError: true, cancelRefetch: false }),
        ...(preview ? [lookup(undefined, { quiet: true })] : []),
      ]);

      if (results[0].status === 'rejected') {
        toast.error('Could not refresh your projects.');
      } else if (results[1]?.status === 'rejected') {
        toast.error('Could not refresh the project preview.');
      } else if (results[1]?.value?.ok === false) {
        if (!results[1].value.cancelled) toast.error(results[1].value.message || 'Could not refresh the project preview.');
      } else {
        toast.success('Projects refreshed.');
      }
    } finally {
      setRefreshing(false);
    }
  };

  const openProject = (project = preview) => {
    if (!project || isDraftProject(project)) return;

    const projectId = project.project_id || project.id;

    if (!projectId) {
      toast.error('Project ID is missing. Cannot open the workspace.');
      return;
    }

    navigate(`/app/projects/${encodeURIComponent(projectId)}`);
  };

  const join = async () => {
    if (!preview || loading || looking || refreshing) return;
    if (isDraftProject(preview) || preview.ownership_mode === 'solo' || preview.visibility === 'private') {
      toast.error('This project cannot be joined.');
      return;
    }
    if (isAlreadyMember) {
      openProject(preview);
      return;
    }
    if (preview.join_request_status === 'pending' || preview.join_requests_allowed === false) return;
    const projectCode = preview.code || code.trim();
    const targetId = preview.id || preview.project_id;
    setLoading(true);
    try {
      if (typeof api.joinByCode !== 'function') throw new Error('Join request API is not configured.');
      const response = await api.joinByCode(projectCode);
      await joinCache.invalidateQueries({queryKey:['project-join-requests']});
      const result = response?.data && typeof response.data === 'object' ? response.data : response;
      // A confirmed existing membership is the only successful response that enables Open Project.
      // Sending a request must never navigate to the protected workspace.
      if (result?.already_member === true) {
        setPreview(current => current && String(current.id || current.project_id) === String(targetId)
          ? {...current,already_member:true,join_request_status:null} : current);
        toast.success('You are already a member of this project.');
        await projectsQuery.refetch();
        return;
      }
      const status = result?.status || result?.request?.status;
      if (!['pending','rejected'].includes(status)) {
        throw new Error('The server did not confirm a join request. Refresh the project and try again.');
      }
      setPreview(current => current && String(current.id || current.project_id) === String(targetId)
        ? {...current,already_member:false,join_request_status:status,join_request:result.request || null} : current);
      if (status === 'pending') toast.success('Request sent. Waiting for the project owner.');
      else toast.info('This request has been declined.');
    } catch (error) {
      toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || error?.message || 'Unable to send your join request.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    if (loading || refreshing) return;
    const hadSearch = Boolean(code || preview || lookupError || looking);
    lookupRequestRef.current += 1;
    setCode('');
    setPreview(null);
    setLookupError('');
    setLooking(false);
    setLoading(false);
    if (hadSearch) toast.success('Search reset.');
  };

  return (
    <div ref={pageRef} className="join-project-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb
          items={[
            { label: 'Projects', to: '/app/projects', icon: FolderOpen },
            { label: 'Join a project', icon: UserPlus },
          ]}
        />
      </div>

      {/* Header — same layout as Notifications and Invitations. */}
      <section className={cn(card, 'join-page-header min-h-[80px] px-4 py-3.5 sm:px-5')}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className={cn(iconBox, 'h-11 w-11')}>
              <UserPlus aria-hidden="true" size={19} className={ICON.sky} />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white lg:text-2xl">
                Join a Project
              </h1>
              <p className={cn('mt-0.5 text-sm leading-5', muted)}>
                Find a project by ID and request the owner’s approval.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={refresh}
              disabled={refreshing || looking || loading}
              aria-busy={refreshing}
              className={cn(secondaryButton, 'min-h-10 w-full px-3.5 sm:w-auto')}
            >
              {refreshing ? (
                <Loader2 size={15} className={cn('motion-safe:animate-spin', ICON.neutral)} />
              ) : (
                <RefreshCw size={15} className={ICON.emerald} />
              )}
              <span>{refreshing ? 'Refreshing' : 'Refresh'}</span>
            </button>

            <Link to="/app/projects" className={cn(secondaryButton, 'min-h-10 w-full px-3.5 sm:w-auto')}>
              <FolderOpen size={16} className={ICON.sky} />
              <span>My projects</span>
            </Link>

            <Link to="/app/projects/new" className={cn(primaryButton, 'hidden min-h-10 px-3.5 md:inline-flex')}>
              <Plus size={16} />
              <span>Create project</span>
            </Link>
          </div>
        </div>
      </section>

      <div className={cn("join-project-layout grid min-w-0 items-start gap-4 sm:gap-5",!preview && !looking && "join-project-layout-empty")}>
        {/* Lookup form */}
        <section className={cn(card, 'join-project-lookup min-w-0 overflow-hidden')}>
          <div className={cn('border-b px-4 py-3.5 sm:px-5', panelSurface)}>
            <SectionHeading
              icon={KeyRound}
              title="Find your project"
              description="Use the Project ID shared by your project leader."
              tone="violet"
            />
          </div>

          <div className="space-y-4 p-4 sm:p-5">
            <form onSubmit={lookup} className="space-y-4">
              <div>
                <label
                  htmlFor="project-code"
                  className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  Project ID
                </label>

                <div className="relative">
                  <Hash
                    size={17}
                    className={cn(
                      'pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2',
                      ICON.sky,
                    )}
                  />
                  <input
                    id="project-code"
                    name="project-code"
                    type="text"
                    value={code}
                    onChange={onCodeChange}
                    placeholder="Enter your Project ID"
                    autoComplete="off"
                    aria-invalid={Boolean(lookupError)}
                    aria-describedby={lookupError ? 'join-project-error' : undefined}
                    disabled={refreshing || looking || loading}
                    className={cn(
                      'join-code-input', fieldClass,
                      lookupError &&
                        'border-rose-300 dark:border-rose-500/50',
                    )}
                  />
                </div>

                {lookupError && <p id="join-project-error" className="sr-only">{lookupError}</p>}
              </div>

              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:gap-3">
                <button
                  type="submit"
                  disabled={refreshing || looking || loading || !code.trim()}
                  aria-busy={looking}
                  data-searching={looking ? 'true' : 'false'}
                  className={cn(primaryButton, 'join-search-button min-h-11 w-full')}
                >
                  {looking ? (
                    <>
                      <RunningRabbit/>
                      <span role="status" className="min-w-0">Searching<span className="hidden sm:inline"> project</span>…</span>
                    </>
                  ) : (
                    <>
                      <Search size={16} />
                      Find project
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={refreshing || looking || loading || (!code && !preview && !lookupError)}
                  onClick={reset}
                  className={cn(secondaryButton, 'min-h-11 px-3.5 sm:px-5')}
                >
                  <RotateCcw size={15} />
                  Reset
                </button>
              </div>
            </form>

            <div className={cn('join-project-panel hidden border p-4 md:block sm:p-5', panelSurface)}>
              <div className="flex items-start gap-3">
                <span className={cn(iconBox, 'h-9 w-9', ICON.sky)}>
                  <Info size={16} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    Where can I find the Project ID?
                  </p>
                  <p className={cn('mt-1 text-sm leading-5', muted)}>
                    Ask your project leader to share the Project ID with you.
                    Enter it above to view the project before joining.
                  </p>
                </div>
              </div>
            </div>


            <div className="hidden space-y-4 md:block">
              {[
                {Icon:Eye,tone:'sky',title:'Review project details',description:'Check the title, status, and team before joining.'},
                {Icon:ShieldCheck,tone:'emerald',title:'Verify the right project',description:'Confirm the project details before submitting your request.'},
                {Icon:Users,tone:'violet',title:'Collaborate with your team',description:'Access the project workspace after the owner approves your request.'},
              ].map(({Icon:GuideIcon,tone,title,description})=>(
                <div key={title} className="flex min-w-0 items-start gap-3">
                  <span className={cn(iconBox,'h-10 w-10',ICON[tone])}><GuideIcon size={17}/></span>
                  <div className="min-w-0"><p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{title}</p><p className={cn('mt-1 text-xs leading-5',muted)}>{description}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Preview */}
        <section className={cn("join-project-preview min-w-0", !preview && "hidden md:block")} aria-label="Project search result" aria-busy={looking}>
          {looking ? (
            <ProjectSkeleton />
          ) : preview && !isDraftProject(preview) ? (
            <ProjectPreviewCard
              key={preview.id || preview.project_id || preview.code}
              project={preview}
              onJoin={join}
              onOpen={() => openProject(preview)}
              joining={loading}
              isAlreadyMember={isAlreadyMember}
              onReset={reset}
            />
          ) : (
            <EmptyProjectPreview onFocusInput={()=>document.getElementById('project-code')?.focus()}/>
          )}
        </section>
      </div>

      {/* Recent projects */}
      <MyJoinRequests />
      <section className={cn(card, 'hidden min-w-0 overflow-hidden md:block')}>
        <div className={cn('flex flex-col gap-3 border-b p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5', panelSurface)}>
          <SectionHeading
            icon={Clock3}
            title="Your recent projects"
            description="Non-draft projects already associated with your account."
            tone="amber"
          />
          <Link to="/app/projects" className={cn(secondaryButton, 'shrink-0')}>
            View all
            <ArrowRight size={15} />
          </Link>
        </div>

        {projectsQuery.isLoading ? (
          <div className="space-y-4 p-5 sm:p-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex animate-pulse items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-zinc-100 dark:bg-white/[0.08]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 rounded bg-zinc-100 dark:bg-white/[0.08]" />
                  <div className="h-3 w-1/2 rounded bg-zinc-100 dark:bg-white/[0.08]" />
                </div>
              </div>
            ))}
          </div>
        ) : projectsQuery.isError && !recentProjects.length ? (
          <div role="alert" className="flex flex-col items-center gap-3 px-5 py-8 text-center"><span className={cn(iconBox,'h-12 w-12',ICON.red)}><AlertCircle size={22}/></span><p className={muted}>Could not load recent projects.</p><button type="button" onClick={()=>projectsQuery.refetch()} className={secondaryButton}><RefreshCw size={15}/>Retry</button></div>
        ) : recentProjects.length > 0 ? (
          <div className="join-recent-grid p-4 sm:p-5">
            {recentProjects.map((project) => (
              <RecentProjectRow
                key={project.id || project.project_id || project.code}
                project={project}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center px-5 py-10 text-center sm:px-6">
            <div className={cn(iconBox, 'h-12 w-12', ICON.neutral)}>
              <FolderOpen size={22} />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-white">
              No projects found
            </h3>
            <p className={cn('mt-1 max-w-sm text-sm leading-5', muted)}>
              Your existing projects will appear here when they are available.
            </p>
            <Link to="/app/projects/new" className={cn(primaryButton, 'mt-4')}>
              <Plus size={15} />
              Create a project
            </Link>
          </div>
        )}
      </section>

      <footer className={cn(card, 'hidden justify-end p-3.5 md:flex sm:p-4')}>
        <Link to="/app/projects" className={cn(secondaryButton, 'w-full sm:w-auto')}>
          <ArrowLeft aria-hidden="true" size={16} />
          Back to My Projects
        </Link>
      </footer>
    </div>
  );
}