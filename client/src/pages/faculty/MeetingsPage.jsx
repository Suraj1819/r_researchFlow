import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleCheck,
  Clipboard,
  ClipboardList,
  Clock3,
  Copy,
  FileText,
  Filter,
  Hash,
  Link2,
  Loader2,
  MapPin,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  UserRound,
  Users,
  Video,
  X,
  XCircle,
} from 'lucide-react';

import { useAuth } from '../../features/auth/AuthContext';
import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';

function notifyCopy(message, error = false) {
  if (error) toast.error(message);
  else toast.success(message);
}

function solidIcon(path, rule = 'evenodd') {
  return function SolidIcon({ size = 16, className, ...props }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={cn('project-glyph shrink-0', className)}
        {...props}
      >
        <path fillRule={rule} clipRule={rule} d={path} />
      </svg>
    );
  };
}

const ProjectPlus = solidIcon('M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z');
const ProjectHash = solidIcon('M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z');
const ProjectFolderKanban = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const ProjectLoader2 = solidIcon('M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z');
const ProjectArrowUpRight = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const ProjectCopy = solidIcon('M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z');
const ProjectCheck = solidIcon('M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const ProjectClock3 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');
const ProjectCheckCircle2 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const ProjectAlertCircle = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const ProjectAlertTriangle = solidIcon('M10.27 3.75a2 2 0 0 1 3.46 0l8 14a2 2 0 0 1-1.73 3H4a2 2 0 0 1-1.73-3l8-14ZM12 8.25a1.1 1.1 0 0 0-1.1 1.1v3.9a1.1 1.1 0 0 0 2.2 0v-3.9a1.1 1.1 0 0 0-1.1-1.1Zm0 7.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z');
const ProjectFileEdit = solidIcon('M4 2h10l5 5v3h-3V8h-4V4H6v16h3v2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm13 9 4 4-6 6-5 1 1-5Zm2-2 1-1 4 4-1 1Z');
const ProjectSend = solidIcon('M2 3 23 12 2 21l2-7 11-2L4 10z');
const ProjectUsers = solidIcon('M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z');
const ProjectLayers = solidIcon('M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z');
const ProjectSearch = solidIcon('M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z');
const ProjectFilter = solidIcon('M3.25 5.5A1.25 1.25 0 0 1 4.5 4.25h15a1.25 1.25 0 0 1 .96 2.05l-5.71 6.85v4.88c0 .48-.27.92-.7 1.13l-2.75 1.38a1.25 1.25 0 0 1-1.8-1.12v-6.27L3.54 6.3a1.25 1.25 0 0 1-.29-.8Z');
const ProjectCalendarDays = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z');
const ProjectGraduationCap = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z');
const ProjectFolderOpen = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const ProjectX = solidIcon('M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z');
const ProjectChevronRight = solidIcon('M8 3l9 9-9 9-2-2 7-7-7-7Z');
const ProjectChevronDown = solidIcon('M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
const ProjectBriefcaseBusiness = solidIcon('M9 2h6a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3V4a2 2 0 0 1 2-2Zm0 2v2h6V4ZM4 12v2h7v2h2v-2h7v-2Z');
const ProjectEdit3 = solidIcon('M16.8 2 22 7.2l-2.7 2.7-5.2-5.2zM12.8 6l5.2 5.2-9.8 9.9L2 22l.9-6.2z');
const ProjectTrash2 = solidIcon('M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z');
const ProjectRefreshCw = solidIcon('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const ProjectLayoutGrid = solidIcon('M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z');
const ProjectList = solidIcon('M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z');
const ProjectLock = solidIcon('M7 9V6a5 5 0 1 1 10 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm2 0h6V6a3 3 0 1 0-6 0Zm3 4a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7Z');
const ProjectFlag = solidIcon('M3 2h2v2h16l-3 5 3 5H5v8H3Z');


const ProjectMessage = solidIcon('M5 3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-7l-6 4v-4H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm2 5a1 1 0 0 0 0 2h10a1 1 0 0 0 0-2Zm0 4a1 1 0 0 0 0 2h7a1 1 0 0 0 0-2Z');
const ProjectNote = solidIcon('M8 2h8l1 3h3a2 2 0 0 1 2 2v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a2 2 0 0 1 2-2h3l1-3Zm1.5 3-.5 2h6l-.5-2ZM6 11v2h12v-2Zm0 5v2h9v-2Z');
const ProjectPerson = solidIcon('M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10ZM3 21v-2a9 7 0 0 1 18 0v2Z');
const ProjectVideo = solidIcon('M3 5h12a2 2 0 0 1 2 2v3l5-4v12l-5-4v3a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z');
const ProjectCancel = solidIcon('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM8.4 7l3.6 3.6L15.6 7 17 8.4 13.4 12l3.6 3.6-1.4 1.4-3.6-3.6L8.4 17 7 15.6l3.6-3.6L7 8.4Z');

/* ---------- Workspace Styles ---------- */

const fullWidthStyles = `
  .faculty-icon-field input, .faculty-icon-field textarea, .faculty-icon-field select {padding-inline-start: 3rem !important; margin-top:0 !important; min-width:0; box-sizing:border-box;}
  .faculty-icon-field > div.relative {margin-top:0 !important;}
  .faculty-icon-field input:focus, .faculty-icon-field textarea:focus, .faculty-icon-field select:focus {box-shadow:none !important; outline: none;}

  :where(main, [role="main"]):has(.faculty-wizard-page),
  :where(main, [role="main"]) :where(div, section, article):has(.faculty-wizard-page),
  :where(div, section, article):has(> .faculty-wizard-page) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.faculty-wizard-page),
  :where(div, section, article):has(> .faculty-wizard-page) {
    padding-block-start: 0 !important;
  }

  .faculty-wizard-page {
    padding-block-start: 0.25rem;
    box-sizing: border-box;
    container: faculty-page / inline-size;
    padding-inline: clamp(0.5rem, 1.4%, 1.25rem);
    overflow-wrap: break-word;
    word-break: normal;
  }

  .faculty-hero-layout {display:flex;flex-direction:column;gap:14px;}
  .faculty-hero-actions {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:8px;width:100%;}
  @container faculty-page (min-width: 760px) {.faculty-hero-layout {flex-direction:row;align-items:center;justify-content:space-between;} .faculty-hero-actions {width:auto;flex-shrink:0;grid-template-columns:130px 180px;}}
  .faculty-overview {display:none;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}
  @container faculty-page (min-width: 700px) {.faculty-overview {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));}}
  .faculty-search-toolbar {display:flex; flex-wrap:wrap; align-items:center; gap:8px;}
  .faculty-search-field {flex:1 1 150px;min-width:0;}
  .faculty-search-controls {display:flex;align-items:center;justify-content:flex-end;gap:8px; margin-left:auto;}
  @container faculty-page (max-width: 480px) {.faculty-search-field {flex-basis:100%;} .faculty-search-controls {width:100%;} }

  .faculty-meeting-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:12px; }
  @container faculty-page (min-width: 620px) { .faculty-meeting-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
  @container faculty-page (min-width: 900px) { .faculty-meeting-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
  .faculty-wizard-page *, .faculty-meeting-scroll { scrollbar-width:thin; scrollbar-color:#a1a1aa transparent; }
  .faculty-meeting-scroll { overscroll-behavior:contain; }
  .faculty-overview {display:none;gap:0;border-radius:999px;padding:7px 0;align-items:stretch;}
  @container faculty-page (min-width: 700px) {.faculty-overview {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));}}
  .faculty-overview > button {min-width:0;padding:10px 16px;border-inline-end:1px solid #e4e4e7;}
  .faculty-overview > button:last-child {border-inline-end:0;}
  .dark .faculty-overview > button {border-color:#3f3f46;}
  .faculty-meeting-tabs {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;padding:7px 10px;overflow:visible;border-radius:999px;}
  .faculty-meeting-tabs > button {min-width:0;min-height:42px;position:relative;border:0;border-radius:0;background:transparent;box-shadow:none;white-space:nowrap;}
  .faculty-meeting-tabs > button + button {border-inline-start:1px solid #e4e4e7;}
  .dark .faculty-meeting-tabs > button + button {border-inline-start-color:#3f3f46;}
  .faculty-meeting-tabs > button:not(:focus-visible) {outline:none!important;box-shadow:none!important;}
  .faculty-meeting-tabs > button[data-section="meetings"][aria-selected="true"] {color:#0369a1;}
  .faculty-meeting-tabs > button[data-section="messages"][aria-selected="true"] {color:#6d28d9;}
  .faculty-meeting-tabs > button[data-section="notes"][aria-selected="true"] {color:#a16207;}
  .dark .faculty-meeting-tabs > button[data-section="meetings"][aria-selected="true"] {color:#7dd3fc;}
  .dark .faculty-meeting-tabs > button[data-section="messages"][aria-selected="true"] {color:#c4b5fd;}
  .dark .faculty-meeting-tabs > button[data-section="notes"][aria-selected="true"] {color:#fcd34d;}
  .faculty-meeting-modal .meeting-form-section {border-radius:32px;}
  .faculty-meeting-tabs .section-long {display:none;}
  @container faculty-page (min-width: 560px) {.faculty-meeting-tabs .section-long {display:inline;}.faculty-meeting-tabs .section-short {display:none;}}
  .faculty-meeting-grid > article {height:100%;container:meeting-card / inline-size;}
  .faculty-meeting-footer {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;min-width:0;}
  .faculty-meeting-footer .meeting-id {display:inline-flex;align-items:center;justify-content:center;gap:7px;width:auto;max-width:100%;min-height:32px;padding:5px 10px;font-size:11px;border:0;font-weight:500;}
  .faculty-meeting-footer .meeting-id-text {white-space:nowrap;}
  .faculty-meeting-actions {display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;min-width:0;margin-inline-start:auto;}
  .faculty-meeting-actions > button, .faculty-meeting-actions > .meeting-state {display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:6px 11px;font-size:12px;white-space:nowrap;border-radius:999px;font-weight:500;}
  .faculty-meeting-footer svg {flex-shrink:0;margin:0;}
  @container meeting-card (max-width:560px) {
    .faculty-meeting-actions {width:100%;justify-content:flex-end;}
    .faculty-meeting-actions:has(.meeting-complete) {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));}
    .faculty-meeting-actions:has(.meeting-complete) > button {padding-inline:3px;font-size:11px;gap:4px;}
  }
  @container meeting-card (max-width:340px) {
    .faculty-meeting-actions:has(.meeting-complete) {grid-template-columns:repeat(2,minmax(0,1fr));}
  }
  .faculty-meeting-modal {container:meeting-modal / inline-size; border-radius:32px; overflow:hidden; isolation:isolate; animation:rf-meeting-modal-enter 180ms cubic-bezier(.2,.75,.25,1) both;}
  .faculty-meeting-modal-body {min-height:0; overflow-y:auto; overscroll-behavior:contain;}
  @keyframes rf-meeting-modal-enter {from {opacity:0; transform:translateY(10px) scale(.985);} to {opacity:1; transform:translateY(0) scale(1);}}
  @media(max-width:639px){.faculty-meeting-modal {border-radius:26px;}}
  @media(prefers-reduced-motion:reduce){.faculty-meeting-modal {animation:none;}}
  .faculty-meeting-modal .meeting-detail-grid {display:grid;grid-template-columns:minmax(0,1fr);gap:12px;}
  @container meeting-modal (min-width:660px){.faculty-meeting-modal .meeting-detail-grid {grid-template-columns:repeat(2,minmax(0,1fr));}}
  .meeting-responses {min-width:0;}
  .meeting-response-strip {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #e4e4e7;border-radius:999px;overflow:hidden;padding-block:6px;}
  .dark .meeting-response-strip {border-color:#3f3f46;}
  .meeting-response-segment {display:flex;align-items:center;gap:7px;min-width:0;padding:9px 13px;}
  .meeting-response-segment + .meeting-response-segment {border-inline-start:1px solid #e4e4e7;}
  .dark .meeting-response-segment + .meeting-response-segment {border-inline-start-color:#3f3f46;}
  .meeting-response-label {display:flex;align-items:center;gap:5px;min-width:0;white-space:nowrap;}
  .meeting-response-label > svg {flex-shrink:0;}
  .meeting-response-count {margin-inline-start:auto;flex-shrink:0;white-space:nowrap;}
  .meeting-source-summary {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;}
  .meeting-source-stat {display:flex;justify-content:center;align-items:center;gap:5px;min-width:0;white-space:nowrap;}
  .meeting-source-stat > svg {flex-shrink:0;}
  .meeting-source-long {display:none;}
  .meeting-roster-grid {display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,104px),1fr));gap:12px 6px;align-items:start;}
  .meeting-avatar-profile {display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;text-align:center;padding:7px 3px;}
  .meeting-avatar-profile > .profile-circle {position:relative;display:grid;place-items:center;width:66px;height:66px;border-radius:50%;border:1px solid #e4e4e7;padding:4px;}
  .dark .meeting-avatar-profile > .profile-circle {border-color:#3f3f46;}
  .meeting-avatar-profile > .profile-circle > div {width:100%;height:100%;font-size:16px;}
  .meeting-avatar-profile .profile-name {width:100%;overflow-wrap:anywhere;line-height:1.3;font-size:12px;}
  .meeting-avatar-profile .profile-reg {overflow-wrap:anywhere;font-size:11px;line-height:1.2;}
  .meeting-avatar-profile .profile-remove {position:absolute;right:-3px;top:-3px;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;border:1px solid #e4e4e7;}
  .meeting-count-strip {--count-divider:#e4e4e7;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));border:1px solid var(--count-divider);border-radius:18px;overflow:hidden;}
  .dark .meeting-count-strip {--count-divider:#3f3f46;}
  .meeting-count-cell {grid-column:span 6;display:flex;align-items:center;gap:7px;min-width:0;padding:11px 12px;font-size:12px;}
  .meeting-count-cell > svg {flex-shrink:0;}
  .meeting-count-cell > span:nth-child(2) {overflow-wrap:anywhere;}
  .meeting-count-cell > span:last-child {margin-inline-start:auto;flex-shrink:0;}
  .meeting-count-cell:nth-child(even) {border-inline-start:1px solid var(--count-divider);}
  .meeting-count-cell:nth-child(n+3) {border-top:1px solid var(--count-divider);}
  .meeting-count-cell:last-child {grid-column:1 / -1;}
  @container meeting-modal (min-width:660px) {
    .meeting-count-cell {grid-column:span 3;padding:10px 14px;border:0;}
    .meeting-count-cell:nth-child(n) {border:0;}
    .meeting-count-cell:nth-child(n+5) {grid-column:span 4;border-top:1px solid var(--count-divider);}
    .meeting-count-cell:is(:nth-child(2),:nth-child(3),:nth-child(4),:nth-child(6),:nth-child(7)) {border-inline-start:1px solid var(--count-divider);}
  }
  @container meeting-modal (max-width:350px) { .meeting-count-cell {padding:9px 8px;gap:5px;font-size:11px;} }
  .meeting-participant {display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px;min-width:0;border-radius:28px;}
  .meeting-participant-badge {justify-self:end;max-width:100%;min-width:0;}
  .meeting-detail-actions {display:grid;grid-template-columns:repeat(auto-fit,minmax(124px,1fr));gap:8px;width:100%;padding-top:12px;}
  .meeting-detail-actions > button {display:flex;align-items:center;justify-content:center;gap:5px;min-width:0;min-height:44px;white-space:normal;padding:8px 12px;font-size:13px;text-align:center;}
  .meeting-detail-actions > button svg {flex-shrink:0;}
  @container meeting-modal (min-width:660px) {
    .meeting-roster-grid {grid-template-columns:repeat(auto-fill,minmax(112px,1fr));}
    .meeting-source-long {display:inline;}.meeting-source-short {display:none;}
    .meeting-source-stat {justify-content:flex-start;padding-inline:10px;}
    .meeting-detail-actions {max-width:none;margin-inline-start:auto;}
  }
  @container meeting-modal (max-width:480px) {
    .meeting-responses {padding:12px!important;}
    .meeting-response-segment {padding:8px 7px;gap:4px;font-size:11px;}
    .meeting-response-label {gap:4px;}
    .meeting-response-label > svg {width:12px;height:12px;}
    .meeting-response-count {font-size:12px;}
    .meeting-source-stat {font-size:10px;gap:3px;}
    .meeting-source-stat svg {width:11px;height:11px;}
    .meeting-detail-actions {gap:5px;}
    .meeting-detail-actions > button {padding:0 5px;gap:3px;font-size:11px;}
    .meeting-detail-actions > button svg {width:13px;height:13px;}
    .meeting-detail-actions {grid-template-columns:repeat(2,minmax(0,1fr));}
    .meeting-participant {gap:8px;padding:11px;}
  }
  @container meeting-modal (max-width:350px) {
    .meeting-response-segment {flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px 3px;}
    .meeting-response-count {margin-inline-start:0;}
    .meeting-source-stat {gap:2px;font-size:10px;}
    .meeting-source-stat svg {display:none;}
    .meeting-detail-actions {gap:4px;}
    .meeting-detail-actions > button {font-size:10px;padding-inline:2px;}
    .meeting-detail-actions > button svg {display:block;}
    .meeting-participant {column-gap:6px;padding:9px;}
    .meeting-participant-badge > span {font-size:10px;padding-inline:6px;}
    .meeting-participant-badge svg {width:10px;height:10px;}
  }
  .faculty-meeting-modal .meeting-form-section {min-width:0;border-radius:32px;padding:16px;border:1px solid #e4e4e7;background:#fff;}
  .dark .faculty-meeting-modal .meeting-form-section {background:#18181b;border-color:#3f3f46;}
  .faculty-meeting-modal .meeting-form-section > legend {font-size:14px;padding:0 9px;}
  .faculty-meeting-modal .meeting-form-section input:not([type="checkbox"]),.faculty-meeting-modal .meeting-form-section select {border-radius:18px;}
  .faculty-meeting-modal .meeting-form-section textarea {border-radius:20px;}
  .faculty-meeting-modal :is(button,a,input,textarea,select):focus-visible {outline:2px solid #71717a;outline-offset:2px;}
  .faculty-search-field input::-webkit-search-cancel-button, .faculty-participant-search::-webkit-search-cancel-button {display:none;}
  .faculty-meeting-modal .faculty-icon-field input:focus-visible,.faculty-meeting-modal .faculty-icon-field textarea:focus-visible,.faculty-meeting-modal .faculty-icon-field select:focus-visible {outline:2px solid #71717a;outline-offset:1px;}

  .faculty-chat {display:grid;grid-template-columns:minmax(0,1fr);min-height:440px;}
  .faculty-chat-sidebar {min-width:0;display:flex;flex-direction:column;}
  .faculty-chat-thread {min-width:0;display:none;flex-direction:column;min-height:440px;}
  .faculty-chat[data-thread='true'] .faculty-chat-sidebar {display:none;}
  .faculty-chat[data-thread='true'] .faculty-chat-thread {display:flex;}
  .faculty-chat-body {height:clamp(260px,48dvh,530px);flex:0 0 auto;min-height:0;overflow-y:auto;}
  .faculty-chat-list {max-height:clamp(240px,42dvh,530px);overflow-y:auto;}
  .faculty-notes-grid {display:grid;gap:12px;grid-template-columns:minmax(0,1fr);}
  @container faculty-page (min-width: 680px) {
    .faculty-chat {grid-template-columns:minmax(230px,30%) minmax(0,1fr);}
    .faculty-chat[data-thread='true'] .faculty-chat-sidebar {display:flex;}
    .faculty-chat .faculty-chat-thread {display:flex;}
    .faculty-chat[data-thread='false'] .faculty-chat-thread {justify-content:center;}
    .faculty-chat-sidebar {border-inline-end:1px solid #e4e4e7;}
    .dark .faculty-chat-sidebar {border-color:#27272a;}
    .faculty-chat-back {display:none !important;}
    .faculty-notes-grid {grid-template-columns:repeat(2,minmax(0,1fr));}
  }
  @container faculty-page (min-width: 1050px) {.faculty-notes-grid {grid-template-columns:repeat(3,minmax(0,1fr));}}
  @container faculty-page (max-width: 380px) {
    .faculty-meeting-tabs {padding:5px;gap:3px;}
    .faculty-meeting-tabs > button {gap:4px;font-size:11px;}
    .faculty-hero-actions {grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);}
    .faculty-meeting-actions {gap:4px;}
    .faculty-meeting-actions button, .faculty-meeting-actions .meeting-complete > span {font-size:11px;}
  }
  .faculty-wizard-page :is(button, a, input, select, textarea):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }
`;

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';

const card =
  'min-w-0 rounded-[36px] border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-[40px]';

// Opaque surfaces (no transparency) so sticky headers never show content underneath.
const insetSurface =
  'border-zinc-200/80 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800';

const subtleSurface =
  'border-zinc-200/80 bg-zinc-50 dark:border-zinc-700/70 dark:bg-zinc-800/50';

// One shared surface for every pill / info tile.
const pillSurface =
  'border-zinc-200/90 bg-zinc-50 dark:border-zinc-700/70 dark:bg-zinc-800/60';

const control =
  'min-h-11 w-full rounded-full border border-zinc-200/90 bg-zinc-50 text-sm text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:ring-0 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-950 dark:focus:ring-0 dark:[color-scheme:dark]';

const input = cn(control, 'mt-1.5 px-4 py-2.5');
const textareaInput =
  'mt-1.5 min-h-24 w-full rounded-3xl border border-zinc-200/90 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:ring-0 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-950 dark:focus:ring-0 dark:[color-scheme:dark]';
const searchInput = cn(
  control,
  'min-h-9 rounded-full pl-9 pr-4 text-xs sm:min-h-11 sm:pl-10 sm:text-sm',
);
const labelClass =
  'text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:text-sm';

const buttonBase =
  'inline-flex min-h-9 max-w-full min-w-0 touch-manipulation items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-10 sm:px-4 sm:text-sm';

const secondaryBtn = cn(buttonBase, 'border-zinc-200/90 bg-white text-zinc-700 font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800');
const primaryBtn = cn(secondaryBtn, '[&>svg]:text-[#3D5875] dark:[&>svg]:text-sky-400');
const smallBtn = cn(secondaryBtn, 'min-h-8 px-3 text-xs');
const dangerBtn = cn(secondaryBtn, '[&>svg]:text-rose-600 dark:[&>svg]:text-rose-400');
const successBtn = cn(secondaryBtn, '[&>svg]:text-emerald-600 dark:[&>svg]:text-emerald-400');

// Refresh + Schedule share one size.
const heroBtn = 'min-h-11 w-full min-w-0 px-2 text-xs sm:text-sm whitespace-nowrap';

const meetingRefreshInterval = 60_000;

const TABS = [
  {
    id: 'meetings',
    label: 'Meetings',
    mobileLabel: 'Meetings',
    icon: ProjectCalendarDays,
    title: 'Meetings',
    description: 'Schedule sessions, manage invitations and review meeting details.',
    tone: 'blue',
    action: 'Schedule meeting',
    mobileAction: 'Schedule',
    accent: 'text-sky-600 dark:text-sky-400',
  },
  {
    id: 'messages',
    label: 'Messages',
    mobileLabel: 'Messages',
    icon: ProjectMessage,
    title: 'Messages',
    description: 'Connect with students and manage private conversations.',
    tone: 'violet',
    action: 'Find student',
    mobileAction: 'Find student',
    accent: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'notes',
    label: 'Supervision notes',
    mobileLabel: 'Supervision',
    icon: ProjectNote,
    title: 'Supervision notes',
    description: 'Record discussions, next steps and follow-up dates.',
    tone: 'orange',
    action: 'Add note',
    mobileAction: 'Add note',
    accent: 'text-amber-600 dark:text-amber-400',
  },
];

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

const ALL_SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

// Neutral pill: only the left symbol is coloured for completed / accepted.
const NEUTRAL_PILL =
  'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200/90 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700';

const STATUS_STYLES = {
  scheduled: {
    pill: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
    dot: 'bg-sky-500',
  },
  completed: {
    pill: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
  },
  accepted: {
    pill: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
  },
  cancelled: {
    pill: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
    dot: 'bg-rose-500',
  },
  declined: {
    pill: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
    dot: 'bg-rose-500',
  },
  pending: {
    pill: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
    dot: 'bg-amber-500',
  },
};

/* ---------- Helpers ---------- */

function getErrorMessage(error) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false)
    return 'You are offline. Reconnect to the internet and try again.';
  const raw = error?.response?.data?.error?.message || error?.message || '';
  if (/failed to fetch|network error|err_connection_refused|networkerror|load failed|econnrefused/i.test(String(raw)))
    return 'Could not reach the server. Check your connection and start the ResearchFlow API if running locally.';
  return typeof raw === 'string' && raw.trim() ? raw : 'Something went wrong. Please try again.';
}

