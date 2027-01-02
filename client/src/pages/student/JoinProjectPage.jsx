import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { api } from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';
import { useProjectJoinRequests } from '../../lib/projectJoinRequests';
import SharedRunningRabbit, { RabbitRefreshButton } from '../../components/ui/RunningRabbit';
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
const TrashAction = solidIcon('rf-trash.png', 'M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z', 'evenodd');
const ArrowLeft = ({style, ...props}) => <ArrowRight {...props} style={{rotate:'180deg',...style}}/>;

/* -------------------------------------------------------
   Styles
------------------------------------------------------- */

const layoutStyles = `
  .join-project-page {
    --rf-join-surface:#fff; --rf-join-inset:#f6f6f7; --rf-join-icon:#efeff1;
    --rf-join-hover:#e7e7ea; --rf-join-border:#e5e5e8; --rf-join-divider:#e8e8eb;
    --rf-join-title:#18181b; --rf-join-text:#3f3f46; --rf-join-muted:#71717a; --rf-join-focus:#71717a;
    padding:12px clamp(.5rem,1.4%,1.25rem) 1.5rem;
    inline-size:100%; max-inline-size:none; box-sizing:border-box; container:join-project / inline-size;
    overflow-wrap:break-word; min-width:0;
  }
  .dark .join-project-page {
    --rf-join-surface:#18181b; --rf-join-inset:#222225; --rf-join-icon:#2c2c30;
    --rf-join-hover:#343439; --rf-join-border:#333338; --rf-join-divider:#303035;
    --rf-join-title:#f4f4f5; --rf-join-text:#d4d4d8; --rf-join-muted:#a1a1aa; --rf-join-focus:#a1a1aa;
    color-scheme:dark;
  }
  .join-project-page .join-project-card {background:var(--rf-join-surface);border:0;box-shadow:none;border-radius:30px;}
  .join-project-page .join-project-panel,.join-project-page .join-project-option {border:0;border-radius:22px;background:var(--rf-join-inset);}
  .join-project-page .join-card-heading {border-bottom:1px solid var(--rf-join-divider);background:transparent;}
  .join-project-page .join-project-icon {border-radius:50%;background:var(--rf-join-icon);}
  .join-project-page .join-project-icon[data-tone="violet"] {color:#7c3aed;}
  .join-project-page .join-project-icon[data-tone="yellow"] {color:#a16207;}
  .join-project-page .join-project-icon[data-tone="sky"] {color:#0369a1;}
  .dark .join-project-page .join-project-icon[data-tone="violet"] {color:#c4b5fd;}
  .dark .join-project-page .join-project-icon[data-tone="yellow"] {color:#fde047;}
  .dark .join-project-page .join-project-icon[data-tone="sky"] {color:#7dd3fc;}
  .join-project-page :is(button,a,input):focus-visible {outline:2px solid var(--rf-join-focus);outline-offset:2px;}
  .join-project-page :is(button,a) {-webkit-tap-highlight-color:transparent;}
  .join-project-page .join-project-control {border:0;box-shadow:none;min-height:38px;border-radius:999px;line-height:1.2;}
  .join-project-page .join-neutral-action {background:var(--rf-join-inset);color:var(--rf-join-text);}
  .join-project-page .join-primary-action {background:#e4e4e7;color:#18181b;}
  .dark .join-project-page .join-primary-action {background:#38383e;color:#fafafa;}
  .join-project-page .join-open-action {background:#eaf6fd;color:#0369a1;}
  .dark .join-project-page .join-open-action {background:#17323f;color:#7dd3fc;}
  .join-project-page .join-copy-action {background:var(--rf-join-inset);color:var(--rf-join-text);min-height:36px;}
  .join-project-page .join-busy-rabbit,.join-project-page .rf-rabbit-mascot {color:var(--rf-join-muted)!important;}
  .join-project-page .join-busy-rabbit {display:inline-flex;align-items:center;justify-content:center;flex:none;line-height:1;}
  .join-project-page .join-danger-action .join-busy-rabbit,
  .join-project-page .join-danger-action .rf-rabbit-mascot {color:inherit!important;}
  .join-project-page :is(button,a)[aria-busy="true"] {cursor:wait;opacity:1;}
  .join-project-page .join-code-input {background:var(--rf-join-inset);border:1px solid transparent;box-shadow:none;padding-block:11px;}
  .join-project-page .join-code-input:focus {border-color:var(--rf-join-focus);box-shadow:none;}
  .join-project-page .join-code-input[aria-invalid=true] {border-color:#e11d48;}
  .join-project-page .join-code-input:-webkit-autofill {-webkit-box-shadow:0 0 0 1000px var(--rf-join-inset) inset!important;-webkit-text-fill-color:var(--rf-join-title);}
  .join-project-page .join-header-actions > :is(button,a),.join-project-page .join-search-actions > button {min-height:40px;}
  .join-project-layout {grid-template-columns:minmax(0,1fr);}
  .join-project-preview {container:join-preview / inline-size;min-width:0;}
  @container join-project (min-width:48rem) {
    .join-project-layout {grid-template-columns:minmax(0,.83fr) minmax(0,1.17fr);}
    .join-project-layout-empty {align-items:stretch;}
    .join-project-layout-empty > .join-project-lookup,.join-project-layout-empty > .join-project-preview {align-self:stretch;display:flex;flex-direction:column;}
    .join-project-layout-empty .join-empty-preview {flex:1;}
  }
  @media(min-width:1024px) {
    .join-project-layout:not(.join-project-layout-empty) .join-project-lookup {position:sticky;top:var(--join-sticky-offset,5.5rem);align-self:start;}
  }
  .join-project-page .join-empty-preview {display:flex;flex-direction:column;min-height:230px;}
  .join-project-page .join-empty-preview .join-empty-body {flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px;}
  /* Flat metadata grid, part of the preview itself (not a nested card). */
  .join-project-page .join-preview-meta {
    display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
    margin:0;gap:0;background:transparent;border:0;border-radius:0;
    border-bottom:1px solid var(--rf-join-divider);
  }
  .join-project-page .join-preview-meta > div {
    background:transparent;padding:14px 20px;min-width:0;
  }
  .join-project-page .join-preview-meta > div:nth-child(even) {border-inline-start:1px solid var(--rf-join-divider);}
  .join-project-page .join-preview-meta > div:nth-child(n+3) {border-top:1px solid var(--rf-join-divider);}
  .join-member-grid {display:grid;grid-template-columns:minmax(0,1fr);gap:10px;align-items:start;}
  @container join-preview (min-width:34rem) {.join-member-grid {grid-template-columns:repeat(2,minmax(0,1fr));}}
  .join-project-page .join-member-grid > .join-member,.join-project-page .join-member {background:var(--rf-join-inset);border-radius:22px;align-self:start;}
  .join-project-page .join-member-avatar > div {width:44px;height:44px;border:0;}
  .join-project-page .join-loading-panel {display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:104px;gap:6px;padding:18px;text-align:center;}
  .join-project-page .join-preview-loading {min-height:190px;}
  .join-project-page .join-unified-section {background:var(--rf-join-surface);border-radius:30px;}
  .join-project-page .join-unified-heading {min-height:64px;background:transparent;}
  .join-project-page :is(.join-request-heading,.join-recent-heading)>button:first-child {gap:9px;min-height:42px;}
  .join-project-page .join-unified-heading .join-project-icon {width:38px;height:38px;}
  .join-project-page .join-request-rabbit {width:38px!important;min-width:38px!important;height:38px!important;padding:0!important;gap:0!important;border:0!important;background:var(--rf-join-inset)!important;}
  /* One compact status strip; no tinted tab backgrounds. */
  .join-project-page .join-request-filter-scroll {
    max-width:100%;padding:3px;background:var(--rf-join-surface);
    border:1px solid var(--rf-join-divider);border-radius:999px;
  }
  .join-project-page .join-request-filters {
    display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;
  }
  .join-project-page .join-request-filters>button {
    position:relative;display:flex;align-items:center;gap:8px;
    padding:9px 14px;min-height:40px;min-width:0;border:0;
    border-radius:0;background:transparent!important;white-space:nowrap;
    box-shadow:none;color:var(--rf-join-muted);
  }
  .join-project-page .join-request-filters>button:not(:first-child)::before {
    content:'';position:absolute;inset-inline-start:0;top:10px;bottom:10px;
    width:1px;background:var(--rf-join-divider);pointer-events:none;
  }
  .join-project-page .join-request-filters>button[aria-pressed=true] {
    color:var(--rf-join-title);font-weight:650;
  }
  .join-project-page .join-request-filters>button[aria-pressed=true]::after {
    content:'';position:absolute;bottom:2px;left:50%;transform:translateX(-50%);
    width:22px;height:2px;border-radius:999px;
    background:var(--rf-join-muted);pointer-events:none;
  }
  .join-project-page .join-request-filters>button .join-filter-count {
    margin-inline-start:auto;min-width:20px;text-align:end;font-variant-numeric:tabular-nums;
    color:var(--rf-join-title);font-weight:600;
  }
  .join-project-page .join-request-row {display:grid;grid-template-columns:minmax(0,1fr);gap:10px;align-items:center;background:var(--rf-join-inset);border:0;border-radius:22px;}
  .join-project-page .join-request-person {display:flex;align-items:flex-start;gap:10px;min-width:0;}
  .join-project-page .join-request-title {display:flex;align-items:center;flex-wrap:wrap;gap:5px 8px;}
  .join-project-page .join-request-actions {display:flex;justify-content:flex-end;flex-wrap:wrap;gap:6px;padding-top:9px;border-top:1px solid var(--rf-join-divider);}
  .join-project-page .join-request-actions>.join-project-control {min-height:40px;padding-inline:14px;}
  .join-project-page .join-request-actions>.join-open-action {background:#eaf6fd;}
  .dark .join-project-page .join-request-actions>.join-open-action {background:#17323f;}
  @container join-project (min-width:48rem) {
    .join-project-page .join-request-row {grid-template-columns:minmax(0,1fr) auto;gap:14px;}
    .join-project-page .join-request-actions {border:0;padding:0;}
  }
  .join-project-page .join-request-state {display:grid;gap:10px;padding:13px;}
  .join-request-state-main {display:flex;align-items:flex-start;gap:10px;}
  .join-request-state-icon {display:grid;place-items:center;flex:0 0 36px;width:36px;height:36px;border-radius:50%;}
  .join-request-state-title {display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;}
  .join-project-page .join-preview-actions {display:flex;flex-wrap:wrap;gap:7px;justify-content:flex-end;padding-top:10px;border-top:1px solid var(--rf-join-divider);}
  .join-project-page .join-preview-actions>.join-project-control {flex:1 1 120px;min-height:36px;padding-inline:10px;}
  .join-project-page .join-smooth-collapse {display:grid;grid-template-rows:0fr;opacity:0;visibility:hidden;pointer-events:none;transition:grid-template-rows .32s cubic-bezier(.22,.61,.36,1),opacity .24s ease,visibility 0s linear .32s;}
  .join-project-page .join-smooth-collapse[data-open=true] {grid-template-rows:1fr;opacity:1;visibility:visible;pointer-events:auto;transition-delay:0s;}
  .join-project-page .join-smooth-collapse>div {min-height:0;overflow:hidden;}
  .join-project-page .join-recent-header-actions {display:flex;align-items:center;gap:6px;margin-inline-start:auto;flex-shrink:0;}
  .join-project-page .join-view-switch {display:flex;gap:3px;padding:3px;background:var(--rf-join-inset);border-radius:999px;}
  .join-project-page .join-view-switch button {display:flex;align-items:center;justify-content:center;gap:5px;min-height:32px;padding:5px 10px;border:0;border-radius:999px;font-size:12px;white-space:nowrap;color:var(--rf-join-muted);}
  .join-project-page .join-view-switch button[aria-pressed=true] {background:var(--rf-join-surface);color:var(--rf-join-title);font-weight:600;}
  .join-project-page .join-recent-grid {display:grid;grid-template-columns:minmax(0,1fr);gap:10px;padding:0 12px 12px;}
  @container join-project (min-width:38rem) {.join-project-page .join-recent-grid[data-view=card] {grid-template-columns:repeat(2,minmax(0,1fr));}}
  @container join-project (min-width:64rem) {.join-project-page .join-recent-grid[data-view=card] {grid-template-columns:repeat(3,minmax(0,1fr));}}
  .join-project-page :is(.join-reference-card,.join-reference-row) {background:var(--rf-join-inset);border:0;box-shadow:none;border-radius:24px;overflow:hidden;min-width:0;}
  .join-project-page .join-reference-card {display:flex;flex-direction:column;}
  .join-reference-head {display:flex;align-items:center;gap:10px;padding:14px;min-width:0;}
  .join-reference-head h3 {display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;}
  .join-reference-meta {display:flex;flex-direction:column;gap:7px;}
  .join-reference-meta>span {display:flex;align-items:center;gap:8px;overflow-wrap:anywhere;}
  .join-project-page .join-reference-card .join-card-description {min-height:40px;}
  .join-reference-footer {display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;padding:10px 14px;border-top:1px solid var(--rf-join-divider);margin-top:auto;}
  .join-project-page .join-reference-footer .join-copy-action {background:var(--rf-join-surface);}
  .join-reference-row {display:grid;grid-template-columns:minmax(0,1fr);gap:9px;padding:12px;}
  .join-reference-row-meta {display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0;}
  .join-reference-row .join-row-actions {display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-inline-start:auto;max-width:100%;}
  .join-project-page .join-reference-row .join-copy-action {background:var(--rf-join-surface);}
  .join-project-page .join-reference-row .join-row-title {display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;}
  .join-project-page .join-reference-card .join-reference-meta {margin-top:auto;padding-top:10px;}
  .join-project-page .join-reference-card .join-card-description {margin-bottom:12px;}
  .join-project-page .join-reference-footer .join-copy-action {flex:0 1 auto;}
  .join-project-page .join-reference-row .join-row-actions .join-copy-action {min-width:0;max-width:100%;}
  .join-project-page .join-reference-row .join-row-actions .join-open-action {flex-shrink:0;}
  .join-project-page .join-header-actions .rf-rabbit-mascot,.join-project-page .join-request-rabbit .rf-rabbit-mascot {color:var(--rf-join-muted)!important;}
  @container join-project (min-width:64rem) {
    .join-reference-row {grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);align-items:center;padding:12px 16px;}
    .join-reference-row-meta {justify-content:flex-end;}
  }
  .join-project-page .join-recent-pager {display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:9px;padding:10px 14px 16px;}
  .join-project-page .join-recent-pager>div {display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin:0;}
  .join-project-page .join-recent-pager .join-project-control {min-width:120px;min-height:40px;justify-content:center;}
  .join-project-page .join-recent-pager .rf-rabbit-mascot {color:var(--rf-join-muted)!important;}
  .join-project-page .join-recent-pager .join-pager-icon {display:inline-flex;width:26px;height:20px;align-items:center;justify-content:center;flex-shrink:0;}
  .join-project-page .join-recent-pager button[aria-busy=true] {opacity:1;cursor:wait;}
  .join-project-page .join-recent-grid[data-view=card]>article:nth-child(n+7),
  .join-project-page .join-recent-grid[data-view=list]>article:nth-child(n+7),
  .join-project-page .join-request-list>article:nth-child(n+6) {animation:rfJoinPagerReveal .24s ease-out both;}
  @keyframes rfJoinPagerReveal {from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
  @media(prefers-reduced-motion:reduce) {
    .join-project-page .join-recent-grid>article,.join-project-page .join-request-list>article {animation:none!important;}
  }
  @media(max-width:767px) {
    .join-project-page {padding-top:10px;}
    .join-project-page .join-project-card,.join-project-page .join-unified-section {border-radius:26px;}
    .join-project-page .join-page-header {padding:13px;}
    .join-project-page .join-header-actions > :is(button,a) {font-size:12px;padding-inline:10px;}
    .join-project-page .join-search-actions > button {font-size:13px;gap:5px;}
    .join-project-page .join-project-preview {scroll-margin-top:5rem;}
    .join-project-page .join-reference-card,.join-project-page .join-reference-row {border-radius:22px;}
    .join-project-page .join-recent-heading,.join-project-page .join-request-heading {padding:12px;}
    .join-project-page .join-recent-heading > button:first-child {flex:1 1 150px;}
    .join-project-page .join-recent-header-actions {margin-inline-start:auto;}
    .join-project-page .join-request-filter-scroll {border-radius:23px;padding:2px 5px;}
    .join-project-page .join-request-filters {grid-template-columns:repeat(2,minmax(0,1fr));}
    .join-project-page .join-request-filters>button {font-size:12px;padding:8px 10px;gap:6px;}
    .join-project-page .join-request-filters>button:nth-child(3)::before {display:none;}
    .join-project-page .join-request-filters>button:nth-child(n+3) {border-top:1px solid var(--rf-join-divider);}
    .join-project-page .join-request-filters>button .rf-join-glyph {width:14px!important;height:14px!important;}
    .join-project-page .join-preview-meta > div {padding:12px 14px;}
    .join-project-page .join-reference-row .join-row-actions {width:100%;justify-content:space-between;margin:0;padding-top:7px;border-top:1px solid var(--rf-join-divider);}
  }

  /* Light-mode recent projects: white cards on a white parent.
     Keep the existing dark palette and responsive grid independent. */
  .join-project-page:not(.dark):not(.dark *) .join-recent-section {
    background:#fff;
    border:0;
    box-shadow:none;
  }
  .join-project-page:not(.dark):not(.dark *) .join-recent-heading {
    background:#fff;
    border-bottom:1px solid #efeff0;
    border-radius:29px 29px 0 0;
  }
  .join-project-page:not(.dark):not(.dark *) .join-recent-grid {
    gap:16px;
    padding:14px 16px 16px;
    align-items:stretch;
  }
  .join-project-page:not(.dark):not(.dark *) .join-recent-grid[data-view="list"] {gap:10px;}
  .join-project-page:not(.dark):not(.dark *) :is(.join-reference-card,.join-reference-row) {
    background:#fff;
    border:0;
    box-shadow:none;
    border-radius:30px;
  }
  .join-project-page:not(.dark):not(.dark *) .join-reference-head {
    min-height:94px;
    padding:17px 20px;
    gap:12px;
    border-bottom:1px solid #f1f1f2;
  }
  .join-project-page:not(.dark):not(.dark *) .join-reference-card .join-reference-head h3 {
    font-size:16px;
    line-height:1.45;
    font-weight:600;
  }
  .join-project-page:not(.dark):not(.dark *) .join-reference-card .join-reference-head > span:first-child {
    width:44px;height:44px;
  }
  .join-project-page:not(.dark):not(.dark *) .join-reference-card > div:not(.join-reference-head) {
    padding:16px 20px 17px;
  }
  .join-project-page:not(.dark):not(.dark *) .join-reference-card .join-card-description {
    margin-top:12px;
    margin-bottom:16px;
    min-height:72px;
    font-size:14px;
    line-height:24px;
    color:#71717a;
  }
  .join-project-page:not(.dark):not(.dark *) .join-reference-card .join-reference-meta {
    margin-top:auto;
    border-color:#f0f0f1;
    padding-top:13px;
    gap:8px;
    font-size:14px;
    line-height:20px;
  }
  .join-project-page:not(.dark):not(.dark *) .join-reference-footer {
    padding:12px 20px;
    min-height:58px;
    border-color:#f0f0f1;
  }
  .join-project-page:not(.dark):not(.dark *) :is(.join-reference-footer,.join-reference-row) .join-copy-action {
    background:#f4f4f5;
    min-height:30px;
    padding:5px 10px;
  }
  .join-project-page:not(.dark):not(.dark *) :is(.join-reference-footer,.join-reference-row) .join-open-action {
    background:#eff9fd;
    color:#036991;
  }
  .join-project-page:not(.dark):not(.dark *) .join-recent-pager {
    flex-direction:column;
    justify-content:center;
    align-items:center;
    gap:9px;
    padding:0 16px 16px;
  }
  .join-project-page:not(.dark):not(.dark *) .join-recent-pager > div {
    margin:0;
    justify-content:center;
  }
  .join-project-page:not(.dark):not(.dark *) .join-recent-pager .join-project-control {
    background:#fff;
    border:1px solid #e5e5e7;
    color:#3f3f46;
    min-height:40px;
  }
  @media(max-width:639px) {
    .join-project-page:not(.dark):not(.dark *) .join-recent-section {
      border-radius:26px;
    }
    .join-project-page:not(.dark):not(.dark *) .join-recent-heading {
      border-radius:25px 25px 0 0;
    }
    .join-project-page:not(.dark):not(.dark *) .join-recent-grid {
      padding:10px;
      gap:10px;
    }
    .join-project-page:not(.dark):not(.dark *) :is(.join-reference-card,.join-reference-row) {
      border-radius:24px;
    }
    .join-project-page:not(.dark):not(.dark *) .join-reference-head {
      min-height:76px;
      padding:13px 14px;
    }
    .join-project-page:not(.dark):not(.dark *) .join-reference-card > div:not(.join-reference-head) {
      padding:12px 14px;
    }
    .join-project-page:not(.dark):not(.dark *) .join-reference-card .join-card-description {
      min-height:0;
      font-size:13px;
      line-height:21px;
      margin-bottom:12px;
    }
    .join-project-page:not(.dark):not(.dark *) .join-reference-footer {
      min-height:52px;
      padding:9px 14px;
    }
  }

  /* One consistent white surface for all light-mode content cards.
     Keep the neutral control tokens independent so inputs and buttons remain readable. */
  .join-project-page:not(.dark):not(.dark *) :is(
    .join-project-card,.join-unified-section,.join-project-panel,.join-project-option,
    .join-member,.join-request-row,.join-request-state,.join-reference-card,.join-reference-row
  ) {
    background:#fff;
  }
  /* White-on-white cards need only a nearly invisible separator, no gray fill. */
  .join-project-page:not(.dark):not(.dark *) :is(
    .join-project-panel,.join-project-option,.join-member,
    .join-request-state
  ) {
    box-shadow:inset 0 0 0 1px #f0f0f1;
    border:0;
  }
  /* Borderless project rows and cards; the canvas alone separates white surfaces. */
  .join-project-page :is(.join-reference-card,.join-reference-row) {
    border:0!important;
    box-shadow:none!important;
  }
  /* Match My join requests: identical rounded section shell and header.
     Use the same surface throughout, without an inset gray background. */
  .join-project-page .join-recent-section {
    background:var(--rf-join-surface);
    border:0;
    box-shadow:none;
    overflow:hidden;
  }
  .join-project-page .join-recent-section .join-recent-heading {
    background:transparent;
    border:0!important;
    box-shadow:none;
    min-height:64px;
  }
  .join-project-page .join-recent-section .join-recent-content {
    margin:0;
    padding:12px 20px 16px;
    background:transparent;
    border:0;
    box-shadow:none;
  }
  .join-project-page .join-recent-section .join-recent-grid {
    padding:0 0 12px;
    gap:16px;
    align-items:stretch;
  }
  .join-project-page .join-recent-section .join-recent-grid[data-view=list] {gap:12px;}
  /* White-on-white nested cards: quiet elevation, never a gray tray or outline.
     Dark mode uses a slightly lighter individual card, not a second gray container. */
  .join-project-page .join-recent-section :is(.join-reference-card,.join-reference-row),
  .join-project-page .join-request-list .join-request-row {
    background:#fff;
    border:0!important;
    box-shadow:0 2px 12px rgba(24,24,27,.065),0 1px 3px rgba(24,24,27,.035)!important;
  }
  .dark .join-project-page .join-recent-section :is(.join-reference-card,.join-reference-row),
  .dark .join-project-page .join-request-list .join-request-row {
    background:#222225;
    box-shadow:none!important;
  }
  .join-project-page .join-request-list {
    display:flex;
    flex-direction:column;
    gap:12px;
    padding:6px 4px 8px;
  }
  .join-project-page .join-request-list .join-request-row {
    padding:12px 16px;
    min-height:68px;
  }
  .join-project-page .join-request-list .join-request-person {
    align-items:center;
    gap:16px;
  }
  .join-project-page .join-request-list .join-request-title h3 {
    font-weight:600;
  }
  @media(max-width:767px) {
    .join-project-page .join-request-list {gap:10px;padding-inline:2px;}
    .join-project-page .join-request-list .join-request-row {padding:12px;}
    .join-project-page .join-request-list .join-request-person {gap:10px;}
  }
  .join-project-page .join-recent-section .join-reference-card .join-reference-head,
  .join-project-page .join-recent-section .join-reference-card .join-reference-footer {
    background:transparent;
  }
  .join-project-page .join-recent-section .join-reference-head {
    min-height:72px;
    padding:16px 20px;
    border-bottom:1px solid var(--rf-join-divider);
  }
  .join-project-page .join-recent-section .join-reference-card .join-reference-head h3 {
    font-size:16px;
    font-weight:700;
    line-height:1.45;
  }
  .join-project-page .join-recent-section .join-reference-card .join-card-description {
    min-height:0;
    margin:12px 0 16px;
    line-height:1.7;
  }
  .join-project-page .join-recent-section .join-reference-card .join-reference-meta {
    margin-top:0;
    padding-top:13px;
    gap:8px;
  }
  .join-project-page .join-recent-section .join-reference-footer {
    min-height:58px;
    padding:12px 20px;
  }
  .join-project-page .join-recent-section .join-recent-pager {
    padding:4px 0 14px;
  }
  @media(max-width:767px) {
    .join-project-page .join-recent-section .join-recent-content {margin:0;padding:6px 10px 10px;}
    .join-project-page .join-recent-section .join-recent-grid {gap:10px;}
    .join-project-page .join-recent-section :is(.join-reference-head,.join-reference-footer) {
      padding:12px 14px;
    }
    .join-project-page .join-recent-section .join-reference-head {min-height:64px;}
  }
  .join-project-page:not(.dark):not(.dark *) .join-request-filter-scroll {
    background:#fff;
    box-shadow:none;
    border-color:#eeeeef;
  }

  /* Shared, generous card radii. Deliberately scoped after both palettes
     so light and dark cards cannot fall back to the previous small corners. */
  .join-project-page {
    --rf-join-parent-radius:40px;
    --rf-join-card-radius:36px;
  }
  .join-project-page :is(.join-project-card,.join-unified-section,.join-recent-section) {
    border-radius:var(--rf-join-parent-radius)!important;
  }
  .join-project-page :is(
    .join-project-panel,.join-project-option,.join-member,.join-request-row,
    .join-request-state,.join-reference-card,.join-reference-row
  ), .join-project-page .join-project-card.join-member {
    border-radius:var(--rf-join-card-radius)!important;
  }
  .join-project-page .join-recent-heading {
    border-radius:var(--rf-join-parent-radius) var(--rf-join-parent-radius) 0 0!important;
  }
  .join-project-page:not(.dark):not(.dark *) .join-preview-meta,
  .join-project-page:not(.dark):not(.dark *) .join-preview-meta > div {
    border-color:#f0f0f1;
  }
  .join-project-page .join-member-grid {gap:14px;}
  @media(max-width:767px) {
    .join-project-page {
      --rf-join-parent-radius:34px;
      --rf-join-card-radius:30px;
    }
    .join-project-page .join-member-grid {gap:12px;}
  }

  /* ProjectsPage action family: matching soft semantic pills, no layout shift. */
  .join-project-page .join-project-control {
    min-height:40px;
    border:0;
    border-radius:9999px!important;
    box-shadow:none;
    gap:7px;
    padding-inline:14px;
    font-weight:600;
    line-height:1.25;
    transition:background-color 150ms ease, color 150ms ease, opacity 150ms ease;
  }
  .join-project-page .join-compact-action {min-height:40px;padding-inline:14px;font-size:13px;}
  .join-project-page .join-neutral-action {background:#f4f4f5;color:#3f3f46;}
  .dark .join-project-page .join-neutral-action {background:#27272a;color:#e4e4e7;}
  .join-project-page .join-danger-action {background:#fff1f2;color:#be123c;}
  .dark .join-project-page .join-danger-action {background:rgba(244,63,94,.10);color:#fda4af;}
  .join-project-page .join-request-actions>.join-danger-action {background:#fff1f2;color:#be123c;}
  .dark .join-project-page .join-request-actions>.join-danger-action {background:rgba(244,63,94,.10);color:#fda4af;}
  .join-project-page .join-request-actions>.join-neutral-action {background:#f4f4f5;}
  .dark .join-project-page .join-request-actions>.join-neutral-action {background:#27272a;}
  .join-project-page .join-request-actions {align-items:center;}
  .join-project-page .join-request-actions .join-project-control {white-space:nowrap;}
  .join-project-page .join-copy-action {border:0;box-shadow:none;min-height:30px;line-height:1.2;}
  .join-project-page .join-copy-action .rf-join-glyph {flex-shrink:0;}
  .join-project-page .join-reference-footer .join-copy-action,.join-project-page .join-reference-row .join-copy-action {background:#f4f4f5;}
  .dark .join-project-page .join-reference-footer .join-copy-action,.dark .join-project-page .join-reference-row .join-copy-action {background:#27272a;}
  .join-project-page .join-project-control[aria-busy=true] {opacity:1!important;cursor:wait!important;}
  @media (hover:hover) {
    .join-project-page .join-neutral-action:hover:not(:disabled) {background:#e9e9ec;}
    .dark .join-project-page .join-neutral-action:hover:not(:disabled) {background:#333338;}
    .join-project-page .join-danger-action:hover:not(:disabled) {background:#ffe4e6;}
    .dark .join-project-page .join-danger-action:hover:not(:disabled) {background:rgba(244,63,94,.16);}
    .join-project-page .join-open-action:hover:not(:disabled) {background:#e0f2fe;}
    .dark .join-project-page .join-open-action:hover:not(:disabled) {background:#203d4b;}
  }
  @media(max-width:639px) {
    .join-project-page .join-request-actions .join-compact-action {min-height:40px;padding-inline:12px;font-size:12px;}
    .join-project-page .join-reference-footer .join-compact-action {min-height:38px;padding-inline:12px;font-size:12px;}
  }
  @media(prefers-reduced-motion:reduce) {.join-project-page .join-smooth-collapse,.join-project-page .rf-running-rabbit-track * {transition:none!important;animation:none!important;}}
`;

