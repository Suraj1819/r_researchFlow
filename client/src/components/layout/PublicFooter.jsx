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

  /* Neutral navigation glyphs: preserve geometry and adapt contrast by theme. */
  .rf-footer-icon-image { filter: grayscale(1) brightness(1.28); }
  .dark .rf-footer-icon-image { filter: grayscale(1) brightness(2.45); }
  .rf-footer-link[aria-current] .rf-footer-icon-image:not(.rf-footer-ai-image) {
    filter: hue-rotate(-45deg) saturate(0.78) brightness(1.12);
  }
  .dark .rf-footer-link[aria-current] .rf-footer-icon-image:not(.rf-footer-ai-image) {
    filter: hue-rotate(-45deg) saturate(0.75) brightness(1.72);
  }

  /* Show the supplied AI logo without applying the purple icon filter. */
  .rf-footer-ai-image,
  .dark .rf-footer-ai-image {
    background: white;
    border-radius: 50%;
    transform: scale(1.12);
    filter: none;
  }

  /* White glyph on the primary royal blue CTA, in either theme. */
  .rf-footer-icon-primary .rf-footer-icon-image,
  .dark .rf-footer-icon-primary .rf-footer-icon-image {
    filter: brightness(0) invert(1);
  }

  .rf-footer-link {
    position: relative;
    isolation: isolate;
  }
  .rf-footer-link::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: 999px;
    background: rgba(49, 89, 212, 0.07);
    opacity: 0;
    transform: translateX(-4px);
    transition: opacity 160ms ease, transform 240ms cubic-bezier(.22,1,.36,1);
    pointer-events: none;
  }
  .rf-footer-link[aria-current]::before,
  .rf-footer-link:focus-visible::before {
    opacity: 1;
    transform: translateX(0);
  }
  .dark .rf-footer-link::before { background: rgba(147, 180, 255, 0.10); }
  @media (hover: hover) {
    .rf-footer-link:hover::before {
      opacity: 1;
      transform: translateX(0);
    }
    .rf-footer-link:hover .rf-footer-arrow {
      opacity: 1;
      transform: translateX(0);
    }
  }
  .rf-footer-link:focus-visible .rf-footer-arrow,
  .rf-footer-link[aria-current] .rf-footer-arrow {
    opacity: 1;
    transform: translateX(0);
  }
  @media (prefers-reduced-motion: reduce) {
    .rf-footer-lock *, .rf-footer-lock *::before {
      transition: none !important;
    }
  }
