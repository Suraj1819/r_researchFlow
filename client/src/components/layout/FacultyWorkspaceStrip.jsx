import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const BRAND = {
  name: 'Research Flow',
  tagline: 'Research & Project Workspace',
  logoUrl: '',
};

const TRAIL_STORAGE_KEY = 'rf_faculty_breadcrumb_trail_v1';

const breadcrumbStyles = `
  :where(main, [role="main"]):has(.faculty-breadcrumb),
  :where(main, [role="main"]) :where(div, section, article):has(.faculty-breadcrumb),
  :where(div, section, article):has(> .faculty-breadcrumb) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.faculty-breadcrumb),
  :where(div, section, article):has(> .faculty-breadcrumb) {
    padding-block-start: 0 !important;
  }

  /* Prevent duplicate breadcrumb stacking if rendered twice on a page */
  .faculty-breadcrumb ~ .faculty-breadcrumb,
  :has(> .faculty-breadcrumb) ~ :has(> .faculty-breadcrumb) .faculty-breadcrumb {
    display: none !important;
  }

  .faculty-breadcrumb {
    inline-size: 100%;
    box-sizing: border-box;
    flex-shrink: 0;
  }

  .rf-crumb-scroll {
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .rf-crumb-scroll::-webkit-scrollbar {
    display: none;
  }

  .rf-crumb-track {
    position: relative;
  }

  .rf-sliding-pill {
    position: absolute;
    top: 0;
    left: 0;
    border-radius: 9999px;
    pointer-events: none;
    will-change: transform, width, height, opacity;
    transition:
      transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
      width 240ms cubic-bezier(0.22, 1, 0.36, 1),
      height 240ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 160ms ease;
  }

  .rf-sliding-pill--hover {
    z-index: 0;
    background: rgba(244, 244, 245, 0.96);
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  }
  :is(.dark .rf-sliding-pill--hover) {
    background: rgba(39, 39, 42, 0.9);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18);
  }

  .rf-sliding-pill--active {
    z-index: 0;
    background: rgba(238, 242, 255, 0.96);
    box-shadow: inset 0 0 0 1px rgba(199, 210, 254, 0.8);
  }
  :is(.dark .rf-sliding-pill--active) {
    background: rgba(99, 102, 241, 0.16);
    box-shadow: inset 0 0 0 1px rgba(129, 140, 248, 0.24);
  }

  @media (prefers-reduced-motion: reduce) {
    .rf-sliding-pill {
      transition: none;
    }
  }
`;

