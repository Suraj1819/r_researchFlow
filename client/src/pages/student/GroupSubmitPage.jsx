import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import { api } from '../../lib/api';
import { cn, formatDate } from '../../lib/utils';

/* -------------------------------------------------------
   Styles (Matches StudentGroupsPage matte-black system)
------------------------------------------------------- */

const layoutStyles = `
  html {
    scroll-behavior: smooth;
  }

  :where(main, [role="main"]):has(.group-submission),
  :where(main, [role="main"]) :where(div, section, article):has(.group-submission),
  :where(div, section, article):has(> .group-submission) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.group-submission),
  :where(div, section, article):has(> .group-submission) {
    padding-block-start: 0 !important;
  }

  .group-submission {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    container: group-submission / inline-size;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-x: clip;
    overflow-wrap: anywhere;
  }

  .group-submission .submission-card { border-radius: 18px; }
  @media (min-width: 640px) {
    .group-submission .submission-card { border-radius: 22px; }
  }
  .group-submission .submission-panel { border-radius: 14px; }
  @media (min-width: 640px) {
    .group-submission .submission-panel { border-radius: 16px; }
  }
  .group-submission .submission-icon { border-radius: 9999px; }

  .group-submission :is(button:not([data-dialog-backdrop]):not([data-square-btn]), .submission-control) {
    border-radius: 9999px;
  }

  .group-submission :is(button, a, label.submission-control):focus-visible,
  .group-submission label.submission-control:focus-within {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .group-submission .submission-field-with-icon {
    padding-inline-start: 2.75rem;
  }

  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

  /* Stats: desktop only, 4 cols (mobile hides stats just like StudentGroupsPage) */
  .submission-stats {
    display: none;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1rem;
  }
  @media (min-width: 1024px) {
    .submission-stats { display: grid; }
  }

  /* Quick-jump cards: sm+ 2 cols, lg+ 4 cols */
  .submission-progress-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
  @media (min-width: 1024px) {
    .submission-progress-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }

  /* Member fields: 1 col mobile, 2 cols tablet, 4 cols desktop */
  .submission-member-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.875rem;
  }
  @media (min-width: 640px) {
    .submission-member-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
    }
  }
  @media (min-width: 1120px) {
    .submission-member-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
`;

/* -------------------------------------------------------
   Solid-Filled Geometric Icons (100% solid, zero strokes)
------------------------------------------------------- */

function solidIcon(path, rule = 'evenodd') {
  return function SolidIcon({ size = 16, className, ...props }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={cn('shrink-0', className)}
        {...props}
      >
        <path fillRule={rule} clipRule={rule} d={path} />
      </svg>
    );
  };
}

