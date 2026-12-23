import { useCallback, useEffect, useLayoutEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '../../features/auth/AuthContext';
import FacultyWorkspaceStrip from '../../components/layout/FacultyWorkspaceStrip';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';

function Icon({ children, size = 16, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

const Activity = (p) => (
  <Icon {...p}>
    <path d="M3 13h3.6l2.4-6.4 4.1 10.8 2.6-6.4H21v2h-3.9l-4 9.6-4.1-10.8-1 3.2H3v-2Z" />
  </Icon>
);

const AlertCircle = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z"
    />
  </Icon>
);

const ArrowRight = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z" />
  </Icon>
);

const ArrowUpRight = (p) => (
  <Icon {...p}>
    <path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" />
  </Icon>
);

const BookOpen = (p) => (
  <Icon {...p}>
    <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3H11v17H4.5A1.5 1.5 0 0 1 3 18.5v-14ZM13 3h6.5A1.5 1.5 0 0 1 21 4.5v14a1.5 1.5 0 0 1-1.5 1.5H13V3Z" />
  </Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z"
    />
  </Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z"
    />
  </Icon>
);

const ChevronDown = (p) => (
  <Icon {...p}>
    <path fillRule="evenodd" d="M6.5 9.5 12 15l5.5-5.5-1.4-1.4L12 12.2 7.9 8.1Z" />
  </Icon>
);

const ChevronRight = (p) => (
  <Icon {...p}>
    <path fillRule="evenodd" d="M9.5 6.5 15 12l-5.5 5.5-1.4-1.4L12.2 12 8.1 7.9Z" />
  </Icon>
);

const ChevronUp = (p) => (
  <Icon {...p}>
    <path fillRule="evenodd" d="M6.5 14.5 12 9l5.5 5.5-1.4 1.4L12 11.8l-4.1 4.1Z" />
  </Icon>
);

const ClipboardCheck = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M9 2h6l1 3h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3Zm6.7 9.3a1 1 0 0 0-1.4-1.4L11 13.2l-1.3-1.3a1 1 0 0 0-1.4 1.4l2 2a1 1 0 0 0 1.4 0l4-4Z"
    />
  </Icon>
);

const Clock3 = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z"
    />
  </Icon>
);

const Code2 = (p) => (
  <Icon {...p}>
    <path d="M8.7 7.3a1 1 0 0 0-1.4-1.4l-5 5a1 1 0 0 0 0 1.4l5 5a1 1 0 0 0 1.4-1.4L4.4 12l4.3-4.7Zm6.6 0 4.3 4.7-4.3 4.7a1 1 0 0 0 1.4 1.4l5-5a1 1 0 0 0 0-1.4l-5-5a1 1 0 0 0-1.4 1.4Z" />
  </Icon>
);

const FileText = (props) => (
  <Icon {...props}>
    <path
      fillRule="evenodd"
      d="M5 2h9l5 5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v4h4ZM6 11v2h10v-2Zm0 4v2h8v-2Z"
    />
  </Icon>
);

const Filter = (p) => (
  <Icon {...p}>
    <path d="M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 .8 1.6L15 13.3V19a1 1 0 0 1-.55.9l-4 2A1 1 0 0 1 9 21v-7.7L3.2 5.6A1 1 0 0 1 3 5Z" />
  </Icon>
);

const Flag = (p) => (
  <Icon {...p}>
    <path d="M5 3a1 1 0 0 1 1 1v1h12.5a1 1 0 0 1 .8 1.6L17 10l2.3 3.4a1 1 0 0 1-.8 1.6H6v6a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1Z" />
  </Icon>
);

const FolderKanban = (p) => (
  <Icon {...p}>
    <path d="M3 5a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Zm4 4v7h2V9H7Zm4 0v5h2V9h-2Zm4 0v8h2V9h-2Z" />
  </Icon>
);

const FolderPlus = (p) => (
  <Icon {...p}>
    <path d="M3 5a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Zm8 5v2H9v2h2v2h2v-2h2v-2h-2v-2h-2Z" />
  </Icon>
);

const GraduationCap = (p) => (
  <Icon {...p}>
    <path d="M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z" />
  </Icon>
);

const Hash = (p) => (
  <Icon {...p}>
    <path d="M9.5 3 8.8 8H4v2h4.5l-.6 4H3v2h4.6L7 21h2l.7-5h4l-.7 5h2l.7-5H20v-2h-4l.6-4H21V8h-4.1l.6-5h-2l-.7 5h-4l.7-5h-2Zm1.1 7h4l-.6 4h-4l.6-4Z" />
  </Icon>
);

const Inbox = (p) => (
  <Icon {...p}>
    <path d="M4 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4Zm2 0v9h3.5l1.2 2h2.6l1.2-2H18V4H6Z" />
  </Icon>
);

const Layers3 = (p) => (
  <Icon {...p}>
    <path d="M12 3 2 8l10 5 10-5-10-5Zm0 12.2L4.2 11.3 2 12.4l10 5 10-5-2.2-1.1L12 15.2Zm0 4L4.2 15.3 2 16.4l10 5 10-5-2.2-1.1L12 19.2Z" />
  </Icon>
);

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const MessageSquare = (p) => (
  <Icon {...p}>
    <path d="M4 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-4 4V4Z" />
  </Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}>
    <path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" />
  </Icon>
);

const Search = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z"
    />
  </Icon>
);

const ShieldCheck = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z"
    />
  </Icon>
);

const TrendingUp = (p) => (
  <Icon {...p}>
    <path d="M15 5h6v6h-2V8.4l-6.3 6.3-3.7-3.7-5.3 5.3-1.4-1.4L9 8.2l3.7 3.7L17.6 7H15V5Z" />
  </Icon>
);

const UserRound = (p) => (
  <Icon {...p}>
    <path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" />
  </Icon>
);

const Users = (p) => (
  <Icon {...p}>
    <path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" />
  </Icon>
);

/* ------------------------------------------------------------------ */
/* Styles & Design Tokens                                             */
/* ------------------------------------------------------------------ */

const Pause = (p) => (
  <Icon {...p}>
    <path d="M6 4h4v16H6V4Zm8 0h4v16h-4V4Z" />
  </Icon>
);

const Play = (p) => (
  <Icon {...p}>
    <path d="M7 4.5v15l12-7.5-12-7.5Z" />
  </Icon>
);

const RotateCcw = (p) => (
  <Icon {...p}>
    <path d="M12 3.25a8.75 8.75 0 1 1-8.55 10.61 1.1 1.1 0 1 1 2.15-.46A6.55 6.55 0 1 0 6.89 8.05h1.94a1.1 1.1 0 1 1 0 2.2H4.18a1.1 1.1 0 0 1-1.1-1.1V4.5a1.1 1.1 0 1 1 2.2 0v1.9A8.75 8.75 0 0 1 12 3.25Z" />
  </Icon>
);

const TimerIcon = (p) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9 2.25h6v2h-2v1.32a8.25 8.25 0 1 1-2 0V4.25H9v-2Zm3 6.25a1 1 0 0 1 1 1v3.34l2.1 1.2a1 1 0 0 1-1 1.74l-2.6-1.48a1 1 0 0 1-.5-.87V9.5a1 1 0 0 1 1-1Z"
    />
  </Icon>
);

