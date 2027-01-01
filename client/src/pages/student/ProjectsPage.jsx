/* Projects page — professional mobile-first design matching Invitation / Notifications / Profile pages.
   - Circular/rounded cards & controls
   - Custom rounded dropdowns (no native mobile blue select popup)
   - Compact desktop metric strip; no duplicate mobile statistics
   - Anchored scrollable filter popover on every viewport
   - Constant semantic color pattern across status overview, badges, cards & progress bars
*/
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';
import { useProjectJoinRequests } from '../../lib/projectJoinRequests';
import { PROJECT_TYPES } from '../../schemas/project';
import { formatDate, cn } from '../../lib/utils';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import RunningRabbit, { RabbitRefreshButton } from '../../components/ui/RunningRabbit';

/* -------------------------------------------------------
   Solid-Filled Geometric Icons
------------------------------------------------------- */

const PROJECT_ICON_BASE = '/researchFlowIcons';

function solidIcon(file, path, rule = 'evenodd') {
  return function SolidIcon({ size = 16, className, style, ...props }) {
    const [status, setStatus] = useState('loading');
    const loaded = status === 'loaded';
    return (
      <span
        className={cn('rf-project-glyph shrink-0', className)}
        aria-hidden="true"
        {...props}
        style={{ display: 'inline-grid', width: size, height: size, gridTemplate: '100% / 100%', verticalAlign: 'middle', ...style }}
      >
        {status !== 'error' && (
          <img
            className="rf-project-png"
            src={`${PROJECT_ICON_BASE}/${file}`}
            alt=""
            width={size}
            height={size}
            draggable={false}
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            style={{
              gridArea: '1 / 1', width: '100%', height: '100%',
              objectFit: 'contain', transform: 'scale(1.16)',
              visibility: loaded ? 'visible' : 'hidden',
              pointerEvents: 'none',
            }}
          />
        )}
        {!loaded && (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="currentColor"
            focusable="false"
            aria-hidden="true"
            style={{ gridArea: '1 / 1', pointerEvents: 'none' }}
          >
            <path fillRule={rule} clipRule={rule} d={path} />
          </svg>
        )}
      </span>
    );
  };
}