function useOnlineStatus() {
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine !== false);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine !== false);
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    sync();
    return () => {window.removeEventListener('online', sync);window.removeEventListener('offline', sync);};
  }, []);
  return online;
}

function useDebouncedText(value, delay = 400) {
  const [debounced, setDebounced] = useState(() => String(value || '').trim());
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(String(value || '').trim()), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}


function toArray(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function formatDate(value) {
  if (!value) return 'Date not set';
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatFullDate(value) {
  if (!value) return 'Date not set';
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(value) {
  if (!value) return '';
  const match = String(value).match(/^(\d{1,2}):(\d{2})/);
  if (!match) return value;
  return `${String(match[1]).padStart(2, '0')}:${match[2]}`;
}

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || '')
      .join('')
      .toUpperCase() || '?'
  );
}

function generateMeetingCode() {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `RF-${year}-${suffix}`;
}

function getMeetingDisplayCode(meeting) {
  if (meeting?.meeting_code) return meeting.meeting_code;
  if (meeting?.code) return meeting.code;
  const raw = String(meeting?.id || '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase();
  const year = String(
    meeting?.meeting_date || new Date().getFullYear(),
  ).slice(0, 4);
  const tail = (raw.slice(-4) || 'MTG1').padEnd(4, '0');
  return `RF-${year}-${tail}`;
}

function extractStudentBranches(student) {
  const rawValues = [
    student?.branch,
    student?.branch_name,
    student?.department,
    student?.department_name,
    student?.program,
    student?.course,
    student?.profile?.branch,
    student?.profile?.department,
  ];
  return rawValues
    .map((val) => String(val ?? '').trim())
    .filter(Boolean);
}

function isAdminUser(person) {
  const roles = [
    person?.role,
    person?.user_role,
    person?.type,
    person?.profile?.role,
    person?.user?.role,
    person?.student?.role,
  ];
  return (
    person?.is_admin === true ||
    roles.some((r) => String(r ?? '').toLowerCase().includes('admin'))
  );
}

function registrationKey(value) {
  return String(value ?? '').trim().toLowerCase();
}

function manualMeetingParticipants(meeting) {
  return Array.isArray(meeting?.manual_participants) ? meeting.manual_participants.filter(p => p && p.full_name && p.registration_number && p.branch) : [];
}

function isInviteStudent(person) {
  return !isAdminUser(person) && !(
    String(person?.full_name || person?.name || '').trim().toLowerCase() === 'admin' &&
    !person?.registration_number && !person?.roll_number
  );
}

function getAvatarUrl(person) {
  const keys = [
    'avatar_url',
    'profile_picture',
    'profile_picture_url',
    'profile_image',
    'profile_image_url',
    'photo_url',
    'image_url',
    'avatar',
  ];
  for (const source of [
    person,
    person?.profile,
    person?.user,
    person?.student,
  ]) {
    for (const key of keys) {
      const value = source?.[key];
      if (typeof value === 'string' && value.trim()) return value.trim();
    }
  }
  return '';
}

function buildCompletePayload(note) {
  const text = String(note ?? '').trim();
  return { status: 'completed', ...(text ? { completion_note: text } : {}) };
}

/* ---------- Ghost Skeleton Loaders ---------- */

function GhostBlock({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-full bg-zinc-200/80 dark:bg-zinc-800',
        className,
      )}
    />
  );
}

function MeetingsGhostGrid() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading meetings"
      className="faculty-meeting-grid"
    >
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className={cn(card, 'flex flex-col overflow-hidden p-4 sm:p-5')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <GhostBlock className="h-9 w-9" />
              <GhostBlock className="h-4 w-32 rounded-lg" />
            </div>
            <GhostBlock className="h-6 w-20" />
          </div>
          <div className="mt-4 space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <GhostBlock className="h-3.5 w-full rounded-lg" />
            <GhostBlock className="h-3.5 w-full rounded-lg" />
            <GhostBlock className="h-3.5 w-full rounded-lg" />
          </div>
          <div className="mt-4 grid gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <GhostBlock className="h-7 w-28" />
            <div className="flex min-w-0 gap-2">
              <GhostBlock className="h-8 flex-1" />
              <GhostBlock className="h-8 flex-1" />
              <GhostBlock className="h-8 flex-1" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ConversationsGhostList() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading conversations"
      className="space-y-2 p-2.5"
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center gap-3 rounded-full border border-zinc-100 p-2.5 dark:border-zinc-800/80"
        >
          <GhostBlock className="h-9 w-9 shrink-0" />
          <div className="min-w-0 flex-1 space-y-2">
            <GhostBlock className="h-3.5 w-32 rounded-lg" />
            <GhostBlock className="h-3 w-44 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

function MessagesGhostThread() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading messages"
      className="flex-1 space-y-4 p-4"
    >
      <div className="flex justify-start">
        <div className="w-3/5 space-y-2 rounded-3xl border border-zinc-200/80 bg-white p-3.5 dark:border-zinc-700 dark:bg-zinc-800">
          <GhostBlock className="h-3.5 w-full rounded-lg" />
          <GhostBlock className="h-3.5 w-2/3 rounded-lg" />
        </div>
      </div>
      <div className="flex justify-end">
        <div className="w-1/2 space-y-2 rounded-3xl bg-zinc-200/60 p-3.5 dark:bg-zinc-800/80">
          <GhostBlock className="h-3.5 w-full rounded-lg" />
          <GhostBlock className="h-3.5 w-1/2 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

function NotesGhostGrid() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading supervision notes"
      className="faculty-notes-grid"
    >
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className={cn(card, 'overflow-hidden')}>
          <div
            className={cn(
              insetSurface,
              'flex items-center justify-between border-b px-4 py-3 sm:px-5',
            )}
          >
            <div className="flex items-center gap-3">
              <GhostBlock className="h-9 w-9 shrink-0" />
              <div className="space-y-1.5">
                <GhostBlock className="h-3.5 w-32 rounded-lg" />
                <GhostBlock className="h-3 w-24 rounded-lg" />
              </div>
            </div>
            <GhostBlock className="h-5 w-20" />
          </div>
          <div className="space-y-2.5 p-4 sm:p-5">
            <div className={cn('space-y-2 rounded-3xl border p-3', subtleSurface)}>
              <GhostBlock className="h-3 w-28" />
              <GhostBlock className="h-3.5 w-full rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Small UI Pieces ---------- */

function IconTile({ icon: Icon, tone = 'neutral', size = 'normal' }) {
  const tones = {
    blue: 'text-sky-600 dark:text-sky-400',
    violet: 'text-violet-600 dark:text-violet-400',
    green: 'text-emerald-600 dark:text-emerald-400',
    orange: 'text-amber-600 dark:text-amber-400',
    red: 'text-rose-600 dark:text-rose-400',
    neutral: 'text-zinc-600 dark:text-zinc-300',
  };

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800',
        size === 'small'
          ? 'h-9 w-9'
          : size === 'lg'
            ? 'h-11 w-11 sm:h-12 sm:w-12'
            : 'h-10 w-10',
        tones[tone] || tones.neutral,
      )}
    >
      <Icon
        size={size === 'small' ? 16 : size === 'lg' ? 20 : 18}
        strokeWidth={2}
        aria-hidden="true"
      />
    </span>
  );
}

function Avatar({ name, src, size = 'md' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  const sizes = {
    sm: 'h-7 w-7 text-[10px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-11 w-11 text-sm',
  };

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-900 font-semibold text-white ring-1 ring-inset ring-zinc-900/10 dark:bg-zinc-700 dark:text-white dark:ring-white/10',
        sizes[size],
      )}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name || 'User'}
          loading="lazy" decoding="async" referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}

const PROFILE_PAGE_SIZE = 12;

function FacultyParticipantProfile({person, status, source, onRemove, removeDisabled}) {
  const name = person?.full_name || person?.name || 'Student';
  const registration = person?.registration_number || 'Not specified';
  const colors = {accepted:'text-emerald-600 dark:text-emerald-400',pending:'text-amber-600 dark:text-amber-400',declined:'text-rose-600 dark:text-rose-400',added:'text-violet-600 dark:text-violet-400'};
  const labels = {accepted:'Accepted',pending:'Awaiting',declined:'Declined',added:'Added',selected:'Selected',invited:'Invited'};
  return <article className="meeting-avatar-profile" title={source || undefined}>
    <div className="profile-circle">
      <Avatar name={name} src={getAvatarUrl(person)} size="lg"/>
      {onRemove && <button type="button" disabled={removeDisabled} onClick={onRemove} aria-label={'Remove '+name} className="profile-remove bg-white text-rose-600 dark:bg-zinc-800 dark:border-zinc-600"><ProjectX size={12}/></button>}
    </div>
    <p className={cn('profile-name',heading)}>{name}</p>
    <p className={cn('profile-reg tabular-nums',muted)}><span aria-hidden="true" className="font-semibold text-violet-600 dark:text-violet-400"># </span>{registration}</p>
    {source && <span className={cn('text-[10px] font-medium text-center', source === 'Joined by ID' ? 'text-indigo-600 dark:text-indigo-400' : muted)}>{source}</span>}
    {status && <span className={cn('inline-flex items-center gap-1 text-[10px] font-medium',colors[status] || muted)}><span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"/>{labels[status] || status}</span>}
  </article>;
}

function ProfilePager({page,count,onChange}) {
  const pages=Math.max(1,Math.ceil(count/PROFILE_PAGE_SIZE));
  if(pages<=1)return null;
  return <nav aria-label="Participant pages" className="flex items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
    <button type="button" disabled={page<=1} onClick={()=>onChange(page-1)} className={smallBtn}><ArrowLeft size={13}/> Previous</button>
    <span className={cn('text-xs tabular-nums',muted)}>{page} / {pages}</span>
    <button type="button" disabled={page>=pages} onClick={()=>onChange(page+1)} className={smallBtn}>Next <ProjectChevronRight size={13}/></button>
  </nav>;
}

function StatusBadge({ status }) {
  const normalized = String(status || 'scheduled').toLowerCase();
  const style = STATUS_STYLES[normalized] || STATUS_STYLES.scheduled;
  const isDone = normalized === 'completed' || normalized === 'accepted';
  const label = normalized.replaceAll('_', ' ');

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize leading-none sm:text-xs',
        style.pill,
      )}
    >
      {isDone ? (
        <ProjectCheckCircle2
          size={12}
          aria-hidden="true"
          className="shrink-0 text-emerald-600 dark:text-emerald-400"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn('h-1.5 w-1.5 rounded-full', style.dot)}
        />
      )}
      {label}
    </span>
  );
}

function InlineAlert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-full border border-rose-200 bg-rose-50/90 px-4 py-2.5 text-xs text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-300 sm:text-sm"
    >
      <AlertCircle
        size={16}
        className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400"
      />
      <p className="min-w-0 flex-1">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="rounded-full p-1 transition  "
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

