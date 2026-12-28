import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../lib/ThemeContext';
import { cn } from '../../lib/utils';

const BRAND = {
  name: 'Research Flow',
  tagline: 'Research & Project Workspace',
  logoUrl: '/researchFlow3.png',
  chatBotUrl: '/chatBot.png',
};

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const headerStyles = `
  .rf-header-lock,
  .rf-header-lock * {
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
  }

  .rf-header-icon-image {
    display: block;
    flex-shrink: 0;
    object-fit: contain;
  }

  .rf-header-icon-image { filter: grayscale(1) brightness(1.28); }
  .dark .rf-header-icon-image { filter: grayscale(1) brightness(2.45); }
  .rf-header-active .rf-header-icon-image {
    filter: hue-rotate(-45deg) saturate(0.78) brightness(1.12);
  }
  .dark .rf-header-active .rf-header-icon-image {
    filter: hue-rotate(-45deg) saturate(0.75) brightness(1.72);
  }

  .rf-header-icon-inverse .rf-header-icon-image {
    filter: brightness(0) invert(1);
  }
  .dark .rf-header-icon-inverse .rf-header-icon-image {
    filter: brightness(0) invert(1);
  }

  /* Keep the real AI logo circular, even when the file has a white square. */
  .rf-header-ai-badge {
    position: relative;
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border-radius: 50%;
    clip-path: circle(50%);
    background: #fff;
    color: #145363;
  }

  .rf-header-ai-badge > img {
    display: block;
    flex: 0 0 auto;
    width: 100%;
    height: 100%;
    object-fit: contain;
    border-radius: 50%;
    transform: scale(1.12);
    filter: none !important;
  }

  .rf-pub-pill {
    position: absolute;
    top: 0;
    left: 0;
    border-radius: 9999px;
    pointer-events: none;
    will-change: transform, width, height, opacity;
    transition:
      transform 280ms ${EASE},
      width 280ms ${EASE},
      height 280ms ${EASE},
      opacity 180ms ease;
  }

  .rf-pub-pill--hover {
    z-index: 0;
    background: rgba(49, 89, 212, 0.07);
  }
  :is(.dark .rf-pub-pill--hover) {
    background: rgba(147, 180, 255, 0.10);
  }

  .rf-header-outer {
    transition: padding 420ms ${EASE};
    will-change: padding;
  }

  .rf-header-shell {
    transition:
      max-width 460ms ${EASE},
      border-radius 460ms ${EASE},
      padding-inline 420ms ${EASE},
      padding-block 360ms ${EASE},
      background-color 280ms ease,
      box-shadow 420ms ${EASE};
    will-change: max-width, border-radius, box-shadow;
  }

  .rf-overlay-collapse {
    display: grid;
    grid-template-rows: 0fr;
    opacity: 0;
    translate: 0 -8px;
    scale: 0.985;
    pointer-events: none;
    visibility: hidden;
    transition:
      grid-template-rows 340ms ${EASE},
      opacity 220ms ease,
      translate 340ms ${EASE},
      scale 340ms ${EASE},
      visibility 0s linear 340ms;
  }

  .rf-overlay-collapse[data-open='true'] {
    grid-template-rows: 1fr;
    opacity: 1;
    translate: 0 0;
    scale: 1;
    pointer-events: auto;
    visibility: visible;
    transition:
      grid-template-rows 360ms ${EASE},
      opacity 240ms ease 40ms,
      translate 360ms ${EASE},
      scale 360ms ${EASE},
      visibility 0s;
  }

  .rf-overlay-inner {
    overflow: hidden;
    min-height: 0;
  }

  .rf-tagline-collapse {
    display: grid;
    grid-template-rows: 1fr;
    opacity: 1;
    transition: grid-template-rows 320ms ${EASE}, opacity 200ms ease;
  }

  .rf-tagline-collapse[data-collapsed='true'] {
    grid-template-rows: 0fr;
    opacity: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .rf-pub-pill,
    .rf-header-outer,
    .rf-header-shell,
    .rf-overlay-collapse,
    .rf-tagline-collapse {
      transition: none;
    }
  }
`;