const AlertCircle = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const AlertTriangle = solidIcon('M10.27 3.75a2 2 0 0 1 3.46 0l8 14a2 2 0 0 1-1.73 3H4a2 2 0 0 1-1.73-3l8-14ZM12 8.25a1.1 1.1 0 0 0-1.1 1.1v3.9a1.1 1.1 0 0 0 2.2 0v-3.9a1.1 1.1 0 0 0-1.1-1.1Zm0 7.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z');
const Archive = solidIcon('M3.5 3.75h17A1.25 1.25 0 0 1 21.75 5v2.5a1.25 1.25 0 0 1-1.25 1.25h-17A1.25 1.25 0 0 1 2.25 7.5V5A1.25 1.25 0 0 1 3.5 3.75ZM3.75 10h16.5v8a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-8Zm6 2.25a1 1 0 0 0 0 2h4.5a1 1 0 0 0 0-2h-4.5Z');
const ArrowLeft = solidIcon('M11.7 4.8a1.3 1.3 0 0 1 0 1.84L7.64 10.7h11.86a1.3 1.3 0 0 1 0 2.6H7.64l4.06 4.06a1.3 1.3 0 1 1-1.84 1.84l-6.28-6.28a1.3 1.3 0 0 1 0-1.84L9.86 4.8a1.3 1.3 0 0 1 1.84 0Z');
const Award = solidIcon('M12 2.25a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm0 4.25a2.75 2.75 0 1 1 0 5.5 2.75 2.75 0 0 1 0-5.5ZM7.25 15.9a8.4 8.4 0 0 0 3.6 1.45l-1.9 4.15-1.55-1.9-2.45.2 2.3-3.9Zm9.5 0 2.3 3.9-2.45-.2-1.55 1.9-1.9-4.15a8.4 8.4 0 0 0 3.6-1.45Z', 'nonzero');
const BadgeCheck = solidIcon('M12 1.9l2.45 1.8 3.03-.02.93 2.89 2.46 1.78L19.92 11.25l.95 2.9-2.46 1.78-.93 2.89-3.03-.02L12 20.6l-2.45-1.8-3.03.02-.93-2.89-2.46-1.78.95-2.9-.95-2.9 2.46-1.78.93-2.89 3.03.02L12 1.9Zm4.03 7.38a1 1 0 0 0-1.42-1.4l-3.86 3.9-1.46-1.46a1 1 0 0 0-1.42 1.42l2.17 2.17a1 1 0 0 0 1.42 0l4.57-4.63Z');
const BookOpen = solidIcon('M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z', 'nonzero');
const Briefcase = solidIcon('M9.5 3h5A2.25 2.25 0 0 1 16.75 5.25V6.5H19a2.75 2.75 0 0 1 2.75 2.75v2.5c-3 1.4-6.25 2.1-9.75 2.1s-6.75-.7-9.75-2.1v-2.5A2.75 2.75 0 0 1 5 6.5h2.25V5.25A2.25 2.25 0 0 1 9.5 3Zm-.25 3.5h5.5V5.25A.25.25 0 0 0 14.5 5h-5a.25.25 0 0 0-.25.25V6.5ZM2.25 13.9c3.02 1.3 6.27 1.95 9.75 1.95s6.73-.65 9.75-1.95v4.85a2.75 2.75 0 0 1-2.75 2.75H5a2.75 2.75 0 0 1-2.75-2.75V13.9Z');
const Building2 = solidIcon('M6 2.5h8A2 2 0 0 1 16 4.5V9h2.5a2 2 0 0 1 2 2v9.25a1.25 1.25 0 0 1-1.25 1.25H4.75A.75.75 0 0 1 4 20.75V4.5a2 2 0 0 1 2-2ZM7 6v2h2V6H7Zm4 0v2h2V6h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm5-2v2h2v-2h-2Zm0 4v2h2v-2h-2Z');
const CalendarDays = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z');
const Check = solidIcon('M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const CheckCircle2 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const CheckSquare = solidIcon('M5.5 2.75h13a2.75 2.75 0 0 1 2.75 2.75v13a2.75 2.75 0 0 1-2.75 2.75h-13a2.75 2.75 0 0 1-2.75-2.75v-13A2.75 2.75 0 0 1 5.5 2.75Zm11.03 7.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const ChevronDown = solidIcon('M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
const CircleDot = solidIcon('M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19Zm0 5.75a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z');
const ClipboardList = solidIcon('M9.25 2.25h5.5a1.5 1.5 0 0 1 1.5 1.5h1.25a2.5 2.5 0 0 1 2.5 2.5v13a2.5 2.5 0 0 1-2.5 2.5h-11a2.5 2.5 0 0 1-2.5-2.5v-13a2.5 2.5 0 0 1 2.5-2.5h1.25a1.5 1.5 0 0 1 1.5-1.5ZM9.5 4.25v1.5h5v-1.5h-5ZM8.25 10a.95.95 0 0 0 0 1.9h7.5a.95.95 0 0 0 0-1.9h-7.5Zm0 4.5a.95.95 0 0 0 0 1.9h4.5a.95.95 0 0 0 0-1.9h-4.5Z');
const Clock3 = solidIcon('M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');
const Code2 = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v11.5A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm4.7 5.3a1 1 0 0 0-1.4 0l-2.5 2.5a1 1 0 0 0 0 1.4l2.5 2.5a1 1 0 0 0 1.4-1.4L7.9 12l1.8-1.8a1 1 0 0 0 0-1.4Zm4.6 0a1 1 0 0 0 0 1.4l1.8 1.8-1.8 1.8a1 1 0 0 0 1.4 1.4l2.5-2.5a1 1 0 0 0 0-1.4l-2.5-2.5a1 1 0 0 0-1.4 0Z');
const Compass = solidIcon('M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5Zm4.3 5.45-2.4 5.4a1 1 0 0 1-.5.5l-5.4 2.4 2.4-5.4a1 1 0 0 1 .5-.5l5.4-2.4ZM12 10.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z');
const Copy = solidIcon('M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z');
const Download = solidIcon('M12 2.75a1.3 1.3 0 0 1 1.3 1.3v8.06l2.58-2.58a1.3 1.3 0 0 1 1.84 1.84l-4.8 4.8a1.3 1.3 0 0 1-1.84 0l-4.8-4.8a1.3 1.3 0 0 1 1.84-1.84l2.58 2.58V4.05A1.3 1.3 0 0 1 12 2.75ZM4.5 17.25a1.3 1.3 0 0 1 1.3 1.3v.15h12.4v-.15a1.3 1.3 0 0 1 2.6 0v.75a2 2 0 0 1-2 2H5.2a2 2 0 0 1-2-2v-.75a1.3 1.3 0 0 1 1.3-1.3Z');
const ExternalLink = solidIcon('M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const Eye = solidIcon('M12 4.75c4.9 0 8.7 3.05 10.4 6.55a1.6 1.6 0 0 1 0 1.4c-1.7 3.5-5.5 6.55-10.4 6.55S3.3 16.2 1.6 12.7a1.6 1.6 0 0 1 0-1.4C3.3 7.8 7.1 4.75 12 4.75Zm0 3.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z');
const FileArchive = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM9 4.5v1.75h1.75V4.5H9Zm1.75 1.75V8h1.75V6.25h-1.75ZM9 8v1.75h1.75V8H9Zm.25 3.5a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-3ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileCheck2 = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM15.8 12.3a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 0 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileCode2 = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM10.2 11.3a.9.9 0 0 0-1.27 0l-2.1 2.1a.9.9 0 0 0 0 1.27l2.1 2.1a.9.9 0 0 0 1.27-1.27l-1.46-1.46 1.46-1.47a.9.9 0 0 0 0-1.27Zm3.6 0a.9.9 0 0 0 0 1.27l1.46 1.47-1.46 1.46a.9.9 0 0 0 1.27 1.27l2.1-2.1a.9.9 0 0 0 0-1.27l-2.1-2.1a.9.9 0 0 0-1.27 0ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileSpreadsheet = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM7.5 11.5v2.25H11V11.5H7.5Zm5.5 0v2.25h3.5V11.5H13Zm-5.5 4.25V18H11v-2.25H7.5Zm5.5 0V18h3.5v-2.25H13ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileText = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM8.25 12a.9.9 0 0 0 0 1.8h7.5a.9.9 0 0 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 0 0 0-1.8h-4.5ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FileWarning = solidIcon('M6.5 2.5h6.75V7A2.25 2.25 0 0 0 15.5 9.25H20v10a2.25 2.25 0 0 1-2.25 2.25H6.5a2.25 2.25 0 0 1-2.25-2.25V4.75A2.25 2.25 0 0 1 6.5 2.5ZM12 10.75a1 1 0 0 0-1 1v3a1 1 0 0 0 2 0v-3a1 1 0 0 0-1-1Zm0 6a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3ZM15 2.9 19.6 7.5h-4.1a.5.5 0 0 1-.5-.5V2.9Z');
const FolderKanban = solidIcon('M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const CodeRepoIcon = solidIcon('M7 2.75a3 3 0 0 1 1.2 5.75v1.25c0 .7.55 1.25 1.25 1.25h5.1c.7 0 1.25-.55 1.25-1.25V8.5a3 3 0 1 1 2.4 0v1.25a3.65 3.65 0 0 1-3.65 3.65H13.2v2.1a3 3 0 1 1-2.4 0v-2.1H9.45A3.65 3.65 0 0 1 5.8 9.75V8.5A3 3 0 0 1 7 2.75Z');
const Globe = solidIcon('M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM4.7 11h3.05c.1-1.9.5-3.6 1.15-4.9A7.55 7.55 0 0 0 4.7 11Zm0 2a7.55 7.55 0 0 0 4.2 4.9c-.65-1.3-1.05-3-1.15-4.9H4.7Zm5.05-2h4.5c-.15-2.9-1.25-5.7-2.25-6.4-1 .7-2.1 3.5-2.25 6.4Zm0 2c.15 2.9 1.25 5.7 2.25 6.4 1-.7 2.1-3.5 2.25-6.4h-4.5Zm6.5 0c-.1 1.9-.5 3.6-1.15 4.9A7.55 7.55 0 0 0 19.3 13h-3.05Zm3.05-2a7.55 7.55 0 0 0-4.2-4.9c.65 1.3 1.05 3 1.15 4.9h3.05Z');
const GraduationCap = solidIcon('M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z', 'nonzero');
const Hash = solidIcon('M10.3 3.3a1.2 1.2 0 0 1 .9 1.45L10.65 7h3.9l.7-2.8a1.2 1.2 0 1 1 2.33.58L17.03 7H19a1.2 1.2 0 0 1 0 2.4h-2.57l-1.3 5.2H18a1.2 1.2 0 0 1 0 2.4h-3.47l-.7 2.8a1.2 1.2 0 1 1-2.33-.58L12.05 17h-3.9l-.7 2.8a1.2 1.2 0 1 1-2.33-.58L5.67 17H4a1.2 1.2 0 0 1 0-2.4h2.27l1.3-5.2H5a1.2 1.2 0 0 1 0-2.4h3.17l.7-2.8a1.2 1.2 0 0 1 1.43-.9Zm-.25 6.1-1.3 5.2h3.9l1.3-5.2h-3.9Z');
const Hourglass = solidIcon('M6 2.5h12a1.1 1.1 0 0 1 0 2.2h-.5v1.55a4 4 0 0 1-1.6 3.2L12.9 12l3 2.55a4 4 0 0 1 1.6 3.2v1.55h.5a1.1 1.1 0 0 1 0 2.2H6a1.1 1.1 0 0 1 0-2.2h.5v-1.55a4 4 0 0 1 1.6-3.2l3-2.55-3-2.55a4 4 0 0 1-1.6-3.2V4.7H6a1.1 1.1 0 0 1 0-2.2Z');
const ImageIcon = solidIcon('M5.25 3.5h13.5A2.75 2.75 0 0 1 21.5 6.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 17.75V6.25A2.75 2.75 0 0 1 5.25 3.5ZM8.5 7.25a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5ZM4.8 18.2h13.9l-4.35-6.1-3.6 4.45-2.15-2.3-3.8 3.95Z');
const ProfileIcon = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v11.5A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm3.75 4a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5ZM5 16.75h7.5c0-2-1.7-3.4-3.75-3.4S5 14.75 5 16.75ZM14.5 9a.9.9 0 0 0 0 1.8h3.75a.9.9 0 0 0 0-1.8H14.5Zm0 3.75a.9.9 0 0 0 0 1.8h3.75a.9.9 0 0 0 0-1.8H14.5Z');
const Loader2 = solidIcon('M12 2.5a1.3 1.3 0 0 1 0 2.6 6.9 6.9 0 1 0 6.9 6.9 1.3 1.3 0 0 1 2.6 0A9.5 9.5 0 1 1 12 2.5Z');
const Mail = solidIcon('M4.5 4.5h15a2.25 2.25 0 0 1 2.1 1.45L12 12.3 2.4 5.95A2.25 2.25 0 0 1 4.5 4.5ZM2.25 8.4l9.13 6.05a1.1 1.1 0 0 0 1.24 0l9.13-6.05v8.85a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V8.4Z');
const MessageSquare = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v8.5A2.75 2.75 0 0 1 19 17.5h-7.2l-4.75 3.6a.8.8 0 0 1-1.3-.63V17.5H5a2.75 2.75 0 0 1-2.75-2.75v-8.5A2.75 2.75 0 0 1 5 3.5Zm2.75 4.75a.95.95 0 0 0 0 1.9h8.5a.95.95 0 0 0 0-1.9h-8.5Zm0 3.75a.95.95 0 0 0 0 1.9h5a.95.95 0 0 0 0-1.9h-5Z');
const Music = solidIcon('M19.25 2.6a1 1 0 0 1 1.25.97V16a3.25 3.25 0 1 1-2.2-3.08V7.3L10 9.4v9.1a3.25 3.25 0 1 1-2.2-3.08V6.6a1.1 1.1 0 0 1 .83-1.07l10.62-2.93Z');
const Phone = solidIcon('M5.3 2.75h2.45c.6 0 1.12.42 1.23 1.01l.83 4.1a1.25 1.25 0 0 1-.55 1.3L7.5 10.4a13.5 13.5 0 0 0 6.1 6.1l1.24-1.76a1.25 1.25 0 0 1 1.3-.55l4.1.83c.59.11 1.01.63 1.01 1.23v2.45a2.55 2.55 0 0 1-2.75 2.55C9.8 20.6 3.4 14.2 2.75 5.5A2.55 2.55 0 0 1 5.3 2.75Z');
const Plus = solidIcon('M12 3.75a1.35 1.35 0 0 1 1.35 1.35v5.55h5.55a1.35 1.35 0 0 1 0 2.7h-5.55v5.55a1.35 1.35 0 0 1-2.7 0v-5.55H5.1a1.35 1.35 0 0 1 0-2.7h5.55V5.1A1.35 1.35 0 0 1 12 3.75Z');
const RefreshCw = solidIcon('M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const RotateCcw = solidIcon('M12 3.25a8.75 8.75 0 1 1-8.55 10.61 1.1 1.1 0 1 1 2.15-.46A6.55 6.55 0 1 0 6.89 8.05h1.94a1.1 1.1 0 1 1 0 2.2H4.18a1.1 1.1 0 0 1-1.1-1.1V4.5a1.1 1.1 0 1 1 2.2 0v1.9A8.75 8.75 0 0 1 12 3.25Z');
const Save = solidIcon('M5.25 3h11.1c.6 0 1.17.24 1.59.66l2.4 2.4c.42.42.66.99.66 1.59v11.1A2.25 2.25 0 0 1 18.75 21H5.25A2.25 2.25 0 0 1 3 18.75V5.25A2.25 2.25 0 0 1 5.25 3ZM7 5v3.5h8V5H7Zm5 7.25a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Z');
const SendHorizonal = solidIcon('M3.3 3.6a1 1 0 0 1 1.09-.12l16.5 7.6a1 1 0 0 1 0 1.82l-16.5 7.6a1 1 0 0 1-1.37-1.22L5.2 13l8.3-1-8.3-1L3.02 4.72a1 1 0 0 1 .28-1.12Z');
const ShieldCheck = solidIcon('M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z');
const Sparkles = solidIcon('M10 3.5c.9 4.6 2.4 6.1 7 7-4.6.9-6.1 2.4-7 7-.9-4.6-2.4-6.1-7-7 4.6-.9 6.1-2.4 7-7Zm7.75 10c.45 2.3 1.2 3.05 3.5 3.5-2.3.45-3.05 1.2-3.5 3.5-.45-2.3-1.2-3.05-3.5-3.5 2.3-.45 3.05-1.2 3.5-3.5Z', 'nonzero');
const Tag = solidIcon('M4.5 2.75h6.6c.6 0 1.17.24 1.59.66l8 8a2.25 2.25 0 0 1 0 3.18l-6.1 6.1a2.25 2.25 0 0 1-3.18 0l-8-8a2.25 2.25 0 0 1-.66-1.59V4.5A1.75 1.75 0 0 1 4.5 2.75Zm3 3a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5Z');
const Target = solidIcon('M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm0 3.25a3.25 3.25 0 1 1 0 6.5 3.25 3.25 0 0 1 0-6.5Z');
const Trash2 = solidIcon('M9.5 2.5h5A1.75 1.75 0 0 1 16.25 4.25v.5h3.25a1.1 1.1 0 0 1 0 2.2h-15a1.1 1.1 0 0 1 0-2.2h3.25v-.5A1.75 1.75 0 0 1 9.5 2.5ZM5.75 8.5h12.5l-.78 11.02a2.15 2.15 0 0 1-2.15 1.98H8.68a2.15 2.15 0 0 1-2.15-1.98L5.75 8.5Zm4.25 2.75a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Zm4 0a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Z');
const TrendingUp = solidIcon('M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v11.5A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm8.5 4.25a.95.95 0 0 0 0 1.9h1.2l-3.2 3.2-1.83-1.83a.95.95 0 0 0-1.34 0l-2.5 2.5a.95.95 0 0 0 1.34 1.34L9 13.03l1.83 1.83a.95.95 0 0 0 1.34 0l3.88-3.87v1.21a.95.95 0 0 0 1.9 0v-3.5a.95.95 0 0 0-.95-.95h-3.5Z');
const UnlockKeyhole = solidIcon('M12 2.25a5 5 0 0 1 4.9 4 1.1 1.1 0 0 1-2.16.43A2.8 2.8 0 0 0 9.2 7.25V9.5h8.05a2.25 2.25 0 0 1 2.25 2.25v7.5a2.25 2.25 0 0 1-2.25 2.25H6.75a2.25 2.25 0 0 1-2.25-2.25v-7.5A2.25 2.25 0 0 1 6.75 9.5H7V7.25a5 5 0 0 1 5-5Zm0 10.75a1.75 1.75 0 0 0-.9 3.25v1.35a.9.9 0 0 0 1.8 0v-1.35a1.75 1.75 0 0 0-.9-3.25Z');
const Upload = solidIcon('M12 2.75c.35 0 .68.14.92.38l4.8 4.8a1.3 1.3 0 0 1-1.84 1.84L13.3 7.19v8.06a1.3 1.3 0 0 1-2.6 0V7.19L8.12 9.77a1.3 1.3 0 0 1-1.84-1.84l4.8-4.8c.24-.24.57-.38.92-.38ZM4.5 15.75a1.3 1.3 0 0 1 1.3 1.3v1.65h12.4v-1.65a1.3 1.3 0 0 1 2.6 0v2.25a2 2 0 0 1-2 2H5.2a2 2 0 0 1-2-2v-2.25a1.3 1.3 0 0 1 1.3-1.3Z');
const UploadCloud = solidIcon('M12.25 4a6.25 6.25 0 0 1 6.1 4.85A5.1 5.1 0 0 1 17.5 19H7a5.5 5.5 0 0 1-1.05-10.9A6.75 6.75 0 0 1 12.25 4Zm0 6-.7.3-3 3a1 1 0 0 0 1.42 1.42l1.28-1.28V16.5a1 1 0 0 0 2 0v-3.06l1.28 1.28a1 1 0 0 0 1.42-1.42l-3-3-.7-.3Z');
const UserCheck = solidIcon('M10 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM2.5 19.25c0-3.35 3.22-6 7.5-6 1.45 0 2.8.3 3.95.85l-1.2 1.2a2.3 2.3 0 0 0 0 3.25l2.45 2.45c-.25.15-.55.25-.85.25H4.1c-.9 0-1.6-.7-1.6-1.65v-.35Zm19.45-5.95a1.1 1.1 0 0 1 0 1.55l-4.7 4.7a1.1 1.1 0 0 1-1.55 0l-2.2-2.2a1.1 1.1 0 0 1 1.55-1.55l1.43 1.42 3.92-3.92a1.1 1.1 0 0 1 1.55 0Z');
const UserRound = solidIcon('M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z', 'nonzero');
const Users = solidIcon('M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z', 'nonzero');
const Video = solidIcon('M4.5 5.5h9a2.25 2.25 0 0 1 2.25 2.25v8.5a2.25 2.25 0 0 1-2.25 2.25h-9a2.25 2.25 0 0 1-2.25-2.25v-8.5A2.25 2.25 0 0 1 4.5 5.5Zm12.75 4.3 3.1-2.2a.9.9 0 0 1 1.4.75v7.3a.9.9 0 0 1-1.4.75l-3.1-2.2V9.8Z');
const Workflow = solidIcon('M4.5 3h5A1.5 1.5 0 0 1 11 4.5v5A1.5 1.5 0 0 1 9.5 11H8.1v3.5c0 .77.63 1.4 1.4 1.4H13v-1.4A1.5 1.5 0 0 1 14.5 13h5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-5a1.5 1.5 0 0 1-1.5-1.5v-1.4H9.5a3.6 3.6 0 0 1-3.6-3.6V11H4.5A1.5 1.5 0 0 1 3 9.5v-5A1.5 1.5 0 0 1 4.5 3Z');
const X = solidIcon('M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z');
const SessionCalendar = solidIcon('M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm2.5 3.75a.95.95 0 0 1 .95-.95h7.6a.95.95 0 1 1 0 1.9H8.2a.95.95 0 0 1-.95-.95Z');

/* -------------------------------------------------------
   Matte-black GRAY surface tokens (single accent: indigo)
   - Light mode: white surfaces, zinc-200 borders
   - Dark mode: matte charcoal gray (zinc-900 / zinc-800), no pure black
   - Zero hover animations on cards
------------------------------------------------------- */

const card =
  'submission-card min-w-0 border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'submission-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';

const fieldBase =
  'w-full min-w-0 border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/10 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800 dark:focus:ring-zinc-400/15 sm:text-sm';

const input = `${fieldBase} min-h-11 rounded-full`;
const textArea = `${fieldBase} min-h-24 resize-y rounded-2xl leading-6 sm:min-h-28`;
const inputWithIcon = `${input} submission-field-with-icon`;

const label =
  'mb-1.5 flex items-center justify-between gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:text-sm';

const buttonBase =
  'whitespace-nowrap inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full submission-control px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5';

const primaryButton = cn(
  buttonBase,
  'border border-zinc-700 bg-zinc-700 text-white dark:border-zinc-500 dark:bg-zinc-600 ',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 sm:px-4',
);

const dangerButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-500/30 dark:bg-zinc-800 dark:text-zinc-400 sm:px-4',
);

const ICON_TONE = {
  sky: 'text-sky-600 dark:text-sky-400',
  violet: 'text-indigo-600 dark:text-indigo-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  orange: 'text-orange-600 dark:text-orange-400',
  red: 'text-rose-600 dark:text-rose-400',
  rose: 'text-rose-600 dark:text-rose-400',
  slate: 'text-zinc-600 dark:text-zinc-300',
};

const REJECTION_DISPLAY_DURATION = 30 * 60 * 1000;

const emptyMember = (role = '') => ({
  name: '',
  registration_no: '',
  roll_no: '',
  email: '',
  phone: '',
  branch: '',
  semester: '',
  role,
});

const initialForm = () => ({
  team_name: '',
  member_names: '',
  project_title: '',
  project_summary: '',
  project_domain: '',
  project_type: 'Major Project',
  problem_statement: '',
  objectives: '',
  methodology: '',
  expected_outcome: '',
  technologies: '',
  github_url: '',
  linkedin_url: '',
  demo_url: '',
  phone: '',
  faculty_name: '',
  department: '',
  start_date: '',
  members: [
    emptyMember('Team Leader'),
    emptyMember('Developer'),
    emptyMember('Designer / Researcher'),
    emptyMember('Member'),
  ],
});

/* -------------------------------------------------------
   Data & Status Helpers
------------------------------------------------------- */

function errorMessage(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function getRejectionTimestamp(submission) {
  if (!submission) return null;

  const candidates = [
    submission.rejected_at,
    submission.rejection_at,
    submission.rejection_date,
    submission.reviewed_at,
    submission.reviewedAt,
    submission.status_updated_at,
    submission.statusUpdatedAt,
    submission.updated_at,
    submission.updatedAt,
  ];

  for (const value of candidates) {
    if (!value) continue;
    const timestamp = new Date(value).getTime();
    if (Number.isFinite(timestamp) && timestamp > 0) return timestamp;
  }

  return null;
}

function getStatusInfo(submission, now = Date.now()) {
  if (!submission) {
    return {
      key: 'draft',
      label: 'Draft',
      description: 'Your project has not been submitted yet.',
    };
  }

  if (submission.faculty_review?.decision === 'approved') {
    return {
      key: 'accepted',
      label: 'Accepted',
      description: 'Faculty approved your group submission.',
    };
  }

  if (submission.faculty_review?.decision === 'rejected') {
    return {
      key: 'rejected',
      label: 'Rejected',
      description: 'Read the faculty feedback for what needs improvement.',
    };
  }

  const acceptedStatuses = new Set([
    'accepted',
    'approved',
    'accepted_final',
    'approved_final',
    'final_accepted',
    'final_approved',
  ]);

  const rejectedStatuses = new Set([
    'rejected',
    'declined',
    'not_approved',
    'disapproved',
  ]);

  const originalStatuses = [
    submission.status,
    submission.project_status,
    submission.review_status,
    submission.approval_status,
    submission.faculty_status,
    submission.faculty_decision,
    submission.review_decision,
    submission.decision,
    submission.review?.status,
    submission.review?.decision,
    submission.faculty_review?.status,
    submission.faculty_review?.decision,
    submission.latest_review?.status,
    submission.latest_review?.decision,
  ]
    .map(normalizeStatus)
    .filter(Boolean);

  if (originalStatuses.some((status) => acceptedStatuses.has(status))) {
    return {
      key: 'accepted',
      label: 'Accepted',
      description: 'Your project has been accepted by faculty.',
    };
  }

  if (originalStatuses.some((status) => rejectedStatuses.has(status))) {
    const rejectedAt = getRejectionTimestamp(submission);
    if (rejectedAt && now - rejectedAt >= REJECTION_DISPLAY_DURATION) {
      return {
        key: 'submitted',
        label: 'Submitted',
        description: 'Your project has been submitted to faculty.',
      };
    }
    return {
      key: 'rejected',
      label: 'Rejected',
      description: 'Faculty has rejected this submission.',
    };
  }

  const status = normalizeStatus(submission.status);
  if (['submitted', 'under_review', 'under_revision', 'resubmitted'].includes(status)) {
    return {
      key: 'submitted',
      label: 'Submitted',
      description: 'Your project has been submitted to faculty.',
    };
  }

  return {
    key: 'draft',
    label: 'Draft',
    description: 'Your project has not been submitted yet.',
  };
}

function getFacultyFeedback(submission) {
  if (!submission) return '';

  const candidates = [
    submission.faculty_review?.feedback,
    submission.resubmission_feedback,
    submission.resubmissionFeedback,
    submission.faculty_feedback,
    submission.facultyFeedback,
    submission.review_feedback,
    submission.reviewFeedback,
    submission.review_comment,
    submission.reviewComment,
    submission.faculty_comment,
    submission.facultyComment,
    submission.rejection_reason,
    submission.rejectionReason,
    submission.feedback,
    submission.review?.feedback,
    submission.review?.comment,
    submission.resubmission_review?.feedback,
    submission.resubmission_review?.comment,
  ];

  const message = candidates.find((value) => typeof value === 'string' && value.trim());
  return message?.trim() || '';
}

/* -------------------------------------------------------
   Summary Parser
------------------------------------------------------- */

const SUMMARY_LABELS = [
  'Problem statement',
  'Objectives',
  'Methodology',
  'Expected outcome',
  'Domain',
  'Project type',
  'Technology stack',
  'Faculty supervisor',
  'Department',
  'Project start date',
  'Team member',
];
const LABEL_ALT = SUMMARY_LABELS.join('|');

const SECTION_MAP = [
  ['problem_statement', 'Problem statement'],
  ['objectives', 'Objectives'],
  ['methodology', 'Methodology'],
  ['expected_outcome', 'Expected outcome'],
  ['project_domain', 'Domain'],
  ['project_type', 'Project type'],
  ['technologies', 'Technology stack'],
  ['faculty_name', 'Faculty supervisor'],
  ['department', 'Department'],
  ['start_date', 'Project start date'],
];

const MEMBER_KEYS = {
  name: 'name',
  'registration no': 'registration_no',
  'registration number': 'registration_no',
  'roll no': 'roll_no',
  'roll number': 'roll_no',
  email: 'email',
  phone: 'phone',
  branch: 'branch',
  semester: 'semester',
  role: 'role',
};

function parseSummarySections(raw) {
  const result = { project_summary: '' };
  if (!raw || typeof raw !== 'string') return result;

  for (const [key, lbl] of SECTION_MAP) {
    const re = new RegExp(
      `(?:^|\\n\\n)${lbl}:[ \\t]*([\\s\\S]*?)(?=\\n\\n(?:${LABEL_ALT})\\b|$)`,
      'gi',
    );
    let last = null;
    let m;
    while ((m = re.exec(raw))) last = m;
    if (last?.[1]?.trim()) result[key] = last[1].trim();
  }

  const idx = raw.search(new RegExp(`(?:^|\\n\\n)(?:${LABEL_ALT})\\b`, 'i'));
  result.project_summary = idx === -1 ? raw.trim() : raw.slice(0, idx).trim();
  return result;
}

function parseMembersFromSummary(raw) {
  if (!raw || typeof raw !== 'string') return [];

  const starts = [...raw.matchAll(/Team member\s*1\s*:/gi)];
  const from = starts.length ? starts[starts.length - 1].index : 0;
  const chunk = raw.slice(from);

  const seen = new Map();
  const re = /Team member\s*\d+\s*:\s*\n([\s\S]*?)(?=\n\s*\nTeam member\s*\d+\s*:|$)/gi;
  let m;
  while ((m = re.exec(chunk))) {
    const obj = {};
    m[1].split('\n').forEach((line) => {
      const i = line.indexOf(':');
      if (i < 0) return;
      const k = line.slice(0, i).trim().toLowerCase();
      const v = line.slice(i + 1).trim();
      if (MEMBER_KEYS[k] && v) obj[MEMBER_KEYS[k]] = v;
    });
    if (!obj.name) continue;
    const key = (obj.registration_no || obj.roll_no || obj.email || obj.name).toLowerCase();
    seen.set(key, obj);
  }
  return [...seen.values()];
}

function normalizeSubmission(submission) {
  const form = initialForm();
  if (!submission) return form;

  const rawSummary = submission.project_summary || '';
  const parsed = parseSummarySections(rawSummary);
  const parsedMembers = parseMembersFromSummary(rawSummary);

  const storedMembers = parsedMembers.length
    ? parsedMembers
    : Array.isArray(submission.members)
      ? submission.members
      : [];

  const names = Array.isArray(submission.member_names)
    ? submission.member_names
    : typeof submission.member_names === 'string'
      ? submission.member_names.split(',').map((n) => n.trim())
      : [];

  const count = Math.max(form.members.length, storedMembers.length);

  return {
    ...form,
    team_name: submission.team_name || '',
    member_names: names.join(', '),
    project_title: submission.project_title || '',
    project_summary: parsed.project_summary,
    project_domain: parsed.project_domain || submission.project_domain || '',
    project_type: parsed.project_type || submission.project_type || 'Major Project',
    problem_statement: parsed.problem_statement || submission.problem_statement || '',
    objectives: parsed.objectives || submission.objectives || '',
    methodology: parsed.methodology || submission.methodology || '',
    expected_outcome: parsed.expected_outcome || submission.expected_outcome || '',
    technologies: parsed.technologies || submission.technologies || '',
    github_url: submission.github_url || '',
    linkedin_url: submission.linkedin_url || '',
    demo_url: submission.demo_url || '',
    phone: submission.phone || '',
    faculty_name: parsed.faculty_name || submission.faculty_name || '',
    department: parsed.department || submission.department || '',
    start_date: parsed.start_date || submission.start_date || '',
    members: Array.from({ length: count }, (_, index) => ({
      ...(form.members[index] || emptyMember('Member')),
      ...(storedMembers[index] || {}),
      name: storedMembers[index]?.name || names[index] || '',
    })),
  };
}

function getMembershipState(data) {
  const candidates = [
    data?.isMember,
    data?.is_member,
    data?.is_joined,
    data?.joined,
    data?.membership,
    data?.group?.isMember,
    data?.group?.is_member,
    data?.group?.is_joined,
    data?.data?.isMember,
    data?.data?.is_member,
    data?.data?.is_joined,
    data?.data?.joined,
  ];

  for (const value of candidates) {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
      const normalized = value.toLowerCase();
      if (['true', 'joined', 'member', 'active'].includes(normalized)) return true;
      if (['false', 'not_joined', 'inactive'].includes(normalized)) return false;
    }
  }

  const memberLists = [
    data?.members,
    data?.group?.members,
    data?.data?.members,
    data?.data?.group?.members,
  ];

  for (const members of memberLists) {
    if (!Array.isArray(members)) continue;
    if (
      members.some(
        (member) => member?.is_current_user === true || member?.isCurrentUser === true,
      )
    ) {
      return true;
    }
  }

  return false;
}

function getPptUrl(submission) {
  if (!submission) return '';
  const candidates = [
    submission.ppt_url,
    submission.pptUrl,
    submission.presentation_url,
    submission.presentationUrl,
    submission.file_url,
    submission.fileUrl,
    submission.download_url,
    submission.downloadUrl,
    submission.attachment_url,
    submission.attachmentUrl,
    submission.presentation?.url,
    submission.ppt?.url,
    submission.attachment?.url,
  ];
  return candidates.find((value) => typeof value === 'string' && value.trim()) || '';
}

function getPptSize(submission) {
  if (!submission) return null;
  const candidates = [
    submission.ppt_size,
    submission.pptSize,
    submission.file_size,
    submission.fileSize,
    submission.size,
    submission.presentation?.size,
    submission.ppt?.size,
    submission.attachment?.size,
  ];
  const value = candidates.find((v) => v !== undefined && v !== null);
  if (value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function getPptUploadedAt(submission) {
  if (!submission) return null;
  const candidates = [
    submission.ppt_uploaded_at,
    submission.pptUploadedAt,
    submission.uploaded_at,
    submission.uploadedAt,
    submission.presentation_uploaded_at,
    submission.file_uploaded_at,
  ];
  for (const v of candidates) {
    if (!v) continue;
    const d = new Date(v).getTime();
    if (Number.isFinite(d) && d > 0) return v;
  }
  return null;
}

function getFileExtension(filename) {
  if (!filename) return '';
  const match = String(filename).match(/\.([a-zA-Z0-9]+)$/);
  return match ? match[1].toLowerCase() : '';
}

function getFileVisualMeta(ext) {
  if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) {
    return { Icon: ImageIcon, tone: 'sky', label: 'Image' };
  }
  if (['xls', 'xlsx', 'csv'].includes(ext)) {
    return { Icon: FileSpreadsheet, tone: 'emerald', label: 'Sheet' };
  }
  if (['zip'].includes(ext)) {
    return { Icon: FileArchive, tone: 'amber', label: 'Archive' };
  }
  if (['js', 'jsx', 'ts', 'tsx', 'py', 'java', 'cpp', 'c', 'h', 'hpp', 'html', 'css', 'json', 'xml', 'sql', 'md'].includes(ext)) {
    return { Icon: FileCode2, tone: 'violet', label: 'Code' };
  }
  if (['mp4', 'webm'].includes(ext)) {
    return { Icon: Video, tone: 'rose', label: 'Video' };
  }
  if (['mp3', 'wav'].includes(ext)) {
    return { Icon: Music, tone: 'orange', label: 'Audio' };
  }
  return { Icon: FileText, tone: 'slate', label: 'Document' };
}

function formatFileSize(bytes) {
  if (!bytes || !Number.isFinite(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFormProgress(form, submission) {
  const checks = [
    Boolean(form.team_name.trim()),
    Boolean(form.project_title.trim()),
    form.members.some((m) => m.name.trim()),
    Boolean(form.project_summary.trim()),
    Boolean(form.problem_statement.trim()),
    Boolean(form.objectives.trim()),
    Boolean(form.methodology.trim()),
    Boolean(form.expected_outcome.trim()),
    Boolean(form.technologies.trim()),
    Boolean(form.github_url.trim() || form.demo_url.trim()),
    Boolean(form.faculty_name.trim()),
    Boolean(form.department.trim()),
    Boolean(submission?.ppt_name),
  ];
  const done = checks.filter(Boolean).length;
  return {
    done,
    total: checks.length,
    percent: Math.round((done / checks.length) * 100),
  };
}

function getSubmissionId(submission) {
  if (!submission) return null;
  const candidates = [
    submission.id,
    submission.submission_id,
    submission.submissionId,
    submission._id,
    submission.uuid,
    submission.submission?.id,
    submission.submission?.submission_id,
  ];
  for (const v of candidates) {
    if (v !== null && v !== undefined && String(v).trim() !== '') {
      return String(v);
    }
  }
  return null;
}

/* -------------------------------------------------------
   Group Metadata Helpers (Matches StudentGroupsPage)
------------------------------------------------------- */

function getSupervisor(group) {
  const faculty =
    group.faculty ||
    group.supervisor ||
    group.faculty_name ||
    group.supervisor_name ||
    group.mentor ||
    group.coordinator_name ||
    group.faculty_details ||
    group.assigned_faculty;

  if (typeof faculty === 'string') return faculty.trim() || 'Not assigned';

  return (
    faculty?.full_name ||
    faculty?.name ||
    faculty?.display_name ||
    faculty?.coordinator_name ||
    faculty?.email ||
    'Not assigned'
  );
}

function getBranch(group) {
  return group.branch || group.department || group.stream || group.discipline || '';
}

function getSemester(group) {
  const sem = group.semester ?? group.sem;
  if (sem === null || sem === undefined || sem === '') return null;
  return String(sem);
}

function getAcademicSession(group) {
  return (
    group.academic_year ||
    group.academic_session ||
    group.session ||
    group.academicYear ||
    group.academicSession ||
    ''
  );
}

function getDeadline(group) {
  return (
    group.submission_deadline ||
    group.deadline ||
    group.due_date ||
    group.ends_at ||
    group.end_date ||
    null
  );
}

function getUpdatedAt(group) {
  return (
    group.updated_at ||
    group.updatedAt ||
    group.modified_at ||
    group.created_at ||
    group.createdAt ||
    null
  );
}

function isDeadlineExpired(deadline) {
  if (!deadline) return false;
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return false;
  if (typeof deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    date.setHours(23, 59, 59, 999);
  }
  return date.getTime() < Date.now();
}

function getDeadlineInfo(group) {
  const deadline = getDeadline(group);
  if (!deadline) return null;

  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return null;

  if (isDeadlineExpired(deadline)) {
    return { label: 'Expired', dateLabel: formatDate(deadline), tone: 'expired', expired: true };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round((dueDay - today) / 86400000);

  if (days === 0) return { label: 'Due today', dateLabel: formatDate(deadline), tone: 'today', expired: false };
  if (days === 1) return { label: 'Due tomorrow', dateLabel: formatDate(deadline), tone: 'soon', expired: false };

  return {
    label: days <= 7 ? `Due in ${days} days` : formatDate(deadline),
    dateLabel: days <= 7 ? formatDate(deadline) : null,
    tone: days <= 7 ? 'soon' : 'normal',
    expired: false,
  };
}

const deadlineToneText = {
  expired: 'text-zinc-600 dark:text-zinc-400',
  today: 'text-zinc-600 dark:text-zinc-400',
  soon: 'text-zinc-600 dark:text-zinc-400',
  normal: 'text-zinc-700 dark:text-zinc-200',
};

/* -------------------------------------------------------
   UI Building Blocks (Matte-black, zero hover lift)
------------------------------------------------------- */

function SectionHeading({ icon: Icon, title, description, number, action, tone = 'slate' }) {
  return (
    <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-2.5 border-b border-zinc-100 pb-3.5 dark:border-zinc-700/60 sm:mb-5 sm:gap-3 sm:pb-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
          <Icon aria-hidden="true" size={18} className={ICON_TONE[tone]} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold leading-snug tracking-tight text-zinc-950 dark:text-white">
              {title}
            </h2>
            {number && (
              <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {number}
              </span>
            )}
          </div>

          {description && (
            <p className={cn('mt-0.5 hidden text-xs leading-5 sm:block sm:text-sm', muted)}>
              {description}
            </p>
          )}
        </div>
      </div>

      {action ? <div className="max-w-full shrink-0">{action}</div> : null}
    </div>
  );
}

function StatCard({ label: statLabel, value, description, icon: Icon, tone = 'slate' }) {
  return (
    <article className={cn(card, 'flex min-w-0 items-start justify-between gap-3 p-4 sm:p-5')}>
      <div className="min-w-0">
        <p className={cn('text-sm font-medium', muted)}>{statLabel}</p>
        <p className="mt-2 break-words text-2xl font-bold tracking-tight tabular-nums text-zinc-950 dark:text-white sm:text-3xl">
          {value}
        </p>
        {description && <p className={cn('mt-1 text-xs', muted)}>{description}</p>}
      </div>
      <div className={cn(iconBox, 'h-11 w-11')}>
        <Icon size={20} className={ICON_TONE[tone]} />
      </div>
    </article>
  );
}

function Field({ label: fieldLabel, icon: LabelIcon, required, children, hint, meta }) {
  return (
    <div className="min-w-0">
      <label className={label}>
        <span className="inline-flex items-center gap-1.5">
          {LabelIcon && (
            <LabelIcon
              aria-hidden="true"
              size={14}
              className="shrink-0 text-zinc-400 dark:text-zinc-500"
            />
          )}
          <span>{fieldLabel}</span>
          {required && (
            <span className="text-zinc-500" aria-hidden="true">
              *
            </span>
          )}
        </span>
        {meta ? (
          <span className={cn('hidden text-[11px] font-normal tabular-nums sm:inline', muted)}>
            {meta}
          </span>
        ) : null}
      </label>

      {children}

      {hint && <p className={cn('mt-1.5 hidden text-xs leading-5 sm:block', muted)}>{hint}</p>}
    </div>
  );
}

function IconInput({ icon: Icon, className, endAdornment, ...props }) {
  return (
    <div className="relative flex items-center">
      <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-zinc-400 dark:text-zinc-500">
        <Icon aria-hidden="true" size={16} />
      </span>
      <input
        className={cn(inputWithIcon, endAdornment && 'pr-20', className)}
        {...props}
      />
      {endAdornment ? (
        <div className="absolute inset-y-0 right-2 flex items-center gap-1">
          {endAdornment}
        </div>
      ) : null}
    </div>
  );
}

function IconSelect({ icon: Icon, className, children, ...props }) {
  return (
    <div className="relative flex items-center">
      <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-zinc-400 dark:text-zinc-500">
        <Icon aria-hidden="true" size={16} />
      </span>
      <select
        className={cn(inputWithIcon, 'appearance-none pr-10', className)}
        {...props}
      >
        {children}
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-zinc-400 dark:text-zinc-500">
        <ChevronDown aria-hidden="true" size={16} />
      </span>
    </div>
  );
}

const memberRoleOptions = [
  { value: '', label: 'Select role' },
  ...[
    'Team Leader',
    'Frontend Developer',
    'Backend Developer',
    'Developer',
    'Designer',
    'Designer / Researcher',
    'Researcher',
    'Tester',
    'Member',
  ].map((role) => ({ value: role, label: role })),
];

function MemberRoleSelect({ value, onChange, disabled, memberNumber }) {
  const id = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [placement, setPlacement] = useState({ above: false, height: 272 });
  const expanded = open && !disabled;
  const selectedIndex = memberRoleOptions.findIndex((role) => role.value === (value || ''));

  useEffect(() => {
    if (!expanded) return;

    function closeOutside(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [expanded]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    const menu = menuRef.current;
    const option = menu?.children[activeIndex];
    if (!expanded || !option) return;

    const offset = option.offsetTop;
    if (offset < menu.scrollTop) {
      menu.scrollTop = offset;
    } else if (offset + option.offsetHeight > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = offset + option.offsetHeight - menu.clientHeight;
    }
  }, [activeIndex, expanded]);

  function openMenu(fallbackIndex = 0) {
    const rect = triggerRef.current.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - 16;
    const above = rootRef.current.getBoundingClientRect().top - 16;
    const opensAbove = below < 272 && above > below;
    setPlacement({
      above: opensAbove,
      height: Math.max(72, Math.min(272, opensAbove ? above : below)),
    });
    setActiveIndex(selectedIndex < 0 ? fallbackIndex : selectedIndex);
    setOpen(true);
  }

  function selectRole(index) {
    onChange(memberRoleOptions[index].value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleKeyDown(event) {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        if (!expanded) {
          openMenu(direction === 1 ? 0 : memberRoleOptions.length - 1);
        } else {
          setActiveIndex((index) =>
            Math.min(memberRoleOptions.length - 1, Math.max(0, index + direction)),
          );
        }
        break;
      }
      case 'Home':
      case 'End':
        if (!expanded) break;
        event.preventDefault();
        setActiveIndex(event.key === 'Home' ? 0 : memberRoleOptions.length - 1);
        break;
      case 'Enter':
      case ' ':
        if (!expanded) break;
        event.preventDefault();
        selectRole(activeIndex);
        break;
      case 'Escape':
        if (!expanded) break;
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        break;
      default:
        break;
    }
  }

  return (
    <div ref={rootRef} className="relative min-w-0">
      <label htmlFor={id} id={`${id}-label`} className={label}>
        <span>
          Project role<span className="sr-only"> for member {memberNumber}</span>
        </span>
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-4 z-10 flex items-center text-zinc-400 dark:text-zinc-500">
          <Briefcase aria-hidden="true" size={16} />
        </span>
        <button
          ref={triggerRef}
          id={id}
          type="button"
          role="combobox"
          aria-labelledby={`${id}-label ${id}-value`}
          aria-expanded={expanded}
          aria-controls={expanded ? `${id}-options` : undefined}
          aria-activedescendant={expanded ? `${id}-option-${activeIndex}` : undefined}
          disabled={disabled}
          onKeyDown={handleKeyDown}
          onClick={() => (expanded ? setOpen(false) : openMenu())}
          className={cn(
            inputWithIcon,
            'flex items-center justify-between gap-2 text-left',
            expanded && 'border-zinc-500 ring-4 ring-zinc-500/10',
          )}
        >
          <span id={`${id}-value`} className={cn('min-w-0 truncate', !value && muted)}>
            {value || 'Select role'}
          </span>
          <ChevronDown
            aria-hidden="true"
            size={16}
            className={cn(
              'shrink-0 text-zinc-400 transition-transform duration-150 dark:text-zinc-500',
              expanded && 'rotate-180',
            )}
          />
        </button>
      </div>

      {expanded && (
        <ul
          ref={menuRef}
          id={`${id}-options`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          style={{ maxHeight: placement.height }}
          className={cn(
            'absolute z-40 w-full overflow-y-auto overscroll-contain rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-zinc-700 dark:bg-zinc-800',
            placement.above ? 'bottom-full mb-2' : 'top-full mt-2',
          )}
        >
          {memberRoleOptions.map((role, index) => (
            <li
              key={role.value}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={index === selectedIndex}
              onPointerDown={(event) => {
                event.preventDefault();
                selectRole(index);
              }}
              onMouseMove={() => setActiveIndex(index)}
              className={cn(
                'flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm leading-5 text-zinc-700 transition-colors dark:text-zinc-200',
                index === selectedIndex
                  ? 'bg-[#DADBDD] font-semibold text-zinc-900 dark:bg-[#505359] dark:text-white'
                  : index === activeIndex && 'bg-zinc-100 dark:bg-zinc-700/70',
              )}
            >
              {role.label}
              {index === selectedIndex && (
                <CheckCircle2
                  aria-hidden="true"
                  size={16}
                  className="shrink-0 text-zinc-600 dark:text-zinc-400"
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* StatusBadge matching StudentGroupsPage pill badge style */
function StatusBadge({ status }) {
  const isError = ['rejected', 'changes_requested'].includes(status.key);
  const isWaiting = ['pending', 'under_review', 'awaiting_members'].includes(status.key);
  const isDone = ['accepted', 'submitted'].includes(status.key);

  const Icon = isError
    ? AlertCircle
    : isWaiting
      ? Clock3
      : isDone
        ? CheckCircle2
        : CircleDot;

  const iconTone = isError
    ? ICON_TONE.red
    : isWaiting
      ? ICON_TONE.amber
      : status.key === 'accepted'
        ? ICON_TONE.emerald
        : status.key === 'submitted' ? ICON_TONE.sky : ICON_TONE.slate;

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
      <Icon size={13} className={cn('shrink-0', iconTone)} />
      <span className="truncate">{status.label}</span>
    </span>
  );
}

/* InfoRow matching StudentGroupsPage */
function InfoRow({ icon: Icon, label: rowLabel, children }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 py-2.5 text-sm">
      <span className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <Icon size={15} className="shrink-0 text-zinc-400 dark:text-zinc-500" />
        {rowLabel}
      </span>
      <span className="min-w-0 break-words text-right font-semibold text-zinc-800 dark:text-zinc-100">
        {children}
      </span>
    </div>
  );
}

/* Quick-jump card — flat matte surface, no hover lift */
function ProgressCard({ icon: Icon, title, description, complete, tone = 'sky', onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-square-btn
      className="submission-panel flex min-w-0 items-start gap-3 border border-zinc-200 bg-zinc-50/70 p-3.5 text-left transition-colors dark:border-zinc-700/60 dark:bg-zinc-800/60 sm:p-4"
    >
      <div className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10')}>
        {complete ? (
          <CheckCircle2 aria-hidden="true" size={18} className="text-zinc-600 dark:text-zinc-400" />
        ) : (
          <Icon aria-hidden="true" size={18} className={ICON_TONE[tone]} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-zinc-950 dark:text-white">{title}</p>
        <p className={cn('mt-0.5 text-xs leading-5', muted)}>{description}</p>
      </div>
    </button>
  );
}

function Modal({ open, onClose, title, description, icon: Icon, tone = 'neutral', children, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const iconTone = {
    neutral: 'text-zinc-700 dark:text-zinc-200',
    danger: 'text-zinc-600 dark:text-zinc-400',
    warning: 'text-zinc-600 dark:text-zinc-400',
    success: 'text-zinc-600 dark:text-zinc-400',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <button
        type="button"
        onClick={onClose}
        data-dialog-backdrop
        className="absolute inset-0 cursor-default bg-zinc-950/60 backdrop-blur-[2px] transition-opacity"
        aria-label="Close dialog"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          card,
          'relative mx-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto p-4 shadow-2xl sm:p-6',
        )}
      >
        <div className="flex items-start gap-3">
          {Icon && (
            <div className={cn(iconBox, 'h-10 w-10')}>
              <Icon aria-hidden="true" size={18} className={iconTone[tone]} />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-zinc-950 dark:text-white">{title}</h3>
            {description && (
              <p className={cn('mt-1 text-sm leading-6', muted)}>{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-1 -mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-500 transition-colors dark:text-zinc-400 "
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {children && <div className="mt-4">{children}</div>}

        {footer && <div className="mt-5 flex flex-wrap justify-end gap-2 sm:mt-6">{footer}</div>}
      </div>
    </div>
  );
}

const submissionProgressStyles = {
  accepted: {
    ring: 'stroke-zinc-600 dark:stroke-zinc-400',
    bar: 'bg-zinc-600 dark:bg-zinc-400',
  },
  rejected: {
    ring: 'stroke-zinc-600 dark:stroke-zinc-400',
    bar: 'bg-zinc-600 dark:bg-zinc-400',
  },
  pending: {
    ring: 'stroke-zinc-600 dark:stroke-zinc-400',
    bar: 'bg-zinc-600 dark:bg-zinc-400',
  },
};

function ProgressRing({ percent, palette }) {
  return (
    <div className="relative h-14 w-14 shrink-0 sm:h-16 sm:w-16" aria-hidden="true">
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
        <circle
          cx="32"
          cy="32"
          r="27"
          fill="none"
          strokeWidth="6"
          className="stroke-zinc-200 dark:stroke-zinc-700"
        />
        <circle
          cx="32"
          cy="32"
          r="27"
          fill="none"
          pathLength="100"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${percent} ${100 - percent}`}
          className={cn('transition-[stroke-dasharray] duration-300', palette.ring)}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-xs font-bold tabular-nums text-zinc-950 dark:text-white sm:text-sm">
        {percent}%
      </span>
    </div>
  );
}

function ProgressBar({ percent, done, total, state, statusLabel }) {
  const palette = submissionProgressStyles[state];
  const progress = Math.min(100, Math.max(0, Math.round(Number(percent) || 0)));

  return (
    <div className="submission-panel flex items-center gap-3.5 border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/60 sm:gap-4 sm:p-4">
      <ProgressRing percent={progress} palette={palette} />
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-xs">
          <span className="font-bold text-zinc-950 dark:text-white">Submission progress</span>
          <span className={cn('tabular-nums font-medium', muted)}>
            {state === 'accepted' || state === 'rejected' || statusLabel === 'Submitted'
              ? statusLabel
              : `${done} of ${total} requirements ready`}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Submission progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-valuetext={`${statusLabel} · ${progress}%`}
          className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
        >
          <div
            className={cn('h-full rounded-full transition-[width] duration-300', palette.bar)}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function LoadingState({ pageRef }) {
  return (
    <div
      ref={pageRef}
      className="group-submission w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8"
      aria-busy="true"
      aria-label="Loading submission"
    >
      <style>{layoutStyles}</style>
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb submission />
      </div>
      <div className={cn(card, 'h-24 animate-pulse bg-zinc-100 dark:bg-zinc-800 sm:h-28')} />
      <div className="submission-stats">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className={cn(card, 'h-28 animate-pulse bg-zinc-100 dark:bg-zinc-800')} />
        ))}
      </div>
      {[1, 2, 3].map((item) => (
        <div key={item} className={cn(card, 'h-56 animate-pulse bg-zinc-100 dark:bg-zinc-800 sm:h-64')} />
      ))}
    </div>
  );
}

/* -------------------------------------------------------
   Main Page Component
------------------------------------------------------- */

export default function GroupSubmitPage() {
  const pageRef = useRef(null);
  const { groupId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState(initialForm);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [projectFiles, setProjectFiles] = useState([]);
  const [previewFile, setPreviewFile] = useState(null);
  const [deletingFileId, setDeletingFileId] = useState(null);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [joining, setJoining] = useState(false);
  const [requestingResubmission, setRequestingResubmission] = useState(false);
  const [resubmissionReason, setResubmissionReason] = useState('');
  const [, setStatusTick] = useState(0);

  const [pptDragging, setPptDragging] = useState(false);
  const [filesDragging, setFilesDragging] = useState(false);
  const [copiedLinkKey, setCopiedLinkKey] = useState('');

  const [showDeletePpt, setShowDeletePpt] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const dirtyRef = useRef(false);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['group', groupId],
    queryFn: async () => {
      const response = await api.getGroup(groupId);
      if (response == null) {
        throw new Error('getGroup returned no data. Check getGroup in lib/api.js.');
      }
      return response;
    },
    enabled: Boolean(groupId),
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    refetchInterval: 15_000,
  });

  const responseData = data?.data ?? data;

  const group =
    responseData?.group ??
    responseData?.data?.group ??
    responseData?.groupData ??
    (responseData?.id || responseData?.group_id ? responseData : null);

  const submission =
    responseData?.submission ??
    responseData?.data?.submission ??
    responseData?.group_submission ??
    responseData?.data?.group_submission ??
    group?.submission ??
    group?.group_submission ??
    group?.project_submission ??
    null;

  const { hash, pathname, state } = useLocation();
  const approvalSectionRef = useRef(null);
  const joined = getMembershipState(data);
  const teamReadOnly = Boolean(responseData?.team_read_only);
  const approvalRequested = Boolean(submission?.approval_requested_at);
  const [requestingApproval, setRequestingApproval] = useState(false);
  const statusInfo = getStatusInfo(submission);
  const facultyFeedback = getFacultyFeedback(submission);
  const reviewedAt = submission?.faculty_review?.reviewed_at || submission?.reviewed_at;

  const rawSubmissionStatus = normalizeStatus(submission?.status);
  const resubmissionStatus = normalizeStatus(submission?.resubmission_status);

  const isSubmitted =
    statusInfo.key === 'submitted' ||
    ['submitted', 'under_review', 'under_revision', 'resubmitted'].includes(rawSubmissionStatus);

  const isResubmissionPending = ['pending', 'requested', 'resubmission_requested'].includes(
    resubmissionStatus,
  );
  const isResubmissionApproved = ['approved', 'accepted'].includes(resubmissionStatus);
  const isResubmissionRejected = resubmissionStatus === 'rejected';
  const isRejected = statusInfo.key === 'rejected';
  const isAccepted = statusInfo.key === 'accepted';

  const canReviseRejectedSubmission =
    !teamReadOnly && submission?.faculty_review?.decision === 'rejected';
  const canResubmit =
    !isAccepted && !teamReadOnly && (canReviseRejectedSubmission || isResubmissionApproved);

  const isLocked = teamReadOnly || isAccepted || ((isSubmitted || isRejected) && !canResubmit);

  const canRequestResubmission =
    !teamReadOnly &&
    (isSubmitted || isRejected) &&
    !canReviseRejectedSubmission &&
    !isResubmissionPending &&
    !isResubmissionApproved &&
    !isAccepted;

  useLayoutEffect(() => {
    if (hash) return undefined;

    function resetScroll() {
      window.scrollTo({ top: 0, behavior: 'instant' });
      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop !== 0) parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, [groupId, hash]);

  useEffect(() => {
    if (isLoading || isError || !['#section-team', '#section-overview', '#section-ppt'].includes(hash)) return undefined;
    const frame = requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, isLoading, isError]);

  useEffect(() => {
    if (hash !== '#request-approval' || !joined || isLoading || isError) return;
    const frame = requestAnimationFrame(() => {
      const section = approvalSectionRef.current;
      if (!section) return;
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [groupId, hash, joined, isLoading, isError]);

  useEffect(() => {
    if (!previewFile) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setPreviewFile(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewFile]);

  useEffect(() => {
    if (!isDirty || isLocked) return undefined;
    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, isLocked]);

  const pptName = submission?.ppt_name || '';
  const pptUrl = getPptUrl(submission);
  const pptSize = getPptSize(submission);
  const pptUploadedAt = getPptUploadedAt(submission);
  const pptExt = getFileExtension(pptName);
  const submissionId = getSubmissionId(submission);

  const progress = useMemo(() => {
    const readiness = getFormProgress(form, submission);
    if (!isSubmitted && !isAccepted && !isRejected) return readiness;
    return { done: readiness.total, total: readiness.total, percent: 100 };
  }, [form, submission, isSubmitted, isAccepted, isRejected]);

  const submissionKey = submission
    ? [
        submissionId,
        submission.updated_at,
        submission.status,
        submission.resubmission_status,
        submission.project_summary?.length,
        submission.ppt_name,
      ].join('|')
    : 'none';

  useEffect(() => {
    if (dirtyRef.current) return;
    setForm(normalizeSubmission(submission));
    setIsDirty(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submissionKey]);

  useEffect(() => {
    let active = true;
    const loadProjectFiles = async () => {
      if (!groupId || typeof api.listGroupFiles !== 'function') return;
      try {
        const response = await api.listGroupFiles(groupId);
        const payload = response?.data ?? response;
        const files = Array.isArray(payload) ? payload : (payload?.files ?? payload?.items ?? []);
        if (active) setProjectFiles(Array.isArray(files) ? files : []);
      } catch (err) {
        console.error('Unable to load group project files:', err);
      }
    };
    loadProjectFiles();
    return () => {
      active = false;
    };
  }, [groupId, submissionKey]);

  useEffect(() => {
    if (!submission || getStatusInfo(submission).key !== 'rejected') return undefined;

    const rejectedAt = getRejectionTimestamp(submission);
    if (!rejectedAt) return undefined;

    const remaining = rejectedAt + REJECTION_DISPLAY_DURATION - Date.now();
    if (remaining <= 0) {
      setStatusTick((tick) => tick + 1);
      return undefined;
    }

    const timeout = setTimeout(() => {
      setStatusTick((tick) => tick + 1);
    }, remaining);

    return () => clearTimeout(timeout);
  }, [submission]);

  const markDirty = () => {
    if (!dirtyRef.current) {
      dirtyRef.current = true;
      setIsDirty(true);
    }
  };

  const updateField = (key, value) => {
    markDirty();
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const updateMember = (index, key, value) => {
    markDirty();
    setForm((previous) => ({
      ...previous,
      members: previous.members.map((member, memberIndex) =>
        memberIndex === index ? { ...member, [key]: value } : member,
      ),
    }));
  };

  const addMember = () => {
    markDirty();
    setForm((previous) => ({
      ...previous,
      members: [...previous.members, emptyMember('Member')],
    }));
  };

  const removeMember = (index) => {
    markDirty();
    setForm((previous) => ({
      ...previous,
      members: previous.members.filter((_, i) => i !== index),
    }));
  };

  const copyLinkToClipboard = async (key, urlValue) => {
    const trimmed = String(urlValue || '').trim();
    if (!trimmed) return;
    try {
      await navigator.clipboard.writeText(trimmed);
      setCopiedLinkKey(key);
      toast.success('Link copied to clipboard');
      setTimeout(() => setCopiedLinkKey(''), 1800);
    } catch {
      toast.error('Unable to copy link');
    }
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const techTags = useMemo(
    () =>
      form.technologies
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    [form.technologies],
  );

  const removeTechTag = (tagToRemove) => {
    if (saving || isLocked) return;
    const next = techTags.filter((tag) => tag !== tagToRemove).join(', ');
    updateField('technologies', next);
  };

  const invalidateAll = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['group', groupId] }),
      queryClient.invalidateQueries({ queryKey: ['faculty-group'] }),
      queryClient.invalidateQueries({ queryKey: ['student-groups'] }),
      queryClient.invalidateQueries({ queryKey: ['my-groups'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    ]);

  const refreshGroup = async (showToast = false) => {
    try {
      const result = await refetch();
      await invalidateAll();
      if (showToast) toast.success('Latest submission status loaded');
      return result;
    } catch (err) {
      if (showToast) toast.error(errorMessage(err, 'Unable to refresh submission status'));
      return null;
    }
  };

  const join = async () => {
    setJoining(true);
    try {
      await api.joinGroup(groupId);
      toast.success('Group joined successfully');
      await refreshGroup();
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to join this group'));
    } finally {
      setJoining(false);
    }
  };

  const requestApproval = async () => {
    if (!isSubmitted || isAccepted || isRejected || isResubmissionPending || approvalRequested || requestingApproval) return;
    setRequestingApproval(true);
    try {
      await api.requestGroupSubmissionApproval(groupId);
      await refreshGroup();
      await queryClient.invalidateQueries({ queryKey: ['student-groups'] });
      toast.success('Approval request sent to faculty');
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to request approval'));
      await refreshGroup();
    } finally {
      setRequestingApproval(false);
    }
  };

  const getSubmissionIssue = (submit) => {
    if (isLoading || isError) return { message: 'Wait for the group form to load.' };
    if (!joined) return { message: 'Please join the group before submitting your project.' };
    if (isLocked) return { message: 'Your submission is locked. Request faculty approval first.' };
    if (savingRef.current || uploading) return { message: 'Wait for the current save or upload to finish.' };
    if (!form.team_name.trim()) return { message: 'Please enter your team name.', section: 'section-team' };
    if (!form.project_title.trim()) return { message: 'Please enter your project title.', section: 'section-overview' };
    if (!submit) return null;

    if (!form.members.some((member) => member.name.trim()) && !form.member_names.trim()) {
      return { message: 'Please enter at least one team member.', section: 'section-team' };
    }
    if (!submission?.ppt_name) {
      return { message: 'Please upload your presentation before submitting.', section: 'section-ppt' };
    }
    return null;
  };

  const save = async (submit = false, { stayOnPage = false } = {}) => {
    const issue = getSubmissionIssue(submit);
    if (issue) {
      toast.error(issue.message);
      if (issue.section) scrollToSection(issue.section);
      return { error: issue.message };
    }

    const memberNames = form.members.map((member) => member.name.trim()).filter(Boolean);

    const projectDetails = [
      form.project_summary.trim(),
      form.problem_statement.trim() ? `Problem statement: ${form.problem_statement.trim()}` : '',
      form.objectives.trim() ? `Objectives: ${form.objectives.trim()}` : '',
      form.methodology.trim() ? `Methodology: ${form.methodology.trim()}` : '',
      form.expected_outcome.trim() ? `Expected outcome: ${form.expected_outcome.trim()}` : '',
      form.project_domain.trim() ? `Domain: ${form.project_domain.trim()}` : '',
      form.project_type.trim() ? `Project type: ${form.project_type.trim()}` : '',
      form.technologies.trim() ? `Technology stack: ${form.technologies.trim()}` : '',
      form.faculty_name.trim() ? `Faculty supervisor: ${form.faculty_name.trim()}` : '',
      form.department.trim() ? `Department: ${form.department.trim()}` : '',
      form.start_date.trim() ? `Project start date: ${form.start_date.trim()}` : '',
      ...form.members.filter((member) =>
        [member.name, member.registration_no, member.roll_no, member.email, member.phone]
          .some((value) => value.trim()),
      ).map((member, index) => {
        const values = [
          member.name && `Name: ${member.name.trim()}`,
          member.registration_no && `Registration No: ${member.registration_no.trim()}`,
          member.roll_no && `Roll No: ${member.roll_no.trim()}`,
          member.email && `Email: ${member.email.trim()}`,
          member.phone && `Phone: ${member.phone.trim()}`,
          member.branch && `Branch: ${member.branch.trim()}`,
          member.semester && `Semester: ${member.semester.trim()}`,
          member.role && `Role: ${member.role.trim()}`,
        ].filter(Boolean);

        return values.length ? `Team member ${index + 1}:\n${values.join('\n')}` : '';
      }),
    ]
      .filter(Boolean)
      .join('\n\n');

    savingRef.current = true;
    setSaving(true);

    try {
      await api.saveGroupSubmission(groupId, {
        team_name: form.team_name.trim(),
        member_names: memberNames.length
          ? memberNames
          : form.member_names
              .split(',')
              .map((name) => name.trim())
              .filter(Boolean),
        project_title: form.project_title.trim(),
        project_summary: projectDetails || null,
        github_url: form.github_url.trim() || null,
        linkedin_url: form.linkedin_url.trim() || null,
        demo_url: form.demo_url.trim() || null,
        phone: form.phone.trim() || null,
        submit,
      });

      toast.success(submit ? 'Project submitted to faculty' : 'Draft saved successfully');
      dirtyRef.current = false;
      setIsDirty(false);
      void invalidateAll();
      if (!stayOnPage) navigate('/app/groups');
      return { success: true };
    } catch (err) {
      const message = err?.code === 'INVALID_TEAM_MEMBER'
        ? 'The database still requires profile matching for team members. The submission was not saved.'
        : errorMessage(err, 'Unable to save your project');
      if (err?.code === 'INVALID_TEAM_MEMBER') scrollToSection('section-team');
      toast.error(message, { duration: 6000 });
      console.error('Project submission failed:', err);
      return { error: message };
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const openSubmitConfirm = () => {
    const issue = getSubmissionIssue(true);
    if (issue) {
      toast.error(issue.message);
      if (issue.section) scrollToSection(issue.section);
      return;
    }
    setShowSubmitConfirm(true);
  };

  const confirmSubmit = () => {
    setShowSubmitConfirm(false);
    save(true);
  };

  const appliedDraftRef = useRef(null);
  const draftReceiptRef = useRef(null);

  useEffect(() => {
    const draft = state?.assistantSubmissionDraft;
    if (!draft || isLoading || appliedDraftRef.current === draft) return;

    appliedDraftRef.current = draft;
    navigate(`${pathname}${hash}`, { replace: true, state: null });
    if (isError || !joined || isLocked) {
      window.dispatchEvent(new CustomEvent('researchflow:group-draft-applied', {
        detail: { groupId, error: 'This submission is unavailable for editing.' },
      }));
      return;
    }

    const next = { ...form, members: form.members.map((member) => ({ ...member })) };
    let count = 0;
    const keys = ['team_name', 'project_title', 'project_summary', 'problem_statement',
      'objectives', 'methodology', 'expected_outcome', 'technologies', 'github_url',
      'demo_url', 'linkedin_url', 'start_date', 'project_domain', 'project_type', 'department', 'faculty_name'];
    for (const key of keys) {
      const current = form[key].trim();
      const placeholder = (key === 'team_name' && current === 'My Team') ||
        (key === 'project_title' && current === 'Untitled project');
      const value = draft.fields?.[key];
      if ((draft.overwrite || !current || placeholder) && typeof value === 'string' && value.trim() && current !== value) {
        next[key] = value;
        count += 1;
      }
    }
    for (const person of draft.members || []) {
      const member = next.members.find((row) =>
        (person.registration_no && row.registration_no.trim() === person.registration_no.trim()) ||
        row.name.trim().toLowerCase() === person.name.trim().toLowerCase(),
      ) || next.members.find((row) => !row.name.trim() && !row.registration_no.trim() && !row.roll_no.trim());
      if (!member) continue;
      for (const key of ['name', 'registration_no', 'roll_no', 'branch', 'semester', 'email']) {
        if (!member[key].trim() && typeof person[key] === 'string' && person[key].trim()) {
          member[key] = person[key];
          count += 1;
        }
      }
    }

    if (count > 0) {
      dirtyRef.current = true;
      setIsDirty(true);
    }
    draftReceiptRef.current = { form: next, count, prepare: state?.assistantPrepareAfterDraft };
    setForm(next);
  }, [state, pathname, hash, navigate, isLoading, isError, joined, isLocked, form, groupId]);

  const assistantSubmissionRef = useRef(null);
  useLayoutEffect(() => {
    const snapshot = JSON.stringify([form, submission?.id, submission?.updated_at, submission?.ppt_name]);
    assistantSubmissionRef.current = {
      snapshot, title: form.project_title, groupTitle: group?.title || group?.name,
      getSubmissionIssue, save,
    };
  });

  useEffect(() => {
    const receipt = draftReceiptRef.current;
    if (!receipt || receipt.form !== form) return;

    draftReceiptRef.current = null;
    const detail = { groupId, count: receipt.count };
    if (receipt.prepare) {
      const current = assistantSubmissionRef.current;
      const issue = current.getSubmissionIssue(true);
      if (issue) detail.error = issue.message;
      else detail.review = { snapshot: current.snapshot, title: current.title, groupTitle: current.groupTitle };
    }
    window.dispatchEvent(new CustomEvent('researchflow:group-draft-applied', { detail }));
  }, [form, groupId]);

  useEffect(() => {
    function handleAssistantSubmission(event) {
      const detail = event.detail;
      if (detail?.groupId !== groupId || typeof detail.respond !== 'function') return;

      const current = assistantSubmissionRef.current;
      const issue = current.getSubmissionIssue(detail.operation !== 'save_draft');
      if (issue) {
        detail.respond({ error: issue.message });
      } else if (detail.operation === 'save_draft') {
        detail.respond(current.save(false, { stayOnPage: true }));
      } else if (detail.operation === 'prepare') {
        detail.respond({ snapshot: current.snapshot, title: current.title, groupTitle: current.groupTitle });
      } else if (detail.operation === 'submit' && detail.snapshot !== current.snapshot) {
        detail.respond({ error: 'The draft changed. Ask me to submit it again to confirm the latest version.' });
      } else if (detail.operation === 'submit') {
        detail.respond(current.save(true));
      }
    }

    window.addEventListener('researchflow:group-submit', handleAssistantSubmission);
    return () => window.removeEventListener('researchflow:group-submit', handleAssistantSubmission);
  }, [groupId]);

  const requestResubmission = async () => {
    if (!canRequestResubmission || requestingResubmission) return;

    const reason = resubmissionReason.trim();
    if (reason.length < 10) {
      toast.error('Please enter a reason of at least 10 characters');
      return;
    }

    setRequestingResubmission(true);
    try {
      if (typeof api.requestGroupResubmission !== 'function') {
        throw new Error('requestGroupResubmission is missing from your API module');
      }
      await api.requestGroupResubmission(groupId, reason);
      toast.success('Resubmission request sent to faculty');
      setResubmissionReason('');
      await refreshGroup();
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to request resubmission'), { duration: 6000 });
    } finally {
      setRequestingResubmission(false);
    }
  };

  const uploadPptFile = async (file) => {
    if (!file) return;

    if (isLocked) {
      toast.error('Your submission is locked until faculty approves your request');
      return;
    }

    if (!/\.(ppt|pptx|pdf)$/i.test(file.name)) {
      toast.error('Choose a PPT, PPTX or PDF file');
      return;
    }

    setUploading(true);
    try {
      await api.uploadGroupPpt(groupId, file);
      toast.success('Presentation uploaded successfully');
      await refreshGroup();
    } catch (err) {
      toast.error(errorMessage(err, 'Presentation upload failed'));
      console.error('Presentation upload failed:', err);
    } finally {
      setUploading(false);
    }
  };

  const onPpt = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    await uploadPptFile(file);
  };

  const allowedProjectExtensions = [
    'ppt', 'pptx', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'zip',
    'png', 'jpg', 'jpeg', 'webp', 'gif', 'txt', 'md', 'cpp', 'c', 'h',
    'hpp', 'js', 'jsx', 'ts', 'tsx', 'py', 'java', 'html', 'css', 'json',
    'xml', 'sql', 'mp4', 'webm', 'mp3', 'wav',
  ];

  const uploadProjectFilesList = async (files) => {
    if (!files.length) return;
    if (isLocked) {
      toast.error('Your submission is locked until faculty approves your request.');
      return;
    }
    const invalidFile = files.find((file) => {
      const ext = getFileExtension(file.name);
      return !allowedProjectExtensions.includes(ext) || file.size > 50 * 1024 * 1024;
    });
    if (invalidFile) {
      const ext = getFileExtension(invalidFile.name);
      toast.error(
        !allowedProjectExtensions.includes(ext)
          ? `${invalidFile.name}: this file type is not supported.`
          : `${invalidFile.name}: maximum file size is 50 MB.`,
      );
      return;
    }
    if (typeof api.uploadGroupFile !== 'function') {
      toast.error('Group file upload API is missing. Add uploadGroupFile to lib/api.js and the matching backend route.');
      return;
    }
    setUploading(true);
    try {
      let uploaded = 0;
      for (const file of files) {
        await api.uploadGroupFile(groupId, file);
        uploaded += 1;
      }
      toast.success(`${uploaded} project file(s) uploaded successfully.`);
      if (typeof api.listGroupFiles === 'function') {
        const response = await api.listGroupFiles(groupId);
        const payload = response?.data ?? response;
        const listed = Array.isArray(payload) ? payload : (payload?.files ?? payload?.items ?? []);
        setProjectFiles(Array.isArray(listed) ? listed : []);
      }
      await refreshGroup();
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to upload project files.'), { duration: 6000 });
      console.error('Project file upload failed:', err);
    } finally {
      setUploading(false);
    }
  };

  const onProjectFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    await uploadProjectFilesList(files);
  };

  const getProjectFileName = (file) =>
    file?.original_name || file?.file_name || file?.filename || file?.name || 'Project file';
  const getProjectFileId = (file) =>
    file?.id || file?.file_id || file?.uuid || file?.storage_path || getProjectFileName(file);
  const getProjectFileUrl = (file) =>
    file?.download_url || file?.downloadUrl || file?.url || file?.public_url || file?.signed_url || file?.signedUrl || '';
  const isPreviewableFile = (file) => {
    const ext = getFileExtension(getProjectFileName(file));
    return ['pdf', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'txt', 'md', 'json', 'html'].includes(ext);
  };

  const downloadProjectFile = async (file) => {
    try {
      let url = getProjectFileUrl(file);
      if (typeof api.getGroupFileUrl === 'function') {
        const response = await api.getGroupFileUrl(groupId, getProjectFileId(file));
        const payload = response?.data ?? response;
        url = payload?.url || payload?.download_url || payload?.signedUrl || payload?.signed_url || url;
      }
      if (!url) throw new Error('Download URL is not available for this file.');
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = getProjectFileName(file);
      anchor.target = '_blank';
      anchor.rel = 'noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to download this file.'));
    }
  };

  const deleteProjectFile = async (file) => {
    if (isLocked) return;
    if (typeof api.deleteGroupFile !== 'function') {
      toast.error('Group file delete API is missing. Add deleteGroupFile to lib/api.js and the matching backend route.');
      return;
    }
    const id = getProjectFileId(file);
    setDeletingFileId(id);
    try {
      await api.deleteGroupFile(groupId, id);
      setProjectFiles((current) => current.filter((item) => getProjectFileId(item) !== id));
      if (previewFile && getProjectFileId(previewFile) === id) setPreviewFile(null);
      toast.success('Project file deleted.');
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to delete project file.'));
    } finally {
      setDeletingFileId(null);
    }
  };

  const downloadAllProjectFiles = async () => {
    if (!projectFiles.length) return;
    if (typeof api.downloadGroupFilesZip !== 'function') {
      toast.error('ZIP download API is missing. Add downloadGroupFilesZip to lib/api.js and the matching backend route.');
      return;
    }
    setDownloadingZip(true);
    try {
      const response = await api.downloadGroupFilesZip(groupId);
      const payload = response?.data ?? response;
      const blob = payload instanceof Blob ? payload : payload?.blob;
      const url = payload?.url || payload?.download_url || payload?.downloadUrl;
      if (blob instanceof Blob) {
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = `group-${groupId}-project-files.zip`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(objectUrl);
      } else if (url) {
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `group-${groupId}-project-files.zip`;
        anchor.target = '_blank';
        anchor.rel = 'noreferrer';
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      } else {
        throw new Error('ZIP download response did not include a file or URL.');
      }
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to download project files as ZIP.'));
    } finally {
      setDownloadingZip(false);
    }
  };

  const deletePpt = async () => {
    if (!submissionId) {
      toast.error('Submission ID not found. Refresh the page and try again.');
      setShowDeletePpt(false);
      return;
    }

    setShowDeletePpt(false);
    setDeleting(true);
    try {
      if (typeof api.deleteGroupPpt !== 'function') {
        throw new Error('deleteGroupPpt is missing from your API module');
      }
      await api.deleteGroupPpt(groupId, submissionId);
      toast.success('Presentation deleted');
      await refreshGroup();
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to delete presentation'), { duration: 6000 });
      console.error('Presentation delete failed:', err);
    } finally {
      setDeleting(false);
    }
  };

  const resetForm = () => {
    setShowResetConfirm(false);
    dirtyRef.current = false;
    setIsDirty(false);
    setForm(normalizeSubmission(submission));
    toast.success('Form reset to the last saved version');
  };

  const progressItems = useMemo(
    () => [
      {
        title: 'Team information',
        description: form.team_name.trim()
          ? `${form.members.filter((member) => member.name.trim()).length} member(s) entered`
          : 'Add your team details',
        complete: Boolean(form.team_name.trim() && form.members.some((member) => member.name.trim())),
        icon: Users,
        tone: 'sky',
        sectionId: 'section-team',
      },
      {
        title: 'Project details',
        description: form.project_title.trim() ? 'Project title added' : 'Enter your project title',
        complete: Boolean(form.project_title.trim()),
        icon: FolderKanban,
        tone: 'violet',
        sectionId: 'section-overview',
      },
      {
        title: 'Presentation',
        description: submission?.ppt_name ? 'Presentation uploaded' : 'Upload PPT, PPTX or PDF',
        complete: Boolean(submission?.ppt_name),
        icon: FileText,
        tone: 'amber',
        sectionId: 'section-ppt',
      },
      {
        title: 'Faculty submission',
        description: isAccepted
          ? 'Accepted (Final)'
          : isSubmitted
            ? 'Already submitted'
            : 'Ready for final review',
        complete: isAccepted || isSubmitted,
        icon: ShieldCheck,
        tone: 'emerald',
        sectionId: 'section-review',
      },
    ],
    [form, submission, isAccepted, isSubmitted],
  );

  const sectionNavItems = useMemo(
    () => [
      {
        id: 'section-team',
        number: '01',
        label: 'Team',
        icon: Users,
        done: Boolean(form.team_name.trim() && form.members.some((m) => m.name.trim())),
      },
      {
        id: 'section-overview',
        number: '02',
        label: 'Overview',
        icon: FolderKanban,
        done: Boolean(form.project_title.trim() && form.project_summary.trim()),
      },
      {
        id: 'section-faculty',
        number: '03',
        label: 'Faculty',
        icon: GraduationCap,
        done: Boolean(form.faculty_name.trim() && form.department.trim()),
      },
      {
        id: 'section-links',
        number: '04',
        label: 'Links',
        icon: Globe,
        done: Boolean(form.github_url.trim() || form.demo_url.trim() || form.linkedin_url.trim()),
      },
      {
        id: 'section-ppt',
        number: '05',
        label: 'Slides',
        icon: Upload,
        done: Boolean(pptName),
      },
      {
        id: 'section-files',
        number: '06',
        label: 'Files',
        icon: FileCode2,
        done: projectFiles.length > 0,
      },
      {
        id: 'section-review',
        number: '07',
        label: 'Review',
        icon: ShieldCheck,
        done: isAccepted || isSubmitted,
      },
    ],
    [form, pptName, projectFiles.length, isAccepted, isSubmitted],
  );

  const submitChecklist = useMemo(
    () => [
      { label: 'Team name entered', done: Boolean(form.team_name.trim()), sectionId: 'section-team' },
      { label: 'Project title entered', done: Boolean(form.project_title.trim()), sectionId: 'section-overview' },
      {
        label: 'At least one team member with Roll & Reg No',
        done: form.members.some((m) => m.name.trim() && m.registration_no.trim() && m.roll_no.trim()),
        sectionId: 'section-team',
      },
      {
        label: 'Project summary written',
        done: Boolean(form.project_summary.trim()),
        sectionId: 'section-overview',
      },
      { label: 'Presentation uploaded', done: Boolean(submission?.ppt_name), sectionId: 'section-ppt' },
    ],
    [form, submission],
  );

  if (isLoading) return <LoadingState pageRef={pageRef} />;

  if (isError) {
    return (
      <div ref={pageRef} className="group-submission w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
        <style>{layoutStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb submission />
        </div>
        <div className={cn(card, 'mx-auto max-w-xl p-5 text-center sm:p-8')}>
          <div className={cn(iconBox, 'mx-auto h-12 w-12 text-zinc-600 dark:text-zinc-400')}>
            <AlertCircle size={22} />
          </div>
          <h1 className="mt-4 text-base font-bold text-zinc-950 dark:text-white">
            Unable to load project
          </h1>
          <p className={cn('mt-2 break-words text-sm leading-6', muted)}>
            {errorMessage(error, 'An error occurred while loading this group.')}
          </p>
          <button type="button" onClick={() => refetch()} className={cn(primaryButton, 'mt-5')}>
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div ref={pageRef} className="group-submission w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
        <style>{layoutStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb submission />
        </div>
        <div className={cn(card, 'mx-auto max-w-xl p-5 text-center sm:p-8')}>
          <div className={cn(iconBox, 'mx-auto h-12 w-12 text-zinc-600 dark:text-zinc-400')}>
            <FolderKanban size={22} />
          </div>
          <h1 className="mt-4 text-base font-bold text-zinc-950 dark:text-white">
            Group not found
          </h1>
          <p className={cn('mt-2 text-sm', muted)}>
            This group may have been removed or you may not have access to it.
          </p>
          <Link to="/app/groups" className={cn(primaryButton, 'mt-5')}>
            <ArrowLeft size={16} />
            Back to My Groups
          </Link>
        </div>
      </div>
    );
  }

  const groupName = group.title || group.name || group.group_name || 'Project Group';
  const filledMembers = form.members.filter((m) => m.name.trim()).length;

  const listedSupervisor = getSupervisor(group);
  const supervisor =
    listedSupervisor !== 'Not assigned' ? listedSupervisor : form.faculty_name.trim() || listedSupervisor;
  const semester = getSemester(group);
  const deadline = getDeadlineInfo(group);
  const updatedAt = submission?.updated_at || getUpdatedAt(group);

  return (
    <div
      ref={pageRef}
      className={cn(
        'group-submission w-full min-w-0 space-y-3 sm:space-y-5 sm:pb-8',
        joined ? 'pb-[calc(6.75rem+env(safe-area-inset-bottom))] sm:pb-8' : 'pb-6',
      )}
    >
      <style>{layoutStyles}</style>
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb submission />
      </div>

      {/* Page Header — matches StudentGroupsPage header */}
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-4">
            <span className={cn(iconBox, 'h-12 w-12 sm:h-14 sm:w-14')}>
              <ClipboardList size={24} className="text-zinc-600 dark:text-zinc-400" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                  Project Submission
                </h1>
                {isDirty && !isLocked && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500" />
                    Unsaved changes
                  </span>
                )}
              </div>
              <p className={cn('mt-0.5 max-w-2xl text-xs leading-5 sm:mt-1 sm:text-sm sm:leading-6', muted)}>
                Manage your team details, document your project, upload your presentation and track faculty review.
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
            <Link to={`/app/groups/${groupId}`} className={cn(secondaryButton, 'hidden md:inline-flex')}>
              <ArrowLeft size={16} />
              Group Overview
            </Link>
            {joined && !isLocked && (
              <button
                type="button"
                onClick={() => save(false)}
                disabled={saving || uploading}
                className={cn(secondaryButton, 'hidden sm:inline-flex')}
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Save draft
              </button>
            )}
            <button
              type="button"
              onClick={() => refreshGroup(true)}
              disabled={isFetching}
              aria-label="Refresh submission"
              className={cn(secondaryButton, 'w-full sm:w-auto')}
            >
              <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
              <span>{isFetching ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Approval / Resubmission Card */}
      {joined && (isSubmitted || isRejected || isAccepted) && (
        <section
          id="request-approval"
          ref={approvalSectionRef}
          tabIndex={-1}
          aria-label="Submission approval and resubmission"
          className={cn(
            card,
            'scroll-mt-[7rem] p-4 focus:outline-none sm:p-6 lg:scroll-mt-20',
            isRejected && 'border-zinc-200 dark:border-zinc-500/30',
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <span className={cn(iconBox, 'h-10 w-10')}>
                {isAccepted ? (
                  <BadgeCheck size={18} className={ICON_TONE.emerald} />
                ) : isRejected ? (
                  <AlertCircle size={18} className={ICON_TONE.red} />
                ) : (
                  <ShieldCheck size={18} className={approvalRequested || isResubmissionPending ? ICON_TONE.amber : ICON_TONE.slate} />
                )}
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-zinc-950 dark:text-white">
                  {isAccepted ? 'Accepted' : isRejected ? 'Faculty review' : 'Request for Approval'}
                </h2>
                {isAccepted ? (
                  <p className="mt-0.5 text-sm font-medium text-zinc-600 dark:text-zinc-400">
                    Faculty has accepted your project submission.
                  </p>
                ) : isRejected ? (
                  <p className="mt-0.5 text-sm font-semibold text-zinc-600 dark:text-zinc-400">
                    Submission rejected
                  </p>
                ) : (
                  <p className={cn('mt-0.5 text-xs leading-5 sm:text-sm', muted)}>
                    {isResubmissionPending
                      ? 'Your resubmission request is awaiting faculty review.'
                      : isResubmissionApproved
                        ? 'Approval Accepted. You can edit and resubmit the project.'
                        : approvalRequested
                          ? 'Waiting for Approval.'
                          : 'Ask faculty to review your submitted project.'}
                  </p>
                )}
              </div>
            </div>

            {isSubmitted &&
              !isAccepted &&
              !isRejected &&
              !approvalRequested &&
              !isResubmissionPending &&
              !isResubmissionApproved && (
                <button
                  type="button"
                  onClick={requestApproval}
                  disabled={requestingApproval}
                  className={cn(primaryButton, 'w-full sm:ml-auto sm:w-auto')}
                >
                  {requestingApproval ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <SendHorizonal size={16} />
                  )}
                  Request for Approval
                </button>
              )}
          </div>

          {(isAccepted || isRejected) && (facultyFeedback || reviewedAt) && (
            <div className="submission-panel mt-3.5 border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/70 sm:mt-4 sm:p-4">
              {facultyFeedback && (
                <>
                  <p
                    className={cn(
                      'flex items-center gap-2 text-sm font-bold',
                      isRejected
                        ? 'text-zinc-600 dark:text-zinc-400'
                        : 'text-zinc-600 dark:text-zinc-400',
                    )}
                  >
                    <MessageSquare size={16} />
                    Faculty feedback
                  </p>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-zinc-700 dark:text-zinc-200">
                    {facultyFeedback}
                  </p>
                </>
              )}
              {reviewedAt && (
                <p className={cn('text-xs', facultyFeedback && 'mt-2.5', muted)}>
                  Reviewed on {formatDate(reviewedAt)}
                </p>
              )}
            </div>
          )}

          {isResubmissionPending &&
            !isAccepted &&
            !canReviseRejectedSubmission &&
            submission?.resubmission_reason && (
              <p
                className={cn(
                  'submission-panel mt-3 border border-zinc-200 bg-zinc-50 p-3 text-sm whitespace-pre-wrap dark:border-zinc-700/60 dark:bg-zinc-800/70',
                  muted,
                )}
              >
                <span className="font-semibold text-zinc-950 dark:text-white">Your reason</span>
                {' · '}
                {submission.resubmission_reason}
              </p>
            )}

          {canRequestResubmission && (
            <div className="submission-panel mt-4 border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-700/60 dark:bg-zinc-800/50 sm:mt-5 sm:p-5">
              <SectionHeading
                icon={UnlockKeyhole}
                title="Request resubmission"
                description="Explain the changes you need to make and ask faculty for permission to submit again."
                tone="violet"
              />

              <Field label="Reason for resubmission" icon={MessageSquare} required>
                <textarea
                  className={textArea}
                  value={resubmissionReason}
                  onChange={(event) => setResubmissionReason(event.target.value)}
                  placeholder="Explain the changes you plan to make..."
                  maxLength={2000}
                  disabled={requestingResubmission}
                />
              </Field>

              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <p className={cn('hidden text-xs sm:block', muted)}>
                  {resubmissionReason.length}/2000 characters · Minimum 10
                </p>
                <button
                  type="button"
                  onClick={requestResubmission}
                  disabled={requestingResubmission}
                  className={cn(primaryButton, 'w-full sm:w-auto')}
                >
                  {requestingResubmission ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <SendHorizonal size={16} />
                  )}
                  Request permission to resubmit
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Group Summary Card — matches GroupCard in StudentGroupsPage */}
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="flex flex-wrap items-start justify-between gap-2.5 sm:flex-nowrap sm:gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-3.5">
            <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
              <FolderKanban size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <p className={cn('hidden text-xs font-medium uppercase tracking-wider sm:block', muted)}>
                Current project group
              </p>
              <h2 className="break-words text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-xl">
                {groupName}
              </h2>
              {isSubmitted && submission?.project_title && (
                <p className="mt-0.5 truncate text-xs font-semibold text-zinc-600 dark:text-zinc-400 sm:mt-1 sm:whitespace-normal sm:break-words sm:text-sm">
                  {submission.project_title}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:flex-col sm:items-end sm:gap-2">
            <StatusBadge status={statusInfo} />

            {!isAccepted &&
            !isRejected &&
            !isResubmissionApproved &&
            (isResubmissionPending || (approvalRequested && !isResubmissionRejected)) ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                <Hourglass size={13} className={cn('shrink-0', ICON_TONE.amber)} />
                Waiting for Approval
              </span>
            ) : isResubmissionApproved && !isAccepted && !isRejected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                <BadgeCheck size={13} className={cn('shrink-0', ICON_TONE.emerald)} />
                Approval Accepted
              </span>
            ) : isResubmissionRejected && !isRejected && !isAccepted ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                <AlertCircle size={13} className={cn('shrink-0', ICON_TONE.red)} />
                Approval Rejected
              </span>
            ) : null}
          </div>
        </div>

        {group.description && (
          <p className={cn('mt-3 hidden whitespace-pre-wrap text-sm leading-6 sm:block', muted)}>
            {group.description}
          </p>
        )}

        <div className="mt-4 grid border-t border-zinc-100 pt-1 dark:border-zinc-700/60 lg:grid-cols-2 lg:gap-x-10">
          <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
            <InfoRow icon={UserRound} label="Supervisor">
              {supervisor}
            </InfoRow>
            <InfoRow icon={GraduationCap} label="Branch">
              {getBranch(group) || 'Not specified'}
            </InfoRow>
            <InfoRow icon={BookOpen} label="Semester">
              {semester ? `Semester ${semester}` : 'Not specified'}
            </InfoRow>
          </div>
          <div className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 dark:border-zinc-700/60 lg:border-t-0">
            <InfoRow icon={SessionCalendar} label="Session">
              {getAcademicSession(group) || 'Not specified'}
            </InfoRow>
            <InfoRow icon={CalendarDays} label="Deadline">
              {deadline ? (
                <span className="flex flex-col items-end gap-0.5">
                  <span className={cn('inline-flex items-center gap-1.5 text-xs font-semibold', deadlineToneText[deadline.tone])}>
                    <Clock3 size={13} className="shrink-0" />
                    <span className="break-words">{deadline.label}</span>
                  </span>
                  {deadline.dateLabel && (
                    <span className={cn('text-xs font-normal', muted)}>{deadline.dateLabel}</span>
                  )}
                </span>
              ) : (
                <span className={cn('font-medium', muted)}>No deadline set</span>
              )}
            </InfoRow>
            <InfoRow icon={Clock3} label="Last updated">
              {updatedAt ? formatDate(updatedAt) : 'Not available'}
            </InfoRow>
          </div>
        </div>
      </section>

      {/* Desktop-Only Stats Grid — hidden on mobile like StudentGroupsPage */}
      {joined && (
        <section className="submission-stats" aria-label="Submission statistics">
          <StatCard
            label="Completion"
            value={`${progress.percent}%`}
            description={
              isSubmitted
                ? 'Project submitted'
                : `${progress.done} of ${progress.total} requirements ready`
            }
            icon={TrendingUp}
            tone="violet"
          />
          <StatCard
            label="Team members"
            value={`${filledMembers}/${form.members.length}`}
            description="Members filled in"
            icon={Users}
            tone="sky"
          />
          <StatCard
            label="Files"
            value={projectFiles.length + (pptName ? 1 : 0)}
            description={pptName ? 'Presentation uploaded' : 'No presentation yet'}
            icon={FileText}
            tone="amber"
          />
          <StatCard
            label="Status"
            value={statusInfo.label}
            description={statusInfo.description}
            icon={ShieldCheck}
            tone="emerald"
          />
        </section>
      )}

      {/* Submission Progress & Quick-Jump Cards */}
      {joined && (
        <section className={cn(card, 'hidden p-4 sm:block sm:p-6')}>
          <div className="mb-3.5 sm:mb-4">
            <h2 className="text-base font-bold text-zinc-950 dark:text-white">
              Submission overview
            </h2>
            <p className={cn('mt-0.5 text-xs sm:text-sm', muted)}>
              Track your requirements and jump directly to any section.
            </p>
          </div>

          <ProgressBar
            {...progress}
            state={isAccepted ? 'accepted' : isRejected ? 'rejected' : 'pending'}
            statusLabel={statusInfo.label}
          />

          <div className="submission-progress-grid mt-4 hidden sm:grid">
            {progressItems.map((item) => (
              <ProgressCard
                key={item.title}
                {...item}
                onClick={() => scrollToSection(item.sectionId)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Section Navigator — touch-friendly mobile horizontal pill bar */}
      {joined && (
        <nav
          aria-label="Submission sections"
          className="sticky top-2 z-20 rounded-full border border-zinc-200 bg-white/95 p-1 shadow-sm backdrop-blur-md dark:border-zinc-700/60 dark:bg-zinc-900/95 sm:p-1.5"
        >
          <div className="no-scrollbar flex items-center justify-start gap-1 overflow-x-auto sm:justify-between">
            {sectionNavItems.map((nav) => {
              const NavIcon = nav.icon;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => scrollToSection(nav.id)}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-zinc-600 transition-colors dark:text-zinc-300 sm:flex-1"
                >
                  <NavIcon aria-hidden="true" size={14} className="shrink-0" />
                  <span className="hidden tabular-nums opacity-60 sm:inline">{nav.number}</span>
                  <span>{nav.label}</span>
                  {nav.done && (
                    <CheckCircle2
                      aria-hidden="true"
                      size={13}
                      className="shrink-0 text-zinc-600 dark:text-zinc-400"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Faculty Review Status */}
      {!isAccepted && !isRejected && (
        <section
          className={cn(
            card,
            'p-4 sm:p-6',
            !facultyFeedback &&
              !isResubmissionPending &&
              !isResubmissionRejected &&
              !isSubmitted &&
              'hidden sm:block',
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className={cn(iconBox, 'h-10 w-10')}>
                {isResubmissionPending ? (
                  <Clock3 size={18} className="text-zinc-600 dark:text-zinc-400" />
                ) : isResubmissionApproved ? (
                  <UnlockKeyhole size={18} className="text-zinc-600 dark:text-zinc-400" />
                ) : isSubmitted ? (
                  <CheckCircle2 size={18} className="text-zinc-600 dark:text-zinc-400" />
                ) : (
                  <ClipboardList size={18} />
                )}
              </div>

              <div className="min-w-0">
                <h2 className="text-base font-bold text-zinc-950 dark:text-white">
                  {isResubmissionPending
                    ? 'Resubmission request pending'
                    : 'Faculty review status'}
                </h2>
                <p className={cn('mt-0.5 text-xs leading-5 sm:text-sm', muted)}>
                  {statusInfo.description}
                </p>
              </div>
            </div>

            <StatusBadge status={statusInfo} />
          </div>

          {facultyFeedback && (
            <div className="submission-panel mt-4 border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/70 sm:p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-zinc-950 dark:text-white">
                <MessageSquare size={16} className="shrink-0" />
                Faculty feedback
              </p>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-zinc-700 dark:text-zinc-200">
                {facultyFeedback}
              </p>
              {reviewedAt && (
                <p className={cn('mt-2.5 text-xs', muted)}>
                  Reviewed on {formatDate(reviewedAt)}
                </p>
              )}
            </div>
          )}

          {isResubmissionRejected && (
            <p className="mt-3 text-xs font-medium text-zinc-600 dark:text-zinc-400 sm:text-sm">
              Your previous resubmission request was rejected. Check faculty feedback before requesting again.
            </p>
          )}
        </section>
      )}

      {/* Join Group Gate */}
      {!joined ? (
        <section className={cn(card, 'p-6 text-center sm:p-10')}>
          <div className={cn(iconBox, 'mx-auto h-14 w-14')}>
            <Users size={24} className="text-zinc-600 dark:text-zinc-400" />
          </div>
          <h2 className="mt-4 text-base font-bold text-zinc-950 dark:text-white sm:text-lg">
            Join this project group
          </h2>
          <p className={cn('mx-auto mt-2 max-w-md text-sm leading-6', muted)}>
            You need to join this group before you can manage team details, upload the presentation or submit your project.
          </p>
          <button
            type="button"
            onClick={join}
            disabled={joining}
            className={cn(primaryButton, 'mt-5 w-full sm:w-auto')}
          >
            {joining ? <Loader2 size={16} className="animate-spin" /> : <Users size={16} />}
            {joining ? 'Joining group...' : 'Join group'}
          </button>
        </section>
      ) : (
        <>
          {/* 01: Team Information */}
          <section id="section-team" className={cn(card, 'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6')}>
            <SectionHeading
              icon={Users}
              title="Team information"
              description="Enter your team name and the details of each project member."
              number="01"
              tone="sky"
              action={
                !isLocked ? (
                  <button type="button" onClick={addMember} className={secondaryButton}>
                    <Plus size={16} />
                    <span>
                      Add<span className="hidden sm:inline"> member</span>
                    </span>
                  </button>
                ) : null
              }
            />

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field label="Team name" required>
                <IconInput
                  icon={Users}
                  value={form.team_name}
                  onChange={(event) => updateField('team_name', event.target.value)}
                  placeholder="e.g. Team Innovators"
                  maxLength={120}
                  disabled={saving || isLocked}
                />
              </Field>

              <Field label="Primary contact phone">
                <IconInput
                  icon={Phone}
                  type="tel"
                  value={form.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  placeholder="Contact number"
                  maxLength={20}
                  disabled={saving || isLocked}
                />
              </Field>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-b border-zinc-100 pb-2.5 dark:border-zinc-700/60 sm:mt-6 sm:pb-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-950 dark:text-white">
                <UserCheck size={16} className="text-zinc-500 dark:text-zinc-400" />
                Team members
              </h3>
              <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {filledMembers}/{form.members.length}
              </span>
            </div>

            <div className="mt-3.5 space-y-3.5 sm:mt-4 sm:space-y-4">
              {form.members.map((member, index) => {
                const memberReady = Boolean(
                  member.name.trim() && member.registration_no.trim() && member.roll_no.trim(),
                );
                return (
                  <div
                    key={index}
                    className="submission-panel border border-zinc-200 bg-zinc-50/60 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/40 sm:p-5"
                  >
                    <div className="mb-3.5 flex items-center gap-2.5 sm:mb-4 sm:gap-3">
                      <div className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10')}>
                        <UserRound size={17} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <h3 className="text-sm font-bold text-zinc-950 dark:text-white">
                            Member {index + 1}
                          </h3>
                          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                            {member.role || 'Member'}
                          </span>
                          {member.name.trim() && (
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold dark:bg-zinc-800',
                                memberReady
                                  ? 'text-zinc-600 dark:text-zinc-400'
                                  : 'text-zinc-600 dark:text-zinc-400',
                              )}
                            >
                              {memberReady ? (
                                <>
                                  <CheckCircle2 size={12} />
                                  Ready
                                </>
                              ) : (
                                <>
                                  <AlertCircle size={12} />
                                  Reg & Roll needed
                                </>
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                      {!isLocked && form.members.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMember(index)}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition-colors dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 "
                          title="Remove member"
                          aria-label={`Remove member ${index + 1}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>

                    <div className="submission-member-grid">
                      <Field label="Full name" required={index === 0}>
                        <IconInput
                          icon={UserRound}
                          value={member.name}
                          onChange={(event) => updateMember(index, 'name', event.target.value)}
                          placeholder="Full name"
                          disabled={saving || isLocked}
                        />
                      </Field>

                      <Field label="Registration number">
                        <IconInput
                          icon={Hash}
                          value={member.registration_no}
                          onChange={(event) => updateMember(index, 'registration_no', event.target.value)}
                          placeholder="Registration no."
                          disabled={saving || isLocked}
                        />
                      </Field>

                      <Field label="Roll number">
                        <IconInput
                          icon={BadgeCheck}
                          value={member.roll_no}
                          onChange={(event) => updateMember(index, 'roll_no', event.target.value)}
                          placeholder="Roll no."
                          disabled={saving || isLocked}
                        />
                      </Field>

                      <Field label="Email address">
                        <IconInput
                          icon={Mail}
                          type="email"
                          value={member.email}
                          onChange={(event) => updateMember(index, 'email', event.target.value)}
                          placeholder="Student email"
                          disabled={saving || isLocked}
                        />
                      </Field>

                      <Field label="Phone number">
                        <IconInput
                          icon={Phone}
                          type="tel"
                          value={member.phone}
                          onChange={(event) => updateMember(index, 'phone', event.target.value)}
                          placeholder="Phone number"
                          disabled={saving || isLocked}
                        />
                      </Field>

                      <Field label="Branch">
                        <IconInput
                          icon={BookOpen}
                          value={member.branch}
                          onChange={(event) => updateMember(index, 'branch', event.target.value)}
                          placeholder="e.g. CSE"
                          disabled={saving || isLocked}
                        />
                      </Field>

                      <Field label="Semester">
                        <IconSelect
                          icon={GraduationCap}
                          value={member.semester}
                          onChange={(event) => updateMember(index, 'semester', event.target.value)}
                          disabled={saving || isLocked}
                        >
                          <option value="">Select semester</option>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                            <option key={sem} value={String(sem)}>
                              Semester {sem}
                            </option>
                          ))}
                        </IconSelect>
                      </Field>

                      <MemberRoleSelect
                        value={member.role}
                        onChange={(role) => updateMember(index, 'role', role)}
                        disabled={saving || isLocked}
                        memberNumber={index + 1}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 02: Project Overview */}
          <section id="section-overview" className={cn(card, 'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6')}>
            <SectionHeading
              icon={FolderKanban}
              title="Project overview"
              description="Describe the problem, objectives and technical approach."
              number="02"
              tone="violet"
            />

            <div className="space-y-4 sm:space-y-5">
              <Field label="Project title" required meta={`${form.project_title.length}/200`}>
                <IconInput
                  icon={Sparkles}
                  value={form.project_title}
                  onChange={(event) => updateField('project_title', event.target.value)}
                  placeholder="Enter your project title"
                  maxLength={200}
                  disabled={saving || isLocked}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                <Field label="Project domain">
                  <IconInput
                    icon={Compass}
                    value={form.project_domain}
                    onChange={(event) => updateField('project_domain', event.target.value)}
                    placeholder="Web development, AI/ML, IoT"
                    disabled={saving || isLocked}
                  />
                </Field>

                <Field label="Project type">
                  <IconSelect
                    icon={Tag}
                    value={form.project_type}
                    onChange={(event) => updateField('project_type', event.target.value)}
                    disabled={saving || isLocked}
                  >
                    <option>Major Project</option>
                    <option>Minor Project</option>
                    <option>Research Project</option>
                    <option>Prototype</option>
                    <option>Course Project</option>
                  </IconSelect>
                </Field>

                <Field label="Project start date">
                  <IconInput
                    icon={CalendarDays}
                    type="date"
                    value={form.start_date}
                    onChange={(event) => updateField('start_date', event.target.value)}
                    disabled={saving || isLocked}
                  />
                </Field>

                <Field label="Technology stack">
                  <IconInput
                    icon={Code2}
                    value={form.technologies}
                    onChange={(event) => updateField('technologies', event.target.value)}
                    placeholder="React, Node.js, PostgreSQL"
                    disabled={saving || isLocked}
                  />
                </Field>
              </div>

              {techTags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700/60 dark:bg-zinc-800/60 sm:px-3.5 sm:py-2.5">
                  <span className={cn('mr-1 hidden text-xs font-medium sm:inline', muted)}>
                    Stack tags:
                  </span>
                  {techTags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      {tag}
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => removeTechTag(tag)}
                          className="ml-0.5 rounded-full p-0.5 text-zinc-400 transition-colors "
                          aria-label={`Remove ${tag}`}
                        >
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              )}

              <Field
                label="Project summary"
                icon={FileText}
                meta={`${form.project_summary.trim() ? form.project_summary.trim().split(/\s+/).length : 0} words`}
              >
                <textarea
                  className={textArea}
                  value={form.project_summary}
                  onChange={(event) => updateField('project_summary', event.target.value)}
                  placeholder="Summarize your project and what it aims to achieve..."
                  disabled={saving || isLocked}
                />
              </Field>

              <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
                <Field label="Problem statement" icon={Target} meta={`${form.problem_statement.length} chars`}>
                  <textarea
                    className={textArea}
                    value={form.problem_statement}
                    onChange={(event) => updateField('problem_statement', event.target.value)}
                    placeholder="What problem are you solving, and why does it matter?"
                    disabled={saving || isLocked}
                  />
                </Field>

                <Field label="Objectives" icon={CheckSquare} meta={`${form.objectives.length} chars`}>
                  <textarea
                    className={textArea}
                    value={form.objectives}
                    onChange={(event) => updateField('objectives', event.target.value)}
                    placeholder="List the main goals of your project..."
                    disabled={saving || isLocked}
                  />
                </Field>

                <Field label="Methodology" icon={Workflow} meta={`${form.methodology.length} chars`}>
                  <textarea
                    className={textArea}
                    value={form.methodology}
                    onChange={(event) => updateField('methodology', event.target.value)}
                    placeholder="Explain your approach, tools and implementation plan..."
                    disabled={saving || isLocked}
                  />
                </Field>

                <Field label="Expected outcome" icon={Award} meta={`${form.expected_outcome.length} chars`}>
                  <textarea
                    className={textArea}
                    value={form.expected_outcome}
                    onChange={(event) => updateField('expected_outcome', event.target.value)}
                    placeholder="Describe the expected results or deliverables..."
                    disabled={saving || isLocked}
                  />
                </Field>
              </div>
            </div>
          </section>

          {/* 03: Faculty and Department */}
          <section id="section-faculty" className={cn(card, 'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6')}>
            <SectionHeading
              icon={GraduationCap}
              title="Faculty and department"
              description="Add your academic department and project supervisor."
              number="03"
              tone="emerald"
            />

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field label="Faculty supervisor">
                <IconInput
                  icon={UserCheck}
                  value={form.faculty_name}
                  onChange={(event) => updateField('faculty_name', event.target.value)}
                  placeholder="Supervisor name"
                  disabled={saving || isLocked}
                />
              </Field>

              <Field label="Department">
                <IconInput
                  icon={Building2}
                  value={form.department}
                  onChange={(event) => updateField('department', event.target.value)}
                  placeholder="e.g. Computer Science and Engineering"
                  disabled={saving || isLocked}
                />
              </Field>
            </div>
          </section>

          {/* 04: Project Links */}
          <section id="section-links" className={cn(card, 'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6')}>
            <SectionHeading
              icon={Globe}
              title="Project links"
              description="Provide links to your source code, live demo and professional profile."
              number="04"
              tone="orange"
            />

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              <Field label="GitHub repository">
                <IconInput
                  icon={CodeRepoIcon}
                  type="url"
                  value={form.github_url}
                  onChange={(event) => updateField('github_url', event.target.value)}
                  placeholder="https://github.com/username/project"
                  disabled={saving || isLocked}
                  endAdornment={
                    form.github_url.trim() ? (
                      <>
                        <button
                          type="button"
                          onClick={() => copyLinkToClipboard('github', form.github_url)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors dark:text-zinc-400 "
                          title="Copy GitHub URL"
                        >
                          {copiedLinkKey === 'github' ? (
                            <Check size={15} className="text-zinc-600 dark:text-zinc-400" />
                          ) : (
                            <Copy size={15} />
                          )}
                        </button>
                        <a
                          href={form.github_url.trim()}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors dark:text-zinc-400 "
                          title="Open GitHub link"
                        >
                          <ExternalLink size={15} />
                        </a>
                      </>
                    ) : null
                  }
                />
              </Field>

              <Field label="Live demo">
                <IconInput
                  icon={Globe}
                  type="url"
                  value={form.demo_url}
                  onChange={(event) => updateField('demo_url', event.target.value)}
                  placeholder="https://your-project.com"
                  disabled={saving || isLocked}
                  endAdornment={
                    form.demo_url.trim() ? (
                      <>
                        <button
                          type="button"
                          onClick={() => copyLinkToClipboard('demo', form.demo_url)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors dark:text-zinc-400 "
                          title="Copy Demo URL"
                        >
                          {copiedLinkKey === 'demo' ? (
                            <Check size={15} className="text-zinc-600 dark:text-zinc-400" />
                          ) : (
                            <Copy size={15} />
                          )}
                        </button>
                        <a
                          href={form.demo_url.trim()}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors dark:text-zinc-400 "
                          title="Open Live Demo"
                        >
                          <ExternalLink size={15} />
                        </a>
                      </>
                    ) : null
                  }
                />
              </Field>

              <Field label="LinkedIn profile">
                <IconInput
                  icon={ProfileIcon}
                  type="url"
                  value={form.linkedin_url}
                  onChange={(event) => updateField('linkedin_url', event.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  disabled={saving || isLocked}
                  endAdornment={
                    form.linkedin_url.trim() ? (
                      <>
                        <button
                          type="button"
                          onClick={() => copyLinkToClipboard('linkedin', form.linkedin_url)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors dark:text-zinc-400 "
                          title="Copy LinkedIn URL"
                        >
                          {copiedLinkKey === 'linkedin' ? (
                            <Check size={15} className="text-zinc-600 dark:text-zinc-400" />
                          ) : (
                            <Copy size={15} />
                          )}
                        </button>
                        <a
                          href={form.linkedin_url.trim()}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors dark:text-zinc-400 "
                          title="Open LinkedIn profile"
                        >
                          <ExternalLink size={15} />
                        </a>
                      </>
                    ) : null
                  }
                />
              </Field>
            </div>
          </section>

          {/* 05: Project Presentation */}
          <section id="section-ppt" className={cn(card, 'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6')}>
            <SectionHeading
              icon={Upload}
              title="Project presentation"
              description="Upload or drag & drop the presentation faculty will use to review your project."
              number="05"
              tone="amber"
            />

            <div
              onDragOver={(e) => {
                if (isLocked || uploading || saving) return;
                e.preventDefault();
                setPptDragging(true);
              }}
              onDragLeave={() => setPptDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setPptDragging(false);
                if (isLocked || uploading || saving) return;
                const dropped = e.dataTransfer?.files?.[0];
                if (dropped) uploadPptFile(dropped);
              }}
              className={cn(
                'submission-panel border border-dashed p-3.5 transition-colors sm:p-5',
                pptDragging
                  ? 'border-zinc-400 bg-zinc-100 dark:border-zinc-500 dark:bg-zinc-700'
                  : 'border-zinc-300 bg-zinc-50/70 dark:border-zinc-700 dark:bg-zinc-800/50',
              )}
            >
              <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="flex min-w-0 items-center gap-3 sm:items-start sm:gap-3.5">
                  <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
                    {pptName ? (
                      <FileCheck2 size={20} className="text-zinc-600 dark:text-zinc-400" />
                    ) : (
                      <FileText size={20} className="text-zinc-600 dark:text-zinc-400" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-bold text-zinc-950 dark:text-white">
                      {pptName || 'No presentation uploaded'}
                    </p>

                    {pptName && (
                      <p className={cn('mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-5', muted)}>
                        {pptExt && (
                          <span className="rounded bg-zinc-200/80 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                            {pptExt}
                          </span>
                        )}
                        {pptSize !== null && <span>{formatFileSize(pptSize)}</span>}
                        {pptUploadedAt && (
                          <span className="hidden sm:inline">Uploaded {formatDate(pptUploadedAt)}</span>
                        )}
                      </p>
                    )}

                    <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                      <span>PDF, PPT or PPTX</span>
                      <span className="hidden sm:inline"> · Drag & drop here or choose your final presentation</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 sm:shrink-0">
                  <label
                    className={cn(
                      secondaryButton,
                      'flex-1 sm:flex-initial',
                      isLocked || uploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                    )}
                  >
                    {uploading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : pptName ? (
                      <RefreshCw size={16} />
                    ) : (
                      <Upload size={16} />
                    )}
                    {uploading ? 'Uploading...' : pptName ? 'Replace' : 'Choose file'}
                    <input
                      type="file"
                      className="hidden"
                      accept=".ppt,.pptx,.pdf"
                      onChange={onPpt}
                      disabled={isLocked || uploading || saving}
                    />
                  </label>

                  {pptUrl && pptName && (
                    <a
                      href={pptUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(secondaryButton, 'flex-1 sm:flex-initial')}
                      title="View / Download"
                    >
                      <Eye size={16} />
                      View
                    </a>
                  )}

                  {pptName && !isLocked && (
                    <button
                      type="button"
                      onClick={() => setShowDeletePpt(true)}
                      disabled={deleting || uploading || !submissionId}
                      className={cn(dangerButton, 'flex-1 sm:flex-initial')}
                      title={submissionId ? 'Delete presentation' : 'Submission ID missing — refresh the page'}
                    >
                      {deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                      Delete
                    </button>
                  )}
                </div>
              </div>

              {pptName && !pptUrl && (
                <div className="submission-panel mt-3 flex items-start gap-2 border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 sm:mt-4">
                  <FileWarning size={15} className="mt-0.5 shrink-0" />
                  <span>File name stored but download URL not returned by the API.</span>
                </div>
              )}
            </div>
          </section>

          {/* 06: Supporting Project Files */}
          <section id="section-files" className={cn(card, 'scroll-mt-16 p-4 sm:scroll-mt-20 sm:p-6')}>
            <SectionHeading
              icon={FileCode2}
              title="Project files & resources"
              description="Upload supporting documents, source code, screenshots, videos, and other project files."
              number="06"
              tone="violet"
              action={
                projectFiles.length > 0 ? (
                  <button
                    type="button"
                    onClick={downloadAllProjectFiles}
                    disabled={downloadingZip}
                    className={secondaryButton}
                  >
                    {downloadingZip ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Archive size={16} />
                    )}
                    <span>{downloadingZip ? 'ZIP...' : `ZIP (${projectFiles.length})`}</span>
                  </button>
                ) : null
              }
            />

            <div
              onDragOver={(e) => {
                if (isLocked || uploading || saving) return;
                e.preventDefault();
                setFilesDragging(true);
              }}
              onDragLeave={() => setFilesDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setFilesDragging(false);
                if (isLocked || uploading || saving) return;
                const dropped = Array.from(e.dataTransfer?.files || []);
                if (dropped.length) uploadProjectFilesList(dropped);
              }}
              className={cn(
                'submission-panel border border-dashed p-3.5 transition-colors sm:p-5',
                filesDragging
                  ? 'border-zinc-400 bg-zinc-100 dark:border-zinc-500 dark:bg-zinc-700'
                  : 'border-zinc-300 bg-zinc-50/70 dark:border-zinc-700 dark:bg-zinc-800/50',
              )}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 sm:gap-3.5">
                  <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11')}>
                    <UploadCloud size={20} className="text-zinc-600 dark:text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-950 dark:text-white">
                      Supporting project files
                    </p>
                    <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                      <span>Up to 50 MB per file</span>
                      <span className="hidden sm:inline"> · Drag & drop files here or select multiple files</span>
                    </p>
                  </div>
                </div>
                <label
                  className={cn(
                    secondaryButton,
                    'w-full sm:w-auto',
                    isLocked || uploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                  )}
                >
                  {uploading ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
                  {uploading ? 'Uploading...' : 'Add files'}
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    accept=".ppt,.pptx,.pdf,.doc,.docx,.xls,.xlsx,.csv,.zip,.png,.jpg,.jpeg,.webp,.gif,.txt,.md,.cpp,.c,.h,.hpp,.js,.jsx,.ts,.tsx,.py,.java,.html,.css,.json,.xml,.sql,.mp4,.webm,.mp3,.wav"
                    onChange={onProjectFiles}
                    disabled={isLocked || uploading || saving}
                  />
                </label>
              </div>
            </div>

            {projectFiles.length > 0 ? (
              <div className="mt-3.5 space-y-2.5 sm:mt-4">
                {projectFiles.map((file) => {
                  const fileId = getProjectFileId(file);
                  const fileName = getProjectFileName(file);
                  const fileExt = getFileExtension(fileName);
                  const fileSize = file?.size_bytes ?? file?.size ?? file?.file_size;
                  const { Icon: TypeIcon, tone: fileTone } = getFileVisualMeta(fileExt);
                  return (
                    <div
                      key={String(fileId)}
                      className="submission-panel flex flex-col gap-3 border border-zinc-200 bg-zinc-50/50 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/40 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className={cn(iconBox, 'h-10 w-10')}>
                          <TypeIcon size={18} className={ICON_TONE[fileTone]} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-semibold text-zinc-950 dark:text-white">
                            {fileName}
                          </p>
                          <p className={cn('mt-0.5 text-xs', muted)}>
                            {fileExt ? fileExt.toUpperCase() : 'FILE'}
                            {fileSize ? ` · ${formatFileSize(Number(fileSize))}` : ''}
                            {file?.created_at || file?.uploaded_at ? (
                              <span className="hidden sm:inline">
                                {' '}
                                · Uploaded {formatDate(file.created_at || file.uploaded_at)}
                              </span>
                            ) : (
                              ''
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {isPreviewableFile(file) && (
                          <button
                            type="button"
                            onClick={() => setPreviewFile(file)}
                            className={cn(secondaryButton, 'flex-1 sm:flex-initial')}
                          >
                            <Eye size={15} /> Preview
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => downloadProjectFile(file)}
                          className={cn(secondaryButton, 'flex-1 sm:flex-initial')}
                        >
                          <Download size={15} /> Download
                        </button>
                        {!isLocked && (
                          <button
                            type="button"
                            onClick={() => deleteProjectFile(file)}
                            disabled={deletingFileId === fileId || uploading}
                            className={cn(dangerButton, 'flex-1 sm:flex-initial')}
                          >
                            {deletingFileId === fileId ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <Trash2 size={15} />
                            )}
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className={cn(
                  'submission-panel mt-4 hidden border border-dashed border-zinc-200 px-4 py-8 text-center text-sm dark:border-zinc-700/60 sm:block',
                  muted,
                )}
              >
                <FolderKanban size={22} className="mx-auto mb-2 opacity-60" />
                No additional project files uploaded yet.
              </div>
            )}
          </section>

          {/* Reset Form Section */}
          {!isLocked && (
            <section className={cn(card, 'p-4 sm:p-6')}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn(iconBox, 'h-10 w-10 text-zinc-600 dark:text-zinc-400')}>
                    <RotateCcw size={18} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-zinc-950 dark:text-white">Reset form</h2>
                    <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                      Discard your unsaved changes and reload the last saved version.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  disabled={saving || uploading}
                  className={cn(dangerButton, 'w-full shrink-0 sm:w-auto')}
                >
                  <RotateCcw size={16} />
                  Reset form
                </button>
              </div>
            </section>
          )}

          {/* 07: Review & Submit */}
          <section
            id="section-review"
            className={cn(card, 'scroll-mt-16 overflow-hidden sm:scroll-mt-20')}
          >
            <div className="p-4 sm:p-6">
              <SectionHeading
                icon={ShieldCheck}
                title="Review and submit"
                description="Check your project information before sending it to faculty."
                number="07"
                tone="emerald"
              />

              {!isAccepted && !isLocked && (
                <div className="mb-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {submitChecklist.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      data-square-btn
                      onClick={() => scrollToSection(item.sectionId)}
                      className="submission-panel flex items-center gap-2.5 border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 text-left text-xs font-semibold text-zinc-700 transition-colors dark:border-zinc-700/60 dark:bg-zinc-800/60 dark:text-zinc-200 "
                    >
                      {item.done ? (
                        <CheckCircle2 size={16} className="shrink-0 text-zinc-600 dark:text-zinc-400" />
                      ) : (
                        <AlertCircle size={16} className="shrink-0 text-zinc-600 dark:text-zinc-400" />
                      )}
                      <span className="min-w-0 flex-1 leading-4">{item.label}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="submission-panel flex items-start gap-3 border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-800/60">
                <AlertCircle size={17} className={cn('mt-0.5 shrink-0', muted)} />
                <p className={cn('text-sm leading-6', muted)}>
                  {isAccepted
                    ? 'Faculty approved this submission.'
                    : canReviseRejectedSubmission
                      ? 'Update the project using the faculty feedback, then resubmit it.'
                      : teamReadOnly
                        ? 'The teammate who submitted the project manages updates.'
                        : isLocked
                          ? 'Your submitted project is with faculty for review.'
                          : 'Check your team information and presentation before sending the project to faculty.'}
                </p>
              </div>
            </div>

            <div
              aria-label="Submission actions"
              className="fixed inset-x-0 bottom-[calc(5.1rem+env(safe-area-inset-bottom))] z-30 border-t border-zinc-200 bg-white/95 p-3 backdrop-blur-md dark:border-zinc-700/60 dark:bg-zinc-900/95 sm:static sm:bg-zinc-50/60 sm:p-6 sm:backdrop-blur-none sm:dark:bg-zinc-800/40"
            >
              {isAccepted ? (
                <div className="flex justify-center sm:justify-end">
                  <span className="inline-flex items-center gap-2 rounded-full bg-zinc-50 px-4 py-2 text-sm font-semibold text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-300">
                    <BadgeCheck size={16} className={ICON_TONE.emerald} />
                    Accepted
                  </span>
                </div>
              ) : ((isRejected || isSubmitted) && (isLocked || teamReadOnly)) ? (
                <div className="flex justify-center sm:justify-end">
                  <StatusBadge status={statusInfo} />
                </div>
              ) : (
                <div className="relative mx-auto w-full max-w-lg sm:mr-0 sm:max-w-md">
                  {showSubmitConfirm && (
                    <div
                      id="submit-confirmation"
                      role="group"
                      aria-label={canResubmit ? 'Confirm resubmission' : 'Confirm submission'}
                      className="absolute inset-x-0 bottom-full z-10 mb-3 grid gap-3 rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-xl dark:border-zinc-700 dark:bg-zinc-900 sm:grid-cols-[1fr_auto] sm:items-center sm:p-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                          {canResubmit ? 'Resubmit to faculty?' : 'Submit to faculty?'}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          Send this version for faculty review.
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button type="button" onClick={() => setShowSubmitConfirm(false)}
                          className="min-h-11 rounded-xl border border-zinc-200 px-3 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">
                          No
                        </button>
                        <button type="button" onClick={confirmSubmit} disabled={saving || uploading || isLocked}
                          className="min-h-11 whitespace-nowrap rounded-xl bg-zinc-900 px-3 text-sm font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900">
                          Yes, submit
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] items-stretch gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowSubmitConfirm(false);
                        void save(false);
                      }}
                      disabled={saving || uploading || isLocked}
                      className={cn(secondaryButton, 'min-h-12 min-w-0 justify-center px-2.5 text-center text-xs sm:text-sm')}
                    >
                      <Save size={16} className="shrink-0" />
                      <span>Save Draft</span>
                    </button>
                    <button
                      type="button"
                      onClick={openSubmitConfirm}
                      disabled={saving || uploading || isLocked}
                      aria-expanded={showSubmitConfirm}
                      aria-controls={showSubmitConfirm ? 'submit-confirmation' : undefined}
                      className={cn(primaryButton, 'min-h-12 min-w-0 gap-1.5 px-2.5 text-center text-xs leading-tight sm:text-sm')}
                    >
                      {saving ? (
                        <Loader2 size={16} className="shrink-0 animate-spin" />
                      ) : (
                        <SendHorizonal size={16} className="shrink-0" />
                      )}
                      <span>{canResubmit ? 'Resubmit to Faculty' : 'Submit to Faculty'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* -------------------------------------------------------
         Modals
      ------------------------------------------------------- */}

      {previewFile && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/75 p-2.5 backdrop-blur-[2px] sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${getProjectFileName(previewFile)}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreviewFile(null);
          }}
        >
          <div className={cn(card, 'flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden shadow-2xl')}>
            <div className="flex items-center justify-between gap-2.5 border-b border-zinc-200 px-3.5 py-2.5 dark:border-zinc-700/60 sm:px-5 sm:py-3">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold text-zinc-950 dark:text-white">
                  {getProjectFileName(previewFile)}
                </h2>
                <p className={cn('mt-0.5 hidden text-xs sm:block', muted)}>File preview</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => downloadProjectFile(previewFile)} className={secondaryButton}>
                  <Download size={15} />
                  <span className="hidden sm:inline">Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  className={secondaryButton}
                  aria-label="Close preview"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-auto bg-zinc-100 p-2 dark:bg-zinc-950 sm:p-4">
              {(() => {
                const ext = getFileExtension(getProjectFileName(previewFile));
                const url = getProjectFileUrl(previewFile);
                if (!url) {
                  return (
                    <div className={cn('p-8 text-center text-sm', muted)}>
                      Preview URL is not available. Use Download if the API provides a download link.
                    </div>
                  );
                }
                if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) {
                  return (
                    <img
                      src={url}
                      alt={getProjectFileName(previewFile)}
                      className="mx-auto max-h-[72dvh] max-w-full rounded-xl object-contain"
                    />
                  );
                }
                if (['pdf', 'txt', 'md', 'json', 'html'].includes(ext)) {
                  return (
                    <iframe
                      src={url}
                      title={`Preview ${getProjectFileName(previewFile)}`}
                      className="h-[72dvh] w-full rounded-xl border border-zinc-200 bg-white dark:border-zinc-700"
                    />
                  );
                }
                return (
                  <div className={cn('p-8 text-center text-sm', muted)}>
                    Preview is not supported for this file type. Download the file to open it.
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      <Modal
        open={showDeletePpt}
        onClose={() => setShowDeletePpt(false)}
        title="Delete presentation?"
        description="This will permanently remove the uploaded file. You can upload a new one anytime before the deadline."
        icon={AlertTriangle}
        tone="danger"
        footer={
          <>
            <button type="button" onClick={() => setShowDeletePpt(false)} className={secondaryButton}>
              Cancel
            </button>
            <button type="button" onClick={deletePpt} className={dangerButton}>
              <Trash2 size={16} />
              Delete
            </button>
          </>
        }
      />

      <Modal
        open={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        title="Reset form?"
        description="All your unsaved changes will be lost. The form will reload from the last saved version."
        icon={RotateCcw}
        tone="warning"
        footer={
          <>
            <button type="button" onClick={() => setShowResetConfirm(false)} className={secondaryButton}>
              Cancel
            </button>
            <button type="button" onClick={resetForm} className={dangerButton}>
              <RotateCcw size={16} />
              Reset
            </button>
          </>
        }
      />
    </div>
  );
}
