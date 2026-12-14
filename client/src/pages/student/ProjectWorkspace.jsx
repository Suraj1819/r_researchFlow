import { useState, useMemo, useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import { api } from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';
import { cn, formatDate } from '../../lib/utils';

function Icon({ children, size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const ArrowLeft = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M21 10.5H9l5-5-2-2L3 12l9 8.5 2-2-5-5h12Z" />
  </Icon>
);

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" /></Icon>
);

const FolderKanban = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></Icon>
);

const LayoutDashboard = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 3h8v10H3zm10 0h8v6h-8zM3 15h8v6H3zm10-4h8v10h-8z" />
  </Icon>
);

const CheckSquare = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Zm12 5-6.5 6.5L7 10l-1.5 1.5 5 5L18.5 8.5Z" />
  </Icon>
);

const Users = (p) => (
  <Icon {...p}><path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" /></Icon>
);

const Code2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M7.4 5 1 12l6.4 7 2-2L5 12l4.4-5zm9.2 0-2 2 4.4 5-4.4 5 2 2 6.4-7zM12 4h2.5L12 20H9.5z" />
  </Icon>
);

const FileText = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M5 2h9l5 5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v4h4ZM6 11v2h10v-2Zm0 4v2h8v-2Z" /></Icon>
);

const Link2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M8.5 6h3v2.5h-3a3.5 3.5 0 0 0 0 7h3V18h-3a6 6 0 0 1 0-12Zm7 0a6 6 0 0 1 0 12h-3v-2.5h3a3.5 3.5 0 0 0 0-7h-3V6zM7 11h10v2H7z" />
  </Icon>
);

const Activity = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M1 11h5l3-7 4.5 12 2.5-5H23v2.5h-5.5L13 22 8.8 10l-1.4 3.5H1z" />
  </Icon>
);

const Plus = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z" />
  </Icon>
);

const Copy = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 2h12v3H6v12H3zm6 5h12v15H9z" />
  </Icon>
);

const Upload = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2l6 6-2 2-2.5-2.5V16h-3V7.5L8 10 6 8zM2 15h3v4h14v-4h3v7H2z" />
  </Icon>
);

const Download = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M10.5 2h3v9l2.5-2.5 2 2-6 6-6-6 2-2 2.5 2.5zM2 15h3v4h14v-4h3v7H2z" />
  </Icon>
);

const Trash2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z" />
  </Icon>
);

const Search = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></Icon>
);

const Flag = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 2h2v2h16l-3 5 3 5H5v8H3Z" />
  </Icon>
);

const AlertTriangle = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M10.3 3.5a2 2 0 0 1 3.4 0l8.2 14A2.3 2.3 0 0 1 20 21H4a2.3 2.3 0 0 1-1.9-3.5ZM11 8v6h2V8Zm1 8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z" />
  </Icon>
);

const CheckCircle2 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></Icon>
);

const Clock = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" /></Icon>
);

const TrendingUp = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M13 4h9v9h-3V9l-6.5 6.5-4-4L3 17l-2-2 7.5-7.5 4 4L17 7h-4z" />
  </Icon>
);

const Target = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
  </Icon>
);

const ExternalLink = (p) => (
  <Icon {...p}><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></Icon>
);

const AlertCircle = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" /></Icon>
);

const UserCircle = (p) => (
  <Icon {...p}><path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" /></Icon>
);

const BookOpen = (p) => (
  <Icon {...p}><path d="M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z" /></Icon>
);

const Github = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.07c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.56 0-1.23.44-2.24 1.16-3.03-.12-.28-.5-1.43.11-2.99 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.63 0c2.15-1.46 3.1-1.15 3.1-1.15.61 1.56.23 2.71.11 2.99.72.79 1.16 1.8 1.16 3.03 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.03.76 2.08v3.07c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z" />
  </Icon>
);

const PencilLine = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M16.8 2 22 7.2l-2.7 2.7-5.2-5.2zM12.8 6l5.2 5.2-9.8 9.9L2 22l.9-6.2z" />
  </Icon>
);

const Rocket = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M21.5 2c.2 5-1.1 8.4-5.9 12.4l-.5 4.2-4.5 3.4-.5-5.2-2.9-2.9-5.2-.5 3.4-4.5 4.2-.5C13.7 3.6 17 2.3 21.5 2Zm-5 4a2 2 0 1 0 0 4 2 2 0 1 0 0-4ZM7 16c0 3-2 5-5 5 0-3 2-5 5-5Z" />
  </Icon>
);

const Layers = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z" />
  </Icon>
);

const UserPlus = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM2 19c0-3.3 3-6 7-6 2 0 4 .7 5 2v5H2Zm15-9h2v3h3v2h-3v3h-2v-3h-3v-2h3Z" />
  </Icon>
);

const X = (p) => (
  <Icon {...p}><path d="M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z" /></Icon>
);

const FileIcon = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M5 2h9l6 6v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v5h5Z" />
  </Icon>
);

const ImageIcon = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3.5 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM4.5 18h15l-4.3-6-3.7 4.2-2.5-3Z" />
  </Icon>
);

const FileArchive = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M5 2h9l6 6v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v5h5ZM8 4v2h2V4Zm2 2v2h2V6ZM8 8v2h2V8Zm2 2v2h2v-2Zm-2 2-1 4a2 2 0 0 0 4 0l-1-4Z" />
  </Icon>
);

const FileVideo = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M5 2h9l6 6v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v5h5ZM8 11v8l7-4Z" />
  </Icon>
);

const FileSpreadsheet = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M5 2h9l6 6v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 2v5h5ZM6 11v8h11v-8Zm2 2h2.5v1.3H8Zm4.5 0H15v1.3h-2.5ZM8 15.7h2.5V17H8Zm4.5 0H15V17h-2.5Z" />
  </Icon>
);

const ListChecks = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 5l2 2 3-4 1.5 1.5L5 10 1.5 6.5Zm8 1h11v2H11ZM3 15l2 2 3-4 1.5 1.5L5 20l-3.5-3.5Zm8 1h11v2H11Z" />
  </Icon>
);

const GraduationCap = (p) => (
  <Icon {...p}><path d="M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z" /></Icon>
);

/* ───────────────────────── CONFIG ───────────────────────── */

/* Same container + spacing system as the "My Groups" page */
const workspaceStyles = `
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
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: anywhere;
  }

  .workspace-layout { grid-template-columns: minmax(0, 1fr); }
  .workspace-metrics,
  .workspace-insights { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .workspace-sidebar { display: none; }
  .workspace-content { container: workspace-content / inline-size; }
  .workspace-task-composer,
  .workspace-task-filters,
  .workspace-tech,
  .workspace-tech-form,
  .workspace-overview,
  .workspace-resource-grid,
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
    .workspace-layout { grid-template-columns: minmax(12rem, 15rem) minmax(0, 1fr); }
    .workspace-sidebar { display: block; }
    .workspace-mobile-nav { display: none; }
  }

  @container workspace-content (min-width: 34rem) {
    .workspace-board { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container workspace-content (min-width: 65rem) {
    .workspace-board { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
`;

/* Design tokens — same system as the student dashboard / My Groups */
const cardRadius = 'rounded-[18px] sm:rounded-[22px]';
const insetCardRadius = 'rounded-[16px] sm:rounded-[18px]';
const card = cn(
  cardRadius,
  'min-w-0 border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900',
);

const insetSurface = 'border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800';

/* Pill inputs, exactly like the "Find a group" search box */
const workspaceField = 'rounded-full min-h-11 w-full min-w-0 border border-zinc-300 bg-white px-3 py-2.5 text-base text-zinc-950 shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-4 focus:ring-zinc-500/15 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-zinc-500 aria-[invalid=true]:focus:ring-zinc-500/15 dark:border-white/15 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20 sm:px-3.5 sm:text-sm';
const focus =
  'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/30';
const muted = 'text-zinc-600 dark:text-zinc-400';
const soft = muted;
const heading = 'font-bold tracking-tight text-zinc-900 dark:text-white';
const iconBox = 'inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800';

const neutralBadge = 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200';

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  violet: 'text-indigo-600 dark:text-indigo-300',
  orange: 'text-orange-600 dark:text-orange-300',
  red: 'text-red-600 dark:text-red-300',
  neutral: 'text-zinc-500 dark:text-zinc-400',
};

/* Every button is a pill — same as My Groups */
const buttonBase =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-full border text-sm font-semibold transition motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50';
const primaryButton = cn(
  buttonBase, focus,
  'min-h-11 border-transparent bg-zinc-900 px-5 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-950',
);
const neutralButton =
  'border-zinc-300 bg-white text-zinc-700 shadow-sm dark:border-white/15 dark:bg-transparent dark:text-zinc-200 ';
const selectedButton =
  'border-zinc-900 bg-zinc-900 text-white shadow-sm dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950';
const secondaryButton = cn(buttonBase, focus, neutralButton, 'min-h-11 px-5');
const iconButton = cn(buttonBase, focus, neutralButton, 'h-9 w-9');

const chip =
  'inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white/70 px-2.5 py-1.5 text-xs font-medium text-zinc-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300';