function OriginalBrandIcon({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label={`${BRAND.name} logo`} className="h-full w-full">
      <rect width="48" height="48" rx="24" fill="#000000" />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#e4e4e7" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a1a1aa" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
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
      className={cn(
        'relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/5 transition-transform duration-300 dark:bg-white dark:ring-white/10',
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={BRAND.name}
          onError={() => setImgFailed(true)}
          className="h-full w-full scale-105 object-cover"
          draggable={false}
          decoding="async"
        />
      ) : (
        <OriginalBrandIcon size={36} />
      )}
    </div>
  );
}

// PNG files: client/public/researchFlowIcons/ (Vite public directory).
const HEADER_ICON_BASE = '/researchFlowIcons';

function HeaderPngIcon({ file, fallback, size = 15, className = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [file]);
  const box = Math.ceil(size * 1.28);
  return failed ? fallback : (
    <img
      src={`${HEADER_ICON_BASE}/${file}`}
      alt=""
      aria-hidden="true"
      width={box}
      height={box}
      className={cn('rf-header-icon-image', className)}
      style={{ width: box, height: box }}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

const solid = (file, d) =>
  function SolidIcon({ size = 15, className = '' }) {
    return (
      <HeaderPngIcon
        file={file}
        size={size}
        className={className}
        fallback={
          <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cn('shrink-0', className)}>
            <path fillRule="evenodd" clipRule="evenodd" d={d} />
          </svg>
        }
      />
    );
  };

const GridIcon = solid('rf-features.png', 
  'M4.5 3A2.5 2.5 0 0 0 2 5.5v4A2.5 2.5 0 0 0 4.5 12h5A2.5 2.5 0 0 0 12 9.5v-4A2.5 2.5 0 0 0 9.5 3h-5Zm10 0A2.5 2.5 0 0 0 12 5.5v1A2.5 2.5 0 0 0 14.5 9h5A2.5 2.5 0 0 0 22 6.5v-1A2.5 2.5 0 0 0 19.5 3h-5Zm0 8A2.5 2.5 0 0 0 12 13.5v5A2.5 2.5 0 0 0 14.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-5a2.5 2.5 0 0 0-2.5-2.5h-5Zm-10 3A2.5 2.5 0 0 0 2 16.5v2A2.5 2.5 0 0 0 4.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-2A2.5 2.5 0 0 0 9.5 14h-5Z',
);
const FlowIcon = solid('rf-how-it-works.png', 'M3 3h7v7H7.5v4.5H14V14h7v7h-7v-4.5H5.5V10H3z');
const HelpIcon = solid('rf-faq.png', 
  'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4.5c-2 0-3.5 1.3-3.5 3.2h2c0-.8.6-1.3 1.5-1.3s1.5.5 1.5 1.3c0 1.4-2.5 1.7-2.5 4.1h2c0-1.6 2.5-2 2.5-4.2 0-1.9-1.5-3.1-3.5-3.1ZM11 15.5v2h2v-2Z',
);
const BulbIcon = solid('rf-project-ideas.png', 
  'M12 2a7 7 0 0 0-4.38 12.46c.64.52 1.11 1.21 1.28 2.04h6.2c.17-.83.64-1.52 1.28-2.04A7 7 0 0 0 12 2ZM9 18h6a1.05 1.05 0 0 1 0 2.1H9A1.05 1.05 0 1 1 9 18Zm1.4 3.1h3.2a.8.8 0 0 1 0 1.6h-3.2a.8.8 0 0 1 0-1.6Z',
);
const FolderIcon = solid('rf-features.png', 
  'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z',
);
const UsersIcon = solid('rf-workspaces.png', 
  'M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z',
);
const ReviewIcon = solid('rf-review.png', 
  'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z',
);
const InboxIcon = solid('rf-submission-groups.png', 
  'M5 3h14l3 10v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6zm1.5 2-2 8H9a3 3 0 0 0 6 0h4.5l-2-8z',
);
const SunIcon = solid('rf-sun.png', 
  'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 1.75a1.1 1.1 0 0 1 1.1 1.1v1.55a1.1 1.1 0 1 1-2.2 0V2.85A1.1 1.1 0 0 1 12 1.75Zm0 16.7a1.1 1.1 0 0 1 1.1 1.1v1.55a1.1 1.1 0 1 1-2.2 0v-1.55a1.1 1.1 0 0 1 1.1-1.1ZM4.75 4.75a1.1 1.1 0 0 1 1.56 0l1.1 1.1a1.1 1.1 0 1 1-1.56 1.56l-1.1-1.1a1.1 1.1 0 0 1 0-1.56Zm11.84 11.84a1.1 1.1 0 0 1 1.56 0l1.1 1.1a1.1 1.1 0 1 1-1.56 1.56l-1.1-1.1a1.1 1.1 0 0 1 0-1.56ZM1.75 12a1.1 1.1 0 0 1 1.1-1.1H4.4a1.1 1.1 0 1 1 0 2.2H2.85A1.1 1.1 0 0 1 1.75 12Zm16.7 0a1.1 1.1 0 0 1 1.1-1.1h1.55a1.1 1.1 0 1 1 0 2.2h-1.55a1.1 1.1 0 0 1-1.1-1.1ZM4.75 19.25a1.1 1.1 0 0 1 0-1.56l1.1-1.1a1.1 1.1 0 1 1 1.56 1.56l-1.1 1.1a1.1 1.1 0 0 1-1.56 0ZM16.59 7.41a1.1 1.1 0 0 1 0-1.56l1.1-1.1a1.1 1.1 0 1 1 1.56 1.56l-1.1 1.1a1.1 1.1 0 0 1-1.56 0Z',
);
const MoonIcon = solid('rf-moon.png', 
  'M11.63 2.55a.9.9 0 0 1 .98 1.02 7.45 7.45 0 0 0 8.82 8.82.9.9 0 0 1 1.02.98A9.75 9.75 0 1 1 11.63 2.55Z',
);
const ArrowRightIcon = solid('rf-arrow-right.png', 
  'M13.22 5.22a1.1 1.1 0 0 1 1.56 0l5.75 5.75a1.45 1.45 0 0 1 0 2.06l-5.75 5.75a1.1 1.1 0 0 1-1.56-1.56l3.87-3.87H4.5a1.1 1.1 0 1 1 0-2.2h12.59l-3.87-3.87a1.1 1.1 0 0 1 0-1.56Z',
);
const ChevronDownIcon = solid('rf-chevron-down.png', 
  'M5.22 8.22a1.1 1.1 0 0 1 1.56 0L12 13.44l5.22-5.22a1.1 1.1 0 1 1 1.56 1.56l-6 6a1.1 1.1 0 0 1-1.56 0l-6-6a1.1 1.1 0 0 1 0-1.56Z',
);
const MenuIcon = solid('rf-menu.png', 
  'M3 6.25A1.25 1.25 0 0 1 4.25 5h15.5a1.25 1.25 0 1 1 0 2.5H4.25A1.25 1.25 0 0 1 3 6.25Zm0 5.75A1.25 1.25 0 0 1 4.25 10.75h15.5a1.25 1.25 0 1 1 0 2.5H4.25A1.25 1.25 0 0 1 3 12Zm1.25 4.5a1.25 1.25 0 1 0 0 2.5h15.5a1.25 1.25 0 1 0 0-2.5H4.25Z',
);
const CloseIcon = solid('rf-close.png', 
  'M5.47 5.47a1.1 1.1 0 0 1 1.56 0L12 10.44l4.97-4.97a1.1 1.1 0 1 1 1.56 1.56L13.56 12l4.97 4.97a1.1 1.1 0 1 1-1.56 1.56L12 13.56l-4.97 4.97a1.1 1.1 0 0 1-1.56-1.56L10.44 12 5.47 7.03a1.1 1.1 0 0 1 0-1.56Z',
);

const WorkflowIcon = solid('rf-workflows.png', 'M3 3h7v7H7.5v4.5H14V14h7v7h-7v-4.5H5.5V10H3z');
const SignInIcon = solid('rf-login.png', 'M13 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7v-2h7V5h-7V3ZM11 6l6 6-6 6-1.5-1.5L13 13H2v-2h11L9.5 7.5 11 6Z');
const RegisterIcon = solid('rf-register.png', 'M9 2a5 5 0 1 0 0 10A5 5 0 0 0 9 2ZM1 20c0-4 3.6-6 8-6 2 0 3.8.4 5.2 1.2A5.4 5.4 0 0 0 14 21H1v-1Zm17-8h2v4h4v2h-4v4h-2v-4h-4v-2h4v-4Z');

function AiSearchWaveMark({ size = 14, className = '' }) {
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

function ChatBotBadge({ size = 22, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span
      aria-hidden="true"
      className={cn('rf-header-ai-badge inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white', className)}
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: '50%',
        overflow: 'hidden',
        clipPath: 'circle(50%)',
      }}
    >
      {imgFailed ? (
        <AiSearchWaveMark size={Math.round(size * 0.72)} />
      ) : (
        <img
          src={`${HEADER_ICON_BASE}/rf-ai.png`}
          alt=""
          width={size}
          height={size}
          onError={() => setImgFailed(true)}
          decoding="async"
          draggable={false}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            borderRadius: '50%',
            transform: 'scale(1.12)',
            filter: 'none',
          }}
        />
      )}
    </span>
  );
}