const ProjectNewIcon = solidIcon('rf-project-new.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm7 6.25a1 1 0 0 1 1 1v1.75h1.75a1 1 0 1 1 0 2H13v1.75a1 1 0 1 1-2 0V14.5H9.25a1 1 0 1 1 0-2H11v-1.75a1 1 0 0 1 1-1Z');
const Hash = solidIcon('rf-hash.png', 'M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z');
const FolderKanban = solidIcon('rf-projects.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const ArrowUpRight = solidIcon('rf-arrow-up-right.png', 'M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const Copy = solidIcon('rf-copy.png', 'M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z');
const Check = solidIcon('rf-check.png', 'M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const ReviewIcon = solidIcon('rf-review.png', 'M8 3h8a1.5 1.5 0 0 1 1.5 1.5V5h1.25A2.75 2.75 0 0 1 21.5 7.75v12A2.75 2.75 0 0 1 18.75 22H5.25A2.75 2.75 0 0 1 2.5 19.75v-12A2.75 2.75 0 0 1 5.25 5H6.5v-.5A1.5 1.5 0 0 1 8 3Zm.5 2v2h7V5h-7Zm7.85 5.75a1 1 0 0 0-1.42 0l-4.05 4.05-1.9-1.9a1 1 0 1 0-1.41 1.42l2.6 2.61a1 1 0 0 0 1.42 0l4.76-4.76a1 1 0 0 0 0-1.42Z');
const CheckCircle2 = solidIcon('rf-check-circle.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const AlertCircle = solidIcon('rf-alert.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm1.1 5.05a1.1 1.1 0 0 0-2.2 0v4.4a1.1 1.1 0 0 0 2.2 0V7.3Zm-.1 9.55a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const AlertTriangle = solidIcon('rf-warning.png', 'M10.27 3.75a2 2 0 0 1 3.46 0l8 14a2 2 0 0 1-1.73 3H4a2 2 0 0 1-1.73-3l8-14ZM12 8.25a1.1 1.1 0 0 0-1.1 1.1v3.9a1.1 1.1 0 0 0 2.2 0v-3.9a1.1 1.1 0 0 0-1.1-1.1Zm0 7.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z');
const FileEdit = solidIcon('rf-project-draft.png', 'M4 2h10l5 5v3h-3V8h-4V4H6v16h3v2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm13 9 4 4-6 6-5 1 1-5Zm2-2 1-1 4 4-1 1Z');
const Send = solidIcon('rf-status-submitted.png', 'M2 3 23 12 2 21l2-7 11-2L4 10z');
const Users = solidIcon('rf-users.png', 'M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z');
const StatusOverviewIcon = solidIcon('rf-status-overview.png', 'M11 2.25A9.75 9.75 0 1 0 21.75 13H15.9A4.15 4.15 0 1 1 11 8.1V2.25Zm2 0V11h8.75A9.75 9.75 0 0 0 13 2.25ZM13 4.9a7.2 7.2 0 0 1 5.9 5.9H13V4.9Z');
const Search = solidIcon('rf-search.png', 'M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z');
const Filter = solidIcon('rf-sliders.png', 'M3.25 5.5A1.25 1.25 0 0 1 4.5 4.25h15a1.25 1.25 0 0 1 .96 2.05l-5.71 6.85v4.88c0 .48-.27.92-.7 1.13l-2.75 1.38a1.25 1.25 0 0 1-1.8-1.12v-6.27L3.54 6.3a1.25 1.25 0 0 1-.29-.8Z');
const CalendarDays = solidIcon('rf-calendar.png', 'M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z');
const GraduationCap = solidIcon('rf-graduation-cap.png', 'M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z');
const FolderOpen = solidIcon('rf-projects.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const X = solidIcon('rf-close.png', 'M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z');
const ChevronRight = solidIcon('rf-chevron-right.png', 'M8 3l9 9-9 9-2-2 7-7-7-7Z');
const ChevronDown = solidIcon('rf-chevron-down.png', 'M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
const BriefcaseBusiness = solidIcon('rf-project-type.png', 'M9 2h6a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3V4a2 2 0 0 1 2-2Zm0 2v2h6V4ZM4 12v2h7v2h2v-2h7v-2Z');
const Trash2 = solidIcon('rf-trash.png', 'M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z');
const RefreshCw = solidIcon('rf-refresh.png', 'M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z');
const LayoutGrid = solidIcon('rf-view-grid.png', 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z');
const List = solidIcon('rf-view-list.png', 'M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z');
const Lock = solidIcon('rf-lock.png', 'M7 9V6a5 5 0 1 1 10 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm2 0h6V6a3 3 0 1 0-6 0Zm3 4a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7Z');
const Flag = solidIcon('rf-deadline.png', 'M3 2h2v2h16l-3 5 3 5H5v8H3Z');

const PendingIcon = solidIcon('rf-status-pending.png', 'M6 2.5h12a1.15 1.15 0 0 1 .2 2.28v.97c0 2.7-1.35 4.64-3.66 6.25 2.31 1.61 3.66 3.55 3.66 6.25v.97A1.15 1.15 0 0 1 18 21.5H6a1.15 1.15 0 0 1-.2-2.28v-.97c0-2.7 1.35-4.64 3.66-6.25C7.15 10.39 5.8 8.45 5.8 5.75v-.97A1.15 1.15 0 0 1 6 2.5Zm1.9 3.25c0 1.65.85 2.95 2.55 4.15L12 11l1.55-1.1c1.7-1.2 2.55-2.5 2.55-4.15v-1H7.9v1Zm.25 12.55v.95h7.7v-.95c0-1.35-.85-2.6-2.25-3.6L12 13.6l-1.6 1.1c-1.4 1-2.25 2.25-2.25 3.6Z');
const ChangesRequestedIcon = solidIcon('rf-status-changes.png', 'M4.75 3.25h9.5L19 8v2.5h-2V9h-4.75V5.25h-7v13.5h4v2h-4.5A2.5 2.5 0 0 1 2.25 18.25V5.75a2.5 2.5 0 0 1 2.5-2.5ZM15.35 13a4.7 4.7 0 0 1 5.25 1.05V12.5a.9.9 0 0 1 1.8 0v4.2h-4.2a.9.9 0 0 1 0-1.8h1.05a2.95 2.95 0 0 0-4.23 4.08 2.95 2.95 0 0 0 4.65-.78.9.9 0 0 1 1.62.78 4.75 4.75 0 1 1-5.94-5.98Z');
const DeclinedIcon = solidIcon('rf-status-declined.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm3.54 6.22a1 1 0 0 0-1.42 0L12 10.59 9.88 8.47a1 1 0 0 0-1.42 1.42L10.59 12l-2.13 2.12a1 1 0 1 0 1.42 1.42L12 13.41l2.12 2.13a1 1 0 0 0 1.42-1.42L13.41 12l2.13-2.12a1 1 0 0 0 0-1.41Z');
const ArchiveIcon = solidIcon('rf-archive.png', 'M4 3h16a2 2 0 0 1 2 2v3H2V5a2 2 0 0 1 2-2Zm-.5 7h17v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9ZM9 13a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2H9Z');
const SaveIcon = solidIcon('rf-save.png', 'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm1 2v5h10V5H6Zm1 9v5h10v-5H7Z');

/* -------------------------------------------------------
   Layout styles — circular, mobile-first, container-query
------------------------------------------------------- */

const layoutStyles = `
  /* Shared PNG icons use the same semantic tones as other workspace pages. */
  .rf-project-glyph > .rf-project-png {
    filter: var(--rf-project-image-tone, grayscale(1) contrast(.65) brightness(1.15));
  }
  .dark .rf-project-glyph > .rf-project-png {
    filter: var(--rf-project-image-tone, grayscale(1) contrast(.65) brightness(1.9));
  }
  .rf-project-tone-empty, .rf-project-glyph.text-zinc-400 { --rf-project-image-tone: grayscale(1) contrast(.65) brightness(1.6); }
  .dark .rf-project-tone-empty, .dark .rf-project-glyph.text-zinc-400 { --rf-project-image-tone: grayscale(1) contrast(.65) brightness(1.45); }
  .rf-project-tone-sky, .rf-project-glyph.text-sky-600 { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.2) hue-rotate(157deg); }
  .rf-project-tone-indigo, .rf-project-glyph.text-violet-600 { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4) hue-rotate(193deg); }
  .rf-project-tone-emerald, .rf-project-glyph.text-emerald-600 { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(105deg); }
  .rf-project-tone-amber, .rf-project-glyph.text-amber-600 { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.7) hue-rotate(355deg); }
  .rf-project-tone-orange, .rf-project-glyph.text-orange-600 { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4) hue-rotate(350deg); }
  .rf-project-tone-rose, .rf-project-glyph.text-rose-600 { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4.2) hue-rotate(290deg); }
  .dark .rf-project-tone-sky, .dark .rf-project-glyph.text-sky-600 { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(157deg) brightness(1.75); }
  .dark .rf-project-tone-indigo, .dark .rf-project-glyph.text-violet-600 { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(193deg) brightness(1.8); }
  .dark .rf-project-tone-emerald, .dark .rf-project-glyph.text-emerald-600 { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(105deg) brightness(1.65); }
  .dark .rf-project-tone-amber, .dark .rf-project-glyph.text-amber-600 { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.4) hue-rotate(355deg) brightness(1.5); }
  .dark .rf-project-tone-orange, .dark .rf-project-glyph.text-orange-600 { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.7) hue-rotate(350deg) brightness(1.55); }
  .dark .rf-project-tone-rose, .dark .rf-project-glyph.text-rose-600 { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.8) hue-rotate(290deg) brightness(1.75); }
  .text-white > .rf-project-glyph > .rf-project-png,
  .dark .text-white > .rf-project-glyph > .rf-project-png {
    filter: brightness(0) invert(1);
  }

  .projects-page .text-emerald-700 > .rf-project-glyph,
  .projects-page .text-emerald-300 > .rf-project-glyph {
    --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(105deg);
  }
  .projects-page .text-rose-700 > .rf-project-glyph {
    --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4.2) hue-rotate(290deg);
  }
  .dark .projects-page .text-emerald-700 > .rf-project-glyph {
    --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(105deg) brightness(1.65);
  }
  .dark .projects-page .text-rose-700 > .rf-project-glyph {
    --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.8) hue-rotate(290deg) brightness(1.75);
  }

  .rf-project-tone-yellow { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.7) hue-rotate(7deg); }
  .dark .rf-project-tone-yellow { --rf-project-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.4) hue-rotate(7deg) brightness(1.6); }
  .projects-page .projects-metric-button,
  .projects-page .projects-metric-button:hover,
  .projects-page .projects-metric-button:active,
  .projects-page .projects-metric-button[aria-pressed="true"] {
    background: transparent;
    border: 0;
    box-shadow: none;
    -webkit-tap-highlight-color: transparent;
  }
  .projects-page .projects-metric-button:focus:not(:focus-visible) {
    outline: none;
    box-shadow: none;
  }

  .projects-page {
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: none;
    container: projects / inline-size;
    padding-block-start: 0.35rem;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-x: clip;
    overflow-wrap: break-word;
    word-break: normal;
  }

  .projects-page * { min-inline-size: 0; }

  /* Smooth natural-height collapses, with no document scroll lock. */
  .rf-project-collapse { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 300ms cubic-bezier(.22,1,.36,1), opacity 200ms ease; }
  .rf-project-collapse[data-expanded="true"] { grid-template-rows: 1fr; opacity: 1; }
  .rf-project-collapse-inner { min-height: 0; overflow: hidden; }
  .rf-project-height-inner { display: flow-root; min-width: 0; }
  .rf-project-height[data-animating="true"] { overflow: clip; }
  .rf-project-filter-popover[data-open="true"] { animation: rfProjectFilterIn 180ms cubic-bezier(.22,1,.36,1) both; }
  .rf-project-filter-popover[data-open="false"] { animation: rfProjectFilterOut 150ms ease both; pointer-events: none; }
  @keyframes rfProjectFilterIn { from { opacity: 0; transform: translateY(-4px) scale(.98); } to { opacity: 1; transform: none; } }
  @keyframes rfProjectFilterOut { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateY(-3px) scale(.985); } }
  .rf-project-filter-scroll { scrollbar-width: thin; scrollbar-color: #a1a1aa transparent; }
  .dark .rf-project-filter-scroll { scrollbar-color: #52525b transparent; }
  @media (prefers-reduced-motion: reduce) { .rf-project-filter-popover { animation: none !important; } }
  .rf-project-menu-enter { animation: rfProjectMenuEnter 160ms cubic-bezier(.22,1,.36,1) both; }
  @keyframes rfProjectMenuEnter { from { opacity: 0; transform: translateY(-3px) scale(.985); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .rf-project-menu-enter { animation: none; } }
  @media (prefers-reduced-motion: reduce) {
    .rf-project-collapse { transition: none !important; }
  }

  /* Circular / extra-rounded card system */
  .projects-page .projects-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .projects-page .projects-card { border-radius: 34px; }
  }
  .projects-panel { border-radius: 26px; }
  @media (min-width: 640px) {
    .projects-panel { border-radius: 30px; }
  }
  .projects-option { border-radius: 26px; }
  .projects-control { border-radius: 9999px; }
  .projects-icon { border-radius: 9999px; }
  .projects-pill { border-radius: 9999px; }

  .projects-page :is(button, a, input:not(.projects-search-input), select, textarea):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .projects-page .projects-search-input,
  .projects-page .projects-search-input:focus {
    border: 0;
    outline: none;
    box-shadow: none;
  }

  /* Shared ResearchFlow dashboard metric strip. */
  .projects-stats { display: none; }
  @media (min-width: 1024px) {
    .projects-stats { display: block; }
  }
  .projects-metric-scroll {
    max-inline-size: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-inline: contain;
    scrollbar-width: none;
  }
  .projects-metric-scroll::-webkit-scrollbar { display: none; }
  .projects-metric-track {
    display: grid;
    grid-template-columns: repeat(var(--metric-count), minmax(max-content, 1fr));
    min-inline-size: 100%;
    align-items: stretch;
  }
  .projects-metric-cell + .projects-metric-cell {
    border-inline-start: 1px solid #f0f0f2;
  }
  .dark .projects-metric-cell + .projects-metric-cell {
    border-inline-start-color: rgba(255,255,255,.075);
  }
  .projects-hero-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
    gap: 8px;
  }
  .projects-hero-actions > :last-child { grid-column: 1 / -1; }
  /* Reserve enough room for the shared Refreshing… label at narrow widths. */
  @container projects (max-width: 20rem) {
    .projects-hero-actions { grid-template-columns: minmax(0, 1fr); }
  }
  .projects-page .projects-rabbit-refresh[aria-busy="true"] {
    cursor: wait;
    opacity: 1;
  }
  @container projects (min-width: 46rem) {
    .projects-hero-actions { display: flex; width: auto; flex-wrap: wrap; }
  }
  .projects-card-actions > button { justify-content: center; text-align: center; }
  @media (max-width: 639px) {
    .projects-card-footer { display: grid; grid-template-columns: minmax(0, 1fr); }
    .projects-card-actions { width: 100%; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  /* The confirmation is portalled to body, so these tones also work outside projects-page. */
  .rf-project-danger-action .rf-project-glyph {
    --rf-project-image-tone: brightness(0) saturate(100%) invert(35%) sepia(88%) saturate(1390%) hue-rotate(316deg) brightness(104%) contrast(93%);
  }
  .dark .rf-project-danger-action .rf-project-glyph {
    --rf-project-image-tone: brightness(0) saturate(100%) invert(69%) sepia(58%) saturate(1225%) hue-rotate(302deg) brightness(105%) contrast(93%);
  }
  .rf-project-action[aria-busy="true"] { opacity: 1 !important; cursor: wait !important; }
  .rf-project-danger-action { --rf-project-action-rabbit-eye: #fff1f2; }
  .dark .rf-project-danger-action { --rf-project-action-rabbit-eye: #2a1821; }
  .rf-project-info-action { --rf-project-action-rabbit-eye: #f0f9ff; }
  .dark .rf-project-info-action { --rf-project-action-rabbit-eye: #192635; }

  .projects-grid,
  .projects-filters {
    grid-template-columns: minmax(0, 1fr);
  }

  @container projects (min-width: 38rem) {
    .projects-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .projects-filters { grid-template-columns: minmax(0, 1fr) minmax(10rem, 12rem) auto; }
  }
  @container projects (min-width: 60rem) {
    .projects-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  /* One matching ghost card on narrow screens, one per grid column otherwise. */
  .projects-ghost-grid > :nth-child(n+2) { display:none; }
  @container projects (min-width: 38rem) {
    .projects-ghost-grid > :nth-child(2) { display:flex; }
  }
  @container projects (min-width: 60rem) {
    .projects-ghost-grid > :nth-child(3) { display:flex; }
  }
  .projects-ghost-block {
    display:block;
    border-radius:9999px;
    background:#e7e7ea;
    animation:rfProjectsGhostPulse 1.65s ease-in-out infinite;
  }
  .dark .projects-ghost-block { background:#343438; }
  @keyframes rfProjectsGhostPulse {
    0%,100% { opacity:.65; }
    50% { opacity:1; }
  }

  /* Portal controls preserve the semantic action colors in both themes. */
  .rf-delete-confirm[aria-busy="true"] {
    opacity:1!important;
    cursor:wait!important;
  }
  .rf-edit-description {
    border-radius:18px;
    scrollbar-width:thin;
    scrollbar-color:#a1a1aa transparent;
  }
  .dark .rf-edit-description { scrollbar-color:#52525b transparent; }

  /* The shared rabbit gallops in place; its containing icon never travels. */
  .projects-loading-runner { --projects-rabbit-eye:#ffffff; }
  .dark .projects-loading-runner { --projects-rabbit-eye:#18181b; }
  .projects-show-more[aria-busy="true"] {
    cursor:wait!important;
    opacity:1!important;
  }
  @media (prefers-reduced-motion: reduce) {
    .projects-ghost-block { animation:none!important; }
  }

  /* Mobile filter drawer vs Desktop inline pills */
  .projects-mobile-filter-bar { display: flex; }
  .projects-desktop-filters { display: none; }
  @container projects (min-width: 38rem) {
    .projects-mobile-filter-bar { display: none; }
    .projects-desktop-filters { display: flex; }
  }

  @media (prefers-reduced-motion: reduce) {
    .projects-page * {
      transition-duration: 0.01ms !important;
      animation-duration: 0.01ms !important;
    }
  }
`;

/* -------------------------------------------------------
   Design tokens — constant professional color system
------------------------------------------------------- */

const card =
  'projects-card min-w-0 rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const interactiveCard = 'border-transparent shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white break-words';
const iconBox = 'projects-icon inline-flex shrink-0 items-center justify-center rounded-full';

/* Constant tone palette — semantic color per status */
const TONES = {
  sky: 'rf-project-tone-sky bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  emerald: 'rf-project-tone-emerald bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  amber: 'rf-project-tone-amber bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  yellow: 'rf-project-tone-yellow bg-yellow-50 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-300',
  orange: 'rf-project-tone-orange bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400',
  violet: 'rf-project-tone-indigo bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
  red: 'rf-project-tone-rose bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
  neutral: 'rf-project-tone-empty bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
};

const ICON = {
  sky: 'rf-project-tone-sky text-sky-600 dark:text-sky-400',
  emerald: 'rf-project-tone-emerald text-emerald-600 dark:text-emerald-400',
  amber: 'rf-project-tone-amber text-amber-600 dark:text-amber-400',
  yellow: 'rf-project-tone-yellow text-yellow-700 dark:text-yellow-300',
  orange: 'rf-project-tone-orange text-orange-600 dark:text-orange-400',
  violet: 'rf-project-tone-indigo text-violet-600 dark:text-violet-400',
  red: 'rf-project-tone-rose text-rose-600 dark:text-rose-400',
  neutral: 'rf-project-tone-empty text-zinc-500 dark:text-zinc-400',
};

const buttonBase =
  'projects-control rf-project-action inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full border-0 px-4 text-sm font-semibold leading-5 shadow-none transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none';

const primaryButton = cn(
  buttonBase,
  'bg-[#3D5875] text-white hover:bg-[#324a63] active:bg-[#2c435b] dark:bg-[#4B6582] dark:hover:bg-[#577494]',
);

const secondaryButton = cn(
  buttonBase,
  'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/70 active:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
);

const editButton = cn(buttonBase, 'rf-project-info-action bg-sky-50 text-sky-700 hover:bg-sky-100/80 active:bg-sky-100 focus-visible:outline-sky-500 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/15');
const dangerButton = cn(buttonBase, 'rf-project-danger-action bg-rose-50 text-rose-700 hover:bg-rose-100/80 active:bg-rose-100 focus-visible:outline-rose-500 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/15');
const compactAction = 'min-h-10 whitespace-nowrap px-3.5 text-[13px]';

const fieldClass =
  'projects-option min-h-11 w-full min-w-0 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800 sm:text-sm';

const chip =
  'projects-pill inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300';

/* -------------------------------------------------------
   Status config — constant semantic colors
------------------------------------------------------- */

const STATUS_META = {
  draft: {
    label: 'Draft',
    icon: FileEdit,
    tone: 'neutral',
    bar: 'bg-zinc-400 dark:bg-zinc-500',
    stroke: 'stroke-zinc-400 dark:stroke-zinc-500',
    dot: 'bg-zinc-400 dark:bg-zinc-500',
    badge: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
  },
  personal: {
    label: 'Personal project',
    icon: Lock,
    tone: 'violet',
    bar: 'bg-violet-500 dark:bg-violet-400',
    stroke: 'stroke-violet-500 dark:stroke-violet-400',
    dot: 'bg-violet-500 dark:bg-violet-400',
    badge: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  },
  team_project: {
    label: 'Team project',
    icon: Users,
    tone: 'yellow',
    bar: 'bg-yellow-500 dark:bg-yellow-400',
    stroke: 'stroke-yellow-500 dark:stroke-yellow-400',
    dot: 'bg-yellow-500 dark:bg-yellow-400',
    badge: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-300',
  },
  awaiting_members: {
    label: 'Awaiting members',
    icon: PendingIcon,
    tone: 'orange',
    bar: 'bg-orange-500 dark:bg-orange-400',
    stroke: 'stroke-orange-500 dark:stroke-orange-400',
    dot: 'bg-orange-500 dark:bg-orange-400',
    badge: 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  },
  submitted: {
    label: 'Submitted',
    icon: Send,
    tone: 'sky',
    bar: 'bg-sky-500 dark:bg-sky-400',
    stroke: 'stroke-sky-500 dark:stroke-sky-400',
    dot: 'bg-sky-500 dark:bg-sky-400',
    badge: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  },
  under_review: {
    label: 'Under review',
    icon: ReviewIcon,
    tone: 'sky',
    bar: 'bg-sky-500 dark:bg-sky-400',
    stroke: 'stroke-sky-500 dark:stroke-sky-400',
    dot: 'bg-sky-500 dark:bg-sky-400',
    badge: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  },
  changes_requested: {
    label: 'Changes requested',
    icon: ChangesRequestedIcon,
    tone: 'orange',
    bar: 'bg-orange-500 dark:bg-orange-400',
    stroke: 'stroke-orange-500 dark:stroke-orange-400',
    dot: 'bg-orange-500 dark:bg-orange-400',
    badge: 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  },
  approved: {
    label: 'Approved',
    icon: CheckCircle2,
    tone: 'emerald',
    bar: 'bg-emerald-500 dark:bg-emerald-400',
    stroke: 'stroke-emerald-500 dark:stroke-emerald-400',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  rejected: {
    label: 'Rejected',
    icon: DeclinedIcon,
    tone: 'red',
    bar: 'bg-rose-500 dark:bg-rose-400',
    stroke: 'stroke-rose-500 dark:stroke-rose-400',
    dot: 'bg-rose-500 dark:bg-rose-400',
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  },
  archived: {
    label: 'Archived',
    icon: ArchiveIcon,
    tone: 'neutral',
    bar: 'bg-zinc-400 dark:bg-zinc-500',
    stroke: 'stroke-zinc-400 dark:stroke-zinc-500',
    dot: 'bg-zinc-400 dark:bg-zinc-500',
    badge: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
  },
};

const STATUS_ORDER = Object.keys(STATUS_META);

const FILTERS = [
  { id: 'all', label: 'All projects' },
  { id: 'draft', label: 'Drafts' },
  { id: 'active', label: 'In progress' },
  { id: 'review', label: 'In review' },
  { id: 'done', label: 'Completed' },
  { id: 'approved', label: 'Approved' },
];

const SORTS = [
  { id: 'recent', label: 'Recently updated' },
  { id: 'oldest', label: 'Oldest first' },
  { id: 'title', label: 'Title A to Z' },
  { id: 'status', label: 'By status' },
];

const PAGE_SIZE = 6;
const SHOW_MORE_FEEDBACK_MS = 420;
const initialForm = { title: '', short_description: '', project_type: '' };

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

function normalizeStatus(status) {
  const value = String(status || 'draft').toLowerCase().trim().replace(/[\s-]+/g, '_');
  if (['accept', 'accepted', 'final_approved', 'approved_final', 'accepted_final'].includes(value)) return 'approved';
  if (['submit', 'submission', 'project_submitted'].includes(value)) return 'submitted';
  if (['reject', 'declined', 'denied'].includes(value)) return 'rejected';
  if (['review', 'in_review', 'reviewing'].includes(value)) return 'under_review';
  if (['change_requested', 'changes', 'rework'].includes(value)) return 'changes_requested';
  if (['personal', 'private', 'finalized', 'finalize', 'private_final'].includes(value)) return 'personal';
  if (['team', 'team_only', 'team_finalized'].includes(value)) return 'team_project';
  return value;
}

function getProjectStatus(project) {
  const status = normalizeStatus(project.status);
  if (status === 'personal' && !['solo', 'personal'].includes(String(project.ownership_mode ?? '').trim().toLowerCase()) && ['team', 'team_only'].includes(project.visibility)) return 'team_project';
  return status;
}

function isPersonalProject(project) {
  const ownership = String(project.ownership_mode ?? '').trim().toLowerCase();
  if (ownership === 'solo' || ownership === 'personal') return true;
  if (ownership === 'team') return false;
  return getProjectStatus(project) === 'personal';
}

function getOwnershipTone(project) {
  if (isPersonalProject(project)) return 'violet';
  if (String(project.ownership_mode || '').trim().toLowerCase() === 'team' || getProjectStatus(project) === 'team_project') return 'yellow';
  return null;
}

const PROJECT_SCOPES = [
  { id: 'all', label: 'All categories', tone: 'neutral' },
  { id: 'personal', label: 'Personal', tone: 'violet' },
  { id: 'team', label: 'Team', tone: 'yellow' },
  { id: 'faculty', label: 'Faculty submitted', tone: 'sky' },
];
function projectScope(project) {
  const status = getProjectStatus(project);
  if (['submitted', 'under_review', 'changes_requested', 'approved', 'rejected'].includes(status)) return 'faculty';
  const tone = getOwnershipTone(project);
  if (status === 'personal' || tone === 'violet') return 'personal';
  if (status === 'team_project' || tone === 'yellow' || ['team', 'team_only'].includes(project.visibility)) return 'team';
  if (project.visibility === 'private') return 'personal';
  return 'other';
}
function getProjectEditTone(project) {
  // Status takes priority over ownership so an approved team project is green,
  // not yellow. All known tones come from the same palette as status badges.
  return getStatusMeta(getProjectStatus(project)).tone;
}

function ProjectEditGlyph({ project, size = 18, className }) {
  const tone = getProjectEditTone(project);
  // Use the original filled icon geometry with currentColor to avoid PNG hue-filter drift.
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"
    className={cn('shrink-0', className || ICON[tone])} aria-hidden="true" focusable="false">
    <path d="M16.8 2 22 7.2l-2.7 2.7-5.2-5.2zM12.8 6l5.2 5.2-9.8 9.9L2 22l.9-6.2z"/>
  </svg>;
}

function ProjectFolder({ project, size }) {
  const tone = getProjectEditTone(project);
  return (
    <span className={cn(iconBox, 'h-11 w-11', TONES[tone])}>
      <FolderOpen size={size} aria-hidden="true" className={ICON[tone]} style={tone === 'violet' ? { '--rf-project-image-tone': 'brightness(0) saturate(100%) invert(35%) sepia(94%) saturate(2500%) hue-rotate(245deg) brightness(95%) contrast(95%)' } : undefined} />
    </span>
  );
}
function OwnershipBadge({ project, status }) {
  const tone = getOwnershipTone(project);
  if (!tone || status === 'personal' || status === 'team_project') return null;
  return (
    <span className={cn('projects-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', TONES[tone])}>
      {tone === 'yellow' ? <Users size={12} /> : <Lock size={12} />}
      {tone === 'yellow' ? 'Team project' : 'Personal project'}
    </span>
  );
}

function getStatusMeta(status) {
  return STATUS_META[normalizeStatus(status)] || STATUS_META.draft;
}

function matchesFilter(status, filter) {
  const value = normalizeStatus(status);
  if (filter === 'all') return true;
  if (filter === 'draft') return ['draft', 'awaiting_members'].includes(value);
  if (filter === 'active') return ['draft', 'personal', 'team_project', 'awaiting_members', 'changes_requested'].includes(value);
  if (filter === 'review') return ['submitted', 'under_review'].includes(value);
  if (filter === 'approved') return value === 'approved';
  if (filter === 'done') return ['approved', 'rejected', 'archived', 'personal', 'team_project'].includes(value);
  return true;
}

function getProgress(project) {
  const raw = project?.progress ?? project?.progress_percentage ?? project?.completion_percentage;
  if (raw === undefined || raw === null) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? Math.round(Math.min(100, Math.max(0, value))) : null;
}

function getMemberCount(project) {
  if (project?.members_count != null && project.members_count !== '' && Number.isFinite(Number(project.members_count))) return Number(project.members_count);
  if (Array.isArray(project?.members)) return project.members.length;
  return null;
}

function getDeadline(project) {
  return project?.submission_deadline || project?.deadline || project?.target_end_date || null;
}

function getDeadlineLabel(deadline) {
  if (!deadline) return null;
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return null;
  const today = new Date();
  const a = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const b = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const diff = Math.round((a - b) / 86400000);
  if (diff < 0) return `${Math.abs(diff)} day${Math.abs(diff) === 1 ? '' : 's'} overdue`;
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  return `${diff} days left`;
}

function timeOf(project) {
  const value = new Date(project?.updated_at || project?.created_at || 0).getTime();
  return Number.isFinite(value) ? value : 0;
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

function SectionCard({ title, description, action, children, className = '', icon: Icon, tone = 'violet' }) {
  return (
    <section className={cn(card, 'projects-panel flex min-w-0 flex-col overflow-hidden', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60 sm:px-5">
        <div className="flex min-w-0 items-start gap-3">
          {Icon && (
            <span className={cn(iconBox, 'h-9 w-9', TONES[tone])}>
              <Icon aria-hidden="true" size={17} />
            </span>
          )}
          <div className="min-w-0">
            <h2 className={cn('text-base break-words', heading)}>{title}</h2>
            {description && (
              <p className={cn('mt-0.5 break-words text-xs leading-5 sm:text-[13px]', muted)}>{description}</p>
            )}
          </div>
        </div>
        {action ? <div className="max-w-full shrink-0">{action}</div> : null}
      </div>
      <div className="flex-1 p-4">{children}</div>
    </section>
  );
}

function StatusBadge({ status }) {
  const meta = getStatusMeta(status);
  const Icon = meta.icon;
  return (
    <span className={cn('projects-pill inline-flex max-w-full min-w-0 shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', meta.badge, ICON[meta.tone])}>
      <Icon size={12} aria-hidden="true" className="project-status-glyph shrink-0" />
      <span className="truncate">{meta.label}</span>
    </span>
  );
}

function CopyId({ code }) {
  const [done, setDone] = useState(false);
  if (!code) return null;

  async function handleCopy(event) {
    event.preventDefault();
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(String(code));
      setDone(true);
      toast.success('Project ID copied');
      setTimeout(() => setDone(false), 1500);
    } catch {
      toast.error('Could not copy Project ID');
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copy Project ID"
      className={cn(chip, 'w-fit max-w-full font-mono transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-700')}
    >
      <Hash size={12} className="shrink-0 text-violet-600 dark:text-violet-400" />
      <span className="truncate">{code}</span>
      {done ? (
        <Check size={12} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Copy size={12} className="shrink-0 text-sky-600 dark:text-sky-400" />
      )}
    </button>
  );
}

function ProjectMetricStrip({ items, selected, onSelect, ready }) {
  return (
    <section className="projects-stats min-w-0" aria-label="Project statistics">
      <div className="min-w-0 max-w-full rounded-full border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none">
        <div className="projects-metric-scroll rounded-[inherit] py-1.5" tabIndex={0} role="region" aria-label="Project statistics">
          <div className="projects-metric-track" role="group" style={{ '--metric-count': items.length }}>
            {items.map(({ id, label, value, hint, icon: MetricIcon, tone = 'neutral' }) => {
              const filled = typeof value === 'number' && value > 0;
              return (
                <div key={id} className="projects-metric-cell px-1.5">
                  <button type="button" title={hint} disabled={!ready} aria-pressed={selected === id} onClick={() => onSelect(id)}
                    className="projects-metric-button flex min-h-10 w-full items-center gap-2.5 whitespace-nowrap rounded-full border-0 bg-transparent px-3 py-2 text-left shadow-none hover:bg-transparent active:bg-transparent dark:bg-transparent xl:px-4">
                    <MetricIcon size={18} className={filled ? ICON[tone] : 'rf-project-tone-empty text-zinc-400 dark:text-zinc-500'} />
                    <span className={cn('text-sm font-medium leading-5', filled ? 'text-zinc-800 dark:text-zinc-200' : muted)}>{label}</span>
                    <span className={cn('ml-auto shrink-0 text-right text-sm font-semibold tabular-nums xl:text-base', filled ? 'text-zinc-950 dark:text-white' : muted)}>{value}</span>
                    {hint && <span className="sr-only"> — {hint}</span>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

const OVERVIEW_STATUSES = ['draft', 'personal', 'team_project', 'submitted', 'approved', 'rejected'];

function StatusRing({ counts, total, centerPercent }) {
  const safeTotal = Math.max(0, Number(total) || 0);
  let offset = 0;

  const segments = OVERVIEW_STATUSES.map((key) => ({
    key,
    count: Number(counts?.[key]) || 0,
    ...STATUS_META[key],
  })).filter((s) => s.count > 0);

  return (
    <div
      className="relative h-14 w-14 shrink-0 sm:h-16 sm:w-16"
      role="img"
      aria-label={
        segments.length
          ? segments.map((s) => `${s.label}: ${s.count} (${safeTotal ? Math.round((s.count / safeTotal) * 100) : 0}%)`).join(', ')
          : 'No projects'
      }
    >
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="none" strokeWidth="6" className="stroke-zinc-200 dark:stroke-zinc-700" />
        {segments.map(({ key, count, stroke }) => {
          const portion = safeTotal > 0 ? (count / safeTotal) * 100 : 0;
          const start = offset;
          offset += portion;
          if (portion <= 0) return null;
          return (
            <circle key={key} cx="32" cy="32" r="27" fill="none" pathLength="100" strokeWidth="6"
              strokeLinecap="butt" strokeDasharray={`${portion} ${100 - portion}`}
              strokeDashoffset={-start} className={stroke} />
          );
        })}
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-bold tabular-nums text-zinc-950 dark:text-white" aria-hidden="true">
        {centerPercent}%
      </span>
    </div>
  );
}

function StatusOverview({ projects }) {
  const [open, setOpen] = useState(false);
  const { counts, total } = useMemo(() => {
    const counts = {};
    let total = 0;
    projects.forEach((project) => {
      const status = getProjectStatus(project);
      if (status === 'archived') return;
      const key = ['under_review', 'changes_requested'].includes(status)
        ? 'submitted'
        : OVERVIEW_STATUSES.includes(status) ? status : 'draft';
      counts[key] = (counts[key] || 0) + 1;
      total += 1;
    });
    return { counts, total };
  }, [projects]);

  const ordered = OVERVIEW_STATUSES.map((key) => {
    const count = counts[key] || 0;
    const percent = total ? Math.round((count / total) * 100) : 0;
    return { key, count, percent };
  });

  const barSegments = ordered.filter((item) => item.count > 0);
  const approvedCount = counts.approved || 0;
  const approvedPercent = total ? Math.round((approvedCount / total) * 100) : 0;
  const draftish = counts.draft || 0;
  const progressedCount = Math.max(0, total - draftish);
  const progressedPercent = total ? Math.round((progressedCount / total) * 100) : 0;

  return (
    <section className={cn(card, 'min-w-0 overflow-hidden')} aria-label="Status overview">
      <button type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="project-status-overview-content"
        className="flex w-full min-w-0 items-center gap-3 rounded-[inherit] border-0 bg-transparent px-4 py-3.5 text-left shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-zinc-500 sm:px-5">
        <span className={cn(iconBox, 'h-11 w-11', TONES.violet)}><StatusOverviewIcon size={19}/></span>
        <span className="min-w-0 flex-1">
          <span className={cn(heading, 'block text-base')}>Status overview</span>
          <span className={cn('block text-xs leading-5', muted)}>{approvedCount} approved · {progressedCount} past draft · {total} total</span>
        </span>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          <ChevronDown size={16} className={cn('transition-transform duration-300 motion-reduce:transition-none', open && 'rotate-180')}/>
        </span>
      </button>
      <SmoothCollapse open={open} id="project-status-overview-content">
      <div className="border-t border-zinc-100 px-4 py-4 dark:border-zinc-800 sm:px-5 sm:py-5">
      <div className="flex min-w-0 items-center gap-4">
        <StatusRing counts={counts} total={total} centerPercent={progressedPercent} />
        <div className="min-w-0 flex-1">
          <p className={cn('mb-2 text-xs font-medium', muted)}>Status distribution</p>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        {barSegments.length === 0 ? (
          <div className="h-full w-full bg-zinc-300 dark:bg-zinc-700" />
        ) : (
          barSegments.map(({ key, count, percent }) => (
            <div key={key} className={cn('h-full min-w-[2px] transition-[width]', STATUS_META[key].bar)}
              style={{ width: `${Math.max(percent, count > 0 ? 1 : 0)}%` }}
              title={`${STATUS_META[key].label}: ${count} (${percent}%)`} />
          ))
        )}
          </div>
        </div>
      </div>

      <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {ordered.map(({ key, count, percent }) => (
          <li key={key} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', STATUS_META[key].dot)} />
              <span className={cn('truncate', muted)}>{STATUS_META[key].label}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-zinc-950 dark:text-white">
              {count}
              <span className={cn('ml-1.5 text-xs font-normal', muted)}>{percent}%</span>
            </span>
          </li>
        ))}
      </ul>

      {approvedCount > 0 && (
        <p className={cn('mt-3 break-words text-xs', muted)}>
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Approved {approvedCount} ({approvedPercent}%)
          </span>
        </p>
      )}
      </div>
      </SmoothCollapse>
    </section>
  );
}

function AttentionList({ projects, onOpenFilter }) {
  const items = projects.filter((project) =>
    ['changes_requested', 'awaiting_members'].includes(getProjectStatus(project)),
  );
  if (!items.length) return null;

  return (
    <SectionCard
      title="Needs your attention"
      description={`${items.length} project${items.length === 1 ? '' : 's'} waiting on action.`}
      icon={AlertTriangle}
      tone="amber"
      action={
        <button type="button" onClick={onOpenFilter}
          className="hidden items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors dark:text-zinc-300 sm:inline-flex">
          Show in progress <ChevronRight size={14} aria-hidden="true" />
        </button>
      }
    >
      <ul className="space-y-2.5">
        {items.slice(0, 3).map((project) => {
          const meta = getStatusMeta(getProjectStatus(project));
          const Icon = meta.icon;
          return (
            <li key={project.id}>
              <Link to={`/app/projects/${project.id}`}
                className="group flex min-w-0 items-center gap-3 rounded-2xl border-0 bg-white p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:bg-zinc-900">
                <span className={cn(iconBox, 'h-10 w-10', TONES[meta.tone])}>
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold text-zinc-950 dark:text-white">
                    {project.title || 'Untitled project'}
                  </p>
                  <p className={cn('mt-0.5 break-words text-xs', muted)}>{meta.label}</p>
                </div>
                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-zinc-400" />
              </Link>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
}

function EmptyState({ hasFilters, onClear }) {
  return (
    <div className={cn(card, 'border-dashed px-5 py-14 text-center sm:py-16')}>
      <div className={cn(iconBox, 'mx-auto h-14 w-14', hasFilters ? TONES.neutral : TONES.violet)}>
        {hasFilters ? <Search size={24} /> : <FolderOpen size={24} />}
      </div>
      <h3 className={cn('mt-4 break-words text-base', heading)}>
        {hasFilters ? 'No matching projects' : 'No projects yet'}
      </h3>
      <p className={cn('mx-auto mt-2 max-w-md break-words text-sm leading-6', muted)}>
        {hasFilters
          ? 'Try another search term or clear the filters to see all projects.'
          : 'Create a project workspace or join an existing team using its Project ID.'}
      </p>
      {hasFilters ? (
        <button type="button" onClick={onClear} className={cn(secondaryButton, 'mt-5')}>
          <X size={15} /> Clear filters
        </button>
      ) : (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link to="/app/projects/new" className={primaryButton}>
            <ProjectNewIcon size={16} /> Create project
          </Link>
          <Link to="/app/projects/join" className={secondaryButton}>
            <Hash size={16} /> Join by ID
          </Link>
        </div>
      )}
    </div>
  );
}

function ProjectMeta({ project }) {
  const members = getMemberCount(project);
  const deadline = getDeadline(project);
  const deadlineLabel = getDeadlineLabel(deadline);
  const updatedAt = project.updated_at || project.created_at;

  return (
    <div className="space-y-2 text-sm">
      {project.project_type && (
        <div className="flex min-w-0 items-center gap-2.5">
          <BriefcaseBusiness size={15} className="shrink-0 text-zinc-500 dark:text-zinc-400" />
          <span className="min-w-0 break-words capitalize text-zinc-700 dark:text-zinc-300">
            {String(project.project_type).replace(/_/g, ' ')}
          </span>
        </div>
      )}
      {members !== null && (
        <div className="flex min-w-0 items-center gap-2.5">
          <Users size={15} className="shrink-0 text-zinc-500 dark:text-zinc-400" />
          <span className="min-w-0 break-words text-zinc-700 dark:text-zinc-300">
            {members} member{members === 1 ? '' : 's'}
          </span>
        </div>
      )}
      {deadline && (
        <div className="flex min-w-0 items-center gap-2.5">
          <Flag size={15} className="shrink-0 text-zinc-500 dark:text-zinc-400" />
          <span className="min-w-0 break-words text-zinc-700 dark:text-zinc-300">
            {formatDate(deadline)}
            {deadlineLabel && <span className={cn('ml-2 text-xs font-medium', muted)}>{deadlineLabel}</span>}
          </span>
        </div>
      )}
      <div className="flex min-w-0 items-center gap-2.5">
        <CalendarDays size={15} className="shrink-0 text-sky-600 dark:text-sky-400" />
        <span className="min-w-0 break-words text-zinc-700 dark:text-zinc-300">
          Updated {updatedAt ? formatDate(updatedAt) : 'not available'}
        </span>
      </div>
    </div>
  );
}

function ProgressBar({ value, barClass = 'bg-indigo-600 dark:bg-indigo-400' }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className={muted}>Progress</span>
        <span className="font-semibold tabular-nums text-zinc-800 dark:text-zinc-200">{value}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
        role="progressbar" aria-label="Project progress" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div className={cn('h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none', barClass)}
          style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function ActionButtons({ project, onEdit, onDelete, isDeleting }) {
  return (
    <div className="projects-card-actions flex shrink-0 items-center gap-2" onClick={(event) => event.stopPropagation()}>
      <button type="button"
        onClick={(event) => { event.preventDefault(); event.stopPropagation(); onEdit(project); }}
        disabled={isDeleting}
        className={cn(editButton, compactAction)}>
        <ProjectEditGlyph project={project} size={15} className="text-sky-500 dark:text-sky-400" />
        <span>Edit</span>
      </button>
      <button type="button"
        onClick={(event) => { event.preventDefault(); event.stopPropagation(); onDelete(project, event.currentTarget); }}
        disabled={isDeleting}
        aria-haspopup="dialog"
        className={cn(dangerButton, compactAction)}>
        <Trash2 size={15} className="text-rose-600 dark:text-rose-400" />
        <span>Delete</span>
      </button>
    </div>
  );
}

/* Loading placeholders mirror the real card/list layout, without fake interactive buttons. */
function GhostBlock({ className = '' }) {
  return <span className={cn('projects-ghost-block', className)}/>;
}

function ProjectGhost({ view }) {
  if (view === 'list') {
    return (
      <div className={cn(card, 'flex min-w-0 items-center gap-3 p-4 sm:gap-4 sm:p-5')}>
        <GhostBlock className="h-11 w-11 shrink-0"/>
        <div className="min-w-0 flex-1 space-y-2">
          <GhostBlock className="h-3 w-3/5 max-w-[210px]"/>
          <GhostBlock className="h-2.5 w-2/5 max-w-[120px]"/>
          <div className="flex items-center gap-2 pt-1">
            <GhostBlock className="h-5 w-16"/>
            <GhostBlock className="h-5 w-20"/>
          </div>
        </div>
        <GhostBlock className="hidden h-9 w-24 shrink-0 sm:block"/>
      </div>
    );
  }
  return (
    <div className={cn(card, 'flex min-w-0 flex-col overflow-hidden')}>
      <div className="flex items-center gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60 sm:px-5">
        <GhostBlock className="h-11 w-11 shrink-0"/>
        <div className="min-w-0 flex-1 space-y-2">
          <GhostBlock className="h-3 w-3/4 max-w-[185px]"/>
          <GhostBlock className="h-2.5 w-2/5 max-w-[110px]"/>
        </div>
        <GhostBlock className="h-6 w-6 shrink-0"/>
      </div>
      <div className="space-y-3 p-4">
        <div className="flex gap-2">
          <GhostBlock className="h-6 w-20"/>
          <GhostBlock className="h-6 w-24"/>
        </div>
        <div className="space-y-2">
          <GhostBlock className="h-2.5 w-full"/>
          <GhostBlock className="h-2.5 w-2/3"/>
        </div>
        <GhostBlock className="h-1.5 w-full"/>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-zinc-100 bg-zinc-50 px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-800/40 sm:px-5">
        <GhostBlock className="h-8 w-[42%] max-w-[130px]"/>
        <div className="flex min-w-0 flex-1 justify-end gap-2">
          <GhostBlock className="h-8 w-12"/>
          <GhostBlock className="h-8 w-12"/>
        </div>
      </div>
    </div>
  );
}

function ProjectsGhostLoading({ view }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 sm:gap-4" style={{ minHeight: 'max(280px, calc(100dvh - 12rem))' }}>
      <div aria-hidden="true" className="w-full min-w-0 shrink-0">
        <ProjectGhost view={view}/>
      </div>
      <div role="status" className={cn(card, 'flex min-h-[180px] w-full min-w-0 flex-1 flex-col items-center justify-center gap-3 px-4 py-8 sm:min-h-[240px] sm:gap-4')}>
        <span aria-hidden="true" className="projects-loading-runner inline-flex h-16 w-20 shrink-0 items-center justify-center text-zinc-600 dark:text-zinc-300">
          <RunningRabbit size={64} running={true} eyeColor="var(--projects-rabbit-eye, #3d5875)"/>
        </span>
        <p className={cn('text-center text-sm leading-5', heading)}>Loading projects…</p>
      </div>
    </div>
  );
}

/* Detailed Workspace Card */
function ProjectCard({ project, onEdit, onDelete, isDeleting }) {
  const status = getProjectStatus(project);
  const meta = getStatusMeta(status);
  const title = project.title || 'Untitled project';
  const progress = getProgress(project);
  const ownershipTone = getOwnershipTone(project);
  const progressColor = progress === 100 ? 'bg-emerald-500 dark:bg-emerald-400' : ownershipTone === 'violet' ? 'bg-violet-600 dark:bg-violet-400' : meta.bar;

  return (
    <article className={cn(card, interactiveCard, 'flex min-w-0 flex-col overflow-hidden !border-0 !shadow-none')}>
      <Link to={`/app/projects/${project.id}`} className="flex min-w-0 flex-1 flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-zinc-500">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <ProjectFolder project={project} size={21} />
            <div className="min-w-0">
              <h3 className="break-words text-base font-bold text-zinc-950 dark:text-white">{title}</h3>
              {project.project_code && (
                <p className={cn('mt-0.5 truncate font-mono text-[11px]', muted)}>{project.project_code}</p>
              )}
            </div>
          </div>
          <ArrowUpRight size={17} aria-hidden="true" className="mt-1 shrink-0 text-zinc-400" />
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={status} />
            <OwnershipBadge project={project} status={status} />
            {project.category?.name && (
              <span className={chip}>
                <GraduationCap size={12} className="shrink-0 text-sky-600 dark:text-sky-400" />
                <span className="truncate">{project.category.name}</span>
              </span>
            )}
          </div>

          {project.short_description && (
            <p className={cn('mt-3 line-clamp-3 break-words text-sm leading-6', muted)}>{project.short_description}</p>
          )}

          {progress !== null && (
            <div className="mt-4">
              <ProgressBar value={progress} barClass={progressColor} />
            </div>
          )}

          <div className="mt-3.5 border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60">
            <ProjectMeta project={project} />
          </div>
        </div>
      </Link>

      {/* Actions are part of the same card surface, never a separate grey strip. */}
      <footer className="projects-card-footer mt-auto flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-2 border-t border-zinc-100 bg-white px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-900 sm:px-5">
        <CopyId code={project.project_code} />
        <ActionButtons project={project} onEdit={onEdit} onDelete={onDelete} isDeleting={isDeleting} />
      </footer>
    </article>
  );
}

function ProjectRow({ project, onEdit, onDelete, isDeleting }) {
  const status = getProjectStatus(project);
  const meta = getStatusMeta(status);
  const progress = getProgress(project);
  const ownershipTone = getOwnershipTone(project);
  const progressColor = progress === 100 ? 'bg-emerald-500 dark:bg-emerald-400' : ownershipTone === 'violet' ? 'bg-violet-600 dark:bg-violet-400' : meta.bar;
  const updatedAt = project.updated_at || project.created_at;

  return (
    <article className={cn(card, interactiveCard, 'flex flex-col gap-3 p-4 !border-0 !shadow-none lg:flex-row lg:items-center')}>
      <Link to={`/app/projects/${project.id}`} className="flex min-w-0 flex-1 items-center gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-zinc-500">
        <ProjectFolder project={project} size={20} />
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-bold text-zinc-950 dark:text-white">
            {project.title || 'Untitled project'}
          </h3>
          <p className={cn('mt-0.5 truncate text-xs', muted)}>
            {project.short_description || project.category?.name || 'No description'}
          </p>
        </div>
      </Link>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 lg:justify-end">
        <StatusBadge status={status} />
            <OwnershipBadge project={project} status={status} />
        {progress !== null && <div className="w-28"><ProgressBar value={progress} barClass={progressColor} /></div>}
        <span className={cn('inline-flex items-center gap-1.5 text-xs', muted)}>
          <CalendarDays size={13} className="shrink-0 text-sky-600 dark:text-sky-400" />
          {updatedAt ? formatDate(updatedAt) : 'N/A'}
        </span>
        <CopyId code={project.project_code} />
        <ActionButtons project={project} onEdit={onEdit} onDelete={onDelete} isDeleting={isDeleting} />
      </div>
    </article>
  );
}

function EditDialog({ children, onClose, busy }) {
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    dialog.querySelector('#edit-project-name')?.focus({ preventScroll: true });
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby="edit-project-title"
      aria-busy={busy}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-xl overflow-y-auto rounded-[26px] border border-zinc-200 bg-white p-0 text-zinc-950 shadow-xl backdrop:bg-zinc-950/50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white sm:rounded-[30px]"
    >
      {children}
    </dialog>,
    document.body,
  );
}

function DeleteConfirmation({ anchor, title, pending, error, onCancel, onConfirm }) {
  const panelRef = useRef(null);
  const cancelRef = useRef(null);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    function positionPanel() {
      const rect = anchor.getBoundingClientRect();
      const width = Math.min(320, document.documentElement.clientWidth - 16);
      panel.style.width = `${width}px`;
      const left = Math.max(8, Math.min(rect.right - width, document.documentElement.clientWidth - width - 8));
      const above = rect.top - panel.offsetHeight - 8;
      const preferredTop = above >= 8 ? above : rect.bottom + 8;
      const top = Math.max(8, Math.min(preferredTop, window.innerHeight - panel.offsetHeight - 8));
      const mobile = window.matchMedia("(max-width: 639px)").matches;
      panel.style.left = `${mobile ? (document.documentElement.clientWidth - width) / 2 : left}px`;
      panel.style.top = `${mobile ? Math.max(8, (window.innerHeight - panel.offsetHeight) / 2) : top}px`;
    }
    positionPanel();
    const observer = new ResizeObserver(positionPanel);
    observer.observe(panel);
    window.addEventListener('resize', positionPanel);
    window.addEventListener('scroll', positionPanel, true);
    cancelRef.current.focus({ preventScroll: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', positionPanel);
      window.removeEventListener('scroll', positionPanel, true);
      if (anchor.isConnected && !anchor.disabled) anchor.focus({ preventScroll: true });
    };
  }, [anchor]);

  useEffect(() => {
    function handleOutside(event) {
      if (!panelRef.current?.contains(event.target) && !anchor.contains(event.target)) onCancel();
    }
    function handleEscape(event) { if (event.key === 'Escape') onCancel(); }
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [anchor, onCancel]);

  return createPortal(
    <>
    <div aria-hidden="true" className="fixed inset-0 z-[9999] bg-black/40 sm:hidden" />
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Delete project confirmation"
      aria-busy={pending}
      className="fixed z-[10000] max-h-[calc(100dvh_-_1rem)] overflow-y-auto rounded-[24px] border border-zinc-200 bg-white p-4 text-zinc-950 shadow-xl dark:border-zinc-700 dark:bg-zinc-900 dark:text-white sm:rounded-[26px]"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className={cn(iconBox, 'h-10 w-10', TONES.red)}><Trash2 size={18} className={ICON.red}/></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-5">Delete project?</p>
          <p className={cn('mt-1 break-words text-xs leading-5', muted)}>{title || 'This project'}</p>
        </div>
      </div>
      {error && <p role="alert" className="mt-3 break-words rounded-xl bg-rose-50 p-2.5 text-xs text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>}
      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-700/60">
        <button ref={cancelRef} type="button" onClick={onCancel} disabled={pending}
          className={cn(secondaryButton, 'min-h-11 w-full px-2 text-xs')}>
          Cancel
        </button>
        <button type="button" onClick={onConfirm} disabled={pending} aria-busy={pending}
          className={cn(dangerButton, 'rf-delete-confirm min-h-11 w-full gap-1.5 whitespace-nowrap px-2 text-xs', pending && 'disabled:!opacity-100 disabled:!cursor-wait')}
          style={pending ? { opacity: 1, cursor: 'wait' } : undefined}>
          {pending ? <RunningRabbit size={24} running={true} eyeColor="var(--rf-project-action-rabbit-eye, #fff1f2)"/> : <Trash2 size={15} className="text-rose-600 dark:text-rose-400"/>}
          <span role={pending ? 'status' : undefined}>{pending ? 'Deleting…' : 'Delete'}</span>
        </button>
      </div>
    </div>
    </>,
    document.body,
  );
}

const COLLAPSE_MS = 300;
const COLLAPSE_EASE = 'cubic-bezier(.22,1,.36,1)';
function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function SmoothCollapse({ open, id, children }) {
  const [mounted, setMounted] = useState(open);
  const [expanded, setExpanded] = useState(open);
  useLayoutEffect(() => {
    let firstFrame = 0;
    let secondFrame = 0;
    let timer = 0;
    if (prefersReducedMotion()) {
      setMounted(open);
      setExpanded(open);
    } else if (open) {
      setMounted(true);
      // Paint the zero-height panel before transitioning into its natural height.
      firstFrame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(() => setExpanded(true));
      });
    } else {
      setExpanded(false);
      timer = window.setTimeout(() => setMounted(false), COLLAPSE_MS + 30);
    }
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      clearTimeout(timer);
    };
  }, [open]);
  return (
    <div id={id} className="rf-project-collapse" data-expanded={expanded && open}
      aria-hidden={!open || undefined} inert={!open ? '' : undefined}>
      <div className="rf-project-collapse-inner">{mounted ? children : null}</div>
    </div>
  );
}

// Animate changes in a result list's natural height without forcing a fixed
// board height or changing html/body overflow. Reversals use the current height.
function SmoothResults({ count, children }) {
  const outer = useRef(null);
  const inner = useRef(null);
  const lastHeight = useRef(null);
  const animation = useRef(null);

  useLayoutEffect(() => {
    const box = outer.current;
    const content = inner.current;
    if (!box || !content) return;
    const height = content.getBoundingClientRect().height;
    const start = animation.current ? box.getBoundingClientRect().height : lastHeight.current;
    animation.current?.cancel();
    animation.current = null;
    lastHeight.current = height;
    delete box.dataset.animating;
    if (start == null || Math.abs(start - height) < 1 || prefersReducedMotion() || typeof box.animate !== 'function') return;
    box.dataset.animating = 'true';
    const next = box.animate([{ height: `${start}px` }, { height: `${height}px` }], {
      duration: COLLAPSE_MS, easing: COLLAPSE_EASE,
    });
    animation.current = next;
    const finish = () => {
      if (animation.current !== next) return;
      animation.current = null;
      delete box.dataset.animating;
    };
    next.onfinish = finish;
    next.oncancel = finish;
  }, [count]);

  useLayoutEffect(() => {
    const content = inner.current;
    if (!content || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      // Responsive changes and text wrapping update the starting height, but
      // do not cause unwanted animations on ordinary window resize.
      lastHeight.current = content.getBoundingClientRect().height;
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);
  useEffect(() => () => { animation.current?.cancel(); animation.current = null; }, []);
  return <div ref={outer} className="rf-project-height"><div ref={inner} className="rf-project-height-inner">{children}</div></div>;
}

/* One anchored popover, matching the Notifications filter interaction. */
const FILTER_GLYPHS = {
  all: [FolderKanban, 'sky'], draft: [FileEdit, 'neutral'], active: [PendingIcon, 'amber'],
  review: [ReviewIcon, 'sky'], done: [CheckCircle2, 'emerald'], approved: [CheckCircle2, 'emerald'],
};
const SCOPE_GLYPHS = { all: FolderOpen, personal: Lock, team: Users, faculty: GraduationCap };
const SORT_GLYPHS = { recent: CalendarDays, oldest: CalendarDays, title: List, status: StatusOverviewIcon };

function FilterOption({ label, icon: Glyph, tone = 'neutral', selected, count, onClick }) {
  const mutedIcon = count === 0 && !selected;
  return (
    <button type="button" aria-pressed={selected} onClick={onClick}
      className={cn('flex min-h-11 w-full items-center gap-3 rounded-2xl border-0 px-3 py-2 text-left text-sm font-medium shadow-none transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sky-500',
        selected ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-white' : 'bg-transparent text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/70')}>
      <Glyph size={16} className={cn('shrink-0', ICON[mutedIcon ? 'neutral' : tone])}/>
      <span className="min-w-0 flex-1 break-words">{label}</span>
      {count !== undefined && <span className="shrink-0 text-xs font-medium tabular-nums text-zinc-500 dark:text-zinc-400">{count}</span>}
      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center text-emerald-600 dark:text-emerald-400" aria-hidden="true">
        {selected && <Check size={15} className={ICON.emerald}/>}
      </span>
    </button>
  );
}

function ProjectsFilterPopover({ open, anchorRef, onClose, filter, setFilter, filterCounts, sort, setSort, dash, scope, setScope, scopeCounts, onReset, resultCount, totalCount }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [mounted, setMounted] = useState(open);
  const [position, setPosition] = useState(null);

  useLayoutEffect(() => {
    if (open) { setMounted(true); return; }
    if (prefersReducedMotion()) { setMounted(false); setPosition(null); return; }
    const timer = window.setTimeout(() => { setMounted(false); setPosition(null); }, 160);
    return () => clearTimeout(timer);
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !mounted) return;
    let frame = 0;
    function positionPanel() {
      const anchor = anchorRef.current;
      if (!anchor?.isConnected) { onClose(); return; }
      const rect = anchor.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const margin = 10;
      if (rect.bottom < 0 || rect.top > vh) { onClose(); return; }
      const width = Math.min(348, vw - margin * 2);
      const left = Math.max(margin, Math.min(rect.right - width, vw - width - margin));
      const below = Math.max(0, vh - rect.bottom - margin - 8);
      const above = Math.max(0, rect.top - margin - 8);
      const placeBelow = below >= Math.min(460, above) || below >= above;
      const available = placeBelow ? below : above;
      const maxHeight = Math.min(560, Math.max(120, available), Math.max(120, vh - margin * 2));
      // A very short viewport may require overlapping the anchor instead of clipping content.
      const top = placeBelow ? Math.max(margin, Math.min(rect.bottom + 8, vh - margin - maxHeight)) : undefined;
      const bottom = !placeBelow ? Math.max(margin, Math.min(vh - rect.top + 8, vh - margin - maxHeight)) : undefined;
      const next = { left, width, maxHeight, top, bottom, origin: placeBelow ? 'top right' : 'bottom right' };
      setPosition(previous => previous && Object.keys(next).every(key => previous[key] === next[key]) ? previous : next);
    }
    function schedulePosition() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(positionPanel);
    }
    positionPanel();
    window.addEventListener('resize', schedulePosition);
    window.addEventListener('scroll', schedulePosition, true);
    window.visualViewport?.addEventListener('resize', schedulePosition);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedulePosition);
      window.removeEventListener('scroll', schedulePosition, true);
      window.visualViewport?.removeEventListener('resize', schedulePosition);
    };
  }, [open, mounted, anchorRef, onClose]);

  function closeAndFocus() {
    anchorRef.current?.focus({ preventScroll: true });
    onClose();
  }
  useEffect(() => {
    if (!open || !mounted) return;
    function handleOutside(event) {
      if (!panelRef.current?.contains(event.target) && !anchorRef.current?.contains(event.target)) onClose();
    }
    function handleEscape(event) {
      if (event.key === 'Escape') { event.preventDefault(); anchorRef.current?.focus({ preventScroll: true }); onClose(); }
    }
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, mounted, anchorRef, onClose]);
  useLayoutEffect(() => {
    if (open && mounted && position) closeRef.current?.focus({ preventScroll: true });
    // Focus only on first appearance; subsequent anchor changes do not steal focus.
  }, [open, mounted, Boolean(position)]);

  if (!mounted || !position) return null;
  return createPortal(
    <section ref={panelRef} id="project-filter-panel" role="dialog" aria-label="Filter projects"
      aria-hidden={!open || undefined} inert={!open ? '' : undefined} data-open={open}
      className="rf-project-filter-popover fixed z-[1500] flex min-h-0 flex-col overflow-hidden rounded-[28px] border border-zinc-200 bg-white text-zinc-950 shadow-[0_12px_35px_-12px_rgba(24,24,27,.28)] dark:border-zinc-700/80 dark:bg-zinc-900 dark:text-white dark:shadow-black/40"
      style={{ left: position.left, width: position.width, maxHeight: position.maxHeight, top: position.top, bottom: position.bottom, transformOrigin: position.origin }}>
      <div className="flex shrink-0 items-center justify-between px-4 pb-1 pt-3">
        <h2 className="text-sm font-semibold">Filter projects</h2>
        <button ref={closeRef} type="button" onClick={closeAndFocus} aria-label="Close filters" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-0 bg-transparent text-zinc-500 hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:text-zinc-400 dark:hover:bg-zinc-800"><X size={16}/></button>
      </div>
      <div className="rf-project-filter-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 pb-2" tabIndex={0} aria-label="Filter options" role="region">
        <div role="group" aria-label="Project category">
          <p className="px-3 pb-1 pt-1 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">Category</p>
          {PROJECT_SCOPES.map(item => <FilterOption key={item.id} label={item.label} icon={SCOPE_GLYPHS[item.id]} tone={item.tone} selected={scope === item.id} count={dash ? '—' : scopeCounts[item.id] ?? 0} onClick={() => setScope(item.id)}/>)}
        </div>
        <div role="group" aria-label="Project status" className="mt-2 border-t border-zinc-100 pt-2 dark:border-zinc-800">
          <p className="px-3 pb-1 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">Status</p>
          {FILTERS.map(item => {
            const [Glyph, tone] = FILTER_GLYPHS[item.id];
            return <FilterOption key={item.id} label={item.label} icon={Glyph} tone={tone} selected={filter === item.id} count={dash ? '—' : filterCounts[item.id] ?? 0} onClick={() => setFilter(item.id)}/>;
          })}
        </div>
        <div role="group" aria-label="Sort projects" className="mt-2 border-t border-zinc-100 pt-2 dark:border-zinc-800">
          <p className="px-3 pb-1 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">Sort by</p>
          {SORTS.map(item => <FilterOption key={item.id} label={item.label} icon={SORT_GLYPHS[item.id]} selected={sort === item.id} onClick={() => setSort(item.id)}/>)}
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-zinc-100 px-3 py-2.5 dark:border-zinc-800">
        <button type="button" onClick={onReset} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border-0 bg-zinc-100 px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"><RefreshCw size={14}/> Reset</button>
        <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400" aria-live="polite">{dash ? '—' : `${resultCount} of ${totalCount} projects`}</span>
      </div>
    </section>, document.body);
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

function MyJoinRequests() {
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
    { value: 'rejected', label: 'Rejected', glyph: X, tone: 'red' },
  ];
  const dateTime = value => value && Number.isFinite(new Date(value).getTime())
    ? new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—';
  return (
    <section className={cn(card, 'overflow-hidden')}>
      <div className="flex items-center gap-2 p-3 sm:px-5 sm:py-4">
        <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-controls="project-join-requests-panel" className="flex min-w-0 flex-1 items-center gap-3 rounded-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500">
          <span className={cn(iconBox, 'h-11 w-11', TONES.sky)}><Users size={19}/></span>
          <span className="min-w-0 flex-1"><span className={cn(heading, 'block text-base')}>My join requests</span><span className={cn('block text-xs', muted)}>{sent.length} {sent.length === 1 ? 'request' : 'requests'} · Track your responses</span></span>
          {pending > 0 && <span className="rounded-full bg-red-600 px-2 py-1 text-xs font-semibold text-white">{pending > 99 ? '99+' : pending}</span>}
          <ChevronDown size={16} className={cn(ICON.neutral, 'transition-transform', open && 'rotate-180')}/>
        </button>
        <RabbitRefreshButton
          iconOnly
          size={28}
          disabled={query.isFetching}
          onClick={() => query.refetch({ cancelRefetch: false })}
          aria-label="Refresh join requests"
          busyLabel="Refreshing join requests…"
          className={cn(secondaryButton, 'projects-rabbit-refresh h-11 w-11 shrink-0 px-0 !text-emerald-600 dark:!text-emerald-400')}
        />
      </div>
      <SmoothCollapse open={open} id="project-join-requests-panel"><div className="space-y-2 border-t border-zinc-100 p-2.5 dark:border-zinc-700/60 sm:px-4 sm:py-3">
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
        {query.isError ? <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">{query.error?.message || 'Unable to load requests.'}</p> : query.isLoading ? <div role="status" className={cn('flex items-center justify-center gap-2 py-5 text-sm',muted)}><RunningRabbit size={32}/> Loading requests…</div> : rows.length === 0 ? <div className="flex items-center justify-center gap-2 py-2"><FolderKanban size={19} className={ICON.neutral}/><p className={cn('text-sm',muted)}>No requests to show.</p></div> : <SmoothResults count={Math.min(rows.length, limit)}><div className="flex flex-col gap-2">
          {rows.slice(0,limit).map(row => {
            const meta = options.find(o => o.value === row.status) || options[0];
            const Glyph = meta.glyph;
            const tone = meta.tone;
            const canRetry = row.status === 'rejected' && row.project?.join_requests_allowed && row.project?.project_code;
            const sending = retry.isPending && retry.variables?.id === row.id;
            return <article key={row.id} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-[28px] border-0 bg-white px-3.5 py-3 dark:bg-zinc-900 lg:flex-nowrap sm:px-4">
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
                <div className={cn('grid w-full gap-2 lg:flex lg:w-auto', row.already_member || canRetry ? 'grid-cols-2' : 'grid-cols-1')}>
                  {row.already_member ? (
                    <Link className={cn(editButton, 'min-h-10 w-full px-2 text-xs lg:w-auto lg:px-4')} to={`/app/projects/${row.project_id}`}>
                      <ArrowUpRight size={14}/> Open project
                    </Link>
                  ) : canRetry ? (
                    <button type="button" disabled={retry.isPending || remove.isPending} aria-busy={sending} onClick={() => retry.mutate(row)} className={cn(editButton, 'min-h-10 w-full gap-1.5 px-2 text-xs lg:w-auto lg:px-4')}>
                      {sending ? <RunningRabbit size={22} running={true} eyeColor="var(--rf-project-action-rabbit-eye, #f0f9ff)"/> : <Send size={14} className={ICON.sky}/>}
                      <span className="min-w-0">{sending ? 'Sending…' : 'Request again'}</span>
                    </button>
                  ) : null}
                  <button type="button" disabled={remove.isPending || retry.isPending || query.isError}
                    aria-busy={remove.isPending && remove.variables?.id === row.id} onClick={() => remove.mutate({direction:'sent',id:row.id})}
                    className={cn(dangerButton, 'min-h-10 w-full gap-1.5 px-2 text-xs lg:w-auto lg:px-3')}>
                    {remove.isPending && remove.variables?.id === row.id ? <RunningRabbit size={22} running={true} eyeColor="var(--rf-project-action-rabbit-eye, #fff1f2)"/> : <Trash2 size={15} className="text-rose-600 dark:text-rose-400"/>}
                    <span>{remove.isPending && remove.variables?.id === row.id ? 'Deleting…' : 'Delete'}</span>
                  </button>
                </div>
              </div>
            </article>;
          })}
        </div></SmoothResults>}
        {rows.length > limit && <div className="flex items-center justify-center gap-3"><span className={cn('text-xs',muted)}>{limit} of {rows.length}</span><button type="button" className={cn(secondaryButton,'min-h-9 px-4')} onClick={() => setLimit(n => n + 5)}>Show more <ChevronDown size={14}/></button></div>}
      </div></SmoothCollapse>
    </section>
  );
}

export default function ProjectsPage() {
  const queryClient = useQueryClient();
  const pageRef = useRef(null);

  useLayoutEffect(() => {
    function resetScroll() {
      window.scrollTo({ top: 0, behavior: 'instant' });
      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop !== 0) parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }
    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const [filter, setFilter] = useState('all');
  const [scope, setScope] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recent');
  const [view, setView] = useState('grid');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [loadingMore, setLoadingMore] = useState(false);
  const moreTimer = useRef(null);
  const moreLock = useRef(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const filterButtonRef = useRef(null);
  const closeProjectFilter = useCallback(() => setMobileFilterOpen(false), []);

  useEffect(() => () => {
    clearTimeout(moreTimer.current);
    moreLock.current = false;
  }, []);

  const [editingProject, setEditingProject] = useState(null);
  const [editForm, setEditForm] = useState(initialForm);
  const [editError, setEditError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.listProjects(),
    refetchInterval: false,
    refetchOnWindowFocus: false,
  });

  const projects = useMemo(() => Array.isArray(data?.projects) ? data.projects : [], [data]);

  async function refreshProjects() {
    const result = await refetch({ cancelRefetch: false });
    if (result.isError) toast.error(result.error?.message || 'Could not refresh projects.');
  }

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => api.updateProject(id, payload),
    onSuccess: async (_, { id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['projects'] });
      queryClient.setQueryData(['projects'], (previous) =>
        Array.isArray(previous?.projects)
          ? { ...previous, projects: previous.projects.map((project) => project.id === id ? { ...project, ...payload } : project) }
          : previous,
      );
      setEditingProject(null);
      setEditError('');
      toast.success('Project updated successfully');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['projects'] }),
        queryClient.invalidateQueries({ queryKey: ['project', id] }),
      ]);
    },
    onError: (err) => { const message = err?.message || 'Failed to update project.'; setEditError(message); toast.error(message); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.deleteProject(id),
    onSuccess: async (_, id) => {
      await queryClient.cancelQueries({ queryKey: ['projects'] });
      queryClient.setQueryData(['projects'], (previous) =>
        Array.isArray(previous?.projects)
          ? { ...previous, projects: previous.projects.filter((project) => project.id !== id) }
          : previous,
      );
      setDeleteTarget(null);
      setDeleteError('');
      toast.success('Project deleted successfully');
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => { const message = err?.message || 'Failed to delete project.'; setDeleteError(message); toast.error(message); },
  });

  const stats = useMemo(() => ({
    total: projects.length,
    draft: projects.filter((p) => ['draft', 'awaiting_members'].includes(getProjectStatus(p))).length,
    review: projects.filter((p) => ['submitted', 'under_review'].includes(getProjectStatus(p))).length,
    approved: projects.filter((p) => getProjectStatus(p) === 'approved').length,
  }), [projects]);

  const scopeCounts = useMemo(() => Object.fromEntries(PROJECT_SCOPES.map(item => [item.id, projects.filter(p => item.id === 'all' || projectScope(p) === item.id).length])), [projects]);
  const filterCounts = useMemo(
    () => Object.fromEntries(FILTERS.map((item) => [
      item.id,
      projects.filter((p) => (scope === 'all' || projectScope(p) === scope) && matchesFilter(getProjectStatus(p), item.id)).length,
    ])),
    [projects, scope],
  );

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = projects.filter((project) => {
      if (scope !== 'all' && projectScope(project) !== scope) return false;
      if (!matchesFilter(getProjectStatus(project), filter)) return false;
      if (!term) return true;
      return [
        project.title,
        project.project_code,
        project.short_description,
        project.category?.name,
        project.project_type,
      ].some((value) => String(value || '').toLowerCase().includes(term));
    });
    const sorted = [...list];
    if (sort === 'recent') sorted.sort((a, b) => timeOf(b) - timeOf(a));
    if (sort === 'oldest') sorted.sort((a, b) => timeOf(a) - timeOf(b));
    if (sort === 'title') sorted.sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
    if (sort === 'status') sorted.sort((a, b) => STATUS_ORDER.indexOf(getProjectStatus(a)) - STATUS_ORDER.indexOf(getProjectStatus(b)));
    return sorted;
  }, [projects, filter, scope, search, sort]);

  const shownProjects = filteredProjects.slice(0, visible);
  const canShowMore = shownProjects.length < filteredProjects.length;
  const canShowLess = shownProjects.length > PAGE_SIZE;

  function resetVisible() {
    clearTimeout(moreTimer.current);
    moreTimer.current = null;
    moreLock.current = false;
    setLoadingMore(false);
    setVisible(PAGE_SIZE);
  }

  function showMoreProjects() {
    if (moreLock.current || !canShowMore) return;
    moreLock.current = true;
    setLoadingMore(true);
    // Projects are already cached: a short animation lets the reveal feel deliberate,
    // without another request or a fake network fetch.
    const delay = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 0 : SHOW_MORE_FEEDBACK_MS;
    moreTimer.current = setTimeout(() => {
      moreTimer.current = null;
      setVisible(previous => previous + PAGE_SIZE);
      setLoadingMore(false);
      moreLock.current = false;
    }, delay);
  }
  const hasFilters = Boolean(search.trim()) || filter !== 'all' || scope !== 'all' || sort !== 'recent';
  const dash = isLoading || (!data && Boolean(error));
  const hasAttention = projects.some(p => ['changes_requested', 'awaiting_members'].includes(getProjectStatus(p)));

  function clearFilters() {
    setSearch('');
    setFilter('all');
    setScope('all');
    setSort('recent');
    resetVisible();
  }

  function openEdit(project) {
    setEditingProject(project);
    setEditError('');
    setEditForm({
      title: project.title || '',
      short_description: project.short_description || '',
      project_type: project.project_type || '',
    });
  }

  function closeEdit() {
    if (updateMutation.isPending) return;
    setEditingProject(null);
    setEditError('');
  }

  function closeDelete() {
    if (deleteMutation.isPending) return;
    setDeleteTarget(null);
    setDeleteError('');
  }

  function updateField(name, value) {
    setEditForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleEditSubmit(event) {
    event.preventDefault();
    if (!editingProject || updateMutation.isPending) return;
    setEditError('');
    if (editForm.title.trim().length < 3) {
      setEditError('Project title must contain at least 3 characters.');
      return;
    }
    updateMutation.mutate({
      id: editingProject.id,
      payload: {
        title: editForm.title.trim(),
        short_description: editForm.short_description.trim() || null,
        ...(editForm.project_type !== (editingProject.project_type || '')
          ? { project_type: editForm.project_type }
          : {}),
      },
    });
  }

  // Initial loading: one full-width ghost card and one stationary-position rabbit.
  if (isLoading && !data) {
    return (
      <div ref={pageRef} className="projects-page w-full min-w-0 space-y-3 pb-6 sm:space-y-4 sm:pb-8" aria-busy="true">
        <style>{layoutStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb items={[{ label: 'Projects', icon: FolderOpen }]} />
        </div>
        <ProjectsGhostLoading view={view} />
      </div>
    );
  }

  return (
    <div ref={pageRef} className="projects-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Projects', icon: FolderOpen }]} />
      </div>

      {/* Hero */}
      <section className={cn(card, 'min-h-[80px] px-4 py-3.5 sm:px-5')}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className={cn(iconBox, 'h-11 w-11 bg-zinc-100 dark:bg-zinc-800', ICON.sky)}>
              <FolderKanban aria-hidden="true" size={19} />
            </span>
            <div className="min-w-0">
              <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white lg:text-2xl">
                My projects
              </h1>
              <p className={cn('mt-0.5 max-w-2xl break-words text-sm leading-5', muted)}>
                Manage projects, track submissions and review feedback.
              </p>

            </div>
          </div>

          <div className="projects-hero-actions">
            <RabbitRefreshButton
              onClick={refreshProjects}
              disabled={isFetching || isLoading}
              aria-label="Refresh projects"
              busyLabel="Refreshing projects…"
              size={28}
              className={cn(secondaryButton, 'projects-rabbit-refresh min-h-11 w-full whitespace-nowrap px-2 text-xs sm:w-auto sm:min-w-[145px] sm:px-3 sm:text-sm')}
            />
            <Link to="/app/projects/join" className={cn(secondaryButton, 'min-h-11 w-full px-4 sm:w-auto')}>
              <Hash size={16} /> Join by ID
            </Link>
            <Link to="/app/projects/new" className={cn(primaryButton, 'min-h-11 w-full px-4 sm:w-auto')}>
              <ProjectNewIcon size={16} /> New project
            </Link>
          </div>
        </div>
      </section>

      <MyJoinRequests />

      {deleteError && !deleteTarget && (
        <div className={cn(card, 'flex items-start gap-3 border-rose-200 bg-rose-50 p-3 text-sm dark:border-rose-500/30 dark:bg-rose-500/10')}>
          <span className={cn(iconBox, 'h-8 w-8', TONES.red)}>
            <AlertCircle size={16} />
          </span>
          <p className={cn('min-w-0 flex-1 self-center break-words', muted)}>{deleteError}</p>
          <button type="button" onClick={() => setDeleteError('')} aria-label="Dismiss error" className="self-center">
            <X size={16} />
          </button>
        </div>
      )}

      <ProjectMetricStrip ready={!dash} selected={filter} onSelect={(id) => {
        setFilter(id);
        resetVisible();
        requestAnimationFrame(() => {
          pageRef.current?.querySelector('#projects-results')?.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            block: 'start',
          });
        });
      }} items={[
        { id: 'all', label: 'Total', value: dash ? '—' : stats.total, hint: 'All workspaces', icon: FolderOpen, tone: 'sky' },
        { id: 'draft', label: 'Drafts', value: dash ? '—' : stats.draft, hint: 'Not yet submitted', icon: FileEdit, tone: 'neutral' },
        { id: 'review', label: 'In review', value: dash ? '—' : stats.review, hint: 'Awaiting feedback', icon: ReviewIcon, tone: 'sky' },
        { id: 'approved', label: 'Approved', value: dash ? '—' : stats.approved, hint: 'Completed successfully', icon: CheckCircle2, tone: 'emerald' },
      ]} />

      {/* Keep actionable attention visible above the filters. */}
      {!dash && hasAttention && <AttentionList projects={projects} onOpenFilter={() => setFilter('active')} />}

      {/* Filters */}
      <section className={cn(card, 'p-4 sm:p-5')}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 lg:flex lg:flex-nowrap">
          <div className="flex min-h-11 min-w-0 w-full flex-1 items-center lg:w-auto gap-2.5 rounded-full border border-zinc-300 bg-white px-4 text-zinc-950 focus-within:border-zinc-500 focus-within:ring-2 focus-within:ring-zinc-500/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:focus-within:border-zinc-400 dark:focus-within:ring-zinc-400/20">
            <Search size={16} className="pointer-events-none shrink-0 text-sky-600 dark:text-sky-400" />
            <input
              type="search"
              aria-label="Search projects"
              value={search}
              onChange={(event) => { setSearch(event.target.value); resetVisible(); }}
              placeholder="Search by title, ID or category"
              className="projects-search-input min-h-10 min-w-0 flex-1 appearance-none bg-transparent p-0 text-base placeholder:text-zinc-500 dark:placeholder:text-zinc-400 sm:text-sm [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <button
                type="button"
                onClick={() => { setSearch(''); resetVisible(); }}
                aria-label="Clear search"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <button ref={filterButtonRef} type="button" onClick={() => setMobileFilterOpen(value => !value)} aria-expanded={mobileFilterOpen} aria-haspopup="dialog" aria-controls="project-filter-panel" className={cn(secondaryButton, 'w-auto justify-center shrink-0 whitespace-nowrap px-3 sm:px-4', mobileFilterOpen && '!bg-zinc-200 dark:!bg-zinc-700')}><Filter size={16} className={ICON.sky} /> Filter <ChevronDown size={14} className={cn('transition-transform', mobileFilterOpen && 'rotate-180')} /></button>
          <div className="col-span-2 justify-self-end flex w-fit rounded-full border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-700 dark:bg-zinc-800"
            role="group" aria-label="Change layout">
            {[
              { id: 'grid', icon: LayoutGrid, label: 'Grid view' },
              { id: 'list', icon: List, label: 'List view' },
            ].map(({ id, icon: Icon, label }) => (
              <button key={id} type="button" onClick={() => setView(id)}
                aria-pressed={view === id} aria-label={label}
                className={cn(
                  'flex h-9 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500',
                  view === id
                    ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white'
                    : 'text-zinc-500 dark:text-zinc-400',
                )}>
                <Icon size={16} />
              </button>
            ))}
          </div>
        </div>

      <ProjectsFilterPopover
        open={mobileFilterOpen}
        anchorRef={filterButtonRef}
        onClose={closeProjectFilter}
        filter={filter}
        setFilter={(value) => { setFilter(value); resetVisible(); }}
        scope={scope}
        setScope={(value) => { setScope(value); resetVisible(); }}
        scopeCounts={scopeCounts}
        onReset={clearFilters}
        filterCounts={filterCounts}
        sort={sort}
        setSort={(value) => { setSort(value); resetVisible(); }}
        dash={dash}
        resultCount={filteredProjects.length}
        totalCount={projects.length}
      />
      </section>

      {/* Projects list */}
      <section id="projects-results" style={{ scrollMarginTop: "6rem" }} className="space-y-4">
        <div className="flex items-center gap-3">
          <span className={cn(iconBox, 'hidden h-9 w-9 sm:inline-flex', TONES.emerald)}>
            <FolderKanban size={17} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className={cn('break-words text-lg', heading)}>Your workspaces</h2>
            {!isLoading && (
              <p aria-live="polite" className={cn('break-words text-sm tabular-nums', muted)}>
                {filteredProjects.length ? `Showing ${shownProjects.length} of ${filteredProjects.length} projects` : '0 projects'}
              </p>
            )}
          </div>
        </div>

        {isLoading ? (
          <ProjectsGhostLoading view={view}/>
        ) : error && !data ? (
          <div className={cn(card, 'px-5 py-12 text-center')}>
            <div className={cn(iconBox, 'mx-auto h-12 w-12', TONES.red)}>
              <AlertCircle size={22} />
            </div>
            <h3 className={cn('mt-4 break-words text-base', heading)}>Could not load projects</h3>
            <p className={cn('mx-auto mt-2 max-w-md break-words text-sm leading-6', muted)}>
              {error.message || 'Something went wrong while fetching projects.'}
            </p>
            <RabbitRefreshButton
              onClick={refreshProjects}
              disabled={isFetching}
              label="Try again"
              busyLabel="Refreshing projects…"
              eyeColor="#3D5875"
              size={28}
              className={cn(primaryButton, 'projects-rabbit-refresh mt-5 min-w-[155px] whitespace-nowrap')}
            />
          </div>
        ) : filteredProjects.length === 0 ? (
          <EmptyState hasFilters={hasFilters} onClear={clearFilters} />
        ) : (
          <>
            <SmoothResults key={view} count={shownProjects.length}>
            <div id="projects-results-list" className={view === 'grid' ? 'projects-grid grid gap-4' : 'flex flex-col gap-3'}>
              {shownProjects.map((project) => {
                const Item = view === 'grid' ? ProjectCard : ProjectRow;
                return (
                  <Item key={project.id} project={project}
                    onEdit={openEdit}
                    onDelete={(item, anchor) => {
                      if (deleteMutation.isPending) return;
                      setDeleteError('');
                      setDeleteTarget({ ...item, anchor });
                    }}
                    isDeleting={deleteMutation.isPending && deleteTarget?.id === project.id} />
                );
              })}
            </div>
            </SmoothResults>

            {(canShowMore || canShowLess) && (
              <div className="flex justify-center pt-1">
                <div className={cn('grid w-full gap-2 sm:gap-3', canShowMore && canShowLess ? 'max-w-[340px] grid-cols-2' : 'max-w-[220px] grid-cols-1')}>
                  {canShowLess && (
                    <button type="button" onClick={resetVisible}
                      aria-controls="projects-results-list" aria-label={`Show only the first ${PAGE_SIZE} projects`}
                      className={cn(secondaryButton, 'min-h-11 w-full gap-1.5 px-2 text-xs sm:px-3 sm:text-sm')}>
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center">
                        <ChevronDown size={16} className={cn(ICON.neutral, 'rotate-180')}/>
                      </span>
                      <span>Show less</span>
                    </button>
                  )}
                  {canShowMore && (
                    <button type="button" onClick={showMoreProjects}
                      disabled={loadingMore}
                      aria-busy={loadingMore}
                      aria-controls="projects-results-list"
                      aria-label={loadingMore ? 'Showing more projects' : `Show ${Math.min(PAGE_SIZE, filteredProjects.length - shownProjects.length)} more projects`}
                      className={cn(secondaryButton, 'projects-show-more min-h-11 w-full gap-1.5 px-2 text-xs sm:px-3 sm:text-sm', loadingMore && 'disabled:!opacity-100 disabled:!cursor-wait')}>
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center">
                        {loadingMore ? <RunningRabbit size={28}/> : <ChevronDown size={16} className={ICON.neutral}/>}
                      </span>
                      <span>{loadingMore ? 'Loading…' : 'Show more'}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Status overview stays at the bottom and opens only on demand. */}
      {!dash && <StatusOverview projects={projects} />}

      {/* Edit modal */}
      {editingProject && (
        <EditDialog onClose={closeEdit} busy={updateMutation.isPending}>
          <div className="min-w-0">
            <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-5 py-4 dark:border-zinc-700/60 sm:px-6">
              <div className="flex items-center gap-3">
                <span className={cn(iconBox, 'h-10 w-10', TONES[getProjectEditTone(editingProject)])}>
                  <ProjectEditGlyph project={editingProject} size={19}/>
                </span>
                <div>
                  <h2 id="edit-project-title" className={cn('break-words text-lg', heading)}>Edit project</h2>
                  <p className={cn('break-words text-sm', muted)}>Update the basic details of your project.</p>
                </div>
              </div>
              <button type="button" onClick={closeEdit} disabled={updateMutation.isPending}
                aria-label="Close edit form"
                className="projects-control flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-0 bg-zinc-100 text-zinc-600 transition-colors hover:bg-zinc-200/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700">
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 p-5 sm:p-6">
              <div>
                <label htmlFor="edit-project-name" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Project title *</label>
                <input id="edit-project-name" required minLength={3} maxLength={200} disabled={updateMutation.isPending}
                  value={editForm.title} onChange={(event) => updateField('title', event.target.value)}
                  className={cn(fieldClass, 'mt-1.5')} placeholder="Enter project title" />
              </div>
              <div>
                <label htmlFor="edit-project-description" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Short description</label>
                <textarea id="edit-project-description" rows={4} maxLength={2000} disabled={updateMutation.isPending}
                  value={editForm.short_description} onChange={(event) => updateField('short_description', event.target.value)}
                  className={cn(fieldClass, 'rf-edit-description mt-1.5 min-h-[112px] resize-y rounded-2xl leading-6')} placeholder="Describe your project..." />
                <p className={cn('mt-1 text-xs', muted)}>{editForm.short_description.length}/2000 characters</p>
              </div>
              <div>
                <label htmlFor="edit-project-type" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Project type</label>
                <select
                  id="edit-project-type"
                  value={editForm.project_type}
                  onChange={(event) => updateField('project_type', event.target.value)}
                  disabled={updateMutation.isPending}
                  className={cn(fieldClass, 'mt-1.5')}
                >
                  {!editForm.project_type && <option value="" disabled>Select a project type</option>}
                  {editForm.project_type && !PROJECT_TYPES.some((type) => type.value === editForm.project_type) && (
                    <option value={editForm.project_type}>{editForm.project_type}</option>
                  )}
                  {PROJECT_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                </select>
              </div>

              {editError && (
                <div role="alert" className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm dark:border-rose-500/30 dark:bg-rose-500/10">
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span className="break-words">{editError}</span>
                </div>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-700/60 sm:flex-row sm:justify-end">
                <button type="button" onClick={closeEdit} disabled={updateMutation.isPending} className={secondaryButton}>
                  Cancel
                </button>
                <button type="submit" disabled={updateMutation.isPending} aria-busy={updateMutation.isPending}
                  className={cn(primaryButton, updateMutation.isPending && 'disabled:!opacity-100 disabled:!cursor-wait')}>
                  {updateMutation.isPending ? <RunningRabbit size={24} running={true} eyeColor="#3D5875"/> : <SaveIcon size={15} />}
                  {updateMutation.isPending ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </EditDialog>
      )}

      {deleteTarget && (
        <DeleteConfirmation
          anchor={deleteTarget.anchor}
          title={deleteTarget.title}
          pending={deleteMutation.isPending}
          error={deleteError}
          onCancel={closeDelete}
          onConfirm={() => { if (!deleteMutation.isPending) deleteMutation.mutate(deleteTarget.id); }}
        />
      )}


    </div>
  );
}