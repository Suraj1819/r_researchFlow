import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../lib/utils';

const BRAND = {
  name: 'Research Flow',
  tagline: 'Research & Project Workspace',
  logoUrl: '/researchFlow3.png',
  chatBotUrl: '/chatBot.png',
};

const footerStyles = `
  .rf-footer-lock,
  .rf-footer-lock * {
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
  }
`;

const focus =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500';

const muted = 'text-zinc-500 dark:text-zinc-400';

const routes = {
  home: '/',
  ideas: '/ideas',
  student: '/auth?tab=student-login',
  faculty: '/auth?tab=faculty-login',
  register: '/auth?tab=student-register',
};

function SolidArrowRightIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M13.22 5.22a1.1 1.1 0 0 1 1.56 0l5.75 5.75a1.45 1.45 0 0 1 0 2.06l-5.75 5.75a1.1 1.1 0 0 1-1.56-1.56l3.87-3.87H4.5a1.1 1.1 0 1 1 0-2.2h12.59l-3.87-3.87a1.1 1.1 0 0 1 0-1.56Z" />
    </svg>
  );
}

function SolidArrowUpIcon({ size = 14, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M11.22 3.47a1.1 1.1 0 0 1 1.56 0l5.75 5.75a1.1 1.1 0 0 1-1.56 1.56L13.1 6.91V19.5a1.1 1.1 0 1 1-2.2 0V6.91L7.03 10.78a1.1 1.1 0 0 1-1.56-1.56l5.75-5.75Z" />
    </svg>
  );
}

function SolidProjectsIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" />
    </svg>
  );
}

function SolidWorkflowIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M4.5 3.5A2.25 2.25 0 0 0 2.25 5.75v3A2.25 2.25 0 0 0 4.5 11h3a2.25 2.25 0 0 0 2.25-2.25v-.37h1.6v8.87A2.25 2.25 0 0 0 13.6 19.5h.65v.25A2.25 2.25 0 0 0 16.5 22h3a2.25 2.25 0 0 0 2.25-2.25v-3A2.25 2.25 0 0 0 19.5 14.5h-3a2.25 2.25 0 0 0-2.25 2.25v.55h-.65a.55.55 0 0 1-.55-.55V7.83h.65v.42a2.25 2.25 0 0 0 2.25 2.25h3a2.25 2.25 0 0 0 2.25-2.25v-3A2.25 2.25 0 0 0 19.5 3.5h-3a2.25 2.25 0 0 0-2.25 2.25v.38H9.75v-.38A2.25 2.25 0 0 0 7.5 3.5h-3Z" />
    </svg>
  );
}

function SolidSubmissionIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M8.75 2.25A2 2 0 0 0 6.75 4.25v.5H5.75A2.75 2.75 0 0 0 3 7.5v11.75A2.75 2.75 0 0 0 5.75 22h12.5A2.75 2.75 0 0 0 21 19.25V7.5a2.75 2.75 0 0 0-2.75-2.75h-1v-.5a2 2 0 0 0-2-2h-6.5Zm7.03 8.53a1 1 0 0 0-1.42-1.4l-3.46 3.5-1.25-1.25a1 1 0 1 0-1.42 1.4l1.96 1.96a1 1 0 0 0 1.42 0l4.17-4.21Z" />
    </svg>
  );
}

function SolidHelpIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm-.12 5.2a2.95 2.95 0 0 0-2.83 2.13 1 1 0 1 0 1.92.57c.16-.54.63-.7.91-.7.54 0 .97.35.97.82 0 .45-.28.7-.82 1.07-.72.49-1.28 1.07-1.28 2.14v.24a1 1 0 1 0 2 0v-.16c0-.44.2-.68.78-1.08.77-.53 1.42-1.15 1.42-2.29 0-1.56-1.32-2.67-2.94-2.67Zm.12 10.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" />
    </svg>
  );
}

function SolidBookIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M11.25 6.4c-2.65-2.06-5.95-2.62-8.5-1.75v12.8c2.55-.87 5.85-.31 8.5 1.75V6.4Zm1.5 13.55c2.65-2.06 5.95-2.62 8.5-1.75V5.4c-2.55-.87-5.85-.31-8.5 1.75v12.8Z" />
    </svg>
  );
}

function SolidOverviewIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M4.5 3A2.5 2.5 0 0 0 2 5.5v4A2.5 2.5 0 0 0 4.5 12h5A2.5 2.5 0 0 0 12 9.5v-4A2.5 2.5 0 0 0 9.5 3h-5Zm10 0A2.5 2.5 0 0 0 12 5.5v1A2.5 2.5 0 0 0 14.5 9h5A2.5 2.5 0 0 0 22 6.5v-1A2.5 2.5 0 0 0 19.5 3h-5Zm0 8A2.5 2.5 0 0 0 12 13.5v5A2.5 2.5 0 0 0 14.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-5a2.5 2.5 0 0 0-2.5-2.5h-5Zm-10 3A2.5 2.5 0 0 0 2 16.5v2A2.5 2.5 0 0 0 4.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-2A2.5 2.5 0 0 0 9.5 14h-5Z" />
    </svg>
  );
}

function SolidLoginIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M10.25 3.25A2.75 2.75 0 0 1 13 6v12a2.75 2.75 0 0 1-2.75 2.75h-4.5A1.1 1.1 0 1 1 5.75 18.55h4.5a.55.55 0 0 0 .55-.55V6a.55.55 0 0 0-.55-.55h-4.5a1.1 1.1 0 1 1 0-2.2h4.5Zm5.53 4.17a1.1 1.1 0 0 1 1.56 0l3.48 3.48a1.55 1.55 0 0 1 0 2.2l-3.48 3.48a1.1 1.1 0 1 1-1.56-1.56l1.6-1.6H9.5a1.1 1.1 0 1 1 0-2.2h7.88l-1.6-1.6a1.1 1.1 0 0 1 0-1.56Z" />
    </svg>
  );
}

function SolidUserPlusIcon({ size = 15, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9.5 11.75a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5ZM2.75 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.75 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25ZM19 7.25a1 1 0 0 1 1 1v1.75h1.75a1 1 0 1 1 0 2H20v1.75a1 1 0 1 1-2 0V12h-1.75a1 1 0 1 1 0-2H18V8.25a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

function AiSearchWaveMark({ size = 15, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <circle cx="10.5" cy="10.5" r="6.25" stroke="currentColor" strokeWidth="2.4" />
      <path d="M15.2 15.2 20.5 20.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M4.2 10.5c1.8-1.9 3.6-1.9 5.4 0s3.6 1.9 5.4 0 3.6-1.9 5.2 0"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChatBotBadge({ size = 28, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200/90 bg-white text-zinc-950 shadow-2xs dark:border-white/25 dark:bg-white dark:text-zinc-950',
        className,
      )}
      style={{ width: size, height: size }}
    >
      {!imgFailed ? (
        <img
          src={BRAND.chatBotUrl}
          alt=""
          onError={() => setImgFailed(true)}
          className="h-full w-full scale-105 object-cover"
          draggable={false}
          decoding="async"
        />
      ) : (
        <AiSearchWaveMark size={Math.max(13, Math.round(size * 0.56))} />
      )}
    </span>
  );
}

const exploreLinks = [
  { to: '/#modules', label: 'Features', icon: SolidProjectsIcon },
  { to: '/#how-it-works', label: 'How it works', icon: SolidWorkflowIcon },
  { to: '/#researchflow-ai', label: 'ResearchFlow AI', isAi: true },
  { to: '/#automation', label: 'Workflows', icon: SolidSubmissionIcon },
  { to: '/#faq', label: 'FAQ', icon: SolidHelpIcon },
  { to: routes.ideas, label: 'Project ideas', icon: SolidBookIcon },
];

const workspaceLinks = [
  { to: '/#roles', label: 'Workspaces', icon: SolidOverviewIcon },
  { to: routes.student, label: 'Student sign in', icon: SolidLoginIcon },
  { to: routes.faculty, label: 'Faculty sign in', icon: SolidSubmissionIcon },
  { to: routes.register, label: 'Register', icon: SolidUserPlusIcon },
];

const landingAnchors = new Set([
  'roles',
  'modules',
  'how-it-works',
  'navigator',
  'researchflow-ai',
  'automation',
  'faq',
]);

const legacyAnchors = {
  features: 'modules',
  workflow: 'how-it-works',
};

function getLandingAnchor(hash) {
  if (!hash || hash === '#') return null;

  try {
    const raw = decodeURIComponent(hash.replace(/^#/, ''));
    const id = Object.prototype.hasOwnProperty.call(legacyAnchors, raw)
      ? legacyAnchors[raw]
      : raw;

    return landingAnchors.has(id) ? id : null;
  } catch {
    return null;
  }
}

function preferredScrollBehavior() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
}

function scrollToLandingAnchor(id) {
  if (!id || typeof document === 'undefined') return false;

  const element = document.getElementById(id);
  if (!element) return false;

  element.scrollIntoView({
    behavior: preferredScrollBehavior(),
    block: 'start',
  });

  return true;
}

function scrollToTop(behavior = preferredScrollBehavior()) {
  if (typeof window === 'undefined') return;
  window.scrollTo({ top: 0, left: 0, behavior });
}

function isPlainClick(event) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

function useFooterNavigation() {
  const location = useLocation();

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return undefined;
    }

    const anchor = location.pathname === '/'
      ? getLandingAnchor(location.hash)
      : null;

    if (!anchor) {
      if (!location.hash && location.state?.researchFlowFooterTop) {
        const frame = window.requestAnimationFrame(() => scrollToTop('auto'));
        return () => window.cancelAnimationFrame(frame);
      }
      return undefined;
    }

    let observer;
    let timeout;
    let frame;
    let cancelled = false;

    const stopWatching = () => {
      observer?.disconnect();
      if (timeout !== undefined) window.clearTimeout(timeout);
    };

    const tryScroll = () => {
      if (cancelled || !document.getElementById(anchor)) return false;

      stopWatching();
      if (frame !== undefined) window.cancelAnimationFrame(frame);

      frame = window.requestAnimationFrame(() => {
        if (!cancelled) scrollToLandingAnchor(anchor);
      });

      return true;
    };

    if (!tryScroll() && typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(tryScroll);
      observer.observe(document.body, { childList: true, subtree: true });
      timeout = window.setTimeout(stopWatching, 3000);
    }

    return () => {
      cancelled = true;
      stopWatching();
      if (frame !== undefined) window.cancelAnimationFrame(frame);
    };
  }, [
    location.pathname,
    location.hash,
    location.key,
    location.state?.researchFlowFooterTop,
  ]);

  const handleLinkClick = (event, to) => {
    if (!isPlainClick(event)) return;

    if (to === routes.home && location.pathname === '/' && !location.hash) {
      event.preventDefault();
      scrollToTop();
      return;
    }

    if (to.startsWith('/#') && location.pathname === '/') {
      const anchor = getLandingAnchor(to.slice(1));
      const current = getLandingAnchor(location.hash);

      if (anchor && anchor === current && scrollToLandingAnchor(anchor)) {
        event.preventDefault();
      }
    }
  };

  const getLinkState = (to) =>
    to.startsWith('/#') ? undefined : { researchFlowFooterTop: true };

  return { handleLinkClick, getLinkState };
}

function OriginalBrandIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" className="h-full w-full">
      <rect width="48" height="48" rx="24" fill="#000" />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#e4e4e7" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a1a1aa" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BrandLogo({ src = BRAND.logoUrl, className }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => setImgFailed(false), [src]);

  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border border-zinc-200/90 bg-white shadow-2xs dark:border-white/15 dark:bg-white',
        className,
      )}
    >
      {src && !imgFailed ? (
        <img
          src={src}
          alt=""
          onError={() => setImgFailed(true)}
          className="h-full w-full scale-105 object-cover"
          draggable={false}
          decoding="async"
        />
      ) : (
        <OriginalBrandIcon />
      )}
    </span>
  );
}

function FooterNav({
  title,
  items,
  handleLinkClick,
  getLinkState,
  explore = false,
}) {
  return (
    <nav aria-label={title} className="min-w-0">
      <h2 className="mb-2.5 px-1 text-[12px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        {title}
      </h2>

      <ul
        className={cn(
          'grid min-w-0 gap-1',
          explore ? 'grid-cols-2 gap-x-2' : 'grid-cols-2 gap-x-2 sm:grid-cols-1',
        )}
      >
        {items.map(({ to, label, icon: Icon, isAi }) => (
          <li key={to} className="min-w-0">
            <Link
              to={to}
              state={getLinkState(to)}
              onClick={(event) => handleLinkClick(event, to)}
              className={cn(
                'group flex min-h-10 w-full min-w-0 items-center justify-between gap-1.5 rounded-full px-1 py-1 text-[12.5px] font-medium text-zinc-600 transition-colors hover:bg-zinc-100/90 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-white sm:px-1.5 sm:text-[13px]',
                focus,
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                {isAi ? (
                  <ChatBotBadge
                    size={28}
                    className="transition-transform duration-200 group-hover:scale-105 sm:h-8 sm:w-8"
                  />
                ) : (
                  <span
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-zinc-200/80 bg-white text-zinc-700 shadow-2xs transition-colors group-hover:border-zinc-300 group-hover:bg-zinc-900 group-hover:text-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:group-hover:border-zinc-700 dark:group-hover:bg-white dark:group-hover:text-zinc-950 sm:h-8 sm:w-8"
                    aria-hidden="true"
                  >
                    <Icon size={15} />
                  </span>
                )}
                <span className="truncate">{label}</span>
              </span>
              <SolidArrowRightIcon
                size={13}
                className="mr-1 hidden shrink-0 text-zinc-400 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 dark:text-zinc-500 sm:block"
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function PublicFooter() {
  const { handleLinkClick, getLinkState } = useFooterNavigation();

  return (
    <>
      <style>{footerStyles}</style>
      <footer
        onMouseDown={(e) => {
          if (e.detail > 1) e.preventDefault();
        }}
        onSelectStart={(e) => e.preventDefault()}
        className="rf-footer-lock mx-auto w-full max-w-[1312px] select-none px-3 pb-5 pt-4 text-zinc-950 dark:text-zinc-100 sm:px-5 sm:pb-8 sm:pt-6"
      >
        <div className="overflow-hidden rounded-[28px] border border-zinc-200/90 bg-white shadow-[0_12px_36px_-22px_rgba(24,24,27,0.18)] dark:border-zinc-800 dark:bg-[#0e0e11] dark:shadow-none sm:rounded-[32px]">
          <div className="grid min-w-0 grid-cols-1 gap-5 p-4 sm:grid-cols-2 sm:gap-6 sm:p-7 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.35fr)_minmax(0,0.85fr)] lg:items-start lg:gap-8 lg:p-8">
            <div className="min-w-0 sm:col-span-2 lg:col-span-1">
              <Link
                to={routes.home}
                state={getLinkState(routes.home)}
                onClick={(event) => handleLinkClick(event, routes.home)}
                className={cn('inline-flex max-w-full items-center gap-3 rounded-full py-0.5', focus)}
                aria-label="Research Flow home"
              >
                <BrandLogo />
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-bold tracking-tight text-zinc-950 dark:text-white">
                    {BRAND.name}
                  </span>
                  <span className={cn('mt-0.5 block truncate text-xs font-medium', muted)}>
                    {BRAND.tagline}
                  </span>
                </span>
              </Link>

              <p className={cn('mt-3 max-w-xs text-sm leading-6 sm:mt-4', muted)}>
                Manage academic projects, organise team submissions and track faculty feedback in one workspace.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-5">
                <Link
                  to={routes.register}
                  state={getLinkState(routes.register)}
                  onClick={(event) => handleLinkClick(event, routes.register)}
                  className={cn(
                    'inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-4 text-[13px] font-semibold text-white shadow-2xs transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200',
                    focus,
                  )}
                >
                  <span>Create an account</span>
                  <SolidArrowRightIcon size={15} />
                </Link>
                <Link
                  to={routes.student}
                  state={getLinkState(routes.student)}
                  onClick={(event) => handleLinkClick(event, routes.student)}
                  className={cn(
                    'inline-flex h-10 items-center rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-[13px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white',
                    focus,
                  )}
                >
                  Sign in
                </Link>
              </div>
            </div>

            <div className="min-w-0 border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80 sm:pt-5 lg:border-t-0 lg:pt-0">
              <FooterNav
                title="Explore"
                items={exploreLinks}
                handleLinkClick={handleLinkClick}
                getLinkState={getLinkState}
                explore
              />
            </div>

            <div className="min-w-0 border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-5 lg:pt-0">
              <FooterNav
                title="Your workspace"
                items={workspaceLinks}
                handleLinkClick={handleLinkClick}
                getLinkState={getLinkState}
              />
            </div>
          </div>

          <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-zinc-200/85 bg-zinc-50/70 px-4 py-3.5 dark:border-zinc-800/85 dark:bg-zinc-900/40 sm:px-7 lg:px-8">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className={cn('text-xs font-medium', muted)}>
                © {new Date().getFullYear()} {BRAND.name}
              </p>
              <span aria-hidden="true" className="hidden h-3.5 w-px bg-zinc-300 dark:bg-zinc-700 sm:inline-block" />
              <span className={cn('hidden text-xs sm:inline', muted)}>
                Academic research &amp; supervision
              </span>
            </div>

            <button
              type="button"
              onClick={() => scrollToTop()}
              className={cn(
                'inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-zinc-700 shadow-2xs transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white',
                focus,
              )}
            >
              <span>Back to top</span>
              <SolidArrowUpIcon size={14} />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}