const LinkIcon = p => <Icon {...p}><path fillRule="evenodd" d="M10 7l3-3a5 5 0 0 1 7 7l-3 3-1.5-1.5 3-3a3 3 0 0 0-4-4l-3 3L10 7Zm4 10-3 3a5 5 0 0 1-7-7l3-3 1.5 1.5-3 3a3 3 0 0 0 4 4l3-3L14 17Zm-6-2 7-7 1.5 1.5-7 7L8 15Z"/></Icon>;
const fullWidthStyles = `
  .faculty-wizard-page {
    padding-block-start:.35rem; inline-size:100%; max-inline-size:100%; min-inline-size:0;
    box-sizing:border-box; container:faculty-page / inline-size;
    padding-inline:clamp(.5rem,1.4%,1.25rem); overflow-wrap:break-word;
    --dash-card-radius:28px; --dash-inner-radius:22px;
  }
  @media(min-width:640px){.faculty-wizard-page{--dash-card-radius:34px;--dash-inner-radius:24px}}
  .faculty-wizard-page .faculty-dashboard-card{border-radius:var(--dash-card-radius)}
  .faculty-wizard-page .faculty-inner-card{border-radius:var(--dash-inner-radius)}
  .faculty-wizard-page svg{flex-shrink:0}
  .faculty-wizard-page :is(a,button){-webkit-tap-highlight-color:transparent}
  .faculty-wizard-page :is(a,button,input,select):focus:not(:focus-visible){outline:none;box-shadow:none}
  .faculty-wizard-page :is(a,button,input:not(.faculty-queue-search),select):focus-visible{outline:2px solid #71717a;outline-offset:2px}
  .faculty-wizard-page .faculty-queue-search,.faculty-wizard-page .faculty-queue-search:focus,.faculty-wizard-page .faculty-queue-search:active{border:0!important;outline:none!important;box-shadow:none!important;background:transparent!important}
  .faculty-metric-shell{display:none;border-radius:9999px}
  @media(min-width:1024px){.faculty-metric-shell{display:block}}
  .faculty-metric-scroll{overflow-x:auto;scrollbar-width:none;overscroll-behavior-inline:contain}
  .faculty-metric-scroll::-webkit-scrollbar{display:none}
  .faculty-metric-track{display:grid;grid-template-columns:repeat(var(--metric-count),minmax(max-content,1fr));inline-size:max-content;min-inline-size:100%}
  .faculty-metric-cell + .faculty-metric-cell{border-inline-start:1px solid #e4e4e7}
  .dark .faculty-metric-cell + .faculty-metric-cell{border-inline-start-color:#3f3f46}
  .faculty-wizard-page .faculty-metric-action:is(:hover,:active,:focus),.faculty-wizard-page .faculty-metric-cell:is(:hover,:active,:focus-within){background:transparent!important;box-shadow:none!important;transform:none!important;filter:none!important}
  .faculty-projects,.faculty-group-grid{grid-template-columns:minmax(0,1fr);align-items:stretch}
  .faculty-primary-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:1rem;align-items:start}
  .faculty-review-queue{container:faculty-queue / inline-size}
  @container faculty-queue (min-width:36rem){.faculty-projects{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @container faculty-queue (min-width:62rem){.faculty-projects{grid-template-columns:repeat(3,minmax(0,1fr))}}
  .faculty-group-grid{display:grid;grid-auto-flow:row;grid-template-columns:minmax(0,1fr);gap:.75rem;overflow:visible}
  .faculty-group-grid>*{min-width:0;max-width:100%}
  @container faculty-page (min-width:36rem){.faculty-group-grid{grid-template-columns:repeat(2,minmax(0,1fr));overflow:visible}}
  @container faculty-page (min-width:61rem){.faculty-group-grid{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-columns:auto}}
  .faculty-group-card{border-radius:var(--dash-inner-radius)}
  .faculty-group-top{display:grid;grid-template-columns:44px minmax(0,1fr);align-items:start;gap:8px 10px}
  .faculty-group-top .faculty-group-icon{grid-row:1 / span 2}
  .faculty-group-name{min-width:0;overflow-wrap:anywhere;word-break:normal}
  .faculty-group-status{justify-self:start;max-width:100%;white-space:normal}
  .faculty-project-title{min-width:0;overflow-wrap:anywhere;word-break:normal}
  .faculty-project-copy{min-width:0}
  .faculty-group-row{grid-template-columns:minmax(0, 44%) minmax(0,1fr)}
  .faculty-group-row>*{min-width:0;overflow-wrap:anywhere}
  .faculty-queue-filters button{min-width:0}
  .faculty-queue-filters .faculty-filter-label{min-width:0}
  @media (max-width:767px){
    .faculty-wizard-page .faculty-dashboard-card{border-radius:22px}
    .faculty-wizard-page .faculty-inner-card{border-radius:16px}
    .faculty-section-header{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;padding:12px}
    .faculty-section-header .faculty-section-title{gap:8px}
    .faculty-section-header .faculty-section-title>span{width:34px;height:34px}
    .faculty-section-header h2{font-size:14px;line-height:1.3}
    .faculty-section-header .faculty-section-action :is(a,button){min-height:34px;padding:0 10px;gap:5px;font-size:12px;white-space:nowrap}
    .faculty-section-body{padding:10px}
    .faculty-section-body.faculty-queue-body{padding:0}
    .faculty-queue-toolbar{padding:10px;display:flex;flex-direction:column;gap:10px}
    .faculty-queue-toolbar>*{margin-top:0!important}
    .faculty-queue-filters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
    .faculty-queue-filters button{min-height:38px;justify-content:flex-start;gap:5px;padding:6px 9px;font-size:11px;line-height:1.25;white-space:normal;text-align:left}
    .faculty-queue-filters button .faculty-filter-label{flex:1;overflow-wrap:anywhere}
    .faculty-queue-filters button>span:last-child{margin-left:auto;flex-shrink:0}
    .faculty-queue-controls{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px}
    .faculty-queue-search-wrap{grid-column:1 / -1;min-height:42px;padding-inline:12px;width:100%}
    .faculty-queue-controls .faculty-sort-trigger{min-height:40px;width:100%;padding-inline:12px;grid-column:1}
    .faculty-queue-controls>:last-child.faculty-sort-trigger{grid-column:1 / -1}
    .faculty-projects{padding:8px;gap:10px}
    .faculty-project-card .faculty-project-header{padding:12px;gap:8px}
    .faculty-project-card .faculty-project-header .faculty-project-leading{gap:9px;flex:1}
    .faculty-project-card .faculty-project-icon{width:38px;height:38px}
    .faculty-project-card .faculty-project-body{padding:12px}
    .faculty-project-card .faculty-project-meta{font-size:13px;gap:8px;line-height:1.35}
    .faculty-project-card .faculty-project-metadata{margin-top:10px;padding-top:10px}
    .faculty-project-card .faculty-card-footer{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;padding:9px 10px}
    .faculty-project-card .faculty-card-footer .faculty-project-copy{padding-inline:7px;gap:4px;justify-content:flex-start;width:max-content;max-width:100%;font-size:10px}
    .faculty-project-card .faculty-card-footer .faculty-project-action{max-width:100%;min-height:36px;margin-left:0;padding-inline:9px;font-size:11px;white-space:nowrap;gap:4px}
    .faculty-project-card .faculty-card-footer .faculty-project-action:only-child{grid-column:1 / -1;justify-self:end}
    .faculty-group-card{padding:12px}
    .faculty-group-top{grid-template-columns:38px minmax(0,1fr);gap:6px 9px}
    .faculty-group-top .faculty-group-icon{width:38px;height:38px}
    .faculty-group-name{font-size:15px;line-height:1.35}
    .faculty-group-row{gap:8px;padding-block:7px}
    .faculty-group-actions>a{flex:1}
    .faculty-mobile-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;width:100%}
    .faculty-mobile-actions>a,.faculty-mobile-actions>button{min-width:0;padding-inline:10px;min-height:40px;font-size:12px}
    .faculty-mobile-actions>a:only-child,.faculty-mobile-actions>a:last-child:nth-child(odd){grid-column:1/-1}
    .faculty-mobile-refresh-label{display:none}
  }
  @media (max-width:340px){
    .faculty-project-card .faculty-card-footer{grid-template-columns:minmax(0,1fr)}
    .faculty-project-card .faculty-card-footer .faculty-project-action{width:100%}
    .faculty-project-card .faculty-card-footer .faculty-project-copy{max-width:100%}
    .faculty-queue-filters button{padding-inline:6px}
  }

  .faculty-group-card .faculty-card-header{min-height:0}
  .faculty-overview-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:.875rem;align-items:start}
  @container faculty-page (min-width:48rem){.faculty-overview-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @container faculty-page (min-width:75rem){.faculty-overview-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media (max-width:767px){.faculty-wizard-page .faculty-overview-grid{display:none}}
  .faculty-project-meta{display:flex;min-width:0;align-items:center;gap:.65rem;font-size:.875rem;line-height:1.25rem}
  .faculty-project-meta svg{flex-shrink:0}
  .faculty-project-meta span{min-width:0;overflow-wrap:anywhere}
  .faculty-wizard-page .faculty-card-header{min-height:76px}
  .faculty-wizard-page .faculty-card-footer{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem}
  .faculty-wizard-page .faculty-filter-selected{border-color:#d4d4d8;color:#18181b;background:#e4e4e7}
  .dark .faculty-wizard-page .faculty-filter-selected{border-color:#52525b;color:#fafafa;background:#3f3f46}
  .faculty-wizard-page .faculty-queue-search::-webkit-search-cancel-button{appearance:none;display:none}
  .faculty-wizard-page .faculty-timer-input{appearance:textfield;-moz-appearance:textfield;border-radius:9999px}
  .faculty-wizard-page .faculty-timer-input::-webkit-inner-spin-button,.faculty-wizard-page .faculty-timer-input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
  .faculty-sort-menu{position:fixed;z-index:1200;box-sizing:border-box;overflow:auto;overscroll-behavior:contain;border:1px solid #e4e4e7;border-radius:22px;background:#fff;color:#27272a;padding:5px;box-shadow:0 12px 32px #18181b1a}
  .faculty-sort-menu[data-theme="dark"]{background:#18181b;border-color:#3f3f46;color:#f4f4f5;box-shadow:0 12px 32px #0006}
  .faculty-sort-option{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:42px;padding:9px 13px;border:0;border-radius:9999px;background:transparent;color:inherit;text-align:left;font-size:14px;font-weight:500;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .faculty-sort-option[aria-selected="true"]{background:#e4e4e7;color:#18181b;font-weight:600}
  .faculty-sort-menu[data-theme="dark"] .faculty-sort-option[aria-selected="true"]{background:#3f3f46;color:#fafafa}
  @media(hover:hover) and (pointer:fine){.faculty-sort-option:not([aria-selected="true"]):hover{background:#f4f4f5}.faculty-sort-menu[data-theme="dark"] .faculty-sort-option:not([aria-selected="true"]):hover{background:#27272a}}
  .faculty-sort-option:focus-visible{outline:2px solid #71717a;outline-offset:-2px}
  .faculty-sort-trigger[data-open="true"]{border-color:#a1a1aa;background:#f4f4f5}
  .dark .faculty-sort-trigger[data-open="true"]{border-color:#52525b;background:#27272a}

  .faculty-module-grid{grid-template-columns:minmax(0,1fr);gap:.875rem;align-items:start}
  @container faculty-page (min-width:48rem){.faculty-module-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .faculty-insights{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:1px solid #e4e4e7}
  .faculty-insight-cell{min-width:0;border-bottom:1px solid #e4e4e7}
  .dark .faculty-wizard-page :is(.faculty-insights,.faculty-insight-cell){border-color:#3f3f46}
  .faculty-insight-content{display:block;width:100%;height:100%;text-align:left;padding:1rem;border-radius:var(--dash-inner-radius);transition:background-color 150ms ease}
  @media(hover:hover) and (pointer:fine){.faculty-insight-cell:hover>.faculty-insight-content,.faculty-flat-row:hover{background:#e4e4e780}.dark .faculty-insight-cell:hover>.faculty-insight-content,.dark .faculty-flat-row:hover{background:#27272a}}
  @container faculty-page (min-width:48rem){.faculty-insights{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @container faculty-page (min-width:65rem){.faculty-insights{grid-template-columns:repeat(4,minmax(0,1fr))}}
  @container faculty-page (min-width:80rem){.faculty-insights{grid-template-columns:repeat(5,minmax(0,1fr))}}
  @media(prefers-reduced-motion:reduce){.faculty-wizard-page *{animation-duration:.01ms!important;transition-duration:.01ms!important}}
`;

const NEUTRAL_PILL = 'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200/90 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700';

const iconSurfaces = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  violet: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  indigo: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  neutral: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
};

function getDeadlineState(deadline) {
  if (!deadline) return null;
  const d = new Date(deadline);
  if (Number.isNaN(d.getTime())) return null;
  const dayKey = (date) => {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
    const part = (type) => Number(parts.find((p) => p.type === type)?.value);
    return Date.UTC(part('year'), part('month') - 1, part('day'));
  };
  const diffDays = Math.round((dayKey(d) - dayKey(new Date())) / 86400000);
  if (diffDays < 0) {
    return {
      id: 'overdue',
      label: 'Deadline passed',
      pill: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
      icon: AlertCircle,
      iconColor: 'text-rose-600 dark:text-rose-400',
    };
  }
  if (diffDays === 0) {
    return {
      id: 'due_today',
      label: 'Due today',
      pill: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
      icon: Clock3,
      iconColor: 'text-amber-600 dark:text-amber-400',
    };
  }
  if (diffDays <= 7) {
    return {
      id: 'due_soon',
      label: `Due in ${diffDays}d`,
      pill: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
      icon: Clock3,
      iconColor: 'text-amber-600 dark:text-amber-400',
    };
  }
  return {
    id: 'on_track',
    label: 'On track',
    pill: NEUTRAL_PILL,
    icon: CheckCircle2,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  };
}

function getInitials(name) {
  return String(name || 'Faculty')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function dayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatTimer(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function playBeep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.value = 0.15;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.2);
    });
    setTimeout(() => ctx.close?.(), 1500);
  } catch { /* optional */ }
}

function readTodayFocusCount() {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem('rf-faculty-focus-sessions');
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return parsed?.date === dayKey(new Date()) ? Number(parsed.count) || 0 : 0;
  } catch { return 0; }
}

const BRAND = {
  name: 'Research Flow Workspace',
};

const card =
  'faculty-dashboard-card min-w-0 rounded-[28px] border border-zinc-200 bg-white dark:border-zinc-700/60 dark:bg-zinc-900';

const cardHover =
  'focus-within:border-zinc-400 dark:focus-within:border-zinc-500';

const insetSurface =
  'border-zinc-100 bg-white dark:border-zinc-800 dark:bg-zinc-900';

const subtleSurface =
  'border-zinc-200/80 bg-zinc-50/80 dark:border-zinc-700/60 dark:bg-zinc-900/40';

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';
const iconBox =
  'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-200';

const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-11 sm:text-sm';

const primaryButton = cn(
  buttonBase,
  'border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]',
);

const secondaryButton = cn(
  buttonBase,
  'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
);

/* ------------------------------------------------------------------ */
/* Semantic Status Colors (Approved = Green, Waiting = Yellow, Rejected = Red) */
/* ------------------------------------------------------------------ */

const linkAction = 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-xs font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200';

const pillButton = (selected) =>
  cn(
    buttonBase,
    'min-h-9 min-w-0 whitespace-nowrap border px-3 text-xs sm:min-h-10 sm:px-3.5 sm:text-sm',
    selected
      ? 'border-[#3D5875] bg-[#3D5875]/10 text-[#3D5875] dark:border-[#6885A5] dark:bg-[#4B6582]/20 dark:text-sky-200'
      : 'border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300',
  );

