import { useState, useMemo, useEffect, useLayoutEffect, useRef, useCallback, useId } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import RunningRabbit from '../../components/ui/RunningRabbit';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import { api } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { useProjectJoinRequests } from '../../lib/projectJoinRequests';
import { useAuth } from '../../features/auth/AuthContext';
import { cn, formatDate } from '../../lib/utils';
import { useWorkspaceItems, useWorkspaceAcademics, transferLeadership, WorkspaceExtraView, LeaderTransfer, TaskDetailDialog, workspaceThemes } from './WorkspaceExtensions';
import ProjectWorkspaceView, {
  ProjectWorkspaceViewContent,
  WorkspaceSelect,
  WorkspacePngIcon,
  usePrivateWorkspaceViews,
  isProjectWorkspaceCatalogView,
  workspaceViewNeedsFiles,
  workspaceViewNeedsActivity,
} from './ProjectWorkspaceView';

/* -------------------------------------------------------
   Solid icons (same system as the Group Submit page)
------------------------------------------------------- */

function solid(path, rule = 'evenodd', file) {
  return function SolidIcon({ size = 16, className }) {
    if(file) return <WorkspacePngIcon file={file} path={path} rule={rule} size={size} className={className}/>;
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cn('shrink-0', className)}>
        <path fillRule={rule} clipRule={rule} d={path} />
      </svg>
    );
  };
}

const ArrowLeft = solid('M21 10.5H9l5-5-2-2L3 12l9 8.5 2-2-5-5h12Z');
const Loader2 = solid('M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z', 'evenodd', 'rf-loader.png');
const RefreshCw = solid('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z', 'evenodd', 'rf-refresh.png');
const FolderKanban = solid('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z', 'evenodd', 'rf-projects.png');
const LayoutDashboard = solid('M3 3h8v10H3zm10 0h8v6h-8zM3 15h8v6H3zm10-4h8v10h-8z');
const CheckSquare = solid('M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Zm12 5-6.5 6.5L7 10l-1.5 1.5 5 5L18.5 8.5Z');
const Users = solid('M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z', 'evenodd', 'rf-users.png');
const Code2 = solid('M7.4 5 1 12l6.4 7 2-2L5 12l4.4-5zm9.2 0-2 2 4.4 5-4.4 5 2 2 6.4-7zM12 4h2.5L12 20H9.5z', 'evenodd', 'rf-code.png');
const FileText = solid('M5 2h9l5 5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v4h4ZM6 11v2h10v-2Zm0 4v2h8v-2Z', 'evenodd', 'rf-file.png');
const Link2 = solid('M8.5 6h3v2.5h-3a3.5 3.5 0 0 0 0 7h3V18h-3a6 6 0 0 1 0-12Zm7 0a6 6 0 0 1 0 12h-3v-2.5h3a3.5 3.5 0 0 0 0-7h-3V6zM7 11h10v2H7z', 'evenodd', 'rf-link.png');
const Activity = solid('M1 11h5l3-7 4.5 12 2.5-5H23v2.5h-5.5L13 22 8.8 10l-1.4 3.5H1z');
const Plus = solid('M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z', 'evenodd', 'rf-add.png');
const Copy = solid('M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z', 'evenodd', 'rf-copy.png');
const Upload = solid('M12 2l6 6-2 2-2.5-2.5V16h-3V7.5L8 10 6 8zM2 15h3v4h14v-4h3v7H2z', 'evenodd', 'rf-upload.png');
const Download = solid('M10.5 2h3v9l2.5-2.5 2 2-6 6-6-6 2-2 2.5 2.5zM2 15h3v4h14v-4h3v7H2z');
const Trash2 = solid('M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z', 'evenodd', 'rf-trash.png');
const Search = solid('M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z', 'evenodd', 'rf-search.png');
const CalendarDays = solid('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z', 'evenodd', 'rf-calendar.png');
const Flag = solid('M3 2h2v2h16l-3 5 3 5H5v8H3Z');
const AlertTriangle = solid('M10.27 3.75a2 2 0 0 1 3.46 0l8 14a2 2 0 0 1-1.73 3H4a2 2 0 0 1-1.73-3l8-14ZM12 8.25a1.1 1.1 0 0 0-1.1 1.1v3.9a1.1 1.1 0 0 0 2.2 0v-3.9a1.1 1.1 0 0 0-1.1-1.1Zm0 7.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z', 'evenodd', 'rf-warning.png');
const CheckCircle2 = solid('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z', 'evenodd', 'rf-check-circle.png');
const Clock = solid('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z', 'evenodd', 'rf-clock.png');
const TrendingUp = solid('M13 4h9v9h-3V9l-6.5 6.5-4-4L3 17l-2-2 7.5-7.5 4 4L17 7h-4z');
const Target = solid('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z', 'evenodd', 'rf-objective.png');
const ExternalLink = solid('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z', 'nonzero', 'rf-arrow-up-right.png');
const AlertCircle = solid('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z', 'evenodd', 'rf-info.png');
const UserCircle = solid('M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z', 'nonzero', 'rf-user.png');
const BookOpen = solid('M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z', 'nonzero', 'rf-book-open.png');
const Github = solid('M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.07c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.56 0-1.23.44-2.24 1.16-3.03-.12-.28-.5-1.43.11-2.99 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.63 0c2.15-1.46 3.1-1.15 3.1-1.15.61 1.56.23 2.71.11 2.99.72.79 1.16 1.8 1.16 3.03 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.03.76 2.08v3.07c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z');
const PencilLine = solid('M16.8 2 22 7.2l-2.7 2.7-5.2-5.2zM12.8 6l5.2 5.2-9.8 9.9L2 22l.9-6.2z', 'evenodd', 'rf-edit.png');
const Rocket = solid('M21.5 2c.2 5-1.1 8.4-5.9 12.4l-.5 4.2-4.5 3.4-.5-5.2-2.9-2.9-5.2-.5 3.4-4.5 4.2-.5C13.7 3.6 17 2.3 21.5 2Zm-5 4a2 2 0 1 0 0 4 2 2 0 1 0 0-4ZM7 16c0 3-2 5-5 5 0-3 2-5 5-5Z');
const Layers = solid('M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z', 'evenodd', 'rf-layers.png');
const UserPlus = solid('M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM2 19c0-3.3 3-6 7-6 2 0 4 .7 5 2v5H2Zm15-9h2v3h3v2h-3v3h-2v-3h-3v-2h3Z', 'evenodd', 'rf-user-plus.png');
const X = solid('M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z', 'evenodd', 'rf-close.png');
const FileIcon = solid('M5 2h9l6 6v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v5h5Z');
const ImageIcon = solid('M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3.5 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM4.5 18h15l-4.3-6-3.7 4.2-2.5-3Z');
const FileArchive = solid('M5 2h9l6 6v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v5h5ZM8 4v2h2V4Zm2 2v2h2V6ZM8 8v2h2V8Zm2 2v2h2v-2Zm-2 2-1 4a2 2 0 0 0 4 0l-1-4Z');
const FileVideo = solid('M5 2h9l6 6v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v5h5ZM8 11v8l7-4Z');
const FileSpreadsheet = solid('M5 2h9l6 6v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v5h5ZM6 11v8h11v-8Zm2 2h2.5v1.3H8Zm4.5 0H15v1.3h-2.5ZM8 15.7h2.5V17H8Zm4.5 0H15V17h-2.5Z');
const ListChecks = solid('M3 5l2 2 3-4 1.5 1.5L5 10 1.5 6.5Zm8 1h11v2H11ZM3 15l2 2 3-4 1.5 1.5L5 20l-3.5-3.5Zm8 1h11v2H11Z');
const GraduationCap = solid('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z', 'evenodd', 'rf-graduation-cap.png');
const ShieldCheck = solid('M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z', 'evenodd', 'rf-shield-check.png');
const BadgeCheck = solid('M12 1.9l2.45 1.8 3.03-.02.93 2.89 2.46 1.78L19.92 11.25l.95 2.9-2.46 1.78-.93 2.89-3.03-.02L12 20.6l-2.45-1.8-3.03.02-.93-2.89-2.46-1.78.95-2.9-.95-2.9 2.46-1.78.93-2.89 3.03.02L12 1.9Zm4.03 7.38a1 1 0 0 0-1.42-1.4l-3.86 3.9-1.46-1.46a1 1 0 0 0-1.42 1.42l2.17 2.17a1 1 0 0 0 1.42 0l4.57-4.63Z');
const Hourglass = solid('M6 2.5h12a1.1 1.1 0 0 1 0 2.2h-.5v1.55a4 4 0 0 1-1.6 3.2L12.9 12l3 2.55a4 4 0 0 1 1.6 3.2v1.55h.5a1.1 1.1 0 0 1 0 2.2H6a1.1 1.1 0 0 1 0-2.2h.5v-1.55a4 4 0 0 1 1.6-3.2l3-2.55-3-2.55a4 4 0 0 1-1.6-3.2V4.7H6a1.1 1.1 0 0 1 0-2.2Z');
const Crown = solid('M3.2 6.6a1.1 1.1 0 0 1 1.54-.23l3.64 2.73L11.1 4.1a1.1 1.1 0 0 1 1.9 0l2.72 5 3.64-2.73a1.1 1.1 0 0 1 1.72 1.1l-1.9 9.5a1.5 1.5 0 0 1-1.47 1.2H6.3a1.5 1.5 0 0 1-1.47-1.2l-1.9-9.5a1.1 1.1 0 0 1 .27-.87ZM6 19.75a1 1 0 1 0 0 2h12a1 1 0 1 0 0-2H6Z', 'nonzero', 'rf-team-leader.png');
const Hash = solid('M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z', 'evenodd', 'rf-hash.png');
const Check = solid('M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z', 'evenodd', 'rf-check.png');
const ChevronDown = solid('M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z', 'evenodd', 'rf-chevron-down.png');
const SendHorizonal = solid('M3.3 3.6a1 1 0 0 1 1.09-.12l16.5 7.6a1 1 0 0 1 0 1.82l-16.5 7.6a1 1 0 0 1-1.37-1.22L5.2 13l8.3-1-8.3-1L3.02 4.72a1 1 0 0 1 .28-1.12Z', 'evenodd', 'rf-send.png');
const MessageSquare = solid('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v8.5A2.75 2.75 0 0 1 19 17.5h-7.2l-4.75 3.6a.8.8 0 0 1-1.3-.63V17.5H5a2.75 2.75 0 0 1-2.75-2.75v-8.5A2.75 2.75 0 0 1 5 3.5Zm2.75 4.75a.95.95 0 0 0 0 1.9h8.5a.95.95 0 0 0 0-1.9h-8.5Zm0 3.75a.95.95 0 0 0 0 1.9h5a.95.95 0 0 0 0-1.9h-5Z');
const SessionCalendar = solid('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm2.5 3.75a.95.95 0 0 1 .95-.95h7.6a.95.95 0 1 1 0 1.9H8.2a.95.95 0 0 1-.95-.95Z', 'evenodd', 'rf-calendar.png');
const AcademicYearLayers = solid('M12 2.5 2.5 7l9.5 4.5L21.5 7 12 2.5Zm-8.5 7.4L12 14l8.5-4.1 1 2L12 16.5 2.5 11.9l1-2Zm0 4.5L12 18.5l8.5-4.1 1 2L12 21 2.5 16.4l1-2Z', 'nonzero', 'rf-layers.png');
const LockClosed = solid('M12 2.25a4.75 4.75 0 0 1 4.75 4.75v2.5h.5A2.25 2.25 0 0 1 19.5 11.75v7.5a2.25 2.25 0 0 1-2.25 2.25H6.75a2.25 2.25 0 0 1-2.25-2.25v-7.5A2.25 2.25 0 0 1 6.75 9.5h.5V7A4.75 4.75 0 0 1 12 2.25Zm-2.55 7.25h5.1V7a2.55 2.55 0 1 0-5.1 0v2.5ZM12 13a1.75 1.75 0 0 0-.9 3.25v1.35a.9.9 0 0 0 1.8 0v-1.35A1.75 1.75 0 0 0 12 13Z', 'evenodd', 'rf-lock.png');

// Project Settings: use the same public/researchFlowIcons PNG pack as the rest of ResearchFlow.
const SettingsGear = solid('M10 2h4l.6 2.7 1.7 1 2.6-.8 2 3.5-2 2v2.1l2 2-2 3.5-2.6-.8-1.7 1L14 22h-4l-.6-3-1.7-1-2.6.8-2-3.5 2-2v-2.1l-2-2 2-3.5 2.6.8 1.7-1L10 2Zm2 6.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z', 'evenodd', 'rf-settings.png');
const SettingsSliders = solid('M3 5h18v2H3zM3 11h18v2H3zM3 17h18v2H3zM7 3h4v6H7zM14 9h4v6h-4zM6 15h4v6H6z', 'nonzero', 'rf-sliders.png');
const SettingsInvite = solid('M3 5h18v14H3zM4 7l8 6 8-6-8 4Z', 'evenodd', 'rf-invitation.png');
const SettingsJoin = solid('M12 2h9v20h-9v-3h6V5h-6zM2 10.5h10L8 6.5l2-2 7 7-7 7-2-2 4-4H2Z', 'evenodd', 'rf-project-join.png');
const SettingsTasks = solid('M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Zm12 5-6.5 6.5L7 10l-1.5 1.5 5 5L18.5 8.5Z', 'evenodd', 'rf-tasks.png');
const SettingsWorkspace = solid('M3 3h8v10H3zm10 0h8v6h-8zM3 15h8v6H3zm10-4h8v10h-8z', 'evenodd', 'rf-workspaces.png');
const SettingsReset = solid('M12 3a9 9 0 1 1-8.3 12.5l2.5-1.1A6.2 6.2 0 1 0 8 7.3L11 10H2V1l3.3 3.3A9 9 0 0 1 12 3Z', 'evenodd', 'rf-reset.png');

/* -------------------------------------------------------
   Layout styles (container queries, same system as before)
------------------------------------------------------- */

const WorkspacePanelClose = solid('M4.8 3.6h14.4a2.4 2.4 0 0 1 2.4 2.4v12a2.4 2.4 0 0 1-2.4 2.4H4.8A2.4 2.4 0 0 1 2.4 18V6a2.4 2.4 0 0 1 2.4-2.4Zm4 2v12.8h10.1a.7.7 0 0 0 .7-.7V6.3a.7.7 0 0 0-.7-.7H8.8ZM12 12l3.5-3.5v2.4h3.2v2.2h-3.2v2.4L12 12Z','evenodd','rf-sidebar-collapse.png');
const WorkspacePanelOpen = solid('M4.8 3.6h14.4a2.4 2.4 0 0 1 2.4 2.4v12a2.4 2.4 0 0 1-2.4 2.4H4.8A2.4 2.4 0 0 1 2.4 18V6a2.4 2.4 0 0 1 2.4-2.4Zm4 2v12.8h10.1a.7.7 0 0 0 .7-.7V6.3a.7.7 0 0 0-.7-.7H8.8Zm9.9 6.4-3.5-3.5v2.4H12v2.2h3.2v2.4l3.5-3.5Z','evenodd','rf-sidebar-expand.png');
const WORKSPACE_SIDEBAR_KEY = 'rf:workspace-sidebar:v1';

