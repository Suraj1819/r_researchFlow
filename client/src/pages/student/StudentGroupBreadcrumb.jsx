import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const BRAND = {
  name: 'Research Flow',
  tagline: 'Research & Project Workspace',
  // AppLayout ki tarah yahan bhi baad mein logo image URL daal sakte hain:
  logoUrl: '',
};

/* The breadcrumb is rendered by every student page (also while a page is
   loading), so the width rule lives here. Whatever page is open, the wrappers
   around it get the same unconstrained width and the bar never jumps. */
const breadcrumbStyles = `
  /*
    Shared shell rules for every student page that mounts this bar
    (My Groups, Project Wizard, submission, …). Keeping them ONLY here
    stops the sticky bar and content width from jumping on navigation.
  */
  :where(main, [role="main"]):has(.student-breadcrumb),
  :where(main, [role="main"]) :where(div, section, article):has(.student-breadcrumb),
  :where(div, section, article):has(> .student-breadcrumb) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.student-breadcrumb),
  :where(div, section, article):has(> .student-breadcrumb) {
    padding-block-start: 0 !important;
  }

  .student-breadcrumb {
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
`;

/* -------------------------------------------------------
   Circular Brand Logo Container (Symmetric with AppLayout)
------------------------------------------------------- */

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
      className={`relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-600 shadow-xs ring-2 ring-indigo-500/15 sm:h-9 sm:w-9 dark:ring-white/10 ${className}`}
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

/* -------------------------------------------------------
   100% Solid-Filled Geometric Icons (Matching AppLayout)
------------------------------------------------------- */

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

/* -------------------------------------------------------
   Map passed Lucide / route icons to our Solid Icon Set
   for 100% visual symmetry across all pages
------------------------------------------------------- */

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