function WorkspaceSearch({ label, placeholder, value, onChange, className }) {
  return (
    <label className={cn(
      'flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-full border border-zinc-300 bg-white px-4 text-zinc-950 focus-within:border-zinc-950 focus-within:ring-2 focus-within:ring-zinc-950/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:focus-within:border-white dark:focus-within:ring-white/20',
      className,
    )}>
      <Search size={16} className="pointer-events-none shrink-0" />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="min-h-10 min-w-0 flex-1 appearance-none bg-transparent p-0 text-base text-inherit outline-none placeholder:text-zinc-500 dark:placeholder:text-zinc-400 sm:text-sm"
      />
    </label>
  );
}

/* Shared workspace section */
function SectionCard({ title, description, action, children, className = '', bodyClassName = 'p-3.5 sm:p-5', icon: Icon, tone = 'violet' }) {
  return (
    <section className={cn(card, 'flex min-w-0 flex-col overflow-hidden', className)}>
      <div className={cn('flex flex-wrap items-start justify-between gap-3 border-b px-3.5 py-3 sm:px-5 sm:py-3.5', insetSurface)}>
        <div className="flex min-w-0 items-start gap-3">
          {Icon && (
            <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', ICON[tone])}>
              <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
            </span>
          )}
          <div className="min-w-0">
            <h2 className={cn('text-sm sm:text-base', heading)}>{title}</h2>
            {description && <p className={cn('mt-0.5 text-xs leading-5 sm:text-[13px]', muted)}>{description}</p>}
          </div>
        </div>
        {action ? <div className="max-w-full shrink-0">{action}</div> : null}
      </div>
      <div className={cn('flex-1', bodyClassName)}>{children}</div>
    </section>
  );
}

/* Primary navigation */
const PRIMARY_NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, kind: 'tab', tone: 'sky' },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare, kind: 'tab', tone: 'emerald' },
  { id: 'team', label: 'Team', icon: Users, kind: 'tab', tone: 'violet' },
];

/* Secondary navigation */
const VAULT_NAV = [
  { id: 'tech', label: 'Technologies', icon: Code2, kind: 'tab', tone: 'sky' },
  { id: 'files', label: 'Files', icon: FileText, kind: 'tab', tone: 'amber' },
  { id: 'links', label: 'Links', icon: Link2, kind: 'tab', tone: 'violet' },
  { id: 'activity', label: 'Activity', icon: Activity, kind: 'tab', tone: 'orange' },
];

const ALL_NAV_ITEMS = [...PRIMARY_NAV, ...VAULT_NAV];