const LEGACY_ANCHORS = {
  features: 'modules',
  workflow: 'how-it-works',
};

const features = [
  { icon: FolderIcon, title: 'Workspace modules', text: 'Projects, tasks and milestones in one place.', href: '/#modules' },
  { isAi: true, title: 'AI', text: 'Smart summaries, prompts and task help.', href: '/#researchflow-ai' },
  { icon: WorkflowIcon, title: 'Automated workflows', text: 'Stage approvals, nudges and resubmissions.', href: '/#automation' },
  { icon: ReviewIcon, title: 'Faculty review', text: 'Approve, reject or request changes.', href: '/#modules' },
  { icon: InboxIcon, title: 'Submission groups', text: 'Group by year, branch and deadline.', href: '/#roles' },
  { icon: UsersIcon, title: 'Role workspaces', text: 'Dedicated views for students and faculty.', href: '/#roles' },
];

const navItems = [
  { label: 'How it works', to: '/#how-it-works', icon: FlowIcon },
  { label: 'AI', to: '/#researchflow-ai', isAi: true },
  { label: 'FAQ', to: '/#faq', icon: HelpIcon },
  { label: 'Ideas', to: '/ideas', icon: BulbIcon },
];

function resolveAnchorId(rawHash) {
  if (!rawHash) return null;
  const clean = decodeURIComponent(String(rawHash).replace(/^#/, ''));
  return Object.prototype.hasOwnProperty.call(LEGACY_ANCHORS, clean)
    ? LEGACY_ANCHORS[clean]
    : clean;
}

function preferredScrollBehavior() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
}

function scrollToSection(id) {
  if (!id || typeof document === 'undefined') return false;
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: preferredScrollBehavior(), block: 'start' });
  return true;
}