function resolveSymmetricIcon(item) {
  if (!item) return null;

  if (typeof item.to === 'string') {
    if (item.to === '/app/dashboard') return SolidOverviewIcon;
    if (item.to === '/app/projects/new') return SolidProjectNewIcon;
    if (item.to === '/app/projects/join') return SolidKeyIcon;
    if (item.to.startsWith('/app/projects')) return SolidProjectsIcon;
    if (item.to.startsWith('/app/groups')) return SolidGroupsIcon;
    if (item.to.startsWith('/app/tasks')) return SolidTasksIcon;
    if (item.to.startsWith('/app/ideas')) return SolidIdeasIcon;
    if (item.to.startsWith('/app/meetings')) return SolidVideoIcon;
    if (item.to.startsWith('/app/invitations')) return SolidMailIcon;
    if (item.to.startsWith('/app/notifications')) return SolidBellIcon;
    if (item.to.startsWith('/app/profile')) return SolidProfileIcon;
    if (item.to.startsWith('/app/settings')) return SolidSettingsIcon;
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
  'inline-flex h-8.5 touch-manipulation items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all duration-150 motion-safe:active:scale-95 sm:h-9 sm:px-3.5 sm:text-[13.5px]';
const current =
  'bg-indigo-50/95 text-indigo-700 shadow-2xs ring-1 ring-inset ring-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/25';
const crumbLink =
  'text-zinc-600 hover:bg-zinc-100/90 hover:text-zinc-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-white';

/**
- Props
-  - submission: legacy flag -> "My Groups > Project Submission"
-  - items: custom trail after "Workspace", e.g.
-      [{ label: 'Projects', to: '/app/projects', icon: FolderKanban },
-       { label: project.title, icon: FileText }]
-    The last item is always the current page.
-  - Neither prop -> "My Groups" (current page)
 */
export default function StudentGroupBreadcrumb({ submission = false, items = null }) {
  return (
    <>
      <style>{breadcrumbStyles}</style>
      <header className="student-breadcrumb sticky top-[4.25rem] z-30 flex h-12 w-full min-w-0 items-center gap-2.5 rounded-full border border-zinc-200/90 bg-white/95 px-2.5 shadow-xs backdrop-blur-md transition-all duration-200 sm:h-14 sm:gap-3 sm:px-4 lg:top-2.5 dark:border-zinc-800/90 dark:bg-[#0e0e11]/95">
        <Link
          to="/app/dashboard"
          aria-label={BRAND.name}
          title={BRAND.name}
          className="shrink-0 touch-manipulation rounded-full transition-transform motion-safe:active:scale-95"
        >
          <BrandLogo />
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

        <nav aria-label="Breadcrumb" className="rf-crumb-scroll min-w-0 flex-1 overflow-x-auto">
          <ol className="flex min-w-0 items-center gap-1 text-zinc-600 dark:text-zinc-300">
            <li className="hidden shrink-0 items-center gap-1.5 sm:flex">
              <Link
                to="/app/dashboard"
                className="inline-flex h-8.5 touch-manipulation items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100/90 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-white"
              >
                <SolidOverviewIcon size={15} className="text-zinc-400 dark:text-zinc-500" />
                <span>Workspace</span>
              </Link>
              <SolidChevronRightIcon size={14} className="shrink-0 text-zinc-400 dark:text-zinc-500" />
            </li>

            {items ? (
              items.map((item, index) => {
                const Icon = resolveSymmetricIcon(item);
                const last = index === items.length - 1;
                return (
                  <li
                    key={`${item.label}-${index}`}
                    className={`flex items-center gap-1 ${last ? 'min-w-0' : 'shrink-0'}`}
                  >
                    {index > 0 && (
                      <SolidChevronRightIcon
                        size={14}
                        className="shrink-0 text-zinc-400 dark:text-zinc-500"
                      />
                    )}
                    {last || !item.to ? (
                      <span
                        aria-current={last ? 'page' : undefined}
                        className={`${crumb} ${current} min-w-0`}
                      >
                        {Icon && (
                          <Icon
                            size={15}
                            className="shrink-0 text-indigo-600 dark:text-indigo-400"
                          />
                        )}
                        <span className="truncate" title={item.label}>
                          {item.label}
                        </span>
                      </span>
                    ) : (
                      <Link to={item.to} className={`${crumb} ${crumbLink} group shrink-0`}>
                        {Icon && (
                          <Icon
                            size={15}
                            className="shrink-0 text-zinc-400 transition-colors group-hover:text-indigo-600 dark:text-zinc-500 dark:group-hover:text-indigo-400"
                          />
                        )}
                        <span>{item.label}</span>
                      </Link>
                    )}
                  </li>
                );
              })
            ) : (
              <>
                <li className="shrink-0">
                  {submission ? (
                    <Link to="/app/groups" className={`${crumb} ${crumbLink} group shrink-0`}>
                      <SolidGroupsIcon
                        size={15}
                        className="shrink-0 text-zinc-400 transition-colors group-hover:text-indigo-600 dark:text-zinc-500 dark:group-hover:text-indigo-400"
                      />
                      <span>My Groups</span>
                    </Link>
                  ) : (
                    <span aria-current="page" className={`${crumb} ${current} shrink-0`}>
                      <SolidGroupsIcon
                        size={15}
                        className="shrink-0 text-indigo-600 dark:text-indigo-400"
                      />
                      <span>My Groups</span>
                    </span>
                  )}
                </li>
                {submission && (
                  <li className="flex min-w-0 items-center gap-1">
                    <SolidChevronRightIcon
                      size={14}
                      className="shrink-0 text-zinc-400 dark:text-zinc-500"
                    />
                    <span aria-current="page" className={`${crumb} ${current} min-w-0`}>
                      <SolidSubmissionIcon
                        size={15}
                        className="hidden shrink-0 text-indigo-600 sm:block dark:text-indigo-400"
                      />
                      <span className="truncate">Project Submission</span>
                    </span>
                  </li>
                )}
              </>
            )}
          </ol>
        </nav>
      </header>
    </>
  );
}