const card =
  'join-project-card min-w-0 rounded-[34px] border border-zinc-200 bg-white dark:border-[color:var(--rf-join-border)] dark:bg-[var(--rf-join-surface)]';

const panelSurface = 'border-zinc-100 bg-zinc-50/70 dark:border-[color:var(--rf-join-border)] dark:bg-[var(--rf-join-inset)]';

const muted = 'text-zinc-500 dark:text-[color:var(--rf-join-muted)]';

const iconBox = 'join-project-icon inline-flex shrink-0 items-center justify-center';

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  yellow: 'text-yellow-700 dark:text-yellow-300',
  violet: 'text-violet-600 dark:text-violet-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  orange: 'text-orange-600 dark:text-orange-300',
  red: 'text-red-600 dark:text-red-300',
  rose: 'text-rose-600 dark:text-rose-300',
  neutral: 'text-zinc-500 dark:text-[color:var(--rf-join-muted)]',
};

const buttonBase =
  'join-project-control inline-flex min-h-10 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryButton = cn(buttonBase, 'join-primary-action px-4');
const secondaryButton = cn(buttonBase, 'join-neutral-action px-4');
const dangerButton = cn(buttonBase, 'join-danger-action');
const compactAction = 'join-compact-action whitespace-nowrap text-[13px]';
const openButton = cn(buttonBase, 'join-open-action px-4');