const workspaceStyles = `

  /* Compact request cards: status and actions never compete for the same row. */
  .rf-team-request-row { display:grid; grid-template-columns:minmax(0,1fr); align-items:start; gap:10px; padding:12px; }
  .rf-team-request-person { display:flex; align-items:flex-start; gap:10px; min-width:0; }
  .rf-team-request-name { display:flex; flex-wrap:wrap; align-items:center; gap:4px 8px; min-width:0; }
  .rf-team-request-name > p { margin:0; min-width:0; }
  .rf-team-request-status { display:inline-flex; flex:0 0 auto; align-items:center; }
  .rf-team-request-status > span { padding:2px 8px; font-size:11px; line-height:20px; white-space:nowrap; box-shadow:none; }
  .rf-team-request-actions { grid-column:1/-1; display:flex; gap:6px; align-items:stretch; padding-top:10px; border-top:1px solid #e4e4e7; }
  .dark .rf-team-request-actions { border-color:#3f3f46; }
  .rf-team-request-actions:empty { display:none; }
  .rf-team-request-buttons { display:contents; }
  .rf-team-request-delete { display:contents; }
  .rf-team-request-actions button { flex:1 1 0; min-width:0; min-height:40px !important; padding:6px 4px !important; font-size:11px !important; line-height:1.2; justify-content:center; white-space:normal; overflow-wrap:anywhere; gap:4px; }
  @container workspace-content (min-width:44rem) {
    .rf-team-request-row { grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:12px; padding:14px; }
    .rf-team-request-person { align-items:center; }
    .rf-team-request-actions { grid-column:auto; padding:0; border:0; }
    .rf-team-request-actions button { flex:0 0 auto; padding:6px 12px !important; font-size:12px !important; }
  }

  :where(main, [role="main"]):has(.project-workspace),
  :where(main, [role="main"]) :where(div, section, article):has(.project-workspace),
  :where(div, section, article):has(> .project-workspace) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.project-workspace),
  :where(div, section, article):has(> .project-workspace) {
    padding-block-start: 0 !important;
  }

  .project-workspace {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    container: workspace / inline-size;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-x: clip;
    overflow-wrap: break-word;
    word-break: normal;
  }
  .project-workspace * { min-inline-size: 0; }
  .project-workspace { overflow-anchor: none; }
  /* Smooth, interruptible sidebar transition. Both desktop layout states keep
     the same two grid tracks so Chromium, Firefox and Safari can interpolate. */
  .project-workspace {
    --rf-sidebar-width:16rem;
    --rf-sidebar-duration:320ms;
    --rf-sidebar-ease:cubic-bezier(.22,.82,.24,1);
  }
  .workspace-quick-nav-shell { display:grid; grid-template-rows:1fr; min-width:0; width:100%; padding-bottom:12px; }
  .workspace-quick-nav-inner { display:flex; align-items:center; min-width:0; min-height:0; gap:8px; overflow:hidden; }
  .workspace-quick-nav { display:flex; flex:1 1 0%; min-width:0; }
  .project-workspace .workspace-content > .workspace-quick-nav-shell + * { margin-top:0 !important; }
  .workspace-sidebar-toggle { display:none !important; }
  .workspace-sidebar-toggle .rf-sidebar-toggle-icon {
    display:inline-flex; align-items:center; justify-content:center;
    transition:transform 180ms var(--rf-sidebar-ease),opacity 180ms ease;
  }
  .workspace-sidebar-toggle:active .rf-sidebar-toggle-icon { transform:scale(.92); }
  @media (hover:hover) {
    .workspace-sidebar-toggle:hover .rf-sidebar-toggle-icon { transform:translateX(1px); }
    .workspace-sidebar-toggle[aria-expanded="true"]:hover .rf-sidebar-toggle-icon { transform:translateX(-1px); }
  }
  @media(min-width:640px) { .workspace-quick-nav-shell { padding-bottom:20px; } }
  @container workspace (min-width: 60rem) {
    .project-workspace .workspace-quick-nav-shell {
      grid-template-rows:1fr; opacity:1; visibility:visible;
      transition:grid-template-rows var(--rf-sidebar-duration) var(--rf-sidebar-ease),
        padding-bottom var(--rf-sidebar-duration) var(--rf-sidebar-ease),
        opacity 180ms ease, visibility 0s;
    }
    .project-workspace .workspace-layout:not([data-sidebar-collapsed="true"]) .workspace-quick-nav-shell {
      grid-template-rows:0fr; padding-bottom:0; opacity:0;
      pointer-events:none; visibility:hidden;
      transition:grid-template-rows var(--rf-sidebar-duration) var(--rf-sidebar-ease),
        padding-bottom var(--rf-sidebar-duration) var(--rf-sidebar-ease),
        opacity 130ms ease, visibility 0s linear var(--rf-sidebar-duration);
    }
    .project-workspace .workspace-sidebar-toggle { display:inline-flex !important; }
  }
  @media (max-width: 639px) {
    .project-workspace { overflow-x: clip; }
    .workspace-quick-nav { max-width: 100%; overflow-x: auto; scrollbar-width: none; }
    .workspace-quick-nav::-webkit-scrollbar { display: none; }
    .project-workspace .workspace-content > * { max-width: 100%; min-width: 0; }
    .project-workspace .workspace-overview { display: none; }
  }

  .project-workspace button:not([data-square-btn]),
  .project-workspace .ws-pill-control { border-radius: 9999px; }

  .project-workspace :is(button, a, label.ws-pill-control):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

  .project-workspace .workspace-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .project-workspace .workspace-card { border-radius: 34px; }
  }
  /* Compact project identity and actions, independent of surrounding sidebar width. */
  .project-workspace .workspace-hero-head {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    align-items: start;
  }
  .project-workspace .workspace-hero-meta {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .project-workspace .workspace-hero-meta > * {
    min-width: 0;
    max-width: 100%;
    width: 100%;
    min-height: 30px;
    padding: 5px 10px;
    white-space: normal;
    line-height: 1.35;
    border-radius: 9999px;
  }
  .workspace-hero-meta > * > span { overflow-wrap: anywhere; }
  .workspace-hero-title { overflow-wrap: anywhere; }
  .workspace-hero-actions {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    align-items: stretch;
    gap: 8px;
  }
  @container workspace (min-width: 36rem) {
    .project-workspace .workspace-hero-meta { display: flex; flex-wrap: wrap; }
    .project-workspace .workspace-hero-meta > * { width: auto; }
  }
  @container workspace (min-width: 52rem) {
    .project-workspace .workspace-hero-head {
      grid-template-columns: minmax(0, 1fr) auto;
      column-gap: 24px;
    }
    .workspace-hero-identity { grid-column: 1; grid-row: 1; }
    .workspace-hero-actions { grid-column: 2; grid-row: 1; }
    .workspace-hero-details { grid-column: 1 / -1; }
    .workspace-hero-actions > * { min-width: 126px; }
  }
  /* Dashboard-style metric strips: laptop and desktop only. */
  .project-workspace .workspace-desktop-stats { display: none; }
  @media (min-width: 1024px) {
    .project-workspace .workspace-desktop-stats { display: block; }
  }
  .workspace-metric-scroll {
    max-inline-size: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-inline: contain;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .workspace-metric-scroll::-webkit-scrollbar { display: none; }
  .workspace-metric-track {
    display: grid;
    grid-template-columns: repeat(var(--metric-count), minmax(max-content, 1fr));
    align-items: stretch;
    min-inline-size: 100%;
  }
  .workspace-metric-cell + .workspace-metric-cell {
    border-inline-start: 1px solid #f0f0f2;
  }
  .dark .workspace-metric-cell + .workspace-metric-cell {
    border-inline-start-color: rgba(255,255,255,.075);
  }
  @container workspace (min-width: 60rem) {
    .workspace-desktop-legend { display: block; }
  }
  @container workspace (max-width: 59.99rem) {
    .workspace-desktop-legend { display: none; }
  }
  @media (max-width: 639px) {
    .project-workspace .workspace-content > * { min-width: 0; max-width: 100%; }
  }
  @media (max-width: 639px) {
    .project-workspace .workspace-card { border-radius: 24px; }
    .project-workspace .workspace-section-header { padding: 12px; }
    .project-workspace .workspace-section-body { padding: 12px; min-width: 0; }
    .project-workspace .rf-ws-surface { padding: 12px; border-radius: 24px; }
    .project-workspace .workspace-content { width: 100%; min-width: 0; }
    .project-workspace .workspace-sidebar { display: none !important; }
    .project-workspace .workspace-layout { min-width: 0; grid-template-columns: minmax(0, 1fr); }
    .project-workspace .workspace-mobile-nav { display: none !important; }
    .project-workspace .workspace-content { overflow: visible; }
    .project-workspace .workspace-overview { grid-template-columns: minmax(0, 1fr); }
  }
  /* Keep the original workspace navigation footprint; its scroll rail never pushes the + button off-screen. */
  .project-workspace [data-rf-workspace-nav] { min-inline-size: 0; max-inline-size: 100%; padding: 8px !important; }
  .project-workspace [data-rf-workspace-nav] .rf-wv-nav-scroll { min-inline-size: 0; max-inline-size: 100%; }
  @media(max-width: 639px) {
    .project-workspace [data-rf-workspace-nav] { padding: 5px !important; }
  }

  /* Match view-selector and task/file detail motion; native dialogs stay in the top layer. */
  @keyframes rfWorkspacePopupIn { from { opacity: 0; transform: translateY(8px) scale(.985); } to { opacity: 1; transform: none; } }
  @keyframes rfWorkspacePopupOut { to { opacity: 0; transform: translateY(5px) scale(.985); } }
  @keyframes rfWorkspaceBackdropIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes rfWorkspaceBackdropOut { to { opacity: 0; } }
  .project-workspace .rf-ws-dialog[open], .project-workspace .rf-workspace-file-dialog[open] {
    box-sizing: border-box; max-height: min(86dvh, 780px);
    overscroll-behavior: contain; scrollbar-width: thin; overflow-y: auto;
    animation: rfWorkspacePopupIn 220ms cubic-bezier(.2,.8,.2,1) both !important;
  }
  .project-workspace .rf-ws-dialog[open] {
    position: fixed; inset: 0; margin: auto; width: min(460px, calc(100vw - 28px)); max-width: min(460px, calc(100vw - 28px)); border-radius: 24px;
    display: flex; flex-direction: column; overflow: hidden;
  }
  .project-workspace .rf-ws-dialog[data-rf-dialog-size="wide"][open] {
    width: min(960px, calc(100vw - 32px)); max-width: min(960px, calc(100vw - 32px)); max-height: min(88dvh, 820px);
  }
  .project-workspace .rf-workspace-file-dialog[open] { width: min(420px, calc(100vw - 28px)); max-width: min(420px, calc(100vw - 28px)); }
  .project-workspace .rf-ws-dialog[open] .rf-ws-dialog-body { min-height: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; }
  .project-workspace .rf-ws-dialog[data-closing=true][open] { pointer-events: none; animation: rfWorkspacePopupOut 150ms ease both !important; }
  .project-workspace .rf-ws-dialog[data-closing=true][open]::backdrop { animation: rfWorkspaceBackdropOut 150ms ease both; }
  .project-workspace .rf-ws-dialog[open]::backdrop, .project-workspace .rf-workspace-file-dialog[open]::backdrop {
    background: rgba(24,24,27,.44); backdrop-filter: none; animation: rfWorkspaceBackdropIn 180ms ease both;
  }
  .project-workspace .rf-task-dialog-wrap[data-closing=true] .rf-ws-dialog[open],
  .project-workspace .rf-workspace-file-dialog[data-closing=true][open] {
    pointer-events: none; animation: rfWorkspacePopupOut 150ms ease both !important;
  }
  .project-workspace .rf-task-dialog-wrap[data-closing=true] .rf-ws-dialog[open]::backdrop,
  .project-workspace .rf-workspace-file-dialog[data-closing=true][open]::backdrop {
    animation: rfWorkspaceBackdropOut 150ms ease both;
  }
  .project-workspace .rf-ws-dialog [role="alertdialog"] { animation: rfWorkspacePopupIn 150ms ease both; }
  @media(max-width: 639px) {
    .project-workspace .rf-ws-dialog[data-rf-dialog-size][open], .project-workspace .rf-workspace-file-dialog[open] {
      width: calc(100vw - 20px); max-width: calc(100vw - 20px); border-radius: 24px;
      max-height: calc(100dvh - 20px);
    }
    .project-workspace .rf-ws-dialog[open] input, .project-workspace .rf-ws-dialog[open] textarea, .project-workspace .rf-ws-dialog[open] select {
      font-size: 16px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .project-workspace .rf-ws-dialog[open], .project-workspace .rf-workspace-file-dialog[open], .project-workspace .rf-ws-dialog[open]::backdrop, .project-workspace .rf-workspace-file-dialog[open]::backdrop { animation-duration: 0.01ms !important; }
  }

  .project-workspace :is(input, textarea, select):not([type="checkbox"]):not([type="radio"]):focus-visible { outline: none; }
  .project-workspace select:not([multiple]):not([size]) {
    appearance:none; padding-inline-end:2.65rem; background-repeat:no-repeat;
    background-position:right 14px center; background-size:15px 15px;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%233f3f46' d='M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z'/%3E%3C/svg%3E");
  }
  .dark .project-workspace select:not([multiple]):not([size]){
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23e4e4e7' d='M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z'/%3E%3C/svg%3E");
  }
  .project-workspace .rf-ws-search-input:focus { outline: none !important; box-shadow: none !important; }
  .project-workspace .rf-ws-dialog :is(input, textarea, select) { min-width: 0; }
  .project-workspace .rf-ws-dialog input:not([type="checkbox"]):not([type="radio"]), .project-workspace .rf-ws-dialog select { min-height: 40px; }
  .project-workspace .rf-ws-dialog textarea { resize: vertical; }
  .project-workspace .rf-ws-dialog .rf-ws-surface { border-radius: 18px; padding: 14px; box-shadow: none; }
  .project-workspace .rf-ws-dialog .rf-ws-dialog-body { width: 100%; }
  .project-workspace .rf-ws-dialog .rf-ws-dialog-body form { min-width: 0; }
  .project-workspace .rf-ws-dialog .rf-ws-dialog-body form > input { min-width: 0; }
  @media (prefers-reduced-motion: reduce) {
    .project-workspace * { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
  }

  .workspace-layout { grid-template-columns: minmax(0, 1fr); }
  .workspace-sidebar { display: none; }
  .workspace-content { container: workspace-content / inline-size; }
  .workspace-task-composer,
  .workspace-task-filters,
  .workspace-tech,
  .workspace-tech-form,
  .workspace-overview,
  .workspace-resource-grid,
  .workspace-member-grid,
  .workspace-board,
  .workspace-link-form { grid-template-columns: minmax(0, 1fr); }

  .workspace-task-title,
  .workspace-task-search,
  .workspace-composer-action,
  .workspace-link-action { grid-column: 1 / -1; }

  @container workspace-content (min-width: 28rem) {
    .workspace-task-composer,
    .workspace-task-filters,
    .workspace-tech,
    .workspace-resource-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container workspace-content (min-width: 40rem) {
    .workspace-tech-form { grid-template-columns: minmax(0, 1fr) 12rem auto; }
    .workspace-member-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container workspace-content (min-width: 48rem) {
    .workspace-overview { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .workspace-tech,
    .workspace-resource-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .workspace-task-composer { grid-template-columns: minmax(0, 2fr) repeat(2, minmax(0, 1fr)) auto; }
    .workspace-task-composer:not(.has-assignment) { grid-template-columns: minmax(0, 1fr) auto; }
    .workspace-task-filters { grid-template-columns: minmax(0, 1.6fr) repeat(3, minmax(0, 1fr)); }
    .workspace-task-title,
    .workspace-task-search,
    .workspace-composer-action { grid-column: auto; }
  }

  @container workspace-content (min-width: 32rem) {
    .workspace-link-form { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container workspace-content (min-width: 62rem) {
    .workspace-link-action { grid-column: auto; }
    .workspace-link-form { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr) minmax(7rem, 0.75fr) minmax(0, 1fr) auto; }
  }

  @container workspace (min-width: 60rem) {
    .project-workspace .workspace-layout {
      grid-template-columns:var(--rf-sidebar-width) minmax(0,1fr);
      column-gap:20px;
      transition:grid-template-columns var(--rf-sidebar-duration) var(--rf-sidebar-ease),
        column-gap var(--rf-sidebar-duration) var(--rf-sidebar-ease);
    }
    .project-workspace .workspace-layout[data-sidebar-collapsed="true"] {
      grid-template-columns:0rem minmax(0,1fr); column-gap:0;
    }
    .project-workspace .workspace-layout > .workspace-sidebar {
      display:block; min-width:0; overflow:clip; opacity:1; visibility:visible;
      transition:opacity 220ms ease, visibility 0s;
    }
    .project-workspace .workspace-sidebar-inner {
      width:var(--rf-sidebar-width); min-inline-size:var(--rf-sidebar-width);
      transform:translateX(0);
      transition:transform var(--rf-sidebar-duration) var(--rf-sidebar-ease);
    }
    .project-workspace .workspace-layout[data-sidebar-collapsed="true"] > .workspace-sidebar {
      opacity:0; visibility:hidden; pointer-events:none;
      transition:opacity 180ms ease, visibility 0s linear var(--rf-sidebar-duration);
    }
    .project-workspace .workspace-layout[data-sidebar-collapsed="true"] .workspace-sidebar-inner { transform:translateX(-18px); }
    .workspace-mobile-nav { display:none; }
  }
  @media(prefers-reduced-motion:reduce) {
    .project-workspace .workspace-layout,
    .project-workspace .workspace-sidebar,
    .project-workspace .workspace-sidebar-inner,
    .project-workspace .workspace-quick-nav-shell,
    .project-workspace .rf-sidebar-toggle-icon {
      transition:none !important; animation:none !important;
    }
  }

  @container workspace-content (min-width: 34rem) {
    .workspace-board { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container workspace-content (min-width: 65rem) {
    .workspace-board { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }

  .project-workspace .workspace-hero-head{gap:12px;padding:14px;}
  .workspace-hero-identity{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:start;}
  .workspace-hero-controls{display:flex;align-items:center;gap:9px;}
  .project-workspace .workspace-hero-back{display:none;}
  .workspace-hero-icon{width:42px;height:42px;flex-shrink:0;}
  .workspace-hero-copy{min-width:0;}
  .workspace-hero-title{font-size:clamp(1.1rem,3.3cqi,1.75rem);line-height:1.28;letter-spacing:-.025em;overflow-wrap:anywhere;text-wrap:pretty;}
  .workspace-hero-code{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:5px;min-width:0;}
  .workspace-hero-code > span{max-width:100%;overflow-wrap:anywhere;}
  .workspace-hero-code .workspace-code-copy{min-height:32px;min-width:32px;}
  .project-workspace .workspace-hero-meta{display:flex;flex-wrap:wrap;gap:6px;}
  .project-workspace .workspace-hero-meta > *{width:auto;min-height:27px;padding:3px 9px;font-size:12px;line-height:1.4;flex:0 1 auto;}
  .workspace-hero-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;}
  .workspace-hero-actions > *{flex:1 1 128px;width:auto;min-width:0;}
  .workspace-hero-actions > :only-child{flex:0 1 auto;}
  .project-workspace .workspace-hero-refresh{
    min-width:136px;min-height:44px;gap:6px;background:#fff;border-color:#e1e4e8;color:#3d5875;
    --rf-workspace-refresh-eye:#fff;
  }
  .project-workspace .workspace-hero-refresh:hover:not(:disabled){background:#f6f8fa;border-color:#cdd5dd;}
  .project-workspace .workspace-hero-refresh[aria-busy=true]{opacity:1;cursor:wait;background:#fff;border-color:#d7dfe7;color:#3d5875;}
  .dark .project-workspace .workspace-hero-refresh{background:#232326;border-color:#3f3f46;color:#c8d8e9;--rf-workspace-refresh-eye:#232326;}
  .dark .project-workspace .workspace-hero-refresh:hover:not(:disabled){background:#2c2c30;border-color:#52525b;}
  .dark .project-workspace .workspace-hero-refresh[aria-busy=true]{background:#232326;border-color:#455365;color:#c8d8e9;}
  .workspace-refresh-glyph{display:inline-flex;align-items:center;justify-content:center;flex:0 0 26px;width:26px;height:24px;}
  .workspace-refresh-label{min-width:0;white-space:nowrap;font-weight:600;line-height:1.2;}
  .workspace-description{min-width:0;}
  .workspace-disclosure-trigger{min-height:44px;list-style:none;}
  .workspace-disclosure-trigger::-webkit-details-marker{display:none;}
  .workspace-disclosure-trigger::marker{content:"";}
  .workspace-disclosure-chevron{flex-shrink:0;transition:transform .18s ease;}
  .workspace-description[open] .workspace-disclosure-chevron,.workspace-academic[open] .workspace-disclosure-chevron{transform:rotate(180deg);}
  .workspace-description-body{padding:9px 12px 2px;overflow-wrap:anywhere;}
  @media(prefers-reduced-motion:reduce){.workspace-disclosure-chevron{transition:none;}}
  .project-workspace .workspace-section-header{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;}
  .project-workspace .workspace-section-actions{width:100%;min-width:0;}
  .project-workspace .workspace-section-actions > *{max-width:100%;flex:1 1 auto;}
  .project-workspace .workspace-info-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);align-items:start;gap:10px;}
  .project-workspace .workspace-info-row > *{min-width:0;overflow-wrap:anywhere;}
  .project-workspace :is(h1,h2,h3,h4,p,dd){overflow-wrap:anywhere;word-break:normal;}
  .project-workspace :is(input,select,textarea){max-width:100%;}
  .project-workspace button > svg{flex-shrink:0;}
  .project-workspace .workspace-quick-nav{border-radius:9999px;scrollbar-width:none;overscroll-behavior-inline:contain;}
  .project-workspace .workspace-quick-nav button{min-height:42px;}
  .project-workspace .workspace-content{min-width:0;}
  .project-workspace .workspace-academic summary{min-height:44px;}
  @container workspace (min-width:36rem){
    .project-workspace .workspace-hero-head{padding:20px;}
    .workspace-hero-identity{gap:13px;align-items:center;}
    .workspace-hero-icon{width:46px;height:46px;}
  }
  @container workspace (min-width:52rem){
    .project-workspace .workspace-hero-head{padding:24px;gap:16px;}
    .project-workspace .workspace-hero-back{display:inline-flex;}
    .workspace-hero-actions{flex-wrap:nowrap;}
    .workspace-hero-actions > *{flex:0 1 auto;min-width:122px;}
    .project-workspace .workspace-hero-refresh{min-width:140px;}
  }
  @container workspace-content (min-width:34rem){
    .project-workspace .workspace-section-header{grid-template-columns:minmax(0,1fr) auto;align-items:center;}
    .project-workspace .workspace-section-actions{width:auto;}
  }
  @container workspace (max-width:51.99rem){
    .workspace-hero-actions{width:100%;}
    .project-workspace .workspace-hero-actions > *{flex:1 1 100%;width:100%;min-width:0;min-height:46px;}
    .project-workspace .workspace-hero-actions > .workspace-hero-refresh{flex:1 1 100%;width:100%;min-width:0;min-height:48px;}
    .workspace-description,.workspace-disclosure-trigger{width:100%;}
  }
  @container workspace (max-width:35.99rem){
    .project-workspace .workspace-hero-head{padding:12px;}
    .workspace-hero-icon{width:40px;height:40px;}
    .project-workspace .workspace-hero-actions > *{min-height:44px;}
    .project-workspace .workspace-hero-meta > *{font-size:11px;}
    .workspace-hero-title{font-size:clamp(1.075rem,4.35cqi,1.3rem);}
  }
  @container workspace (max-width:20rem){
    .workspace-hero-identity{gap:8px;}
    .workspace-hero-icon{width:36px;height:36px;}
  }

  /* Center every regular, top-layer workspace modal in the visible viewport.
     Explicit physical insets + auto margins avoid browser default dialog
     positioning and remain independent of scroll position. The anchored
     Add a view picker and small dropdowns intentionally are not selected. */
  .project-workspace dialog:is(.rf-ws-dialog,.rf-workspace-file-dialog,.wv-dialog)[open] {
    position:fixed !important;
    inset:var(--rf-modal-top,0px) var(--rf-modal-right,0px) var(--rf-modal-bottom,0px) var(--rf-modal-left,0px) !important;
    margin:auto !important;
    height:fit-content !important;
    min-height:0 !important;
    min-width:0 !important;
    box-sizing:border-box;
    max-inline-size:calc(var(--rf-modal-viewport-width,100vw) - 24px) !important;
    max-block-size:min(var(--rf-modal-height-cap,780px), 88dvh, calc(var(--rf-modal-viewport-height,100dvh) - 24px)) !important;
    overflow:hidden;
    overscroll-behavior:contain;
    color-scheme:light;
  }
  .dark .project-workspace dialog:is(.rf-ws-dialog,.rf-workspace-file-dialog,.wv-dialog)[open] {color-scheme:dark;}
  .project-workspace dialog.rf-ws-dialog[data-rf-dialog-size="wide"][open] {--rf-modal-height-cap:820px;}
  .project-workspace dialog.rf-ws-dialog[data-rf-task-dialog="true"][open] {--rf-modal-height-cap:900px;}
  .project-workspace dialog.wv-dialog[open] {--rf-modal-height-cap:700px;}
  .project-workspace dialog.rf-workspace-file-dialog[open] {
    display:flex;flex-direction:column;
    width:min(420px,calc(100vw - 28px));
    border-radius:28px;
  }
  .project-workspace dialog.rf-workspace-file-dialog[open] > :first-child {
    flex:0 0 auto;min-width:0;
  }
  .project-workspace dialog.rf-workspace-file-dialog[open] > :last-child {
    flex:1 1 auto;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;
    overscroll-behavior:contain;scrollbar-width:thin;
  }
  .project-workspace dialog.rf-workspace-file-dialog[open] h2,
  .project-workspace dialog.rf-workspace-file-dialog[open] p {overflow-wrap:anywhere;}
  .project-workspace dialog:is(.rf-ws-dialog,.wv-dialog)[open] :is(.rf-ws-dialog-body,.wv-dialog-body) {
    flex:1 1 auto;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;
    scrollbar-width:thin;scrollbar-color:#d4d4d8 transparent;
  }
  .dark .project-workspace dialog:is(.rf-ws-dialog,.wv-dialog)[open] :is(.rf-ws-dialog-body,.wv-dialog-body) {scrollbar-color:#52525b transparent;}
  @media(max-width:639px){
    .project-workspace dialog:is(.rf-ws-dialog,.rf-workspace-file-dialog,.wv-dialog)[open] {
      max-inline-size:calc(var(--rf-modal-viewport-width,100vw) - 20px) !important;
      max-block-size:calc(var(--rf-modal-viewport-height,100dvh) - 20px) !important;
      border-radius:24px;
    }
    .project-workspace dialog.rf-workspace-file-dialog[open] {width:min(420px,calc(100vw - 20px));}
    .project-workspace dialog.rf-workspace-file-dialog[open] .workspace-file-actions > button {flex:1 1 auto;min-width:0;min-height:44px;}
  }
`;

/* -------------------------------------------------------
   Design tokens — identical to the Group Submit page
------------------------------------------------------- */

const cardRadius = 'rounded-[28px] sm:rounded-[34px]';
const panelRadius = 'rounded-[26px] sm:rounded-[30px]';
const insetCardRadius = panelRadius;

const card = cn(
  cardRadius,
  'workspace-card min-w-0 border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none',
);

const insetSurface = 'border-zinc-200/90 bg-zinc-50/70 dark:border-zinc-700/60 dark:bg-zinc-800/40';

const fieldBase =
  'w-full min-w-0 border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800 dark:focus:ring-zinc-400/15 sm:text-sm';
const workspaceField = `${fieldBase} min-h-11 rounded-full`;
const fieldLabel = 'mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:text-sm';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500';
const muted = 'text-zinc-500 dark:text-zinc-400';
const soft = muted;
const heading = 'font-bold tracking-tight text-zinc-950 dark:text-white';
const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';
const neutralBadge = 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200';

const ICON = {
  sky: 'text-sky-600 dark:text-sky-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  violet: 'text-violet-600 dark:text-violet-400',
  orange: 'text-orange-600 dark:text-orange-400',
  red: 'text-rose-600 dark:text-rose-400',
  neutral: 'text-zinc-500 dark:text-zinc-400',
};
const EMPTY_ICON = 'text-zinc-400 dark:text-zinc-500';

const buttonBase =
  'text-center leading-snug py-2 inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

const primaryButton = cn(
  buttonBase,
  focus,
  'border border-[#3D5875] bg-[#3D5875] text-white hover:bg-[#324a63] dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#577494]',
);

const neutralButton =
  'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/80';

const secondaryButton = cn(buttonBase, focus, neutralButton, 'sm:px-4');

const dangerButton = cn(
  buttonBase,
  focus,
  'border border-zinc-200 bg-white text-rose-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-rose-300 sm:px-4',
);

const selectedButton =
  'border border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]';

const iconButton = cn(
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-50',
  focus,
  neutralButton,
);

const chip =
  'inline-flex max-w-full items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';

/* Pills with ring (same as the Group Submit page) */
const PILL_TONES = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  red: 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
  yellow: 'bg-yellow-50 text-yellow-800 ring-yellow-200 dark:bg-yellow-500/15 dark:text-yellow-300 dark:ring-yellow-500/30',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  orange: 'bg-orange-50 text-orange-700 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30',
  gray: 'bg-zinc-100 text-zinc-700 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700',
};

function Pill({ tone = 'gray', icon: PillIcon, children, className }) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold leading-5 ring-1 ring-inset',
        PILL_TONES[tone] || PILL_TONES.gray,
        className,
      )}
    >
      {PillIcon && <PillIcon size={13} className="shrink-0" />}
      <span className="min-w-0">{children}</span>
    </span>
  );
}

/* -------------------------------------------------------
   Status helpers
------------------------------------------------------- */

const normalizeKey = (value) => String(value || '').trim().toLowerCase().replace(/[\s-]+/g, '_');

const PROJECT_STATUS = {
  draft: { label: 'Draft', tone: 'gray', icon: Clock },
  awaiting_members: { label: 'Awaiting members', tone: 'amber', icon: Hourglass },
  submitted: { label: 'Submitted', tone: 'sky', icon: CheckCircle2 },
  under_review: { label: 'Under review', tone: 'amber', icon: Hourglass },
  changes_requested: { label: 'Changes requested', tone: 'amber', icon: AlertTriangle },
  approved: { label: 'Approved', tone: 'green', icon: BadgeCheck },
  accepted: { label: 'Accepted', tone: 'green', icon: BadgeCheck },
  active: { label: 'Active', tone: 'green', icon: CheckCircle2 },
  in_progress: { label: 'In progress', tone: 'sky', icon: Clock },
  completed: { label: 'Completed', tone: 'green', icon: BadgeCheck },
  rejected: { label: 'Rejected', tone: 'red', icon: AlertCircle },
};

function getProjectStatus(status, visibility) {
  const key = normalizeKey(status);
  // Legacy API stores finalized projects as 'personal' regardless of ownership.
  if (key === 'personal') return { key, label: ['private','personal','solo','private_only'].includes(normalizeKey(visibility)) ? 'Private' : 'Finalized', tone: 'gray', icon: ['private','personal','solo','private_only'].includes(normalizeKey(visibility)) ? LockClosed : CheckCircle2 };
  if (PROJECT_STATUS[key]) return { key, ...PROJECT_STATUS[key] };
  const label = key ? key.replaceAll('_', ' ').replace(/^\w/, (c) => c.toUpperCase()) : 'Unknown';
  return { key, label, tone: 'gray', icon: Clock };
}

function getProjectFeedback(project) {
  if (!project) return '';
  const candidates = [
    project.faculty_review?.feedback,
    project.faculty_feedback,
    project.review_feedback,
    project.review_comment,
    project.latest_review?.feedback,
    project.latest_review?.comment,
    project.review?.feedback,
    project.review?.comment,
    project.change_request_message,
    project.rejection_reason,
    project.feedback,
  ];
  const message = candidates.find((value) => typeof value === 'string' && value.trim());
  return message?.trim() || '';
}

const PERSONAL_OWNERSHIP = new Set(['solo','personal','private','individual','single','personal_project','solo_project']);
const TEAM_OWNERSHIP = new Set(['team','team_only','team_project','group','group_project','collaborative']);
const PRIVATE_VISIBILITY = new Set(['private','private_only','personal','solo']);
const TEAM_VISIBILITY = new Set(['team','team_only','team_visible']);
const FACULTY_VISIBILITY = new Set(['faculty','faculty_only','faculty_visible']);

function resolveProjectOwnership(project) {
  if (!project) return '';
  const visibility = normalizeKey(project.visibility);
  // Private projects are personal, even when a legacy API returns ownership_mode: team.
  if (PRIVATE_VISIBILITY.has(visibility)) return 'solo';
  const mode = normalizeKey(project.ownership_mode || project.ownership || project.project_ownership);
  if (PERSONAL_OWNERSHIP.has(mode)) return 'solo';
  if (TEAM_OWNERSHIP.has(mode)) return 'team';
  if (TEAM_VISIBILITY.has(visibility) || FACULTY_VISIBILITY.has(visibility)) return 'team';
  // Legacy 'personal' status is shared by finalized projects; use it only as a last resort.
  const status = normalizeKey(project.status || project.project_status);
  if (TEAM_OWNERSHIP.has(status)) return 'team';
  if (PERSONAL_OWNERSHIP.has(status)) return 'solo';
  return '';
}

function getOwnershipInfo(mode) {
  const key = normalizeKey(mode);
  if (TEAM_OWNERSHIP.has(key)) return { label: 'Team Project', tone: 'yellow', icon: Users };
  if (PERSONAL_OWNERSHIP.has(key)) return { label: 'Personal Project', tone: 'violet', icon: UserCircle };
  return { label: 'Unspecified type', tone: 'gray', icon: FolderKanban };
}

function getVisibilityInfo(visibility, mode) {
  const key = normalizeKey(visibility);
  if (PRIVATE_VISIBILITY.has(key) || (!key && mode === 'solo')) return { label: 'Private', tone: 'violet', icon: LockClosed };
  if (FACULTY_VISIBILITY.has(key)) return { label: 'Faculty visible', tone: 'sky', icon: ShieldCheck };
  if (TEAM_VISIBILITY.has(key)) return { label: 'Team only', tone: 'yellow', icon: Users };
  return null;
}

// Visibility, not the draft/finalized status, decides whether faculty review
// applies. Never infer faculty access from ownership or stale faculty metadata.
function getWorkspaceReviewMode(project) {
  const visibility = normalizeKey(project?.visibility);
  if (FACULTY_VISIBILITY.has(visibility)) return 'faculty';
  if (PRIVATE_VISIBILITY.has(visibility)) return 'private';
  if (TEAM_VISIBILITY.has(visibility)) return 'team';
  if (!visibility && PERSONAL_OWNERSHIP.has(normalizeKey(project?.ownership_mode || project?.ownership || project?.project_ownership))) return 'private';
  return 'unknown';
}