const PRIORITY = {
  low: { label: 'Low', className: 'bg-zinc-100 text-zinc-600 dark:bg-white/10 dark:text-zinc-300' },
  medium: { label: 'Medium', className: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300' },
  high: { label: 'High', className: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300' },
  urgent: { label: 'Urgent', className: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300' },
};

const HEALTH = {
  on_track: { label: 'On Track', className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300', dot: 'bg-emerald-500' },
  at_risk: { label: 'At Risk', className: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300', dot: 'bg-amber-500' },
  delayed: { label: 'Delayed', className: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300', dot: 'bg-orange-500' },
  blocked: { label: 'Blocked', className: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300', dot: 'bg-red-500' },
  completed: { label: 'Completed', className: 'bg-zinc-100 text-zinc-700 dark:bg-white/10 dark:text-zinc-200', dot: 'bg-zinc-500' },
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
  if (days < 0) return { text: `${Math.abs(days)}d overdue`, tone: 'overdue' };
  if (days === 0) return { text: 'Due today', tone: 'today' };
  if (days === 1) return { text: 'Due tomorrow', tone: 'soon' };
  if (days <= 7) return { text: `In ${days}d`, tone: 'soon' };
  return { text: formatDate(dueDate), tone: 'normal' };
}

const DUE_TONE = {
  overdue: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  today: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  soon: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  normal: 'bg-zinc-100 text-zinc-600 dark:bg-white/10 dark:text-zinc-300',
};

function formatBytes(b = 0) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(1)} MB`;
}

function Avatar({ name, src, size = 28 }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-200 text-zinc-600 dark:bg-white/10 dark:text-zinc-300"
      style={{ width: size, height: size }}
      title={name}
    >
      {src ? <img src={src} alt={name} className="h-full w-full object-cover" /> : (
        <span className="text-xs font-semibold">{(name || '?')[0]?.toUpperCase()}</span>
      )}
    </span>
  );
}

function EmptyState({ icon: Icon, title, hint, tone = 'neutral' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <div className={cn(iconBox, 'h-12 w-12 rounded-[18px]', ICON[tone])}>
        <Icon size={22} aria-hidden="true" />
      </div>
      <p className={cn('text-sm', heading)}>{title}</p>
      {hint && <p className={cn('max-w-sm text-xs leading-5', muted)}>{hint}</p>}
    </div>
  );
}

const TASK_STATUS_STYLE = {
  todo: { fill: 'bg-amber-400', tone: 'amber', icon: ListChecks },
  in_progress: { fill: 'bg-sky-500', tone: 'sky', icon: Clock },
  blocked: { fill: 'bg-red-500', tone: 'red', icon: AlertCircle },
  completed: { fill: 'bg-emerald-500', tone: 'emerald', icon: CheckCircle2 },
};

function getTaskStatusSegments(tasks) {
  return KANBAN.map(({ id, label }) => ({
    id, label,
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
        className="flex h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10"
      >
        {segments.filter(({ count }) => count > 0).map(({ id, count, fill }) => (
          <span key={id} aria-hidden="true" className={fill} style={{ flex: count }} />
        ))}
      </div>
      {showLegend && (
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
          {segments.map(({ id, label, count, fill }) => (
            <li key={id} className={cn('flex items-center gap-2 text-xs', muted)}>
              <span aria-hidden="true" className={cn('h-2 w-2 shrink-0 rounded-full', fill)} />
              {label}
              <span className="ml-auto font-semibold tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const workspaceTimeZone = 'Asia/Kolkata';

function istCalendarDay(value) {
  if (!value) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: workspaceTimeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const [year, month, day] = ['year', 'month', 'day'].map((type) =>
    Number(parts.find((part) => part.type === type)?.value)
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
    Number(parts.find((part) => part.type === type)?.value ?? 0)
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
    return day !== null && day >= today && (!earliest || day < earliest.day)
      ? { task, day }
      : earliest;
  }, null);
  const deadlineLabel = daysUntilDeadline === null ? 'Not scheduled'
    : daysUntilDeadline === 0 ? 'Due today'
      : daysUntilDeadline < 0 ? `${Math.abs(daysUntilDeadline)} days overdue`
        : `${daysUntilDeadline} days left`;

  const miniCard = 'min-w-0 rounded-[20px] border p-3';

  return (
    <SectionCard title="Workspace clock" description="Schedule at a glance (IST)." icon={Clock} tone="violet">
      <div className="flex flex-wrap items-center gap-4 rounded-[18px] border border-zinc-100 bg-zinc-50 p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
        <svg viewBox="0 0 112 112" className="h-24 w-24 shrink-0 rounded-full bg-white dark:bg-white/[0.04]" aria-hidden="true">
          <circle cx="56" cy="56" r="53" fill="none" strokeWidth="1.5" className="stroke-zinc-200 dark:stroke-white/15" />
          {Array.from({ length: 12 }, (_, hour) => (
            <line key={hour} x1="56" x2="56" y1="12" y2={hour % 3 === 0 ? 21 : 17}
              transform={`rotate(${hour * 30} 56 56)`} strokeWidth="2" strokeLinecap="round"
              className={hour % 3 === 0 ? 'stroke-indigo-500 dark:stroke-indigo-400' : 'stroke-zinc-400'} />
          ))}
          <line x1="56" x2="56" y1="56" y2="34" transform={`rotate(${hours * 30 + minutes / 2} 56 56)`} strokeWidth="4" strokeLinecap="round" className="stroke-zinc-800 dark:stroke-white" />
          <line x1="56" x2="56" y1="56" y2="26" transform={`rotate(${minutes * 6 + seconds / 10} 56 56)`} strokeWidth="3" strokeLinecap="round" className="stroke-indigo-600 dark:stroke-indigo-300" />
          <line x1="56" x2="56" y1="63" y2="20" transform={`rotate(${seconds * 6} 56 56)`} strokeWidth="1.5" className="stroke-rose-500" />
          <circle cx="56" cy="56" r="4" className="fill-indigo-600 dark:fill-indigo-300" />
        </svg>
        <div>
          <p className="text-xl font-semibold tabular-nums text-zinc-950 dark:text-white">{timeLabel} <span className="text-xs font-medium">IST</span></p>
          <p className={cn('mt-1 text-sm', muted)}>{dateLabel}</p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
        <div className={cn(miniCard, insetSurface)}>
          <dt className={cn('flex items-center gap-1.5 text-xs', muted)}><CalendarDays size={14} aria-hidden="true" className={ICON.sky} /> Start date</dt>
          <dd className="mt-1 text-sm font-semibold text-zinc-900 dark:text-white">{startDate ? formatDate(startDate) : 'Not scheduled'}</dd>
        </div>
        <div className={cn(miniCard, insetSurface)}>
          <dt className={cn('flex items-center gap-1.5 text-xs', muted)}><Flag size={14} aria-hidden="true" className={ICON.amber} /> Deadline</dt>
          <dd className="mt-1 text-sm font-semibold text-zinc-900 dark:text-white">{endDate ? formatDate(endDate) : deadlineLabel}</dd>
          {endDate && <dd className={cn('mt-0.5 text-xs', daysUntilDeadline < 0 ? 'font-medium text-rose-600 dark:text-rose-300' : muted)}>{deadlineLabel}</dd>}
        </div>
        <div className={cn(miniCard, insetSurface, 'min-[420px]:col-span-2')}>
          <dt className={cn('flex items-center gap-1.5 text-xs', muted)}><Target size={14} aria-hidden="true" className={ICON.emerald} /> Next task due</dt>
          <dd className="mt-1 break-words text-sm font-semibold text-zinc-900 dark:text-white">
            {nextTask ? (nextTask.task.title || 'Untitled task') : tasksReady ? 'No upcoming task deadlines' : 'Task schedule unavailable'}
          </dd>
          {nextTask && <dd className={cn('mt-0.5 text-xs', muted)}>{formatDate(nextTask.task.due_date)}</dd>}
        </div>
      </dl>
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
                <button type="button"
                  aria-label={`${label}: ${detail}`}
                  onPointerEnter={() => setHovered(id)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setFocused(id)}
                  onBlur={() => setFocused(null)}
                  onClick={() => setFocused(id)}
                  className={cn(
                    'grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5 !rounded-[14px] px-2 py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-500 motion-reduce:transition-none',
                    active?.id === id && 'bg-zinc-50 dark:bg-white/[0.06]',
                  )}
                >
                  <span className="break-words text-sm font-medium text-zinc-700 dark:text-zinc-200">{label}</span>
                  <span className="text-sm font-semibold tabular-nums text-zinc-950 dark:text-white">{value}</span>
                  <span aria-hidden="true" className="col-span-2 h-2.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-white/10">
                    <span className={cn('block h-full rounded-full transition-[width,opacity] duration-200 motion-reduce:transition-none', fill, active && active.id !== id && 'opacity-45')}
                      style={{ width: `${value / scale * 100}%` }} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p aria-live="polite" className={cn('mt-3 min-h-10 rounded-[14px] bg-zinc-50 px-3 py-2 text-xs dark:bg-white/[0.04]', muted)}>
            {active ? `${active.label} · ${active.detail}` : 'Hover, tap or focus a bar for details.'}
          </p>
        </>
      ) : <p className={cn('text-sm', muted)}>{emptyText}</p>}
    </SectionCard>
  );
}

function deadlineChartRows(tasks, now = new Date()) {
  const today = istCalendarDay(now);
  const buckets = [
    { id: 'overdue', label: 'Overdue', value: 0, fill: 'bg-rose-500' },
    { id: 'today', label: 'Due today', value: 0, fill: 'bg-amber-500' },
    { id: 'week', label: 'Next 7 days', value: 0, fill: 'bg-sky-500' },
    { id: 'later', label: 'Later', value: 0, fill: 'bg-indigo-500' },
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

function ProgressBar({ value, label = 'Project progress', barClass = 'bg-indigo-600 dark:bg-indigo-400' }) {
  const v = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
      <div className={cn('h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none', barClass)} style={{ width: `${v}%` }} />
    </div>
  );
}

/* ───────────────────────── SIDEBAR ───────────────────────── */

function SidebarNavItem({ item, active, onClick, count, mobile }) {
  const Icon = item.icon;
  const tone = item.tone || 'neutral';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex shrink-0 items-center gap-2.5 text-left text-sm',
        mobile
          ? 'min-h-11 snap-start rounded-full px-4 font-semibold'
          : 'min-h-10 w-full rounded-[16px] px-2.5 py-2',
        'border transition-colors motion-reduce:transition-none',
        active
          ? 'border-zinc-300 bg-zinc-100 font-semibold text-zinc-950 ring-1 ring-inset ring-zinc-200 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700'
          : mobile
            ? neutralButton
            : 'border-transparent text-zinc-600 dark:text-zinc-400 ',
        focus,
      )}
    >
      {mobile ? (
        <Icon size={16} className={cn('shrink-0', active ? 'text-violet-700 dark:text-violet-200' : ICON[tone])} />
      ) : (
        <span className={cn(iconBox, 'h-7 w-7 rounded-[10px]', ICON[tone])}>
          <Icon size={14} />
        </span>
      )}
      <span className={cn('min-w-0 flex-1', mobile ? 'whitespace-nowrap' : 'truncate')}>{item.label}</span>
      {typeof count === 'number' && count > 0 && (
        <span className={cn(
          'shrink-0 rounded-full px-1.5 text-[11px] font-semibold tabular-nums ring-1 ring-inset',
          active ? 'bg-zinc-200 text-zinc-950 ring-zinc-300 dark:bg-zinc-700 dark:text-zinc-100 dark:ring-zinc-600' : cn('bg-white/80 ring-zinc-200 dark:bg-white/10 dark:ring-white/10', soft),
        )}>{count}</span>
      )}
    </button>
  );
}

function WorkspaceSidebar({ activeTab, onSelect, counts, mobile = false, projectCode, status, isLeader, memberCount }) {
  if (mobile) {
    return (
      <nav
        aria-label="Workspace navigation"
        className="flex snap-x gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {ALL_NAV_ITEMS.map((item) => (
          <SidebarNavItem
            key={item.id}
            item={item}
            active={activeTab === item.id}
            onClick={() => onSelect(item.id)}
            count={counts[item.id]}
            mobile
          />
        ))}
      </nav>
    );
  }
  return (
    <nav aria-label="Workspace navigation" className="flex flex-col gap-0.5">
      <p className="mb-2 flex items-center gap-2 rounded-xl bg-zinc-50 px-2.5 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
        <span className={cn(iconBox, 'h-5 w-5 rounded-md text-indigo-600 dark:text-indigo-300')}><LayoutDashboard size={11} /></span>
        Workspace
      </p>
      {PRIMARY_NAV.map((item) => (
        <SidebarNavItem
          key={item.id}
          item={item}
          active={activeTab === item.id}
          onClick={() => onSelect(item.id)}
          count={counts[item.id]}
        />
      ))}
      <div className="my-2 h-px bg-zinc-200 dark:bg-white/10" />
      <p className="flex items-center gap-2 px-2.5 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
        <span className={cn(iconBox, 'h-5 w-5 rounded-md', ICON.violet)}><Layers size={11} /></span>
        Project resources
      </p>
      {VAULT_NAV.map((item) => (
        <SidebarNavItem
          key={item.id}
          item={item}
          active={activeTab === item.id}
          onClick={() => onSelect(item.id)}
          count={counts[item.id]}
        />
      ))}

      <div className={cn('mt-3 rounded-[20px] border p-3', insetSurface)}>
        {projectCode && (
          <>
            <p className={cn('flex items-center gap-2 font-mono text-xs', soft)}>
              <Layers size={14} className={ICON.violet} /> {projectCode}
            </p>
            <p className={cn('mt-1.5 text-xs capitalize', soft)}>
              {status?.replaceAll('_', ' ')} · {memberCount} {memberCount === 1 ? 'member' : 'members'}
            </p>
          </>
        )}
        <p
          className={cn(
            'mt-3 inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium',
            neutralBadge,
          )}
        >
          <span className={cn('h-1.5 w-1.5 rounded-full', isLeader ? 'bg-emerald-500' : 'bg-zinc-400')} />
          {isLeader ? 'Leader' : 'Member'}
        </p>
      </div>
    </nav>
  );
}

/* ───────────────────────── PAGE ───────────────────────── */

function FileActionDialog({ action, onClose, onDelete }) {
  const dialogRef = useRef(null);
  const isOpen = Boolean(action);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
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
      onCancel={(event) => { event.preventDefault(); if (!pending) onClose(); }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-[28px] border border-zinc-200 bg-white p-0 text-zinc-950 shadow-xl backdrop:bg-zinc-950/40 backdrop:backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900 dark:text-white"
    >
      <div className={cn('flex items-start gap-3 border-b px-5 py-4 sm:px-6', insetSurface)}>
        <span className={cn(iconBox, 'h-11 w-11 shrink-0', ICON[deleting || failed ? 'red' : 'violet'])}>
          {pending ? <Loader2 size={20} className="motion-safe:animate-spin" aria-hidden="true" />
            : deleting ? <Trash2 size={20} aria-hidden="true" /> : <AlertCircle size={20} aria-hidden="true" />}
        </span>
        <div className="min-w-0">
          <h2 id="workspace-file-action-title" className={cn('text-lg', heading)}>{title}</h2>
          <p className={cn('mt-0.5 break-words text-sm', muted)}>{action.name}</p>
        </div>
      </div>
      <div className="p-5 sm:p-6">
        <p id="workspace-file-action-message" role={failed ? 'alert' : 'status'} className={cn('break-words text-sm leading-6', muted)}>
          {action.message || (pending ? 'Please wait while the workspace finishes this action.' : 'This permanently removes the file from the project.')}
        </p>
        {!pending && (
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" className={secondaryButton} onClick={onClose}>{failed ? 'Close' : 'Cancel'}</button>
            {deleting && (
              <button type="button" onClick={onDelete} className={cn(buttonBase, focus, 'min-h-11 border-transparent bg-red-600 px-5 text-white shadow-sm ')}>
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
  todo: 'border-zinc-200 dark:border-white/10',
  in_progress: 'border-sky-200/80 dark:border-sky-500/25',
  blocked: 'border-orange-200/80 dark:border-orange-500/25',
  completed: 'border-emerald-200/80 dark:border-emerald-500/25',
};
const COLUMN_HEADER = {
  todo: 'border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-white/[0.04]',
  in_progress: insetSurface,
  blocked: insetSurface,
  completed: insetSurface,
};

export default function ProjectWorkspace() {
  const { projectId } = useParams();
  const workspaceRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const tab = ALL_NAV_ITEMS.some(({ id }) => id === requestedTab) ? requestedTab : 'overview';
  const setTab = (nextTab) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (nextTab === 'overview') next.delete('tab');
      else next.set('tab', nextTab);
      return next;
    }, { replace: true });
  };
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Task state
  const [taskSearch, setTaskSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('medium');
  const [assignMenuTaskId, setAssignMenuTaskId] = useState(null);
  const [focusedColumn, setFocusedColumn] = useState('all'); // all | todo | in_progress | blocked | completed
  const [refreshing, setRefreshing] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    if (!copiedCode) return;
    const timeout = window.setTimeout(() => setCopiedCode(null), 2200);
    return () => window.clearTimeout(timeout);
  }, [copiedCode]);

  // Files / Links
  const [fileSearch, setFileSearch] = useState('');
  const [techSearch, setTechSearch] = useState('');
  const [techStatus, setTechStatus] = useState('');
  const [newTech, setNewTech] = useState({ name: '', usage_status: 'planned' });
  const [linkType, setLinkType] = useState('');
  const [activitySearch, setActivitySearch] = useState('');
  const [fileAction, setFileAction] = useState(null);
  const fileActionBusy = useRef(false);
  const uploading = fileAction?.kind === 'upload' && fileAction.status === 'pending';
  const [newLink, setNewLink] = useState({ label: '', url: '', link_type: 'github', description: '' });

  /* Queries */
  const { data: projectRes, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => api.getProject(projectId),
    enabled: !!projectId,
  });

  const { data: progressRes } = useQuery({
    queryKey: ['progress', projectId],
    queryFn: () => api.getProgress(projectId),
    enabled: !!projectId,
  });

  const { data: tasksRes, isError: tasksFailed, refetch: refetchTasks } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => api.listTasks(projectId),
    enabled: !!projectId && ['tasks', 'overview', 'team'].includes(tab),
  });

  const { data: filesRes, isError: filesFailed, refetch: refetchFiles } = useQuery({
    queryKey: ['files', projectId],
    queryFn: () => api.listFiles(projectId),
    enabled: !!projectId && tab === 'files',
  });

  const { data: linksRes, isError: linksFailed, refetch: refetchLinks } = useQuery({
    queryKey: ['links', projectId],
    queryFn: () => api.listLinks(projectId),
    enabled: !!projectId && tab === 'links',
  });

  const { data: activityRes, isError: activityFailed } = useQuery({
    queryKey: ['activity', projectId],
    queryFn: () => api.listActivity(projectId),
    enabled: !!projectId && tab === 'activity',
  });

  /* Mutations */
  const createTaskMutation = useMutation({
    mutationFn: (data) => api.createTask(projectId, data),
    onSuccess: (_d, vars) => {
      const assignee = members.find((m) => m.student_id === vars.assigned_to);
      toast.success(
        vars.assigned_to && assignee
          ? `Task created & assigned to ${assignee.student?.full_name || 'member'}`
          : 'Task created'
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
    onSuccess: (_d, vars) => {
      refetchTasks();
      queryClient.invalidateQueries({ queryKey: ['progress', projectId] });
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
      setAssignMenuTaskId(null);

      if (vars.data?.status) {
        const label = KANBAN.find(({ id }) => id === vars.data.status)?.label || vars.data.status;
        toast.success(vars.data.assigned_to ? `Moved to ${label} and assigned to you` : `Moved to ${label}`);
      } else if (vars.data?.assigned_to !== undefined) {
        const assignee = members.find((member) => member.student_id === vars.data.assigned_to);
        toast.success(vars.data.assigned_to ? `Assigned to ${assignee?.student?.full_name || 'member'}` : 'Task unassigned');
      }
    },
    onError: (e) => toast.error(e.message || 'Could not update task'),
  });

  /* NOTE: adjust `api.addTechnology` to the real method name / payload of your API client. */
  const addTechMutation = useMutation({
    mutationFn: (data) => api.addTechnology(projectId, data),
    onSuccess: (_d, vars) => {
      toast.success(`Added “${vars.name}”`);
      setNewTech({ name: '', usage_status: 'planned' });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
    },
    onError: (e) => toast.error(e?.message || 'Could not add technology'),
  });

  /* Handlers */
  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await Promise.all([
        queryClient.refetchQueries({ queryKey: ['project', projectId], type: 'active' }),
        queryClient.refetchQueries({ queryKey: ['progress', projectId], type: 'active' }),
        queryClient.refetchQueries({ queryKey: ['tasks', projectId], type: 'all' }),
        queryClient.refetchQueries({ queryKey: ['files', projectId], type: 'all' }),
        queryClient.refetchQueries({ queryKey: ['links', projectId], type: 'all' }),
        queryClient.refetchQueries({ queryKey: ['activity', projectId], type: 'all' }),
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || fileActionBusy.current) return;
    if (file.size > 20 * 1024 * 1024) {
      setFileAction({ kind: 'upload', status: 'error', name: file.name, message: 'Choose a file no larger than 20 MB.' });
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
      setFileAction(null);
      toast.success(`Uploaded “${file.name}”`);
      refetchFiles();
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    } catch (err) {
      setFileAction({ kind: 'upload', status: 'error', name: file.name, message: err?.message || 'Upload failed' });
    } finally {
      fileActionBusy.current = false;
      e.target.value = '';
    }
  };

  const handleDownload = async (id) => {
    try {
      const res = await api.getDownloadUrl(projectId, id);
      window.open(res.url, '_blank');
    } catch (e) {
      toast.error(e.message || 'Download failed');
    }
  };

  const handleDeleteFile = async () => {
    if (fileActionBusy.current || fileAction?.kind !== 'delete') return;
    const action = fileAction;
    fileActionBusy.current = true;
    setFileAction({ ...action, status: 'pending', message: undefined });
    try {
      await api.deleteFile(projectId, action.id);
      setFileAction(null);
      toast.success('File deleted');
      refetchFiles();
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
    } catch (error) {
      setFileAction({ ...action, status: 'error', message: error?.message || 'Delete failed' });
    } finally {
      fileActionBusy.current = false;
    }
  };

  const handleAddLink = async () => {
    if (!newLink.label || !newLink.url) return;
    try {
      await api.createLink(projectId, newLink);
      toast.success(`Link “${newLink.label}” added`);
      setNewLink({ label: '', url: '', link_type: 'github', description: '' });
      refetchLinks();
      queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
    } catch (e) {
      toast.error(e?.message || 'Could not add link');
    }
  };

  const handleAddTech = () => {
    const name = newTech.name.trim();
    if (!name || addTechMutation.isPending) return;
    const exists = (projectRes?.project?.technologies || []).some(
      (item) => (item.technology?.name || '').trim().toLowerCase() === name.toLowerCase()
    );
    if (exists) {
      toast.error(`“${name}” is already in the stack`);
      return;
    }
    addTechMutation.mutate({ name, usage_status: newTech.usage_status });
  };

  /* Derived */
  const p = projectRes?.project;
  const progress = progressRes?.progress;
  const codeCopied = Boolean(p?.project_code && copiedCode === p.project_code);
  const allTasks = tasksRes?.tasks || [];
  const members = useMemo(
    () => (p?.members || []).filter((m) => m.membership_status === 'active'),
    [p]
  );
  const isLeader = members.some((m) => m.student_id === user?.id && m.team_role === 'leader');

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
    (t) => t.due_date && new Date(t.due_date) < new Date(new Date().toDateString())
  );
  const unassignedTasks = openTasks.filter((t) => !t.assignee);

  const memberWorkload = useMemo(() => {
    return members.map((m) => {
      const assigned = allTasks.filter((t) => (t.assignee?.id ?? t.assigned_to) === m.student_id);
      const done = assigned.filter((t) => t.status === 'completed').length;
      return {
        member: m,
        total: assigned.length,
        done,
        inProgress: assigned.filter((t) => t.status === 'in_progress').length,
        blocked: assigned.filter((t) => t.status === 'blocked').length,
        completion: assigned.length ? Math.round((done / assigned.length) * 100) : 0,
      };
    });
  }, [members, allTasks]);

  const totalFileSize = useMemo(
    () => (filesRes?.files || []).reduce((s, f) => s + (f.size_bytes || 0), 0),
    [filesRes]
  );

  const technologies = p?.technologies || [];
  const technologyStatuses = [...new Set(technologies.map((item) => item.usage_status).filter(Boolean))];
  const visibleTechnologies = technologies.filter((item) =>
    (!techStatus || item.usage_status === techStatus)
    && (item.technology?.name || '').toLowerCase().includes(techSearch.trim().toLowerCase())
  );
  const files = filesRes?.files || [];
  const visibleFiles = files.filter((file) =>
    (file.original_name || '').toLowerCase().includes(fileSearch.trim().toLowerCase())
  );
  const links = linksRes?.links || [];
  const visibleLinks = links.filter((link) => !linkType || (link.link_type || 'other') === linkType);
  const activity = activityRes?.activity || [];
  const visibleActivity = activity.filter((event) =>
    [event.actor?.full_name, event.action?.replace(/[._]/g, ' '), event.metadata?.title]
      .filter(Boolean).join(' ').toLowerCase().includes(activitySearch.trim().toLowerCase())
  );

  /* Sidebar counts */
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
    [allTasks.length, members.length, p, filesRes, linksRes, activityRes]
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
      <div ref={workspaceRef} className="project-workspace w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
        <style>{workspaceStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb items={[{ label: 'Projects', to: '/app/projects', icon: FolderKanban }, { label: 'Loading…', icon: FileText }]} />
        </div>
        <div className={cn(card, 'h-52 animate-pulse bg-zinc-50 dark:bg-white/[0.02]')} />
        <div className="workspace-metrics hidden gap-3 xl:grid xl:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={cn(card, 'h-24 animate-pulse bg-zinc-50 dark:bg-white/[0.02]')} />
          ))}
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
        <div className={cn(card, 'mx-auto max-w-lg p-10 text-center sm:p-12')}>
          <div className={cn(iconBox, 'mx-auto h-12 w-12 rounded-[18px]', ICON.red)}>
            <AlertCircle size={22} aria-hidden="true" />
          </div>
          <p className={cn('mt-4 text-lg', heading)}>Project not found</p>
          <p className={cn('mt-1 text-sm', muted)}>You may no longer have access.</p>
          <Link to="/app/projects" className={cn(secondaryButton, 'mt-5')}>
            <ArrowLeft size={16} /> Back to projects
          </Link>
        </div>
      </div>
    );
  }

  /* ───────────────────────── RENDER ───────────────────────── */

  const metricItems = [
    { icon: Users, label: 'Members', value: members.length, hint: `${members.filter((m) => m.team_role === 'leader').length} leader`, tone: 'emerald' },
    { icon: CheckSquare, label: 'Tasks', value: allTasks.length || progress?.total_tasks || 0, hint: `${progress?.completed_tasks || 0} done`, tone: 'sky' },
    { icon: Target, label: 'Progress', value: `${progress?.task_progress ?? 0}%`, hint: `${progress?.completed_milestones || 0}/${progress?.total_milestones || 0} milestones`, tone: 'violet' },
    {
      icon: CalendarDays,
      label: 'Deadline',
      value: daysLeft === null ? '—' : daysLeft < 0 ? `${Math.abs(daysLeft)}d over` : `${daysLeft}d left`,
      hint: p.end_date ? formatDate(p.end_date) : 'No end date',
      tone: daysLeft !== null && daysLeft < 0 ? 'red' : 'amber',
      valueTone: daysLeft !== null && daysLeft < 0 ? 'text-red-600 dark:text-red-300' : daysLeft !== null && daysLeft <= 7 ? 'text-amber-600 dark:text-amber-300' : '',
    },
  ];

  return (
    <div ref={workspaceRef} className="project-workspace w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{workspaceStyles}</style>

      {/* Shared breadcrumb — same component, size and position as My Groups */}
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb
          items={[
            { label: 'Projects', to: '/app/projects', icon: FolderKanban },
            { label: p.title, icon: FileText },
          ]}
        />
      </div>

      {/* Project hero */}
      <section className={cn(card, 'overflow-hidden')}>
        <div className="flex flex-col gap-3 p-3.5 sm:gap-4 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <Link to="/app/projects" aria-label="Back to projects" className={cn(iconButton, 'mt-0.5 h-10 w-10')}>
              <ArrowLeft size={16} />
            </Link>
            <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-indigo-600 dark:bg-zinc-800 dark:text-indigo-300 sm:inline-flex">
              <Layers aria-hidden="true" size={24} strokeWidth={1.8} />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="break-words text-xl font-bold leading-snug tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                {p.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', health.className)}>
                  <span className={cn('h-1.5 w-1.5 rounded-full', health.dot)} />
                  {health.label}
                </span>
                {p.stage && (
                  <span className={chip}>
                    <Layers size={12} aria-hidden="true" className={ICON.violet} />
                    <span className="capitalize">{p.stage.replace('_', ' ')}</span>
                  </span>
                )}
                <span className={cn(chip, 'font-mono')}>{p.project_code}</span>
                <span className={cn(chip, 'capitalize')}>{p.status?.replaceAll('_', ' ')}</span>
                {p.start_date && (
                  <span className={chip}>
                    <CalendarDays size={12} aria-hidden="true" className={ICON.sky} />
                    {formatDate(p.start_date)}
                    {p.end_date ? ` → ${formatDate(p.end_date)}` : ''}
                  </span>
                )}
              </div>
              {p.short_description && (
                <p className={cn('mt-3 max-w-3xl text-sm leading-6', muted)}>
                  {p.short_description}
                </p>
              )}
            </div>
          </div>
          <div className="grid w-full shrink-0 auto-cols-fr grid-flow-col gap-2 lg:w-auto">
            {['draft', 'awaiting_members', 'changes_requested'].includes(p.status) && (
              <Link to={`/app/projects/${p.id}/setup`} className={cn(secondaryButton, 'w-full px-3 sm:px-5')}>
                <PencilLine size={15} /> Edit setup
              </Link>
            )}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              aria-busy={refreshing}
              className={cn(secondaryButton, 'w-full px-3 sm:px-5')}
            >
              <RefreshCw size={15} aria-hidden="true" className={refreshing ? 'motion-safe:animate-spin' : ''} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* Metric tiles */}
        <div className="workspace-metrics hidden gap-3 border-t border-zinc-200 px-6 py-5 dark:border-zinc-700 xl:grid">
          {metricItems.map((item) => (
            <div key={item.label} className={cn(insetCardRadius, 'flex min-w-0 flex-col border p-3 sm:p-4', insetSurface)}>
              <div className={cn('flex items-center gap-2 text-xs font-medium sm:text-sm', muted)}>
                <span className={cn(iconBox, 'h-8 w-8 rounded-[10px]', ICON[item.tone])}>
                  <item.icon aria-hidden="true" size={16} strokeWidth={1.8} />
                </span>
                {item.label}
              </div>
              <p className={cn('mt-2 text-xl font-semibold tracking-tight tabular-nums text-zinc-950 dark:text-white', item.valueTone)}>{item.value}</p>
              <p className={cn('mt-auto pt-0.5 text-xs', muted)}>{item.hint}</p>
            </div>
          ))}
        </div>

        {/* Detailed progress — hidden on mobile */}
        <div className="hidden border-t border-zinc-100 px-4 py-4 dark:border-white/[0.07] sm:block sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className={cn(iconBox, 'h-8 w-8', ICON.violet)}>
                <TrendingUp size={15} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-white">Overall progress</p>
                <p className={cn('text-xs', muted)}>
                  {progress?.completed_tasks || 0} of {progress?.total_tasks || allTasks.length || 0} tasks complete
                  {(progress?.total_milestones || 0) > 0 && (
                    <> · {progress?.completed_milestones || 0}/{progress?.total_milestones || 0} milestones</>
                  )}
                </p>
              </div>
            </div>
            <span className="text-lg font-semibold tabular-nums text-zinc-900 dark:text-white">
              {progress?.task_progress ?? 0}%
            </span>
          </div>
          <div className="mt-3">
            <TaskStatusBar tasks={allTasks} showLegend />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: 'Open', value: openTasks.length, tone: 'sky' },
              { label: 'Overdue', value: overdueTasks.length, tone: overdueTasks.length ? 'red' : 'neutral' },
              { label: 'Unassigned', value: unassignedTasks.length, tone: unassignedTasks.length ? 'amber' : 'neutral' },
              { label: 'Done', value: progress?.completed_tasks || 0, tone: 'emerald' },
            ].map((s) => (
              <div key={s.label} className={cn('flex items-center gap-2 rounded-[16px] border px-3 py-2', insetSurface)}>
                <span className={cn('h-1.5 w-1.5 rounded-full',
                  s.tone === 'sky' ? 'bg-sky-500' :
                  s.tone === 'red' ? 'bg-red-500' :
                  s.tone === 'amber' ? 'bg-amber-500' :
                  s.tone === 'emerald' ? 'bg-emerald-500' : 'bg-zinc-400'
                )} />
                <span className={cn('text-xs', muted)}>{s.label}</span>
                <span className="ml-auto text-sm font-semibold tabular-nums text-zinc-900 dark:text-white">
                  {s.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two-column layout: sticky sidebar + content */}
      <div className="workspace-layout grid gap-3 sm:gap-5">
        <aside className="workspace-sidebar min-w-0">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] space-y-5 overflow-y-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className={cn(card, 'p-3')}>
              <WorkspaceSidebar
                activeTab={tab}
                onSelect={setTab}
                counts={counts}
                projectCode={p.project_code}
                status={p.status}
                isLeader={isLeader}
                memberCount={members.length}
              />
            </div>
          </div>
        </aside>

        <div className="workspace-content min-w-0 space-y-3 sm:space-y-5">
          {/* Mobile tab bar — large, easy-to-tap pills */}
          <div className="workspace-mobile-nav">
            <div className={cn(card, 'p-2')}>
              <WorkspaceSidebar mobile activeTab={tab} onSelect={setTab} counts={counts} />
            </div>
          </div>

          {/* ═══════════════ OVERVIEW ═══════════════ */}
          {tab === 'overview' && (
            <div className="space-y-3 sm:space-y-5">
              <SectionCard title="Quick insights" description="What needs attention right now." icon={Activity} tone="amber" className="hidden xl:flex">
                <dl className="workspace-insights grid gap-2.5">
                  {[
                    { label: 'Open tasks', value: openTasks.length, icon: CheckSquare, tone: 'sky' },
                    { label: 'Overdue', value: overdueTasks.length, icon: Clock, tone: overdueTasks.length ? 'red' : 'neutral' },
                    { label: 'Unassigned', value: unassignedTasks.length, icon: UserPlus, tone: unassignedTasks.length ? 'amber' : 'neutral' },
                    { label: 'Team size', value: members.length, icon: Users, tone: 'violet' },
                  ].map(({ label, value, icon: Icon, tone }) => (
                    <div key={label} className={cn('flex items-center justify-between gap-3 rounded-[20px] border px-3 py-2.5', insetSurface)}>
                      <dt className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-200">
                        <span className={cn(iconBox, 'h-8 w-8 rounded-[10px]', ICON[tone])}>
                          <Icon aria-hidden="true" size={15} strokeWidth={1.8} />
                        </span>
                        {label}
                      </dt>
                      <dd className="text-base font-semibold tabular-nums text-zinc-950 dark:text-white">{value}</dd>
                    </div>
                  ))}
                </dl>
              </SectionCard>

              {/* Workspace clock + Upcoming deadlines — hidden on mobile */}
              <div className="workspace-overview hidden items-stretch gap-3 sm:grid sm:gap-5">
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
                    <label htmlFor="workspace-task-title" className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">Task title</label>
                    <input id="workspace-task-title"
                      className={workspaceField}
                      placeholder="What needs to be done?"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                    />
                  </div>
                  {isLeader && (
                    <>
                      <div className="min-w-0">
                        <label htmlFor="workspace-task-assignee" className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">Assign to</label>
                        <select id="workspace-task-assignee"
                          className={workspaceField}
                          value={newTaskAssignee}
                          onChange={(e) => setNewTaskAssignee(e.target.value)}
                        >
                          <option value="">Unassigned</option>
                          {members.map((m) => (
                            <option key={m.student_id} value={m.student_id}>
                              {m.student?.full_name || 'Member'}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="min-w-0">
                        <label htmlFor="workspace-task-priority" className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">Priority</label>
                        <select id="workspace-task-priority"
                          className={workspaceField}
                          value={newTaskPriority}
                          onChange={(e) => setNewTaskPriority(e.target.value)}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="urgent">Urgent</option>
                        </select>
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
                    {isLeader && newTaskAssignee ? 'Create & assign' : 'Create task'}
                  </button>
                </div>
              </SectionCard>

              <SectionCard
                title="Filter tasks"
                description={`${filteredTasks.length} of ${allTasks.length} tasks`}
                icon={Search}
                tone="sky"
                action={
                  (taskSearch || priorityFilter !== 'all' || assigneeFilter !== 'all' || statusFilter !== 'all' || focusedColumn !== 'all') ? (
                    <button type="button" className={cn(secondaryButton, 'min-h-9 px-3.5 text-xs')} onClick={() => {
                      setTaskSearch('');
                      setPriorityFilter('all');
                      setAssigneeFilter('all');
                      setStatusFilter('all');
                      setFocusedColumn('all');
                    }}><X size={14} aria-hidden="true" /> Clear filters</button>
                  ) : null
                }
              >
                <div aria-label="Task filters" role="group">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    {user?.id && (
                      <button type="button" aria-pressed={assigneeFilter === user.id}
                        onClick={() => setAssigneeFilter(assigneeFilter === user.id ? 'all' : user.id)}
                        className={cn(buttonBase, focus, 'min-h-11 px-4', assigneeFilter === user.id ? selectedButton : neutralButton)}>
                        <UserCircle size={16} aria-hidden="true" /> My tasks
                      </button>
                    )}
                    <button type="button" aria-pressed={assigneeFilter === 'unassigned'}
                      onClick={() => setAssigneeFilter(assigneeFilter === 'unassigned' ? 'all' : 'unassigned')}
                      className={cn(buttonBase, focus, 'min-h-11 px-4', assigneeFilter === 'unassigned' ? selectedButton : neutralButton)}>
                      <UserPlus size={16} aria-hidden="true" /> Unassigned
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
                    <select className={workspaceField} aria-label="Filter by priority" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
                      <option value="all">All priorities</option>
                      <option value="urgent">Urgent</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                    <select className={workspaceField} aria-label="Filter by assignee" value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)}>
                      <option value="all">Anyone</option>
                      <option value="unassigned">Unassigned</option>
                      {user?.id && !members.some((member) => member.student_id === user.id) && <option value={user.id}>Me</option>}
                      {members.map((m) => (
                        <option key={m.student_id} value={m.student_id}>
                          {m.student?.full_name || 'Member'}
                        </option>
                      ))}
                    </select>
                    <select className={workspaceField} aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                      <option value="all">All statuses</option>
                      {KANBAN.map((c) => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <p className="sr-only" aria-live="polite">{filteredTasks.length} of {allTasks.length} tasks</p>
                </div>
              </SectionCard>

              {/* Status navigation */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFocusedColumn('all')}
                  aria-pressed={focusedColumn === 'all'}
                  className={cn(buttonBase, focus, 'min-h-10 px-4 text-xs sm:text-sm', focusedColumn === 'all' ? selectedButton : neutralButton)}
                >
                  All
                  <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums', focusedColumn === 'all' ? 'bg-white/20' : 'bg-zinc-100 dark:bg-white/10')}>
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
                      className={cn(buttonBase, focus, 'min-h-10 px-4 text-xs sm:text-sm', focusedColumn === col.id ? selectedButton : neutralButton)}
                    >
                      <span className={cn('h-2 w-2 rounded-full', col.accent)} />
                      {col.label}
                      <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums', focusedColumn === col.id ? 'bg-white/20' : 'bg-zinc-100 dark:bg-white/10')}>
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
                      className={cn(cardRadius, 'flex min-h-[240px] min-w-0 flex-col border bg-white shadow-sm dark:bg-white/[0.03] sm:min-h-[300px]', COLUMN_BORDER[col.id])}
                    >
                      <div className={cn('flex items-center justify-between border-b px-3.5 py-3', cardRadius, '!rounded-b-none', COLUMN_HEADER[col.id])}>
                        <div className="flex items-center gap-2.5">
                          <span className={cn(iconBox, 'h-8 w-8 shadow-sm', ICON[col.tone])}>
                            <ColIcon size={15} aria-hidden="true" />
                          </span>
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-800 dark:text-zinc-100">{col.label}</h3>
                            <p className={cn('text-[10px] font-medium', muted)}>
                              {colTasks.length} {colTasks.length === 1 ? 'task' : 'tasks'}
                            </p>
                          </div>
                        </div>
                        <span className={cn('inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-bold tabular-nums shadow-sm', neutralBadge)}>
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
                          const canMove = col.id !== 'completed' || isLeader;
                          return (
                            <div
                              key={t.id}
                              className={cn(
                                insetCardRadius,
                                'group relative border bg-white p-3.5 shadow-sm dark:bg-white/[0.04]',
                                menuOpen
                                  ? 'z-10 border-indigo-300 shadow-lg ring-2 ring-indigo-500/20 dark:border-indigo-400/40'
                                  : 'border-zinc-200 dark:border-white/10',
                              )}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-medium leading-snug text-zinc-900 dark:text-white">{t.title}</p>
                                <span className={cn('shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase', pr.className)}>
                                  {pr.label}
                                </span>
                              </div>
                              {t.description && (
                                <p className={cn('mt-1.5 line-clamp-2 text-xs', muted)}>{t.description}</p>
                              )}
                              {due && (
                                <span className={cn('mt-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium', DUE_TONE[due.tone])}>
                                  <Clock size={11} /> {due.text}
                                </span>
                              )}
                              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-zinc-100 pt-2.5 dark:border-white/[0.07]">
                                <div className="flex min-w-0 items-center gap-1.5">
                                  {t.assignee ? (
                                    <>
                                      <Avatar name={t.assignee.full_name} src={t.assignee.avatar_url} size={20} />
                                      <span className={cn('truncate text-xs', muted)}>{t.assignee.full_name?.split(' ')[0]}</span>
                                    </>
                                  ) : (
                                    <span className="text-xs text-zinc-400">Unassigned</span>
                                  )}
                                </div>
                                {isLeader && (
                                  <button
                                    type="button"
                                    onClick={() => setAssignMenuTaskId((id) => (id === t.id ? null : t.id))}
                                    disabled={updateTaskMutation.isPending}
                                    aria-expanded={menuOpen}
                                    aria-busy={Boolean(assigning)}
                                    className={cn(buttonBase, focus, menuOpen ? selectedButton : neutralButton, 'min-h-9 px-3.5 text-xs')}
                                  >
                                    {assigning ? <Loader2 size={14} className="motion-safe:animate-spin" /> : <UserPlus size={14} />}
                                    {assigning ? 'Assigning…' : t.assignee ? 'Reassign' : 'Assign'}
                                  </button>
                                )}
                              </div>

                              {/* Assign panel — opens inside the card so it is never clipped or hidden behind other cards */}
                              {isLeader && menuOpen && (
                                <div className="mt-3 rounded-[20px] border border-zinc-200 bg-zinc-50/80 p-1.5 dark:border-white/10 dark:bg-white/[0.03]">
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
                                    className={cn(buttonBase, focus, 'min-h-10 w-full justify-start border-transparent px-2.5 text-left text-xs ')}
                                  >
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-200 text-[10px] dark:bg-white/10">—</span>
                                    Unassigned
                                    {assigning && pendingUpdate.assigned_to === null && (
                                      <Loader2 size={14} className="ml-auto motion-safe:animate-spin" aria-hidden="true" />
                                    )}
                                  </button>
                                  {members.map((m) => (
                                    <button
                                      key={m.student_id}
                                      type="button"
                                      onClick={() => updateTaskMutation.mutate({ taskId: t.id, data: { assigned_to: m.student_id } })}
                                      disabled={updateTaskMutation.isPending}
                                      className={cn(buttonBase, focus, 'min-h-10 w-full justify-start border-transparent px-2.5 text-left text-xs ')}
                                    >
                                      <Avatar name={m.student?.full_name} src={m.student?.avatar_url} size={20} />
                                      <span className="truncate">{m.student?.full_name || 'Member'}</span>
                                      {assigning && pendingUpdate.assigned_to === m.student_id ? (
                                        <Loader2 size={14} className="ml-auto motion-safe:animate-spin" aria-hidden="true" />
                                      ) : t.assignee?.id === m.student_id && (
                                        <CheckCircle2 size={12} className="ml-auto text-emerald-500" />
                                      )}
                                    </button>
                                  ))}
                                </div>
                              )}

                              {canMove && (
                                <div className="mt-3 flex flex-wrap gap-1.5">
                                  {KANBAN.filter((status) => status.id !== col.id).map((status) => {
                                    const { icon: StatusIcon } = TASK_STATUS_STYLE[status.id];
                                    const moving = pendingUpdate?.status === status.id;
                                    return (
                                      <button
                                        key={status.id}
                                        type="button"
                                        aria-label={`Move to ${status.label}`}
                                        aria-busy={moving}
                                        disabled={updateTaskMutation.isPending}
                                        onClick={() => updateTaskMutation.mutate({ taskId: t.id, data: taskMovePayload(t, status.id, user?.id) })}
                                        className={cn(buttonBase, focus, neutralBadge, 'min-h-9 border-transparent px-3 text-xs ')}
                                      >
                                        {moving ? <Loader2 size={13} className="motion-safe:animate-spin" /> : <StatusIcon size={13} />}
                                        {status.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                        {colTasks.length === 0 && (
                          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-[18px] border border-dashed border-zinc-200 bg-zinc-50/50 px-3 py-8 dark:border-white/10 dark:bg-white/[0.02]">
                            <span className={cn(iconBox, 'h-9 w-9 rounded-[16px]', ICON[col.tone])}>
                              <ColIcon size={16} aria-hidden="true" />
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
          {tab === 'team' && (
            <div className="space-y-3 sm:space-y-5">
              {p.project_code && (
                <section className={cn(card, insetSurface, 'flex flex-wrap items-center justify-between gap-4 p-3.5 sm:p-5')}>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={cn(iconBox, 'h-11 w-11', ICON.violet)}>
                      <Link2 size={20} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className={cn('text-xs font-medium uppercase tracking-wide', muted)}>Project join code</p>
                      <p className="mt-0.5 break-all font-mono text-xl font-bold text-zinc-900 dark:text-white">{p.project_code}</p>
                      <p className={cn('mt-0.5 text-xs', muted)}>Share with teammates so they can join.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(p.project_code);
                        setCopiedCode(p.project_code);
                      } catch {
                        toast.error('Could not copy code. Select and copy it manually.');
                      }
                    }}
                    className={cn(secondaryButton, 'w-full min-w-[8rem] sm:w-auto', codeCopied && neutralBadge)}
                  >
                    {codeCopied ? <CheckCircle2 size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                    <span aria-live="polite">{codeCopied ? 'Copied' : 'Copy code'}</span>
                  </button>
                </section>
              )}

              {/* Team workload — hidden on mobile */}
              <div className="hidden sm:block">
                <WorkspaceBarChart
                  title="Team workload"
                  description="Tasks assigned to each member."
                  icon={Users}
                  tone="violet"
                  rows={tasksRes && memberWorkload.some(({ total }) => total > 0) ? memberWorkload.map(({ member, total, done, inProgress, blocked }) => ({
                    id: member.student_id,
                    label: member.student?.full_name || 'Member',
                    value: total,
                    fill: 'bg-indigo-500',
                    detail: `${total} assigned · ${done} completed · ${inProgress} in progress · ${blocked} blocked`,
                  })) : []}
                  emptyText={tasksFailed ? 'Could not load team workload.' : tasksRes ? 'No tasks assigned to team members yet.' : 'Loading team workload…'}
                />
              </div>
              <div className="workspace-resource-grid grid gap-3 sm:gap-4">
                {memberWorkload.map(({ member: m, total, done, inProgress, blocked, completion }) => {
                  const student = m.student;
                  const name = student?.full_name || 'Member';
                  const details = [
                    { label: 'Registration no.', value: student?.registration_number, icon: FileText, tone: 'sky' },
                    { label: 'Roll no.', value: student?.roll_number, icon: ListChecks, tone: 'neutral' },
                    { label: 'Branch', value: student?.branch, icon: GraduationCap, tone: 'violet' },
                    { label: 'Semester', value: student?.semester, icon: Layers, tone: 'amber' },
                    { label: 'Academic year', value: student?.academic_year, icon: BookOpen, tone: 'emerald' },
                    { label: 'Session', value: student?.session_year, icon: CalendarDays, tone: 'sky' },
                  ].filter(({ value }) => value != null && value !== '');

                  return (
                    <article key={m.id || m.student_id} className={cn(card, 'flex h-full flex-col overflow-hidden')}>
                      <div className={cn('flex min-w-0 items-center gap-3 border-b px-4 py-3.5 sm:px-5', insetSurface)}>
                        <Avatar name={name} src={student?.avatar_url} size={48} />
                        <div className="min-w-0">
                          <h3 className="break-words text-base font-semibold text-zinc-950 dark:text-white">{name}</h3>
                          <span className={cn('mt-1 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize', neutralBadge)}>
                            {m.team_role || 'member'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col gap-4 p-3.5 sm:p-5">
                        {details.length > 0 && (
                          <dl className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                            {details.map(({ label, value, icon: Icon, tone }) => (
                              <div key={label} className="min-w-0 rounded-[16px] border border-zinc-100 bg-zinc-50/70 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                                <dt className={cn('flex items-center gap-1.5 text-xs', muted)}>
                                  <span className={cn(iconBox, 'h-5 w-5 rounded-md', ICON[tone])}><Icon size={12} aria-hidden="true" /></span> {label}
                                </dt>
                                <dd className="mt-1 break-words text-sm font-medium text-zinc-950 dark:text-white">{value}</dd>
                              </div>
                            ))}
                          </dl>
                        )}

                        {/* Member task progress — hidden on mobile */}
                        <div className="mt-auto hidden space-y-3 border-t border-zinc-100 pt-4 dark:border-white/[0.07] sm:block">
                          {tasksRes ? (
                            <>
                              <dl className="grid grid-cols-2 gap-2">
                                {[
                                  ['Assigned', total], ['In progress', inProgress],
                                  ['Blocked', blocked], ['Completed', done],
                                ].map(([label, count]) => (
                                  <div key={label} className={cn('rounded-[16px] px-2.5 py-2', neutralBadge)}>
                                    <dt className="text-xs font-medium">{label}</dt>
                                    <dd className="mt-0.5 text-base font-semibold tabular-nums">{count}</dd>
                                  </div>
                                ))}
                              </dl>
                              {total > 0 ? (
                                <div>
                                  <div className={cn('mb-1.5 flex justify-between gap-2 text-xs tabular-nums', muted)}>
                                    <span>Completion</span><span className="font-semibold">{completion}%</span>
                                  </div>
                                  <ProgressBar value={completion} label={`${name} task completion`} barClass="bg-emerald-500 dark:bg-emerald-400" />
                                </div>
                              ) : <p className={cn('text-xs', muted)}>No assigned tasks yet.</p>}
                            </>
                          ) : <p className={cn('text-xs', muted)}>{tasksFailed ? 'Could not load task progress.' : 'Loading task progress…'}</p>}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
              {!members.length && (
                <section className={cn(card, 'px-4')}>
                  <EmptyState icon={Users} tone="violet" title="No active members" hint="Accepted team members will appear here." />
                </section>
              )}
            </div>
          )}

          {/* ═══════════════ TECH ═══════════════ */}
          {tab === 'tech' && (
            <div className="space-y-3 sm:space-y-4">
              <SectionCard
                title="Add a technology"
                description="Languages, frameworks, tools and services used in this project."
                icon={Plus}
                tone="emerald"
              >
                <div className="workspace-tech-form grid items-end gap-3">
                  <div className="min-w-0">
                    <label htmlFor="workspace-tech-name" className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">Technology name</label>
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
                    <label htmlFor="workspace-tech-status" className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">Usage status</label>
                    <select
                      id="workspace-tech-status"
                      className={workspaceField}
                      value={newTech.usage_status}
                      onChange={(event) => setNewTech({ ...newTech, usage_status: event.target.value })}
                    >
                      {TECH_STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddTech}
                    disabled={!newTech.name.trim() || addTechMutation.isPending}
                    className={cn(primaryButton, 'w-full whitespace-nowrap sm:w-auto')}
                  >
                    {addTechMutation.isPending ? <Loader2 size={16} className="motion-safe:animate-spin" /> : <Plus size={16} />}
                    Add technology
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
                    <WorkspaceSearch
                      label="Search technologies"
                      placeholder="Search technologies…"
                      value={techSearch}
                      onChange={(event) => setTechSearch(event.target.value)}
                    />
                    <select aria-label="Technology usage status" className={workspaceField} value={techStatus} onChange={(event) => setTechStatus(event.target.value)}>
                      <option value="">All usage statuses</option>
                      {technologyStatuses.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                    </select>
                  </div>
                ) : (
                  <p className={cn('text-sm', muted)}>Nothing here yet — add your first technology above.</p>
                )}
              </SectionCard>
              {visibleTechnologies.length ? (
                <ul className="workspace-tech grid gap-3">
                  {visibleTechnologies.map((item) => {
                    const status = item.usage_status;
                    const tone = status === 'planned' ? 'amber' : status === 'in_use' || status === 'used' ? 'emerald' : 'neutral';
                    return (
                      <li key={item.id} className={cn(card, insetSurface, 'flex min-w-0 items-start gap-3 p-3.5 sm:p-5')}>
                        <span className={cn(iconBox, 'h-10 w-10', ICON[tone === 'neutral' ? 'violet' : tone])}><Code2 size={18} aria-hidden="true" /></span>
                        <div className="min-w-0">
                          <h3 className="break-words text-sm font-semibold text-zinc-900 dark:text-white">{item.technology?.name || 'Unknown technology'}</h3>
                          {item.technology?.category && typeof item.technology.category === 'string' && (
                            <p className={cn('mt-0.5 break-words text-xs', muted)}>{item.technology.category}</p>
                          )}
                          {status && <span className={cn('mt-2 inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize', neutralBadge)}>{status.replaceAll('_', ' ')}</span>}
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
            <div className="space-y-3 sm:space-y-4">
              <SectionCard
                title="Project files"
                description={`${formatBytes(totalFileSize)} · ${visibleFiles.length} of ${files.length} files`}
                icon={FileText}
                tone="amber"
                action={
                  <label className={cn(primaryButton, 'relative cursor-pointer focus-within:ring-4 focus-within:ring-indigo-500/30', uploading ? 'cursor-not-allowed opacity-50' : '')}>
                    <Upload size={15} />
                    {uploading ? 'Uploading…' : 'Upload file'}
                    <input type="file" className="sr-only" onChange={handleFileUpload} disabled={uploading} />
                  </label>
                }
              >
                <WorkspaceSearch
                  label="Search project files"
                  placeholder="Search files…"
                  value={fileSearch}
                  onChange={(event) => setFileSearch(event.target.value)}
                />
              </SectionCard>

              <section className={cn(card, 'overflow-hidden')}>
                {visibleFiles.length > 0 ? (
                  <ul className="divide-y divide-zinc-100 dark:divide-white/[0.07]">
                    {visibleFiles.map((f) => {
                      const { Icon, tone } = getFileIcon(f.mime_type);
                      return (
                        <li
                          key={f.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-3.5 transition-colors sm:px-5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className={cn(iconBox, 'h-10 w-10', ICON[tone])}>
                              <Icon size={18} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">{f.original_name}</p>
                              <p className={cn('text-xs', muted)}>
                                {f.uploader?.full_name || 'Unknown'} · {formatDate(f.created_at)}
                                {f.size_bytes && ` · ${formatBytes(f.size_bytes)}`}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-1.5">
                            <button type="button" onClick={() => handleDownload(f.id)} aria-label="Download file" className={iconButton}>
                              <Download size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setFileAction({ kind: 'delete', status: 'confirm', id: f.id, name: f.original_name || 'Project file' })}
                              aria-label="Delete file"
                              className={cn(iconButton, 'border-rose-200 text-rose-700 dark:border-rose-400/30 dark:text-rose-300 ')}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <EmptyState icon={FileText} tone="amber"
                    title={filesFailed ? 'Could not load files' : !filesRes ? 'Loading files…' : files.length ? 'No matching files' : 'No files yet'}
                    hint={filesFailed ? 'Use Refresh to try again.' : files.length ? 'Try a different file name.' : filesRes ? 'Upload PDFs, images, docs or zips (max 20 MB).' : undefined} />
                )}
              </section>
            </div>
          )}

          {/* ═══════════════ LINKS ═══════════════ */}
          {tab === 'links' && (
            <div className="space-y-3 sm:space-y-4">
              <SectionCard title="Add a project link" description="Repos, demos, docs and design files." icon={Link2} tone="violet">
                <div className="workspace-link-form grid gap-3">
                  <input className={workspaceField} aria-label="Link label" placeholder="Label" value={newLink.label} onChange={(e) => setNewLink({ ...newLink, label: e.target.value })} />
                  <input className={workspaceField} aria-label="Link URL" placeholder="https://…" value={newLink.url} onChange={(e) => setNewLink({ ...newLink, url: e.target.value })} />
                  <select className={workspaceField} aria-label="Link type" value={newLink.link_type} onChange={(e) => setNewLink({ ...newLink, link_type: e.target.value })}>
                    {Object.entries(LINK_TYPES).map(([value, { label }]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <input className={workspaceField} aria-label="Link description" placeholder="Description (optional)" value={newLink.description} onChange={(e) => setNewLink({ ...newLink, description: e.target.value })} />
                  <button type="button" onClick={handleAddLink} disabled={!newLink.label || !newLink.url} className={cn(primaryButton, 'workspace-link-action w-full')}>
                    <Plus size={15} /> Add link
                  </button>
                </div>
              </SectionCard>

              {links.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className={cn('text-sm tabular-nums', muted)}>{visibleLinks.length} of {links.length} links</p>
                  <select aria-label="Filter project links by type" value={linkType} onChange={(event) => setLinkType(event.target.value)} className={cn(workspaceField, 'sm:w-48')}>
                    <option value="">All link types</option>
                    {Object.entries(LINK_TYPES).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
                  </select>
                </div>
              )}
              {visibleLinks.length === 0 ? (
                <section className={cn(card, 'px-4')}>
                  <EmptyState icon={Link2} tone="violet"
                    title={linksFailed ? 'Could not load links' : !linksRes ? 'Loading links…' : links.length ? 'No links of this type' : 'No links yet'}
                    hint={linksFailed ? 'Use Refresh to try again.' : links.length ? 'Choose another link type.' : linksRes ? 'Add GitHub repos, demos, docs or design files.' : undefined} />
                </section>
              ) : (
                <div className="workspace-resource-grid grid gap-3 sm:gap-4">
                  {visibleLinks.map((l) => {
                    const cfg = LINK_TYPES[l.link_type] || LINK_TYPES.other;
                    const Icon = cfg.icon;
                    return (
                      <a
                        key={l.id}
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(card, insetSurface, focus, 'group flex items-start gap-3 p-3.5 sm:p-4')}
                      >
                        <span className={cn(iconBox, 'h-10 w-10', ICON[cfg.tone])}>
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className={cn('mb-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium', neutralBadge)}>{cfg.label}</span>
                          <p className="break-words font-semibold text-zinc-900 dark:text-white">{l.label}</p>
                          {l.description && <p className={cn('mt-0.5 text-xs', muted)}>{l.description}</p>}
                          <p className="mt-1 truncate text-xs text-sky-600 dark:text-sky-400">{l.url}</p>
                        </div>
                        <ExternalLink size={14} aria-hidden="true" className="shrink-0 text-zinc-400 motion-safe:transition-transform " />
                      </a>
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
                  className="sm:w-56"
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
                <ul>
                  {visibleActivity.map((a, index) => (
                    <li key={a.id} className="relative flex min-w-0 gap-3 pb-5 last:pb-0">
                      {index < visibleActivity.length - 1 && (
                        <span className="absolute left-[17px] top-9 h-[calc(100%-1.5rem)] w-px bg-zinc-200 dark:bg-white/10" aria-hidden="true" />
                      )}
                      <span className={cn(iconBox, 'relative h-9 w-9', ICON.sky)}>
                        <Activity size={16} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-zinc-700 dark:text-zinc-200">
                          <span className="font-semibold text-zinc-900 dark:text-white">{a.actor?.full_name || 'Someone'}</span>{' '}
                          <span className={muted}>{a.action?.replace(/\./g, ' ').replace(/_/g, ' ')}</span>
                          {a.metadata?.title && <span className="font-medium"> — {a.metadata.title}</span>}
                        </p>
                        <p className={cn('mt-0.5 text-xs', muted)}>{formatDate(a.created_at)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>
          )}
        </div>
      </div>
      <FileActionDialog action={fileAction} onClose={() => setFileAction(null)} onDelete={handleDeleteFile} />
    </div>
  );
}