`;

const focus =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500';

const muted = 'text-zinc-600 dark:text-zinc-400';

// Same brand palette as PublicHeader.
const primaryButton = 'border-transparent bg-[#3159d4] text-white hover:bg-[#2749b9] dark:bg-[#4567d8] dark:text-white dark:hover:bg-[#3858c4]';
const secondaryButton = 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700';

const footerTones = {
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  violet: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  neutral: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
};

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

// Files live in client/public/researchFlowIcons and are served at /researchFlowIcons/.
const ICON_BASE = '/researchFlowIcons';

function FooterIcon({ file, fallback: Fallback, tone = 'neutral', size = 32, className = '', primary = false }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [file]);

  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center overflow-hidden rounded-full',
        primary && 'rf-footer-icon-primary text-white',
        file === 'rf-ai.png' && 'bg-white',
        failed && !primary && (footerTones[tone] || footerTones.neutral),
        className,
      )}
      style={{ width: size, height: size, ...(file === 'rf-ai.png' ? { borderRadius: '50%', overflow: 'hidden', clipPath: 'circle(50%)' } : {}) }}
    >
      {!failed ? (
        <img
          src={`${ICON_BASE}/${file}`}
          alt=""
          width={size}
          height={size}
          className={cn('rf-footer-icon-image block h-full w-full object-contain', file === 'rf-ai.png' && 'rf-footer-ai-image')}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
        />
      ) : Fallback ? (
        <Fallback size={Math.max(12, Math.round(size * 0.5))} />
      ) : null}
    </span>
  );
}

const exploreLinks = [
  { to: '/#modules', label: 'Features', file: 'rf-features.png', icon: SolidProjectsIcon, tone: 'sky' },
  { to: '/#how-it-works', label: 'How it works', file: 'rf-how-it-works.png', icon: SolidWorkflowIcon, tone: 'neutral' },
  { to: '/#researchflow-ai', label: 'ResearchFlow AI', file: 'rf-ai.png', icon: AiSearchWaveMark, tone: 'violet' },
  { to: '/#automation', label: 'Workflows', file: 'rf-workflows.png', icon: SolidSubmissionIcon, tone: 'emerald' },
  { to: '/#faq', label: 'FAQ', file: 'rf-faq.png', icon: SolidHelpIcon, tone: 'neutral' },
  { to: routes.ideas, label: 'Project ideas', file: 'rf-project-ideas.png', icon: SolidBookIcon, tone: 'violet' },
];

const workspaceLinks = [
  { to: '/#roles', label: 'Workspaces', file: 'rf-workspaces.png', icon: SolidOverviewIcon, tone: 'neutral' },
  { to: routes.student, label: 'Student sign in', file: 'rf-login.png', icon: SolidLoginIcon, tone: 'sky' },
  { to: routes.faculty, label: 'Faculty sign in', file: 'rf-login.png', icon: SolidLoginIcon, tone: 'emerald' },
  { to: routes.register, label: 'Register', file: 'rf-register.png', icon: SolidUserPlusIcon, tone: 'violet' },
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

  const getCurrentLink = (to) => {
    if (to.startsWith('/#')) {
      const anchor = getLandingAnchor(to.slice(1));
      return location.pathname === '/' && anchor === getLandingAnchor(location.hash)
        ? 'location'
        : undefined;
    }
    const target = to.split('?');
    if (location.pathname !== target[0]) return undefined;
    if (!target[1]) return 'page';
    const expectedTab = new URLSearchParams(target[1]).get('tab');
    return new URLSearchParams(location.search).get('tab') === expectedTab
      ? 'page'
      : undefined;
  };

  return { handleLinkClick, getLinkState, getCurrentLink };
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
  getCurrentLink,
  explore = false,
}) {
  return (
    <nav aria-label={title} className="min-w-0">
      <h2 className="mb-2 px-2 text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
        {title}
      </h2>

      <ul className={cn(
        'grid min-w-0 grid-cols-2 gap-x-1.5 gap-y-0.5',
        !explore && 'lg:grid-cols-1',
      )}>
        {items.map(({ to, label, file, icon: Icon, tone = 'neutral' }) => {
          const current = getCurrentLink(to);
          return (
            <li key={to} className="min-w-0">
              <Link
                to={to}
                state={getLinkState(to)}
                onClick={(event) => handleLinkClick(event, to)}
                aria-current={current}
                className={cn(
                  'rf-footer-link group flex min-h-10 w-full min-w-0 items-center gap-2 rounded-full px-1.5 py-1.5 text-xs font-medium leading-4 touch-manipulation transition-colors sm:min-h-11 sm:px-2 sm:text-[13px]',
                  current
                    ? 'text-blue-800 dark:text-blue-200'
                    : 'text-zinc-600 hover:text-blue-800 dark:text-zinc-400 dark:hover:text-blue-200',
                  focus,
                )}
              >
                <FooterIcon file={file} fallback={Icon} tone={tone} size={32} />
                <span className="min-w-0 flex-1 break-words leading-4">{label}</span>
                <SolidArrowRightIcon
                  size={12}
                  className="rf-footer-arrow hidden shrink-0 -translate-x-1 text-zinc-400 opacity-0 transition-[opacity,transform] duration-200 dark:text-zinc-500 xl:block"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function PublicFooter() {
  const { handleLinkClick, getLinkState, getCurrentLink } = useFooterNavigation();
  const navigation = { handleLinkClick, getLinkState, getCurrentLink };

  return (
    <>
      <style>{footerStyles}</style>

      <footer
        onMouseDown={(event) => {
          if (event.detail > 1) event.preventDefault();
        }}
        onSelectStart={(event) => event.preventDefault()}
        className="rf-footer-lock mx-auto w-full max-w-[1312px] select-none px-3 pb-5 pt-4 text-zinc-950 dark:text-zinc-100 sm:px-5 sm:pb-7 sm:pt-5"
      >
        <div className="overflow-hidden rounded-[26px] border border-zinc-200/90 bg-white shadow-[0_12px_36px_-26px_rgba(24,24,27,0.20)] dark:border-zinc-800 dark:bg-[#18181b] dark:shadow-none sm:rounded-[28px]">
          <div className="grid min-w-0 grid-cols-1 gap-5 p-4 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] sm:gap-5 sm:p-6 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,1.42fr)_minmax(0,0.82fr)] lg:items-start lg:gap-7 lg:p-7">

            {/* ResearchFlow brand and account actions */}
            <div className="min-w-0 sm:col-span-2 lg:col-span-1">
              <Link
                to={routes.home}
                state={getLinkState(routes.home)}
                onClick={(event) => handleLinkClick(event, routes.home)}
                className={cn('inline-flex max-w-full min-w-0 items-center gap-2.5 rounded-full', focus)}
                aria-label="Research Flow home"
              >
                <BrandLogo className="h-11 w-11 sm:h-12 sm:w-12" />
                <span className="min-w-0">
                  <span className="block text-[17px] font-semibold leading-6 tracking-[-0.035em] text-zinc-950 dark:text-white">
                    {BRAND.name}
                  </span>
                  <span className={cn('mt-0.5 block text-xs leading-4', muted)}>
                    {BRAND.tagline}
                  </span>
                </span>
              </Link>

              <p className={cn('mt-3 max-w-xs text-sm leading-[1.6]', muted)}>
                Manage academic projects, organise team submissions and track faculty feedback in one workspace.
              </p>

              <div className="mt-4 flex min-w-0 flex-wrap items-center gap-2">
                <Link
                  to={routes.register}
                  state={getLinkState(routes.register)}
                  onClick={(event) => handleLinkClick(event, routes.register)}
                  className={cn(
                    'group inline-flex min-h-10 min-w-0 items-center justify-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors',
                    primaryButton,
                    focus,
                  )}
                >
                  <FooterIcon file="rf-register.png" fallback={SolidUserPlusIcon} tone="violet" size={23} primary />
                  <span>Create account</span>
                </Link>

                <Link
                  to={routes.student}
                  state={getLinkState(routes.student)}
                  onClick={(event) => handleLinkClick(event, routes.student)}
                  className={cn(
                    'inline-flex min-h-10 min-w-0 items-center justify-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold transition-colors',
                    secondaryButton,
                    focus,
                  )}
                >
                  <FooterIcon file="rf-login.png" fallback={SolidLoginIcon} tone="sky" size={23} />
                  Sign in
                </Link>
              </div>
            </div>

            {/* Navigation: compact two-column links on mobile, separated
                groups on desktop. No truncated mobile labels. */}
            <div className="min-w-0 border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
              <FooterNav title="Explore" items={exploreLinks} explore {...navigation} />
            </div>

            <div className="min-w-0 border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
              <FooterNav title="Your workspace" items={workspaceLinks} {...navigation} />
            </div>
          </div>

          {/* Quiet bottom row, without an extra heavy surface. */}
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-zinc-100 px-4 py-3 dark:border-zinc-700/60 sm:px-6 lg:px-7">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
              <p className={cn('text-xs font-medium', muted)}>
                © {new Date().getFullYear()} {BRAND.name}
              </p>
              <span aria-hidden="true" className="hidden h-3 w-px bg-zinc-200 dark:bg-zinc-700 sm:inline-block" />
              <span className="hidden text-xs text-zinc-500 dark:text-zinc-400 sm:inline">
                Academic research &amp; supervision
              </span>
            </div>

            <button
              type="button"
              onClick={() => scrollToTop()}
              className={cn(
                'inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors',
                secondaryButton,
                focus,
              )}
            >
              <span>Back to top</span>
              <FooterIcon file="rf-back-to-top.png" fallback={SolidArrowUpIcon} size={21} />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