function EmptyState({
  icon: Icon,
  tone = 'neutral',
  title,
  description,
  action,
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center rounded-[28px] border border-dashed border-zinc-200 px-4 py-8 text-center dark:border-zinc-700">
      <IconTile icon={Icon} tone={tone} size="lg" />
      <h3 className={cn('mt-3.5 text-sm sm:text-base', heading)}>{title}</h3>
      <p
        className={cn(
          'mx-auto mt-1 max-w-md text-xs leading-5 sm:text-sm sm:leading-6',
          muted,
        )}
      >
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ---------- Anchored Popovers (Delete + Complete share one positioning hook) ---------- */

function DeleteConfirmation({ title, pending, error, onCancel, onConfirm, cancelMeeting = false }) {
  return (
    <Modal centered closeDisabled={pending} id={cancelMeeting ? "cancel-meeting-confirmation" : "delete-meeting-confirmation"} icon={cancelMeeting ? ProjectCancel : ProjectTrash2} tone="red"
      title={cancelMeeting ? "Cancel meeting?" : "Delete meeting?"} subtitle={cancelMeeting ? "The meeting will be marked cancelled and its record retained." : "This action removes the meeting and cannot be undone."} onClose={onCancel}>
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-[24px] border border-zinc-200 bg-zinc-50/50 p-3.5 dark:border-zinc-700 dark:bg-zinc-800/40">
          <IconTile icon={ProjectCalendarDays} tone="red" size="small" />
          <p className={cn('min-w-0 break-words text-sm', heading)}>{title || 'Meeting'}</p>
        </div>
        <InlineAlert message={error} />
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onCancel} disabled={pending} className={secondaryBtn}>Cancel</button>
          <button type="button" onClick={onConfirm} disabled={pending} className={dangerBtn}>
            {pending ? <Loader2 size={15} className="animate-spin" /> : <>{cancelMeeting ? <ProjectCancel size={15}/> : <ProjectTrash2 size={15}/>}</>}
            {pending ? (cancelMeeting ? 'Cancelling…' : 'Deleting…') : (cancelMeeting ? 'Cancel meeting' : 'Delete')}
          </button>
        </div>
      </div>
    </Modal>
  );
}

function CompleteConfirmation({ title, pending, error, onCancel, onConfirm }) {
  const [note, setNote] = useState('');
  return (
    <Modal centered closeDisabled={pending} id="complete-meeting-confirmation" icon={ProjectCheckCircle2} tone="green"
      title="Complete meeting" subtitle="Mark this session as completed." onClose={onCancel}>
      <form className="space-y-4" onSubmit={event => {event.preventDefault(); if (!pending) onConfirm(note);}}>
        <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-zinc-200 p-3 dark:border-zinc-700">
          <IconTile icon={ProjectCalendarDays} tone="blue" size="small" />
          <p className={cn('min-w-0 flex-1 break-words text-sm', heading)}>{title || 'Meeting'}</p>
          <StatusBadge status="scheduled"/>
        </div>
        <div className="min-w-0">
          <label htmlFor="meeting-completion-note" className={labelClass}>Completion note <span className={muted}>(optional)</span></label>
          <textarea id="meeting-completion-note" rows={3} maxLength={1000} value={note}
            onChange={event => setNote(event.target.value)} disabled={pending} placeholder="Add meeting outcome or next steps…" 
            className={cn(textareaInput,'min-h-24 resize-y rounded-[20px]')}/>
          <p className={cn('mt-1 text-right text-xs tabular-nums',muted)}>{note.length}/1000</p>
        </div>
        <InlineAlert message={error} />
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onCancel} disabled={pending} className={secondaryBtn}>Cancel</button>
          <button type="submit" disabled={pending} className={successBtn}>
            {pending ? <Loader2 size={15} className="animate-spin"/> : <ProjectCheckCircle2 size={15}/>}
            {pending ? 'Completing…' : 'Complete'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Modal ---------- */

function Modal({
  title,
  subtitle,
  icon,
  tone = 'neutral',
  onClose,
  children,
  id,
  wide = false,
  compactTop = false,
  centered = false,
  elevated = false,
  inactive = false,
  closeDisabled = false,
}) {
  const dialog = useRef(null);
  const closeButton = useRef(null);

  useLayoutEffect(() => {
    const body = document.body;
    const root = document.documentElement;
    const focusedBefore = document.activeElement;
    if (body.style.position === 'fixed' && root.style.overflow === 'hidden') {
      return () => {
        if (focusedBefore instanceof HTMLElement && focusedBefore.isConnected) {
          requestAnimationFrame(() => {if (focusedBefore.isConnected) focusedBefore.focus({ preventScroll: true });});
        }
      };
    }
    const scrollY = window.scrollY;
    const originalBody = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    const originalOverflow = root.style.overflow;
    const originalScrollBehavior = root.style.scrollBehavior;
    const focused = document.activeElement;
    Object.assign(body.style, {
      position: 'fixed',
      top: `-${scrollY}px`,
      width: '100%',
      overflow: 'hidden',
    });
    root.style.overflow = 'hidden';
    root.style.scrollBehavior = 'auto';

    return () => {
      Object.assign(body.style, originalBody);
      root.style.overflow = originalOverflow;
      window.scrollTo(0, scrollY);
      root.style.scrollBehavior = originalScrollBehavior;
      if (focused instanceof HTMLElement && focused.isConnected)
        focused.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    if (dialog.current) { const body = dialog.current.querySelector('.faculty-meeting-modal-body'); if (body) body.scrollTop = 0; }
    closeButton.current?.focus({ preventScroll: true });
  }, [id]);

  useLayoutEffect(() => {
    if (dialog.current) dialog.current.inert = inactive;
  }, [inactive]);

  function handleDialogKeys(event) {
    if (inactive) return;
    if (event.key === 'Escape') {
      event.stopPropagation();
      if (!closeDisabled) onClose();
    } else if (event.key === 'Tab') {
      event.stopPropagation();
      const items = [
        ...(dialog.current?.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary',
        ) || []),
      ].filter(
        (item) => item.getClientRects().length > 0 && item.tabIndex >= 0,
      );
      const first = items[0];
      const last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  }

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 flex justify-center bg-zinc-950/45 backdrop-blur-[3px]',
        centered ? 'z-[120] items-center p-4' : elevated ? 'z-[120]' : 'z-[100]',
        centered ? '' : compactTop
          ? 'items-start p-3 pt-14 sm:p-4 sm:pt-16'
          : 'items-center p-3 sm:p-5',
      )}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !closeDisabled) onClose();
      }}
    >
      <div
        ref={dialog}
        onKeyDown={handleDialogKeys}
        role="dialog"
        aria-modal={inactive ? undefined : true}
        aria-hidden={inactive || undefined}
        aria-labelledby={id}
        className={cn(
          'faculty-meeting-modal flex min-h-0 w-full flex-col overflow-hidden border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900',
          centered ? 'max-h-[90dvh] max-w-md rounded-[32px]' : compactTop
            ? 'max-h-[82dvh] max-w-md rounded-[28px]'
            : cn(
                'max-h-[calc(100dvh-32px)] rounded-[32px]',
                wide ? 'max-w-5xl' : 'max-w-2xl',
              ),
        )}
      >
        <div
          className={cn(
            'relative z-10 flex shrink-0 items-center justify-between gap-3 border-b',
            compactTop ? 'px-4 py-3' : 'p-4 sm:p-5',
            insetSurface,
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <IconTile icon={icon} tone={tone} size="small" />
            <div className="min-w-0">
              <h2
                id={id}
                className={cn(
                  'break-words',
                  compactTop ? 'text-sm sm:text-base' : 'text-base sm:text-lg',
                  heading,
                )}
              >
                {title}
              </h2>
              {subtitle && (
                <p className={cn('mt-0.5 text-xs', muted)}>{subtitle}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            ref={closeButton}
            onClick={onClose}
            disabled={closeDisabled}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition  dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-200 "
          >
            <X size={15} />
          </button>
        </div>

        <div className={cn('faculty-meeting-modal-body faculty-meeting-scroll', compactTop ? 'p-4' : 'p-4 sm:p-6')}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}

function IconFieldControl({ icon: Icon, tone, value, children, multiline = false }) {
  const filled = String(value ?? '').trim().length > 0;
  return (
    <div className={cn('faculty-icon-field relative mt-1.5 min-w-0 w-full', multiline && 'faculty-icon-field-multiline')}>
      <span aria-hidden="true" className={cn('pointer-events-none absolute left-3 z-[1] flex h-7 w-7 items-center justify-center rounded-full', multiline ? 'top-2.5' : 'top-1/2 -translate-y-1/2', filled ? tone : 'text-zinc-400 dark:text-zinc-500')}>
        <Icon size={16} className="shrink-0" />
      </span>
      {children}
    </div>
  );
}

function Field({ label, htmlFor, children, className }) {
  const [FieldIcon, tone] = /search/i.test(label) ? [ProjectSearch, 'text-sky-600 dark:text-sky-400'] : /date/i.test(label) ? [ProjectCalendarDays, 'text-sky-600 dark:text-sky-400'] : /time/i.test(label) ? [ProjectClock3, 'text-amber-600 dark:text-amber-400'] : /branch|semester|student/i.test(label) ? [ProjectUsers, 'text-emerald-600 dark:text-emerald-400'] : /link/i.test(label) ? [Link2, 'text-sky-600 dark:text-sky-400'] : /location/i.test(label) ? [MapPin, 'text-rose-600 dark:text-rose-400'] : /format/i.test(label) ? [ProjectVideo, 'text-emerald-600 dark:text-emerald-400'] : /agenda|summary|steps/i.test(label) ? [ProjectNote, 'text-amber-600 dark:text-amber-400'] : /status/i.test(label) ? [ProjectCheckCircle2, 'text-emerald-600 dark:text-emerald-400'] : /id/i.test(label) ? [ProjectHash, 'text-violet-600 dark:text-violet-400'] : [ProjectNote, 'text-violet-600 dark:text-violet-400'];
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={htmlFor} className={labelClass}>{label}</label>
      <IconFieldControl icon={FieldIcon} tone={tone} value={children?.props?.value} multiline={children?.type === 'textarea'}>
        {children}
      </IconFieldControl>
    </div>
  );
}

function RoundedSelect({ id, value, onChange, children, className }) {
  return (
    <div className={cn('relative mt-1.5 min-w-0', className)}>
      <select
        id={id}
        value={value}
        onChange={onChange}
        className={cn(control, 'appearance-none px-4 py-2.5 pr-10')}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
      />
    </div>
  );
}

function StudentResults({ query, students, onPick, isPicked }) {
  return (
    <div className="mt-2 max-h-44 overflow-y-auto faculty-meeting-scroll rounded-3xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
      {query.isPaused && !query.data ? (
        <p className={cn('p-3 text-xs', muted)}>Connection unavailable. Reconnect to load students.</p>
      ) : query.isFetching && !query.data ? (
        <div className="space-y-2 p-3">
          <GhostBlock className="h-9 w-full rounded-full" />
          <GhostBlock className="h-9 w-full rounded-full" />
        </div>
      ) : query.isError ? (
        <p className="p-3 text-xs text-rose-500">
          {getErrorMessage(query.error)}
        </p>
      ) : students.length === 0 ? (
        <p className={cn('p-3 text-xs', muted)}>
          No matching students found.
        </p>
      ) : (
        students.map((student) => {
          const studentId = student.id || student.student_id;
          const selected = Boolean(isPicked?.(studentId));

          return (
            <button
              type="button"
              key={studentId}
              disabled={!studentId || selected}
              onClick={() => onPick({ ...student, id: studentId })}
              className="flex w-full items-center gap-3 border-b border-zinc-100 px-3.5 py-3 text-left last:border-0 enabled:hover:bg-zinc-50 dark:border-zinc-800 dark:enabled:hover:bg-zinc-800/60"
            >
              <Avatar
                name={student.full_name || student.name}
                src={getAvatarUrl(student)}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">
                  {student.full_name || student.name || 'Student'}
                </p>
                <p className={cn('truncate text-xs', muted)}>
                  {[student.registration_number, student.roll_number].filter(Boolean).join(' · ') || student.email || ''}
                  {(student.branch || student.department) &&
                    ` · ${student.branch || student.department}`}
                  {student.semester && ` · Sem ${student.semester}`}
                </p>
              </div>
              {selected ? <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"><ProjectCheckCircle2 size={14}/> Selected</span> : <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700"><ProjectPlus size={15}/></span>}
            </button>
          );
        })
      )}
    </div>
  );
}

/* ---------- Full Schedule & Edit Meeting Form (All DB Branches + Sem 1-8 + Rounded Controls) ---------- */

function branchMatches(student, selectedBranch) {
  if (!selectedBranch) return true;
  const target = String(selectedBranch).trim().toLowerCase();
  return extractStudentBranches(student).some(
    (b) => b.toLowerCase() === target,
  );
}

function filterInviteRoster(roster, { branch, semester, search }) {
  const terms = search
    .toLowerCase()
    .split(/[,\n]+/)
    .map((value) => value.trim())
    .filter(Boolean);

  return roster
    .filter((student) => {
      if (branch && !branchMatches(student, branch)) return false;
      if (semester && String(student.semester ?? '').trim() !== semester)
        return false;

      const fields = [
        student.full_name,
        student.name,
        student.registration_number,
        student.roll_number,
        ...extractStudentBranches(student),
        student.semester ? `sem ${student.semester}` : '',
        student.semester ? `semester ${student.semester}` : '',
      ];

      return (
        terms.length === 0 ||
        terms.some((term) =>
          fields.some((field) =>
            String(field ?? '')
              .toLowerCase()
              .includes(term),
          ),
        )
      );
    })
    .sort((a, b) =>
      String(a.full_name || a.name || '').localeCompare(
        String(b.full_name || b.name || ''),
      ),
    );
}

const meetingTeamFields = [
  {
    key: 'supervisor_id',
    nameKey: 'supervisor_name',
    inputKey: 'supervisor_display_name',
    placeholder: 'e.g. Dr. Anjali Singh',
    label: 'Meeting supervisor',
    fallback: 'Use meeting organizer',
  },
  {
    key: 'coordinator_id',
    nameKey: 'coordinator_name',
    inputKey: 'coordinator_display_name',
    placeholder: 'e.g. Prof. Rahul Kumar',
    label: 'Coordinator',
    fallback: 'No coordinator assigned',
  },
  {
    key: 'faculty_supervision_id',
    nameKey: 'faculty_supervision_name',
    inputKey: 'faculty_supervision_display_name',
    placeholder: 'e.g. Dr. Priya Verma',
    label: 'Faculty supervision',
    fallback: 'No faculty assigned',
  },
];

function roleNames(meeting, { inputKey, nameKey }) {
  const names = meeting?.[`${inputKey}s`] ?? meeting?.[`${nameKey}s`];
  if (Array.isArray(names)) return names;
  const name = meeting?.[inputKey] || meeting?.[nameKey];
  return name ? [name] : [];
}

function cleanTeamNames(values) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

function MeetingForm({
  onClose,
  onSubmit,
  loading,
  requestError,
  meeting,
}) {
  const { user } = useAuth();
  const today = new Date().toLocaleDateString('en-CA');
  const initialMeetingCode = useMemo(
    () => (meeting ? getMeetingDisplayCode(meeting) : generateMeetingCode()),
    [meeting],
  );

  const [form, setForm] = useState({
    title: meeting?.title || '',
    agenda: meeting?.agenda || '',
    meetingCode: initialMeetingCode,
    meetingDate: meeting?.meeting_date || today,
    startTime: meeting?.start_time?.slice(0, 5) || '10:00',
    endTime: meeting?.end_time?.slice(0, 5) || '10:30',
    meetingMode: meeting?.meeting_mode || 'online',
    meetingLink: meeting?.meeting_link || '',
    location: meeting?.location || '',
    status: meeting?.status || 'scheduled',
  });

  const [teamNames, setTeamNames] = useState(() =>
    Object.fromEntries(
      meetingTeamFields.map((field) => {
        const names = roleNames(meeting, field);
        return [field.inputKey, names.length ? names : ['']];
      }),
    ),
  );
  const [studentSearch, setStudentSearch] = useState('');
  const [branch, setBranch] = useState(meeting?.target_branch || '');
  const [semester, setSemester] = useState(
    meeting?.target_semester ? String(meeting.target_semester) : '',
  );
  const [selectedStudents, setSelectedStudents] = useState(() => {
    if (!meeting) return [];
    const existing = toArray(meeting.participants || meeting.students || [], 'participants');
    return existing
      .map((p) => {
        const st = p.student || p.profile || p;
        const id = p.student_id || st.id;
        if (!id) return null;
        return {
          ...st,
          id,
          full_name: st.full_name || st.name || 'Student',
        };
      })
      .filter((student) => Boolean(student) && !isAdminUser(student));
  });
  const [manualParticipants, setManualParticipants] = useState(() => manualMeetingParticipants(meeting));
  const [manualDraft, setManualDraft] = useState({full_name:'', registration_number:'', branch:''});
  const [manualOpen, setManualOpen] = useState(false);
  const [selectedPage,setSelectedPage] = useState(1);
  const [manualError, setManualError] = useState('');
  const existingResponses = useMemo(() => new Map(toArray(meeting?.participants || meeting?.students || [], 'participants').map(p => [p.student_id || p.student?.id || p.profile?.id || p.id, String(p.response || '').trim().toLowerCase()])), [meeting]);
  const existingIds = new Set(existingResponses.keys());
  const canRemoveStudent = id => !existingIds.has(id) || ['pending', 'awaiting', 'declined', 'rejected'].includes(existingResponses.get(id));
  const selectedProfiles = [
    ...selectedStudents.map(person => ({key:'registered:'+person.id, person, status: existingIds.has(person.id) ? ({accepted:'accepted', pending:'pending', awaiting:'pending', declined:'declined', rejected:'declined'}[existingResponses.get(person.id)] || 'invited') : 'selected', onRemove: canRemoveStudent(person.id) ? () => removeStudent(person.id) : null})),
    ...manualParticipants.map(person=>({key:'manual:'+registrationKey(person.registration_number),person,status:'added',onRemove:()=>setManualParticipants(current=>current.filter(p=>registrationKey(p.registration_number)!==registrationKey(person.registration_number)))}))
  ];
  const selectedCurrentPage = Math.min(selectedPage,Math.max(1,Math.ceil(selectedProfiles.length/PROFILE_PAGE_SIZE)));
  const [codeCopied, setCodeCopied] = useState(false);
  const [formError, setFormError] = useState('');

  // A single cached roster supplies branches, semesters and local search.
  // /supervision/eligible-students returns the invitation roster in one response.
  const studentsQuery = useQuery({
    queryKey: ['supervision-invite-roster', user?.id],
    queryFn: () => api.listSupervisionInviteStudents(),
    enabled: Boolean(user?.id),
    staleTime: 300_000,
    gcTime: 900_000,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const roster = useMemo(() => {
    const byId = new Map();
    for (const student of toArray(studentsQuery.data, 'students')) {
      const id = student.id || student.student_id;
      if (id && isInviteStudent(student)) byId.set(id, {...student, id});
    }
    return [...byId.values()];
  }, [studentsQuery.data]);

  const branches = useMemo(() => {
    const collected = new Set();
    const metadata = [
      ...toArray(studentsQuery.data?.branches, 'branches'),
      ...toArray(studentsQuery.data?.departments, 'departments'),
    ];
    for (const item of metadata) {
      const name = typeof item === 'string' ? item : item?.name || item?.branch || item?.department || item?.branch_name;
      if (name && String(name).trim()) collected.add(String(name).trim());
    }
    for (const student of roster) for (const branchName of extractStudentBranches(student)) collected.add(branchName);
    if (meeting?.target_branch) collected.add(String(meeting.target_branch).trim());
    return [...collected].sort((a,b) => a.localeCompare(b));
  }, [studentsQuery.data, roster, meeting?.target_branch]);

  const students = useMemo(
    () =>
      filterInviteRoster(roster, {
        branch,
        semester,
        search: studentSearch,
      }),
    [roster, branch, semester, studentSearch],
  );

  const picked = useMemo(
    () => new Set(selectedStudents.map((student) => student.id)),
    [selectedStudents],
  );
  const allSelected =
    students.length > 0 &&
    students.every((student) => picked.has(student.id));

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleBranchChange(nextBranch) {
    setBranch(nextBranch);
  }

  function handleSemesterChange(nextSemester) {
    setSemester(nextSemester);
  }

  // Filters only narrow the list. Invitations always require an explicit selection.
  function selectStudents(candidates) {
    const registrations = new Set(manualParticipants.map(p => registrationKey(p.registration_number)));
    const allowed = candidates.filter(p => !registrations.has(registrationKey(p.registration_number)));
    setSelectedStudents(current => [...new Map([...current, ...allowed].map(p => [p.id,p])).values()]);
    setFormError(allowed.length === candidates.length ? '' : 'Remove the matching manual participant before inviting their account.');
  }

  function removeStudent(studentId) {
    if (!canRemoveStudent(studentId)) return;
    setSelectedStudents(current => current.filter(p => p.id !== studentId));
  }

  function addManualParticipant() {
    const person = Object.fromEntries(Object.entries(manualDraft).map(([key,value])=>[key,value.trim()]));
    const reg = registrationKey(person.registration_number);
    if (!person.full_name || !reg || !person.branch) {
      setManualError('Enter name, registration number and branch.');
      return;
    }
    if (manualParticipants.length >= 100) {
      setManualError('A meeting can contain up to 100 manual participants.');
      return;
    }
    if (manualParticipants.some(p => registrationKey(p.registration_number) === reg)) {
      setManualError('This registration number is already in the manual list.');
      return;
    }
    const account = [...selectedStudents, ...roster].find(p => registrationKey(p.registration_number) === reg);
    if (account) {
      setManualError(picked.has(account.id) ? 'This student is already selected.' : 'A ResearchFlow account matches this registration number. Select it from the results to notify the student.');
      setStudentSearch(person.registration_number);
      if (!picked.has(account.id)) {setBranch('');setSemester('');}
      return;
    }
    setManualParticipants(current => [...current,person]);
    setManualDraft({full_name:'',registration_number:'',branch:''});
    setManualError('');
    setFormError('');
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(form.meetingCode);
      setCodeCopied(true);
      notifyCopy('Meeting ID copied');
      setTimeout(() => setCodeCopied(false), 1800);
    } catch {
      notifyCopy('Unable to copy meeting ID', true);
    }
  }

  function submit(event) {
    event.preventDefault();
    setFormError('');

    if (form.title.trim().length < 3) {
      setFormError('Title must contain at least 3 characters.');
      return;
    }

    if (Object.values(manualDraft).some(value => value.trim())) {
      setManualOpen(true);
      setFormError('Add or clear the unfinished manual participant before saving.');
      return;
    }
    if (!meeting && !selectedStudents.length && !manualParticipants.length) {
      setFormError('Select an existing student or add a manual participant.');
      return;
    }

    if (!form.meetingDate || !form.startTime || !form.endTime) {
      setFormError('Choose a date, start time and end time.');
      return;
    }

    if (form.meetingMode === 'in_person' && !form.location.trim()) {
      setFormError('Enter a location for the in-person meeting.');
      return;
    }

    if (form.endTime <= form.startTime) {
      setFormError('End time must be later than start time.');
      return;
    }

    if (
      form.meetingMode === 'online' &&
      form.meetingLink.trim() &&
      !/^https?:\/\/.+/i.test(form.meetingLink.trim())
    ) {
      setFormError('Meeting link must start with http:// or https://.');
      return;
    }

    onSubmit({
      title: form.title.trim(),
      agenda: form.agenda.trim(),
      meeting_code: form.meetingCode.trim(),
      ...(branch ? { target_branch: branch } : {}),
      ...(semester ? { target_semester: semester } : {}),
      ...Object.fromEntries(
        meetingTeamFields.flatMap((field) => {
          const names = cleanTeamNames(teamNames[field.inputKey]);
          if (
            meeting &&
            JSON.stringify(names) ===
              JSON.stringify(roleNames(meeting, field))
          )
            return [];
          return [[`${field.inputKey}s`, names]];
        }),
      ),
      student_ids: selectedStudents.filter(student => !existingIds.has(student.id)).map(student => student.id),
      ...(meeting ? { remove_student_ids: [...existingIds].filter(id => canRemoveStudent(id) && !selectedStudents.some(p => p.id === id)) } : {}),
      manual_participants: manualParticipants,
      meeting_date: form.meetingDate,
      start_time: form.startTime,
      end_time: form.endTime,
      meeting_mode: form.meetingMode,
      meeting_link:
        form.meetingMode === 'online'
          ? form.meetingLink.trim() || null
          : null,
      location:
        form.meetingMode === 'in_person' ? form.location.trim() : null,
      ...(meeting ? { status: form.status } : {}),
    });
  }

  return (
    <Modal
      id="schedule-meeting-title"
      wide
      icon={ProjectCalendarDays}
      tone="blue"
      title={meeting ? 'Edit meeting' : 'Schedule a meeting'}
      subtitle={
        meeting
          ? 'Update schedule, branch invitations, or meeting details.'
          : 'Set the agenda, share the Meeting ID, and notify branch students.'
      }
      onClose={onClose}
      closeDisabled={loading}
    >
      <form onSubmit={submit} className="space-y-5">
        <section className="meeting-form-section space-y-3.5">
          <h3 className={cn('flex items-center gap-2.5 text-sm',heading)}><IconTile icon={ProjectNote} tone="violet" size="small"/> Meeting details</h3>
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <Field label="Meeting title" htmlFor="meeting-title">
            <input
              id="meeting-title"
              className={input}
              value={form.title}
              onChange={(event) => update('title', event.target.value)}
              placeholder="e.g. Final Year Project Review"
              maxLength={180}
              required
            />
          </Field>

          <div className="min-w-0 sm:w-56">
            <span className={labelClass}>Meeting ID</span>
            <div
              className={cn(
                'mt-1.5 flex min-h-11 items-center justify-between gap-2 rounded-full border px-4 py-2.5',
                pillSurface,
              )}
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <ProjectHash size={13} />
                {form.meetingCode}
              </span>
              <button
                type="button"
                onClick={copyCode}
                title="Copy Meeting ID"
                className="rounded-full p-1 text-zinc-500 transition   dark:text-zinc-400  "
              >
                {codeCopied ? (
                  <span className="text-xs font-medium">Copied</span>
                ) : (
                  <ProjectCopy size={14} />
                )}
              </button>
            </div>
          </div>
        </div>

          <Field label="Agenda" htmlFor="meeting-agenda">
          <textarea
            id="meeting-agenda"
            rows={3}
            className={cn(textareaInput, 'resize-y')}
            value={form.agenda}
            onChange={(event) => update('agenda', event.target.value)}
            placeholder="What should students prepare or discuss?"
            maxLength={5000}
          />
        </Field>
        </section>
        <fieldset
          className={cn(
            'meeting-form-section space-y-3.5',
          )}
        >
          <legend className={cn('flex items-center gap-2', heading)}>
            <ProjectCalendarDays size={16} className="text-sky-600 dark:text-sky-400"/> Meeting schedule
          </legend>
          <div className="grid min-w-0 gap-3 min-[460px]:grid-cols-2 md:grid-cols-3">
            <Field label="Date" htmlFor="meeting-date" className="min-w-0">
              <input
                id="meeting-date"
                type="date"
                className={cn(input, 'min-w-0 tabular-nums')}
                min={meeting ? undefined : today}
                value={form.meetingDate}
                onChange={(event) =>
                  update('meetingDate', event.target.value)
                }
                required
              />
            </Field>

            <Field
              label="Start time"
              htmlFor="meeting-start"
              className="min-w-0"
            >
              <input
                id="meeting-start"
                type="time"
                className={cn(input, 'min-w-0 tabular-nums')}
                value={form.startTime}
                onChange={(event) =>
                  update('startTime', event.target.value)
                }
                required
              />
            </Field>

            <Field
              label="End time"
              htmlFor="meeting-end"
              className="min-w-0"
            >
              <input
                id="meeting-end"
                type="time"
                className={cn(input, 'min-w-0 tabular-nums')}
                value={form.endTime}
                onChange={(event) => update('endTime', event.target.value)}
                required
              />
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Meeting format"
              htmlFor="meeting-format"
              className="min-w-0"
            >
              <RoundedSelect
                id="meeting-format"
                value={form.meetingMode}
                onChange={(event) =>
                  update('meetingMode', event.target.value)
                }
              >
                <option value="online">Online meeting</option>
                <option value="in_person">In person</option>
              </RoundedSelect>
            </Field>

            {meeting && (
              <Field
                label="Status"
                htmlFor="meeting-status"
                className="min-w-0"
              >
                <RoundedSelect
                  id="meeting-status"
                  value={form.status}
                  onChange={(event) => update('status', event.target.value)}
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </RoundedSelect>
              </Field>
            )}
          </div>

          {form.meetingMode === 'online' ? (
            <Field label="Meeting link (optional)" htmlFor="meeting-link">
              <input
                id="meeting-link"
                type="url"
                className={input}
                value={form.meetingLink}
                onChange={(event) =>
                  update('meetingLink', event.target.value)
                }
                placeholder="https://meet.google.com/..."
              />
            </Field>
          ) : (
            <Field label="Location" htmlFor="meeting-location">
              <input
                id="meeting-location"
                className={input}
                value={form.location}
                onChange={(event) =>
                  update('location', event.target.value)
                }
                placeholder="e.g. Department seminar room"
                required
              />
            </Field>
          )}
        </fieldset>

        <fieldset
          className={cn(
            'meeting-form-section space-y-3.5',
          )}
        >
          <legend className={cn('flex items-center gap-2', heading)}>
            <ProjectUsers size={16} className="text-violet-600 dark:text-violet-400"/> Supervision team
          </legend>
          <p className={cn('text-xs leading-5', muted)}>
            Type the names you want students to see in Meeting Details.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {meetingTeamFields.map(({ inputKey, label, placeholder }) => (
              <fieldset
                key={inputKey}
                className="min-w-0 space-y-2 rounded-[24px] border border-zinc-200 p-3 dark:border-zinc-700"
              >
                <legend className={labelClass}>{label}</legend>
                {teamNames[inputKey].map((name, index) => (
                  <div
                    key={index}
                    className="flex min-w-0 items-center gap-2"
                  >
                    <IconFieldControl icon={ProjectPerson} tone="text-violet-600 dark:text-violet-400" value={name}>
                    <input
                      type="text"
                      className={cn(input, 'mt-0')}
                      value={name}
                      placeholder={placeholder}
                      maxLength={120}
                      aria-label={`${label} ${index + 1}`}
                      onChange={(event) => {
                        const next = event.target.value;
                        setTeamNames((current) => ({
                          ...current,
                          [inputKey]: current[inputKey].map(
                            (item, position) =>
                              position === index ? next : item,
                          ),
                        }));
                      }}
                    />
                    </IconFieldControl>
                    {teamNames[inputKey].length > 1 && (
                      <button
                        type="button"
                        className={cn(secondaryBtn, 'w-10 shrink-0 px-0')}
                        aria-label={`Remove ${label} ${index + 1}`}
                        onClick={() =>
                          setTeamNames((current) => ({
                            ...current,
                            [inputKey]: current[inputKey].filter(
                              (_, position) => position !== index,
                            ),
                          }))
                        }
                      >
                        <X size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  className={cn(secondaryBtn, 'min-h-8 w-full text-xs')}
                  onClick={() =>
                    setTeamNames((current) => ({
                      ...current,
                      [inputKey]: [...current[inputKey], ''],
                    }))
                  }
                >
                  <ProjectPlus size={14} aria-hidden="true" /> Add name
                </button>
              </fieldset>
            ))}
          </div>
        </fieldset>

        {/* Branch & Semester Student Selection */}
        <fieldset
          className={cn(
            'meeting-form-section space-y-3.5',
          )}
        >
          <legend className={cn('flex items-center gap-2', heading)}>
            <ProjectUsers size={16} className="text-emerald-600 dark:text-emerald-400"/> Meeting participants
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Select branch" htmlFor="meeting-branch">
              <RoundedSelect
                id="meeting-branch"
                value={branch}
                onChange={(event) => handleBranchChange(event.target.value)}
              >
                <option value="">All branches</option>
                {branches.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </RoundedSelect>
            </Field>

            <Field label="Select semester" htmlFor="meeting-semester">
              <RoundedSelect
                id="meeting-semester"
                value={semester}
                onChange={(event) => handleSemesterChange(event.target.value)}
              >
                <option value="">All semesters</option>
                {ALL_SEMESTERS.map((value) => (
                  <option key={value} value={value}>
                    Semester {value}
                  </option>
                ))}
              </RoundedSelect>
            </Field>
          </div>

          {branch && (
            <div className="flex items-center gap-2 rounded-full border border-sky-200/80 bg-sky-50/70 px-4 py-2 text-xs text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-300">
              <Bell size={14} className="shrink-0" />
              <span>
                Meeting notification will be sent to selected{' '}
                <strong>{branch}</strong>
                {semester ? ` (Semester ${semester})` : ''} students.
              </span>
            </div>
          )}

          <Field
            label="Search by name, branch or registration number"
            htmlFor="meeting-students"
          >
            <input
              id="meeting-students"
              type="search"
              className={input}
              value={studentSearch}
              onChange={(event) => setStudentSearch(event.target.value)}
              placeholder="Search student name or registration number"
            />
          </Field>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              className="text-xs font-semibold text-zinc-700 dark:text-zinc-200"
              role="status"
            >
              {studentsQuery.isPending
                ? 'Loading students…'
                : `${students.length} matches · ${selectedStudents.length} selected`}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={smallBtn}
                disabled={loading || !selectedStudents.some(p => canRemoveStudent(p.id))}
                onClick={() => setSelectedStudents(current => current.filter(p => !canRemoveStudent(p.id)))}
              >
                {meeting ? 'Remove unaccepted' : 'Clear selected'}
              </button>
              <button
                type="button"
                className={smallBtn}
                disabled={
                  loading ||
                  !students.length ||
                  allSelected ||
                  studentsQuery.isError
                }
                onClick={() => selectStudents(students)}
              >
                {allSelected
                  ? 'All matches selected'
                  : `Select all ${students.length} matches`}
              </button>
            </div>
          </div>

          {studentsQuery.isError && <button type="button" onClick={() => studentsQuery.refetch()} disabled={studentsQuery.isFetching} className={smallBtn}><ProjectRefreshCw size={14}/> Retry students</button>}
          <StudentResults
            query={studentsQuery}
            students={students.slice(0, 50)}
            onPick={(student) => selectStudents([student])}
            isPicked={(id) => picked.has(id)}
          />

          {students.length > 50 && (
            <p className={cn('text-xs', muted)}>
              Showing 50 results. Click &ldquo;Select all&rdquo; to include all{' '}
              {students.length} matching students.
            </p>
          )}

          <div className="rounded-[26px] border border-zinc-200 bg-zinc-50/60 p-3.5 dark:border-zinc-700 dark:bg-zinc-800/30">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <IconTile icon={ProjectUsers} tone="violet" size="small"/>
                <div className="min-w-0">
                  <p className={cn('text-sm',heading)}>Student not on ResearchFlow?</p>
                  <p className={cn('text-xs',muted)}>Add name, registration number and branch.</p>
                </div>
              </div>
              <button type="button" disabled={loading} aria-expanded={manualOpen} onClick={()=>setManualOpen(v=>!v)} className={secondaryBtn}>{manualOpen ? <ProjectChevronDown size={14}/> : <ProjectPlus size={14}/>} {manualOpen?'Hide form':'Add manually'}</button>
            </div>
            {manualOpen && <div className="mt-3 space-y-3 border-t border-zinc-200 pt-3 dark:border-zinc-700">
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ['full_name','Student name','Full name',120],
                  ['registration_number','Registration number','Registration no.',60],
                  ['branch','Branch','e.g. CSE',120]
                ].map(([key,label,placeholder,max])=><Field key={key} label={label} htmlFor={'manual-'+key}>
                  <input id={'manual-'+key} className={input} value={manualDraft[key]} maxLength={max} placeholder={placeholder} list={key==='branch'?'manual-branch-options':undefined} onChange={e=>{setManualDraft(p=>({...p,[key]:e.target.value}));setManualError('');}}/>
                </Field>)}
                <datalist id="manual-branch-options">{branches.map(name=><option key={name} value={name}/>)}</datalist>
              </div>
              <InlineAlert message={manualError}/>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className={cn('text-xs',muted)}>Enter the student details.</p>
                <div className="flex gap-2">
                  <button type="button" className={secondaryBtn} onClick={()=>{setManualDraft({full_name:'',registration_number:'',branch:''});setManualError('');}}>Clear</button>
                  <button type="button" disabled={loading} className={primaryBtn} onClick={addManualParticipant}><ProjectPlus size={14}/> Add participant</button>
                </div>
              </div>
            </div>}
          </div>

          {(selectedStudents.length > 0 || manualParticipants.length > 0) && <section className="space-y-2.5 rounded-[26px] border border-zinc-200 p-3.5 dark:border-zinc-700">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className={cn('text-sm',heading)}>Selected participants ({selectedStudents.length + manualParticipants.length})</h3>
              <span className={cn('text-xs',muted)}>{selectedStudents.length} selected · {manualParticipants.length} added</span>
            </div>
            <div className="meeting-roster-grid">
              {selectedProfiles.slice((selectedCurrentPage-1)*PROFILE_PAGE_SIZE,selectedCurrentPage*PROFILE_PAGE_SIZE).map(({key,...profile})=><FacultyParticipantProfile key={key} {...profile} removeDisabled={loading}/>)}
            </div>
            <ProfilePager page={selectedCurrentPage} count={selectedProfiles.length} onChange={setSelectedPage}/>
          </section>}
        </fieldset>

        <InlineAlert message={formError || requestError} />

        <div className="grid grid-cols-[1fr_1.4fr] gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800 sm:flex sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className={secondaryBtn}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={cn(primaryBtn, 'px-5')}
          >
            {loading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <ProjectCalendarDays size={15} />
            )}
            {loading
              ? meeting
                ? 'Saving...'
                : 'Scheduling...'
              : meeting
                ? 'Save changes'
                : 'Schedule meeting'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Message Composer ---------- */

function MessageComposer({ onSend, loading, disabled = false }) {
  const [message, setMessage] = useState('');

  function submit(event) {
    event.preventDefault();
    const text = message.trim();
    if (!text || loading || disabled) return;
    onSend(text, () => setMessage(''));
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-end gap-2 border-t border-zinc-200/80 p-3 dark:border-zinc-800 sm:p-4"
    >
      <textarea
        className={cn(textareaInput, 'mt-0 min-h-11 max-h-32 resize-y rounded-full py-2.5')}
        rows={1}
        maxLength={5000}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Write a message..."
        aria-label="Message"
        disabled={disabled || loading}
      />
      <button
        type="submit"
        disabled={!message.trim() || loading || disabled}
        aria-label="Send message"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-[#3D5875] transition hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-sky-400 "
      >
        {loading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <ProjectSend size={16} />
        )}
      </button>
    </form>
  );
}

/* ---------- Note Form ---------- */

function NoteForm({
  onClose,
  onSubmit,
  loading,
  note,
  meeting,
  requestError,
  nested = false,
}) {
  const { user } = useAuth();
  const online = useOnlineStatus();
  const [form, setForm] = useState({
    studentId: note?.student_id || '',
    meetingId: meeting?.id || note?.meeting_id || '',
    projectId: note?.project_id || '',
    summary: note?.summary || '',
    nextSteps: note?.next_steps || '',
    followUpDate: note?.follow_up_date || '',
  });

  const [studentSearch, setStudentSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const studentSearchRef = useRef(null);
  const debouncedStudentSearch = useDebouncedText(studentSearch);
  const meetingStudents = useMemo(() => {
    const byId = new Map();
    const people = meeting?.participants || meeting?.students || [];
    for (const item of Array.isArray(people) ? people : []) {
      const profile = item.student || item.profile || item;
      const id = item.student_id || profile.id;
      if (id && !isAdminUser(profile)) byId.set(id, {...profile, id});
    }
    return [...byId.values()];
  }, [meeting]);

  const studentsQuery = useQuery({
    queryKey: ['faculty-student-search', user?.id, debouncedStudentSearch],
    queryFn: () => api.searchStudents(debouncedStudentSearch),
    enabled: Boolean(user?.id && !note && !selectedStudent && debouncedStudentSearch.length >= 2 && debouncedStudentSearch === studentSearch.trim()),
    staleTime: 300_000,
    gcTime: 600_000,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const students = toArray(studentsQuery.data, 'students').filter(
    (student) => !isAdminUser(student),
  );

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (!online || loading || (!note && !form.studentId) || !form.summary.trim())
      return;

    onSubmit({
      ...(!note && { student_id: form.studentId }),
      meeting_id: form.meetingId.trim() || null,
      project_id: form.projectId.trim() || null,
      summary: form.summary.trim(),
      next_steps: form.nextSteps.trim() || null,
      follow_up_date: form.followUpDate || null,
    });
  }

  return (
    <Modal
      id="add-note-title"
      icon={ProjectNote}
      tone="orange"
      title={note ? 'Edit supervision note' : 'Add supervision note'}
      subtitle="Record discussion outcomes and the next steps."
      elevated={nested}
      closeDisabled={loading}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <section className="meeting-form-section space-y-3">
          <div className="flex items-center gap-2.5"><IconTile icon={ProjectPerson} tone="violet" size="small"/><h3 className={cn('text-sm', heading)}>Student information</h3></div>
        {note ? (
          <p className={cn('text-sm font-medium', muted)}>
            {note.student?.full_name || note.student_name || 'Student note'}
          </p>
        ) : selectedStudent ? (
          <div
            className={cn(
              'flex items-center gap-3 rounded-full border px-4 py-2.5',
              subtleSurface,
            )}
          >
            <Avatar
              name={selectedStudent.full_name || selectedStudent.name}
              src={getAvatarUrl(selectedStudent)}
            />
            <div className="min-w-0 flex-1">
              <p className={cn('truncate text-sm', heading)}>
                {selectedStudent.full_name || selectedStudent.name}
              </p>
              <p className={cn('text-xs', muted)}>Selected student</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedStudent(null);
                update('studentId', '');
              }}
              aria-label="Remove selected student"
              className="rounded-full p-1.5 text-zinc-500  dark:text-zinc-400 "
            >
              <X size={15} />
            </button>
          </div>
        ) : (
          <div>
            <label htmlFor="note-student" className={labelClass}>
              Find student <span className="text-rose-500">*</span>
            </label>
            <div className="relative mt-1.5">
              <ProjectSearch
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                id="note-student"
                className={searchInput}
                ref={studentSearchRef}
                value={studentSearch}
                onChange={(event) => setStudentSearch(event.target.value)}
                placeholder="Search student name or registration number"
              />
            </div>

            {!studentSearch.trim() && meetingStudents.length > 0 && (
              <div className="mt-2 space-y-1.5">
                <p className={cn('text-xs', muted)}>Meeting participants</p>
                <StudentResults query={{isPending:false,isFetching:false,isError:false}} students={meetingStudents}
                  onPick={student=>{setSelectedStudent(student);update('studentId', student.id || student.student_id);setStudentSearch('');}} />
              </div>
            )}
            {studentSearch.trim().length >= 2 && debouncedStudentSearch !== studentSearch.trim() && <p className={cn('px-3 py-2 text-xs', muted)}>Searching…</p>}
            {studentSearch.trim().length >= 2 && debouncedStudentSearch === studentSearch.trim() && (
              <StudentResults
                query={studentsQuery}
                students={students}
                onPick={(student) => {
                  setSelectedStudent(student);
                  update('studentId', student.id || student.student_id);
                  setStudentSearch('');
                }}
              />
            )}
          </div>
        )}

        </section>
        <section className="meeting-form-section space-y-3">
          <div className="flex items-center gap-2.5"><IconTile icon={ProjectCalendarDays} tone="blue" size="small"/><h3 className={cn('text-sm', heading)}>Linked work</h3></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Meeting ID (optional)" htmlFor="note-meeting">
            <input
              id="note-meeting"
              className={input}
              readOnly={Boolean(meeting)}
              value={meeting ? getMeetingDisplayCode(meeting) : form.meetingId}
              onChange={(event) => update('meetingId', event.target.value)}
              placeholder="Meeting UUID"
            />
          </Field>

          <Field label="Project ID (optional)" htmlFor="note-project">
            <input
              id="note-project"
              className={input}
              value={form.projectId}
              onChange={(event) => update('projectId', event.target.value)}
              placeholder="Project UUID"
            />
          </Field>
        </div>

        </section>
        <section className="meeting-form-section space-y-3">
          <div className="flex items-center gap-2.5"><IconTile icon={ProjectNote} tone="orange" size="small"/><h3 className={cn('text-sm', heading)}>Discussion &amp; follow-up</h3></div>
        <Field label="Discussion summary" htmlFor="note-summary">
          <textarea
            id="note-summary"
            rows={3}
            className={cn(textareaInput, 'resize-y')}
            value={form.summary}
            onChange={(event) => update('summary', event.target.value)}
            placeholder="What was discussed? What feedback was given?"
            maxLength={10000}
            required
          />
        </Field>

        <Field label="Next steps" htmlFor="note-next">
          <textarea
            id="note-next"
            rows={2}
            className={cn(textareaInput, 'resize-y')}
            value={form.nextSteps}
            onChange={(event) => update('nextSteps', event.target.value)}
            placeholder="Tasks, deliverables and action items"
            maxLength={10000}
          />
        </Field>

        <Field label="Follow-up date (optional)" htmlFor="note-followup">
          <input
            id="note-followup"
            type="date"
            className={input}
            value={form.followUpDate}
            onChange={(event) =>
              update('followUpDate', event.target.value)
            }
          />
        </Field>

        </section>
        <InlineAlert message={!online ? 'You are offline. Your note is still here; reconnect before saving.' : requestError} />

        <div className="grid grid-cols-[1fr_1.4fr] gap-2 border-t border-zinc-100 pt-3.5 dark:border-zinc-800 sm:flex sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className={secondaryBtn}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={
              !online || loading || (!note && !form.studentId) || !form.summary.trim()
            }
            className={cn(primaryBtn, 'px-5')}
          >
            {loading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <ProjectCheckCircle2 size={15} />
            )}
            {loading ? 'Saving note...' : 'Save supervision note'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Meeting Card ---------- */

function MeetingInfoRow({ icon: Icon, label, value, tone = "text-sky-600 dark:text-sky-400", action }) {
  const present = value != null && String(value).trim() && !/^(not specified|not added|unassigned|name unavailable|location unavailable|—|-)$/i.test(String(value).trim());
  return <div className="flex min-w-0 items-start justify-between gap-3 border-b border-zinc-100 py-2.5 last:border-0 dark:border-zinc-800"><span className="flex shrink-0 max-w-[48%] items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400"><Icon size={15} className={cn("shrink-0", present ? tone : "text-zinc-400")} />{label}</span><span className={cn("min-w-0 break-words text-right text-xs font-semibold sm:text-sm", present ? "text-zinc-900 dark:text-zinc-100" : muted)}>{present ? value : "Not specified"}{action}</span></div>;
}

function MeetingCard({
  meeting,
  onOpen,
  onComplete,
  onCancelMeeting,
  onEdit,
  onDelete,
  isDeleting,
  canManage,
}) {
  const [copiedId, setCopiedId] = useState(false);

  const status = String(meeting.status || 'scheduled').toLowerCase();
  const isCompleted = status === 'completed';
  const isInPerson = meeting.meeting_mode === 'in_person';
  const meetingCode = getMeetingDisplayCode(meeting);
  const mentorDisplay =
    meeting.mentor_name ||
    meeting.supervisor_name ||
    meeting.host_name ||
    'Not specified';

  const tone = isCompleted
    ? 'green'
    : status === 'cancelled'
      ? 'red'
      : 'blue';

  const meetingLink = /^https?:\/\//i.test(meeting.meeting_link || '')
    ? meeting.meeting_link
    : null;

  async function handleCopyMeetingId(event) {
    event.preventDefault();
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(meetingCode);
      setCopiedId(true);
      notifyCopy('Meeting ID copied');
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      notifyCopy('Unable to copy meeting ID', true);
    }
  }

  return (
    <article
      className={cn(
        card,
        'flex min-w-0 flex-col justify-between overflow-hidden',
      )}
    >
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-2 border-b border-zinc-100 px-3.5 py-3 dark:border-zinc-800 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <IconTile icon={ProjectCalendarDays} tone={tone} size="small" />
          <h3
            onClick={() => onOpen(meeting)}
            className={cn(
              'cursor-pointer break-words text-sm sm:text-[15px]',
              heading,
            )}
          >
            {meeting.title}
          </h3>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1 max-w-[50%]">
          <StatusBadge status={status} />
          <button
            type="button"
            onClick={() => onOpen(meeting)}
            aria-label="Open meeting details"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 transition    "
          >
            <ProjectArrowUpRight size={15} />
          </button>
        </div>
      </div>

      {/* Details Rows */}
      <div
        onClick={() => onOpen(meeting)}
        className="cursor-pointer divide-y divide-zinc-100 px-4 dark:divide-zinc-800 sm:px-4"
      >
        {(Array.isArray(meeting.participants) || Array.isArray(meeting.manual_participants)) && <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
          <span className={cn('inline-flex items-center gap-2 font-medium',muted)}><ProjectUsers size={15} className="shrink-0 text-emerald-600 dark:text-emerald-400"/> Participants</span>
          <span className="text-right font-semibold">{(meeting.participants?.length || 0)+manualMeetingParticipants(meeting).length}{manualMeetingParticipants(meeting).length>0 && <span className={cn('ml-1 text-[11px] font-normal',muted)}>({manualMeetingParticipants(meeting).length} manual)</span>}</span>
        </div>}
        <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            <ProjectPerson size={15} strokeWidth={2.5} className={cn("shrink-0", mentorDisplay !== 'Not specified' ? "text-violet-600 dark:text-violet-400" : "text-zinc-400")} />
            Mentor
          </span>
          <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
            {mentorDisplay}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            <ProjectCalendarDays size={15} strokeWidth={2.5} className={cn("shrink-0", meeting.meeting_date ? "text-sky-600 dark:text-sky-400" : "text-zinc-400")} />
            Date
          </span>
          <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
            {formatDate(meeting.meeting_date)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            <ProjectClock3 size={15} strokeWidth={2.5} className={cn("shrink-0", meeting.start_time ? "text-amber-600 dark:text-amber-400" : "text-zinc-400")} />
            Time
          </span>
          <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {formatTime(meeting.start_time) || "Not specified"}
            {meeting.end_time ? ` – ${formatTime(meeting.end_time)}` : ''}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex items-center gap-2 font-medium', muted)}
          >
            {isInPerson ? (
              <MapPin size={15} strokeWidth={2.5} className={cn("shrink-0", meeting.location ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400")} />
            ) : (
              <ProjectVideo size={15} strokeWidth={2.5} className={cn("shrink-0", meeting.meeting_mode ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-400")} />
            )}
            Format
          </span>
          <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
            {meeting.meeting_mode ? (isInPerson ? 'In person' : 'Online') : 'Not specified'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
          <span
            className={cn('inline-flex shrink-0 items-center gap-2 font-medium', muted)}
          >
            {isInPerson ? (
              <MapPin size={15} strokeWidth={2.5} className={cn("shrink-0", meeting.location ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400")} />
            ) : (
              <Link2 size={15} strokeWidth={2.5} className={cn("shrink-0", meetingLink ? "text-sky-600 dark:text-sky-400" : "text-zinc-400")} />
            )}
            {isInPerson ? 'Location' : 'Meeting link'}
          </span>
          {isInPerson ? (
            <span className="min-w-0 truncate font-semibold text-zinc-900 dark:text-zinc-100">
              {meeting.location || 'Not added'}
            </span>
          ) : meetingLink ? (
            <a
              href={meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="min-w-0 truncate font-semibold text-sky-600  dark:text-sky-400"
            >
              {meetingLink.replace(/^https?:\/\//i, '')}
            </a>
          ) : (
            <span className={cn('min-w-0 truncate font-medium', muted)}>
              No link added
            </span>
          )}
        </div>

        {meeting.target_branch && (
          <div className="flex items-center justify-between gap-2 py-2 text-xs sm:text-[13px]">
            <span
              className={cn(
                'inline-flex items-center gap-2 font-medium',
                muted,
              )}
            >
              <ProjectUsers size={15} strokeWidth={2.5} className={cn("shrink-0", meeting.target_branch ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400")} />
              Branch
            </span>
            <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
              {meeting.target_branch}
              {meeting.target_semester
                ? ` · Sem ${meeting.target_semester}`
                : ''}
            </span>
          </div>
        )}
      </div>

      {/* Footer: Meeting ID + Complete, Edit & anchored Delete */}
      <div className="faculty-meeting-footer border-t border-zinc-100 bg-zinc-50/70 px-3 py-3 dark:border-zinc-800 dark:bg-zinc-800/40 sm:px-4">
        <button
          type="button"
          onClick={handleCopyMeetingId}
          title={`Copy Meeting ID: ${meetingCode}`}
          aria-label={`Copy Meeting ID ${meetingCode}`}
          className="meeting-id inline-flex self-start max-w-full justify-center items-center gap-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-zinc-700 transition  dark:bg-zinc-800 dark:text-zinc-200  sm:text-xs"
        >
          <ProjectHash size={12} className="text-indigo-600 dark:text-indigo-400" />
          <span className="meeting-id-text">{meetingCode}</span>
          {copiedId ? (
            <span className="font-sans text-xs">Copied</span>
          ) : (
            <ProjectCopy size={12} className="text-sky-600 dark:text-sky-400" />
          )}
        </button>

        {canManage && (
          <div
            className="faculty-meeting-actions"
            onClick={(event) => event.stopPropagation()}
          >
            

            
            {status === 'scheduled' && (
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label="Complete meeting"
                title="Complete meeting"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onComplete(meeting, event.currentTarget);
                }}
                className="meeting-complete border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50"
              >
                <ProjectCheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400" />
                <span className="meeting-action-label">Complete</span>
              </button>
            )}
            {status === 'scheduled' && <button type="button" title="Cancel meeting" aria-label="Cancel meeting" className="meeting-cancel border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800" onClick={event=>{event.preventDefault();event.stopPropagation();onCancelMeeting(meeting);}}><ProjectCancel size={14} className="text-rose-500"/><span className="meeting-action-label">Cancel</span></button>}
            {status === "completed" && <span className="meeting-state border border-emerald-200 bg-emerald-50 font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300" title="Completed"><ProjectCheckCircle2 size={13}/><span className="meeting-action-label">Completed</span></span>}
            {status === "cancelled" && <span className="meeting-state border border-rose-200 bg-rose-50 font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300" title="Cancelled"><ProjectCancel size={13}/><span className="meeting-action-label">Cancelled</span></span>}

            <button
              type="button"
              title="Edit meeting"
              aria-label="Edit meeting"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onEdit(meeting);
              }}
              className="meeting-edit border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50"
            >
              <ProjectEdit3
                size={14}
                className="text-violet-600 dark:text-violet-400"
              />
              <span className="meeting-action-label">Edit</span>
            </button>

            <button
              type="button"
              disabled={isDeleting}
              title="Delete meeting"
              aria-label="Delete meeting"
              aria-haspopup="dialog"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onDelete(meeting, event.currentTarget);
              }}
              className="meeting-delete border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50"
            >
              <ProjectTrash2 size={14} className="text-rose-500" />
              <span className="meeting-action-label">Delete</span>
            </button>
          </div>
        )}

      </div>
    </article>
  );
}

/* ---------- Meeting Details Modal ---------- */

function MeetingDetails({ meeting, onClose, onRequestEdit }) {
  const { user, role } = useAuth();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [completeTarget, setCompleteTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(false);
  const queryClient = useQueryClient();
  const [noteOpen, setNoteOpen] = useState(false);
  const [linkMessage, setLinkMessage] = useState('');
  useEffect(() => {
    if (!linkMessage) return;
    const timer = setTimeout(() => setLinkMessage(''), 2400);
    return () => clearTimeout(timer);
  }, [linkMessage]);
  const [studentFilter, setStudentFilter] = useState('');
  const [rosterPage, setRosterPage] = useState(1);

  const detailQuery = useQuery({
    queryKey: ['supervision-meeting', meeting.id, user?.id],
    queryFn: () => api.getSupervisionMeeting(meeting.id),
    enabled: Boolean(user?.id && meeting.id),
    staleTime: 0,
    retry: false,
    refetchOnMount: true,
    refetchOnReconnect: true,
    refetchInterval: meetingRefreshInterval,
    refetchOnWindowFocus: true,
  });

  const detail = detailQuery.data?.meeting || detailQuery.data || meeting;
  const participants = toArray(detail.participants || detail.students || [], 'participants').filter(
    (participant) =>
      !isAdminUser(participant.student || participant.profile || participant),
  );
  const manualParticipants = manualMeetingParticipants(detail);

  const isInPerson = detail.meeting_mode === 'in_person';
  const meetingCode = getMeetingDisplayCode(detail);

  const noteMutation = useMutation({
    retry: false,
    mutationFn: (payload) => api.createSupervisionNote(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supervision-notes'] });
      setNoteOpen(false);
    },
  });

  const statusMutation = useMutation({
    retry: false,
    mutationFn: (payload) =>
      api.updateSupervisionMeeting(meeting.id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['supervision-meetings'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['supervision-meeting', meeting.id],
        }),
      ]);
      setCompleteTarget(null);
      setCancelTarget(false);
    },
  });

  const deleteMeeting = useMutation({
    retry: false,
    mutationFn: () => api.deleteSupervisionMeeting(meeting.id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['supervision-meetings'],
      });
      setDeleteTarget(null);
      onClose();
    },
  });

  const canManage =
    role === 'admin' || (user && detail.faculty_id === user.id);

  const canAddNote =
    canManage || (Boolean(user) && detail.supervisor_id === user.id);
  const searchTerm = studentFilter.trim().toLowerCase();
  const responseOf = p => String(p.response || 'pending').trim().toLowerCase();
  const sourceOf = p => {
    const source = String(p.join_source || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
    return ['code', 'id', 'meeting_id', 'meeting_code', 'join_by_id', 'joined_by_id', 'join_by_code'].includes(source) ? 'code' : source;
  };
  const acceptedCount = participants.filter(p=>responseOf(p)==='accepted').length;
  const declinedCount = participants.filter(p=>['declined','rejected'].includes(responseOf(p))).length;
  const pendingCount = participants.length-acceptedCount-declinedCount;
  const invitedCount = participants.filter(p=>sourceOf(p)==='invited').length;
  const registeredRegs = new Set(participants.map(p=>registrationKey((p.student || p.profile || p).registration_number)).filter(Boolean));
  const seenManual = new Set();
  const uniqueManual = manualParticipants.filter(p=>{
    const reg=registrationKey(p.registration_number);
    if(!reg || registeredRegs.has(reg) || seenManual.has(reg))return false;
    seenManual.add(reg);return true;
  });
  const profiles = [
    ...participants.map(p=>({
      key:'registered:'+(p.student_id || p.student?.id || p.profile?.id || p.id),
      person:p.student || p.profile || p,
      status:responseOf(p)==='accepted'?'accepted':['declined','rejected'].includes(responseOf(p))?'declined':'pending',
      source:sourceOf(p)==='code'?'Joined by ID':sourceOf(p)==='invited'?'Invited by faculty':undefined
    })),
    ...uniqueManual.map(person=>({key:'added:'+registrationKey(person.registration_number),person,status:'added',source:'Added by faculty'}))
  ];
  const filteredProfiles=profiles.filter(({person})=>[person.full_name,person.name,person.registration_number,person.roll_number,person.branch].some(v=>String(v??'').toLowerCase().includes(searchTerm))).sort((a,b)=>String(a.person.full_name||a.person.name||'').localeCompare(String(b.person.full_name||b.person.name||'')));
  const currentRosterPage=Math.min(rosterPage,Math.max(1,Math.ceil(filteredProfiles.length/PROFILE_PAGE_SIZE)));
  const shownProfiles=filteredProfiles.slice((currentRosterPage-1)*PROFILE_PAGE_SIZE,currentRosterPage*PROFILE_PAGE_SIZE);
  const isScheduled = String(detail.status || 'scheduled').toLowerCase() === 'scheduled';
  const actionCount = 1 + (canManage ? 2 + (isScheduled ? 2 : 0) : 0) + (canAddNote ? 1 : 0);
  const meetingLink = /^https?:\/\//i.test(detail.meeting_link || '')
    ? detail.meeting_link
    : null;

  async function copyText(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
      setLinkMessage(msg);
      notifyCopy(msg);
    } catch {
      notifyCopy('Copy failed. Select manually.', true);
    }
  }

  const infoTiles = [
    {
      icon: Hash,
      tone: 'violet',
      label: 'Meeting ID',
      value: meetingCode,
    },
    {
      icon: CalendarDays,
      tone: 'blue',
      label: 'Date',
      value: formatDate(detail.meeting_date),
    },
    {
      icon: Clock3,
      tone: 'orange',
      label: 'Time',
      value: `${formatTime(detail.start_time)} – ${formatTime(detail.end_time)}`,
    },
    {
      icon: isInPerson ? MapPin : Video,
      tone: 'green',
      label: 'Format',
      value: isInPerson ? 'In person' : 'Online',
    },
  ];

  return (
    <Modal
      id="meeting-details-title"
      icon={ProjectCalendarDays}
      tone="blue"
      title={detail.title || 'Meeting details'}
      wide
      subtitle="Meeting information, ID and student responses."
      inactive={noteOpen || Boolean(completeTarget) || Boolean(deleteTarget)}
      onClose={onClose}
    >
      <div className="space-y-3.5">
        {detailQuery.isPending && !detailQuery.data && <div role="status" className="flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-xs text-sky-700 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-300"><Loader2 size={15} className="animate-spin"/> Loading complete meeting details…</div>}
        {detailQuery.isError && <InlineAlert message={getErrorMessage(detailQuery.error)} />}
        <div className={cn(card, 'flex flex-wrap items-center justify-between gap-3 p-3.5')}>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={detail.status || 'scheduled'} />
            <button
              type="button"
              onClick={() => copyText(meetingCode, 'Meeting ID copied.')}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-1.5 font-mono text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
            >
              <ProjectHash size={12} className="text-indigo-600 dark:text-indigo-400" />
              {meetingCode}
              {linkMessage === 'Meeting ID copied.' ? <span className="font-sans text-xs">Copied</span> : <ProjectCopy size={12} className="text-sky-600 dark:text-sky-400" />}
            </button>
          </div>

          <button
            type="button"
            className={smallBtn}
            disabled={detailQuery.isFetching}
            onClick={() => detailQuery.refetch()}
          >
            <ProjectRefreshCw
              size={13}
              className={detailQuery.isFetching ? 'animate-spin' : ''}
              aria-hidden="true"
            />
            <span>
              {detailQuery.isFetching ? 'Refreshing…' : 'Refresh'}
            </span>
          </button>
        </div>

        <div className="meeting-detail-grid">
          <section className={cn(card, 'p-4')}>
            <h3 className={cn('mb-2 flex items-center gap-2 text-sm', heading)}><IconTile icon={ProjectCalendarDays} tone="blue" size="small"/> Meeting information</h3>
            <MeetingInfoRow icon={ProjectHash} label="Meeting ID" value={meetingCode} tone="text-violet-600 dark:text-violet-400" action={<button type="button" aria-label="Copy meeting ID" onClick={() => copyText(meetingCode, 'Meeting ID copied.')} className="ml-2 inline-flex text-zinc-500 dark:text-zinc-400">{linkMessage === 'Meeting ID copied.' ? <span className="text-xs">Copied</span> : <ProjectCopy size={13}/>}</button>}/>
            <MeetingInfoRow icon={ProjectCalendarDays} label="Date" value={detail.meeting_date ? formatDate(detail.meeting_date) : null}/>
            <MeetingInfoRow icon={ProjectClock3} label="Time" value={detail.start_time ? [formatTime(detail.start_time), detail.end_time && formatTime(detail.end_time)].filter(Boolean).join(' – ') : null} tone="text-amber-600 dark:text-amber-400"/>
            <MeetingInfoRow icon={isInPerson ? MapPin : Video} label="Format" value={detail.meeting_mode ? (isInPerson ? 'In person' : 'Online') : null} tone="text-emerald-600 dark:text-emerald-400"/>
            <MeetingInfoRow icon={ProjectUsers} label="Branch" value={detail.target_branch} tone="text-emerald-600 dark:text-emerald-400"/>
            <MeetingInfoRow icon={ProjectGraduationCap} label="Semester" value={detail.target_semester}/>
          </section>
          <section className={cn(card, 'p-4')}>
            <h3 className={cn('mb-2 flex items-center gap-2 text-sm', heading)}><IconTile icon={ProjectUsers} tone="violet" size="small"/> Meeting faculty</h3>
            <MeetingInfoRow icon={ProjectPerson} label="Organizer" value={detail.host_name} tone="text-violet-600 dark:text-violet-400"/>
            {meetingTeamFields.map(field => <MeetingInfoRow key={field.key} icon={ProjectUsers} label={field.label} value={roleNames(detail, field).join(', ') || (field.key === 'supervisor_id' && !detail[field.key] ? detail.host_name : null)} tone="text-emerald-600 dark:text-emerald-400"/>)}
          </section>
        </div>
        <div className="meeting-detail-grid">
          <section className={cn(card, 'overflow-hidden')}>
            <h3
              className={cn(
                insetSurface,
                'flex items-center gap-2 border-b px-4 py-2.5 text-sm',
                heading,
              )}
            >
              <ProjectNote
                size={15}
                aria-hidden="true"
                className={detail.agenda ? "text-amber-600 dark:text-amber-400" : "text-zinc-400"}
              />{' '}
              Agenda
            </h3>
            <p
              className={cn(
                'whitespace-pre-wrap break-words p-4 text-sm leading-6',
                muted,
              )}
            >
              {detail.agenda || 'No agenda added.'}
            </p>
          </section>
          <section className={cn(card, 'overflow-hidden')}>
            <h3
              className={cn(
                insetSurface,
                'flex items-center gap-2 border-b px-4 py-2.5 text-sm',
                heading,
              )}
            >
              {isInPerson ? (
                <MapPin
                  size={15}
                  aria-hidden="true"
                  className="text-sky-600 dark:text-sky-400"
                />
              ) : (
                <ProjectVideo
                  size={15}
                  aria-hidden="true"
                  className="text-emerald-600 dark:text-emerald-400"
                />
              )}
              {isInPerson ? 'Location' : 'Meeting link'}
            </h3>
            <div className="space-y-3 p-4">
              <p className={cn('break-all text-sm', muted)}>
                {isInPerson
                  ? detail.location || 'Location unavailable'
                  : meetingLink || 'Students can join using Meeting ID'}
              </p>
              {!isInPerson && meetingLink && (
                <div className="flex flex-wrap gap-2">
                  {detail.status === 'scheduled' && (
                    <a
                      href={meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={primaryBtn}
                    >
                      Join online{' '}
                      <ProjectArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      copyText(meetingLink, 'Meeting link copied.')
                    }
                    className={secondaryBtn}
                  >
                    {linkMessage === 'Meeting link copied.' ? <><ProjectCheck size={15} /> Copied</> : <><Clipboard size={14} aria-hidden="true" /> Copy link</>}
                  </button>
                </div>
              )}

            </div>
          </section>
        </div>

        {String(detail.status || '').toLowerCase() === 'completed' && (
          <section className={cn(card, 'p-4')}>
            <div className="flex items-center gap-3">
              <IconTile icon={ProjectCheckCircle2} tone="green" size="small" />
              <div className="min-w-0 flex-1">
                <h3 className={cn('text-sm', heading)}>Meeting completed</h3>
                {detail.completed_at && <p className={cn('text-xs', muted)}>{formatDate(detail.completed_at)}</p>}
              </div>
              <StatusBadge status="completed" />
            </div>
            {detail.completion_note && <div className="mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <p className={cn('text-xs font-medium', muted)}>Completion note</p>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-zinc-800 dark:text-zinc-200">{detail.completion_note}</p>
            </div>}
          </section>
        )}

        <section className={cn(card,'meeting-responses space-y-3 p-4')} aria-labelledby="student-response-heading">
          <div className="flex items-center gap-2.5"><IconTile icon={ProjectUsers} tone="green" size="small"/><h3 id="student-response-heading" className={cn('text-sm sm:text-base',heading)}>Meeting participants</h3></div>
          <div className="meeting-count-strip bg-white dark:bg-zinc-900" aria-label="Participant summary">
            {[
              ['Total',profiles.length,ProjectUsers,'text-zinc-700 dark:text-zinc-200'],
              ['Invited',invitedCount,ProjectUsers,'text-sky-600 dark:text-sky-400'],
              ['Joined by ID',participants.filter(p=>sourceOf(p)==='code').length,ProjectHash,'text-indigo-600 dark:text-indigo-400'],
              ['Added',uniqueManual.length,ProjectPlus,'text-violet-600 dark:text-violet-400'],
              ['Accepted',acceptedCount,ProjectCheckCircle2,'text-emerald-600 dark:text-emerald-400'],
              ['Awaiting',pendingCount,ProjectClock3,'text-amber-600 dark:text-amber-400'],
              ['Declined',declinedCount,ProjectCancel,'text-rose-600 dark:text-rose-400']
            ].map(([label,count,Icon,color])=><div key={label} className="meeting-count-cell"><Icon size={13} className={count > 0 ? color : 'text-zinc-400 dark:text-zinc-500'}/><span className={muted}>{label}</span><span className={cn('font-semibold tabular-nums',count > 0 ? color : 'text-zinc-400 dark:text-zinc-500')}>{count}</span></div>)}
          </div>
          {profiles.length>0 && <div className="relative min-w-0">
            <ProjectSearch size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"/>
            <input type="search" aria-label="Search meeting participants" value={studentFilter} onChange={event=>{setStudentFilter(event.target.value);setRosterPage(1);}} placeholder="Search name or registration no." className={cn(control,'faculty-participant-search min-h-10 pl-10 pr-10 text-xs sm:text-sm')}/>
            {studentFilter && <button type="button" aria-label="Clear participant search" onClick={()=>{setStudentFilter('');setRosterPage(1);}} className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-zinc-500"><ProjectX size={13}/></button>}
          </div>}
          {shownProfiles.length?<>
            <div className="meeting-roster-grid">
              {shownProfiles.map(({key,...profile})=><FacultyParticipantProfile key={key} {...profile}/>)}
            </div>
            <ProfilePager page={currentRosterPage} count={filteredProfiles.length} onChange={setRosterPage}/>
          </>:<div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-zinc-200 py-5 text-center dark:border-zinc-700"><ProjectUsers size={22} className="text-zinc-400"/><p className={cn('text-xs font-medium',muted)}>{profiles.length?'No matching students.':detailQuery.isPending?'Loading participants…':'No participants available.'}</p></div>}
        </section>

        <footer className="border-t border-zinc-100 dark:border-zinc-800">
          <div data-count={actionCount} className="meeting-detail-actions" aria-label="Meeting actions">
            <button type="button" onClick={onClose} className={secondaryBtn}><ProjectX size={14} aria-hidden="true"/><span>Close</span></button>
            {canManage && isScheduled && (
              <button type="button" aria-haspopup="dialog" disabled={statusMutation.isPending}
                onClick={event=>{statusMutation.reset();setCompleteTarget(event.currentTarget);}} className={successBtn}>
                <ProjectCheckCircle2 size={14} aria-hidden="true"/><span>Complete</span>
              </button>
            )}
            {canManage && isScheduled && <button type="button" disabled={statusMutation.isPending} className={dangerBtn} onClick={()=>{statusMutation.reset();setCancelTarget(true);}}><ProjectCancel size={14}/><span>Cancel meeting</span></button>}
            {canManage && (
              <button type="button" onClick={()=>{onClose();onRequestEdit(detail);}} className={secondaryBtn}>
                <ProjectEdit3 size={14} className="text-violet-600 dark:text-violet-400"/><span>Edit</span>
              </button>
            )}
            {canManage && (
              <button type="button" aria-haspopup="dialog" disabled={deleteMeeting.isPending}
                onClick={event=>{deleteMeeting.reset();setDeleteTarget({anchor:event.currentTarget,title:detail.title});}}
                className={dangerBtn}>
                <ProjectTrash2 size={14} aria-hidden="true"/><span>Delete</span>
              </button>
            )}
            {canAddNote && (
              <button type="button" onClick={()=>{noteMutation.reset();setNoteOpen(true);}} className={primaryBtn}>
                <ProjectNote size={14} aria-hidden="true"/><span>Add note</span>
              </button>
            )}
          </div>
        </footer>
      </div>

      {noteOpen && canAddNote && (
        <NoteForm nested meeting={detail}
          onClose={() => {if (!noteMutation.isPending) {noteMutation.reset();setNoteOpen(false);}}}
          loading={noteMutation.isPending}
          requestError={noteMutation.isError ? getErrorMessage(noteMutation.error) : null}
          onSubmit={noteMutation.mutate}
        />
      )}

      {cancelTarget && canManage && <DeleteConfirmation cancelMeeting title={detail.title} pending={statusMutation.isPending} error={statusMutation.isError ? getErrorMessage(statusMutation.error) : ''} onCancel={()=>{if(!statusMutation.isPending){statusMutation.reset();setCancelTarget(false);}}} onConfirm={()=>{if(!statusMutation.isPending)statusMutation.mutate({status:'cancelled'});}}/>}
      {completeTarget && canManage && (
        <CompleteConfirmation
          anchor={completeTarget}
          title={detail.title}
          pending={statusMutation.isPending}
          error={
            statusMutation.isError
              ? getErrorMessage(statusMutation.error)
              : ''
          }
          onCancel={() => {
            if (statusMutation.isPending) return;
            statusMutation.reset();
            setCompleteTarget(null);
          }}
          onConfirm={(note) =>
            statusMutation.mutate(buildCompletePayload(note))
          }
        />
      )}

      {deleteTarget && (
        <DeleteConfirmation
          anchor={deleteTarget.anchor}
          title={deleteTarget.title}
          pending={deleteMeeting.isPending}
          error={
            deleteMeeting.isError
              ? getErrorMessage(deleteMeeting.error)
              : null
          }
          onCancel={() => {
            if (!deleteMeeting.isPending) setDeleteTarget(null);
          }}
          onConfirm={() => {
            if (!deleteMeeting.isPending) deleteMeeting.mutate();
          }}
        />
      )}
    </Modal>
  );
}

/* ---------- Meetings Tab ---------- */

function MeetingsTab({ createOpen, setCreateOpen }) {
  const queryClient = useQueryClient();
  const { user, role } = useAuth();
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [editingMeeting, setEditingMeeting] = useState(null);
  const [completingMeeting, setCompletingMeeting] = useState(null);
  const [cancellingMeeting, setCancellingMeeting] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [filter, setFilter] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [search, setSearch] = useState('');
  const meetingSearchRef = useRef(null);

  const [mutationError, setMutationError] = useState('');

  const meetingsQuery = useQuery({
    queryKey: ['supervision-meetings', user?.id],
    queryFn: () => api.listSupervisionMeetings(),
    enabled: Boolean(user?.id),
    placeholderData: keepPreviousData,
    staleTime: 300_000,
    gcTime: 900_000,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    retry: false,
    refetchOnReconnect: false,
  });

  const meetings = toArray(meetingsQuery.data, 'meetings');
  const showGhost = meetingsQuery.isPending && !meetingsQuery.data;

  const stats = useMemo(() => {
    const counts = {
      all: meetings.length,
      scheduled: 0,
      completed: 0,
      cancelled: 0,
    };

    for (const meeting of meetings) {
      const status = String(meeting.status || 'scheduled').toLowerCase();
      if (Object.hasOwn(counts, status)) counts[status] += 1;
    }

    return counts;
  }, [meetings]);

  const createMutation = useMutation({
    retry: false,
    mutationFn: (payload) => api.createSupervisionMeeting(payload),
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: ['supervision-faculty-options'],
      });
      queryClient.invalidateQueries({
        queryKey: ['supervision-meetings'],
      });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      setCreateOpen(false);
      setFilter('all');
      setSearch('');
      setMutationError(
        result?.notification_warning
          ? 'Meeting saved, but invitation notifications could not be sent.'
          : '',
      );
    },
  });

  const editMutation = useMutation({
    retry: false,
    mutationFn: ({ id, payload }) =>
      api.updateSupervisionMeeting(id, payload),
    onSuccess: async (result, {id, payload}) => {
      queryClient.setQueryData(['supervision-meetings', user?.id], previous => {
        const list = toArray(previous, 'meetings');
        if (!list.length || !payload.status) return previous;
        const next = list.map(item => item.id === id ? {...item, status: payload.status, ...(payload.completion_note ? {completion_note: payload.completion_note} : {})} : item);
        return Array.isArray(previous) ? next : {...previous, meetings: next};
      });
      await Promise.all([
        queryClient.invalidateQueries({queryKey:['supervision-meeting',id,user?.id]}),
        queryClient.invalidateQueries({
          queryKey: ['supervision-meetings'],
        }),
      ]);
      setEditingMeeting(null);
      setCompletingMeeting(null);
      setCancellingMeeting(null);
      setMutationError(result?.notification_warning ? 'Meeting saved, but invitation notifications could not be sent.' : '');
    },
  });

  const deleteMutation = useMutation({
    retry: false,
    mutationFn: (id) => api.deleteSupervisionMeeting(id),
    onSuccess: async (_, id) => {
      await queryClient.cancelQueries({ queryKey: ['supervision-meetings'] });
      queryClient.setQueryData(['supervision-meetings', user?.id], (previous) => {
        const list = toArray(previous, 'meetings');
        if (!list.length) return previous;
        const nextList = list.filter((m) => m.id !== id);
        return Array.isArray(previous)
          ? nextList
          : { ...previous, meetings: nextList };
      });
      setDeleteTarget(null);
      setDeleteError('');
      setMutationError('');
      await queryClient.invalidateQueries({
        queryKey: ['supervision-meetings'],
      });
    },
    onError: (error) => setDeleteError(getErrorMessage(error)),
  });

  const filteredMeetings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return meetings
      .filter((meeting) => {
        const matchesStatus =
          filter === 'all' ||
          String(meeting.status || 'scheduled').toLowerCase() === filter;

        const matchesSearch =
          !query ||
          [
            meeting.title,
            meeting.agenda,
            meeting.location,
            meeting.host_name,
            meeting.supervisor_name,
            meeting.target_branch,
            getMeetingDisplayCode(meeting),
          ]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(query));

        return matchesStatus && matchesSearch;
      })
      .sort(
        (a, b) =>
          (Date.parse(b.created_at) || 0) -
            (Date.parse(a.created_at) || 0) ||
          String(b.id).localeCompare(String(a.id)),
      );
  }, [meetings, filter, search]);

  const hasFilters = Boolean(search.trim()) || filter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setFilter('all');
  };

  function closeDelete() {
    if (deleteMutation.isPending) return;
    setDeleteTarget(null);
    setDeleteError('');
  }

  function closeComplete() {
    if (editMutation.isPending) return;
    editMutation.reset();
    setCompletingMeeting(null);
  }

  return (
    <div className="space-y-3.5 sm:space-y-4">
      <InlineAlert
        message={mutationError}
        onDismiss={() => setMutationError('')}
      />

      <div className={cn(card, 'faculty-overview')} aria-label="Meeting status overview">
        {[
          { id: 'all', label: 'All meetings', icon: ProjectCalendarDays, color: 'text-sky-600 dark:text-sky-400' },
          { id: 'scheduled', label: 'Scheduled', icon: ProjectClock3, color: 'text-sky-600 dark:text-sky-400' },
          { id: 'completed', label: 'Completed', icon: ProjectCheckCircle2, color: 'text-emerald-600 dark:text-emerald-400' },
          { id: 'cancelled', label: 'Cancelled', icon: ProjectCancel, color: 'text-rose-600 dark:text-rose-400' },
        ].map(({id, label, icon: Icon, color}) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
            className="flex min-w-0 items-center gap-2 text-left text-sm">
            <Icon size={17} className={cn('shrink-0', stats[id] ? color : 'text-zinc-400')} />
            <span className={cn('truncate', filter === id ? heading : muted)}>{label}</span>
            <span className={cn('ml-auto shrink-0 tabular-nums', heading)}>{showGhost || meetingsQuery.isError && !meetingsQuery.data ? '—' : stats[id]}</span>
          </button>
        ))}
      </div>

      {/* Responsive Search & Filter Bar */}
      <section className={cn(card, 'p-3.5 sm:p-4')}>
        <div className="mb-3 flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2.5">
            <IconTile icon={ProjectCalendarDays} tone="blue" size="small" />
            <div className="min-w-0"><h2 className={cn('text-sm sm:text-base', heading)}>Your meetings</h2>
            <p className={cn('text-xs', muted)}>{showGhost ? 'Loading meetings…' : meetingsQuery.isError && !meetingsQuery.data ? 'Unavailable' : `${filteredMeetings.length} meeting${filteredMeetings.length === 1 ? '' : 's'}`}</p></div>
          </div>
        </div>
        <div className="faculty-search-toolbar">
          <div ref={meetingSearchRef} className="faculty-search-field relative">
            <ProjectSearch size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search meetings..." aria-label="Search meetings" className={cn(control,'w-full min-h-10 pl-10 pr-10')} />
            {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"><X size={15}/></button>}
          </div>
          <div className="faculty-search-controls">
            {filter !== 'all' && <button type="button" onClick={() => {setFilter('all');setFilterOpen(false);}} className={cn(secondaryBtn,'h-10 whitespace-nowrap px-3')}><X size={14} className="shrink-0"/> Clear filters</button>}
            <button type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen(v => !v)} className={cn(secondaryBtn, 'h-10 shrink-0 whitespace-nowrap px-3')}><ProjectFilter size={15}/> Filter <ChevronDown size={14} className={filterOpen ? 'rotate-180' : ''}/></button>
          </div>
        </div>
        {filterOpen && <div className="mt-3 grid grid-cols-2 gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800 sm:flex sm:flex-wrap">
            {STATUS_FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {setFilter(item.id); setFilterOpen(false);}}
                  className={cn(
                    'inline-flex items-center justify-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold',
                    active
                      ? 'border border-[#3D5875] bg-white text-[#3D5875] dark:border-[#9ab6d2] dark:bg-zinc-900 dark:text-[#9ab6d2]'
                      : 'border border-zinc-200 bg-white text-zinc-600  dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 ',
                  )}
                >
                  {item.id === 'all' ? <ProjectCalendarDays size={14} className="text-violet-600 dark:text-violet-400"/> : item.id === 'scheduled' ? <ProjectCalendarDays size={14} className="text-sky-600 dark:text-sky-400"/> : item.id === 'completed' ? <ProjectCheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400"/> : <ProjectCancel size={14} className="text-rose-600 dark:text-rose-400"/>} {item.label}
                </button>
              );
            })}

          </div>}
      </section>

      {/* Meetings Grid */}
      {showGhost ? (
        <MeetingsGhostGrid />
      ) : meetingsQuery.isError && meetings.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={AlertCircle}
            tone="red"
            title="Could not load meetings"
            description={getErrorMessage(meetingsQuery.error)}
            action={
              <button
                type="button"
                onClick={() => meetingsQuery.refetch()}
                className={primaryBtn}
              >
                <ProjectRefreshCw size={14} />
                Try again
              </button>
            }
          />
        </div>
      ) : filteredMeetings.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={hasFilters ? Search : CalendarDays}
            tone={hasFilters ? 'neutral' : 'blue'}
            title={
              hasFilters
                ? 'No matching meetings'
                : 'No meetings scheduled'
            }
            description={
              hasFilters
                ? 'Try another search term or clear your filters to see all meetings.'
                : 'Schedule a supervision meeting and notify branch students.'
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={secondaryBtn}
                >
                  <X size={14} />
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className={primaryBtn}
                >
                  <ProjectPlus size={14} />
                  Schedule first meeting
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="faculty-meeting-grid">
          {filteredMeetings.map((meeting) => (
            <MeetingCard
              key={meeting.id}
              meeting={meeting}
              onOpen={(item) => setSelectedMeeting(item)}
              onComplete={(item, anchor) => {
                editMutation.reset();
                setCompletingMeeting({ ...item, anchor });
              }}
              onCancelMeeting={(item)=>{editMutation.reset();setCancellingMeeting(item);}}
              onEdit={(item) => {
                editMutation.reset();
                setEditingMeeting(item);
              }}
              onDelete={(item, anchor) => {
                if (deleteMutation.isPending) return;
                setDeleteError('');
                setDeleteTarget({ ...item, anchor });
              }}
              isDeleting={
                deleteMutation.isPending && deleteTarget?.id === meeting.id
              }
              canManage={
                role === 'admin' ||
                (Boolean(user) && meeting.faculty_id === user.id)
              }
            />
          ))}
        </div>
      )}

      {/* Full Schedule Modal */}
      {createOpen && (
        <MeetingForm
          onClose={() => {
            createMutation.reset();
            setCreateOpen(false);
          }}
          loading={createMutation.isPending}
          requestError={
            createMutation.isError
              ? getErrorMessage(createMutation.error)
              : null
          }
          onSubmit={createMutation.mutate}
        />
      )}

      {/* Full Edit Modal */}
      {editingMeeting && (
        <MeetingForm
          meeting={editingMeeting}
          onClose={() => {
            editMutation.reset();
            setEditingMeeting(null);
          }}
          loading={editMutation.isPending}
          requestError={
            editMutation.isError ? getErrorMessage(editMutation.error) : null
          }
          onSubmit={(payload) =>
            editMutation.mutate({
              id: editingMeeting.id,
              payload,
            })
          }
        />
      )}

      {cancellingMeeting && <DeleteConfirmation cancelMeeting title={cancellingMeeting.title} pending={editMutation.isPending} error={editMutation.isError ? getErrorMessage(editMutation.error) : ''} onCancel={()=>{if(!editMutation.isPending){editMutation.reset();setCancellingMeeting(null);}}} onConfirm={()=>{if(!editMutation.isPending)editMutation.mutate({id:cancellingMeeting.id,payload:{status:'cancelled'}});}}/>}
      {/* Complete popover (same style as Delete, with optional note) */}
      {completingMeeting && (
        <CompleteConfirmation
          anchor={completingMeeting.anchor}
          title={completingMeeting.title}
          pending={editMutation.isPending}
          error={
            editMutation.isError ? getErrorMessage(editMutation.error) : ''
          }
          onCancel={closeComplete}
          onConfirm={(note) => {
            if (editMutation.isPending) return;
            editMutation.mutate({
              id: completingMeeting.id,
              payload: buildCompletePayload(note),
            });
          }}
        />
      )}

      {/* Anchored Delete Confirmation Popover */}
      {deleteTarget && (
        <DeleteConfirmation
          anchor={deleteTarget.anchor}
          title={deleteTarget.title}
          pending={deleteMutation.isPending}
          error={deleteError}
          onCancel={closeDelete}
          onConfirm={() => {
            if (!deleteMutation.isPending)
              deleteMutation.mutate(deleteTarget.id);
          }}
        />
      )}

      {selectedMeeting && (
        <MeetingDetails
          key={selectedMeeting.id}
          meeting={selectedMeeting}
          onClose={() => setSelectedMeeting(null)}
          onRequestEdit={(item) => {
            editMutation.reset();
            setEditingMeeting(item);
          }}
        />
      )}
    </div>
  );
}

/* ---------- Messages Tab ---------- */

function MessagesTab({ searchRequest }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [search, setSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [sendError, setSendError] = useState('');
  const debouncedStudentSearch = useDebouncedText(studentSearch);
  const studentSearchRef = useRef(null);
  const threadRef = useRef(null);

  useEffect(() => {
    if (!searchRequest) return;
    setSelectedStudent(null);
    const frame = requestAnimationFrame(() => studentSearchRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [searchRequest]);


  const conversationsQuery = useQuery({
    queryKey: ['supervision-conversations', user?.id],
    queryFn: () => api.listSupervisionConversations(),
    placeholderData: keepPreviousData,
    enabled: Boolean(user?.id),
    staleTime: 120_000,
    refetchInterval: query => selectedStudent || query.state.status === 'error' ? false : 120_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    retry: false,
    refetchOnReconnect: false,
  });

  const conversations = toArray(
    conversationsQuery.data,
    'conversations',
  ).filter(
    (conversation) =>
      !isAdminUser(conversation.user || conversation.student || conversation),
  );
  const showConversationsGhost =
    conversationsQuery.isPending && !conversationsQuery.data;

  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return conversations.filter((conversation) => {
      const student =
        conversation.user || conversation.student || conversation;
      const name = student.full_name || student.name || '';
      const email = student.email || '';

      return (
        !query ||
        name.toLowerCase().includes(query) ||
        email.toLowerCase().includes(query) ||
        String(student.registration_number || '').toLowerCase().includes(query) ||
        String(student.roll_number || '').toLowerCase().includes(query)
      );
    });
  }, [conversations, search]);

  const studentsQuery = useQuery({
    queryKey: ['faculty-student-search', user?.id, debouncedStudentSearch],
    queryFn: () => api.searchStudents(debouncedStudentSearch),
    enabled: Boolean(user?.id && debouncedStudentSearch.length >= 2 && debouncedStudentSearch === studentSearch.trim()),
    staleTime: 300_000,
    gcTime: 600_000,
    refetchOnWindowFocus: false,
    retry: false,
    refetchOnReconnect: false,
  });

  const students = toArray(studentsQuery.data, 'students').filter(
    (student) => !isAdminUser(student),
  );

  const messagesQuery = useQuery({
    queryKey: ['supervision-messages', selectedStudent?.id, user?.id],
    queryFn: () => api.listSupervisionMessages(selectedStudent.id),
    enabled: Boolean(user?.id && selectedStudent?.id),
    staleTime: 60_000,
    refetchInterval: query => query.state.status === 'error' ? false : 120_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    retry: false,
    refetchOnReconnect: false,
  });

  const messages = toArray(messagesQuery.data, 'messages');
  const showMessagesGhost = messagesQuery.isPending && !messagesQuery.data;
  const lastMessageId = messages[messages.length - 1]?.id;
  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [selectedStudent?.id, lastMessageId]);

  const sendMutation = useMutation({
    retry: false,
    mutationFn: (payload) => api.sendSupervisionMessage(payload),
    onSuccess: (_, { recipient_id }) => {
      queryClient.invalidateQueries({
        queryKey: ['supervision-messages', recipient_id],
      });
      queryClient.invalidateQueries({
        queryKey: ['supervision-conversations'],
      });
      setSendError('');
    },
    onError: (error) => setSendError(getErrorMessage(error)),
  });

  const selectedId = selectedStudent?.id;
  const unreadSignature = messages.filter(message => message.sender_id === selectedId && !message.read_at)
    .map(message => message.id).filter(Boolean).sort().join(',');
  const lastReadAttemptRef = useRef('');
  useEffect(() => {
    if (!selectedId || !unreadSignature || !user?.id) return;
    const signature = `${user.id}:${selectedId}:${unreadSignature}`;
    if (lastReadAttemptRef.current === signature) return;
    lastReadAttemptRef.current = signature;
    let active = true;
    api.markSupervisionMessagesRead(selectedId)
      .then(() => {
        if (active) {
          queryClient.invalidateQueries({queryKey: ['supervision-conversations', user.id]});
          queryClient.invalidateQueries({queryKey: ['supervision-messages', selectedId, user.id]});
        }
      })
      .catch(() => { /* Keep messages readable even if read receipts cannot be saved. */ });
    return () => { active = false; };
  }, [selectedId, unreadSignature, user?.id, queryClient]);

  function chooseStudent(student) {
    const id = student.id || student.student_id;
    if (!id) return;

    setSelectedStudent({
      ...student,
      id,
      full_name: student.full_name || student.name || 'Student',
    });
    setStudentSearch('');
    setSendError('');
  }

  return (
    <div className={cn(card, 'min-h-[480px] overflow-hidden')}>
      <div className="faculty-chat" data-thread={Boolean(selectedStudent)}>
        <aside className="faculty-chat-sidebar">
          <div className="border-b border-zinc-100 p-4 dark:border-zinc-800">
            <div className="flex items-center gap-2.5">
              <IconTile icon={ProjectMessage} tone="violet" size="small" />
              <div>
                <h2 className={cn('text-sm', heading)}>Student messages</h2>
                <p className={cn('text-xs', muted)}>{showConversationsGhost ? "Loading…" : `${conversations.length} conversation${conversations.length === 1 ? "" : "s"}`}</p>
              </div>
            </div>

            <div className="relative mt-3">
              <ProjectSearch
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                className={searchInput}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search conversations"
                aria-label="Search conversations"
              />
            </div>
          </div>

          <div className="p-2.5">
            <div className="relative">
              <ProjectSearch
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                className={searchInput}
                ref={studentSearchRef}
                value={studentSearch}
                onChange={(event) => setStudentSearch(event.target.value)}
                placeholder="Name, registration or roll no."
                aria-label="Find a student to message"
              />
            </div>

            {studentSearch.trim().length >= 2 && debouncedStudentSearch !== studentSearch.trim() && <p className={cn('px-3 py-2 text-xs',muted)}>Searching…</p>}
            {studentSearch.trim().length >= 2 && debouncedStudentSearch === studentSearch.trim() && (
              <StudentResults
                query={studentsQuery}
                students={students}
                onPick={chooseStudent}
              />
            )}
          </div>

          <div className="faculty-chat-list faculty-meeting-scroll px-3 pb-3">
            {showConversationsGhost ? (
              <ConversationsGhostList />
            ) : conversationsQuery.isError && conversations.length === 0 ? (
              <p className="p-3 text-xs text-rose-500">
                {getErrorMessage(conversationsQuery.error)}
              </p>
            ) : filteredConversations.length === 0 ? (
              <p className={cn('p-3 text-xs leading-5', muted)}>
                No conversations yet. Search for a student above to start one.
              </p>
            ) : (
              filteredConversations.map((conversation) => {
                const student =
                  conversation.user ||
                  conversation.student ||
                  conversation;
                const id = student.id || conversation.student_id;

                return (
                  <button
                    type="button"
                    key={id}
                    onClick={() => chooseStudent({ ...student, id })}
                    aria-current={selectedStudent?.id === id ? 'true' : undefined}
                    className="flex w-full items-center gap-2.5 border-b border-zinc-100 p-2.5 text-left last:border-0 dark:border-zinc-800"
                  >
                    <Avatar
                      name={student.full_name || student.name}
                      src={getAvatarUrl(student)}
                    />
                    <div className="min-w-0 flex-1">
                      <p className={cn('truncate text-sm font-semibold', selectedStudent?.id === id ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-900 dark:text-white')}>
                        {student.full_name || student.name || 'Student'}
                      </p>
                      <p className={cn('mt-0.5 truncate text-xs', muted)}>
                        {conversation.last_message?.message ||
                          'Open conversation'}
                      </p>
                    </div>
                    {conversation.unread_count > 0 && (
                      <span
                        aria-label={`${conversation.unread_count} unread messages`}
                        className="shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white"
                      >
                        {conversation.unread_count}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <section className="faculty-chat-thread">
          {selectedStudent ? (
            <>
              <div
                className={cn(
                  'flex items-center gap-3 border-b p-3.5',
                  insetSurface,
                )}
              >
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="faculty-chat-back flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-200"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft size={15} />
                </button>
                <Avatar
                  name={selectedStudent.full_name}
                  src={getAvatarUrl(selectedStudent)}
                />
                <div className="min-w-0 flex-1">
                  <p className={cn('truncate text-sm', heading)}>
                    {selectedStudent.full_name}
                  </p>
                  <p className={cn('truncate text-xs', muted)}>
                    {selectedStudent.registration_number ||
                      selectedStudent.roll_number ||
                      selectedStudent.email ||
                      'Student'}
                  </p>
                </div>
              </div>

              <div ref={threadRef} className="faculty-chat-body faculty-meeting-scroll flex-1 space-y-3 bg-zinc-50/60 p-3 dark:bg-zinc-950/40 sm:p-4">
                {showMessagesGhost ? (
                  <MessagesGhostThread />
                ) : messagesQuery.isError && messages.length === 0 ? (
                  <InlineAlert
                    message={getErrorMessage(messagesQuery.error)}
                  />
                ) : messages.length === 0 ? (
                  <EmptyState
                    icon={ProjectMessage}
                    tone="violet"
                    title="Start the conversation"
                    description="Send a message to discuss project progress, feedback or supervision."
                  />
                ) : (
                  messages.map((message) => {
                    const isMine = message.sender_id === user?.id;

                    return (
                      <div
                        key={message.id}
                        className={cn(
                          'flex',
                          isMine ? 'justify-end' : 'justify-start',
                        )}
                      >
                        <div
                          className={cn(
                            'max-w-[85%] rounded-3xl px-4 py-2.5 sm:max-w-[75%]',
                            isMine
                              ? 'rounded-br-sm bg-[#3D5875] text-white dark:bg-[#4B6582]'
                              : 'rounded-bl-sm border border-zinc-200/90 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100',
                          )}
                        >
                          <p className="whitespace-pre-wrap break-words text-sm leading-5">
                            {message.message}
                          </p>
                          <p
                            className={cn(
                              'mt-1 text-[10px]',
                              isMine ? 'text-white/70' : 'text-zinc-400',
                            )}
                          >
                            {message.created_at
                              ? new Date(
                                  message.created_at,
                                ).toLocaleString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                })
                              : ''}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {sendError && (
                <p className="border-t border-rose-200 px-4 py-2 text-xs text-rose-600 dark:border-rose-400/20 dark:text-rose-300">
                  {sendError}
                </p>
              )}

              <MessageComposer
                key={selectedStudent.id}
                loading={sendMutation.isPending}
                onSend={(message, clear) => {
                  setSendError('');
                  sendMutation.mutate(
                    { recipient_id: selectedStudent.id, message },
                    { onSuccess: clear },
                  );
                }}
              />
            </>
          ) : (
            <EmptyState
              icon={ProjectMessage}
              tone="violet"
              title="Your messages"
              description="Select a student conversation or search for a student to start messaging."
            />
          )}
        </section>
      </div>
    </div>
  );
}

/* ---------- Notes Tab ---------- */

function NotesTab({ createOpen, setCreateOpen }) {
  const { user, role } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [editingNote, setEditingNote] = useState(null);

  const notesQuery = useQuery({
    queryKey: ['supervision-notes', user?.id],
    queryFn: () => api.listSupervisionNotes(),
    enabled: Boolean(user?.id),
    placeholderData: keepPreviousData,
    staleTime: 300_000,
    gcTime: 900_000,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    retry: false,
    refetchOnReconnect: false,
  });

  const notes = toArray(notesQuery.data, 'notes');
  const showGhost = notesQuery.isPending && !notesQuery.data;

  const filteredNotes = useMemo(() => {
    const query = search.trim().toLowerCase();

    return notes.filter((note) => {
      const student = note.student || note.profile || {};
      const studentName = student.full_name || note.student_name || '';

      return (
        !query ||
        studentName.toLowerCase().includes(query) ||
        String(student.registration_number || '').toLowerCase().includes(query) ||
        String(student.roll_number || '').toLowerCase().includes(query) ||
        String(note.summary || '')
          .toLowerCase()
          .includes(query) ||
        String(note.next_steps || note.nextSteps || '')
          .toLowerCase()
          .includes(query)
      );
    }).sort((a,b) => (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0));
  }, [notes, search]);

  const saveMutation = useMutation({
    retry: false,
    mutationFn: (payload) =>
      editingNote
        ? api.updateSupervisionNote(editingNote.id, payload)
        : api.createSupervisionNote(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supervision-notes'] });
      setCreateOpen(false);
      setEditingNote(null);
    },
  });

  return (
    <div className="space-y-3.5 sm:space-y-4">
      <section className={cn(card, 'p-3.5 sm:p-4')}>
        <div className="mb-3 flex items-center gap-2.5">
          <IconTile icon={ProjectNote} tone="orange" size="small" />
          <div className="min-w-0"><h2 className={cn('text-sm sm:text-base', heading)}>Supervision history</h2>
          <p className={cn('text-xs', muted)}>{showGhost ? 'Loading notes…' : notesQuery.isError && !notesQuery.data ? 'Unavailable' : `${filteredNotes.length} note${filteredNotes.length === 1 ? '' : 's'}`}</p></div>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div className="relative min-w-0 flex-1 sm:max-w-lg">
            <ProjectSearch
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="search"
              className={searchInput}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search notes or student ID..."
              aria-label="Search supervision notes"
            />
          </div>

          {search && <button type="button" onClick={() => setSearch('')} className={secondaryBtn}><ProjectX size={13}/> Clear</button>}
        </div>
      </section>

      {showGhost ? (
        <NotesGhostGrid />
      ) : notesQuery.isError && notes.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={AlertCircle}
            tone="red"
            title="Could not load supervision notes"
            description={getErrorMessage(notesQuery.error)}
            action={
              <button
                type="button"
                onClick={() => notesQuery.refetch()}
                className={primaryBtn}
              >
                <ProjectRefreshCw size={14} />
                Try again
              </button>
            }
          />
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={search ? Search : ClipboardList}
            tone="orange"
            title={
              search ? 'No matching notes' : 'No supervision notes yet'
            }
            description={
              search
                ? 'Try another search term to see more notes.'
                : 'Record a supervision session and keep the agreed next steps in one place.'
            }
            action={
              search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className={secondaryBtn}
                >
                  <X size={14} />
                  Clear search
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    saveMutation.reset();
                    setCreateOpen(true);
                  }}
                  className={primaryBtn}
                >
                  <ProjectPlus size={14} />
                  Add first note
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="faculty-notes-grid">
          {filteredNotes.map((note) => {
            const student = note.student || note.profile || {};
            const name =
              student.full_name || note.student_name || 'Student';
            const nextSteps = note.next_steps || note.nextSteps;

            return (
              <article
                key={note.id}
                className={cn(
                  card,
                  'flex min-w-0 flex-col overflow-hidden',
                )}
              >
                <div
                  className={cn(
                    'flex items-center justify-between gap-2 border-b px-4 py-3 sm:px-5',
                    'border-zinc-100 dark:border-zinc-800',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar
                      name={name}
                      src={getAvatarUrl(student)}
                      size="md"
                    />
                    <div className="min-w-0">
                      <h3 className={cn('truncate text-sm', heading)}>
                        {name}
                      </h3>
                      <p className={cn('text-[11px]', muted)}>
                        {student.registration_number || student.roll_number || formatDate(note.created_at)}
                      </p>
                    </div>
                  </div>
                  {note.follow_up_date && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25">
                      <ProjectCalendarDays size={11} />
                      {formatDate(note.follow_up_date)}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                  <MeetingInfoRow icon={ProjectCalendarDays} label="Recorded on" value={note.created_at ? formatDate(note.created_at) : ''} />
                  {student.registration_number && student.roll_number && <MeetingInfoRow icon={ProjectHash} label="Roll number" value={student.roll_number} tone="text-violet-600 dark:text-violet-400" />}
                  <div
                    className={cn(
                      'flex min-w-0 items-start gap-2.5 rounded-3xl border p-3.5 text-sm',
                      subtleSurface,
                    )}
                  >
                    <ProjectNote
                      size={14}
                      className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
                    />
                    <div className="min-w-0">
                      <p
                        className={cn(
                          'text-[10px] font-semibold uppercase tracking-wide',
                          muted,
                        )}
                      >
                        Discussion summary
                      </p>
                      <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-zinc-800 dark:text-zinc-200 sm:text-sm">
                        {note.summary || 'Not provided'}
                      </p>
                    </div>
                  </div>

                  {nextSteps && (
                    <div
                      className={cn(
                        'flex min-w-0 items-start gap-2.5 rounded-3xl border p-3.5 text-sm',
                        subtleSurface,
                      )}
                    >
                      <ProjectCheckCircle2
                        size={14}
                        className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      />
                      <div className="min-w-0">
                        <p
                          className={cn(
                            'text-[10px] font-semibold uppercase tracking-wide',
                            muted,
                          )}
                        >
                          Next steps
                        </p>
                        <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-zinc-800 dark:text-zinc-200 sm:text-sm">
                          {nextSteps}
                        </p>
                      </div>
                    </div>
                  )}

                  {(role === 'admin' ||
                    (user && note.faculty_id === user.id)) && (
                    <div className="mt-auto pt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          saveMutation.reset();
                          setEditingNote(note);
                        }}
                        className={smallBtn}
                      >
                        <ProjectEdit3 size={12} aria-hidden="true" /> Edit note
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {(createOpen || editingNote) && (
        <NoteForm
          note={editingNote}
          onClose={() => {
            saveMutation.reset();
            setCreateOpen(false);
            setEditingNote(null);
          }}
          loading={saveMutation.isPending}
          requestError={
            saveMutation.isError
              ? getErrorMessage(saveMutation.error)
              : null
          }
          onSubmit={saveMutation.mutate}
        />
      )}
    </div>
  );
}

/* ---------- Main Page ---------- */

export default function MeetingsPage() {
  const { user } = useAuth();
  const online = useOnlineStatus();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const [createMeetingOpen, setCreateMeetingOpen] = useState(false);
  const [createNoteOpen, setCreateNoteOpen] = useState(false);
  const [messageSearchRequest, setMessageSearchRequest] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const panelRef = useRef(null);

  const active =
    TABS.find((tab) => tab.id === params.get('tab')) || TABS[0];
  const activeTab = active.id;

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const setActiveTab = (id, scrollToPanel = false) => {
    if (id !== activeTab) { setCreateMeetingOpen(false); setCreateNoteOpen(false); setMessageSearchRequest(0); }
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set('tab', id);
        return next;
      },
      { replace: true },
    );

    if (scrollToPanel && panelRef.current) {
      requestAnimationFrame(() => {
        panelRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    }
  };

  async function handleTopRefresh() {
    if (isRefreshing || !online) return;
    setIsRefreshing(true);
    try {
      const keys = activeTab === 'meetings'
        ? ['supervision-meetings', 'supervision-meeting']
        : activeTab === 'messages'
          ? ['supervision-conversations', 'supervision-messages']
          : ['supervision-notes'];
      await Promise.all(keys.map(key => queryClient.invalidateQueries({ queryKey: [key], refetchType: 'active' })));
    } finally {
      setIsRefreshing(false);
    }
  }

  function handlePrimaryAction() {
    if (activeTab === 'meetings') setCreateMeetingOpen(true);
    else if (activeTab === 'notes') setCreateNoteOpen(true);
    else setMessageSearchRequest(n => n + 1);
  }

  const handleTabKeys = (event, index) => {
    const last = TABS.length - 1;
    const nextIndex = {
      ArrowRight: (index + 1) % TABS.length,
      ArrowLeft: (index + last) % TABS.length,
      Home: 0,
      End: last,
    }[event.key];
    if (!Number.isInteger(nextIndex)) return;
    event.preventDefault();
    const next = TABS[nextIndex].id;
    setActiveTab(next, false);
    document.getElementById(`faculty-meetings-tab-${next}`)?.focus();
  };

  return (
    <div className="faculty-wizard-page w-full min-w-0 space-y-3 pb-6 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-8">
      <style>{fullWidthStyles}</style>
      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip
          title="Meetings & supervision"
          icon={ProjectCalendarDays}
        />
      </div>

      {/* Top Hero Card */}
      <header className={cn(card, 'overflow-hidden')}>
        <div className="p-4 sm:p-5">
          <div className="faculty-hero-layout">
            <div className="flex min-w-0 items-center gap-3">
              <IconTile icon={active.icon} tone={active.tone} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1
                    className={cn(
                      'break-words text-lg leading-snug sm:text-2xl',
                      heading,
                    )}
                  >
                    {active.title}
                  </h1>
                </div>
                <p className={cn('mt-1 text-xs leading-5 sm:text-sm', muted)}>
                  {active.description}
                </p>
              </div>
            </div>

            <div className="faculty-hero-actions">
              <button
                type="button"
                onClick={handleTopRefresh}
                disabled={isRefreshing || !online}
                className={cn(secondaryBtn, heroBtn)}
              >
                <ProjectRefreshCw
                  size={15}
                  className={isRefreshing ? 'animate-spin' : ''}
                />
                <span>{isRefreshing ? 'Refreshing…' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={handlePrimaryAction}
                className={cn(primaryBtn, heroBtn)}
              >
                {activeTab === 'messages' ? <ProjectSearch size={15} /> : <ProjectPlus size={15} />}
                <span className="sm:hidden">{active.mobileAction}</span>
                <span className="hidden sm:inline">{active.action}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Section Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Meetings sections"
        className={cn(card, "faculty-meeting-tabs")}
      >
        {TABS.map(({ id, label, mobileLabel, icon: Icon, accent }, index) => {
          const isSelected = activeTab === id;
          return (
            <button
              type="button"
              role="tab"
              id={`faculty-meetings-tab-${id}`}
              aria-controls="faculty-meetings-panel"
              tabIndex={isSelected ? 0 : -1}
              onKeyDown={(event) => handleTabKeys(event, index)}
              aria-selected={isSelected}
              data-section={id}
              key={id}
              onClick={() => setActiveTab(id, false)}
              className={cn(
                'inline-flex min-w-0 items-center justify-center gap-1.5 px-2 py-2 text-xs font-medium leading-tight sm:gap-2 sm:text-sm',
                isSelected
                  ? 'font-semibold text-zinc-950 dark:text-white'
                  : 'text-zinc-600  dark:text-zinc-300 ',
              )}
            >
              <Icon
                size={13}
                className={cn(
                  'shrink-0 sm:h-4 sm:w-4',
                  accent,
                )}
              />
              <span className="section-short truncate">{mobileLabel}</span>
              <span className="section-long truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {!online && <div role="status" className={cn(card,'flex items-center gap-3 px-4 py-3 text-sm text-amber-700 dark:text-amber-300')}>
        <IconTile icon={AlertCircle} tone="orange" size="small"/>
        <div className="min-w-0"><p className="font-semibold">You are offline</p><p className={cn('text-xs',muted)}>Previously loaded data stays visible. Reconnect before refreshing or saving changes.</p></div>
      </div>}

      {/* Active Section Panel */}
      <div
        ref={panelRef}
        key={`${user?.id || "anonymous"}:${activeTab}`}
        id="faculty-meetings-panel"
        role="tabpanel"
        aria-labelledby={`faculty-meetings-tab-${active?.id}`}
        className="scroll-mt-20"
      >
        {activeTab === 'meetings' && (
          <MeetingsTab
            createOpen={createMeetingOpen}
            setCreateOpen={setCreateMeetingOpen}
          />
        )}
        {activeTab === 'messages' && <MessagesTab searchRequest={messageSearchRequest} />}
        {activeTab === 'notes' && <NotesTab createOpen={createNoteOpen} setCreateOpen={setCreateNoteOpen} />}
      </div>
    </div>
  );
}