const pillItem =
  'relative z-10 inline-flex h-9 shrink-0 select-none touch-manipulation items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] font-semibold leading-none transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 sm:text-[13.5px]';
const idle = 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white';
const activePill = 'rf-header-active bg-blue-50 text-blue-800 dark:bg-blue-500/15 dark:text-blue-200';
const primaryPill = 'rf-header-icon-inverse bg-[#3159d4] text-white hover:bg-[#2749b9] dark:bg-[#4567d8] dark:text-white dark:hover:bg-[#3858c4]';
const roundButton =
  'flex h-9 w-9 shrink-0 select-none items-center justify-center rounded-full bg-zinc-100 text-zinc-600 transition-colors duration-200 hover:bg-zinc-200/80 hover:text-zinc-900 active:scale-95 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white';

const EMPTY_BOX = { x: 0, y: 0, width: 0, height: 0, visible: false };

export default function PublicHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [hoverBox, setHoverBox] = useState(EMPTY_BOX);
  const headerRef = useRef(null);
  const trackRef = useRef(null);
  const itemRefs = useRef(new Map());
  const rafRef = useRef(0);
  const hoverCloseTimerRef = useRef(0);
  const dark = theme === 'dark';

  const clearHoverCloseTimer = () => {
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = 0;
    }
  };

  const close = () => {
    clearHoverCloseTimer();
    setOpen(null);
  };

  const scheduleFeaturesClose = () => {
    clearHoverCloseTimer();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setOpen((prev) => (prev === 'features' ? null : prev));
    }, 140);
  };

  const openFeaturesOnHover = () => {
    clearHoverCloseTimer();
    setOpen((prev) => (prev === 'mobile' ? prev : 'features'));
    handleItemEnter('Features');
  };

  const activeKey =
    open === 'features'
      ? 'Features'
      : location.pathname === '/ideas'
        ? 'Ideas'
        : null;

  const handleSmartNavigate = (e, to) => {
    if (!to) return;
    close();

    if (to.startsWith('/#')) {
      e.preventDefault();
      const id = resolveAnchorId(to.slice(1));
      if (!id) return;

      if (location.pathname !== '/') {
        navigate(`/#${id}`);
      } else {
        scrollToSection(id);
        window.history.replaceState(null, '', `/#${id}`);
      }
      return;
    }

    if (to === '/' && location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: preferredScrollBehavior() });
      window.history.replaceState(null, '', '/');
    }
  };

  useEffect(() => {
    if (location.pathname !== '/') return undefined;
    const id = resolveAnchorId(location.hash);
    if (!id) return undefined;

    if (scrollToSection(id)) return undefined;

    let cancelled = false;
    const observer =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            if (!cancelled && scrollToSection(id)) observer.disconnect();
          })
        : null;
    observer?.observe(document.body, { childList: true, subtree: true });
    const timer = window.setTimeout(() => observer?.disconnect(), 2500);
    return () => {
      cancelled = true;
      observer?.disconnect();
      window.clearTimeout(timer);
    };
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const updateScroll = () => {
      rafRef.current = 0;
      const next = window.scrollY > 28;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(updateScroll);
      }
    };
    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => () => clearHoverCloseTimer(), []);

  useEffect(() => {
    clearHoverCloseTimer();
    setOpen(null);
    setHoverBox(EMPTY_BOX);
  }, [location.pathname, location.hash, location.search]);

  useLayoutEffect(() => {
    const reset = () => setHoverBox(EMPTY_BOX);
    const media = window.matchMedia('(min-width: 1200px)');
    const onBreakpointChange = () => {
      clearHoverCloseTimer();
      setOpen(null);
      reset();
    };
    window.addEventListener('resize', reset);
    media.addEventListener('change', onBreakpointChange);
    return () => {
      window.removeEventListener('resize', reset);
      media.removeEventListener('change', onBreakpointChange);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onPress = (e) => !headerRef.current?.contains(e.target) && close();
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('pointerdown', onPress);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPress);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleItemEnter = (key) => {
    if (activeKey === key) {
      setHoverBox((prev) => ({ ...prev, visible: false }));
      return;
    }
    const el = itemRefs.current.get(key);
    const track = trackRef.current;
    if (!el || !track) return;
    const trackRect = track.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setHoverBox({
      x: elRect.left - trackRect.left,
      y: elRect.top - trackRect.top,
      width: elRect.width,
      height: elRect.height,
      visible: true,
    });
  };

  const handleTrackLeave = () => {
    setHoverBox((prev) => ({ ...prev, visible: false }));
  };

  const setItemRef = (key) => (node) => {
    if (node) itemRefs.current.set(key, node);
    else itemRefs.current.delete(key);
  };

  return (
    <>
      <style>{headerStyles}</style>
      <header
        ref={headerRef}
        onMouseLeave={scheduleFeaturesClose}
        onMouseDown={(e) => {
          if (e.detail > 1) e.preventDefault();
        }}
        onSelectStart={(e) => e.preventDefault()}
        className={cn(
          'rf-header-outer rf-header-lock sticky top-0 z-50 w-full select-none',
          scrolled ? 'px-3 pt-2.5 sm:px-6' : 'px-0 pt-0',
        )}
      >
        <div
          className={cn(
            'rf-header-shell mx-auto flex w-full min-w-0 select-none items-center gap-2 min-[1200px]:gap-3 bg-white/90 backdrop-blur-xl dark:bg-zinc-950/90',
            scrolled
              ? 'min-h-12 max-w-[1200px] rounded-full px-3 py-1.5 shadow-xl shadow-black/10 sm:min-h-13 sm:px-4 dark:shadow-black/50'
              : 'min-h-14 max-w-7xl rounded-none px-4 py-2 sm:min-h-16 sm:px-6',
          )}
        >
          <Link
            to="/"
            onClick={(e) => handleSmartNavigate(e, '/')}
            aria-label={`${BRAND.name} home`}
            className="flex min-w-0 flex-1 select-none touch-manipulation items-center gap-2 rounded-full min-[1200px]:flex-none"
          >
            <BrandLogo className={cn(scrolled && 'scale-90')} />
            <div className="min-w-0 select-none">
              <p className="truncate text-sm font-bold leading-4 tracking-tight text-zinc-950 dark:text-white">
                {BRAND.name}
              </p>
              <div className="rf-tagline-collapse hidden md:grid" data-collapsed={scrolled ? 'true' : 'false'}>
                <p className="rf-overlay-inner mt-0.5 text-[11px] font-medium leading-4 text-zinc-500 dark:text-zinc-400">
                  {BRAND.tagline}
                </p>
              </div>
            </div>
          </Link>

          <nav
            ref={trackRef}
            aria-label="Primary"
            onMouseLeave={handleTrackLeave}
            className="relative isolate ml-2 hidden shrink-0 select-none items-center gap-0.5 py-0.5 min-[1200px]:flex"
          >
            <span
              aria-hidden="true"
              className="rf-pub-pill rf-pub-pill--hover"
              style={{
                width: `${hoverBox.width}px`,
                height: `${hoverBox.height}px`,
                opacity: hoverBox.visible ? 1 : 0,
                transform: `translate3d(${hoverBox.x}px, ${hoverBox.y}px, 0)`,
              }}
            />

            <button
              ref={setItemRef('Features')}
              type="button"
              aria-expanded={open === 'features'}
              onMouseEnter={openFeaturesOnHover}
              onFocus={openFeaturesOnHover}
              onClick={() => {
                clearHoverCloseTimer();
                setOpen(open === 'features' ? null : 'features');
              }}
              className={cn(pillItem, 'group', activeKey === 'Features' ? activePill : idle)}
            >
              <GridIcon
                className={cn(
                  'transition-colors duration-200',
                  activeKey === 'Features'
                    ? 'text-current'
                    : 'text-zinc-500 group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-white',
                )}
              />
              <span>Features</span>
              <ChevronDownIcon
                size={14}
                className={cn('transition-transform duration-300', open === 'features' && 'rotate-180')}
              />
            </button>

            {navItems.map(({ label, to, icon: Icon, isAi }) => {
              const isActive = activeKey === label;
              const renderContent = () => (
                <>
                  {isAi ? (
                    <ChatBotBadge size={22} />
                  ) : (
                    Icon && (
                      <Icon
                        className={cn(
                          'transition-colors duration-200',
                          isActive
                            ? 'text-current'
                            : 'text-zinc-500 group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-white',
                        )}
                      />
                    )
                  )}
                  <span>{label}</span>
                </>
              );

              return to.includes('#') ? (
                <a
                  key={label}
                  href={to}
                  ref={setItemRef(label)}
                  onMouseEnter={() => {
                    clearHoverCloseTimer();
                    setOpen((prev) => (prev === 'features' ? null : prev));
                    handleItemEnter(label);
                  }}
                  onFocus={() => handleItemEnter(label)}
                  onBlur={handleTrackLeave}
                  onClick={(e) => handleSmartNavigate(e, to)}
                  className={cn(pillItem, 'group', isActive ? activePill : idle)}
                >
                  {renderContent()}
                </a>
              ) : (
                <Link
                  key={label}
                  to={to}
                  ref={setItemRef(label)}
                  onMouseEnter={() => {
                    clearHoverCloseTimer();
                    setOpen((prev) => (prev === 'features' ? null : prev));
                    handleItemEnter(label);
                  }}
                  onFocus={() => handleItemEnter(label)}
                  onBlur={handleTrackLeave}
                  onClick={close}
                  className={cn(pillItem, 'group', isActive ? activePill : idle)}
                >
                  {renderContent()}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 select-none items-center gap-1.5 min-[1200px]:gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className={roundButton}
            >
              {dark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
            </button>
            <Link
              to="/auth?tab=student-login"
              onClick={close}
              className={cn(pillItem, idle, 'hidden hover:bg-blue-50 sm:inline-flex dark:hover:bg-blue-500/10')}
            >
              <SignInIcon size={15} />
              Sign in
            </Link>
            <Link
              to="/auth?tab=student-register"
              onClick={close}
              className={cn(
                pillItem,
                primaryPill, 'hidden sm:inline-flex',
              )}
            >
              <RegisterIcon size={15} />
              <span>Get started</span>
              <ArrowRightIcon size={14} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(open === 'mobile' ? null : 'mobile')}
              aria-expanded={open === 'mobile'}
              aria-label="Menu"
              className={cn(roundButton, 'min-[1200px]:hidden')}
            >
              {open === 'mobile' ? <CloseIcon size={17} /> : <MenuIcon size={17} />}
            </button>
          </div>
        </div>

        <div
          data-open={open === 'features' ? 'true' : 'false'}
          onMouseEnter={clearHoverCloseTimer}
          onMouseLeave={scheduleFeaturesClose}
          className="rf-overlay-collapse absolute inset-x-0 top-full z-50 hidden select-none px-4 pt-2 min-[1200px]:grid"
        >
          <div className="rf-overlay-inner mx-auto w-full max-w-3xl rounded-3xl bg-white/95 p-3 shadow-2xl shadow-black/15 backdrop-blur-xl dark:bg-zinc-950/95 dark:shadow-black/60">
            <div className="grid gap-1 sm:grid-cols-2">
              {features.map(({ icon: Icon, title, text, href, isAi }) => (
                <a
                  key={title}
                  href={href}
                  onClick={(e) => handleSmartNavigate(e, href)}
                  className="group flex min-w-0 items-center gap-3 rounded-full px-3 py-2.5 transition-colors duration-200 hover:bg-blue-50 focus-visible:bg-blue-50 focus-visible:outline-none dark:hover:bg-blue-500/10 dark:focus-visible:bg-blue-500/10"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100/85 text-zinc-600 transition-colors duration-200 group-hover:bg-blue-100/70 dark:bg-zinc-800 dark:text-zinc-300 dark:group-hover:bg-blue-500/15">
                    {isAi ? <ChatBotBadge size={26} /> : <Icon size={16} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-zinc-950 dark:text-white">{title}</span>
                    <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">{text}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <nav
          aria-label="Mobile"
          data-open={open === 'mobile' ? 'true' : 'false'}
          className="rf-overlay-collapse absolute inset-x-0 top-full z-50 select-none px-3 pt-2 min-[1200px]:hidden"
        >
          <div className="rf-overlay-inner mx-auto flex w-full max-w-md flex-col gap-1 rounded-2xl bg-white/95 p-2.5 shadow-2xl shadow-black/15 backdrop-blur-xl dark:bg-zinc-950/95 dark:shadow-black/60">
            <div className="grid grid-cols-2 gap-1">
              <a href="/#modules" onClick={(e) => handleSmartNavigate(e, '/#modules')} className="flex items-center gap-2 rounded-full px-3 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-blue-50 dark:text-zinc-200 dark:hover:bg-blue-500/10">
                <GridIcon /> <span>Features</span>
              </a>
              <a href="/#automation" onClick={(e) => handleSmartNavigate(e, '/#automation')} className="flex items-center gap-2 rounded-full px-3 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-blue-50 dark:text-zinc-200 dark:hover:bg-blue-500/10">
                <WorkflowIcon /> <span>Workflows</span>
              </a>
              {navItems.map(({ label, to, icon: Icon, isAi }) => {
                const isActive = activeKey === label;
                const itemCls = cn(
                  'flex items-center gap-2 rounded-full px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? activePill
                    : 'text-zinc-700 hover:bg-blue-50 dark:text-zinc-200 dark:hover:bg-blue-500/10',
                );
                const content = (
                  <>
                    {isAi ? (
                      <ChatBotBadge size={22} />
                    ) : (
                      Icon && <Icon className={isActive ? 'text-current' : 'text-zinc-500 dark:text-zinc-400'} />
                    )}
                    <span className="truncate">{label}</span>
                  </>
                );
                return to.includes('#') ? (
                  <a key={label} href={to} onClick={(e) => handleSmartNavigate(e, to)} className={itemCls}>
                    {content}
                  </a>
                ) : (
                  <Link key={label} to={to} onClick={close} className={itemCls}>
                    {content}
                  </Link>
                );
              })}
            </div>
            <Link
              to="/auth?tab=student-login"
              onClick={close}
              className="flex items-center gap-2 rounded-full px-3 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-blue-50 dark:text-zinc-200 dark:hover:bg-blue-500/10"
            >
              <SignInIcon size={15} />
              Sign in
            </Link>
            <div className="mt-1 pt-1">
              <Link
                to="/auth?tab=student-register"
                onClick={close}
                className={cn(primaryPill, "flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500")}
              >
                <RegisterIcon size={15} />
                <span>Create account</span>
                <ArrowRightIcon size={14} />
              </Link>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}