const STATUS = {
  submitted: {
    label: 'Approval requested',
    badge: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
    dot: 'bg-amber-500 dark:bg-amber-400',
    bar: 'bg-amber-400 dark:bg-amber-400',
    iconTone: 'bg-amber-100/80 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    icon: FileText,
  },
  under_review: {
    label: 'Under review',
    badge: 'bg-sky-50 text-sky-800 ring-1 ring-inset ring-sky-600/25 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
    dot: 'bg-sky-500 dark:bg-sky-400',
    bar: 'bg-sky-500 dark:bg-sky-400',
    iconTone: 'bg-sky-100/80 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
    icon: Clock3,
  },
  changes_requested: {
    label: 'Changes requested',
    badge: 'bg-orange-50 text-orange-800 ring-1 ring-inset ring-orange-600/20 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30',
    dot: 'bg-orange-500 dark:bg-orange-400',
    bar: 'bg-orange-500 dark:bg-orange-400',
    iconTone: 'bg-orange-100/80 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
    icon: AlertCircle,
  },
  approved: {
    label: 'Approved',
    badge: 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
    bar: 'bg-emerald-500 dark:bg-emerald-400',
    iconTone: 'bg-emerald-100/80 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    badge: 'bg-rose-50 text-rose-800 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
    dot: 'bg-rose-500 dark:bg-rose-400',
    bar: 'bg-rose-500 dark:bg-rose-400',
    iconTone: 'bg-rose-100/80 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
    icon: AlertCircle,
  },
};

function statusKey(value) {
  const key=String(value||'').trim().toLowerCase().replace(/[\s-]+/g,'_');
  if(['approve','accept','accepted','final_approved','approved_final','accepted_final'].includes(key))return 'approved';
  if(['reject','declined','denied','final_rejected','rejected_final'].includes(key))return 'rejected';
  if(['pending','awaiting_approval','approval_requested','request_for_approval','pending_approval','awaiting_review','pending_review','submit','submission','project_submitted','requested'].includes(key))return 'submitted';
  if(['in_review','review','reviewing','in_progress_review'].includes(key))return 'under_review';
  if(['change_requested','changes','revision_requested','rework'].includes(key))return 'changes_requested';
  return key;
}
function reviewStatus(project){
  const primary=statusKey(project.status||project.project_status||project.workflow_status);
  if(STATUS[primary])return primary;
  const secondary=[project.review_status,project.approval_status,project.faculty_review?.decision,project.latest_review?.decision].map(statusKey).find(key=>STATUS[key]);
  if(secondary)return secondary;
  if(project.approval_requested_at&&(!primary||primary==='draft'))return 'submitted';
  return primary||'unknown';
}
function reviewNotice(project){
  const status=reviewStatus(project);
  const matches=record=>record&&statusKey(record.decision||record.status||record.review_status)===status;
  const comment=record=>textValue(record?.overall_comment||record?.feedback||record?.comment||record?.message||record?.reason);
  const currentReview=[project.faculty_review,project.latest_review,project.review].find(matches);
  const unspecifiedReview=[project.faculty_review,project.latest_review,project.review].find(record=>record&&!record.decision&&!record.status&&!record.review_status);
  const generic=textValue(project.faculty_feedback||project.review_feedback||project.review_comment||project.faculty_message||project.feedback||project.approval_message);
  const knownMessages={
    approved:comment(project.latest_approval)||textValue(project.approval_feedback||project.approval_comment||project.approved_message)||comment(currentReview)||comment(unspecifiedReview)||generic,
    rejected:comment(project.latest_rejection)||textValue(project.rejection_reason||project.rejection_message)||comment(currentReview)||comment(unspecifiedReview)||generic,
    changes_requested:textValue(project.change_request_message||project.change_request_feedback)||comment(currentReview)||comment(unspecifiedReview)||generic,
    submitted:textValue(project.approval_request_message||project.request_message||project.approval_request_reason||project.approval_request?.message),
    under_review:comment(currentReview)||textValue(project.review_message),
  };
  const meta={
    approved:{label:'Approved',message:'Faculty approval completed.',tone:'emerald',icon:CheckCircle2},
    rejected:{label:'Rejection feedback',message:'No rejection message recorded.',tone:'rose',icon:AlertCircle},
    changes_requested:{label:'Changes requested',message:'No revision message recorded.',tone:'orange',icon:AlertCircle},
    submitted:{label:'Approval request',message:'Awaiting faculty review.',tone:'amber',icon:Inbox},
    under_review:{label:'Review in progress',message:'Awaiting a faculty decision.',tone:'sky',icon:Clock3},
  }[status];
  if(!meta)return null;
  return {...meta,status,message:knownMessages[status]||meta.message,hasMessage:Boolean(knownMessages[status])};
}
const NOTICE_TONES={
  emerald:'bg-emerald-50/75 border-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-300',
  rose:'bg-rose-50/75 border-rose-100 text-rose-800 dark:bg-rose-500/10 dark:border-rose-500/20 dark:text-rose-300',
  orange:'bg-orange-50/75 border-orange-100 text-orange-800 dark:bg-orange-500/10 dark:border-orange-500/20 dark:text-orange-300',
  amber:'bg-amber-50/75 border-amber-100 text-amber-800 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-300',
  sky:'bg-sky-50/75 border-sky-100 text-sky-800 dark:bg-sky-500/10 dark:border-sky-500/20 dark:text-sky-300',
};
function ProjectNotice({project}){
  const [showMessage,setShowMessage]=useState(false);
  const notice=reviewNotice(project);
  const requestState=statusKey(project.resubmission_status||project.resubmission_request?.status);
  const hasRequest=Boolean(notice?.status!=='approved'&&requestState&&['submitted','approved','rejected'].includes(requestState));
  if(!notice&&!hasRequest)return null;
  return <div className="mt-3 space-y-2">
    {notice&&<div className={cn('faculty-inner-card border px-3 py-2.5',NOTICE_TONES[notice.tone])}>
      <div className="flex items-center gap-2 text-xs font-semibold"><notice.icon size={14}/><span>{notice.label}</span></div>
      <p className={cn('mt-1 whitespace-pre-wrap break-words text-xs leading-5',!showMessage&&'line-clamp-3')}>{notice.message}</p>
      {notice.hasMessage&&notice.message.length>115&&<button type="button" onClick={()=>setShowMessage(value=>!value)} aria-expanded={showMessage} className="mt-1 text-xs font-semibold underline underline-offset-2">{showMessage?'Show less':'Read message'}</button>}
    </div>}
    {hasRequest&&<div className={cn('faculty-inner-card border px-3 py-2.5',NOTICE_TONES[requestState==='approved'?'emerald':requestState==='rejected'?'rose':'amber'])}>
      <p className="flex items-center gap-2 text-xs font-semibold"><RefreshCw size={13}/>{requestState==='submitted'?'Resubmission requested':requestState==='approved'?'Resubmission allowed':'Resubmission declined'}</p>
      {textValue(requestState==='submitted'?project.resubmission_reason||project.resubmission_request?.reason:project.resubmission_feedback||project.resubmission_request?.feedback)&&<p className="mt-1 line-clamp-2 break-words text-xs leading-5">{textValue(requestState==='submitted'?project.resubmission_reason||project.resubmission_request?.reason:project.resubmission_feedback||project.resubmission_request?.feedback)}</p>}
    </div>}
  </div>;
}