const fieldClass =
  'min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-zinc-50 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/10 dark:border-[color:var(--rf-join-border)] dark:bg-[var(--rf-join-inset)] dark:text-[color:var(--rf-join-title)] dark:placeholder:text-[color:var(--rf-join-muted)] dark:focus:border-[color:var(--rf-join-focus)] dark:focus:bg-[var(--rf-join-inset)] dark:focus:ring-white/10 dark:disabled:bg-[var(--rf-join-inset)] sm:text-sm pl-10 pr-4 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-rose-400 aria-[invalid=true]:focus:ring-rose-400/15';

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
  neutral:'bg-zinc-100 text-zinc-700 dark:bg-[var(--rf-join-inset)] dark:text-[color:var(--rf-join-text)]',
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
  return mode === 'solo' ? 'violet' : ['faculty','faculty_visible'].includes(normalizeVisibility(project.visibility)) ? 'sky' : mode === 'team' ? 'yellow' : 'neutral';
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
  const copyTimer=useRef(null);
  useEffect(()=>()=>{if(copyTimer.current!==null)window.clearTimeout(copyTimer.current);},[]);
  if (!code) return null;
  async function copy() {
    try { await navigator.clipboard.writeText(String(code)); setCopied(true); if(copyTimer.current!==null)window.clearTimeout(copyTimer.current);copyTimer.current=window.setTimeout(()=>setCopied(false),1800);toast.success('Project ID copied'); }
    catch { toast.error('Could not copy Project ID'); }
  }
  return <button type="button" onClick={copy} title={`Copy Project ID: ${code}`} aria-label="Copy Project ID" className="join-copy-action inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1.5 font-mono text-xs font-medium text-zinc-700 dark:bg-[var(--rf-join-inset)] dark:text-[color:var(--rf-join-text)]">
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
    <div className="mb-2 flex items-center justify-between gap-2 text-xs"><span className={muted}>Progress</span><span className="font-semibold tabular-nums text-zinc-900 dark:text-[color:var(--rf-join-title)]">{progress}%</span></div>
    <div role="progressbar" aria-label="Project progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-[var(--rf-join-inset)]"><div className={cn('h-full rounded-full',tone)} style={{width:`${progress}%`}}/></div>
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
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 font-semibold text-zinc-600 dark:border-[color:var(--rf-join-border)] dark:bg-[var(--rf-join-inset)] dark:text-[color:var(--rf-join-text)]',
        sizeClass,
      )}
      title={name || 'Team member'}
    >
      {src && failedSrc !== src ? (
        <img
          src={src}
          alt={name || 'Team member'}
          loading="lazy" decoding="async"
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
      <p className="mt-2 break-words text-sm font-semibold text-zinc-900 dark:text-[color:var(--rf-join-title)]">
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
          <h2 className="text-base font-semibold text-zinc-900 dark:text-[color:var(--rf-join-title)]">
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
    <article className={cn(card, 'join-member flex min-w-0 flex-col p-3.5 sm:p-4')}>
      <div className="flex items-center gap-3">
        <span className="join-member-avatar shrink-0"><Avatar name={member.name} src={member.avatar} size="lg" /></span>
        <div className="min-w-0 flex-1">
          <p className={cn('text-[11px] font-medium', muted)}>{member.isLeader ? 'Project leader' : 'Team member'}</p>
          <h4 className="mt-0.5 break-words text-sm font-semibold sm:text-base text-zinc-950 dark:text-[color:var(--rf-join-title)]">{member.name}</h4>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold', member.isLeader ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300' : 'border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-[color:var(--rf-join-border)] dark:bg-[var(--rf-join-inset)] dark:text-[color:var(--rf-join-text)]')}>{member.isLeader ? <Crown size={12}/> : <MemberIcon size={12}/>} {member.isLeader ? 'Leader' : 'Member'}</span>
            {member.isOwner && <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">Owner</span>}
            {member.isSelf && <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">You</span>}
          </div>
        </div>
      </div>
      {member.responsibility && <p className={cn('mt-3 break-words text-sm', muted)}>{member.responsibility}</p>}
      {showAcademic && <div className="mt-3 border-t border-zinc-100 pt-2 dark:border-[color:var(--rf-join-divider)]">
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(v => !v)} className="flex w-full items-center justify-between gap-2 rounded-full border border-transparent bg-transparent px-1 py-2 text-left text-sm font-semibold text-zinc-800 dark:border-transparent dark:bg-transparent dark:text-[color:var(--rf-join-text)]"><span className="flex items-center gap-2"><GraduationCap size={15} className={ICON.sky}/>Academic details</span><ChevronDown size={16} className={cn('shrink-0 transition-transform', expanded && 'rotate-180')}/></button>
        <JoinCollapse open={expanded}><dl className="mt-2 divide-y divide-zinc-100 dark:divide-[color:var(--rf-join-divider)]">
          {fields.map(([label, value, Glyph, tone]) => {
            const missing = value == null || String(value).trim() === '' || String(value).trim().toLowerCase() === 'not specified';
            return (
              <div key={label} className="flex items-start justify-between gap-3 py-2 text-xs leading-5">
                <dt className={cn('flex min-w-0 items-center gap-2.5', muted)}>
                  <Glyph size={17} className={cn('shrink-0', missing ? 'text-zinc-400 dark:text-[color:var(--rf-join-muted)]' : ICON[tone])} />
                  <span>{label}</span>
                </dt>
                <dd className={cn('min-w-0 break-words text-right', missing ? 'font-normal text-zinc-500 dark:text-[color:var(--rf-join-muted)]' : 'font-semibold text-zinc-900 dark:text-[color:var(--rf-join-title)]')}>
                  {missing ? 'Not specified' : value}
                </dd>
              </div>
            );
          })}
        </dl></JoinCollapse>
      </div>}
      {member.joinedAt && <div className="mt-2 flex items-center gap-2 px-1 py-2 text-xs font-medium text-zinc-500 dark:text-[color:var(--rf-join-muted)]"><CalendarDays size={15} className={ICON.sky}/><span>Member since {displayDate(member.joinedAt)}</span></div>}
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
  const requestStatus = normalizeStatusKey(project.join_request_status);
  const pendingRequest = requestStatus === 'pending';
  const rejectedRequest = requestStatus === 'rejected';
  const joinLocked = project.join_requests_allowed === false;
  const stageLabel =
    STAGE_LABELS[project.stage] ||
    project.stage?.replaceAll('_', ' ') ||
    'Ideation';

  return (
    <div className={cn(card, 'join-preview min-w-0 overflow-hidden')}>
      <div className="border-b border-zinc-100 px-4 py-4 dark:border-[color:var(--rf-join-divider)] sm:px-5">
        <div className="flex min-w-0 items-start gap-3">
          <span data-tone={ownershipTone(project)} className={cn(iconBox,'h-12 w-12')}><FolderKanban size={23}/></span>
          <div className="min-w-0 flex-1">
            <h2 className="break-words text-lg font-semibold tracking-tight text-zinc-950 dark:text-[color:var(--rf-join-title)] sm:text-xl">{project.title}</h2>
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

      <div className="space-y-3 p-3.5 sm:p-4">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-[color:var(--rf-join-title)]">{project.ownership_mode === 'solo' ? 'Project owner' : 'Project team'}</h3>
            <span className={cn('hidden text-xs md:inline', muted)}>
              {memberCount} {memberCount === 1 ? 'member' : 'members'}
            </span>
            <button type="button" aria-expanded={teamExpanded} onClick={() => setTeamExpanded(v => !v)} className={cn(secondaryButton, 'md:hidden min-h-9 gap-1.5 px-3 text-xs')}>
              {memberCount} {memberCount === 1 ? 'member' : 'members'} <ChevronDown size={14} className={cn('transition-transform',teamExpanded && 'rotate-180')}/>
            </button>
          </div>

          <div className={cn(!teamExpanded && 'hidden md:block')}>
          {members.length > 0 ? (
            <div className="join-member-grid mt-3">
              {members.map((member) => <MemberProfileCard key={`${project.id}-${member.id}`} member={member} showAcademic={isAlreadyMember} />)}
            </div>
          ) : <p className={cn('mt-3 rounded-[24px] border border-dashed border-zinc-200 p-4 text-sm dark:border-[color:var(--rf-join-border)]', muted)}>Team member details are not available yet.</p>}
          {leader && !members.some(member => member.id === leader.id) && <div className="mt-3"><MemberProfileCard member={{...leader, isLeader:true}} showAcademic={isAlreadyMember} /></div>}
          </div>
        </div>

        {project.start_date && <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-3 text-sm dark:border-[color:var(--rf-join-divider)]"><span className={cn('flex items-center gap-2',muted)}><CalendarDays size={15} className={ICON.sky}/>Start date</span><span className="font-semibold">{displayDate(project.start_date)}</span></div>}

        {isAlreadyMember ? (
          <div className="join-project-option p-3.5">
            <div className="flex items-start gap-3">
              <CheckCircle2
                size={19}
                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-300"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-zinc-800 dark:text-[color:var(--rf-join-text)]">
                  You are already a member
                </p>
                <p className="mt-1 text-sm leading-5 text-zinc-700 dark:text-[color:var(--rf-join-muted)]">
                  This project is already associated with your account.
                </p>
                <button
                  type="button"
                  onClick={onOpen}
                  className={cn(openButton, 'mt-3 min-h-10 w-full sm:w-auto')}
                >
                  <FolderOpen size={15} />
                  Go to Project
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        ) : pendingRequest || rejectedRequest ? (
          <div className="join-request-state join-project-option border border-zinc-200 bg-white dark:border-[color:var(--rf-join-border)] dark:bg-[var(--rf-join-inset)]">
            <div className="join-request-state-main">
              <span className={cn('join-request-state-icon',pendingRequest ? STATUS_TONES.amber : STATUS_TONES.red)}>
                {pendingRequest ? <PendingIcon size={19}/> : <DeclinedIcon size={19}/>}
              </span>
              <div className="min-w-0 flex-1">
                <div className="join-request-state-title">
                  <p className="text-sm font-semibold leading-5 text-zinc-950 dark:text-[color:var(--rf-join-title)]">{pendingRequest ? 'Request sent' : 'Request declined'}</p>
                  <span className={cn('inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold',pendingRequest ? STATUS_TONES.amber : STATUS_TONES.red)}>{pendingRequest ? 'Pending' : 'Rejected'}</span>
                </div>
                <p className={cn('mt-1 text-xs leading-5 sm:text-sm',muted)}>{pendingRequest ? 'Waiting for the project owner to approve your request.' : 'The owner declined your request. You have not joined the team.'}</p>
              </div>
            </div>
            <div className="join-preview-actions">
              <Link to="/app/invitations" className={cn(secondaryButton,compactAction)}>View invitations <ArrowRight size={14}/></Link>
              {rejectedRequest && !joinLocked && project.ownership_mode !== 'solo' && project.visibility !== 'private' && <button type="button" onClick={onJoin} disabled={joining} aria-busy={joining} className={cn(secondaryButton,compactAction)}>{joining ? <JoinRabbit size={22}/> : <RotateCcw size={14}/>} {joining ? 'Sending…' : 'Request again'}</button>}
            </div>
          </div>
        ) : (
          <div className="space-y-3 border-t border-zinc-100 pt-4 dark:border-[color:var(--rf-join-divider)]">
            {(project.ownership_mode === 'solo' || project.visibility === 'private') && <p className={cn('flex items-center gap-2 text-sm',muted)}><Lock size={15} className={ICON.violet}/>This project is private and cannot be joined.</p>}
            {joinLocked ? <p className={cn('flex items-center gap-2 text-sm',muted)}><Lock size={15}/>This project is not accepting new join requests.</p> : project.ownership_mode !== 'solo' && project.visibility !== 'private' ? <p className={cn('text-xs leading-5',muted)}>The project owner must approve your request before you can join.</p> : null}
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
              aria-busy={joining}
              disabled={joining || joinLocked || isDraftProject(project) || project.ownership_mode === 'solo' || project.visibility === 'private'}
              className={cn(primaryButton, 'min-h-11 w-full')}
            >
              {joining ? (
                <>
                  <JoinRabbit size={24}/>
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
  return <div className="min-w-0 px-4 py-3.5 sm:px-5"><p className={cn('flex items-center gap-2 text-xs',muted)}><Glyph size={15} className={cn('shrink-0',ICON[tone])}/>{label}</p><p className="mt-1.5 break-words text-sm font-semibold text-zinc-950 dark:text-[color:var(--rf-join-title)]">{value || 'Not specified'}</p></div>;
}

function JoinCollapse({open,id,children}) {
  return <div id={id} className="join-smooth-collapse" data-open={open?'true':'false'} aria-hidden={!open}><div ref={node=>{if(node)node.inert=!open;}}>{children}</div></div>;
}
function JoinRabbit({size=24,running=true}) {
  return <span className={cn("join-busy-rabbit",!running&&"join-rabbit-idle")} style={{width:size,height:size*27/42}} aria-hidden="true"><SharedRunningRabbit size={size} running={running} eyeColor="#888888"/></span>;
}
// Page existing results locally; the rabbit gives short feedback without another network call.
function useLocalPager(pageSize, resetKey, enabled) {
  const [limit, setLimit] = useState(pageSize);
  const [busy, setBusy] = useState(false);
  const timer = useRef(null);
  const footer = useRef(null);
  const after = useRef(null);
  const cancel = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    after.current = null;
  };
  const reset = () => { cancel(); setBusy(false); setLimit(pageSize); };
  useEffect(() => {
    reset();
    return cancel;
  }, [pageSize, resetKey]);
  useEffect(() => {
    if (!enabled) { cancel(); setBusy(false); }
  }, [enabled]);
  useLayoutEffect(() => {
    const action = after.current;
    after.current = null;
    const node = footer.current;
    if (!action || !node) return;
    (node.querySelector('[data-pager-more]') || node.querySelector('[data-pager-less]'))?.focus({preventScroll:true});
    if (action === 'less') node.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }, [limit]);
  const more = (total) => {
    if (!enabled || busy || timer.current !== null || limit >= total) return;
    const focused = footer.current?.querySelector('[data-pager-more]') === document.activeElement;
    setBusy(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      if (focused) after.current = 'more';
      setLimit(n => Math.min(n + pageSize, total));
      setBusy(false);
    }, 350);
  };
  const less = () => {
    if (busy || timer.current !== null || limit <= pageSize) return;
    after.current = 'less';
    setLimit(pageSize);
  };
  return {limit,busy,footer,more,less,reset,pageSize};
}

function JoinPager({pager,total,label,showCount=true}) {
  if (total <= pager.pageSize) return null;
  return (
    <div ref={pager.footer} className="join-recent-pager">
      {showCount && <p className={cn('text-xs tabular-nums',muted)} aria-live="polite">
        Showing {Math.min(pager.limit,total)} of {total} {label}
      </p>}
      <div>
        {pager.limit < total && (
          <button type="button" data-pager-more className={secondaryButton} disabled={pager.busy} aria-busy={pager.busy} onClick={() => pager.more(total)}>
            <span className="join-pager-icon">{pager.busy ? <JoinRabbit size={26}/> : <ChevronDown size={15}/>}</span>
            <span>View more</span>
          </button>
        )}
        {pager.limit > pager.pageSize && (
          <button type="button" data-pager-less className={secondaryButton} disabled={pager.busy} onClick={pager.less}>
            <span className="join-pager-icon"><ChevronDown size={15} className="rotate-180"/></span>
            <span>View less</span>
          </button>
        )}
      </div>
    </div>
  );
}

function JoinLoadingPanel({ label = 'Loading…', preview = false }) {
  return <div role="status" aria-live="polite" className={cn('join-loading-panel text-zinc-500 dark:text-[color:var(--rf-join-muted)]',preview && cn(card,'join-preview-loading'))}>
    <JoinRabbit size={38}/>
    <span className="text-sm font-medium">{label}</span>
  </div>;
}

function RecentProjectRow({project, view}) {
  const id = project.id || project.project_id;
  const title = project.title || 'Untitled project';
  const status = getProjectStatus(project);
  const tone = ownershipTone(project);
  const updated = displayDate(project.updated_at || project.created_at);
  const folder = <span className={cn('inline-flex shrink-0 items-center justify-center rounded-full h-11 w-11', STATUS_TONES[tone] || STATUS_TONES.neutral)}><FolderOpen size={21} className={ICON[tone]}/></span>;
  const href = `/app/projects/${encodeURIComponent(id)}`;
  const open = id && <Link to={href} className={cn(openButton,compactAction)}>Open <ArrowUpRight size={15}/></Link>;
  const actions = <><CopyProjectId key={project.code} code={project.code}/>{open}</>;
  const badges = <div className="flex flex-wrap items-center gap-2"><ProjectBadges project={{...project,status}}/>{project.category?.name && <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs dark:bg-zinc-800">{project.category.name}</span>}</div>;
  const identity = <>{folder}<div className="min-w-0 flex-1"><h3 className="join-row-title text-sm font-semibold text-zinc-950 dark:text-white">{title}</h3><p className={cn('mt-0.5 truncate text-xs',muted)}>{project.description || 'No description'}</p></div></>;
  if(view === 'list') return <article className="join-reference-row">
    {id ? <Link to={href} className="flex min-w-0 flex-1 items-center gap-4">{identity}</Link> : <div className="flex min-w-0 flex-1 items-center gap-4">{identity}</div>}
    <div className="join-reference-row-meta">{badges}<span className={cn('inline-flex items-center gap-1.5 text-xs whitespace-nowrap',muted)}><CalendarDays size={13} className={ICON.sky}/>{updated}</span><div className="join-row-actions">{actions}</div></div>
  </article>;
  const head = <>{folder}<div className="min-w-0 flex-1"><h3 className="break-words text-base font-semibold text-zinc-950 dark:text-white">{title}</h3><p className={cn('mt-0.5 truncate font-mono text-[11px]',muted)}>{project.code}</p></div><ArrowUpRight size={17} className="mt-1 shrink-0 text-zinc-400"/></>;
  return <article className="join-reference-card">
    {id ? <Link to={href} className="join-reference-head">{head}</Link> : <div className="join-reference-head">{head}</div>}
    <div className="flex flex-1 flex-col px-3.5 pb-3.5 pt-1 sm:px-4">{badges}
      <p className={cn('join-card-description mt-2 line-clamp-3 break-words text-sm leading-5',muted)}>{project.description || 'No description'}</p>
      <div className={cn('join-reference-meta border-t border-zinc-200 pt-2.5 dark:border-zinc-700/60 text-sm',muted)}>
        <span className="capitalize"><ProjectType size={16}/>{project.project_type}</span>
        <span><Users size={16}/>{project.members_count ?? project.member_count ?? project.members?.length ?? 0} members</span>
        <span><CalendarDays size={16} className={ICON.sky}/>Updated {updated}</span>
      </div>
    </div>
    <footer className="join-reference-footer">{actions}</footer>
  </article>;
}

function EmptyProjectPreview({ error, onFocusInput }) {
  return <section className={cn(card,'join-empty-preview overflow-hidden')} aria-label="Project preview">
    <div className="flex min-w-0 items-center gap-3 px-4 py-4 sm:px-5">
      <span data-tone="violet" className={cn(iconBox,'h-11 w-11')}><FolderKanban size={20}/></span>
      <div className="min-w-0"><h2 className="text-base font-semibold text-zinc-950 dark:text-[color:var(--rf-join-title)]">Project preview</h2><p className={cn('mt-1 text-sm leading-5',muted)}>Review a project before requesting to join.</p></div>
    </div>
    <div className="join-empty-body">
      <span className={cn(iconBox,'h-12 w-12',error ? ICON.red : ICON.neutral)}>{error ? <AlertCircle size={28}/> : <FileCode2 size={28}/>}</span>
      <h3 className="mt-5 text-lg font-semibold tracking-tight text-zinc-950 dark:text-[color:var(--rf-join-title)]">{error ? 'Project could not be loaded' : 'Find a project by ID'}</h3>
      <p className={cn('mt-2 max-w-sm text-sm leading-6',muted)}>{error ? 'Check the Project ID and try the search again.' : 'Enter a Project ID to view its details.'}</p>
      <button type="button" onClick={onFocusInput} className={cn(secondaryButton,'mt-6 min-h-10 px-4 text-xs font-medium')}>
        {error ? <AlertCircle size={14} className={ICON.red}/> : <CircleHelp size={14} className={ICON.neutral}/>}
        {error ? 'Check Project ID' : 'Enter Project ID'}
      </button>
    </div>
  </section>;
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

function MyJoinRequests({ onRetried, joiningProject = false }) {
  const heading = "font-semibold text-zinc-950 dark:text-[color:var(--rf-join-title)] break-words";
  const TONES = {sky:"bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",amber:"bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",emerald:"bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",red:"bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300"};
  const { session, profile } = useAuth();
  const userId = session?.user?.id || profile?.id;
  const client = useQueryClient();
  const { query, sent, remove } = useProjectJoinRequests(userId, [], true);
  const [open, setOpen] = useState(false);
  const historyId=useId();
  const [status, setStatus] = useState('all');
  const requestPager = useLocalPager(5, status, open);
  const requestStatus = row => normalizeStatusKey(row.status) || 'unknown';
  const retryCode = row => row.project?.project_code || row.project?.code || row.project?.join_code;
  const canRetryRequest = row => requestStatus(row) === 'rejected'
    && !row.already_member && row.project?.join_requests_allowed === true
    && !isDraftProject(row.project) && projectOwnership(row.project) !== 'solo'
    && normalizeVisibility(row.project?.visibility) !== 'private' && Boolean(retryCode(row));
  const retry = useMutation({
    mutationFn: async row => {
      if (!canRetryRequest(row)) throw new Error('This project is not accepting new join requests.');
      return api.joinByCode(retryCode(row));
    },
    onSuccess: async (response, row) => {
      const result = response?.data && typeof response.data === 'object' ? response.data : response;
      const next = normalizeStatusKey(result?.status || result?.request?.status);
      if (result?.already_member === true) {
        onRetried?.(row, {already_member:true, join_request_status:null});
        toast.info('You are already a member.');
      } else if (next === 'pending') {
        onRetried?.(row, {already_member:false, join_request_status:'pending', join_request:result.request || null});
        setStatus('pending');
        requestPager.reset();
        toast.success('Request sent. Awaiting approval.');
      } else {
        toast.error('Request was not renewed. Please refresh and try again.');
      }
      await Promise.all([client.invalidateQueries({queryKey:['project-join-requests']}),client.invalidateQueries({queryKey:['projects']}),client.invalidateQueries({queryKey:['notifications']})]);
    },
    onError: error => toast.error(error?.response?.data?.error?.message || error?.response?.data?.message || error.message || 'Could not send request.'),
  });
  const rows = [...sent].filter(row => status === 'all' || requestStatus(row) === status)
    .sort((a,b)=>(Date.parse(b.responded_at || b.created_at)||0)-(Date.parse(a.responded_at || a.created_at)||0));
  const pending = sent.filter(row => requestStatus(row) === 'pending').length;
  const options = [
    { value: 'all', label: 'All', glyph: FolderKanban, tone: 'sky' },
    { value: 'pending', label: 'Pending', glyph: AlertCircle, tone: 'amber' },
    { value: 'approved', label: 'Approved', glyph: CheckCircle2, tone: 'emerald' },
    { value: 'rejected', label: 'Rejected', glyph: DeclinedIcon, tone: 'red' },
  ];
  const dateTime = value => value && Number.isFinite(new Date(value).getTime())
    ? new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—';
  return (
    <section className={cn(card, 'join-unified-section overflow-hidden')}>
      <div className="join-unified-heading join-request-heading flex items-center gap-2 p-3.5 sm:px-5 sm:py-4">
        <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-controls={historyId} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500">
          <span className={cn(iconBox, 'h-11 w-11', TONES.sky)}><Users size={19}/></span>
          <span className="min-w-0 flex-1"><span className={cn(heading, 'block text-base')}>My join requests</span><span className={cn('block text-xs', muted)}>{query.isLoading ? 'Loading requests…' : `${sent.length} ${sent.length === 1 ? 'request' : 'requests'}`}</span></span>
          {pending > 0 && <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">{pending > 99 ? '99+' : pending}</span>}
          <ChevronDown size={16} className={cn(ICON.neutral, 'transition-transform', open && 'rotate-180')}/>
        </button>
        <RabbitRefreshButton onClick={() => query.refetch()} iconOnly refreshing={query.isFetching} eyeColor="#888888" aria-label="Refresh join requests" busyLabel="Refreshing requests…" size={28} className="join-request-rabbit inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-zinc-500 dark:text-zinc-400" />
      </div>
      <JoinCollapse open={open} id={historyId}><div className="space-y-2 border-t border-zinc-100 p-2.5 dark:border-[color:var(--rf-join-divider)] sm:px-4 sm:py-3">
        <div className="join-request-filter-scroll" aria-label="Join request filters">
          <div className="join-request-filters" role="group" aria-label="Filter join requests">
            {options.map(({value,label,glyph: Glyph,tone}) => {
              const count = value === 'all' ? sent.length : sent.filter(r => requestStatus(r) === value).length;
              return <button key={value} type="button" aria-pressed={status === value} onClick={() => {setStatus(value); requestPager.reset();}} className="text-xs font-medium text-zinc-700 sm:text-sm dark:text-[color:var(--rf-join-text)]">
                <Glyph size={16} className={ICON[count ? tone : 'neutral']}/>
                <span>{value === 'all' ? 'Total' : label}</span>
                <span className="join-filter-count shrink-0">{query.isLoading ? '—' : count}</span>
              </button>;
            })}
          </div>
        </div>
        {query.isError ? <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">{query.error?.message || 'Unable to load requests.'}</p> : query.isLoading ? <JoinLoadingPanel label="Loading requests…"/> : rows.length === 0 ? <div className="flex items-center justify-center gap-2 py-2"><FolderKanban size={19} className={ICON.neutral}/><p className={cn('text-sm',muted)}>No requests to show.</p></div> : <div className="join-request-list">
          {rows.slice(0,requestPager.limit).map(row => {
            const currentStatus = requestStatus(row);
            const meta = options.find(o => o.value === currentStatus);
            const Glyph = meta?.glyph || Clock3;
            const tone = meta?.tone || 'neutral';
            const canRetry = canRetryRequest(row);
            const sending = retry.isPending && retry.variables?.id === row.id;
            return <article key={row.id} className="join-request-row min-w-0 rounded-3xl">
              <div className="join-request-person">
                <span className={cn('inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full', STATUS_TONES[tone] || STATUS_TONES.neutral,ICON[tone])}><FolderKanban size={21}/></span>
                <div className="min-w-0 flex-1">
                  <div className="join-request-title">
                    <h3 className={cn(heading,'min-w-0 break-words text-sm leading-5')}>{row.project?.title || 'Project'}</h3>
                    <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize',TONES[tone] || STATUS_TONES.neutral)}><Glyph size={12}/>{meta?.label || currentStatus.replaceAll('_',' ')}</span>
                  </div>
                  <div className={cn('mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs',muted)}>
                    <span className="inline-flex items-center gap-1 font-medium break-all"><Hash size={12}/>{retryCode(row) || '—'}</span>
                    <span className="inline-flex items-center gap-1"><CalendarDays size={12}/>Requested: {dateTime(row.created_at)}</span>
                    {row.responded_at && <span className="inline-flex items-center gap-1"><Glyph size={12}/>Responded: {dateTime(row.responded_at)}</span>}
                  </div>
                </div>
              </div>
              <div className="join-request-actions">
                {row.already_member ? <Link className={cn(openButton,compactAction)} to={`/app/projects/${row.project_id}`}>Open project <ArrowUpRight size={13}/></Link> : canRetry ? <button type="button" aria-busy={sending} disabled={retry.isPending || remove.isPending || joiningProject || query.isError} onClick={() => retry.mutate(row)} className={cn(secondaryButton,compactAction)}>{sending ? <JoinRabbit size={22}/> : <RotateCcw size={14} className={ICON.sky}/>} {sending ? 'Sending…' : 'Request again'}</button> : null}
                <button type="button" disabled={remove.isPending || retry.isPending || query.isError || joiningProject} aria-busy={remove.isPending && remove.variables?.id === row.id} onClick={() => remove.mutate({direction:'sent',id:row.id})} className={cn(dangerButton,compactAction,'justify-center')}>{remove.isPending && remove.variables?.id === row.id ? <JoinRabbit size={22}/> : <TrashAction size={15} className={ICON.rose}/>} {remove.isPending && remove.variables?.id === row.id ? 'Deleting…' : 'Delete'}</button>
              </div>
            </article>;
          })}
        </div>}
        {!query.isError && !query.isLoading && <JoinPager pager={requestPager} total={rows.length} label="requests"/>}
      </div></JoinCollapse>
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

  const recentProjects=useMemo(()=>[...allProjects].sort((a,b)=>(Date.parse(b.updated_at||b.created_at)||0)-(Date.parse(a.updated_at||a.created_at)||0)),[allProjects]);
  const [recentOpen,setRecentOpen]=useState(false);
  const [recentView,setRecentView]=useState('list');
  useEffect(()=>{
    const media=window.matchMedia('(max-width: 767px)');
    const sync=()=>{if(media.matches)setRecentView('list');};
    sync(); media.addEventListener('change',sync);
    return ()=>media.removeEventListener('change',sync);
  },[]);
  const recentPager=useLocalPager(6,recentView,recentOpen);
  const recentId=useId();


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
    if (normalizeStatusKey(preview.join_request_status) === 'pending' || preview.join_requests_allowed === false) return;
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
      const status = normalizeStatusKey(result?.status || result?.request?.status);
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
      <section className={cn(card, 'join-page-header px-4 py-3 sm:px-5')}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className={cn(iconBox, 'h-11 w-11')}>
              <UserPlus aria-hidden="true" size={19} className={ICON.sky} />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-[color:var(--rf-join-title)] lg:text-2xl">
                Join a Project
              </h1>
              <p className={cn('mt-0.5 text-sm leading-5', muted)}>
                Find a project by ID and request the owner’s approval.
              </p>
            </div>
          </div>

          <div className="join-header-actions grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
            <RabbitRefreshButton onClick={refresh} refreshing={refreshing} eyeColor="#888888" disabled={looking || loading} aria-label="Refresh projects" busyLabel="Refreshing projects…" size={28} className={cn(secondaryButton, 'w-full whitespace-nowrap px-3 text-xs sm:w-auto sm:text-sm')} />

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
          <div className={cn('join-card-heading border-b px-4 py-3.5 sm:px-5', panelSurface)}>
            <SectionHeading
              icon={KeyRound}
              title="Find your project"
              description="Use the Project ID shared by your project leader."
              tone="violet"
            />
          </div>

          <div className="space-y-3 p-3.5 sm:p-4">
            <form onSubmit={lookup} className="space-y-3">
              <div>
                <label
                  htmlFor="project-code"
                  className="mb-2 block text-sm font-medium text-zinc-800 dark:text-[color:var(--rf-join-text)]"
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

                {lookupError && <p id="join-project-error" role="alert" className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-rose-600 dark:text-rose-300"><AlertCircle size={14} className="mt-0.5 shrink-0"/>{lookupError}</p>}
              </div>

              <div className="join-search-actions grid grid-cols-2 gap-2 sm:gap-3">
                <button
                  type="submit"
                  disabled={refreshing || looking || loading || !code.trim()}
                  aria-busy={looking}
                  data-searching={looking ? 'true' : 'false'}
                  className={cn(primaryButton, 'join-search-button min-h-11 w-full')}
                >
                  {looking ? (
                    <>
                      <JoinRabbit size={24}/>
                      <span role="status" className="min-w-0">Searching<span className="hidden sm:inline"> project</span>…</span>
                    </>
                  ) : (
                    <>
                      <Search size={16} />
                      Find project
                      <ArrowRight size={15} className="hidden sm:inline-flex" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={refreshing || looking || loading || (!code && !preview && !lookupError)}
                  onClick={reset}
                  className={cn(secondaryButton, 'min-h-11 w-full px-3.5 sm:px-5')}
                >
                  <RotateCcw size={15} />
                  Reset
                </button>
              </div>
            </form>

            <div className={cn('join-project-panel hidden p-3 md:block', panelSurface)}>
              <div className="flex items-start gap-3">
                <span className={cn(iconBox, 'h-9 w-9', ICON.sky)}>
                  <Info size={16} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-zinc-800 dark:text-[color:var(--rf-join-text)]">
                    Where can I find the Project ID?
                  </p>
                  <p className={cn('mt-1 text-sm leading-5', muted)}>
                    Ask your project leader for the ID. You can review the team before sending a join request.
                  </p>
                </div>
              </div>
            </div>



          </div>
        </section>

        {/* Preview */}
        <section className={cn("join-project-preview min-w-0", !preview && !looking && "hidden md:block")} aria-label="Project search result" aria-busy={looking}>
          {looking ? (
            <JoinLoadingPanel label="Finding project…" preview />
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
            <EmptyProjectPreview error={lookupError} onFocusInput={()=>document.getElementById('project-code')?.focus()}/>
          )}
        </section>
      </div>

      {/* Recent projects */}
      <MyJoinRequests joiningProject={loading || looking || refreshing} onRetried={(row, patch) => {
        setPreview(current => {
          if (!current) return current;
          const rowId = row.project_id || row.project?.id;
          const rowCode = row.project?.project_code || row.project?.code || row.project?.join_code;
          const matches = (rowId != null && String(current.id || current.project_id) === String(rowId))
            || (rowCode && String(current.code || '').toLowerCase() === String(rowCode).toLowerCase());
          return matches ? {...current, ...patch} : current;
        });
      }} />
      <section className={cn(card,'join-unified-section join-recent-section min-w-0 overflow-hidden')}>
        <div className="join-unified-heading join-recent-heading flex flex-wrap items-center gap-2 p-3.5 sm:px-5 sm:py-4">
          <button type="button" onClick={()=>setRecentOpen(v=>!v)} aria-expanded={recentOpen} aria-controls={recentId} className="flex min-w-0 flex-1 items-center gap-3 text-left rounded-xl">
            <span className={cn(iconBox,'h-11 w-11',STATUS_TONES.emerald)}><FolderKanban size={19}/></span>
            <span className="min-w-0 flex-1"><span className="block text-base font-semibold text-zinc-950 dark:text-[color:var(--rf-join-title)]">Your recent projects</span><span className={cn('block text-xs',muted)} aria-live="polite">{projectsQuery.isLoading?'Loading projects…':recentOpen?`Showing ${Math.min(recentPager.limit,recentProjects.length)} of ${recentProjects.length} projects`:recentProjects.length+' '+(recentProjects.length===1?'project':'projects')}</span></span>
          </button>
          <div className="join-recent-header-actions flex items-center gap-2">
            <div role="group" aria-label="Project view" className="join-view-switch join-recent-switch">
              {['list','card'].map(view=><button key={view} type="button" aria-pressed={recentView===view} onClick={()=>{setRecentOpen(true);if(view===recentView)return;recentPager.reset();setRecentView(view);}}><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{view==='list'?<path d="M3 4h4v4H3zm6 0h12v4H9zM3 10h4v4H3zm6 0h12v4H9zM3 16h4v4H3zm6 0h12v4H9z"/>:<path d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z"/>}</svg>{view==='list'?'List':'Cards'}</button>)}
            </div>
            <button type="button" aria-label={recentOpen ? "Collapse recent projects" : "Expand recent projects"} aria-expanded={recentOpen} aria-controls={recentId} onClick={()=>setRecentOpen(v=>!v)} className="inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-full"><ChevronDown size={16} className={cn(ICON.neutral,"transition-transform duration-300",recentOpen&&"rotate-180")}/></button>

          </div>
        </div>
        <JoinCollapse open={recentOpen} id={recentId}><div className="min-w-0">
        {projectsQuery.isLoading || (projectsQuery.isFetching && !recentProjects.length) ? (
          <JoinLoadingPanel label="Loading projects…"/>
        ) : projectsQuery.isError && !recentProjects.length ? (
          <div role="alert" className="flex flex-col items-center gap-3 px-5 py-8 text-center"><span className={cn(iconBox,'h-12 w-12',ICON.red)}><AlertCircle size={22}/></span><p className={muted}>Could not load recent projects.</p><button type="button" onClick={()=>projectsQuery.refetch()} disabled={projectsQuery.isFetching} className={secondaryButton}><JoinRabbit size={24} running={projectsQuery.isFetching}/>Retry</button></div>
        ) : recentProjects.length > 0 ? (
          <div className="join-recent-content"><div className="join-recent-grid join-separated-grid" data-view={recentView}>
            {recentProjects.slice(0,recentPager.limit).map((project) => (
              <RecentProjectRow
                key={project.id || project.project_id || project.code}
                project={project}
                view={recentView}
              />
            ))}
          </div>
          <JoinPager pager={recentPager} total={recentProjects.length} label="projects" showCount={false}/>
          </div>
        ) : (
          <div className="flex flex-col items-center px-5 py-10 text-center sm:px-6">
            <div className={cn(iconBox, 'h-12 w-12', ICON.neutral)}>
              <FolderOpen size={22} />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-[color:var(--rf-join-title)]">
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
        </div></JoinCollapse>
      </section>


    </div>
  );
}