function WorkspaceAccessCard({ mode }) {
  const config = mode === 'private'
    ? {title:'Private workspace', description:'Only you can access this personal project.', icon:LockClosed, iconClass:'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300', badge:'No approval required', tone:'gray', badgeIcon:CheckCircle2}
    : mode === 'team'
      ? {title:'Team collaboration', description:'Access is limited to the project owner and accepted team members.', icon:Users, iconClass:'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', badge:'No approval required', tone:'gray', badgeIcon:CheckCircle2}
      : {title:'Project visibility', description:'Project visibility has not been specified. Review options are available for faculty-visible projects.', icon:ShieldCheck, iconClass:'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400', badge:'Not specified', tone:'gray', badgeIcon:AlertCircle};
  const AccessIcon=config.icon;
  return (
    <section aria-label={config.title} className={cn(card,'p-4 sm:p-5')}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-[1_1_240px] items-start gap-3">
          <span className={cn('inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full',config.iconClass)}>
            <AccessIcon size={20}/>
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="break-words text-base font-bold text-zinc-950 dark:text-white">{config.title}</h2>
            <p className={cn('mt-1 break-words text-xs leading-5 sm:text-sm',muted)}>{config.description}</p>
          </div>
        </div>
        <Pill tone={config.tone} icon={config.badgeIcon} className="ml-14 shrink-0 sm:ml-auto">{config.badge}</Pill>
      </div>
    </section>
  );
}

function ownershipNav(items, mode) {
  return mode === 'solo' ? items.map(item => item.id === 'team' ? {...item,label:'Owner',icon:UserCircle} : item) : items;
}

const HEALTH = {
  on_track: { label: 'On Track', tone: 'green', dot: 'bg-emerald-500' },
  at_risk: { label: 'At Risk', tone: 'amber', dot: 'bg-amber-500' },
  delayed: { label: 'Delayed', tone: 'orange', dot: 'bg-orange-500' },
  blocked: { label: 'Blocked', tone: 'red', dot: 'bg-rose-500' },
  completed: { label: 'Completed', tone: 'green', dot: 'bg-emerald-500' },
};

const PRIORITY = {
  low: { label: 'Low', tone: 'gray' },
  medium: { label: 'Medium', tone: 'sky' },
  high: { label: 'High', tone: 'amber' },
  urgent: { label: 'Urgent', tone: 'red' },
};

const KANBAN = [
  { id: 'todo', label: 'To Do', accent: 'bg-zinc-400', tone: 'neutral', empty: 'Nothing queued yet' },
  { id: 'in_progress', label: 'In Progress', accent: 'bg-sky-500', tone: 'sky', empty: 'No active work' },
  { id: 'blocked', label: 'Blocked', accent: 'bg-orange-500', tone: 'orange', empty: 'No blockers' },
  { id: 'completed', label: 'Completed', accent: 'bg-emerald-500', tone: 'emerald', empty: 'Nothing completed yet' },
];

const TECH_STATUSES = [
  { value: 'planned', label: 'Planned' },
  { value: 'in_use', label: 'In use' },
];

const LINK_TYPES = {
  github: { label: 'GitHub', icon: Github, tone: 'violet' },
  demo: { label: 'Demo', icon: Rocket, tone: 'emerald' },
  docs: { label: 'Docs', icon: BookOpen, tone: 'amber' },
  design: { label: 'Design', icon: PencilLine, tone: 'orange' },
  video: { label: 'Video', icon: FileVideo, tone: 'red' },
  other: { label: 'Other', icon: ExternalLink, tone: 'sky' },
};

const FILE_ICONS = [
  { test: (m) => m?.startsWith('image/'), Icon: ImageIcon, tone: 'sky' },
  { test: (m) => m?.startsWith('video/'), Icon: FileVideo, tone: 'red' },
  { test: (m) => m?.includes('pdf'), Icon: FileText, tone: 'orange' },
  { test: (m) => m?.includes('sheet') || m?.includes('csv') || m?.includes('excel'), Icon: FileSpreadsheet, tone: 'emerald' },
  { test: (m) => m?.includes('zip') || m?.includes('rar'), Icon: FileArchive, tone: 'amber' },
  { test: () => true, Icon: FileIcon, tone: 'neutral' },
];

const getFileIcon = (mime) => FILE_ICONS.find((c) => c.test(mime)) || FILE_ICONS.at(-1);

function relativeDue(dueDate) {
  if (!dueDate) return null;
  const days = Math.ceil((new Date(dueDate) - new Date()) / 86400000);
  if (days < 0) return { text: `${Math.abs(days)}d overdue`, tone: 'red' };
  if (days === 0) return { text: 'Due today', tone: 'orange' };
  if (days === 1) return { text: 'Due tomorrow', tone: 'amber' };
  if (days <= 7) return { text: `In ${days}d`, tone: 'amber' };
  return { text: formatDate(dueDate), tone: 'gray' };
}