function StatusBadge({ status }) {
  const item = STATUS[status];
  const label = item?.label || (status==='unknown'?'Status unavailable':String(status || 'Status unavailable').replaceAll('_', ' '));
  const Glyph=item?.icon;

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize',
        item?.badge || 'bg-zinc-100 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200',
      )}
    >
      {Glyph?<Glyph size={12} aria-hidden="true"/>:<span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-zinc-500 dark:bg-zinc-400"/>}
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Ghost Skeleton Loaders (Smooth inline loading without full spinner) */
/* ------------------------------------------------------------------ */

function GhostQueueList() {
  return (
    <div aria-busy="true" aria-label="Loading submissions">
      {/* Desktop Ghost Cards */}
      <div className="faculty-projects grid gap-3 bg-transparent p-2.5 sm:p-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={cn(card, 'space-y-4 p-5')}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 space-y-2">
                <div className="h-4 w-24 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-700/60" />
                <div className="h-5 w-3/4 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-700/60" />
              </div>
              <div className="h-6 w-24 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
            </div>
            <div className="h-12 w-full animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-700/50" />
            <div className="flex gap-2">
              <div className="h-6 w-24 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-700/60" />
              <div className="h-6 w-20 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-700/60" />
            </div>
            <div className="flex justify-end border-t border-zinc-100 pt-3 dark:border-zinc-700/60">
              <div className="h-9 w-24 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function GhostGroupsGrid() {
  return (
    <div className="faculty-group-grid grid gap-3" aria-busy="true" aria-label="Loading groups">
      {[1, 2, 3].map((i) => (
        <div key={i} className={cn(card, 'space-y-3 p-5')}>
          <div className="flex items-center justify-between">
            <div className="h-10 w-10 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
            <div className="h-6 w-20 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-700/60" />
          </div>
          <div className="h-5 w-2/3 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
          <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-700/60" />
          <div className="h-16 w-full animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-700/50" />
          <div className="h-10 w-full animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small UI helpers                                                   */
/* ------------------------------------------------------------------ */

function SegmentedBar({ segments, total }) {
  const visible = segments.filter((s) => s.count > 0);

  return (
    <div>
      <div
        className="flex h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
        role="img"
        aria-label={segments.map((s) => `${s.label}: ${s.count}`).join(', ')}
      >
        {total > 0 &&
          visible.map((s) => (
            <div
              key={s.key}
              title={`${s.label}: ${s.count}`}
              className={cn('h-full transition-[width] duration-500 motion-reduce:transition-none', s.bar)}
              style={{ width: `${(s.count / total) * 100}%` }}
            />
          ))}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
        {segments.map((s) => (
          <li key={s.key} className="flex min-w-0 items-center justify-between gap-2">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <span className={cn('h-2 w-2 shrink-0 rounded-full', s.bar)} />
              <span className={cn('truncate', muted)}>{s.label}</span>
            </span>
            <span className="font-semibold tabular-nums text-zinc-950 dark:text-white">{s.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProgressRing({ percent, label = 'Approval rate', size = 64, stroke = 6, tone = 'emerald' }) {
  const value = Math.min(100, Math.max(0, percent));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <span
      className="relative inline-flex shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}: ${Math.round(value)}%`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-zinc-200 dark:stroke-zinc-700"
        />
        {value > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - value / 100)}
            className={cn("transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none",tone==="rose"?"stroke-rose-500 dark:stroke-rose-400":"stroke-emerald-500 dark:stroke-emerald-400")}
          />
        )}
      </svg>
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 grid place-items-center font-semibold tabular-nums text-zinc-800 dark:text-zinc-200',
          size < 48 ? 'text-[10px]' : 'text-sm',
        )}
      >
        {Math.round(value)}%
      </span>
    </span>
  );
}

function SectionCard({ title, description, action, children, className = '', bodyClassName = '', icon: Icon, iconTone }) {
  return (
    <section className={cn(card, 'flex min-w-0 flex-col overflow-hidden', className)}>
      <div
        className={cn(
          'faculty-section-header flex min-w-0 flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-5',
          insetSurface,
        )}
      >
        <div className="faculty-section-title flex min-w-0 items-center gap-3">
          {Icon && (
            <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', iconTone)}>
              <Icon aria-hidden="true" size={16} />
            </span>
          )}
          <div className="min-w-0">
            <h2 className={cn('text-base break-words', heading)}>{title}</h2>
            {description && (
              <p className={cn('mt-0.5 hidden break-words text-xs leading-5 sm:block', muted)}>{description}</p>
            )}
          </div>
        </div>
        {action ? <div className="faculty-section-action min-w-0 shrink-0">{action}</div> : null}
      </div>
      <div className={cn('faculty-section-body min-w-0 flex-1 p-4 sm:p-5', bodyClassName, bodyClassName==='p-0'&&'faculty-queue-body')}>{children}</div>
    </section>
  );
}

const METRIC_COLORS = {
  sky: 'text-sky-600 dark:text-sky-400',
  indigo: 'text-indigo-600 dark:text-indigo-400',
  amber: 'text-amber-600 dark:text-amber-400',
  orange: 'text-orange-600 dark:text-orange-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
};

function CompactMetricStrip({ items, label, id, compact = false, className }) {
  return (
    <section
      id={id}
      aria-label={label}
      className={cn(
        'min-w-0 max-w-full faculty-metric-shell rounded-full border border-zinc-200 bg-white dark:border-zinc-700/60 dark:bg-zinc-900',
        'scroll-mt-24',
        className,
      )}
    >
      <div
        className="faculty-metric-scroll rounded-[inherit] py-1"
        tabIndex={0}
        aria-label={label}
      >
        <div
          className="faculty-metric-track"
          style={{
            '--metric-count': items.length,
            '--metric-min-width': compact ? '13.5rem' : '12rem',
          }}
        >
          {items.map(({ title, value, icon: MetricIcon, tone, description, share, primary, action }) => {
            const available = typeof value === 'number';
            const filled = available && value > 0;
            const active = primary || filled;
            return (
              <div key={title} className="faculty-metric-cell px-1.5">
                <button type="button" onClick={action} disabled={!action} title={description} className="faculty-metric-action flex min-h-11 w-full items-center gap-3 rounded-full px-3 py-2 text-left xl:px-4">
                <span className="flex min-w-0 flex-1 items-center gap-2.5">
                  <MetricIcon
                    size={18}
                    className={cn(
                      'shrink-0',
                      active ? METRIC_COLORS[tone] : 'text-zinc-400 dark:text-zinc-500',
                    )}
                  />
                  <span className={cn(
                    'min-w-0 text-xs leading-5 sm:text-sm',
                    primary
                      ? 'font-semibold text-zinc-950 dark:text-white'
                      : active
                        ? 'font-medium text-zinc-800 dark:text-zinc-200'
                        : 'font-medium text-zinc-500 dark:text-zinc-400',
                  )}>
                    {title}
                  </span>
                  {description && <span className="sr-only"> — {description}</span>}
                </span>
                <span className="ml-auto flex shrink-0 items-baseline gap-2 text-right">
                  {share !== undefined && available && (
                    <span className="text-[11px] font-medium tabular-nums text-zinc-500 dark:text-zinc-400" aria-label={share + '% of submissions'}>
                      {share}%
                    </span>
                  )}
                  <span className={cn(
                    'text-sm font-semibold tabular-nums sm:text-base',
                    active ? 'text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400',
                  )}>
                    {available ? value : '—'}
                  </span>
                </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function EmptyState({ icon: Icon = FolderKanban, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-zinc-200 px-5 py-10 text-center dark:border-zinc-700">
      <div className={cn(iconBox, 'h-12 w-12')}>
        <Icon size={21} />
      </div>
      <h3 className={cn('mt-4 text-sm', heading)}>{title}</h3>
      <p className={cn('mt-1 max-w-sm text-xs leading-5 sm:text-sm sm:leading-6', muted)}>{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Project helpers                                                    */
/* ------------------------------------------------------------------ */

function getProjectTitle(project) {
  return textValue(project.title||project.name)||'Untitled project';
}

function getStudentName(project) {
  return (
    project.student_name ||
    project.creator?.full_name ||
    project.creator?.name ||
    project.created_by_name ||
    'Student details unavailable'
  );
}

function getMembers(project) {
  const members = arrayOf(project.members || project.project_members || project.team_members);
  return members.filter((member) => !member.membership_status || member.membership_status === 'active');
}

function getMemberName(member) {
  return (
    member.student?.full_name ||
    member.profile?.full_name ||
    member.full_name ||
    member.student_name ||
    member.name ||
    'Unnamed member'
  );
}

function getTechnologies(project) {
  const technologies = arrayOf(project.technologies || project.project_technologies);
  return technologies
    .map((item) => {
      if (typeof item === 'string') return item;
      return item?.technology?.name || item?.technology_name || item?.custom_name || item?.name || null;
    })
    .filter(Boolean);
}

function getStage(project) {
  return textValue(project.stage?.name || project.stage) || null;
}

function getCategory(project) {
  return textValue(project.category?.name || project.category_name || project.category || project.project_type) || null;
}

function DetailItem({ icon: Icon, label, value }) {
  const display = textValue(value);
  const available = display !== '';
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 border-b border-zinc-100 py-2.5 last:border-b-0 dark:border-zinc-800">
      <span className="flex min-w-0 items-center gap-2.5">
        <span className={cn(iconBox, 'h-8 w-8', available && 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300')}><Icon size={14} /></span>
        <span className={cn('text-xs', muted)}>{label}</span>
      </span>
      <span className={cn('min-w-0 max-w-[55%] break-words text-right text-xs font-semibold', available ? 'text-zinc-800 dark:text-zinc-200' : muted)}>{available ? display : 'Not specified'}</span>
    </div>
  );
}

const REVIEW_STAGES = ['Received', 'Faculty review', 'Decision'];
const REVIEW_STAGE_BY_STATUS = new Map([
  ['submitted', 1],
  ['under_review', 2],
  ['changes_requested', 2],
  ['approved', 3],
  ['rejected', 3],
]);

function ReviewStages({ status }) {
  const stage = REVIEW_STAGE_BY_STATUS.get(status);
  if (!stage) return null;

  const isRejected = status === 'rejected';
  const isApproved = status === 'approved';

  return (
    <div className={cn('mt-4 rounded-[26px] border p-3', subtleSurface)}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className={heading}>Review workflow</p>
        <StatusBadge status={status} />
      </div>
      <ol className="grid grid-cols-3 gap-2" aria-label="Review stages">
        {REVIEW_STAGES.map((label, index) => {
          const current = index + 1 === stage;
          const reached = index + 1 <= stage;
          const Icon = current ? STATUS[status].icon : CheckCircle2;
          return (
            <li key={label} aria-current={current ? 'step' : undefined} className="relative min-w-0 space-y-1">
              {index < REVIEW_STAGES.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute left-5 right-0 top-2.5 h-px',
                    index + 1 < stage
                      ? isApproved
                        ? 'bg-emerald-500'
                        : 'bg-amber-500'
                      : 'bg-zinc-200 dark:bg-zinc-700',
                  )}
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  'relative inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold',
                  reached
                    ? isRejected && current
                      ? 'bg-rose-600 text-white'
                      : isApproved
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-500 text-white'
                    : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300',
                )}
              >
                {reached ? <Icon size={12} /> : index + 1}
              </span>
              <span className={cn('block break-words text-xs leading-4', current ? heading : muted)}>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function RecentDecisions({ projects }) {
  const getDate = project => project.status==='rejected'?(project.latest_rejection?.created_at||project.reviewed_at||project.updated_at):(project.latest_approval?.created_at||project.reviewed_at||project.updated_at);
  const latest = [...projects]
    .sort((a, b) => (Date.parse(getDate(b)) || 0) - (Date.parse(getDate(a)) || 0))
    .slice(0, 3);

  if (!latest.length) return null;

  return (
    <SectionCard
      title="Recent decisions"
      icon={ClipboardCheck}
      iconTone="bg-emerald-100/80 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
      className="flex"
    >
      <ol className="ml-2 space-y-3 border-l border-zinc-200 dark:border-zinc-700">
        {latest.map((project) => (
          <li key={project.id} className="relative pl-4">
            <span
              aria-hidden="true"
              className={cn('absolute -left-1 top-2 h-2 w-2 rounded-full', STATUS[project.status]?.dot)}
            />
            <Link
              to={`/faculty/reviews/${encodeURIComponent(project.id)}`}
              className="group block rounded-[26px] px-2.5 py-2 transition hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:hover:bg-zinc-700/40"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h3 className={cn('break-words text-sm', heading)}>{getProjectTitle(project)}</h3>
                  {getDate(project) && (
                    <p className={cn('mt-0.5 text-xs', muted)}>
                      {project.reviewed_at||(project.status==='rejected'&&project.latest_rejection?.created_at)||(project.status==='approved'&&project.latest_approval?.created_at) ? 'Reviewed' : 'Updated'} {formatDate(getDate(project))}
                    </p>
                  )}
                </div>
                <StatusBadge status={project.status} />
                <ArrowRight
                  size={14}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-zinc-400 transition-transform "
                />
              </div>
              {reviewNotice(project)?.hasMessage&&<p className={cn('mt-1 line-clamp-2 break-words text-xs',muted)}>{reviewNotice(project).message}</p>}
            </Link>
          </li>
        ))}
      </ol>
    </SectionCard>
  );
}

function getOwnership(project) {
  const norm = value => String(value || '').toLowerCase().trim().replace(/[\s-]+/g,'_');
  const visibility = norm(project.visibility);
  const mode = norm(project.ownership_mode || project.ownership);
  if (['private','private_only','solo','personal'].includes(visibility) || ['solo','personal','individual','private'].includes(mode)) return 'personal';
  if (['team','team_project','group','collaborative'].includes(mode) || ['team','team_only'].includes(visibility)) return 'team';
  return '';
}

function textValue(value) {
  if (typeof value==='string') return value.trim();
  if (typeof value==='number') return String(value);
  if (value && typeof value==='object') return textValue(value.name||value.title||value.label||value.full_name||value.text||value.code);
  return '';
}
function arrayOf(value) { return Array.isArray(value)?value:[]; }
function textList(value) {
  if(Array.isArray(value))return value.map(textValue).filter(Boolean);
  if(typeof value==='string'&&value.trim()){
    const raw=value.trim();
    if(raw.startsWith('[')){try{const parsed=JSON.parse(raw);if(Array.isArray(parsed))return parsed.map(textValue).filter(Boolean)}catch{}}
    return raw.split(/\n+/).map(line=>line.trim()).filter(Boolean);
  }
  return [];
}
function safeLink(value) {
  try{const url=new URL(String(value||''));return ['https:','http:'].includes(url.protocol)?url.href:null;}catch{return null}
}
function projectTeam(project){
  const ownerId=project.created_by||project.owner_id||project.creator?.id||project.owner?.id||project.student?.id;
  const roster=arrayOf(project.roster);
  const membership=arrayOf(project.members||project.project_members||project.team_members);
  const output=[];
  const identity = member=>String(member.student_id||member.linked_student_id||member.student?.id||member.profile?.id||'').trim();
  const norm=value=>String(value||'').trim().toLowerCase();
  function add(raw,source){
    if(!raw)return;
    const member=typeof raw==='string'?{full_name:raw}:raw;
    const student={...member,...member.profile,...member.student};
    const candidate={...member,student,student_id:identity(member),source,registration_number:student.registration_number||student.registration_no,roll_number:student.roll_number||student.roll_no};
    const index=output.findIndex(existing=>{
      if(candidate.student_id&&existing.student_id)return candidate.student_id===existing.student_id;
      if(candidate.registration_number&&existing.registration_number)return norm(candidate.registration_number)===norm(existing.registration_number);
      return Boolean(candidate.roll_number&&existing.roll_number&&norm(candidate.roll_number)===norm(existing.roll_number)&&norm(candidate.student.branch||candidate.student.department)===norm(existing.student.branch||existing.student.department));
    });
    if(index<0)output.push(candidate);
    else {
      const old=output[index],merged={...old,...candidate,student:{...old.student,...Object.fromEntries(Object.entries(candidate.student).filter(([,value])=>value!==null&&value!==undefined&&value!==''))},student_id:candidate.student_id||old.student_id,source:source==='membership'?'membership':old.source};
      output[index]=merged;
    }
  }
  roster.forEach(member=>add(member,'roster'));
  membership.forEach(member=>add(member,'membership'));
  const ownerProfile=project.creator||project.owner||project.student;
  const ownerExisting=ownerId&&output.find(member=>String(member.student_id)===String(ownerId));
  if(ownerId&&!ownerExisting&&(ownerProfile||project.student_name||project.created_by_name)){
    add({student_id:ownerId,student:{...ownerProfile,full_name:ownerProfile?.full_name||ownerProfile?.name||project.student_name||project.created_by_name},team_role:'owner'},'owner');
  }
  const actualLeader=output.find(member=>member.team_role==='leader'||member.role==='leader'||member.is_leader===true);
  return output.map(member=>({...member,isOwner:Boolean(ownerId&&String(member.student_id)===String(ownerId)),isLeader:actualLeader?member===actualLeader:Boolean(ownerId&&String(member.student_id)===String(ownerId))})).sort((a,b)=>Number(b.isOwner)-Number(a.isOwner)||Number(b.isLeader)-Number(a.isLeader));
}
function ProjectMeta({icon:Glyph,children,tone='text-zinc-500 dark:text-zinc-400'}) {
  return <div className="faculty-project-meta text-zinc-700 dark:text-zinc-300"><Glyph aria-hidden="true" size={15} className={tone}/><span>{children}</span></div>;
}
function ProjectCard({ project }) {
  const [copied,setCopied]=useState(false);
  useEffect(()=>{if(!copied)return;const timer=window.setTimeout(()=>setCopied(false),1800);return()=>window.clearTimeout(timer)},[copied]);
  const projectId=project.id||project.project_id;
  const status=reviewStatus(project);
  const title=getProjectTitle(project);
  const studentName=textValue(getStudentName(project));
  const category=textValue(project.category?.name||project.category_name||project.category);
  const projectType=textValue(project.project_type).replace(/_/g,' ');
  const description=textValue(project.short_description||project.description);
  const ownership=getOwnership(project);
  const roster=projectTeam(project);
  const rawCount=project.member_count??project.active_member_count??project.members_count;
  const memberCount=roster.length?Math.max(roster.length,Number(rawCount)||0):rawCount;
  const updatedAt=project.updated_at||project.submitted_at||project.created_at;
  const href=`/faculty/reviews/${encodeURIComponent(projectId)}`;
  const actionable=['submitted','under_review','changes_requested'].includes(status);
  const code=textValue(project.project_code||project.code);
  const copyCode=async()=>{if(!code)return;try{await navigator.clipboard.writeText(code);setCopied(true);toast.success('Project ID copied')}catch{toast.error('Could not copy Project ID')}};
  return <article className={cn(card,'faculty-project-card flex min-w-0 flex-col overflow-hidden')}>
    <Link to={href} className="faculty-project-header flex min-w-0 items-start justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60 sm:px-5" aria-label={`Open review for ${title}`}>
      <div className="faculty-project-leading flex min-w-0 flex-1 items-center gap-3">
        <span className={cn(iconBox,'faculty-project-icon h-11 w-11',ownership==='personal'?iconSurfaces.violet:ownership==='team'?iconSurfaces.amber:iconSurfaces.neutral)}><FolderKanban size={20}/></span>
        <div className="min-w-0"><h3 className={cn('faculty-project-title break-words text-base font-bold',heading)}>{title}</h3>{code&&<p className={cn('mt-0.5 break-all font-mono text-[11px]',muted)}>{code}</p>}</div>
      </div><ArrowUpRight aria-hidden="true" size={17} className="mt-1 text-zinc-400"/>
    </Link>
    <div className="faculty-project-body flex flex-1 flex-col p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        <StatusBadge status={status}/>
        {ownership&&<span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',ownership==='personal'?iconSurfaces.violet:iconSurfaces.amber)}>{ownership==='personal'?<UserRound size={12}/>:<Users size={12}/>} {ownership==='personal'?'Personal project':'Team project'}</span>}
      </div>
      {description&&<p className={cn('mt-3 line-clamp-3 break-words text-sm leading-6',muted)}>{description}</p>}
      <div className="faculty-project-metadata mt-3 space-y-2.5 border-t border-zinc-100 pt-3 dark:border-zinc-700/60">
        {projectType&&<ProjectMeta icon={Layers3}><span className="capitalize">{projectType}</span></ProjectMeta>}
        {category&&category!==projectType&&<ProjectMeta icon={GraduationCap}>{category}</ProjectMeta>}
        <ProjectMeta icon={UserRound}>{studentName||'Student details unavailable'}</ProjectMeta>
        {memberCount!=null&&<ProjectMeta icon={Users}>{memberCount} {Number(memberCount)===1?'member':'members'}</ProjectMeta>}
        {updatedAt&&<ProjectMeta icon={CalendarDays} tone="text-sky-600 dark:text-sky-300">{project.updated_at?'Updated':'Submitted'} {formatDate(updatedAt)}</ProjectMeta>}
      </div>
      <div className="mt-auto pt-1"><ProjectNotice project={project}/></div>
    </div>
    <div className="faculty-card-footer justify-between border-t border-zinc-100 bg-zinc-50 px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-800/50 sm:px-5">
      {code&&<button type="button" onClick={copyCode} aria-label="Copy Project ID" title="Copy Project ID" className="faculty-project-copy inline-flex min-h-9 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 font-mono text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"><Hash size={13} className="text-violet-600 dark:text-violet-300"/><span className="truncate">{copied?'Copied':code}</span>{copied?<CheckCircle2 size={13} className="text-emerald-600"/>:<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="text-sky-600" aria-hidden="true"><rect x="8" y="3" width="12" height="14" rx="2"/><path d="M4 7h2v12h9v2H6a2 2 0 0 1-2-2Z"/></svg>}</button>}
      <Link to={href} className={cn(actionable?primaryButton:linkAction,'faculty-project-action ml-auto min-h-9 px-3 text-xs')}>{actionable?'Review request':status==='approved'||status==='rejected'?'View review':'Open project'}<ArrowRight size={13}/></Link>
    </div>
  </article>;
}
function RejectedProjectCard({project}) {return <ProjectCard project={project}/>;}

function LiveClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const time = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).format(now);
  const date = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(now);
  const second = now.getSeconds();
  const minute = now.getMinutes() + second / 60;
  const hour = (now.getHours() % 12) + minute / 60;
  return (
    <div className="flex items-center gap-4">
      <svg aria-hidden="true" viewBox="0 0 100 100" className="h-12 w-12 shrink-0">
        <circle cx="50" cy="50" r="47" className="fill-white stroke-zinc-200 dark:fill-zinc-900 dark:stroke-zinc-700" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, index) => (
          <line key={index} x1="50" y1="10" x2="50" y2={index % 3 === 0 ? 16 : 13} transform={`rotate(${index * 30} 50 50)`}
            className={index % 3 === 0 ? 'stroke-[#3D5875] dark:stroke-[#6885A5]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
            strokeWidth={index % 3 === 0 ? 2 : 1.5} strokeLinecap="round" />
        ))}
        <line x1="50" y1="54" x2="50" y2="29" transform={`rotate(${hour * 30} 50 50)`} className="stroke-zinc-900 dark:stroke-white" strokeWidth="4" strokeLinecap="round" />
        <line x1="50" y1="55" x2="50" y2="19" transform={`rotate(${minute * 6} 50 50)`} className="stroke-zinc-700 dark:stroke-zinc-200" strokeWidth="2.75" strokeLinecap="round" />
        <line x1="50" y1="60" x2="50" y2="16" transform={`rotate(${second * 6} 50 50)`} className="stroke-[#3D5875] dark:stroke-[#6885A5]" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="50" cy="50" r="3" className="fill-[#3D5875] dark:fill-[#6885A5]" />
      </svg>
      <div className="min-w-0">
        <p className={cn('text-xs font-medium', muted)}>Local time</p>
        <time dateTime={now.toISOString()} className="mt-0.5 block text-xl font-bold tabular-nums tracking-tight text-zinc-950 dark:text-white">
          {time}
        </time>
        <p className={cn('mt-0.5 text-xs', muted)}>{date}</p>
      </div>
    </div>
  );
}

const TIMER_MODES = [
  { id: 'focus', label: 'Focus', minutes: 25 },
  { id: 'short', label: 'Short break', minutes: 5 },
  { id: 'long', label: 'Long break', minutes: 15 },
];
const TIMER_PRESETS = [5, 15, 25, 45, 60];

function FacultySprintTimer() {
  const [mode, setMode] = useState('focus');
  const [duration, setDuration] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [sessionsToday, setSessionsToday] = useState(readTodayFocusCount);
  const endAtRef = useRef(0);

  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setRunning(false);
        setFinished(true);
        playBeep();
        if (mode === 'focus') {
          setSessionsToday((prev) => {
            const next = prev + 1;
            try {
              localStorage.setItem('rf-faculty-focus-sessions', JSON.stringify({ date: dayKey(new Date()), count: next }));
            } catch { /* ignore */ }
            return next;
          });
        }
      }
    }, 250);
    return () => clearInterval(id);
  }, [running, mode]);

  const applyDuration = useCallback((totalSeconds) => {
    const safe = Math.min(999 * 60 + 59, Math.max(0, Math.floor(totalSeconds) || 0));
    setDuration(safe);
    setRemaining(safe);
    setRunning(false);
    setFinished(false);
  }, []);

  const switchMode = (nextMode) => {
    setMode(nextMode.id);
    applyDuration(nextMode.minutes * 60);
  };

  const toggle = () => {
    if (running) { setRunning(false); return; }
    const start = remaining > 0 ? remaining : duration;
    if (start <= 0) return;
    setRemaining(start);
    setFinished(false);
    endAtRef.current = Date.now() + start * 1000;
    setRunning(true);
  };

  const reset = () => {
    setRunning(false);
    setFinished(false);
    setRemaining(duration);
  };

  const elapsedPercent = duration > 0 ? ((duration - remaining) / duration) * 100 : 0;

  return (
    <SectionCard
      title="Review sprint timer"
      icon={TimerIcon}
      iconTone={iconSurfaces.violet}
      description="Pace evaluation blocks without losing focus."
      action={
        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
          {sessionsToday} today
        </span>
      }
    >
      <div className="flex flex-col items-center">
        <div className="mb-3 flex flex-wrap justify-center gap-1.5">
          {TIMER_MODES.map((m) => (
            <button key={m.id} type="button" onClick={() => switchMode(m)} className={pillButton(mode === m.id)}>
              {m.label}
            </button>
          ))}
        </div>

        <div className="relative mx-auto my-2 aspect-square w-full max-w-[176px]">
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
            <circle cx="80" cy="80" r="73" fill="none" strokeWidth="6" className="stroke-zinc-100 dark:stroke-zinc-800" />
            <circle cx="80" cy="80" r="73" fill="none" strokeWidth="6" strokeLinecap="round"
              pathLength="100" strokeDasharray="100" strokeDashoffset={100 - Math.min(100, Math.max(0, elapsedPercent))}
              className="stroke-[#3D5875] dark:stroke-[#6885A5] transition-[stroke-dashoffset] duration-300" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-5">
            <span className={cn('text-xs font-medium', muted)}>{finished ? 'Time is up' : running ? 'Running' : remaining === duration ? 'Ready' : 'Paused'}</span>
            <p role="timer" className={cn('text-3xl font-semibold tabular-nums tracking-tight text-zinc-950 dark:text-white', finished && 'animate-pulse')}>{formatTimer(remaining)}</p>
          </div>
        </div>

        <div className="mt-3 flex w-full items-center gap-2">
          <button type="button" onClick={toggle} className={cn(primaryButton, 'flex-1')}>
            {running ? <Pause size={15} /> : <Play size={15} />}
            {running ? 'Pause' : remaining < duration && remaining > 0 ? 'Resume' : 'Start'}
          </button>
          <button type="button" onClick={reset} className={secondaryButton} aria-label="Reset timer">
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-4 w-full border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <div className="flex flex-wrap gap-1.5">
            {TIMER_PRESETS.map((preset) => (
              <button key={preset} type="button" onClick={() => applyDuration(preset * 60)} className={pillButton(duration === preset * 60)}>
                {preset}m
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className={cn('mb-1 block text-xs', muted)}>Minutes</span>
              <input type="number" min={0} max={999} value={minutes} disabled={running}
                onChange={(e) => applyDuration(Number(e.target.value) * 60 + seconds)}
                className="faculty-timer-input h-10 w-full rounded-full border border-zinc-200 bg-zinc-50 px-3 text-center text-sm font-medium tabular-nums text-zinc-950 outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white" />
            </label>
            <label className="block">
              <span className={cn('mb-1 block text-xs', muted)}>Seconds</span>
              <input type="number" min={0} max={59} value={seconds} disabled={running}
                onChange={(e) => applyDuration(minutes * 60 + Math.min(59, Math.max(0, Number(e.target.value))))}
                className="faculty-timer-input h-10 w-full rounded-full border border-zinc-200 bg-zinc-50 px-3 text-center text-sm font-medium tabular-nums text-zinc-950 outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white" />
            </label>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

function FacultyInsights({items}){
  return <section className="hidden min-w-0 px-1 py-2 lg:block" aria-label="Workspace insights">
    <div className="mb-4 flex items-center gap-3 px-2"><Activity size={23} className="text-sky-700 dark:text-sky-300"/><div><h2 className={cn('text-base',heading)}>Workspace insights</h2><p className={cn('mt-0.5 text-xs',muted)}>Live metrics across reviews and submission groups.</p></div></div>
    <div className="faculty-insights">{items.map(({label,value,icon:Icon,detail,action})=>{
      const tone=label==='Rejected'?'text-rose-600 dark:text-rose-400':label==='Approved'||label==='Published groups'||label==='Approval rate'?'text-emerald-600 dark:text-emerald-400':label==='Awaiting review'||label==='Changes requested'||label==='Draft groups'?'text-amber-600 dark:text-amber-400':'text-sky-600 dark:text-sky-400';
      const content=<><div className={cn('flex items-center gap-2 text-xs font-medium',muted)}><Icon size={17} className={value===0||value==='—'?'text-zinc-400':tone}/><span className="min-w-0 flex-1">{label}</span>{action&&<ArrowRight size={13}/>}</div><p className={cn('mt-2 text-xl tabular-nums',heading)}>{value}</p>{detail&&<p className={cn('mt-1 text-xs',muted)}>{detail}</p>}</>;
      return <div key={label} className="faculty-insight-cell">{action?<button type="button" onClick={action} className="faculty-insight-content">{content}</button>:<div className="faculty-insight-content">{content}</div>}</div>;
    })}</div>
  </section>;
}

/* ------------------------------------------------------------------ */
/* Main                                                               */
/* ------------------------------------------------------------------ */

function getDashboardGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const REVIEW_SORT_OPTIONS = [
  { value: 'priority', label: 'Needs review first' },
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
];

function ReviewSortDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const [dark, setDark] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const optionRefs = useRef([]);
  const initialFocus = useRef(0);
  const id = useId();
  const selectedIndex = Math.max(0, REVIEW_SORT_OPTIONS.findIndex(option => option.value === value));

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    setPosition(null);
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
  }, []);

  const openMenu = (index = selectedIndex) => {
    initialFocus.current = index;
    setDark(Boolean(triggerRef.current?.closest('.dark, [data-theme="dark"]')));
    setOpen(true);
  };

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const viewport = window.visualViewport;
      const leftEdge = viewport?.offsetLeft ?? 0;
      const topEdge = viewport?.offsetTop ?? 0;
      const viewportWidth = viewport?.width ?? document.documentElement.clientWidth;
      const viewportHeight = viewport?.height ?? window.innerHeight;
      const inset = 10;
      const gap = 7;
      if (rect.bottom < topEdge || rect.top > topEdge + viewportHeight) {
        close();
        return;
      }
      const width = Math.min(Math.max(rect.width, 222), Math.max(0, viewportWidth - 2 * inset));
      const left = Math.max(leftEdge + inset, Math.min(rect.right - width, leftEdge + viewportWidth - width - inset));
      const menuHeight = menuRef.current?.scrollHeight || 144;
      const below = Math.max(0, topEdge + viewportHeight - rect.bottom - gap - inset);
      const above = Math.max(0, rect.top - topEdge - gap - inset);
      const flip = below < menuHeight && above > below;
      const maxHeight = Math.max(0, flip ? above : below);
      const height = Math.min(menuHeight, maxHeight);
      const top = flip ? Math.max(topEdge + inset, rect.top - gap - height) : rect.bottom + gap;
      setPosition({ left, top, width, maxHeight });
      setDark(Boolean(trigger.closest('.dark, [data-theme="dark"]')));
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    window.visualViewport?.addEventListener('resize', place);
    window.visualViewport?.addEventListener('scroll', place);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      window.visualViewport?.removeEventListener('resize', place);
      window.visualViewport?.removeEventListener('scroll', place);
    };
  }, [open, close]);

  useEffect(() => {
    if (open && position) optionRefs.current[initialFocus.current]?.focus({ preventScroll: true });
  }, [open, Boolean(position)]);

  useEffect(() => {
    if (!open) return;
    const outside = (event) => {
      if (!triggerRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) close();
    };
    const escape = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open, close]);

  const select = (nextValue) => {
    onChange(nextValue);
    close(true);
  };

  const handleMenuKeys = (event) => {
    const current = optionRefs.current.indexOf(document.activeElement);
    const last = REVIEW_SORT_OPTIONS.length - 1;
    let next;
    if (event.key === 'ArrowDown') next = current < 0 ? 0 : (current + 1) % (last + 1);
    else if (event.key === 'ArrowUp') next = current < 0 ? last : (current + last) % (last + 1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    else if (event.key === 'Tab') { close(true); return; }
    else return;
    event.preventDefault();
    optionRefs.current[next]?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={'Sort reviews: ' + REVIEW_SORT_OPTIONS[selectedIndex].label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        data-open={open}
        onClick={() => open ? close() : openMenu()}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!open) openMenu();
          }
        }}
        className="faculty-sort-trigger flex min-h-11 max-w-full min-w-0 grow items-center justify-between gap-2 rounded-full border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 sm:grow-0"
      >
        <Filter size={15} className="shrink-0 text-zinc-500 dark:text-zinc-400"/>
        <span className="min-w-0 flex-1 truncate text-left">{REVIEW_SORT_OPTIONS[selectedIndex].label}</span>
        <ChevronDown size={15} className={cn('shrink-0 text-zinc-500 dark:text-zinc-400', open && 'rotate-180')}/>
      </button>
      {open && createPortal(
        <div ref={menuRef} id={id} role="listbox" aria-label="Sort reviews" data-theme={dark ? 'dark' : 'light'}
          className="faculty-sort-menu" style={position || { left: 0, top: 0, visibility: 'hidden', width: 222 }}
          onKeyDown={handleMenuKeys}>
          {REVIEW_SORT_OPTIONS.map((option, index) => (
            <button ref={node => { optionRefs.current[index] = node; }} key={option.value} type="button" role="option"
              tabIndex={-1} aria-selected={value === option.value} onClick={() => select(option.value)}
              className="faculty-sort-option">
              <span>{option.label}</span>
              {value === option.value && <CheckCircle2 size={16} className="shrink-0" />}
            </button>
          ))}
        </div>, document.body
      )}
    </>
  );
}

export default function FacultyDashboard() {
  const pageRef=useRef(null);
  useLayoutEffect(()=>{
    window.scrollTo({top:0,behavior:'instant'});
    for(let parent=pageRef.current?.parentElement;parent;parent=parent.parentElement){if(parent.scrollTop)parent.scrollTop=0;}
  },[]);
  const { user, role, profile } = useAuth();
  const [greeting, setGreeting] = useState(() => getDashboardGreeting());
  useEffect(() => {
    const update = () => setGreeting(getDashboardGreeting());
    const timer = window.setInterval(update, 60_000);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  const facultyName = String(profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || '').trim();

  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortMode,setSortMode] = useState('priority');
  const [visibleLimit,setVisibleLimit] = useState(6);
  const [showAllGroups,setShowAllGroups] = useState(false);
  useEffect(()=>setVisibleLimit(6),[search,statusFilter,sortMode]);

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['review-queue', 'all'],
    queryFn: () => api.getReviewQueue('all'),
    staleTime: 60_000,
    refetchOnMount: true,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });

  const {
    data: groupsRes,
    isLoading: groupsLoading,
    isFetching: groupsFetching,
    error: groupsError,
    refetch: refetchGroups,
  } = useQuery({
    queryKey: ['groups', user?.id],
    queryFn: api.listGroups,
    enabled: Boolean(user?.id),
    staleTime: 120_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const publishGroup = useMutation({
    mutationFn: (id) => api.updateGroup(id, { is_published: true }),
    onSuccess: async ({ group }) => {
      queryClient.setQueryData(['groups', user?.id], (previous) =>
        previous
          ? {
              ...previous,
              groups: previous.groups.map((item) => (item.id === group.id ? { ...item, ...group } : item)),
            }
          : previous,
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['groups'] }),
        queryClient.invalidateQueries({ queryKey: ['group', group.id] }),
      ]);
      toast.success('Group published');
    },
    onError: (err) => toast.error(err.message || 'Unable to publish group'),
  });

  const refreshing = isFetching || groupsFetching;

  const projects = useMemo(()=>{
    const list=Array.isArray(data?.projects)?data.projects:Array.isArray(data?.data?.projects)?data.data.projects:Array.isArray(data)?data:[];
    return list.filter(Boolean).map(row=>{const project=row.project&&typeof row.project==='object'?{...row.project,...row,id:row.project.id||row.project_id||row.id}:row;return {...project,id:project.id||project.project_id,status:reviewStatus(project)};});
  },[data]);
  const groups = Array.isArray(groupsRes?.groups) ? groupsRes.groups : [];
  const orderedGroups = [...groups].sort((a,b)=>(Date.parse(b.updated_at||b.created_at)||0)-(Date.parse(a.updated_at||a.created_at)||0));
  const groupPreviews = showAllGroups ? orderedGroups : orderedGroups.slice(0,4);

  const submitted = projects.filter((project) => project.status === 'submitted');
  const underReview = projects.filter((project) => project.status === 'under_review');
  const changesRequested = projects.filter((project) => project.status === 'changes_requested');
  const approved = projects.filter((project) => project.status === 'approved');
  const rejected = projects.filter((project) => project.status === 'rejected');

  const approvalRate = projects.length ? Math.round((approved.length / projects.length) * 100) : 0;
  const pendingAction = submitted.length + underReview.length + changesRequested.length;

  const statusBreakdown = useMemo(
    () => [
      { key: 'submitted', label: 'Approval requested', count: submitted.length },
      { key: 'under_review', label: 'Under review', count: underReview.length },
      { key: 'changes_requested', label: 'Changes requested', count: changesRequested.length },
      { key: 'approved', label: 'Approved', count: approved.length },
      { key: 'rejected', label: 'Rejected', count: rejected.length },
    ],
    [submitted.length, underReview.length, changesRequested.length, approved.length, rejected.length],
  );

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesStatus = statusFilter === 'all' || project.status === statusFilter;

      const searchable = [
        project.title,
        project.name,
        project.project_code,
        project.student_name,
        project.creator?.full_name,
        project.group_name,
        project.short_description,
        project.description,
        project.category?.name,
        project.category_name,
        project.project_type,
        getStage(project),
        ...getTechnologies(project),
        ...getMembers(project).map(getMemberName),
      ];

      const matchesSearch = !term || searchable.some((value) => String(value || '').toLowerCase().includes(term));

      return matchesStatus && matchesSearch;
    }).sort((a,b)=>{
      const timestamp = project=>Date.parse(project.updated_at || project.submitted_at || project.created_at || '') || 0;
      if (sortMode==='oldest') return timestamp(a)-timestamp(b);
      if (sortMode==='priority') {
        const rank = {submitted:0,under_review:1,changes_requested:2,rejected:3,approved:4};
        const order=(rank[a.status]??5)-(rank[b.status]??5);
        if(order) return order;
      }
      return timestamp(b)-timestamp(a);
    });
  }, [projects, search, statusFilter,sortMode]);

  const applyStatusFilter = (key) => {
    setStatusFilter(key);
    setSearch('');
    requestAnimationFrame(() => {
      document.getElementById('review-queue')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const quickLinks = [
    { to: '/faculty/groups/new', icon: FolderPlus, title: 'New group', description: 'Create a submission group', tone: 'bg-sky-100/80 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300' },
    { to: '/faculty/groups', icon: Users, title: 'All groups', description: 'Browse cohort groups', tone: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300' },
    { to: '/faculty/meetings', icon: CalendarDays, title: 'Meetings', description: 'Schedule supervision', tone: 'bg-amber-100/80 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300' },
    { to: '/faculty/meetings?tab=messages', icon: MessageSquare, title: 'Messages', description: 'Student conversations', tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' },
  ];

  return (
    <div ref={pageRef} className="faculty-wizard-page w-full min-w-0 space-y-3 pb-8 text-zinc-950 dark:text-white sm:space-y-4 sm:pb-10">
      <style>{fullWidthStyles}</style>

      {/* Desktop Breadcrumb (Same pattern as StudentGroupBreadcrumb) */}
      <div className="hidden lg:contents">
        <FacultyWorkspaceStrip title="Dashboard" icon={Activity} />
      </div>

      <section className={cn(card,'p-4 sm:px-5 sm:py-5')}>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <span className={cn(iconBox,'h-12 w-12 overflow-hidden sm:h-14 sm:w-14')}>
              {profile?.avatar_url?<img src={profile.avatar_url} alt="" className="h-full w-full rounded-full object-cover"/>:<span className="text-sm font-bold sm:text-base">{facultyName?facultyName.split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase():<GraduationCap size={22}/>}</span>}
            </span>
            <div className="min-w-0"><h1 className="break-words text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">{greeting}{facultyName?`, ${facultyName}`:''}</h1>
              <p className={cn('mt-0.5 text-xs leading-5 sm:mt-1 sm:text-sm sm:leading-6',muted)}>{isLoading?'Loading your review queue…':error?'Unable to load the review queue.':pendingAction?`${pendingAction} submission${pendingAction===1?' needs':'s need'} faculty review.`:'Everything is on track.'}</p>
            </div>
          </div>
          <div className="faculty-mobile-actions flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Link to="/faculty/groups" className={cn(secondaryButton,'flex-1 px-3 sm:flex-initial')}><Users size={15}/> Groups</Link>
            <button type="button" onClick={()=>{refetch();refetchGroups()}} disabled={refreshing} className={cn(secondaryButton,'flex-1 px-3 sm:flex-initial')}><RefreshCw size={15} className={refreshing?'animate-spin':''}/>{refreshing?'Refreshing…':'Refresh'}</button>
            <Link to="/faculty/groups/new" className={cn(primaryButton,'w-full sm:w-auto')}><FolderPlus size={16}/>New group</Link>
          </div>
        </div>
      </section>
      <section className={cn(card,'flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5')}>
        <LiveClock/>
        <div className="faculty-mobile-actions flex flex-wrap items-center gap-2">
          <Link to="/faculty/meetings" className={secondaryButton}><CalendarDays size={15} className="text-sky-700 dark:text-sky-300"/>Meetings</Link>
          <Link to="/faculty/meetings?tab=messages" className={secondaryButton}><MessageSquare size={15} className="text-emerald-700 dark:text-emerald-300"/>Messages</Link>
          <Link to="/faculty/groups" className={secondaryButton}><Users size={15}/>All groups</Link>
        </div>
      </section>

      {(error||groupsError)&&<div role="status" className={cn(card,'flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs text-amber-700 dark:text-amber-300')}><span className="flex items-center gap-2"><AlertCircle size={16}/> Some dashboard data could not be refreshed.</span><button type="button" disabled={refreshing} onClick={()=>{refetch();refetchGroups()}} className={linkAction}>Try again</button></div>}
      {/* Compact horizontal review metrics */}
      <CompactMetricStrip
        id="statistics"
        label="Review statistics"
        items={[
          {
            title: 'Total submissions',
            action: () => applyStatusFilter('all'),
            value: isLoading || !data ? null : projects.length,
            icon: FileText,
            tone: 'sky',
            primary: true,
            description: data ? `${approved.length} approved · ${pendingAction} waiting` : 'Review queue summary',
          },
          {
            title: 'Awaiting review',
            action: () => applyStatusFilter('submitted'),
            value: isLoading || !data ? null : submitted.length,
            icon: Inbox,
            tone: 'indigo',
            description: 'New submissions to evaluate',
          },
          {
            title: 'Under review',
            action: () => applyStatusFilter('under_review'),
            value: isLoading || !data ? null : underReview.length,
            icon: Activity,
            tone: 'amber',
            description: 'Currently being assessed',
          },
          {
            title: 'Approved',
            action: () => applyStatusFilter('approved'),
            value: isLoading || !data ? null : approved.length,
            icon: CheckCircle2,
            tone: 'emerald',
            description: data ? `${rejected.length} rejected · ${changesRequested.length} changes requested` : undefined,
          },
        ]}
      />

      <div className="faculty-primary-grid">
      {/* Review Queue (Ghost Skeleton reloads inline items instead of full-page spinner) */}
      <section id="review-queue" className="faculty-review-queue min-w-0 scroll-mt-24">
        <SectionCard
          title="Project review queue"
          icon={FolderKanban}
          iconTone="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
          description={data ? `${projects.length} submissions · ${pendingAction} pending review` : "Review student project submissions."}
          action={
            <button
              type="button"
              onClick={() => refetch()}
              aria-label="Refresh project review queue"
              disabled={isFetching}
              className={cn(secondaryButton, 'min-h-9 px-3 text-xs sm:min-h-10 sm:text-sm')}
            >
              <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
              <span className="faculty-mobile-refresh-label">{isFetching ? 'Refreshing…' : 'Refresh'}</span>
            </button>
          }
          bodyClassName="p-0"
        >
          <div>
            <div className="faculty-queue-toolbar space-y-3 border-b border-zinc-100 p-4 dark:border-zinc-700/60 sm:p-5">
              <div className="faculty-queue-filters flex min-w-0 flex-wrap gap-1.5" aria-label="Filter reviews by status">
                {[{key:'all',label:'All',count:projects.length},...statusBreakdown].map(item=>(
                  <button key={item.key} type="button" aria-pressed={statusFilter===item.key} onClick={()=>setStatusFilter(item.key)}
                    className={cn(linkAction,'min-h-9 whitespace-nowrap bg-white dark:bg-zinc-900',statusFilter===item.key&&'faculty-filter-selected')}>
                    {item.key!=='all'&&<span className={cn('h-1.5 w-1.5 rounded-full',STATUS[item.key]?.dot)}/>}
                    <span className="faculty-filter-label">{item.label}</span><span className="tabular-nums text-zinc-500 dark:text-zinc-400">{isLoading||error?'—':item.count}</span>
                  </button>
                ))}
              </div>
              <div className="faculty-queue-controls flex min-w-0 flex-wrap items-center gap-2.5">
                <div className="faculty-queue-search-wrap flex min-h-11 min-w-0 flex-1 basis-44 items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 text-zinc-900 focus-within:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-white">
                  <Search size={15} className="shrink-0 text-zinc-400"/>
                  <input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search projects or students" aria-label="Search projects or students" className="faculty-queue-search min-h-10 w-full min-w-0 flex-1 p-0 text-base placeholder:text-zinc-500 sm:text-sm"/>
                  {search&&<button type="button" aria-label="Clear project search" onClick={()=>setSearch('')} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-200 dark:text-zinc-400 dark:hover:bg-zinc-800"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8"/></svg></button>}
                </div>
                <ReviewSortDropdown value={sortMode} onChange={setSortMode}/>
                {(search||statusFilter!=='all'||sortMode!=='priority')&&<button type="button" onClick={()=>{setSearch('');setStatusFilter('all');setSortMode('priority')}} className={linkAction}>Clear</button>}
              </div>
              {!isLoading&&!error&&<div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className={cn('text-xs tabular-nums',muted)}>Showing <span className="font-semibold text-zinc-950 dark:text-white">{Math.min(visibleLimit,filteredProjects.length)}</span> of {filteredProjects.length} matching projects</p>{pendingAction>0&&<span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300"><span className="h-1.5 w-1.5 rounded-full bg-amber-500"/>{pendingAction} need attention</span>}</div>}
            </div>

            {isLoading ? (
              <GhostQueueList />
            ) : error ? (
              <EmptyState
                icon={AlertCircle}
                title="Unable to load submissions"
                description={error.message || 'Check your connection and try again.'}
                action={
                  <button type="button" onClick={() => refetch()} className={primaryButton}>
                    Try again
                  </button>
                }
              />
            ) : filteredProjects.length === 0 ? (
              <EmptyState
                icon={FileText}
                title={projects.length === 0 ? 'No submissions yet' : 'No matching projects'}
                description={
                  projects.length === 0
                    ? 'Student submissions will appear here when they are ready for review.'
                    : 'Try another search term or choose a different status.'
                }
                action={
                  projects.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setStatusFilter('all');
                      }}
                      className={secondaryButton}
                    >
                      Reset filters
                    </button>
                  ) : null
                }
              />
            ) : (
              <>
                {/* Responsive Project Cards */}
                <div className="faculty-projects grid items-stretch gap-3 bg-transparent p-2.5 sm:p-4">
                  {filteredProjects.slice(0,visibleLimit).map((project) =>
                    project.status === 'rejected' ? (
                      <RejectedProjectCard key={project.id} project={project} />
                    ) : (
                      <ProjectCard key={project.id} project={project} />
                    ),
                  )}
                </div>
                {visibleLimit<filteredProjects.length&&<div className="flex justify-center border-t border-zinc-100 px-4 py-4 dark:border-zinc-700/60"><button type="button" className={secondaryButton} onClick={()=>setVisibleLimit(value=>value+6)}>Show more projects <ChevronDown size={15}/></button></div>}
              </>
            )}
          </div>
        </SectionCard>
      </section>

      </div>
      <section className="faculty-overview-grid" aria-label="Review overview">
      {/* Review analytics and quick actions — hidden on mobile. */}
        <SectionCard
          title="Approval rate"
          icon={ShieldCheck}
          iconTone="bg-emerald-100/80 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
        >
          {isLoading ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-16 w-16 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
                  <div className="h-3 w-28 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-700/60" />
                </div>
              </div>
              <div className="h-14 w-full animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-700/50" />
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-3">
                {data && <ProgressRing percent={approvalRate} size={96} stroke={7} />}
                <div>
                  <p className={cn('text-sm', heading)}>
                    {data ? `${approved.length} of ${projects.length} approved` : 'Review queue unavailable'}
                  </p>
                  {data && (
                    <p className={cn('mt-1 text-xs', muted)}>
                      <span className="font-medium text-amber-700 dark:text-amber-300">{pendingAction} waiting</span> ·{' '}
                      <span className="font-medium text-rose-600 dark:text-rose-400">{rejected.length} rejected</span>
                    </p>
                  )}
                </div>
              </div>
              {data && (
                <div className="mt-4 border-t border-zinc-100 pt-3 dark:border-zinc-700/60">
                  <p className={cn('mb-2 text-xs', heading)}>Pipeline distribution</p>
                  <SegmentedBar
                    total={projects.length}
                    segments={statusBreakdown.map((item) => ({ ...item, bar: STATUS[item.key].bar }))}
                  />
                </div>
              )}
            </>
          )}
        </SectionCard>

        <SectionCard
          title="Status breakdown"
          icon={Layers3}
          iconTone="bg-amber-100/80 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
          description="How submissions are distributed across the review pipeline."
        >
          <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
            {statusBreakdown.map((item) => {
              const share = projects.length ? (item.count / projects.length) * 100 : 0;
              const isDecision = item.key === 'approved' || item.key === 'rejected';
              const selected = statusFilter === item.key;
              const statusStyle = STATUS[item.key];
              const Icon = statusStyle.icon;

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => applyStatusFilter(item.key)}
                  aria-controls="review-queue"
                  aria-pressed={selected}
                  className={cn(
                    'faculty-flat-row flex min-h-11 w-full min-w-0 items-center gap-2.5 faculty-inner-card px-2.5 py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500',
                    cardHover,
                    selected && 'faculty-filter-selected',
                  )}
                >
                  {isDecision && data ? (
                    <ProgressRing percent={share} label={`${item.label} share`} size={36} stroke={3} tone={item.key==="rejected"?"rose":"emerald"} />
                  ) : (
                    <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', statusStyle.iconTone)}>
                      <Icon size={15} aria-hidden="true" />
                    </span>
                  )}
                  <span className={cn('min-w-0 flex-1 break-words text-xs sm:text-sm', heading)}>{item.label}</span>
                  <span
                    className={cn(
                      'shrink-0 text-sm font-semibold tabular-nums',
                      item.key === 'approved'
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : item.key === 'rejected'
                          ? 'text-rose-700 dark:text-rose-300'
                          : item.count > 0
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-zinc-950 dark:text-white',
                    )}
                  >
                    {isLoading ? '—' : data ? item.count : '—'}
                    {!isDecision && data && (
                      <span className={cn('ml-1.5 hidden text-xs font-normal sm:inline', muted)}>
                        {Math.round(share)}%
                      </span>
                    )}
                  </span>
                  <ArrowRight
                    size={14}
                    aria-hidden="true"
                    className="shrink-0 text-zinc-400 motion-safe:transition-transform "
                  />
                </button>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          title="Quick actions"
          icon={FolderPlus}
          className="flex"
          description="Jump to common faculty tools."
        >
          <div className="grid gap-3">
            {quickLinks.map(({ to, icon: Icon, title, description, tone }) => (
              <Link
                key={to}
                to={to}
                className={cn(
                  'faculty-flat-row',
                  'group flex min-w-0 items-center gap-3 faculty-inner-card p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500',
                )}
              >
                <div className={cn(iconBox, 'h-9 w-9', tone)}>
                  <Icon size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={cn('text-sm', heading)}>{title}</p>
                  <p className={cn('mt-0.5 text-xs leading-5', muted)}>{description}</p>
                </div>
                <ChevronRight
                  size={16}
                  className="shrink-0 text-zinc-400 motion-safe:transition-transform "
                />
              </Link>
            ))}
          </div>
        </SectionCard>
      </section>
      {/* Submission Groups (Ghost Skeleton reload) */}
      <section id="submission-groups" className="scroll-mt-24 space-y-3">
        <SectionCard
          title="Submission groups"
          icon={Users}
          iconTone="bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
          description={groupsRes ? `${groups.length} groups · ${groups.filter(group=>group.is_published===true).length} published` : 'Manage academic submission groups.'}
          action={
            <Link to="/faculty/groups" className={linkAction}>
              View all
              <ArrowRight size={15} />
            </Link>
          }
        >
          {groupsLoading ? (
            <GhostGroupsGrid />
          ) : groupsError ? (
            <EmptyState
              icon={AlertCircle}
              title="Unable to load groups"
              description={groupsError.message || 'Please try again.'}
              action={
                <button type="button" onClick={() => refetchGroups()} className={secondaryButton}>
                  Try again
                </button>
              }
            />
          ) : groups.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No submission groups"
              description="Create a group to organise student submissions."
              action={
                <Link to="/faculty/groups/new" className={primaryButton}>
                  <FolderPlus size={15} />
                  Create group
                </Link>
              }
            />
          ) : (
            <>
              <div className="faculty-group-grid grid gap-3">
                {groupPreviews.map((group) => {
                  const isDraft = group.is_published === false;
                  const isPublished = group.is_published === true;
                  const deadlineState = getDeadlineState(group.submission_deadline);
                  const DeadlineIcon = deadlineState?.icon || CalendarDays;
                  const coordinator = textValue(group.supervisor||group.faculty||group.supervisor_name||group.faculty_name||group.coordinator_name||group.creator);
                  const lifecycle=statusKey(group.status||group.state);
                  const closed=['closed','archived','cancelled','inactive'].includes(lifecycle);
                  const expired=deadlineState?.id==='overdue';
                  const groupLabel=isDraft?'Draft':closed?lifecycle:expired?'Expired':isPublished||lifecycle==='active'?'Active':'Status unavailable';
                  const groupTone=isDraft?iconSurfaces.amber:closed||expired?iconSurfaces.rose:groupLabel==='Active'?iconSurfaces.sky:NEUTRAL_PILL;
                  const groupReview=group.submission_status?{...group,status:group.submission_status,faculty_feedback:group.submission_feedback||group.submission_review_message||group.submission_message||group.faculty_feedback,resubmission_status:group.submission_resubmission_status,resubmission_feedback:group.submission_resubmission_feedback}:null;
                  const groupMessage=textValue(group.message||group.instructions||group.faculty_message);
                  const groupDescription=textValue(group.description||group.short_description);
                  const groupRows=[
                    [UserRound,'Supervisor',coordinator||'Not assigned','text-emerald-600'],
                    [GraduationCap,'Branch',textValue(group.branch||group.department),'text-orange-600'],
                    [BookOpen,'Semester',group.semester?String(group.semester).replace(/^(?!semester)/i,'Semester '):'','text-emerald-600'],
                    [CalendarDays,'Session',textValue(group.session_year||group.academic_session||group.session),'text-sky-600'],
                    [GraduationCap,'Academic year',textValue(group.academic_year),'text-violet-600'],
                    [CalendarDays,'Deadline',deadlineState?formatDate(group.submission_deadline):'No deadline set',deadlineState?.iconColor||'text-zinc-500'],
                    [Clock3,'Last updated',group.updated_at||group.created_at?formatDate(group.updated_at||group.created_at):'','text-zinc-500'],
                  ].filter(([, ,value])=>value);
                  
                  const deadline = deadlineState ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(group.submission_deadline)) : null;
                  const academic = [textValue(group.branch) || 'All branches',group.semester ? (/semester/i.test(String(group.semester)) ? group.semester : `Semester ${group.semester}`) : null,group.academic_year].filter(Boolean).join(' · ');
                  const canPublish =
                    isDraft &&
                    user &&
                    (group.created_by === user.id || ['admin', 'coordinator'].includes(role));
                  const publishing = publishGroup.isPending && publishGroup.variables === group.id;

                  return (
                    <article key={group.id} className={cn(card,'faculty-group-card flex h-full min-w-0 flex-col p-4 sm:p-5')}>
                      <Link to={'/faculty/groups/'+group.id} className="faculty-group-top min-w-0">
                        <span className={cn(iconBox,'faculty-group-icon h-11 w-11',iconSurfaces.violet)}><FolderKanban size={18}/></span>
                        <h3 className={cn('faculty-group-name min-w-0 text-base font-bold leading-snug',heading)}>{group.name||group.group_name||group.title||'Untitled group'}</h3>
                        <span className={cn('faculty-group-status inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize',groupTone)}>{expired||closed?<AlertCircle size={12}/>:isDraft?<Clock3 size={12}/>:<CheckCircle2 size={12}/>} {groupLabel}</span>
                      </Link>
                      {groupDescription&&<p className={cn('mt-3 line-clamp-2 text-sm leading-6',muted)}>{groupDescription}</p>}
                      <div className="mt-4 divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 dark:border-zinc-700/60">
                        {groupRows.map(([Glyph,label,value,tone])=><div key={label} className="faculty-group-row grid items-center gap-3 py-2">
                          <span className={cn('inline-flex min-w-0 items-center gap-2 text-xs font-medium',muted)}><Glyph size={15} className={tone}/>{label}</span>
                          <span className="min-w-0 break-words text-right text-xs font-semibold text-zinc-800 dark:text-zinc-100 sm:text-sm">{value}{label==='Deadline'&&deadlineState&&<span className={cn('block text-xs font-medium',deadlineState.iconColor)}>{deadlineState.label}</span>}</span>
                        </div>)}
                      </div>
                      {[[group.submission_count??group.submissions_count],[group.pending_count],[group.approved_count],[group.rejected_count]].some(([value])=>value!=null)&&<dl className="faculty-inner-card mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-700/60 dark:bg-zinc-800/40">
                        {[['Submissions',group.submission_count??group.submissions_count,'text-zinc-700 dark:text-zinc-200'],['Pending',group.pending_count,'text-amber-700 dark:text-amber-300'],['Approved',group.approved_count,'text-emerald-700 dark:text-emerald-300'],['Rejected',group.rejected_count,'text-rose-700 dark:text-rose-300']].filter(([,value])=>value!=null).map(([label,value,tone])=><div key={label} className="flex min-w-0 flex-wrap items-center justify-between gap-1"><dt className={cn('text-xs',muted)}>{label}</dt><dd className={cn('text-sm font-semibold tabular-nums',tone)}>{value}</dd></div>)}
                      </dl>}
                      {groupReview&&<div className="mt-2"><div className="flex flex-wrap items-center justify-between gap-2"><span className={cn('text-xs font-medium',muted)}>Final approval</span><StatusBadge status={reviewStatus(groupReview)}/></div><ProjectNotice project={groupReview}/></div>}
                      {groupMessage&&<p className={cn('mt-3 whitespace-pre-wrap break-words text-xs leading-5',muted)}>{groupMessage}</p>}
                      <div className="faculty-group-actions mt-auto flex flex-wrap items-center justify-end gap-2 pt-4">
                        {canPublish&&<button type="button" disabled={publishGroup.isPending} onClick={()=>publishGroup.mutate(group.id)} className={cn(primaryButton,'min-h-9 px-3 text-xs')}>{publishing&&<Loader2 size={14} className="animate-spin"/>}{publishing?'Publishing…':'Publish'}</button>}
                        <Link to={'/faculty/groups/'+group.id} className={cn(secondaryButton,'min-h-9 px-3 text-xs')}>Open group <ArrowRight size={13}/></Link>
                      </div>
                    </article>
                  );
                })}
              </div>

              {groups.length > 4 && (
                <div className="mt-5 flex justify-center">
                  <button type="button" onClick={()=>setShowAllGroups(value=>!value)} className={secondaryButton} aria-expanded={showAllGroups}>
                    {showAllGroups ? 'Show fewer groups' : `Show all ${groups.length} groups`}
                    {showAllGroups?<ChevronUp size={14}/>:<ChevronDown size={14}/>}
                  </button>
                </div>
              )}
            </>
          )}
        </SectionCard>
      </section>

      <div className="grid min-w-0 faculty-module-grid">
        <div className="hidden min-w-0 lg:block"><FacultySprintTimer/></div>
        <RecentDecisions projects={[...approved,...rejected]}/>
      </div>
      <FacultyInsights items={[
        {label:'Total submissions',value:data?projects.length:'—',icon:FileText,action:()=>applyStatusFilter('all')},
        {label:'Awaiting review',value:data?submitted.length:'—',icon:Inbox,action:()=>applyStatusFilter('submitted')},
        {label:'Under review',value:data?underReview.length:'—',icon:Clock3,action:()=>applyStatusFilter('under_review')},
        {label:'Changes requested',value:data?changesRequested.length:'—',icon:AlertCircle,action:()=>applyStatusFilter('changes_requested')},
        {label:'Approved',value:data?approved.length:'—',icon:CheckCircle2,action:()=>applyStatusFilter('approved')},
        {label:'Rejected',value:data?rejected.length:'—',icon:AlertCircle,action:()=>applyStatusFilter('rejected')},
        {label:'Approval rate',value:data?`${approvalRate}%`:'—',icon:TrendingUp,detail:data?`${approved.length} of ${projects.length} submissions`:undefined},
        {label:'Submission groups',value:groupsRes?groups.length:'—',icon:Users},
        {label:'Published groups',value:groupsRes?groups.filter(group=>group.is_published===true).length:'—',icon:CheckCircle2},
        {label:'Draft groups',value:groupsRes?groups.filter(group=>group.is_published===false).length:'—',icon:FolderKanban},
      ]}/>
    </div>
  );
}