function OriginalBrandIcon({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={`${BRAND.name} logo`}
      className="h-full w-full"
    >
      <rect width="48" height="48" rx="24" fill="#4f46e5" />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path
        d="m11 24 13 6.5L37 24"
        fill="none"
        stroke="#c7d2fe"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m11 30.5 13 6.5 13-6.5"
        fill="none"
        stroke="#a5b4fc"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BrandLogo({ src = BRAND.logoUrl, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !imgFailed;

  return (
    <div
      className={`relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-600 ring-1 ring-indigo-500/15 sm:h-9 sm:w-9 dark:ring-white/10 ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={BRAND.name}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <OriginalBrandIcon size={36} />
      )}
    </div>
  );
}

function SolidOverviewIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M4.5 3A2.5 2.5 0 0 0 2 5.5v4A2.5 2.5 0 0 0 4.5 12h5A2.5 2.5 0 0 0 12 9.5v-4A2.5 2.5 0 0 0 9.5 3h-5Zm10 0A2.5 2.5 0 0 0 12 5.5v1A2.5 2.5 0 0 0 14.5 9h5A2.5 2.5 0 0 0 22 6.5v-1A2.5 2.5 0 0 0 19.5 3h-5Zm0 8A2.5 2.5 0 0 0 12 13.5v5A2.5 2.5 0 0 0 14.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-5a2.5 2.5 0 0 0-2.5-2.5h-5Zm-10 3A2.5 2.5 0 0 0 2 16.5v2A2.5 2.5 0 0 0 4.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-2A2.5 2.5 0 0 0 9.5 14h-5Z" />
    </svg>
  );
}

function SolidProjectsIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z"
      />
    </svg>
  );
}

function SolidProjectNewIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm7 6.25a1 1 0 0 1 1 1v1.75h1.75a1 1 0 1 1 0 2H13v1.75a1 1 0 1 1-2 0V14.5H9.25a1 1 0 1 1 0-2H11v-1.75a1 1 0 0 1 1-1Z"
      />
    </svg>
  );
}

function SolidGroupsIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" />
    </svg>
  );
}

function SolidTasksIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z"
      />
    </svg>
  );
}

function SolidSubmissionIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.75 2.25A2 2 0 0 0 6.75 4.25v.5H5.75A2.75 2.75 0 0 0 3 7.5v11.75A2.75 2.75 0 0 0 5.75 22h12.5A2.75 2.75 0 0 0 21 19.25V7.5a2.75 2.75 0 0 0-2.75-2.75h-1v-.5a2 2 0 0 0-2-2h-6.5Zm7.03 8.53a1 1 0 0 0-1.42-1.4l-3.46 3.5-1.25-1.25a1 1 0 1 0-1.42 1.4l1.96 1.96a1 1 0 0 0 1.42 0l4.17-4.21Z"
      />
    </svg>
  );
}

function SolidIdeasIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2a7 7 0 0 0-4.38 12.46c.64.52 1.11 1.21 1.28 2.04h6.2c.17-.83.64-1.52 1.28-2.04A7 7 0 0 0 12 2ZM9 18h6a1.05 1.05 0 0 1 0 2.1H9A1.05 1.05 0 1 1 9 18Zm1.4 3.1h3.2a.8.8 0 0 1 0 1.6h-3.2a.8.8 0 0 1 0-1.6Z" />
    </svg>
  );
}

function SolidVideoIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M2.25 7.25A2.75 2.75 0 0 1 5 4.5h9a2.75 2.75 0 0 1 2.75 2.75v9.5A2.75 2.75 0 0 1 14 19.5H5a2.75 2.75 0 0 1-2.75-2.75v-9.5Zm15.75 2.2 2.75-1.83A1.3 1.3 0 0 1 22.75 8.7v6.6a1.3 1.3 0 0 1-2 1.08L18 14.55v-5.1Z" />
    </svg>
  );
}

function SolidMailIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M2.25 6.75A2.75 2.75 0 0 1 5 4h14a2.75 2.75 0 0 1 2.75 2.75v.75l-9.03 5.27a1.45 1.45 0 0 1-1.44 0L2.25 7.5v-.75Zm0 2.73v7.77A2.75 2.75 0 0 0 5 20h14a2.75 2.75 0 0 0 2.75-2.75V9.48l-8.16 4.76a3.15 3.15 0 0 1-3.18 0L2.25 9.48Z" />
    </svg>
  );
}

function SolidBellIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2a1.1 1.1 0 0 1 1.1 1.1v.58a6.85 6.85 0 0 1 5.75 6.75v3.52l1.34 2.02A1.35 1.35 0 0 1 19.06 18H4.94a1.35 1.35 0 0 1-1.13-2.03l1.34-2.02v-3.52a6.85 6.85 0 0 1 5.75-6.75V3.1A1.1 1.1 0 0 1 12 2ZM9.1 19.45a2.95 2.95 0 0 0 5.8 0H9.1Z" />
    </svg>
  );
}

function SolidKeyIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.75 2.75a6.5 6.5 0 0 0-6.1 8.74l-5.54 5.54a1.3 1.3 0 0 0-.36.91V20c0 .72.58 1.3 1.3 1.3h2.45a1.3 1.3 0 0 0 1.3-1.3v-1.2h1.2a1.3 1.3 0 0 0 1.3-1.3v-1.2h1.16c.34 0 .67-.14.91-.38l.54-.54a6.5 6.5 0 1 0 1.84-12.63Zm1.65 4.4a1.65 1.65 0 1 0 0 3.3 1.65 1.65 0 0 0 0-3.3Z"
      />
    </svg>
  );
}

function SolidProfileIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 6.75a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Zm-5.4 10.6a7.72 7.72 0 0 0 10.8 0 6.2 6.2 0 0 0-10.8 0Z"
      />
    </svg>
  );
}

function SolidSettingsIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.25 2.4a1.85 1.85 0 0 1 3.5 0l.37 1.14c.28.1.55.21.81.34l1.08-.55a1.85 1.85 0 0 1 2.46.8l.88 1.52a1.85 1.85 0 0 1-.54 2.54l-.98.7c.03.29.05.59.05.89s-.02.6-.05.89l.98.7a1.85 1.85 0 0 1 .54 2.54l-.88 1.52a1.85 1.85 0 0 1-2.46.8l-1.08-.55c-.26.13-.53.24-.81.34l-.37 1.14a1.85 1.85 0 0 1-3.5 0l-.37-1.14a7.3 7.3 0 0 1-.81-.34l-1.08.55a1.85 1.85 0 0 1-2.46-.8l-.88-1.52a1.85 1.85 0 0 1 .54-2.54l.98-.7A7.2 7.2 0 0 1 6.12 12c0-.3.02-.6.05-.89l-.98-.7a1.85 1.85 0 0 1-.54-2.54l.88-1.52a1.85 1.85 0 0 1 2.46-.8l1.08.55c.26-.13.53-.24.81-.34l.37-1.14ZM12 8.75a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Z"
      />
    </svg>
  );
}

function SolidDocumentIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6 2.5A2.5 2.5 0 0 0 3.5 5v14A2.5 2.5 0 0 0 6 21.5h12a2.5 2.5 0 0 0 2.5-2.5V8.41c0-.66-.26-1.3-.73-1.77l-3.41-3.41A2.5 2.5 0 0 0 14.59 2.5H6Zm2.5 8.25a.9.9 0 0 0 0 1.8h7a.9.9 0 1 0 0-1.8h-7Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z"
      />
    </svg>
  );
}

function SolidChevronRightIcon({ size = 14, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9.22 6.22a1.1 1.1 0 0 1 1.56 0l5 5a1.1 1.1 0 0 1 0 1.56l-5 5a1.1 1.1 0 1 1-1.56-1.56L13.44 12 9.22 7.78a1.1 1.1 0 0 1 0-1.56Z" />
    </svg>
  );
}

const ICON_NAME_MAP = {
  Home: SolidOverviewIcon,
  LayoutDashboard: SolidOverviewIcon,
  FolderKanban: SolidProjectsIcon,
  Folder: SolidProjectsIcon,
  FolderPlus: SolidProjectNewIcon,
  FilePlus: SolidProjectNewIcon,
  UsersRound: SolidGroupsIcon,
  Users: SolidGroupsIcon,
  CheckSquare: SolidTasksIcon,
  ListTodo: SolidTasksIcon,
  ClipboardList: SolidSubmissionIcon,
  ClipboardCheck: SolidSubmissionIcon,
  FileText: SolidDocumentIcon,
  File: SolidDocumentIcon,
  Lightbulb: SolidIdeasIcon,
  Video: SolidVideoIcon,
  Mail: SolidMailIcon,
  Bell: SolidBellIcon,
  KeyRound: SolidKeyIcon,
  Key: SolidKeyIcon,
  User: SolidProfileIcon,
  Settings: SolidSettingsIcon,
};

const ROUTE_LABEL_MAP = {
  dashboard: 'Dashboard',
  groups: 'Submission groups',
  projects: 'Projects',
  new: 'Create group',
  join: 'Join',
  tasks: 'Tasks',
  ideas: 'Ideas',
  meetings: 'Meetings',
  invitations: 'Invitations',
  notifications: 'Notifications',
  profile: 'Profile',
  reviews: 'Project review',
  'student-lookup': 'Student lookup',
  settings: 'Settings',
  submission: 'Submission',
  submissions: 'Submissions',
};

function formatSegmentLabel(segment, isLast, customCurrentLabel) {
  if (isLast && typeof customCurrentLabel === 'string' && customCurrentLabel.trim()) {
    return customCurrentLabel.trim();
  }
  const clean = decodeURIComponent(segment).trim();
  const lower = clean.toLowerCase();
  if (ROUTE_LABEL_MAP[lower]) return ROUTE_LABEL_MAP[lower];
  if (/^[a-f\d-]{16,}$/i.test(clean) || /^\d+$/.test(clean)) {
    return isLast ? 'Details' : `#${clean.slice(0, 6)}`;
  }
  return clean
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function buildPathHierarchy(pathname, submission, customCurrentLabel) {
  const cleanPath = (pathname || '/faculty/groups').replace(/\/+$/, '') || '/faculty/groups';
  const parts = cleanPath.split('/').filter(Boolean);
  const facultyIndex = parts.indexOf('faculty');
  const routeParts = facultyIndex >= 0 ? parts.slice(facultyIndex + 1) : parts;

  if (routeParts.length === 0) {
    return [{ label: 'Dashboard', to: '/faculty/dashboard' }];
  }

  const nodes = [];
  let accPath = facultyIndex >= 0 ? '/faculty' : '';

  routeParts.forEach((seg, idx) => {
    accPath = `${accPath}/${seg}`;
    const isLast = idx === routeParts.length - 1;
    nodes.push({
      label: formatSegmentLabel(seg, isLast, isLast ? customCurrentLabel : null),
      to: accPath,
    });
  });

  if (submission) {
    const label = (typeof customCurrentLabel === 'string' && customCurrentLabel.trim()) || 'Project Submission';
    const lastNode = nodes[nodes.length - 1];
    if (!lastNode || lastNode.label !== label) {
      nodes.push({ label, to: cleanPath });
    }
  }

  return nodes;
}

function readStoredTrail() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(TRAIL_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredTrail(trail) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(TRAIL_STORAGE_KEY, JSON.stringify(trail.slice(-8)));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function resolveSymmetricIcon(item) {
  if (!item) return null;

  if (typeof item.to === 'string') {
    if (item.to === '/faculty/dashboard') return SolidOverviewIcon;
    if (item.to === '/faculty/projects/new') return SolidProjectNewIcon;
    if (item.to === '/faculty/projects/join') return SolidKeyIcon;
    if (item.to.startsWith('/faculty/projects')) return SolidProjectsIcon;
    if (item.to.startsWith('/faculty/groups')) return SolidGroupsIcon;
    if (item.to.startsWith('/faculty/tasks')) return SolidTasksIcon;
    if (item.to.startsWith('/faculty/ideas')) return SolidIdeasIcon;
    if (item.to.startsWith('/faculty/meetings')) return SolidVideoIcon;
    if (item.to.startsWith('/faculty/invitations')) return SolidMailIcon;
    if (item.to.startsWith('/faculty/notifications')) return SolidBellIcon;
    if (item.to.startsWith('/faculty/profile')) return SolidProfileIcon;
    if (item.to.startsWith('/faculty/settings')) return SolidSettingsIcon;
  }

  const rawIcon = item.icon;
  if (!rawIcon) return null;

  const iconName = rawIcon.displayName || rawIcon.name;
  if (iconName && ICON_NAME_MAP[iconName]) {
    return ICON_NAME_MAP[iconName];
  }

  return rawIcon;
}

const crumb =
  'relative z-10 inline-flex h-9 shrink-0 touch-manipulation items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold leading-none transition-colors duration-150 motion-safe:active:scale-95 sm:text-[13.5px]';
const current = 'cursor-default select-none text-indigo-700 dark:text-indigo-200';
const crumbLink =
  'text-zinc-600 hover:text-zinc-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-zinc-300 dark:hover:text-white';

const EMPTY_BOX = { x: 0, y: 0, width: 0, height: 0, visible: false };

export default function FacultyWorkspaceStrip({
  title,
  icon: Icon,
  logoUrl = BRAND.logoUrl,
  submission = false,
  items = null,
  currentLabel = null,
}) {
  const location = useLocation();
  const trackRef = useRef(null);
  const itemRefs = useRef(new Map());
  const [historyTrail, setHistoryTrail] = useState(() => readStoredTrail());
  const [activeBox, setActiveBox] = useState(EMPTY_BOX);
  const [hoverBox, setHoverBox] = useState(EMPTY_BOX);

  const hierarchyNodes = useMemo(
    () => buildPathHierarchy(location.pathname, submission, currentLabel),
    [location.pathname, submission, currentLabel],
  );

  useEffect(() => {
    const activeNode = hierarchyNodes[hierarchyNodes.length - 1];
    if (!activeNode) return;

    setHistoryTrail((prev) => {
      const existingIdx = prev.findIndex((entry) => entry.to === activeNode.to);
      let next;
      if (existingIdx >= 0) {
        next = [...prev.slice(0, existingIdx), activeNode];
      } else {
        const parentNodes = hierarchyNodes.slice(0, -1).filter(
          (parent) => !prev.some((p) => p.to === parent.to),
        );
        next = [...prev, ...parentNodes, activeNode];
      }
      writeStoredTrail(next);
      return next;
    });
  }, [hierarchyNodes]);

  const resolvedTrail = useMemo(() => {
    if (Array.isArray(items) && items.length > 0) {
      return items.map((item, idx) => ({
        ...item,
        isCurrent: idx === items.length - 1,
      }));
    }

    if (title) return [{ label: title, icon: Icon, isCurrent: true }];

    const baseList =
      historyTrail.length > 1 &&
      historyTrail[historyTrail.length - 1]?.to === hierarchyNodes[hierarchyNodes.length - 1]?.to
        ? historyTrail
        : hierarchyNodes;

    return baseList.map((node, idx) => ({
      ...node,
      isCurrent: idx === baseList.length - 1,
    }));
  }, [items, title, Icon, historyTrail, hierarchyNodes]);

  const measureElement = useCallback((el) => {
    const track = trackRef.current;
    if (!el || !track) return null;
    const trackRect = track.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    return {
      x: elRect.left - trackRect.left,
      y: elRect.top - trackRect.top,
      width: elRect.width,
      height: elRect.height,
      visible: true,
    };
  }, []);

  const syncActivePill = useCallback(() => {
    const currentEl = itemRefs.current.get('current');
    const box = measureElement(currentEl);
    setActiveBox(box || EMPTY_BOX);
  }, [measureElement]);

  useLayoutEffect(() => {
    syncActivePill();
    const frame = window.requestAnimationFrame(syncActivePill);
    return () => window.cancelAnimationFrame(frame);
  }, [syncActivePill, resolvedTrail, location.pathname]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const handleResize = () => {
      syncActivePill();
    };
    window.addEventListener('resize', handleResize);

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize);
      observer.observe(track);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [syncActivePill]);

  // Hover pill only moves across previous/clickable items, never on the current page crumb
  const handlePreviousEnter = (key) => {
    const el = itemRefs.current.get(key);
    const box = measureElement(el);
    if (box) setHoverBox(box);
  };

  const handleTrackLeave = () => {
    setHoverBox((prev) => ({ ...prev, visible: false }));
  };

  return (
    <>
      <style>{breadcrumbStyles}</style>
      <header className="faculty-breadcrumb sticky top-[4.25rem] z-30 flex min-h-12 w-full min-w-0 items-center gap-2.5 overflow-visible rounded-full border border-zinc-200 bg-white px-2.5 py-1 shadow-2xs transition-all duration-200 sm:min-h-14 sm:gap-3 sm:px-4 lg:top-2.5 dark:border-zinc-800 dark:bg-[#0e0e11]">
        <Link
          to="/faculty/dashboard"
          aria-label={BRAND.name}
          title={BRAND.name}
          className="shrink-0 touch-manipulation rounded-full transition-transform motion-safe:active:scale-95"
        >
          <BrandLogo src={logoUrl} />
        </Link>

        <div className="hidden shrink-0 md:block">
          <p className="text-sm font-bold leading-4 tracking-tight text-zinc-950 dark:text-white">
            {BRAND.name}
          </p>
          <p className="mt-0.5 text-[11px] font-medium leading-4 text-zinc-500 dark:text-zinc-400">
            {BRAND.tagline}
          </p>
        </div>

        <span aria-hidden="true" className="hidden h-7 w-px shrink-0 bg-zinc-200 md:block dark:bg-zinc-800" />

        <nav aria-label="Breadcrumb" className="rf-crumb-scroll min-w-0 flex-1 overflow-x-auto overflow-y-visible py-1">
          <ol
            ref={trackRef}
            onMouseLeave={handleTrackLeave}
            className="rf-crumb-track flex w-max min-w-full items-center gap-1 py-0.5 text-zinc-600 dark:text-zinc-300"
          >
            {/* Subtle highlight pill on current page crumb */}
            <span
              aria-hidden="true"
              className="rf-sliding-pill rf-sliding-pill--active"
              style={{
                width: `${activeBox.width}px`,
                height: `${activeBox.height}px`,
                opacity: activeBox.visible ? 1 : 0,
                transform: `translate3d(${activeBox.x}px, ${activeBox.y}px, 0)`,
              }}
            />

            {/* Smooth sliding hover pill ONLY on previous/clickable links */}
            <span
              aria-hidden="true"
              className="rf-sliding-pill rf-sliding-pill--hover"
              style={{
                width: `${hoverBox.width}px`,
                height: `${hoverBox.height}px`,
                opacity: hoverBox.visible ? 1 : 0,
                transform: `translate3d(${hoverBox.x}px, ${hoverBox.y}px, 0)`,
              }}
            />

            <li className="flex shrink-0 items-center gap-1">
              <Link
                ref={(node) => {
                  if (node) itemRefs.current.set('workspace', node);
                  else itemRefs.current.delete('workspace');
                }}
                onMouseEnter={() => handlePreviousEnter('workspace')}
                onFocus={() => handlePreviousEnter('workspace')}
                onBlur={handleTrackLeave}
                to="/faculty/dashboard"
                className={`${crumb} ${crumbLink} group`}
              >
                <SolidOverviewIcon
                  size={15}
                  className="shrink-0 text-zinc-500 transition-colors group-hover:text-indigo-600 dark:text-zinc-400 dark:group-hover:text-indigo-400"
                />
                <span>Workspace</span>
              </Link>
            </li>

            {resolvedTrail.map((item, index) => {
              const Icon = resolveSymmetricIcon(item);
              const isLast = index === resolvedTrail.length - 1;
              const key = `crumb-${index}`;

              return (
                <li
                  key={`${item.to || item.label}-${index}`}
                  className="flex shrink-0 items-center gap-1"
                >
                  <SolidChevronRightIcon
                    size={14}
                    className="shrink-0 text-zinc-400 dark:text-zinc-500"
                  />
                  {isLast || !item.to ? (
                    <span
                      ref={(node) => {
                        if (node) itemRefs.current.set('current', node);
                        else itemRefs.current.delete('current');
                      }}
                      aria-current={isLast ? 'page' : undefined}
                      className={`${crumb} ${current}`}
                    >
                      {Icon && (
                        <Icon
                          size={15}
                          className="shrink-0 text-indigo-600 dark:text-indigo-400"
                        />
                      )}
                      <span title={item.label}>{item.label}</span>
                    </span>
                  ) : (
                    <Link
                      ref={(node) => {
                        if (node) itemRefs.current.set(key, node);
                        else itemRefs.current.delete(key);
                      }}
                      onMouseEnter={() => handlePreviousEnter(key)}
                      onFocus={() => handlePreviousEnter(key)}
                      onBlur={handleTrackLeave}
                      to={item.to}
                      className={`${crumb} ${crumbLink} group`}
                    >
                      {Icon && (
                        <Icon
                          size={15}
                          className="shrink-0 text-zinc-500 transition-colors group-hover:text-indigo-600 dark:text-zinc-400 dark:group-hover:text-indigo-400"
                        />
                      )}
                      <span>{item.label}</span>
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </header>
    </>
  );
}