function formatBytes(b = 0) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(1)} MB`;
}

function extractAvatarUrl(obj) {
  if (!obj || typeof obj !== 'object') return '';
  return (
    obj.avatar_url || obj.avatarUrl || obj.profile_picture || obj.profilePicture ||
    obj.profile_image || obj.profileImage || obj.profile_photo || obj.profilePhoto ||
    obj.photo_url || obj.photoUrl || obj.photo || obj.image_url || obj.imageUrl ||
    obj.image || obj.avatar || obj.picture ||
    obj.user?.avatar_url || obj.user?.profile_picture || obj.user?.profile_image ||
    obj.student?.avatar_url || obj.student?.profile_picture ||
    obj.profile?.avatar_url || obj.profile?.profile_picture ||
    obj.user_metadata?.avatar_url || obj.metadata?.avatar_url || ''
  );
}

function getMemberJoinedAt(member) {
  return (
    member?.joined_at ||
    member?.joinedAt ||
    member?.accepted_at ||
    member?.acceptedAt ||
    member?.created_at ||
    member?.createdAt ||
    null
  );
}

/* -------------------------------------------------------
   UI building blocks
------------------------------------------------------- */

function Avatar({ name, src, size = 28 }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  const initials = String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-200 text-zinc-700 ring-2 ring-white dark:bg-zinc-700 dark:text-zinc-200 dark:ring-zinc-800"
      style={{ width: size, height: size }}
      title={name}
    >
      {src && !broken ? (
        <img src={src} alt={name} loading="lazy" decoding="async" onError={() => setBroken(true)} className="h-full w-full object-cover" />
      ) : (
        <span className="font-bold" style={{ fontSize: Math.max(10, size * 0.34) }}>{initials}</span>
      )}
    </span>
  );
}

function EmptyState({ icon: StateIcon, title, hint, tone = 'neutral' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <div className={cn(iconBox, 'h-12 w-12', ICON[tone])}>
        <StateIcon size={22} />
      </div>
      <p className={cn('text-sm', heading)}>{title}</p>
      {hint && <p className={cn('max-w-sm text-xs leading-5', muted)}>{hint}</p>}
    </div>
  );
}

function Select({ className, wrapperClassName, children, ...props }) {
  return <div className={cn('min-w-0', wrapperClassName)}><WorkspaceSelect className={className} {...props}>{children}</WorkspaceSelect></div>;
}

function WorkspaceSearch({ label, placeholder, value, onChange, className }) {
  return (
    <label
      className={cn(
        'ws-pill-control flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-full border border-zinc-300 bg-white px-4 text-zinc-950 transition-colors focus-within:border-zinc-500 focus-within:ring-2 focus-within:ring-zinc-500/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:focus-within:border-zinc-400',
        className,
      )}
    >
      <Search size={16} className={cn('pointer-events-none', value ? ICON.sky : EMPTY_ICON)} />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="rf-ws-search-input min-h-10 min-w-0 flex-1 appearance-none bg-transparent p-0 text-base text-inherit outline-none placeholder:text-zinc-500 dark:placeholder:text-zinc-400 sm:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      {value && <button type="button" aria-label="Clear search" className="grid h-8 w-8 shrink-0 place-items-center rounded-full" onClick={() => onChange({target:{value:''},currentTarget:{value:''}})}><X size={14}/></button>}
    </label>
  );
}

function SectionCard({ title, description, action, children, className = '', bodyClassName = 'p-3 sm:p-5', icon: SectionIcon, tone = 'violet' }) {
  return (
    <section className={cn(card, 'flex min-w-0 flex-col', className)}>
      <div className="workspace-section-header gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {SectionIcon && (
            <span className={cn(iconBox, 'h-10 w-10')}>
              <SectionIcon size={18} className={ICON[tone]} />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-base font-bold leading-snug tracking-tight text-zinc-950 dark:text-white">{title}</h2>
            {description && <p className={cn('mt-0.5 text-xs leading-5 sm:text-sm', muted)}>{description}</p>}
          </div>
        </div>
        {action ? <div className="workspace-section-actions flex max-w-full flex-wrap items-center gap-2">{action}</div> : null}
      </div>
      <div className={cn('workspace-section-body flex-1 min-w-0', bodyClassName)}>{children}</div>
    </section>
  );
}

/* Compact horizontal metric strip, matching the Faculty Dashboard. */
function WorkspaceMetricStrip({ items, label }) {
  return (
    <section
      aria-label={label}
      className="workspace-desktop-stats min-w-0 border-t border-zinc-100 px-4 py-3 dark:border-zinc-700/60 sm:px-5"
    >
      <div className="min-w-0 max-w-full rounded-full border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none">
        <div
          className="workspace-metric-scroll rounded-[inherit] py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
          tabIndex={0}
          role="region"
          aria-label={label}
        >
          <dl className="workspace-metric-track" style={{ '--metric-count': items.length }}>
            {items.map(({ icon: MetricIcon, label: itemLabel, value, hint, tone = 'neutral', filled = true, valueClass }) => (
              <div
                key={itemLabel}
                className="workspace-metric-cell flex min-h-[40px] items-center gap-3 whitespace-nowrap px-3.5 py-2 xl:px-5"
                title={hint}
              >
                <dt className="flex min-w-0 flex-1 items-center gap-2.5">
                  <MetricIcon size={18} className={filled ? ICON[tone] : EMPTY_ICON} />
                  <span className={cn(
                    'text-sm font-medium leading-5',
                    filled ? 'text-zinc-800 dark:text-zinc-200' : muted,
                  )}>
                    {itemLabel}
                  </span>
                  {hint && <span className="sr-only"> — {hint}</span>}
                </dt>
                <dd className={cn(
                  'ml-auto shrink-0 text-right text-sm font-semibold tabular-nums xl:text-base',
                  filled ? 'text-zinc-950 dark:text-white' : muted,
                  valueClass,
                )}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function InfoRow({ icon: RowIcon, label: rowLabel, children, filled = false, tone = 'neutral' }) {
  return (
    <div className="workspace-info-row py-2.5 text-sm">
      <span className="inline-flex items-start gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <RowIcon size={15} className={filled ? ICON[tone] : EMPTY_ICON} />
        <span>{rowLabel}</span>
      </span>
      <span className="min-w-0 break-words text-right font-semibold text-zinc-800 dark:text-zinc-100">{children}</span>
    </div>
  );
}

function ProgressBar({ value, label = 'Project progress', barClass = 'bg-[#3D5875] dark:bg-[#6885A5]' }) {
  const v = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      className="h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
    >
      <div className={cn('h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none', barClass)} style={{ width: `${v}%` }} />
    </div>
  );
}

const TASK_STATUS_STYLE = {
  todo: { fill: 'bg-amber-400', tone: 'amber', icon: ListChecks },
  in_progress: { fill: 'bg-sky-500', tone: 'sky', icon: Clock },
  blocked: { fill: 'bg-rose-500', tone: 'red', icon: AlertCircle },
  completed: { fill: 'bg-emerald-500', tone: 'emerald', icon: CheckCircle2 },
};

function getTaskStatusSegments(tasks) {
  return KANBAN.map(({ id, label }) => ({
    id,
    label,
    count: tasks.filter((task) => task.status === id).length,
    ...TASK_STATUS_STYLE[id],
  }));
}

function TaskStatusBar({ tasks, showLegend = false }) {
  const segments = getTaskStatusSegments(tasks);
  const total = segments.reduce((sum, segment) => sum + segment.count, 0);

  return (
    <div>
      <div
        role="img"
        aria-label={total ? segments.map(({ label, count }) => `${label}: ${count}`).join(', ') : 'No tasks to show'}
        className="flex h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
      >
        {segments.filter(({ count }) => count > 0).map(({ id, count, fill }) => (
          <span key={id} aria-hidden="true" className={fill} style={{ flex: count }} />
        ))}
      </div>
      {showLegend && (
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
          {segments.map(({ id, label, count, fill }) => (
            <li key={id} className={cn('flex items-center gap-2 text-xs', muted)}>
              <span aria-hidden="true" className={cn('h-2 w-2 shrink-0 rounded-full', fill)} />
              {label}
              <span className="ml-auto font-semibold tabular-nums text-zinc-800 dark:text-zinc-100">{count}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* -------------------------------------------------------
   Clock + charts
------------------------------------------------------- */

const workspaceTimeZone = 'Asia/Kolkata';

function istCalendarDay(value) {
  if (!value) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: workspaceTimeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const [year, month, day] = ['year', 'month', 'day'].map((type) =>
    Number(parts.find((part) => part.type === type)?.value),
  );
  return Date.UTC(year, month - 1, day) / 86400000;
}

function WorkspaceClock({ startDate, endDate, openTasks, tasksReady }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: workspaceTimeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const [hours, minutes, seconds] = ['hour', 'minute', 'second'].map((type) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0),
  );
  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: workspaceTimeZone, weekday: 'long', day: 'numeric', month: 'long',
  }).format(now);
  const timeLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: workspaceTimeZone, hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(now);

  const today = istCalendarDay(now);
  const deadlineDay = istCalendarDay(endDate);
  const daysUntilDeadline = deadlineDay === null ? null : deadlineDay - today;
  const nextTask = openTasks.reduce((earliest, task) => {
    const day = istCalendarDay(task.due_date);
    return day !== null && day >= today && (!earliest || day < earliest.day) ? { task, day } : earliest;
  }, null);
  const deadlineLabel =
    daysUntilDeadline === null ? 'Not scheduled'
      : daysUntilDeadline === 0 ? 'Due today'
        : daysUntilDeadline < 0 ? `${Math.abs(daysUntilDeadline)} days overdue`
          : `${daysUntilDeadline} days left`;

  return (
    <SectionCard title="Workspace clock" description="Schedule at a glance (IST)." icon={Clock} tone="violet">
      <div className={cn(panelRadius, 'flex flex-wrap items-center gap-4 border p-3.5', insetSurface)}>
        <svg viewBox="0 0 112 112" className="h-24 w-24 shrink-0 rounded-full bg-white dark:bg-zinc-900" aria-hidden="true">
          <circle cx="56" cy="56" r="53" fill="none" strokeWidth="1.5" className="stroke-zinc-200 dark:stroke-zinc-700" />
          {Array.from({ length: 12 }, (_, hour) => (
            <line
              key={hour} x1="56" x2="56" y1="12" y2={hour % 3 === 0 ? 21 : 17}
              transform={`rotate(${hour * 30} 56 56)`} strokeWidth="2" strokeLinecap="round"
              className={hour % 3 === 0 ? 'stroke-[#3D5875] dark:stroke-[#6885A5]' : 'stroke-zinc-400'}
            />
          ))}
          <line x1="56" x2="56" y1="56" y2="34" transform={`rotate(${hours * 30 + minutes / 2} 56 56)`} strokeWidth="4" strokeLinecap="round" className="stroke-zinc-800 dark:stroke-white" />
          <line x1="56" x2="56" y1="56" y2="26" transform={`rotate(${minutes * 6 + seconds / 10} 56 56)`} strokeWidth="3" strokeLinecap="round" className="stroke-[#3D5875] dark:stroke-[#6885A5]" />
          <line x1="56" x2="56" y1="63" y2="20" transform={`rotate(${seconds * 6} 56 56)`} strokeWidth="1.5" className="stroke-rose-500" />
          <circle cx="56" cy="56" r="4" className="fill-[#3D5875] dark:fill-[#6885A5]" />
        </svg>
        <div>
          <p className="text-xl font-semibold tabular-nums text-zinc-950 dark:text-white">
            {timeLabel} <span className="text-xs font-medium">IST</span>
          </p>
          <p className={cn('mt-1 text-sm', muted)}>{dateLabel}</p>
        </div>
      </div>

      <div className={cn('mt-3 divide-y divide-zinc-100 dark:divide-zinc-700/60')}>
        <InfoRow icon={CalendarDays} label="Start date" filled={Boolean(startDate)} tone="sky">
          {startDate ? formatDate(startDate) : 'Not scheduled'}
        </InfoRow>
        <InfoRow icon={Flag} label="Deadline" filled={Boolean(endDate)} tone={daysUntilDeadline !== null && daysUntilDeadline < 0 ? 'red' : 'amber'}>
          {endDate ? (
            <span className="flex flex-col items-end gap-0.5">
              <span>{formatDate(endDate)}</span>
              <span className={cn('text-xs font-medium', daysUntilDeadline < 0 ? 'text-rose-600 dark:text-rose-400' : muted)}>{deadlineLabel}</span>
            </span>
          ) : (
            deadlineLabel
          )}
        </InfoRow>
        <InfoRow icon={Target} label="Next task due" filled={Boolean(nextTask)} tone="emerald">
          {nextTask ? (
            <span className="flex flex-col items-end gap-0.5">
              <span>{nextTask.task.title || 'Untitled task'}</span>
              <span className={cn('text-xs font-normal', muted)}>{formatDate(nextTask.task.due_date)}</span>
            </span>
          ) : tasksReady ? 'No upcoming deadlines' : 'Unavailable'}
        </InfoRow>
      </div>
    </SectionCard>
  );
}

function WorkspaceBarChart({ title, icon, rows, emptyText, tone = 'sky', description }) {
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const active = rows.find(({ id }) => id === (hovered ?? focused));
  const scale = Math.max(1, ...rows.map(({ value }) => value));

  return (
    <SectionCard title={title} description={description} icon={icon} tone={tone}>
      {rows.length ? (
        <>
          <ul className="space-y-1">
            {rows.map(({ id, label, value, fill, detail }) => (
              <li key={id}>
                <button
                  type="button"
                  aria-label={`${label}: ${detail}`}
                  onPointerEnter={() => setHovered(id)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setFocused(id)}
                  onBlur={() => setFocused(null)}
                  onClick={() => setFocused(id)}
                  className={cn(
                    'grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5 !rounded-[18px] px-2.5 py-2 text-left outline-none transition-colors motion-reduce:transition-none',
                    active?.id === id && 'bg-zinc-50 dark:bg-zinc-800/70',
                  )}
                >
                  <span className="break-words text-sm font-medium text-zinc-700 dark:text-zinc-200">{label}</span>
                  <span className="text-sm font-semibold tabular-nums text-zinc-950 dark:text-white">{value}</span>
                  <span aria-hidden="true" className="col-span-2 h-2.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-700">
                    <span
                      className={cn('block h-full rounded-full transition-[width,opacity] duration-200 motion-reduce:transition-none', fill, active && active.id !== id && 'opacity-45')}
                      style={{ width: `${(value / scale) * 100}%` }}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p aria-live="polite" className={cn('mt-3 min-h-10 rounded-full bg-zinc-50 px-4 py-2.5 text-xs dark:bg-zinc-800/60', muted)}>
            {active ? `${active.label} · ${active.detail}` : 'Hover, tap or focus a bar for details.'}
          </p>
        </>
      ) : (
        <p className={cn('text-sm', muted)}>{emptyText}</p>
      )}
    </SectionCard>
  );
}

function deadlineChartRows(tasks, now = new Date()) {
  const today = istCalendarDay(now);
  const buckets = [
    { id: 'overdue', label: 'Overdue', value: 0, fill: 'bg-rose-500' },
    { id: 'today', label: 'Due today', value: 0, fill: 'bg-amber-500' },
    { id: 'week', label: 'Next 7 days', value: 0, fill: 'bg-sky-500' },
    { id: 'later', label: 'Later', value: 0, fill: 'bg-violet-500' },
    { id: 'undated', label: 'No due date', value: 0, fill: 'bg-zinc-400' },
  ];

  for (const task of tasks) {
    const day = istCalendarDay(task.due_date);
    const offset = day === null ? null : day - today;
    const bucket = offset === null ? 4 : offset < 0 ? 0 : offset === 0 ? 1 : offset <= 7 ? 2 : 3;
    buckets[bucket].value += 1;
  }

  return buckets.map((bucket) => ({
    ...bucket,
    detail: `${bucket.value} open ${bucket.value === 1 ? 'task' : 'tasks'}`,
  }));
}

/* -------------------------------------------------------
   Navigation
------------------------------------------------------- */

const PRIMARY_NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, tone: 'sky' },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare, tone: 'emerald' },
  { id: 'team', label: 'Team', icon: Users, tone: 'violet' },
  { id: 'settings', label: 'Settings', icon: SettingsGear, tone: 'sky' },
];

const VAULT_NAV = [
  { id: 'tech', label: 'Technologies', icon: Code2, tone: 'sky' },
  { id: 'files', label: 'Files', icon: FileText, tone: 'amber' },
  { id: 'links', label: 'Links', icon: Link2, tone: 'violet' },
  { id: 'activity', label: 'Activity', icon: Activity, tone: 'orange' },
];

const ALL_NAV_ITEMS = [...PRIMARY_NAV, ...VAULT_NAV];

function SidebarNavItem({ item, active, onClick, count, mobile }) {
  const NavIcon = item.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex shrink-0 items-center gap-2.5 border text-left text-sm transition-colors motion-reduce:transition-none',
        mobile ? 'min-h-11 snap-start px-4 font-semibold' : 'min-h-11 w-full px-2.5 py-1.5',
        active
          ? 'border-zinc-300 bg-zinc-100 font-semibold text-zinc-950 ring-1 ring-inset ring-zinc-200 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700'
          : mobile
            ? neutralButton
            : 'border-transparent text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800/60',
        focus,
      )}
    >
      {mobile ? (
        <NavIcon size={16} className={ICON[item.tone]} />
      ) : (
        <span className={cn(iconBox, 'h-8 w-8 bg-white dark:bg-zinc-900')}>
          <NavIcon size={15} className={ICON[item.tone]} />
        </span>
      )}
      <span className={cn('min-w-0 flex-1', mobile ? 'whitespace-nowrap' : 'truncate')}>{item.label}</span>
      {typeof count === 'number' && count > 0 && (
        <span
          className={cn(
            'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ring-1 ring-inset',
            active
              ? 'bg-white text-zinc-900 ring-zinc-300 dark:bg-zinc-700 dark:text-zinc-100 dark:ring-zinc-600'
              : 'bg-zinc-100 text-zinc-600 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700',
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}

function WorkspaceSidebarToggle({expanded,onToggle,controls,buttonRef,withLabel=false}) {
  const Glyph=expanded?WorkspacePanelClose:WorkspacePanelOpen;
  const label=expanded?'Hide workspace sidebar':'Show workspace sidebar';
  return <button ref={buttonRef} type="button" aria-expanded={expanded} aria-controls={controls} aria-label={label} title={label} onClick={onToggle}
    className={cn(secondaryButton,'workspace-sidebar-toggle !h-10 !min-h-10 shrink-0 !gap-1.5 !px-2.5 !py-0',!withLabel&&'!w-10 !p-0')}>
    <span className="rf-sidebar-toggle-icon"><Glyph size={21} className={ICON.neutral}/></span>{withLabel&&<span className="whitespace-nowrap text-xs font-semibold">{expanded?'Hide sidebar':'Show sidebar'}</span>}
  </button>;
}
function WorkspaceSidebar({ activeTab, onSelect, counts, mobile = false, projectCode, status, visibility, ownershipMode, isOwner, isLeader, memberCount, onCopyCode, codeCopied, sidebarToggle }) {
  if (mobile) {
    return (
      <nav aria-label="Workspace navigation" className="no-scrollbar flex snap-x gap-2 overflow-x-auto">
        {ownershipNav(ALL_NAV_ITEMS, ownershipMode).map((item) => (
          <SidebarNavItem key={item.id} item={item} active={activeTab === item.id} onClick={() => onSelect(item.id)} count={counts[item.id]} mobile />
        ))}
      </nav>
    );
  }

  const statusInfo = getProjectStatus(status, visibility);

  return (
    <nav aria-label="Workspace navigation" className="flex flex-col gap-1">
      <div className="mb-1 flex min-w-0 items-center justify-between gap-2 pl-2.5">
        <p className="flex min-w-0 items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          <LayoutDashboard size={13} className={ICON.violet} />
          <span className="truncate">Workspace</span>
        </p>
        {sidebarToggle}
      </div>
      {ownershipNav(PRIMARY_NAV, ownershipMode).map((item) => (
        <SidebarNavItem key={item.id} item={item} active={activeTab === item.id} onClick={() => onSelect(item.id)} count={counts[item.id]} />
      ))}
      <div className="my-2 h-px bg-zinc-100 dark:bg-zinc-700/60" />
      <p className="flex items-center gap-2 px-2.5 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        <Layers size={13} className={ICON.violet} />
        Project resources
      </p>
      {VAULT_NAV.map((item) => (
        <SidebarNavItem key={item.id} item={item} active={activeTab === item.id} onClick={() => onSelect(item.id)} count={counts[item.id]} />
      ))}

      <div className={cn(panelRadius, 'mt-3 space-y-2.5 border p-3.5', insetSurface)}>
        {projectCode && (
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex min-w-0 items-center gap-2 font-mono text-xs font-semibold text-zinc-800 dark:text-zinc-100">
              <Hash size={14} className={ICON.violet} />
              <span className="truncate">{projectCode}</span>
            </span>
            <button type="button" onClick={onCopyCode} aria-label="Copy project code" className={cn(iconButton, 'h-8 w-8')}>
              {codeCopied ? <Check size={14} className={ICON.emerald} /> : <Copy size={14} />}
            </button>
          </div>
        )}
        <div className="flex flex-wrap gap-1.5">
          <Pill tone={getOwnershipInfo(ownershipMode).tone} icon={getOwnershipInfo(ownershipMode).icon}>{getOwnershipInfo(ownershipMode).label}</Pill>
          <Pill tone={statusInfo.tone} icon={statusInfo.icon}>{statusInfo.label}</Pill>
          {isOwner && <Pill tone="sky">Owner</Pill>}
          {ownershipMode !== 'solo' && <Pill tone={isLeader ? 'amber' : 'gray'} icon={isLeader ? Crown : UserCircle}>{isLeader ? 'Leader' : 'Member'}</Pill>}
        </div>
        <p className={cn('text-xs', soft)}>{ownershipMode === 'solo' ? 'Personal workspace' : `${memberCount} ${memberCount === 1 ? 'member' : 'members'} in this project`}</p>
      </div>
    </nav>
  );
}

/* -------------------------------------------------------
   Dialog
------------------------------------------------------- */

function FileActionDialog({ action, onClose, onDelete, closing = false }) {
  const dialogRef = useRef(null);
  const isOpen = Boolean(action);

  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    const dialog = dialogRef.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    if (dialog && !dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      if (dialog?.open) dialog.close();
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [isOpen]);

  if (!action) return null;
  const pending = action.status === 'pending';
  const deleting = action.kind === 'delete';
  const failed = action.status === 'error';
  const title = pending
    ? deleting ? 'Deleting file…' : 'Uploading file…'
    : failed ? deleting ? 'Could not delete file' : 'Could not upload file'
      : 'Delete this file?';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="workspace-file-action-title"
      aria-describedby="workspace-file-action-message"
      aria-busy={pending || closing}
      data-closing={closing}
      onCancel={(event) => { event.preventDefault(); if (!pending && !closing) onClose(); }}
      onClick={(event) => { if (pending || closing || event.target !== event.currentTarget) return; const r=event.currentTarget.getBoundingClientRect(); if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)onClose(); }}
      className="rf-workspace-file-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-[32px] border border-zinc-200 bg-white p-0 text-zinc-950 shadow-2xl backdrop:bg-zinc-950/60 backdrop:backdrop-blur-[2px] dark:border-zinc-700/60 dark:bg-zinc-900 dark:text-white"
    >
      <div className="flex items-start gap-3 border-b border-zinc-100 px-5 py-4 dark:border-zinc-700/60 sm:px-6">
        <span className={cn(iconBox, 'h-11 w-11')}>
          {pending ? <Loader2 size={20} className="animate-spin" />
            : deleting || failed ? <Trash2 size={20} className={ICON.red} /> : <AlertCircle size={20} className={ICON.violet} />}
        </span>
        <div className="min-w-0">
          <h2 id="workspace-file-action-title" className="text-base font-bold text-zinc-950 dark:text-white">{title}</h2>
          <p className={cn('mt-0.5 break-words text-sm', muted)}>{action.name}</p>
        </div>
      </div>
      <div className="p-5 sm:p-6">
        <p id="workspace-file-action-message" role={failed ? 'alert' : 'status'} className={cn('break-words text-sm leading-6', muted)}>
          {action.message || (pending ? 'Please wait while the workspace finishes this action.' : 'This permanently removes the file from the project.')}
        </p>
        {!pending && (
          <div className="workspace-file-actions mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" className={secondaryButton} disabled={closing} onClick={onClose}>{failed ? 'Close' : 'Cancel'}</button>
            {deleting && (
              <button type="button" onClick={onDelete} disabled={closing} className={cn(buttonBase, focus, 'border border-rose-600 bg-rose-600 text-white hover:bg-rose-700')}>
                <Trash2 size={16} />
                {failed ? 'Retry delete' : 'Delete file'}
              </button>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}

function taskMovePayload(task, status, moverId) {
  const currentAssignee = task.assignee?.id ?? task.assigned_to;
  if (!currentAssignee && moverId && ['blocked', 'in_progress', 'completed'].includes(status)) {
    return { status, assigned_to: moverId };
  }
  return { status };
}

const COLUMN_ICON = { todo: ListChecks, in_progress: Clock, blocked: AlertTriangle, completed: CheckCircle2 };
const COLUMN_BORDER = {
  todo: 'border-zinc-200/90 dark:border-zinc-700/60',
  in_progress: 'border-sky-200 dark:border-sky-500/30',
  blocked: 'border-orange-200 dark:border-orange-500/30',
  completed: 'border-emerald-200 dark:border-emerald-500/30',
};

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

// Shared animated disclosure: content stays mounted during closing.
function WorkspaceCollapse({ open, children, className = '' }) {
  return <div className={cn('grid min-w-0 transition-[grid-template-rows,opacity,visibility] duration-300 ease-in-out motion-reduce:transition-none', className)} style={{gridTemplateRows:open?'1fr':'0fr',opacity:open?1:0,visibility:open?'visible':'hidden',transitionDelay:open?'0ms':'0ms,0ms,300ms'}} aria-hidden={!open}>
    <div className="min-h-0 min-w-0 overflow-hidden">{children}</div>
  </div>;
}
function WorkspaceDisclosure({ className, triggerClassName, trigger, children }) {
  const [open,setOpen]=useState(false);
  return <div className={className}><button type="button" aria-expanded={open} onClick={()=>setOpen(v=>!v)} className={cn(triggerClassName,'w-full text-left')}>{trigger}<ChevronDown size={15} className={cn('shrink-0 transition-transform duration-300 motion-reduce:transition-none',open&&'rotate-180')}/></button><WorkspaceCollapse open={open}>{children}</WorkspaceCollapse></div>;
}

function WorkspaceTeamRequests({ projectId, userId, members }) {
  const accessKey = ['rf-project-settings',projectId,userId];
 const accessQuery=useQuery({queryKey:accessKey,enabled:!!projectId&&!!userId,staleTime:60000,refetchOnWindowFocus:true,refetchOnMount:"always",queryFn:async()=>{const {data,error}=await supabase.rpc('rf_get_project_access_settings',{p_project:projectId});if(error)throw error;return data;}});
  const access=accessQuery.data;
  const permissionReady = !accessQuery.isError && Boolean(access);
  const canInvite = permissionReady && access.can_invite === true;
  const canListInvites = permissionReady && access.can_list_invitations === true;
  const canViewAllInvites = permissionReady && access.can_view_all_invitations === true;
  const canManageOwnInvites = permissionReady && access.can_manage_own_invitations === true;
  const canViewRequests = permissionReady && access.can_view_join_requests === true;
  const canDecide = permissionReady && access.can_decide_join_requests === true;
  const isCurrentLeader = permissionReady && access.is_leader === true;
  const requests = useProjectJoinRequests(userId, [], true);
  const invitations = useQuery({
    queryKey: ['project-invitations', projectId, userId, canViewAllInvites?'team':'own'],
    queryFn: () => api.listProjectInvitations(projectId),
    enabled: Boolean(canListInvites && userId && projectId), staleTime: 60000,
    refetchOnWindowFocus: 'always', refetchOnMount: 'always', refetchInterval: false,
  });
  const client = useQueryClient();
  const hideInvite = useMutation({
    mutationFn: async row => {
      if (!canManageOwnInvites || String(row.invited_by??row.inviter?.id)!==String(userId)) throw new Error('You can only manage your own invitations.');
      // Both withdrawal and closed-history removal are scoped to this exact
      // invitation attempt, and the server writes the shared deletion marker.
      const {data,error} = await supabase.rpc('rf_withdraw_team_invitation',{
        p_invitation_id:row.id,p_project_id:projectId,p_expires_at:row.expires_at??null,
      });
      if(error) throw error;
      return data;
    },
    onSuccess: async (data,row) => {
      // Remove the exact attempt from every local scope before fetching again.
      const withoutRow = items => items.filter(item=>String(item.id)!==String(row.id)||String(item.expires_at??'')!==String(row.expires_at??''));
      await client.cancelQueries({queryKey:['project-invitations',projectId]});
      client.setQueriesData({queryKey:['project-invitations',projectId]},old =>
        Array.isArray(old)?withoutRow(old):Array.isArray(old?.invitations)?{...old,invitations:withoutRow(old.invitations)}:old);
      if (Array.isArray(data?.invitations)) client.setQueryData(['sent-project-invitations',userId],data.invitations);
      toast.success(data?.withdrawn?'Invitation withdrawn':'Invitation removed');
      await Promise.all([client.invalidateQueries({queryKey:['project-invitations',projectId]}),client.invalidateQueries({queryKey:['sent-project-invitations',userId]}),client.invalidateQueries({queryKey:['notifications']}),client.invalidateQueries({queryKey:['project',projectId]})]);
    },
    onError: () => toast.error('Unable to remove invitation. Refresh and try again.'),
  });
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [reg, setReg] = useState('');
  const [roll, setRoll] = useState('');
  const [candidate, setCandidate] = useState(null);
  useEffect(()=>{if(!canInvite){setInviteOpen(false);setCandidate(null);}},[canInvite]);
  const lookup = useMutation({mutationFn: async ({reg,roll}) => {
    const result = await client.fetchQuery({queryKey:['team-student-exact',userId,reg,roll], staleTime:300000,retry:false,queryFn:()=>typeof api.lookupTeamStudent==='function'?api.lookupTeamStudent(reg,roll):api.getStudentByIdentifiers(reg,roll)});
    const data=result?.data??result;
    const list=Array.isArray(data)?data:data?.students??data?.items??(data?.student?[data.student]:data?.id?[data]:[]);
    const matches=list.map(x=>x.profile||x.student||x).filter(x=>String(x.registration_number??x.registration_no??'').trim().toLowerCase()===reg.toLowerCase()&&String(x.roll_number??x.roll_no??'').trim().toLowerCase()===roll.toLowerCase());
    if(matches.length!==1||!matches[0].id) throw new Error('Student not found. Check the registration and roll numbers and try again.');
    return matches[0];
  },onSuccess:setCandidate,onError:e=>toast.error(e.message?.includes('Student not found')?'Student not found. Please check both numbers.':'Unable to find student. Please try again.')});
  const send = useMutation({mutationFn: student=>{if(!canInvite) throw new Error("Invitations are disabled");return api.inviteMember(projectId,{invitee_id:student.id,registration_number:student.registration_number??student.registration_no});},onSuccess:async()=>{toast.success('Invitation sent');setCandidate(null);setReg('');setRoll('');setInviteOpen(false);setFilter('all');await Promise.all([...(canListInvites?[invitations.refetch()]:[]),client.invalidateQueries({queryKey:['sent-project-invitations',userId]}),client.invalidateQueries({queryKey:['notifications']}),client.invalidateQueries({queryKey:['project',projectId]})]);},onError:e=>{toast.error(e.message||'Could not send invitation');accessQuery.refetch();if(canListInvites)invitations.refetch();}});
  const [limit, setLimit] = useState(3);
  const activeIds = new Set(members.map(m => String(m.student_id)));
  const sameProject = r => String(r.project_id ?? r.project?.id) === String(projectId);
  const incoming = canViewRequests ? requests.received.filter(sameProject).map(r=>({...r,kind:'incoming'})) : [];
  const outgoing = requests.sent.filter(sameProject).map(r=>({...r,kind:'sent'}));
  const inviteData = invitations.data?.invitations ?? invitations.data;
  const ownsInvitation = r => String(r.invited_by??r.inviter?.id)===String(userId);
  // Scope the presentation too, so a cached team response cannot remain visible
  // when a leader removes view permission. The API independently enforces scope.
  const invites = canListInvites && !invitations.isError && Array.isArray(inviteData)
    ? inviteData.filter(r=>canViewAllInvites||ownsInvitation(r)).map(r=>({...r,kind:'invite'})) : [];
  const inviterName = r => {
    if (ownsInvitation(r)) return 'You';
    const inviterId=r.invited_by??r.inviter?.id;
    const member=members.find(m=>String(m.student_id)===String(inviterId));
    return r.inviter?.full_name||member?.student?.full_name||member?.full_name||'Team member';
  };
  // Team endpoint already applies shared deletion markers for every sender.
  // Personal sent-history filtering must not hide live requests or other senders.
  const visibleInvites = invites;
  const rows = [...incoming,...visibleInvites,...outgoing].filter(r => {
    const id = r.kind==='invite' ? r.invitee_id ?? r.invitee?.id : r.kind==='sent' ? userId : r.requester_id ?? r.requester?.id;
    if(r.kind==='invite') return r.status!=='pending'||!activeIds.has(String(id));
    return !r.already_member && !activeIds.has(String(id)) && !['approved','accepted'].includes(r.status);
  }).sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
  const rejected = r=>['rejected','declined'].includes(r.status);
  const displayed = rows.filter(r=>filter==='all'||(filter==='rejected'?rejected(r):filter==='closed'?r.status!=='pending'&&!rejected(r):r.status===filter));
  const pending = rows.filter(r=>r.status==='pending').length;
  const loading = accessQuery.isLoading || requests.query.isLoading || (canListInvites && invitations.isLoading);
  const failed = requests.query.isError || (canListInvites && invitations.isError);
  const refreshing = accessQuery.isFetching || requests.query.isFetching || (canListInvites && invitations.isFetching);
  const tone = s => s === 'pending' ? 'amber' : ['accepted','approved'].includes(s) ? 'green' : ['rejected','declined','cancelled'].includes(s) ? 'red' : 'gray';
  const date = v => v && Number.isFinite(new Date(v).getTime()) ? new Date(v).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}) : '—';
  return <section className={cn(card,'overflow-hidden px-4 py-3.5 sm:px-5 sm:py-4')}>
    <div className="flex items-center gap-2 sm:gap-3"><span className={cn(iconBox,'h-10 w-10 shrink-0')}><UserPlus size={20} className={pending?ICON.sky:EMPTY_ICON}/></span><button type="button" aria-expanded={open} onClick={()=>{setOpen(!open);if(open)setInviteOpen(false);}} className="flex min-w-0 flex-1 items-center gap-2 text-left"><span className="min-w-0 flex-1"><span className="block font-bold text-zinc-950 dark:text-white">Team requests</span><span className={cn('block text-xs',muted)}>{rows.length} {rows.length===1?'request':'requests'} · {pending} pending</span></span><ChevronDown size={16} className={cn(muted,'transition-transform duration-300',open&&'rotate-180')}/></button><button type="button" aria-label="Refresh team requests" disabled={refreshing} onClick={()=>{accessQuery.refetch();requests.query.refetch();if(canListInvites) invitations.refetch();client.invalidateQueries({queryKey:['project',projectId]});}} className={cn(secondaryButton,'!h-10 !w-10 !min-h-0 !shrink-0 !p-0')}>{refreshing?<RunningRabbit size={26} eyeColor="var(--rf-workspace-refresh-eye)"/>:<RefreshCw size={17} className={ICON.emerald}/>}</button></div>
    <WorkspaceCollapse open={open}><div className="mt-2 space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-700/60">
    {accessQuery.isError&&<div className="flex flex-wrap items-center justify-between gap-2"><p role="alert" className={cn('text-xs',muted)}>Unable to verify team permissions.</p><button type="button" onClick={()=>accessQuery.refetch()} className={cn(secondaryButton,'text-xs')}><RefreshCw size={15}/> Retry access</button></div>}
    {permissionReady&&canListInvites&&<div className={cn('flex items-center gap-2 text-xs leading-relaxed',muted)}>
      <Users size={16} className={canViewAllInvites?ICON.sky:EMPTY_ICON}/>
      <span>{canViewAllInvites?'Showing invitations sent by the whole team.':'Showing only your sent invitations.'}</span>
    </div>}
    {canInvite&&<div className="flex items-center justify-start">
      <button type="button" aria-expanded={inviteOpen} onClick={()=>setInviteOpen(v=>!v)} className={cn(secondaryButton,'!min-h-10')}>
        <UserPlus size={19} className={ICON.sky}/> Add member
        <ChevronDown size={14} className={cn(muted,'transition-transform duration-200',inviteOpen&&'rotate-180')}/>
      </button>
    </div>}
    {canInvite&&<>
    <WorkspaceCollapse open={inviteOpen}><form className="space-y-3 rounded-[28px] border border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-700 dark:bg-zinc-800/30" onSubmit={e=>{e.preventDefault();setCandidate(null);lookup.mutate({reg:reg.trim(),roll:roll.trim()});}}><div className="grid gap-2 sm:grid-cols-2">{[[reg,setReg,'Registration number',UserCircle],[roll,setRoll,'Roll number',Hash]].map(([value,set,label,Glyph])=><label key={label} className="min-w-0 text-xs font-medium">{label}<span className="relative mt-1.5 block"><Glyph size={18} className={cn("pointer-events-none absolute left-4 top-1/2 -translate-y-1/2",value.trim()?ICON.sky:EMPTY_ICON)}/><input placeholder={label==='Roll number'?'Enter roll number':'Enter registration number'} required disabled={lookup.isPending||send.isPending} value={value} onChange={e=>{set(e.target.value);setCandidate(null);}} className={cn(workspaceField,"!pl-11 !pr-4")}/></span></label>)}</div><button disabled={lookup.isPending||send.isPending||!reg.trim()||!roll.trim()} className={cn(secondaryButton,'w-full sm:w-auto')} type="submit">{lookup.isPending?<RunningRabbit size={22} eyeColor="var(--rf-workspace-refresh-eye)"/>:<Search size={16} className={reg.trim()&&roll.trim()?ICON.sky:EMPTY_ICON}/>} {lookup.isPending?'Searching…':'Find member'}</button>{candidate&&<div className="flex flex-wrap items-center gap-3"><Avatar name={candidate.full_name} src={extractAvatarUrl(candidate)} size={42}/><div className="min-w-0 flex-1"><p className="font-semibold break-words">{candidate.full_name}</p><p className={cn('text-xs',muted)}>{reg} · {roll}</p></div><button type="button" disabled={send.isPending||String(candidate.id)===String(userId)||activeIds.has(String(candidate.id))||invites.some(r=>r.status==='pending'&&(!r.expires_at||new Date(r.expires_at).getTime()>Date.now())&&String(r.invitee_id??r.invitee?.id)===String(candidate.id))} onClick={()=>send.mutate(candidate)} className={cn(secondaryButton,'!text-sky-600')}>{send.isPending?'Sending…':activeIds.has(String(candidate.id))?'Already a member':invites.some(r=>r.status==='pending'&&(!r.expires_at||new Date(r.expires_at).getTime()>Date.now())&&String(r.invitee_id??r.invitee?.id)===String(candidate.id))?'Already invited':'Send invitation'}</button></div>}</form></WorkspaceCollapse></>}
    <div className="min-w-0 max-w-full overflow-hidden rounded-full border border-zinc-200 dark:border-zinc-700"><div className="min-w-0 w-full overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{overflowX:"auto",touchAction:"pan-x pan-y"}}><div className="divide-x divide-zinc-200 py-1 dark:divide-zinc-700" style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(160px,1fr))",width:"100%",minWidth:640}}>{[['all','Total',rows.length,Users,'sky'],['pending','Pending',pending,Clock,'amber'],['rejected','Rejected',rows.filter(rejected).length,X,'red'],['closed','Closed',rows.filter(r=>r.status!=='pending'&&!rejected(r)).length,CheckCircle2,'neutral']].map(([id,label,count,Glyph,t])=><button key={id} type="button" data-square-btn="true" aria-pressed={filter===id} onClick={()=>{setFilter(id);setLimit(3);}} className="flex items-center gap-2 whitespace-nowrap !rounded-none !border-0 !bg-transparent px-4 py-3 text-sm !shadow-none hover:!bg-transparent" style={{minWidth:160,borderRadius:0}}><Glyph size={17} className={count?ICON[t]:EMPTY_ICON}/><span className="shrink-0">{label}</span><span className="ml-auto shrink-0 font-semibold tabular-nums">{count}</span></button>)}</div></div></div>
    {failed?<p role="alert" className="text-sm text-rose-600">Unable to load requests. Refresh to retry.</p>:loading?<div role="status" className={cn('flex items-center justify-center gap-2 py-6 text-sm',muted)}><RunningRabbit size={26} eyeColor="var(--rf-workspace-refresh-eye)"/> Loading requests…</div>:!displayed.length?<p className={cn('text-sm',muted)}>{filter==='pending'?'No pending requests.': 'No requests in this view.'}</p>:displayed.slice(0,limit).map(r=>{const person=r.kind==='invite'?r.invitee:r.kind==='sent'?r.owner:r.requester;const busy=requests.decision.isPending&&requests.decision.variables?.id===r.id;return <article key={r.kind+":"+r.id} className="rf-team-request-row rounded-[24px] border border-zinc-200 dark:border-zinc-700"><div className="rf-team-request-person"><Avatar name={person?.full_name||'Student'} src={extractAvatarUrl(person)} size={40}/><div className="min-w-0 flex-1"><div className="rf-team-request-name"><p className="break-words text-sm font-semibold leading-snug">{person?.full_name||'Student'}</p><span className="rf-team-request-status"><Pill className="!ring-0" tone={tone(r.status)} icon={r.status==='pending'?AlertCircle:['accepted','approved'].includes(r.status)?CheckCircle2:['rejected','declined'].includes(r.status)?X:Clock}>{String(r.status||'Unknown').replace(/^./,c=>c.toUpperCase())}</Pill></span></div><p className={cn('text-xs',muted)}>{[r.kind==='invite'?'Sent invitation':r.kind==='sent'?'My request':'Join request',person?.registration_number,person?.roll_number,person?.branch].filter(Boolean).join(' · ')}</p><div className={cn("mt-1 flex flex-wrap gap-x-3 text-xs",muted)}>{r.kind==='invite'&&<span className="min-w-0 break-words">Invited by: <strong className="font-semibold text-zinc-700 dark:text-zinc-200">{inviterName(r)}</strong></span>}<span>{r.kind==='invite'?'Invited':'Requested'}: {date(r.created_at)}</span>{r.responded_at&&<span>Responded: {date(r.responded_at)}</span>}</div></div></div><div className="rf-team-request-actions">{canDecide&&r.can_decide!==false&&r.kind==='incoming'&&r.status==='pending'&&!r.already_member&&<div className="rf-team-request-buttons"><button type="button" disabled={requests.decision.isPending} onClick={()=>requests.decision.mutate({id:r.id,action:'approve'})} className={cn(secondaryButton,'flex-1 !text-emerald-600')}>{busy&&requests.decision.variables?.action==='approve'?'Approving…':'Approve'}</button><button type="button" disabled={requests.decision.isPending} onClick={()=>requests.decision.mutate({id:r.id,action:'reject'})} className={cn(secondaryButton,'flex-1 !text-rose-600')}>{busy&&requests.decision.variables?.action==='reject'?'Rejecting…':'Reject'}</button></div>}{(r.kind==='sent'||(r.kind==='incoming'&&isCurrentLeader)||(r.kind==='invite'&&canManageOwnInvites&&ownsInvitation(r)&&!['accepted','approved'].includes(r.status)))&&<div className="rf-team-request-delete"><button type="button" disabled={hideInvite.isPending||requests.remove?.isPending||requests.decision.isPending|| (r.kind==='invite'?false:!requests.remove)} onClick={()=>r.kind==='invite'?hideInvite.mutate(r):requests.remove.mutate({id:r.id,direction:r.kind==='incoming'?'received':'sent'})} className={cn(secondaryButton,'!text-xs !text-rose-600')}>{(r.kind==='invite'?hideInvite.isPending&&hideInvite.variables?.id===r.id:requests.remove?.isPending&&requests.remove.variables?.id===r.id)?<><Loader2 size={15} className="animate-spin"/> Deleting…</>:<><Trash2 size={15}/> Delete</>}</button></div>}</div></article>})}
    {canViewRequests&&!canDecide&&incoming.some(r=>r.status==='pending')&&<p className={cn('text-xs',muted)}>Join request decisions are currently disabled.</p>}
    {displayed.length>limit&&<button type="button" onClick={()=>setLimit(n=>n+3)} className={cn(secondaryButton,'w-full')}>See more ({displayed.length-limit}) <ChevronDown size={14}/></button>}
    </div></WorkspaceCollapse>
  </section>;
}

export default function ProjectWorkspace() {
  const { projectId } = useParams();
  const workspaceRef = useRef(null);
  const sidebarId=useId();
  const [sidebarCollapsed,setSidebarCollapsed]=useState(()=>{
    if(typeof window==='undefined')return false;
    try{return window.localStorage.getItem(WORKSPACE_SIDEBAR_KEY)==='1';}catch{return false;}
  });
  const workspaceAsideRef=useRef(null);
  const collapseSidebarRef=useRef(null);
  const expandSidebarRef=useRef(null);
  const sidebarFocusPending=useRef(false);
  const toggleSidebar=()=>{
    sidebarFocusPending.current=true;
    setSidebarCollapsed(previous=>!previous);
  };
  useEffect(()=>{
    try{window.localStorage.setItem(WORKSPACE_SIDEBAR_KEY,sidebarCollapsed?'1':'0');}catch{/* Preference is optional. */}
  },[sidebarCollapsed]);
  useLayoutEffect(()=>{
    // During the outgoing fade, ensure keyboard focus cannot enter hidden content.
    if(workspaceAsideRef.current)workspaceAsideRef.current.inert=sidebarCollapsed;
    if(!sidebarFocusPending.current)return;
    sidebarFocusPending.current=false;
    const target=sidebarCollapsed?expandSidebarRef.current:collapseSidebarRef.current;
    if(target?.getClientRects().length)target.focus({preventScroll:true});
  },[sidebarCollapsed]);
  useLayoutEffect(() => {
    const viewport=window.visualViewport;
    if(!viewport)return undefined;
    let frame=0;
    const sync=()=>{
      const root=workspaceRef.current;
      if(!root)return;
      const layoutWidth=document.documentElement.clientWidth||window.innerWidth;
      const layoutHeight=document.documentElement.clientHeight||window.innerHeight;
      const left=Math.max(0,viewport.offsetLeft||0),top=Math.max(0,viewport.offsetTop||0);
      const width=Math.max(1,Math.min(viewport.width,layoutWidth-left));
      const height=Math.max(1,Math.min(viewport.height,layoutHeight-top));
      const sizes={top,left,right:Math.max(0,layoutWidth-left-width),bottom:Math.max(0,layoutHeight-top-height),'viewport-width':width,'viewport-height':height};
      for(const [key,value] of Object.entries(sizes))root.style.setProperty('--rf-modal-'+key,value+'px');
    };
    const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(sync);};
    sync();
    viewport.addEventListener('resize',schedule);
    viewport.addEventListener('scroll',schedule);
    window.addEventListener('resize',schedule);
    return()=>{
      cancelAnimationFrame(frame);
      viewport.removeEventListener('resize',schedule);
      viewport.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
    };
  },[projectId]);
  const workspaceDirtyRef = useRef(false);
  const setWorkspaceDirty = useCallback((dirty) => { workspaceDirtyRef.current = dirty; }, []);
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const resolvedTab = ALL_NAV_ITEMS.some(({ id }) => id === requestedTab) || ['list','forms','timeline','docs','reports','attachments','calendar','releases','archived','backlog','noticeboard'].includes(requestedTab) || requestedTab?.startsWith('view-') ? requestedTab : 'overview';
  const tab = resolvedTab;
  const setTab = (nextTab, options = {}) => {
    if (nextTab !== tab && workspaceDirtyRef.current && !options.force &&
        !window.confirm('This workspace view has unsaved changes. Leave without saving?')) return false;
    if (options.checkOnly) return true;
    if (nextTab !== tab) workspaceDirtyRef.current = false;
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (nextTab === 'overview') next.delete('tab');
      else next.set('tab', nextTab);
      return next;
    }, { replace: true, preventScrollReset: true });
    return true;
  };
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  useLayoutEffect(() => {
    const align=()=>{
      const rail=workspaceRef.current?.querySelector('.workspace-quick-nav');
      const active=rail?.querySelector('[aria-current="page"]');
      if(!rail||!active||!rail.clientWidth)return;
      const a=active.getBoundingClientRect(),b=rail.getBoundingClientRect();
      if(a.left<b.left)rail.scrollLeft+=a.left-b.left-6;
      else if(a.right>b.right)rail.scrollLeft+=a.right-b.right+6;
    };
    align();
    const timer=window.setTimeout(align,340);
    return()=>window.clearTimeout(timer);
  },[tab,sidebarCollapsed]);
  useEffect(() => { setSelectedTaskId(null); }, [projectId]);

  // Task state
  const [taskSearch, setTaskSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('medium');
  const [assignMenuTaskId, setAssignMenuTaskId] = useState(null);
  const [focusedColumn, setFocusedColumn] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    if (!copiedKey) return undefined;
    const timeout = window.setTimeout(() => setCopiedKey(null), 2000);
    return () => window.clearTimeout(timeout);
  }, [copiedKey]);

  const copyText = async (key, text) => {
    const value = String(text || '').trim();
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success('Copied to clipboard');
    } catch {
      toast.error('Could not copy. Select and copy it manually.');
    }
  };

  // Files / Links / Tech / Activity
  const [fileSearch, setFileSearch] = useState('');
  const downloadLocks = useRef(new Set());
  const [downloadingIds,setDownloadingIds] = useState([]);
  const [techSearch, setTechSearch] = useState('');
  const [techStatus, setTechStatus] = useState('');
  const [newTech, setNewTech] = useState({ name: '', usage_status: 'planned' });
  const [linkType, setLinkType] = useState('');
  const [activitySearch, setActivitySearch] = useState('');
  const [fileAction, setFileAction] = useState(null);
  const [fileActionClosing,setFileActionClosing]=useState(false);
  const fileCloseTimer=useRef(null);
  const closeFileDialog=()=>{
    clearTimeout(fileCloseTimer.current);setFileActionClosing(true);
    fileCloseTimer.current=setTimeout(()=>{setFileAction(null);setFileActionClosing(false);},window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:150);
  };
  useEffect(()=>{clearTimeout(fileCloseTimer.current);setFileActionClosing(false);setFileAction(null);return()=>clearTimeout(fileCloseTimer.current);},[projectId]);
  const fileActionBusy = useRef(false);
  const uploading = fileAction?.kind === 'upload' && fileAction.status === 'pending';
  const linkBusy = useRef(false);
  const [addingLink,setAddingLink] = useState(false);
  const [newLink, setNewLink] = useState({ label: '', url: '', link_type: 'github', description: '' });

  /* Queries */
  const { data: projectRes, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => api.getProject(projectId),
    enabled: !!projectId,
  });

  // Resolve workspace tabs before the conditional file/activity queries.
  // Shared rows use the existing WorkspaceExtensions store; private tabs stay local.
  const p = projectRes?.project;
  const workspaceItems = useWorkspaceItems(projectId, user?.id, Boolean(p));
  const privateWorkspace = usePrivateWorkspaceViews(user?.id, projectId, Boolean(p));
  const customView = [...workspaceItems.items, ...privateWorkspace.views]
    .find((row) => row.kind === 'view' && 'view-' + row.id === tab);
  const newWorkspaceView = isProjectWorkspaceCatalogView(customView);

  const { data: progressRes } = useQuery({
    queryKey: ['progress', projectId],
    queryFn: () => api.getProgress(projectId),
    enabled: !!projectId,
  });

  /* Tasks are needed on every tab now (hero stats: Open / Overdue / Unassigned / Done) */
  const { data: tasksRes, isError: tasksFailed, refetch: refetchTasks } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => api.listTasks(projectId),
    enabled: !!projectId,
  });

  const { data: filesRes, isError: filesFailed, refetch: refetchFiles } = useQuery({
    queryKey: ['files', projectId],
    queryFn: () => api.listFiles(projectId),
    enabled: !!projectId && (tab === 'files' || !!selectedTaskId || workspaceViewNeedsFiles(customView)),
  });

  const { data: linksRes, isError: linksFailed, refetch: refetchLinks } = useQuery({
    queryKey: ['links', projectId],
    queryFn: () => api.listLinks(projectId),
    enabled: !!projectId && tab === 'links',
  });

  const { data: activityRes, isError: activityFailed } = useQuery({
    queryKey: ['activity', projectId],
    queryFn: () => api.listActivity(projectId),
    enabled: !!projectId && (tab === 'activity' || !!selectedTaskId || workspaceViewNeedsActivity(customView)),
  });

  /* Mutations */
  const removeMemberMutation = useMutation({
    mutationFn: async (studentId) => {
      if (!isLeader || studentId === user?.id || studentId === p.created_by) throw new Error('Only the current leader can remove another member.');
      return api.kickMember(projectId, studentId);
    },
    onSuccess: async () => {
      toast.success('Team member removed');
      await Promise.all([['project',projectId],['projects'],['activity',projectId],['notifications'],['project-join-requests',user?.id]].map(queryKey => queryClient.invalidateQueries({queryKey})));
    },
    onError: e => toast.error(e.message || 'Unable to remove team member.'),
  });
  const createTaskMutation = useMutation({
    mutationFn: (data) => api.createTask(projectId, data),
    onSuccess: (_d, vars) => {
      const assignee = members.find((m) => m.student_id === vars.assigned_to);
      toast.success(
        vars.assigned_to && assignee
          ? `Task created & assigned to ${assignee.student?.full_name || 'member'}`
          : 'Task created',
      );
      setNewTaskTitle('');
      setNewTaskAssignee('');
      setNewTaskPriority('medium');
      refetchTasks();
      queryClient.invalidateQueries({ queryKey: ['progress', projectId] });
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
    },
    onError: (e) => toast.error(e.message || 'Could not create task'),
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, data }) => api.updateTask(projectId, taskId, data),
    onSuccess: async (_d, vars) => {
      await refetchTasks();
      queryClient.invalidateQueries({ queryKey: ['progress', projectId] });
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
      setAssignMenuTaskId(null);

      if (vars.data?.status) {
        const label = KANBAN.find(({ id }) => id === vars.data.status)?.label || vars.data.status;
        toast.success(`Task updated · ${label}`);
      } else if (vars.data?.assigned_to !== undefined) {
        const assignee = members.find((member) => member.student_id === vars.data.assigned_to);
        toast.success(vars.data.assigned_to ? `Assigned to ${assignee?.student?.full_name || 'member'}` : 'Task unassigned');
      }
    },
    onError: (e) => toast.error(e.message || 'Could not update task'),
  });

  /* Use the existing project technology API and its validated payload. */
  const addTechMutation = useMutation({
    mutationFn: (data) => api.addProjectTechnology(projectId, { custom_name: data.name, usage_status: data.usage_status }),
    onSuccess: (_d, vars) => {
      toast.success(`Added “${vars.name}”`);
      setNewTech({ name: '', usage_status: 'planned' });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
    },
    onError: (e) => toast.error(e?.message || 'Could not add technology'),
  });

  /* NOTE: add `requestProjectApproval(projectId)` to lib/api.js (+ backend route) if it does not exist yet. */
  const requestApprovalMutation = useMutation({
    mutationFn: () => {
      if (getWorkspaceReviewMode(p) !== 'faculty') {
        throw new Error('Faculty approval is only available for faculty-visible projects.');
      }
      if (typeof api.resubmitProjectForReview === 'function') {
        return api.resubmitProjectForReview(projectId, {
          status: p?.status,
          facultyIds: p?.assigned_faculty_ids || p?.faculty_ids || [],
        });
      }
      if (typeof api.requestProjectApproval === 'function') {
        return api.requestProjectApproval(projectId, {
          status: p?.status,
          faculty_ids: p?.assigned_faculty_ids || p?.faculty_ids || [],
        });
      }
      if (typeof api.resubmitProject === 'function') {
        return api.resubmitProject(projectId);
      }
      throw new Error('No resubmit API method available');
    },
    onSuccess: () => {
      toast.success('Submitted for faculty review');
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['reviews', projectId] });
    },
    onError: (e) => {
      const code = e?.code || e?.response?.data?.code;
      const msg = e?.message || 'Could not request approval';
      if (code === 'NO_MATCHING_FACULTY' || /no matching faculty/i.test(msg)) {
        toast.error('No matching faculty. Open Edit project and select faculty manually, then resubmit.', { duration: 8000 });
      } else {
        toast.error(msg, { duration: 6000 });
      }
    },
  });

  /* Handlers */
  const refreshLock = useRef(false);
  const handleRefresh = async () => {
    if (refreshLock.current) return;
    refreshLock.current = true;
    setRefreshing(true);
    try {
      const keys = ['project','progress','tasks','files','links','activity','workspace-items','workspace-academics'];
      const results = await Promise.allSettled(keys.map(key => queryClient.refetchQueries(
        { queryKey: [key, projectId], type: 'active' }, { throwOnError: true, cancelRefetch: false }
      )));
      if (results.some(result => result.status === 'rejected')) toast.error('Some workspace data could not be refreshed.');
      else toast.success('Workspace refreshed');
    } finally {
      refreshLock.current = false;
      setRefreshing(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || fileActionBusy.current) return;
    if (file.size > 20 * 1024 * 1024) {
      setFileAction({ kind: 'upload', status: 'error', name: file.name, message: 'Choose a file no larger than 20 MB.' });
      toast.error('Choose a file no larger than 20 MB.');
      e.target.value = '';
      return;
    }
    fileActionBusy.current = true;
    setFileAction({ kind: 'upload', status: 'pending', name: file.name });
    try {
      const urlRes = await api.getUploadUrl(projectId, {
        filename: file.name,
        mime_type: file.type,
        size_bytes: file.size,
        file_kind: 'other',
      });
      if (!urlRes.signed_url) throw new Error(urlRes.error || 'Storage not ready');
      const up = await fetch(urlRes.signed_url, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      });
      if (!up.ok) throw new Error('Upload failed');
      await api.confirmUpload(projectId, {
        storage_path: urlRes.storage_path,
        original_name: file.name,
        mime_type: file.type,
        size_bytes: file.size,
        file_kind: 'other',
      });
      closeFileDialog();
      toast.success(`Uploaded “${file.name}”`);
      refetchFiles();
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    } catch (err) {
      setFileAction({ kind: 'upload', status: 'error', name: file.name, message: err?.message || 'Upload failed' });
      toast.error(err?.message || 'Upload failed');
    } finally {
      fileActionBusy.current = false;
      e.target.value = '';
    }
  };

  const handleDownload = async (id) => {
    if (downloadLocks.current.has(id)) return;
    downloadLocks.current.add(id);setDownloadingIds([...downloadLocks.current]);
    let opened;
    try {
      opened=window.open('about:blank','_blank');
      if (!opened) throw new Error('Allow popups to open the download.');
      opened.opener=null;
      const res = await api.getDownloadUrl(projectId, id);
      if (!res?.url) throw new Error('Download link unavailable');
      const url = new URL(res.url, window.location.origin);
      if (!['http:','https:'].includes(url.protocol)) throw new Error('Invalid download link');
      opened.location.replace(url.href);
      toast.success('Download opened');
    } catch (e) {
      if(opened&&!opened.closed)opened.close();
      toast.error(e.message || 'Download failed');
    } finally {
      downloadLocks.current.delete(id);setDownloadingIds([...downloadLocks.current]);
    }
  };

  const handleDeleteFile = async () => {
    if (fileActionBusy.current || fileAction?.kind !== 'delete') return;
    const action = fileAction;
    fileActionBusy.current = true;
    setFileAction({ ...action, status: 'pending', message: undefined });
    try {
      await api.deleteFile(projectId, action.id);
      closeFileDialog();
      toast.success('File deleted');
      refetchFiles();
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
    } catch (error) {
      setFileAction({ ...action, status: 'error', message: error?.message || 'Delete failed' });
      toast.error(error?.message || 'Delete failed');
    } finally {
      fileActionBusy.current = false;
    }
  };

  const handleAddLink = async () => {
    if (!newLink.label.trim() || !newLink.url.trim() || linkBusy.current) return;
    linkBusy.current = true; setAddingLink(true);
    try {
      await api.createLink(projectId, newLink);
      toast.success(`Link “${newLink.label}” added`);
      setNewLink({ label: '', url: '', link_type: 'github', description: '' });
      refetchLinks();
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
    } catch (e) {
      toast.error(e?.message || 'Could not add link');
    } finally { linkBusy.current = false; setAddingLink(false); }
  };

  const handleAddTech = () => {
    const name = newTech.name.trim();
    if (!name || addTechMutation.isPending) return;
    const exists = (projectRes?.project?.technologies || []).some(
      (item) => (item.technology?.name || item.custom_name || '').trim().toLowerCase() === name.toLowerCase(),
    );
    if (exists) {
      toast.error(`“${name}” is already in the stack`);
      return;
    }
    addTechMutation.mutate({ name, usage_status: newTech.usage_status });
  };

  /* Derived */
  const ownershipMode = resolveProjectOwnership(p);
  const isPersonalProject = ownershipMode === 'solo';
  const isTeamProject = ownershipMode === 'team';
  const academics = useWorkspaceAcademics(projectId, user?.id, Boolean(p) && tab === 'team');
  const legacyViewNames = {'reports':'reports','attachments':'attachments','calendar':'calendar','releases':'releases','archived work items':'archived','backlog':'backlog','noticeboard':'noticeboard','timeline':'timeline','docs':'docs'};
  const extensionType = newWorkspaceView ? null : (['list','forms','timeline','docs','reports','attachments','calendar','releases','archived','backlog','noticeboard'].includes(tab) ? tab : (customView?.data?.catalog_key || legacyViewNames[customView?.title?.trim().toLowerCase()] || customView?.data?.view_type));
  const isOwner = p?.created_by === user?.id;
  const progress = progressRes?.progress;
  const rawTasks = tasksRes?.tasks || [];
  const archivedIds = new Set(workspaceItems.items.filter(r => r.kind === 'task_meta' && r.data?.archived === true).map(r => String(r.task_id)));
  const allTasks = rawTasks.filter(t => !archivedIds.has(String(t.id)));
  const members = useMemo(
    () => (p?.members || []).filter((m) => m.membership_status === 'active').map(m => {
      const academic = academics.data?.find(a => a.student_id === m.student_id);
      if (!academic) return m;
      const student = {...m.student};
      for (const field of ['branch','semester','session_year','academic_year']) {
        if (academic[field] != null && String(academic[field]).trim()) student[field] = academic[field];
      }
      return {...m, student};
    }),
    [p, academics.data],
  );
  const avatarByStudent = useMemo(() => {
    const map = new Map();
    for (const m of p?.members || []) {
      const url = extractAvatarUrl(m.student) || extractAvatarUrl(m);
      if (url && m.student_id) map.set(m.student_id, url);
    }
    return map;
  }, [p]);
  const avatarFor = (id, person) => extractAvatarUrl(person) || (id && avatarByStudent.get(id)) || (id && id === user?.id ? extractAvatarUrl(user) : '') || '';
  const isLeader = members.some((m) => m.student_id === user?.id && m.team_role === 'leader');
  // Matches the active-membership RLS rule in workspace_upgrade.sql.
  const canCreateWorkspaceItems = Boolean(user?.id && members.some((m) => m.student_id === user.id));
  const canMoveWorkspaceTask = (task) => isLeader || (task.status !== 'completed' &&
    Boolean(user?.id && (task.assigned_to === user.id || task.created_by === user.id)));

  const filteredTasks = useMemo(() => {
    return allTasks.filter((t) => {
      if (taskSearch) {
        const q = taskSearch.toLowerCase();
        if (!t.title?.toLowerCase().includes(q) && !t.description?.toLowerCase().includes(q)) return false;
      }
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (assigneeFilter !== 'all') {
        const assigneeId = t.assignee?.id ?? t.assigned_to;
        if (assigneeFilter === 'unassigned' ? Boolean(assigneeId) : assigneeId !== assigneeFilter) return false;
      }
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      return true;
    });
  }, [allTasks, taskSearch, priorityFilter, assigneeFilter, statusFilter]);

  const daysLeft = useMemo(() => {
    if (!p?.end_date) return null;
    return Math.ceil((new Date(p.end_date) - new Date()) / 86400000);
  }, [p]);

  const health = HEALTH[progress?.health] || HEALTH.on_track;

  const openTasks = allTasks.filter((t) => t.status !== 'completed');
  const overdueTasks = openTasks.filter(
    (t) => t.due_date && new Date(t.due_date) < new Date(new Date().toDateString()),
  );
  const unassignedTasks = openTasks.filter((t) => !(t.assignee?.id ?? t.assigned_to));
  const doneTasks = allTasks.filter((t) => t.status === 'completed').length;

  const memberWorkload = useMemo(() => {
    return members.map((m) => {
      const assigned = allTasks.filter((t) => (t.assignee?.id ?? t.assigned_to) === m.student_id);
      return {
        member: m,
        total: assigned.length,
        done: assigned.filter((t) => t.status === 'completed').length,
        inProgress: assigned.filter((t) => t.status === 'in_progress').length,
        blocked: assigned.filter((t) => t.status === 'blocked').length,
      };
    });
  }, [members, allTasks]);

  const totalFileSize = useMemo(
    () => (filesRes?.files || []).reduce((s, f) => s + (f.size_bytes || 0), 0),
    [filesRes],
  );

  const technologies = p?.technologies || [];
  const technologyStatuses = [...new Set(technologies.map((item) => item.usage_status).filter(Boolean))];
  const visibleTechnologies = technologies.filter((item) =>
    (!techStatus || item.usage_status === techStatus)
    && (item.technology?.name || item.custom_name || '').toLowerCase().includes(techSearch.trim().toLowerCase()),
  );
  const files = filesRes?.files || [];
  const visibleFiles = files.filter((file) =>
    (file.original_name || '').toLowerCase().includes(fileSearch.trim().toLowerCase()),
  );
  const links = linksRes?.links || [];
  const visibleLinks = links.filter((link) => !linkType || (link.link_type || 'other') === linkType);
  const activity = activityRes?.activity || [];
  const visibleActivity = activity.filter((event) =>
    [event.actor?.full_name, event.action?.replace(/[._]/g, ' '), event.metadata?.title]
      .filter(Boolean).join(' ').toLowerCase().includes(activitySearch.trim().toLowerCase()),
  );

  const counts = useMemo(
    () => ({
      overview: undefined,
      tasks: allTasks.length || 0,
      team: members.length || 0,
      tech: (p?.technologies || []).length || 0,
      files: (filesRes?.files || []).length || 0,
      links: (linksRes?.links || []).length || 0,
      activity: (activityRes?.activity || []).length || 0,
    }),
    [allTasks.length, members.length, p, filesRes, linksRes, activityRes],
  );

  useLayoutEffect(() => {
    function resetScroll() {
      window.scrollTo({ top: 0, behavior: 'instant' });
      for (let parent = workspaceRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop !== 0) parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, [projectId]);

  /* Loading / Not found */
  if (isLoading) {
    return (
      <div ref={workspaceRef} className="project-workspace w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8" aria-busy="true">
        <style>{workspaceStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb items={[{ label: 'Projects', to: '/app/projects', icon: FolderKanban }, { label: 'Loading…', icon: FileText }]} />
        </div>
        <div className={cn(card, 'h-52 animate-pulse bg-zinc-100 dark:bg-zinc-800')} />
        <div className="workspace-desktop-stats">
          <div className="h-14 animate-pulse rounded-full border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800" />
        </div>
      </div>
    );
  }

  if (!p) {
    return (
      <div ref={workspaceRef} className="project-workspace w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
        <style>{workspaceStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb items={[{ label: 'Projects', to: '/app/projects', icon: FolderKanban }, { label: 'Not found', icon: AlertCircle }]} />
        </div>
        <div className={cn(card, 'mx-auto max-w-xl p-6 text-center sm:p-10')}>
          <div className={cn(iconBox, 'mx-auto h-12 w-12')}>
            <AlertCircle size={22} className={ICON.red} />
          </div>
          <h1 className="mt-4 text-base font-bold text-zinc-950 dark:text-white">Project not found</h1>
          <p className={cn('mt-2 text-sm', muted)}>You may no longer have access.</p>
          <Link to="/app/projects" className={cn(primaryButton, 'mt-5')}>
            <ArrowLeft size={16} /> Back to projects
          </Link>
        </div>
      </div>
    );
  }

  /* ───────────── derived render values ───────────── */

  const projectStatus = getProjectStatus(p.status, p.visibility);
  const workspaceReviewMode = getWorkspaceReviewMode(p);
  const facultyReviewEnabled = workspaceReviewMode === 'faculty';
  const isRejected = projectStatus.key === 'rejected';
  const isApproved = ['approved', 'accepted'].includes(projectStatus.key);
  const isChangesRequested = projectStatus.key === 'changes_requested';
  const isInReview = ['submitted', 'under_review'].includes(projectStatus.key);
  const approvalPending = Boolean(p.approval_requested_at) && !isApproved && !isRejected && !isChangesRequested;
  const canRequestApproval = facultyReviewEnabled && (isOwner || isLeader) && ['draft', 'changes_requested', 'rejected'].includes(projectStatus.key) && !approvalPending;
  const facultyFeedback = facultyReviewEnabled ? getProjectFeedback(p) : '';
  const reviewedAt = facultyReviewEnabled ? p.faculty_review?.reviewed_at || p.reviewed_at || null : null;
  const codeCopied = Boolean(p.project_code && copiedKey === 'project-code');
  const ownership = getOwnershipInfo(ownershipMode);
  const access = getVisibilityInfo(p.visibility, ownershipMode);
  const displayedWorkload = isPersonalProject ? memberWorkload.filter(({member}) => member.student_id === p.created_by || (!p.created_by && member.team_role === 'leader')) : memberWorkload;
  const taskPercent = Math.min(100, Math.max(0, Number(progress?.task_progress) || 0));
  const progressComplete = taskPercent >= 100;
  const progressBarTone = progressComplete ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-[#3D5875] dark:bg-[#6885A5]';

  const approvalMessage = isRejected
    ? 'Your project was rejected by faculty. Read the feedback below, make the needed updates, then resubmit for review.'
    : isApproved
      ? 'Your project is approved by faculty.'
      : isChangesRequested
        ? 'Faculty requested changes. Update your project and resubmit for review.'
        : approvalPending
          ? 'Approval request sent. Waiting for faculty to review it.'
          : isInReview
            ? 'Project submitted. Faculty is reviewing it.'
            : projectStatus.key === 'awaiting_members'
              ? (isPersonalProject ? 'Project setup is awaiting completion.' : 'Waiting for your team members to join before approval can be requested.')
              : projectStatus.key === 'draft'
                ? 'Request approval from faculty when your project is ready.'
                : `Current project status: ${projectStatus.label}.`;

  const approvalIcon = isRejected ? AlertCircle : isApproved ? BadgeCheck : isChangesRequested ? AlertTriangle : approvalPending || isInReview ? Hourglass : ShieldCheck;
  const approvalIconTone = isRejected ? ICON.red : isApproved ? ICON.emerald : isChangesRequested || approvalPending || isInReview ? ICON.amber : ICON.neutral;
  const ApprovalIcon = approvalIcon;

  const metricItems = [
    isPersonalProject ? { icon: UserCircle, label: 'Ownership', value: 'Personal', hint: 'Personal workspace', tone: 'violet', filled: true } : { icon: Users, label: 'Members', value: members.length, hint: `${members.filter((m) => m.team_role === 'leader').length} leader`, tone: 'emerald', filled: members.length > 0 },
    { icon: CheckSquare, label: 'Tasks', value: allTasks.length, hint: `${doneTasks} done`, tone: 'sky', filled: (allTasks.length) > 0 },
    { icon: Target, label: 'Progress', value: `${progress?.task_progress ?? 0}%`, hint: `${progress?.completed_milestones || 0}/${progress?.total_milestones || 0} milestones`, tone: 'violet', filled: (progress?.task_progress ?? 0) > 0 },
    {
      icon: CalendarDays,
      label: 'Deadline',
      value: daysLeft === null ? '—' : daysLeft < 0 ? `${Math.abs(daysLeft)}d over` : `${daysLeft}d left`,
      hint: p.end_date ? formatDate(p.end_date) : 'No end date',
      tone: daysLeft !== null && daysLeft < 0 ? 'red' : 'amber',
      filled: daysLeft !== null,
      valueClass: daysLeft !== null && daysLeft < 0 ? 'text-rose-600 dark:text-rose-400' : daysLeft !== null && daysLeft <= 7 ? 'text-amber-600 dark:text-amber-400' : '',
    },
  ];

  const taskStatCards = [
    { icon: ListChecks, label: 'Open', value: openTasks.length, hint: 'Not completed yet', tone: 'sky', filled: openTasks.length > 0 },
    { icon: Clock, label: 'Due', value: overdueTasks.length, hint: overdueTasks.length ? 'Overdue tasks' : 'Nothing overdue', tone: 'red', filled: overdueTasks.length > 0, valueClass: overdueTasks.length ? 'text-rose-600 dark:text-rose-400' : '' },
    { icon: UserPlus, label: 'Assign', value: unassignedTasks.length, hint: unassignedTasks.length ? 'Need an assignee' : 'All assigned', tone: 'amber', filled: unassignedTasks.length > 0 },
    { icon: CheckCircle2, label: 'Done', value: doneTasks, hint: 'Completed tasks', tone: 'emerald', filled: (doneTasks) > 0 },
  ];

  const activityIcon = (action = '') => {
    const a = action.toLowerCase();
    if (a.includes('task')) return { Icon: CheckSquare, tone: 'emerald' };
    if (a.includes('file') || a.includes('upload')) return { Icon: FileText, tone: 'amber' };
    if (a.includes('link')) return { Icon: Link2, tone: 'violet' };
    if (a.includes('member') || a.includes('join')) return { Icon: Users, tone: 'sky' };
    if (a.includes('review') || a.includes('approv') || a.includes('reject')) return { Icon: ShieldCheck, tone: 'orange' };
    if (a.includes('tech')) return { Icon: Code2, tone: 'sky' };
    return { Icon: Activity, tone: 'sky' };
  };

  /* ───────────────────────── RENDER ───────────────────────── */

  return (
    <div ref={workspaceRef} className="project-workspace w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-8">
      <style>{workspaceStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb
          items={[
            { label: 'Projects', to: '/app/projects', icon: FolderKanban },
            { label: p.title, icon: FileText },
          ]}
        />
      </div>

      {/* ═════════ Project hero ═════════ */}
      <section className={cn(card, 'workspace-hero overflow-hidden', workspaceThemes[workspaceItems.items.find(r => r.kind === 'theme')?.data?.preset] || '')}>
        <div className="workspace-hero-head p-4 sm:p-6">
          <div className="workspace-hero-identity min-w-0">
            <div className="workspace-hero-controls flex items-center gap-2.5">
            <Link to="/app/projects" aria-label="Back to projects" title="Back to projects" className={cn(iconButton, 'workspace-hero-back h-10 w-10 sm:h-11 sm:w-11')}>
              <ArrowLeft size={17} />
            </Link>
            <span className={cn(
              'workspace-hero-icon inline-flex shrink-0 items-center justify-center rounded-full',
              ownership.tone === 'yellow'
                ? 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-300'
                : ownership.tone === 'violet'
                  ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300'
                  : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
            )}>
              <FolderKanban size={21} />
            </span>
            </div>
            <div className="workspace-hero-copy min-w-0">
              <h1 className="workspace-hero-title font-semibold text-zinc-950 dark:text-white">{p.title}</h1>
              {p.project_code && (
                <div className="workspace-hero-code">
                  <Hash size={12} className={ICON.violet} />
                  <span className="min-w-0 break-all font-mono text-[11px] font-medium leading-4 text-zinc-500 dark:text-zinc-400 sm:text-xs">{p.project_code}</span>
                  <button
                    type="button"
                    onClick={() => copyText('project-code', p.project_code)}
                    aria-label={codeCopied ? 'Project code copied' : 'Copy project code'}
                    title={codeCopied ? 'Copied' : 'Copy project ID'}
                    className={cn(iconButton, 'workspace-code-copy h-8 shrink-0',codeCopied?'w-auto px-2 gap-1':'w-8')}
                  >
                    {codeCopied ? <><Check size={12} className={ICON.emerald}/><span className="text-xs text-emerald-600">Copied</span></> : <Copy size={12}/>}
                  </button>
                  <span role="status" className="sr-only">{codeCopied ? 'Project code copied' : ''}</span>
                </div>
              )}
            </div>
          </div>

          <div className="workspace-hero-details min-w-0 space-y-3">
            <div className="workspace-hero-meta" aria-label="Project information">
              <Pill tone={health.tone} icon={health.label === 'Completed' ? CheckCircle2 : undefined} className="justify-start text-left">
                <span className="inline-flex items-center gap-1.5">
                  {health.label !== 'Completed' && <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', health.dot)} />}
                  {health.label}
                </span>
              </Pill>
              <Pill tone={ownership.tone} icon={ownership.icon} className="justify-start text-left">{ownership.label}</Pill>
              {access && <Pill tone={access.tone} icon={access.icon} className="justify-start text-left">{access.label}</Pill>}
              {projectStatus.key && projectStatus.label !== access?.label && <Pill tone={projectStatus.tone} icon={projectStatus.icon} className="justify-start text-left">{projectStatus.label}</Pill>}
              <Pill tone="sky" icon={GraduationCap} className="justify-start text-left">
                <span className="capitalize">{String(p.project_type || p.category?.name || 'Project').replace(/_/g, ' ')}</span>
              </Pill>
              {p.stage && (
                <Pill tone="gray" icon={Layers} className="justify-start text-left">
                  <span className="capitalize">{String(p.stage).replace(/_/g, ' ')}</span>
                </Pill>
              )}
            </div>

            {p.short_description && (
              <WorkspaceDisclosure className="workspace-description group" triggerClassName="workspace-disclosure-trigger flex cursor-pointer list-none items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100" trigger={<> <FileText size={16} className={ICON.sky}/>
                  <span className="min-w-0 flex-1">Project description</span>
                   </>}> 
                <div className="workspace-description-body">
                  <p className={cn('whitespace-pre-wrap text-sm leading-6', muted)}>{p.short_description}</p>
                </div>
              </WorkspaceDisclosure>
            )}

            {(p.start_date || p.end_date) && (
              <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-zinc-100 pt-3 text-xs dark:border-zinc-700/60 sm:text-sm">
                {p.start_date && (
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays size={14} className={ICON.sky} />
                    <span className={muted}>Start</span>
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">{formatDate(p.start_date)}</span>
                  </span>
                )}
                {p.end_date && (
                  <span className="inline-flex items-center gap-2">
                    <Flag size={14} className={daysLeft < 0 ? ICON.red : ICON.amber} />
                    <span className={muted}>Deadline</span>
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">{formatDate(p.end_date)}</span>
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="workspace-hero-actions min-w-0">
            {(isOwner || isLeader) && ['draft', 'awaiting_members', 'changes_requested', 'rejected', 'approved', 'accepted'].includes(normalizeKey(p.status)) && (
              <Link to={`/app/projects/${p.id}/setup`} className={cn(secondaryButton, 'w-full min-h-10')}>
                <PencilLine size={15} className={ICON.violet} />
                {isRejected || isChangesRequested ? 'Edit & fix project' : isApproved ? 'Edit project' : 'Edit setup'}
              </Link>
            )}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              aria-busy={refreshing}
              aria-label={refreshing ? 'Refreshing workspace' : 'Refresh workspace'}
              className={cn(secondaryButton, 'workspace-hero-refresh')}
            >
              <span className="workspace-refresh-glyph">
                {refreshing ? <RunningRabbit size={26} eyeColor="var(--rf-workspace-refresh-eye)"/> : <RefreshCw size={17}/>}
              </span>
              <span className="workspace-refresh-label" aria-live="polite">{refreshing ? 'Refreshing…' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Top stats: desktop only */}
        <WorkspaceMetricStrip items={metricItems} label="Project metrics" />

        {/* Overall project progress — kept visible on mobile. */}
        <div className="border-t border-zinc-100 px-4 py-4 dark:border-zinc-700/60 sm:px-6 sm:py-5">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <span className={cn(
                'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                progressComplete ? 'bg-emerald-50 dark:bg-emerald-500/15' : 'bg-zinc-100 dark:bg-zinc-800',
              )}>
                {progressComplete ? <CheckCircle2 size={19} className={ICON.emerald} /> : <TrendingUp size={18} className={ICON.violet} />}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-snug text-zinc-950 dark:text-white">Overall progress</p>
                <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                  {doneTasks} of {allTasks.length} tasks complete
                  {(progress?.total_milestones || 0) > 0 && (
                    <> · {progress?.completed_milestones || 0}/{progress?.total_milestones || 0} milestones</>
                  )}
                </p>
              </div>
            </div>
            <span className={cn('text-xl font-bold leading-none tabular-nums sm:text-2xl', progressComplete ? ICON.emerald : 'text-zinc-950 dark:text-white')}>{taskPercent}%</span>
          </div>
          <div className="mt-3">
            <ProgressBar value={taskPercent} barClass={progressBarTone} />
          </div>
          <div className="mt-3.5 workspace-desktop-legend">
            <TaskStatusBar tasks={allTasks} showLegend />
          </div>
        </div>

        {/* Open / Due / Assign / Done */}
        <WorkspaceMetricStrip items={taskStatCards} label="Task metrics" />
      </section>

      {/* ═════════ Visibility-specific workspace status ═════════ */}
      {facultyReviewEnabled ? (
      <section aria-label="Faculty review and approval status" className={cn(card, 'p-4 sm:p-5')}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <span className={cn(iconBox, 'h-11 w-11')}>
              <ApprovalIcon size={20} className={approvalIconTone} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-zinc-950 dark:text-white">Faculty Review &amp; Approval</h2>
                <Pill tone={projectStatus.tone} icon={projectStatus.icon}>{projectStatus.label}</Pill>
                {approvalPending && <Pill tone="amber" icon={Hourglass}>Approval Pending</Pill>}
              </div>
              <p
                className={cn(
                  'mt-1 text-xs leading-5 sm:text-sm',
                  isRejected
                    ? 'font-semibold text-rose-600 dark:text-rose-400'
                    : isApproved
                      ? 'font-medium text-emerald-700 dark:text-emerald-300'
                      : muted,
                )}
              >
                {approvalMessage}
              </p>
            </div>
          </div>

          {canRequestApproval && (
            <button
              type="button"
              onClick={() => requestApprovalMutation.mutate()}
              disabled={requestApprovalMutation.isPending}
              className={cn(primaryButton, 'w-full sm:ml-auto sm:w-auto')}
            >
              {requestApprovalMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <SendHorizonal size={16} />}
              <span>{requestApprovalMutation.isPending
                ? (isRejected || isChangesRequested ? 'Resubmitting…' : 'Requesting…')
                : (isRejected || isChangesRequested ? 'Resubmit for review' : 'Request for Approval')}</span>
            </button>
          )}
        </div>

        {(facultyFeedback || reviewedAt) && (
          <div
            className={cn(
              panelRadius,
              'mt-4 border p-4 sm:p-5',
              isRejected
                ? 'border-rose-200 bg-rose-50/70 dark:border-rose-500/30 dark:bg-rose-500/10'
                : 'border-zinc-200 bg-zinc-50 dark:border-zinc-700/60 dark:bg-zinc-800/70',
            )}
          >
            {facultyFeedback && (
              <>
                <p className={cn('flex items-center gap-2 text-sm font-bold', isRejected ? 'text-rose-700 dark:text-rose-300' : 'text-zinc-900 dark:text-zinc-100')}>
                  <MessageSquare size={16} />
                  <span>{isRejected ? 'Rejection Reason & Faculty Feedback' : 'Faculty Message'}</span>
                </p>
                <p className={cn('mt-2 whitespace-pre-wrap text-sm leading-6', isRejected ? 'text-rose-800 dark:text-rose-200' : 'text-zinc-700 dark:text-zinc-200')}>
                  {facultyFeedback}
                </p>
              </>
            )}
            {reviewedAt && (
              <p className={cn('text-xs', facultyFeedback && 'mt-2.5', muted)}>Reviewed on {formatDate(reviewedAt)}</p>
            )}
          </div>
        )}
      </section>
      ) : <WorkspaceAccessCard mode={workspaceReviewMode} />}

      {/* ═════════ Sidebar + content ═════════ */}
      <div className="workspace-layout grid gap-3 sm:gap-5" data-sidebar-collapsed={sidebarCollapsed?'true':'false'}>
        <aside ref={node=>{workspaceAsideRef.current=node;if(node)node.inert=sidebarCollapsed;}} id={sidebarId} aria-hidden={sidebarCollapsed||undefined} className="workspace-sidebar min-w-0 max-sm:!hidden">
          <div className="workspace-sidebar-inner no-scrollbar sticky top-24 max-h-[calc(100vh-7rem)] space-y-5 overflow-y-auto pb-2">
            <div className={cn(card, 'p-3')}>
              <WorkspaceSidebar
                activeTab={tab}
                onSelect={setTab}
                counts={counts}
                projectCode={p.project_code}
                status={p.status}
                visibility={p.visibility}
                ownershipMode={ownershipMode}
                isOwner={isOwner}
                isLeader={isLeader}
                memberCount={members.length}
                onCopyCode={() => copyText('project-code', p.project_code)}
                codeCopied={codeCopied}
                sidebarToggle={<WorkspaceSidebarToggle expanded={!sidebarCollapsed} controls={sidebarId} onToggle={toggleSidebar} buttonRef={collapseSidebarRef}/>}
              />
            </div>
          </div>
        </aside>

        <div className="workspace-content min-w-0 space-y-3 sm:space-y-5">
          <div className="workspace-quick-nav-shell">
            <div className="workspace-quick-nav-inner">
            <WorkspaceSidebarToggle expanded={!sidebarCollapsed} controls={sidebarId} onToggle={toggleSidebar} buttonRef={expandSidebarRef} withLabel/>
            <nav aria-label="Project sections" className="workspace-quick-nav no-scrollbar min-w-0 items-center gap-1 overflow-x-auto rounded-[22px] border border-zinc-200 bg-white p-1.5 dark:border-zinc-700 dark:bg-zinc-900">
            {ownershipNav(ALL_NAV_ITEMS, ownershipMode).map(({id,label,icon: Icon}) => <button key={id} type="button" aria-current={tab===id?'page':undefined} aria-label={label} onClick={()=>setTab(id)} className={cn('flex min-h-11 shrink-0 items-center justify-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap',tab===id?'bg-zinc-100 text-zinc-950 dark:bg-zinc-700 dark:text-white':'text-zinc-500 dark:text-zinc-400')}><Icon size={17}/><span>{label==='Technologies'?'Tech':label}</span></button>)}
            </nav>
            </div>
          </div>
          {/* Original WorkspaceTopNav styling with responsive, animated view picker. */}
          <ProjectWorkspaceView
            key={`${projectId}-${user?.id || 'anonymous'}`}
            tab={tab}
            onSelect={setTab}
            store={workspaceItems}
            personal={privateWorkspace}
            isLeader={isLeader}
            canCreateShared={canCreateWorkspaceItems}
            projectName={p.title}
            members={members}
            taskBusy={createTaskMutation.isPending}
            onCreateTask={(data) => createTaskMutation.mutateAsync(data)}
          />
          {newWorkspaceView && (
            <ProjectWorkspaceViewContent
              key={tab}
              row={customView}
              store={workspaceItems}
              personal={privateWorkspace}
              project={p}
              tasks={allTasks}
              tasksReady={Boolean(tasksRes)}
              tasksFailed={tasksFailed}
              members={members}
              files={files}
              filesReady={Boolean(filesRes)}
              filesFailed={filesFailed}
              activity={activity}
              activityReady={Boolean(activityRes)}
              activityFailed={activityFailed}
              isLeader={isLeader}
              canCreateShared={canCreateWorkspaceItems}
              onOpenTask={setSelectedTaskId}
              onMoveTask={(task, status) => updateTaskMutation.mutateAsync({ taskId: task.id, data: taskMovePayload(task, status, user?.id) })}
              canMoveTask={canMoveWorkspaceTask}
              canEditTask={(task) => isLeader || task.assigned_to === user?.id || task.created_by === user?.id}
              onNavigate={setTab}
              onDownload={handleDownload}
              downloadingIds={downloadingIds}
              onDirtyChange={setWorkspaceDirty}
            />
          )}
          {extensionType && <WorkspaceExtraView key={tab} type={extensionType} title={customView?.title} store={workspaceItems} tasks={extensionType === 'archived' ? rawTasks : allTasks} members={members} isLeader={isLeader} onOpen={setSelectedTaskId} onCreate={(data) => createTaskMutation.mutateAsync(data)} filter={customView?.data?.status_filter || 'all'} failed={tasksFailed} />}
          {tab.startsWith('view-') && !newWorkspaceView && !extensionType && (
            <div className="rf-ws-surface rounded-[28px] border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900 sm:rounded-[34px] sm:p-5" role="status">
              <p className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
                {workspaceItems.isLoading || workspaceItems.isFetching ? <><span aria-hidden="true" className="inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-zinc-300 border-r-transparent dark:border-zinc-600 dark:border-r-transparent"/>Loading view…</> : 'View unavailable. Select another view.'}
              </p>
            </div>
          )}

          {/* ═══════════════ OVERVIEW ═══════════════ */}
          {tab === 'overview' && (
            <div className="space-y-3 sm:space-y-5">
              <div className="workspace-overview grid items-stretch gap-3 sm:gap-5">
                <WorkspaceClock startDate={p.start_date} endDate={p.end_date} openTasks={openTasks} tasksReady={Boolean(tasksRes)} />
                <WorkspaceBarChart
                  title="Upcoming deadlines"
                  description="Open tasks grouped by due date."
                  icon={CalendarDays}
                  tone="sky"
                  rows={tasksRes && openTasks.length ? deadlineChartRows(openTasks) : []}
                  emptyText={tasksFailed ? 'Could not load tasks.' : tasksRes ? 'No open tasks to schedule.' : 'Loading tasks…'}
                />
              </div>
              <WorkspaceBarChart
                title="Task status breakdown"
                description="Every project task by status."
                icon={Activity}
                tone="emerald"
                rows={tasksRes && allTasks.length ? getTaskStatusSegments(allTasks).map(({ id, label, count, fill }) => ({
                  id, label, value: count, fill, detail: `${count} of ${allTasks.length} project tasks`,
                })) : []}
                emptyText={tasksFailed ? 'Could not load tasks.' : tasksRes ? 'No project tasks yet.' : 'Loading tasks…'}
              />
            </div>
          )}

          {/* ═══════════════ TASKS ═══════════════ */}
          {tab === 'tasks' && (
            <div className="space-y-3 sm:space-y-5">
              <SectionCard title="New task" description="Add work to the board." icon={Plus} tone="emerald">
                <div className={cn('workspace-task-composer grid items-end gap-3', isLeader && 'has-assignment')}>
                  <div className="workspace-task-title min-w-0">
                    <label htmlFor="workspace-task-title" className={fieldLabel}>Task title</label>
                    <input
                      id="workspace-task-title"
                      className={workspaceField}
                      placeholder="What needs to be done?"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                    />
                  </div>
                  {isLeader && (
                    <>
                      <div className="min-w-0">
                        <label htmlFor="workspace-task-assignee" className={fieldLabel}>Assign to</label>
                        <Select id="workspace-task-assignee" value={newTaskAssignee} onChange={(e) => setNewTaskAssignee(e.target.value)}>
                          <option value="">Unassigned</option>
                          {members.map((m) => (
                            <option key={m.student_id} value={m.student_id}>{m.student?.full_name || 'Member'}</option>
                          ))}
                        </Select>
                      </div>
                      <div className="min-w-0">
                        <label htmlFor="workspace-task-priority" className={fieldLabel}>Priority</label>
                        <Select id="workspace-task-priority" value={newTaskPriority} onChange={(e) => setNewTaskPriority(e.target.value)}>
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="urgent">Urgent</option>
                        </Select>
                      </div>
                    </>
                  )}
                  <button
                    type="button"
                    disabled={!newTaskTitle.trim() || createTaskMutation.isPending}
                    onClick={() =>
                      createTaskMutation.mutate({
                        title: newTaskTitle.trim(),
                        priority: newTaskPriority,
                        assigned_to: newTaskAssignee || undefined,
                      })
                    }
                    className={cn(primaryButton, 'workspace-composer-action w-full whitespace-nowrap')}
                  >
                    {createTaskMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                    {createTaskMutation.isPending ? 'Creating…' : isLeader && newTaskAssignee ? 'Create & assign' : 'Create task'}
                  </button>
                </div>
              </SectionCard>

              <SectionCard
                title="Search & filter tasks"
                description={`${filteredTasks.length} of ${allTasks.length} tasks`}
                icon={Search}
                tone="sky"
                action={
                  (taskSearch || priorityFilter !== 'all' || assigneeFilter !== 'all' || statusFilter !== 'all' || focusedColumn !== 'all') ? (
                    <button
                      type="button"
                      className={cn(secondaryButton, 'min-h-9 px-3.5 text-xs')}
                      onClick={() => {
                        setTaskSearch('');
                        setPriorityFilter('all');
                        setAssigneeFilter('all');
                        setStatusFilter('all');
                        setFocusedColumn('all');
                      }}
                    >
                      <X size={14} /> Clear filters
                    </button>
                  ) : null
                }
              >
                <div aria-label="Task filters" role="group">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    {user?.id && (
                      <button
                        type="button"
                        aria-pressed={assigneeFilter === user.id}
                        onClick={() => setAssigneeFilter(assigneeFilter === user.id ? 'all' : user.id)}
                        className={cn(buttonBase, focus, assigneeFilter === user.id ? selectedButton : neutralButton)}
                      >
                        <UserCircle size={16} className={assigneeFilter === user.id ? '' : ICON.violet} /> My tasks
                      </button>
                    )}
                    <button
                      type="button"
                      aria-pressed={assigneeFilter === 'unassigned'}
                      onClick={() => setAssigneeFilter(assigneeFilter === 'unassigned' ? 'all' : 'unassigned')}
                      className={cn(buttonBase, focus, assigneeFilter === 'unassigned' ? selectedButton : neutralButton)}
                    >
                      <UserPlus size={16} className={assigneeFilter === 'unassigned' ? '' : ICON.amber} /> Unassigned
                    </button>
                  </div>
                  <div className="workspace-task-filters grid items-center gap-2.5">
                    <WorkspaceSearch
                      label="Search tasks"
                      placeholder="Search tasks…"
                      value={taskSearch}
                      onChange={(event) => setTaskSearch(event.target.value)}
                      className="workspace-task-search"
                    />
                    <Select aria-label="Filter by priority" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
                      <option value="all">All priorities</option>
                      <option value="urgent">Urgent</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </Select>
                    <Select aria-label="Filter by assignee" value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)}>
                      <option value="all">Anyone</option>
                      <option value="unassigned">Unassigned</option>
                      {user?.id && !members.some((member) => member.student_id === user.id) && <option value={user.id}>Me</option>}
                      {members.map((m) => (
                        <option key={m.student_id} value={m.student_id}>{m.student?.full_name || 'Member'}</option>
                      ))}
                    </Select>
                    <Select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                      <option value="all">All statuses</option>
                      {KANBAN.map((c) => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </Select>
                  </div>
                  <p className="sr-only" aria-live="polite">{filteredTasks.length} of {allTasks.length} tasks</p>
                </div>
              </SectionCard>

              {/* Status navigation */}
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => setFocusedColumn('all')}
                  aria-pressed={focusedColumn === 'all'}
                  className={cn(buttonBase, focus, 'shrink-0', focusedColumn === 'all' ? selectedButton : neutralButton)}
                >
                  All
                  <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums', focusedColumn === 'all' ? 'bg-white/20' : 'bg-zinc-100 dark:bg-zinc-700')}>
                    {filteredTasks.length}
                  </span>
                </button>
                {KANBAN.map((col) => {
                  const n = filteredTasks.filter((t) => t.status === col.id).length;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => setFocusedColumn(col.id)}
                      aria-pressed={focusedColumn === col.id}
                      className={cn(buttonBase, focus, 'shrink-0', focusedColumn === col.id ? selectedButton : neutralButton)}
                    >
                      <span className={cn('h-2 w-2 rounded-full', col.accent)} />
                      {col.label}
                      <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums', focusedColumn === col.id ? 'bg-white/20' : 'bg-zinc-100 dark:bg-zinc-700')}>
                        {n}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Kanban board */}
              <div className={cn('grid gap-3 sm:gap-4', focusedColumn === 'all' ? 'workspace-board' : 'grid-cols-1')}>
                {KANBAN.filter((col) => focusedColumn === 'all' || focusedColumn === col.id).map((col) => {
                  const colTasks = filteredTasks.filter((t) => t.status === col.id);
                  const ColIcon = COLUMN_ICON[col.id];
                  return (
                    <div
                      key={col.id}
                      className={cn(cardRadius, 'flex min-h-[240px] min-w-0 flex-col border bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-zinc-900 sm:min-h-[300px]', COLUMN_BORDER[col.id])}
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-zinc-100 px-3.5 py-3 dark:border-zinc-700/60">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className={cn(iconBox, 'h-9 w-9')}>
                            <ColIcon size={16} className={ICON[col.tone]} />
                          </span>
                          <div className="min-w-0">
                            <h3 className="truncate text-xs font-bold uppercase tracking-wide text-zinc-800 dark:text-zinc-100">{col.label}</h3>
                            <p className={cn('text-[10px] font-medium', muted)}>
                              {colTasks.length} {colTasks.length === 1 ? 'task' : 'tasks'}
                            </p>
                          </div>
                        </div>
                        <span className={cn('inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-bold tabular-nums', neutralBadge)}>
                          {colTasks.length}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col gap-2.5 p-2.5">
                        {colTasks.map((t) => {
                          const pr = PRIORITY[t.priority] || PRIORITY.medium;
                          const due = relativeDue(t.due_date);
                          const pendingUpdate = updateTaskMutation.isPending && updateTaskMutation.variables?.taskId === t.id
                            ? updateTaskMutation.variables.data
                            : null;
                          const assigning = pendingUpdate && !pendingUpdate.status && 'assigned_to' in pendingUpdate;
                          const menuOpen = assignMenuTaskId === t.id;
                          /* Completed tasks can only be re-opened by the group leader */
                          const canMove = isLeader || (col.id !== 'completed' && (t.assigned_to === user?.id || t.created_by === user?.id));
                          return (
                            <div
                              key={t.id}
                              className={cn(
                                insetCardRadius,
                                'relative border p-3.5',
                                menuOpen
                                  ? 'z-10 border-zinc-400 bg-white shadow-lg ring-4 ring-zinc-500/10 dark:border-zinc-500 dark:bg-zinc-800'
                                  : cn(insetSurface),
                              )}
                            >
                              <div className="flex items-start justify-between gap-2 border-b border-zinc-200/80 pb-2.5 dark:border-zinc-700/60">
                                <button type="button" onClick={() => setSelectedTaskId(t.id)} className="break-words text-left text-sm font-bold leading-snug text-zinc-950 hover:underline dark:text-white">{t.title}</button>
                                <Pill tone={pr.tone} className="shrink-0 px-2 py-0.5 text-[10px] uppercase">{pr.label}</Pill>
                              </div>
                              {t.description && <p className={cn('mt-2 line-clamp-2 text-xs leading-5', muted)}>{t.description}</p>}
                              {due && (
                                <div className="mt-2">
                                  <Pill tone={due.tone} icon={Clock} className="px-2.5 py-0.5 text-[10px]">{due.text}</Pill>
                                </div>
                              )}
                              <div className="mt-3 flex flex-col gap-2">
                                <div className="flex min-w-0 items-center gap-2">
                                  {t.assignee ? (
                                    <>
                                      <Avatar name={t.assignee.full_name} src={avatarFor(t.assignee.id ?? t.assigned_to, t.assignee)} size={24} />
                                      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t.assignee.full_name}</span>
                                    </>
                                  ) : (
                                    <>
                                      <span className={cn(iconBox, 'h-6 w-6')}><UserPlus size={12} className={EMPTY_ICON} /></span>
                                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-400">Unassigned</span>
                                    </>
                                  )}
                                </div>
                                {isLeader && (
                                  <button
                                    type="button"
                                    onClick={() => setAssignMenuTaskId((id) => (id === t.id ? null : t.id))}
                                    disabled={updateTaskMutation.isPending}
                                    aria-expanded={menuOpen}
                                    aria-busy={Boolean(assigning)}
                                    className={cn(buttonBase, focus, menuOpen ? selectedButton : neutralButton, 'min-h-9 w-full px-3.5 text-xs')}
                                  >
                                    {assigning ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
                                    {assigning ? 'Assigning…' : t.assignee ? 'Reassign' : 'Assign'}
                                  </button>
                                )}
                              </div>

                              {/* Assign panel */}
                              {isLeader && menuOpen && (
                                <div className="mt-3 rounded-[24px] border border-zinc-200 bg-zinc-50/80 p-1.5 dark:border-zinc-700/60 dark:bg-zinc-900/60">
                                  <div className="mb-1 flex items-center justify-between px-2 py-1">
                                    <span className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400">Assign to</span>
                                    <button type="button" aria-label="Close assignment options" className={cn(iconButton, 'h-7 w-7')} onClick={() => setAssignMenuTaskId(null)}>
                                      <X size={12} className="text-zinc-400" />
                                    </button>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => updateTaskMutation.mutate({ taskId: t.id, data: { assigned_to: null } })}
                                    disabled={updateTaskMutation.isPending}
                                    className={cn(buttonBase, focus, 'min-h-10 w-full justify-start border border-transparent px-2.5 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800')}
                                  >
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-200 text-[10px] dark:bg-zinc-700">—</span>
                                    Unassigned
                                    {assigning && pendingUpdate.assigned_to === null && <Loader2 size={14} className="ml-auto animate-spin" />}
                                  </button>
                                  {members.map((m) => (
                                    <button
                                      key={m.student_id}
                                      type="button"
                                      onClick={() => updateTaskMutation.mutate({ taskId: t.id, data: { assigned_to: m.student_id } })}
                                      disabled={updateTaskMutation.isPending}
                                      className={cn(buttonBase, focus, 'min-h-10 w-full justify-start border border-transparent px-2.5 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800')}
                                    >
                                      <Avatar name={m.student?.full_name} src={avatarFor(m.student_id, m.student)} size={24} />
                                      <span className="truncate">{m.student?.full_name || 'Member'}</span>
                                      {assigning && pendingUpdate.assigned_to === m.student_id ? (
                                        <Loader2 size={14} className="ml-auto animate-spin" />
                                      ) : t.assignee?.id === m.student_id && (
                                        <CheckCircle2 size={13} className={cn('ml-auto', ICON.emerald)} />
                                      )}
                                    </button>
                                  ))}
                                </div>
                              )}

                              {canMove && (
                                <div className="mt-3 border-t border-zinc-200/80 pt-2.5 dark:border-zinc-700/60">
                                  <p className={cn('mb-1.5 text-[10px] font-semibold uppercase tracking-wide', muted)}>Move to</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {KANBAN.filter((status) => status.id !== col.id).map((status) => {
                                      const { icon: StatusIcon, tone } = TASK_STATUS_STYLE[status.id];
                                      const moving = pendingUpdate?.status === status.id;
                                      return (
                                        <button
                                          key={status.id}
                                          type="button"
                                          aria-label={`Move to ${status.label}`}
                                          aria-busy={moving}
                                          disabled={updateTaskMutation.isPending}
                                          onClick={() => updateTaskMutation.mutate({ taskId: t.id, data: taskMovePayload(t, status.id, user?.id) })}
                                          className={cn(buttonBase, focus, neutralButton, 'min-h-8 gap-1.5 px-3 py-1 text-[11px] sm:px-3 sm:text-xs')}
                                        >
                                          {moving ? <Loader2 size={12} className="animate-spin" /> : <StatusIcon size={12} className={ICON[tone]} />}
                                          {status.label}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                        {colTasks.length === 0 && (
                          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-[24px] border border-dashed border-zinc-200 px-3 py-8 dark:border-zinc-700/60">
                            <span className={cn(iconBox, 'h-10 w-10')}>
                              <ColIcon size={17} className={ICON[col.tone]} />
                            </span>
                            <p className={cn('text-xs font-medium', muted)}>{col.empty}</p>
                            {col.id === 'todo' && isLeader && (
                              <p className={cn('text-center text-[10px]', muted)}>Use the form above to create a task</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ═══════════════ TEAM ═══════════════ */}
          {tab === 'settings' && <ProjectAccessSettings key={projectId} projectId={projectId} userId={user?.id} members={members} />}
          {tab === 'team' && (
            <div className="space-y-3 sm:space-y-5">
              {isLeader && isTeamProject && (
                <LeaderTransfer members={members} userId={user?.id} onTransfer={async (id) => {
                  await transferLeadership(projectId, id);
                  await Promise.all([
                    queryClient.invalidateQueries({queryKey:['project',projectId]}),
                    queryClient.invalidateQueries({queryKey:['activity',projectId]}),
                    queryClient.invalidateQueries({queryKey:['projects']}),
                    queryClient.invalidateQueries({queryKey:['rf-project-settings',projectId]}),
                    queryClient.invalidateQueries({queryKey:['project-join-requests']}),
                    queryClient.invalidateQueries({queryKey:['project-invitations',projectId]}),
                    academics.refetch(),
                  ]);
                }} />
              )}
              {academics.isError && <p role="alert" className="text-xs text-zinc-500">Academic profile lookup unavailable. Existing values are preserved; refresh after running the migration.</p>}
              {isTeamProject && <WorkspaceTeamRequests key={projectId} projectId={projectId} userId={user?.id} members={members} />}
              {/* Member cards — same layout as the "Current project group" card */}
              <div className="flex items-center gap-2 px-2"><Users size={18} className={ICON.sky}/><h2 className="font-semibold">Team members</h2><span className={cn("text-sm tabular-nums",muted)}>{displayedWorkload.length}</span></div>
              <div className="workspace-member-grid grid gap-3 sm:gap-5">
                {displayedWorkload.map(({ member: m }) => {
                  const student = m.student;
                  const name = student?.full_name || 'Member';
                  const memberIsLeader = m.team_role === 'leader';
                  const joinedAt = getMemberJoinedAt(m);
                  const semester = student?.semester != null && student?.semester !== ''
                    ? String(student.semester).replace(/^semester\s*/i, '').trim()
                    : '';

                  return (
                    <article key={m.id || m.student_id} className={cn(card, 'flex h-full flex-col p-3 sm:p-4')}>
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar name={name} src={avatarFor(m.student_id, student)} size={44} />
                        <div className="min-w-0 flex-1">
                          <p className={cn('text-[11px] font-semibold uppercase tracking-wider', muted)}>{isPersonalProject ? 'Project owner' : 'Team member'}</p>
                          <h3 className="mt-0.5 break-words text-base font-bold leading-snug tracking-tight text-zinc-950 dark:text-white sm:text-lg">
                            {name}
                          </h3>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            {!isPersonalProject && <Pill tone={memberIsLeader ? 'amber' : 'gray'} icon={memberIsLeader ? Crown : UserCircle}>
                              {memberIsLeader ? 'Leader' : 'Member'}
                            </Pill>}
                            {m.student_id === p.created_by && <Pill tone="sky">Owner</Pill>}
                            {m.student_id === user?.id && <Pill tone="sky">You</Pill>}
                          </div>
                        </div>
                      </div>

                      <WorkspaceDisclosure className="workspace-academic group mt-2.5 border-t border-zinc-100 pt-2 dark:border-zinc-700/60" triggerClassName="workspace-disclosure-trigger flex cursor-pointer list-none items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100" trigger={<> <GraduationCap size={16} className={ICON.sky}/><span className="min-w-0 flex-1">Academic details</span> </>}> 
                        <div className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-700/60">
                        <InfoRow icon={Hash} label="Registration no." filled={Boolean(student?.registration_number)} tone="violet">
                          {student?.registration_number || 'Not specified'}
                        </InfoRow>
                        <InfoRow icon={BadgeCheck} label="Roll no." filled={Boolean(student?.roll_number)} tone="emerald">
                          {student?.roll_number || 'Not specified'}
                        </InfoRow>
                        <InfoRow icon={GraduationCap} label="Branch" filled={Boolean(student?.branch)} tone="emerald">
                          {student?.branch || 'Not specified'}
                        </InfoRow>
                        <InfoRow icon={BookOpen} label="Semester" filled={Boolean(semester)} tone="orange">
                          {semester ? `Semester ${semester}` : 'Not specified'}
                        </InfoRow>
                        <InfoRow icon={SessionCalendar} label="Session" filled={Boolean(student?.session_year)} tone="sky">
                          {student?.session_year || 'Not specified'}
                        </InfoRow>
                        <InfoRow icon={AcademicYearLayers} label="Academic year" filled={Boolean(student?.academic_year)} tone="violet">
                          {student?.academic_year || 'Not specified'}
                        </InfoRow>
                        </div>
                      </WorkspaceDisclosure>

                      <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-2.5 dark:border-zinc-700/60">
                      {/* Member since — instead of the old completion block */}
                      <div className={cn('flex min-w-0 flex-1 items-center gap-1.5 text-xs font-medium')}>
                        <CalendarDays size={15} className={joinedAt ? ICON.sky : EMPTY_ICON} />
                        <span className="text-zinc-700 dark:text-zinc-200">
                          {isPersonalProject ? 'Since' : memberIsLeader ? 'Leader since' : 'Member since'}{' '}
                          <span className="font-bold text-zinc-950 dark:text-white">{joinedAt ? formatDate(joinedAt) : 'Not available'}</span>
                        </span>
                      </div>
                      {isTeamProject && isLeader && !memberIsLeader && m.student_id !== p.created_by && m.student_id !== user?.id && (
                        <button type="button" disabled={removeMemberMutation.isPending} onClick={() => removeMemberMutation.mutate(m.student_id)} className={cn(secondaryButton,'ml-auto shrink-0 !min-h-8 !px-2.5 !py-1 !text-xs !text-rose-600')}>
                          {removeMemberMutation.isPending && removeMemberMutation.variables === m.student_id ? <><Loader2 size={15} className="animate-spin"/> Removing…</> : <><Trash2 size={15}/> Remove member</>}
                        </button>
                      )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {!displayedWorkload.length && (
                <section className={cn(card, 'px-4')}>
                  <EmptyState icon={isPersonalProject ? UserCircle : Users} tone="violet" title={isPersonalProject ? 'Owner details unavailable' : 'No active members'} hint={isPersonalProject ? 'Owner details will appear when available.' : 'Accepted team members will appear here.'} />
                </section>
              )}
            </div>
          )}

          {/* ═══════════════ TECH ═══════════════ */}
          {tab === 'tech' && (
            <div className="space-y-3 sm:space-y-5">
              <SectionCard title="Add a technology" description="Languages, frameworks, tools and services used in this project." icon={Plus} tone="emerald">
                <div className="workspace-tech-form grid items-end gap-3">
                  <div className="min-w-0">
                    <label htmlFor="workspace-tech-name" className={fieldLabel}>Technology name</label>
                    <input
                      id="workspace-tech-name"
                      className={workspaceField}
                      placeholder="e.g. React, Supabase, Tailwind CSS"
                      value={newTech.name}
                      maxLength={60}
                      onChange={(event) => setNewTech({ ...newTech, name: event.target.value })}
                      onKeyDown={(event) => { if (event.key === 'Enter') handleAddTech(); }}
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="workspace-tech-status" className={fieldLabel}>Usage status</label>
                    <Select id="workspace-tech-status" value={newTech.usage_status} onChange={(event) => setNewTech({ ...newTech, usage_status: event.target.value })}>
                      {TECH_STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                    </Select>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddTech}
                    disabled={!newTech.name.trim() || addTechMutation.isPending}
                    className={cn(primaryButton, 'w-full whitespace-nowrap sm:w-auto')}
                  >
                    {addTechMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                    {addTechMutation.isPending ? 'Adding…' : 'Add technology'}
                  </button>
                </div>
              </SectionCard>

              <SectionCard
                title="Technology stack"
                description={`${technologies.length} ${technologies.length === 1 ? 'technology' : 'technologies'} in this project.`}
                icon={Code2}
                tone="violet"
              >
                {technologies.length > 0 ? (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <WorkspaceSearch label="Search technologies" placeholder="Search technologies…" value={techSearch} onChange={(event) => setTechSearch(event.target.value)} />
                    <Select aria-label="Technology usage status" value={techStatus} onChange={(event) => setTechStatus(event.target.value)}>
                      <option value="">All usage statuses</option>
                      {technologyStatuses.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                    </Select>
                  </div>
                ) : (
                  <p className={cn('text-sm', muted)}>Nothing here yet — add your first technology above.</p>
                )}
              </SectionCard>

              {visibleTechnologies.length ? (
                <ul className="workspace-tech grid gap-3 sm:gap-4">
                  {visibleTechnologies.map((item) => {
                    const status = item.usage_status;
                    const tone = status === 'planned' ? 'amber' : status === 'in_use' || status === 'used' ? 'green' : 'gray';
                    return (
                      <li key={item.id} className={cn(card, 'flex min-w-0 items-start gap-3 p-4 sm:p-5')}>
                        <span className={cn(iconBox, 'h-11 w-11')}>
                          <Code2 size={18} className={tone === 'amber' ? ICON.amber : tone === 'green' ? ICON.emerald : ICON.violet} />
                        </span>
                        <div className="min-w-0">
                          <h3 className="break-words text-sm font-bold text-zinc-950 dark:text-white">{item.technology?.name || item.custom_name || 'Unknown technology'}</h3>
                          {item.technology?.category && typeof item.technology.category === 'string' && (
                            <p className={cn('mt-0.5 break-words text-xs', muted)}>{item.technology.category}</p>
                          )}
                          {status && <Pill tone={tone} className="mt-2 capitalize">{status.replaceAll('_', ' ')}</Pill>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : technologies.length > 0 ? (
                <section className={cn(card, 'px-4')}>
                  <EmptyState icon={Code2} tone="sky" title="No matching technologies" hint="Try a different search or usage status." />
                </section>
              ) : null}
              {technologies.length === 0 && (
                <section className={cn(card, 'px-4')}>
                  <EmptyState icon={Code2} tone="violet" title="No technologies added" hint="Use the form above to add your tech stack." />
                </section>
              )}
            </div>
          )}

          {/* ═══════════════ FILES ═══════════════ */}
          {tab === 'files' && (
            <div className="space-y-3 sm:space-y-5">
              <SectionCard
                title="Project files"
                description={`${formatBytes(totalFileSize)} · ${visibleFiles.length} of ${files.length} files`}
                icon={FileText}
                tone="amber"
                action={
                  <label className={cn(primaryButton, 'ws-pill-control relative cursor-pointer', uploading && 'cursor-not-allowed opacity-50')}>
                    {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                    {uploading ? 'Uploading…' : 'Upload file'}
                    <input type="file" className="sr-only" onChange={handleFileUpload} disabled={uploading} />
                  </label>
                }
              >
                <WorkspaceSearch label="Search project files" placeholder="Search files…" value={fileSearch} onChange={(event) => setFileSearch(event.target.value)} />
              </SectionCard>

              {visibleFiles.length > 0 ? (
                <ul className="space-y-2.5">
                  {visibleFiles.map((f) => {
                    const { Icon: TypeIcon, tone } = getFileIcon(f.mime_type);
                    return (
                      <li
                        key={f.id}
                        className="flex flex-col gap-3 rounded-[28px] border border-zinc-200/90 bg-white p-4 dark:border-zinc-700/60 dark:bg-zinc-900 sm:flex-row sm:items-center sm:rounded-full sm:px-5 sm:py-3.5"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <span className={cn(iconBox, 'h-10 w-10')}>
                            <TypeIcon size={18} className={ICON[tone]} />
                          </span>
                          <div className="min-w-0">
                            <p className="break-words text-sm font-semibold text-zinc-950 dark:text-white">{f.original_name}</p>
                            <p className={cn('mt-0.5 text-xs', muted)}>
                              {f.uploader?.full_name || 'Unknown'} · {formatDate(f.created_at)}
                              {f.size_bytes ? ` · ${formatBytes(f.size_bytes)}` : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => handleDownload(f.id)} disabled={downloadingIds.includes(f.id)} aria-busy={downloadingIds.includes(f.id)} className={cn(secondaryButton, 'min-h-10 flex-1 px-3 text-xs sm:flex-initial')}>
                            {downloadingIds.includes(f.id) ? <><Loader2 size={14} className="motion-safe:animate-spin"/> Opening…</> : <><Download size={14}/> Download</>}
                          </button>
                          <button
                            type="button"
                            onClick={() => setFileAction({ kind: 'delete', status: 'confirm', id: f.id, name: f.original_name || 'Project file' })}
                            className={cn(dangerButton, 'min-h-9 flex-1 px-3.5 text-xs sm:flex-initial')}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <section className={cn(card, 'px-4')}>
                  <EmptyState
                    icon={FileText}
                    tone="amber"
                    title={filesFailed ? 'Could not load files' : !filesRes ? 'Loading files…' : files.length ? 'No matching files' : 'No files yet'}
                    hint={filesFailed ? 'Use Refresh to try again.' : files.length ? 'Try a different file name.' : filesRes ? 'Upload PDFs, images, docs or zips (max 20 MB).' : undefined}
                  />
                </section>
              )}
            </div>
          )}

          {/* ═══════════════ LINKS ═══════════════ */}
          {tab === 'links' && (
            <div className="space-y-3 sm:space-y-5">
              <SectionCard title="Add a project link" description="Repos, demos, docs and design files." icon={Link2} tone="violet">
                <div className="workspace-link-form grid gap-3">
                  <div className="min-w-0">
                    <label className={fieldLabel} htmlFor="workspace-link-label">Label</label>
                    <input id="workspace-link-label" className={workspaceField} placeholder="e.g. Source code" value={newLink.label} onChange={(e) => setNewLink({ ...newLink, label: e.target.value })} />
                  </div>
                  <div className="min-w-0">
                    <label className={fieldLabel} htmlFor="workspace-link-url">URL</label>
                    <input id="workspace-link-url" type="url" className={workspaceField} placeholder="https://…" value={newLink.url} onChange={(e) => setNewLink({ ...newLink, url: e.target.value })} />
                  </div>
                  <div className="min-w-0">
                    <label className={fieldLabel} htmlFor="workspace-link-type">Type</label>
                    <Select id="workspace-link-type" value={newLink.link_type} onChange={(e) => setNewLink({ ...newLink, link_type: e.target.value })}>
                      {Object.entries(LINK_TYPES).map(([value, { label }]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </Select>
                  </div>
                  <div className="min-w-0">
                    <label className={fieldLabel} htmlFor="workspace-link-description">Description</label>
                    <input id="workspace-link-description" className={workspaceField} placeholder="Optional" value={newLink.description} onChange={(e) => setNewLink({ ...newLink, description: e.target.value })} />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddLink}
                    disabled={addingLink || !newLink.label.trim() || !newLink.url.trim()} aria-busy={addingLink}
                    className={cn(primaryButton, 'workspace-link-action w-full lg:self-end')}
                  >
                    {addingLink ? <><Loader2 size={15} className="motion-safe:animate-spin"/> Adding…</> : <><Plus size={15}/> Add link</>}
                  </button>
                </div>
              </SectionCard>

              {links.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <p className={cn('text-sm tabular-nums', muted)}>{visibleLinks.length} of {links.length} links</p>
                  <Select
                    aria-label="Filter project links by type"
                    wrapperClassName="w-full sm:w-52"
                    value={linkType}
                    onChange={(event) => setLinkType(event.target.value)}
                  >
                    <option value="">All link types</option>
                    {Object.entries(LINK_TYPES).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
                  </Select>
                </div>
              )}

              {visibleLinks.length === 0 ? (
                <section className={cn(card, 'px-4')}>
                  <EmptyState
                    icon={Link2}
                    tone="violet"
                    title={linksFailed ? 'Could not load links' : !linksRes ? 'Loading links…' : links.length ? 'No links of this type' : 'No links yet'}
                    hint={linksFailed ? 'Use Refresh to try again.' : links.length ? 'Choose another link type.' : linksRes ? 'Add GitHub repos, demos, docs or design files.' : undefined}
                  />
                </section>
              ) : (
                <div className="workspace-resource-grid grid gap-3 sm:gap-4">
                  {visibleLinks.map((l) => {
                    const cfg = LINK_TYPES[l.link_type] || LINK_TYPES.other;
                    const LinkIcon = cfg.icon;
                    const key = `link-${l.id}`;
                    return (
                      <article key={l.id} className={cn(card, 'flex min-w-0 flex-col gap-3.5 p-4 sm:p-5')}>
                        <div className="flex min-w-0 items-start gap-3.5">
                          <span className={cn(iconBox, 'h-12 w-12')}>
                            <LinkIcon size={20} className={ICON[cfg.tone]} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <Pill tone={cfg.tone === 'violet' ? 'violet' : cfg.tone === 'emerald' ? 'green' : cfg.tone === 'red' ? 'red' : cfg.tone}>{cfg.label}</Pill>
                            <p className="mt-1.5 break-words text-base font-bold leading-snug text-zinc-950 dark:text-white">{l.label}</p>
                            <p className={cn('mt-0.5 break-all text-xs', muted)}>{(() => { try { return new URL(l.url).hostname.replace(/^www\./, ''); } catch { return l.url; } })()}</p>
                            {l.description && <p className={cn('mt-1.5 break-words text-xs leading-5', muted)}>{l.description}</p>}
                          </div>
                        </div>
                        <div className="flex min-w-0 items-center gap-2.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 dark:border-zinc-700 dark:bg-zinc-800">
                          <Link2 size={14} className={ICON.sky} />
                          <span className="min-w-0 flex-1 break-all text-xs font-medium leading-5 text-sky-700 dark:text-sky-400">{l.url}</span>
                        </div>
                        {(l.created_at || l.creator?.full_name || l.added_by?.full_name) && (
                          <p className={cn('flex items-center gap-1.5 text-xs', muted)}>
                            <CalendarDays size={13} className={ICON.sky} />
                            {l.creator?.full_name || l.added_by?.full_name ? `Added by ${l.creator?.full_name || l.added_by?.full_name}` : 'Added'}
                            {l.created_at ? ` · ${formatDate(l.created_at)}` : ''}
                          </p>
                        )}
                        <div className="mt-auto grid grid-cols-2 gap-2.5">
                          <button type="button" onClick={() => copyText(key, l.url)} className={cn(secondaryButton, 'w-full')}>
                            {copiedKey === key ? <Check size={15} className={ICON.emerald} /> : <Copy size={15} />}
                            {copiedKey === key ? 'Copied' : 'Copy'}
                          </button>
                          <a href={l.url} target="_blank" rel="noopener noreferrer" className={cn(primaryButton, 'w-full')}>
                            <ExternalLink size={15} /> Open
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ═══════════════ ACTIVITY ═══════════════ */}
          {tab === 'activity' && (
            <SectionCard
              title="Activity timeline"
              description="Everything that happened in this project."
              icon={Activity}
              tone="orange"
              action={activity.length > 0 ? (
                <WorkspaceSearch
                  label="Search project activity"
                  placeholder="Search names or events…"
                  value={activitySearch}
                  onChange={(event) => setActivitySearch(event.target.value)}
                  className="sm:w-64"
                />
              ) : null}
            >
              {visibleActivity.length === 0 ? (
                <EmptyState
                  icon={Activity}
                  tone="orange"
                  title={activityFailed ? 'Could not load activity' : !activityRes ? 'Loading activity…' : activity.length ? 'No matching events' : 'No activity yet'}
                  hint={activityFailed ? 'Use Refresh to try again.' : activity.length ? 'Try a different name or event.' : activityRes ? 'Updates to tasks, files, members and reviews will appear here.' : undefined}
                />
              ) : (
                <ul className="space-y-2.5">
                  {visibleActivity.map((a) => {
                    const { Icon: ActIcon, tone } = activityIcon(a.action);
                    const actionText = (a.action || '').replace(/[._]/g, ' ');
                    return (
                      <li key={a.id} className={cn(panelRadius, 'flex min-w-0 items-start gap-3 border p-3.5 sm:items-center sm:p-4', insetSurface)}>
                        <span className={cn(iconBox, 'h-10 w-10 bg-white dark:bg-zinc-900')}>
                          <ActIcon size={17} className={ICON[tone]} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm leading-5 text-zinc-700 dark:text-zinc-200">
                            <span className="font-bold text-zinc-950 dark:text-white">{a.actor?.full_name || 'Someone'}</span>{' '}
                            <span className="capitalize">{actionText}</span>
                            {a.metadata?.title && <span className="font-semibold"> — {a.metadata.title}</span>}
                          </p>
                          <p className={cn('mt-1 inline-flex items-center gap-1.5 text-xs', muted)}>
                            <Clock size={12} />
                            {formatDate(a.created_at)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </SectionCard>
          )}
        </div>
      </div>

      {selectedTaskId && rawTasks.find(t => t.id === selectedTaskId) && (() => {
        const task = rawTasks.find(t => t.id === selectedTaskId);
        return <div className="rf-task-dialog-wrap"><TaskDetailDialog key={task.id} task={task} tasks={allTasks} members={members} files={files} activity={activity} store={workspaceItems} canEdit={isLeader || task.assigned_to === user?.id || task.created_by === user?.id} isLeader={isLeader} onSave={(data) => updateTaskMutation.mutateAsync({taskId:task.id,data})} onClose={()=>setSelectedTaskId(null)} onDownload={handleDownload}/></div>;
      })()}
      <FileActionDialog action={fileAction} closing={fileActionClosing} onClose={closeFileDialog} onDelete={handleDeleteFile} />
    </div>
  );
}
// Match the backend defaults from rf_team_request_access / workspace access rules.
const TEAM_PERMISSION_FEATURES = [
  {key:'invite',label:'Send invitations',description:'Find and invite new members.',icon:SettingsInvite,tone:'sky',requires:'invitations_enabled'},
  {key:'view_invitations',label:'View team invitations',description:'See who invited whom and track invitation responses, including invitations sent by the leader.',icon:Users,tone:'sky',readOnlyAccess:true},
  {key:'manage_join_requests',label:'Approve or reject join requests',description:'Review incoming requests to join this project.',icon:ShieldCheck,tone:'emerald',requires:'join_requests_enabled'},
  {key:'tasks',label:'Create and edit tasks',description:'Manage own or assigned tasks.',icon:SettingsTasks,tone:'violet'},
  {key:'upload',label:'Upload files',description:'Add project documents and attachments.',icon:Upload,tone:'sky'},
  {key:'delete_files',label:'Delete files',description:'Remove own uploaded files.',icon:Trash2,tone:'red'},
  {key:'links',label:'Add links',description:'Add project resources and references.',icon:Link2,tone:'sky'},
  {key:'workspace',label:'Edit workspace items',description:'Manage own workspace content.',icon:SettingsWorkspace,tone:'violet'},
];
function permissionEnabled(map,id,key) {
  const saved=map?.[id]?.[key];
  return ['invite','view_invitations','manage_join_requests'].includes(key) ? saved===true : saved!==false;
}
// Preserve all other flags and other member rows. One payload for every selected member.
function updateTeamPermissionMap(map,ids,changes) {
  const next={...(map||{})};
  for(const id of ids) next[id]={...(next[id]||{}),...changes};
  return next;
}
function SettingsSectionHeading({icon:Glyph,title,description,tone='neutral',children}) {
  return <div className="flex min-w-0 flex-wrap items-center gap-3">
    <span className={cn(iconBox,'h-10 w-10 sm:h-11 sm:w-11')}><Glyph size={22} className={ICON[tone]||ICON.neutral}/></span>
    <div className="min-w-0 flex-1"><h3 className="font-bold text-zinc-950 dark:text-white">{title}</h3>{description&&<p className={cn('mt-0.5 text-xs leading-relaxed',muted)}>{description}</p>}</div>
    {children}
  </div>;
}
function SettingsPermissionRow({icon:Glyph,label,description,tone='neutral',value,mixed=false,bulk=false,onChange,disabled=false,locked=false}) {
  const state=locked?'Restricted':mixed?'Mixed':value?'Enabled':'Disabled';
  return <div className="flex min-w-0 items-center gap-3 py-3 sm:gap-4">
    <span className={cn(iconBox,'h-10 w-10')}><Glyph size={20} className={value&&!locked?ICON[tone]:mixed?ICON.amber:EMPTY_ICON}/></span>
    <div className="min-w-0 flex-1">
      <p className="text-sm font-semibold leading-snug text-zinc-950 dark:text-white">{label}</p>
      {description&&<p className={cn('mt-0.5 text-xs leading-relaxed',muted)}>{description}</p>}
      {locked&&<p className="mt-1 text-[11px] font-medium text-amber-700 dark:text-amber-400">Restricted by team access</p>}
    </div>
    <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <span className={cn('text-[11px] font-medium sm:text-xs',locked||mixed?'text-amber-600 dark:text-amber-400':value?'text-emerald-600 dark:text-emerald-400':muted)}>{state}</span>
      <button type="button" role={bulk?'checkbox':'switch'} aria-label={label} aria-checked={mixed?'mixed':Boolean(value)} disabled={disabled} title={mixed?'Mixed permissions: click to enable for all selected members':state} onClick={()=>onChange(mixed||!value)}
        className={cn(focus,'relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60',mixed?'bg-amber-500':value?'bg-emerald-600':'bg-zinc-300 dark:bg-zinc-600')}>
        <span className={cn('absolute top-1 grid h-5 w-5 place-items-center rounded-full bg-white shadow-sm transition-transform duration-200',mixed?'left-1 translate-x-2.5':value?'left-1 translate-x-5':'left-1 translate-x-0')}>{mixed&&<span className="h-0.5 w-2 rounded-full bg-amber-500"/>}</span>
      </button>
    </div>
  </div>;
}
// A single compact selector replaces member chips and the separate selection/action card.
function SettingsMemberSelect({members,value,onChange,disabled=false}) {
  const [open,setOpen]=useState(false);
  const rootRef=useRef(null);
  const triggerRef=useRef(null);
  const optionRefs=useRef([]);
  const listId=useId();
  const options=[
    {id:'all',name:'All members',count:members.length},
    ...members.map(member=>({id:String(member.student_id),name:member.student?.full_name||member.full_name||'Team member',src:extractAvatarUrl(member.student||member)})),
  ];
  const current=options.find(option=>option.id===value)||options[0];
  const activeIndex=Math.max(0,options.findIndex(option=>option.id===current.id));
  useEffect(()=>{
    if(!open)return;
    const onOutside=event=>{if(!rootRef.current?.contains(event.target))setOpen(false);};
    document.addEventListener('pointerdown',onOutside);
    return ()=>document.removeEventListener('pointerdown',onOutside);
  },[open]);
  useEffect(()=>{
    if(disabled)setOpen(false);
  },[disabled]);
  useEffect(()=>{
    if(open)optionRefs.current[activeIndex]?.focus();
  },[open,activeIndex]);
  const close=()=>{setOpen(false);triggerRef.current?.focus();};
  const choose=id=>{onChange(id);close();};
  const handleOptionKey=(event,index)=>{
    if(event.key==='Escape'){event.preventDefault();close();return;}
    let next=index;
    if(event.key==='ArrowDown')next=(index+1)%options.length;
    else if(event.key==='ArrowUp')next=(index+options.length-1)%options.length;
    else if(event.key==='Home')next=0;
    else if(event.key==='End')next=options.length-1;
    else return;
    event.preventDefault();optionRefs.current[next]?.focus();
  };
  const optionIcon=option=>option.id==='all'
    ?<span className={cn(iconBox,'h-8 w-8')}><Users size={18} className={ICON.sky}/></span>
    :<Avatar name={option.name} src={option.src} size={32}/>;
  return <div ref={rootRef} className={cn('relative mt-4 min-w-0',open&&'z-30')}
    onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);}}>
    <button ref={triggerRef} type="button" disabled={disabled} aria-label={'Select member: '+current.name} aria-haspopup="listbox" aria-expanded={open} aria-controls={open?listId:undefined}
      onClick={()=>setOpen(previous=>!previous)}
      onKeyDown={event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();setOpen(true);}else if(event.key==='Escape'&&open){event.preventDefault();close();}}}
      className={cn(focus,'flex min-h-[52px] w-full items-center gap-3 rounded-full border bg-white px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-900 sm:px-4',open?'border-[#3D5875] ring-2 ring-[#3D5875]/10 dark:border-[#6885A5]':'border-zinc-200 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800/70')}>
      {optionIcon(current)}
      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{current.name}</span>
      {current.id==='all'&&<span className={cn('shrink-0 rounded-full px-2.5 py-1 text-xs font-medium tabular-nums',neutralBadge)}>{current.count}</span>}
      <ChevronDown size={17} className={cn('shrink-0 transition-transform duration-200',muted,open&&'rotate-180')}/>
    </button>
    {open&&!disabled&&<div id={listId} role="listbox" aria-label="Select member" className="absolute inset-x-0 top-full z-40 mt-2 max-h-64 overflow-y-auto overscroll-contain rounded-[23px] border border-zinc-200 bg-white p-1.5 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-black/20">
      {options.map((option,index)=>{
        const selected=option.id===current.id;
        return <button key={option.id} ref={element=>{optionRefs.current[index]=element;}} type="button" role="option" aria-selected={selected}
          tabIndex={selected?0:-1} onClick={()=>choose(option.id)} onKeyDown={event=>handleOptionKey(event,index)}
          className={cn('flex min-h-11 w-full items-center gap-3 rounded-[18px] px-3 py-2 text-left text-sm transition-colors',selected?'bg-zinc-100 font-semibold text-zinc-950 dark:bg-zinc-800 dark:text-white':'text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-800/80')}>
          {optionIcon(option)}<span className="min-w-0 flex-1 truncate">{option.name}</span>
          {option.id==='all'&&<span className={cn('rounded-full px-2 py-0.5 text-xs tabular-nums',neutralBadge)}>{option.count}</span>}
          {selected&&<Check size={16} className={ICON.emerald}/>}
        </button>;
      })}
    </div>}
  </div>;
}
// A member gets a status, never a switch or a leader-only control.
function SettingsMemberStatusRow({icon:Glyph,label,description,tone='neutral',active}) {
  return <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2.5 py-3 sm:items-center sm:gap-4 sm:py-3.5">
    <span className={cn(iconBox,'h-9 w-9 sm:h-10 sm:w-10')}><Glyph size={19} className={active?(ICON[tone]||ICON.neutral):EMPTY_ICON}/></span>
    <div className="min-w-0">
      <p className="break-words text-sm font-semibold leading-snug text-zinc-950 dark:text-zinc-100">{label}</p>
      {description&&<p className={cn('mt-1 break-words text-xs leading-relaxed',muted)}>{description}</p>}
    </div>
    <span className={cn('mt-0.5 inline-flex min-h-7 w-[82px] shrink-0 items-center justify-center gap-1.5 rounded-full px-2 text-[11px] font-semibold sm:mt-0 sm:w-[100px] sm:text-xs',active?'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300':'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400')}>
      <span aria-hidden="true" className={cn('h-1.5 w-1.5 shrink-0 rounded-full',active?'bg-emerald-500 dark:bg-emerald-400':'bg-zinc-400 dark:bg-zinc-500')}/>{active?'Active':'Inactive'}
    </span>
  </div>;
}
function SettingsPermissionGroup({title,children}) {
  return <div className="min-w-0">
    <h4 className="border-b border-zinc-200 py-2 text-xs font-semibold text-zinc-500 dark:border-zinc-700/60 dark:text-zinc-400">{title}</h4>
    <div className="divide-y divide-zinc-100 dark:divide-zinc-700/50">{children}</div>
  </div>;
}
function MemberPermissionPanel({data,userId,panel}) {
  const statusRows=TEAM_PERMISSION_FEATURES.map(f=>{
    if(f.key==='invite') return {...f,active:data.can_invite===true,description:data.can_invite===true?'Find students and send invitations.':'Sending invitations is currently unavailable.'};
    if(f.key==='view_invitations') return {...f,active:data.can_view_all_invitations===true,description:data.can_view_all_invitations===true?'View invitations sent by the entire team.':data.can_list_invitations===true?'Only your own sent invitations are visible.':'Team invitation history is unavailable.'};
    if(f.key==='manage_join_requests') return {...f,active:data.can_decide_join_requests===true,description:data.can_decide_join_requests===true?'Review and decide incoming join requests.':'You cannot approve or reject join requests.'};
    return {...f,active:!data.read_only&&permissionEnabled(data.member_permissions,String(userId),f.key)};
  });
  return <section className={panel} aria-label="My team permissions">
    <SettingsSectionHeading icon={ShieldCheck} title="My permissions" description="Your access is managed by the project leader." tone="sky"/>
    {data.read_only&&<div className="mt-4 flex items-start gap-2.5 rounded-[20px] border border-zinc-200 p-3 dark:border-zinc-700/60"><LockClosed size={18} className="mt-0.5 shrink-0 text-zinc-500 dark:text-zinc-400"/><div className="min-w-0"><p className="text-sm font-semibold">Read-only access</p><p className={cn('mt-0.5 text-xs leading-relaxed',muted)}>Workspace editing is restricted. Your permitted viewing access remains available.</p></div></div>}
    <div className="mt-4 space-y-4">
      <SettingsPermissionGroup title="Team permissions">{statusRows.slice(0,3).map(f=><SettingsMemberStatusRow key={f.key} {...f}/>)}</SettingsPermissionGroup>
      <SettingsPermissionGroup title="Workspace permissions">{statusRows.slice(3).map(f=><SettingsMemberStatusRow key={f.key} {...f}/>)}</SettingsPermissionGroup>
    </div>
    <div className={cn('mt-2 flex items-start gap-2 border-t border-zinc-200 pt-3 text-xs leading-relaxed dark:border-zinc-700/60',muted)}><LockClosed size={15} className="mt-0.5 shrink-0"/>Contact your project leader to request changes to your access.</div>
  </section>;
}
function ProjectAccessSettings({projectId,userId,members=[]}) {
  const client=useQueryClient();
  const key=['rf-project-settings',projectId,userId];
  const query=useQuery({
    queryKey:key,enabled:!!projectId&&!!userId,staleTime:60000,refetchOnWindowFocus:true,refetchOnMount:'always',
    queryFn:async()=>{const {data,error}=await supabase.rpc('rf_get_project_access_settings',{p_project:projectId});if(error)throw error;if(!data)throw new Error('Settings unavailable');return data;},
  });
  const data=query.data;
  const roleVerified=!!data&&!query.isError&&data.active_member!==false&&typeof data.is_leader==='boolean';
  const isLeader=roleVerified&&data.is_leader===true;
  // Input comes from the active project members list. Never include the leader or future members.
  const eligibleMembers=members.filter(m=>m.student_id&&m.team_role!=='leader'&&m.membership_status==='active');
  const [selected,setSelected]=useState('');
  const scope=selected==='all'?'all':eligibleMembers.some(m=>String(m.student_id)===selected)?selected:String(eligibleMembers[0]?.student_id||'');
  const bulk=scope==='all';
  const selectedMember=eligibleMembers.find(m=>String(m.student_id)===scope);
  const selectedIds=bulk?eligibleMembers.map(m=>String(m.student_id)):selectedMember?[String(selectedMember.student_id)]:[];
  const mutation=useMutation({
    mutationFn:async values=>{
      if(!isLeader)throw new Error('Only the current leader can change permissions.');
      const {error}=await supabase.rpc('rf_save_access_settings',{p_project:projectId,p_settings:{
        invitations_enabled:values.invitations_enabled,join_requests_enabled:values.join_requests_enabled,
        read_only:values.read_only,member_permissions:values.member_permissions,
      }});if(error)throw error;return values;
    },
    onSuccess:async()=>{
      await Promise.all([client.invalidateQueries({queryKey:['rf-project-settings',projectId]}),client.invalidateQueries({queryKey:['project-join-requests']}),client.invalidateQueries({queryKey:['project-invitations',projectId]})]);
      toast.success('Project settings saved');
    },
    onError:e=>toast.error(e.message||'Unable to save settings'),
  });
  const saving=mutation.isPending;
  const editable=roleVerified&&isLeader&&!query.isFetching&&!saving;
  const change=(field,value)=>{if(editable)mutation.mutate({...data,[field]:value});};
  const locked=f=>!f.readOnlyAccess&&(data?.read_only||(f.requires&&!data?.[f.requires]));
  const changeSelected=changes=>{
    if(!editable||!selectedIds.length)return;
    change('member_permissions',updateTeamPermissionMap(data.member_permissions,selectedIds,changes));
  };
  const resetSelected=()=>{
    if(!editable||!selectedIds.length)return;
    const next={...(data.member_permissions||{})};
    for(const id of selectedIds)delete next[id];
    change('member_permissions',next);
  };
  const panel=cn(card,'min-w-0 rounded-[28px] p-4 sm:p-5');

  return <div className="min-w-0 space-y-3 sm:space-y-4">
    <section className={panel}>
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
        <span className={cn(iconBox,'h-10 w-10 sm:h-12 sm:w-12')}><SettingsGear size={24} className={ICON.neutral}/></span>
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-xl">Project settings</h2>
          <p className={cn('mt-0.5 text-xs leading-relaxed sm:text-sm',muted)}>{!roleVerified?'Workspace access':isLeader?'Manage workspace and team access':'View your workspace permissions'}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {roleVerified&&<span className={cn('hidden items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold sm:inline-flex',isLeader?'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400':neutralBadge)}>{isLeader?<Crown size={14}/>:<UserCircle size={14}/>} {isLeader?'Leader':'Member'}</span>}
          <button type="button" aria-label={saving?'Saving settings':'Refresh settings'} disabled={saving||query.isFetching} onClick={()=>query.refetch()} className={cn(secondaryButton,'!h-10 !w-10 !min-h-0 !shrink-0 !p-0')}>
            {saving||query.isFetching?<RunningRabbit size={25} eyeColor="var(--rf-workspace-refresh-eye)"/>:<RefreshCw size={17} className={ICON.emerald}/>}
          </button>
        </div>
      </div>
      {roleVerified&&<div className="mt-3 flex items-center justify-between gap-2 sm:hidden"><span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold',isLeader?'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400':neutralBadge)}>{isLeader?<Crown size={14}/>:<UserCircle size={14}/>} {isLeader?'Leader':'Member'}</span>{saving&&<span role="status" className={cn('text-xs',muted)}>Saving…</span>}</div>}
      {saving&&<p role="status" className={cn('mt-2 hidden text-right text-xs sm:block',muted)}>Saving changes…</p>}
    </section>
    {query.isError?<section className={panel}><div className="flex flex-wrap items-center justify-between gap-3"><p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Unable to load settings.</p><button type="button" onClick={()=>query.refetch()} className={secondaryButton}><RefreshCw size={16}/> Retry</button></div></section>
    :!data?<section className={cn(panel,'flex items-center justify-center gap-3 py-8')}><RunningRabbit size={32}/><span role="status" className={muted}>Loading permissions…</span></section>
    :!roleVerified?<section className={panel}><p role="alert" className={cn('text-sm',muted)}>Your project access could not be verified. Refresh to try again.</p></section>
    :isLeader?<div className="min-w-0 space-y-3 sm:space-y-4">
      <section className={panel}>
        <SettingsSectionHeading icon={ShieldCheck} title="Team access" description="Project-wide controls" tone="sky"/>
        <div className="mt-3 divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 dark:border-zinc-700/60">
          <SettingsPermissionRow icon={SettingsInvite} label="Allow invitations" description="Allow authorized members to invite students." tone="sky" value={data.invitations_enabled} disabled={!editable} onChange={v=>change('invitations_enabled',v)}/>
          <SettingsPermissionRow icon={SettingsJoin} label="Allow join requests" description="Allow students to request access using the project ID." tone="emerald" value={data.join_requests_enabled} disabled={!editable} onChange={v=>change('join_requests_enabled',v)}/>
          <SettingsPermissionRow icon={LockClosed} label="Read-only workspace" description="Restrict member writes without removing permitted viewing access." tone="amber" value={data.read_only} disabled={!editable} onChange={v=>change('read_only',v)}/>
        </div>
      </section>
      <section className={panel}>
        <SettingsSectionHeading icon={SettingsSliders} title="Member permissions" description="Manage access for an individual member or the whole team." tone="violet"/>
        {eligibleMembers.length?<><SettingsMemberSelect members={eligibleMembers} value={scope} onChange={setSelected} disabled={saving}/>
          <div className="mt-4 space-y-4">
            {[{title:'Team permissions',items:TEAM_PERMISSION_FEATURES.slice(0,3)},{title:'Workspace permissions',items:TEAM_PERMISSION_FEATURES.slice(3)}].map(group=><SettingsPermissionGroup key={group.title} title={group.title}>{group.items.map(f=>{
              const enabledCount=selectedIds.filter(id=>permissionEnabled(data.member_permissions,id,f.key)).length;
              const mixed=enabledCount>0&&enabledCount<selectedIds.length;
              return <SettingsPermissionRow key={f.key} icon={f.icon} label={f.label} description={f.description} tone={f.tone} value={enabledCount===selectedIds.length&&selectedIds.length>0} mixed={mixed} bulk={bulk} locked={!!locked(f)} disabled={!editable||!!locked(f)} onChange={value=>changeSelected({[f.key]:value})}/>;
            })}</SettingsPermissionGroup>)}
          </div>
          <div className="mt-2 flex flex-col gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-700/60 sm:flex-row sm:items-center sm:justify-between">
            <p className={cn('text-xs leading-relaxed',muted)}>Changes save automatically for the selected {bulk?'members':'member'}.</p>
            <button type="button" disabled={!editable} onClick={resetSelected} className={cn(secondaryButton,'!min-h-10 w-full !text-xs sm:w-auto')}><SettingsReset size={17} className={ICON.neutral}/> Reset permissions</button>
          </div>
        </>:<p className={cn('mt-4 text-sm',muted)}>No other active members.</p>}
      </section>
      <section className={panel}>
        <SettingsSectionHeading icon={Crown} title="Leadership management" description="Transfer project leadership to another active member." tone="amber"/>
        <div className="mt-4"><LeaderTransfer members={members} userId={userId} onTransfer={async id=>{await transferLeadership(projectId,id);await Promise.all([client.invalidateQueries({queryKey:['project',projectId]}),client.invalidateQueries({queryKey:['projects']}),client.invalidateQueries({queryKey:['activity',projectId]}),client.invalidateQueries({queryKey:['rf-project-settings',projectId]}),client.invalidateQueries({queryKey:['project-join-requests']}),client.invalidateQueries({queryKey:['project-invitations',projectId]})]);}}/></div>
      </section>
    </div>:<MemberPermissionPanel data={data} userId={userId} panel={panel}/>}
  </div>;
}
