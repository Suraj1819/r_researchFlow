import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../features/auth/AuthContext';
import { useTheme } from '../../lib/ThemeContext';
import RunningRabbit from '../../components/ui/RunningRabbit';
import { toast } from 'sonner';

const BRAND = {
  name: 'Research Flow',
  tagline: 'Research & Project Workspace',
  logoUrl: '/researchFlow3.png',
};

const TRAIL_STORAGE_KEY = 'rf_student_breadcrumb_trail_v1';
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const breadcrumbStyles = `
        .rf-breadcrumb-glyph { grid-template: 100% / 100%; vertical-align: middle; pointer-events: none; }
        .rf-breadcrumb-glyph-source, .rf-breadcrumb-glyph-mask, .rf-breadcrumb-glyph-fallback { grid-area: 1 / 1; width: 100%; height: 100%; pointer-events: none; }
        /* Render only the original silhouette, with no duplicate colored layer. */
        .rf-breadcrumb-glyph-source { opacity: 0; object-fit: contain; transform: scale(1.18); }
        .rf-breadcrumb-glyph-mask { background: currentColor; transform: scale(1.18); -webkit-mask: var(--rf-breadcrumb-icon-url) center / contain no-repeat; mask: var(--rf-breadcrumb-icon-url) center / contain no-repeat; }
        @supports not ((mask-image: url("")) or (-webkit-mask-image: url(""))) {
          .rf-breadcrumb-glyph-mask { display: none; }
          .rf-breadcrumb-glyph[data-ready="true"] > .rf-breadcrumb-glyph-source { opacity: 1; filter: grayscale(1) contrast(.85) brightness(1.2); }
          .dark .rf-breadcrumb-glyph[data-ready="true"] > .rf-breadcrumb-glyph-source { filter: grayscale(1) contrast(.75) brightness(2.1); }
        }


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

  .student-breadcrumb ~ .student-breadcrumb,
  :has(> .student-breadcrumb) ~ :has(> .student-breadcrumb) .student-breadcrumb {
    display: none !important;
  }

  .student-breadcrumb {
    inline-size: 100%;
    box-sizing: border-box;
    flex-shrink: 0;
  }

  /* Keep the sticky area's height constant so collapsing never jumps the page. */
  .rf-crumb-outer {
    padding-top: 10px;
    min-height: 66px;
    pointer-events: none;
    overflow-anchor: none;
  }

  /* One continuous pill. Never interpolate its radius to a percentage:
     that produces the unwanted flattened ellipse while the width changes. */
  .rf-crumb-shell {
    position: relative;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
    height: 56px;
    min-width: 0;
    gap: 12px;
    padding-inline: 16px;
    border-radius: 9999px;
    background-color: #fff;
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    overflow: hidden;
    pointer-events: auto;
    transform-origin: left center;
    box-shadow: 0 2px 12px -4px rgba(24,24,27,.08), 0 0 0 1px rgba(24,24,27,.05);
    transition: width 460ms ${EASE}, height 460ms ${EASE},
      padding 460ms ${EASE}, gap 460ms ${EASE}, box-shadow 460ms ${EASE};
  }
  .dark .rf-crumb-shell {
    background-color: #18181b;
    box-shadow: 0 4px 16px -6px rgba(0,0,0,.5), 0 0 0 1px rgba(255,255,255,.08);
  }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-shell {
    width: 174px;
    height: 50px;
    gap: 0;
    padding-inline: 8px;
    box-shadow: 0 8px 24px -7px rgba(24,24,27,.23), 0 0 0 1px rgba(24,24,27,.08);
  }
  .dark .rf-crumb-outer[data-collapsed="true"] .rf-crumb-shell {
    box-shadow: 0 8px 24px -7px rgba(0,0,0,.65), 0 0 0 1px rgba(255,255,255,.09);
  }

  .rf-brand-link {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
    border-radius: 9999px;
    padding: 0;
    transition: gap 460ms ${EASE}, opacity 180ms ease;
  }
  .rf-brand-link:hover { opacity: .88; }
  .rf-brand-link:focus-visible { outline: 2px solid #6885a5; outline-offset: 3px; }

  .rf-brand-copy {
    max-width: 210px;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    opacity: 1;
    transform: translateX(0);
    transform-origin: left center;
    transition: max-width 460ms ${EASE}, opacity 240ms ease 100ms, transform 460ms ${EASE};
  }
  /* Only the middle navigation rolls away. Account actions remain visible. */
  .rf-crumb-content {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    flex: 1 1 0%;
    overflow: hidden;
    opacity: 1;
    visibility: visible;
    transform: perspective(600px) rotateY(0deg) translateX(0);
    transform-origin: left center;
    transition: opacity 240ms ease 100ms, transform 460ms ${EASE}, visibility 0s;
  }
  .rf-crumb-outer[data-collapsed="true"] .rf-brand-link { gap: 0; }
  .rf-crumb-outer[data-collapsed="true"] .rf-brand-copy {
    max-width: 0;
    opacity: 0;
    transform: translateX(-12px) scaleX(.8);
    transition: max-width 460ms ${EASE}, opacity 130ms ease, transform 460ms ${EASE};
  }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-content {
    opacity: 0;
    transform: perspective(600px) rotateY(-34deg) translateX(-16px);
    pointer-events: none;
    visibility: hidden;
    transition: opacity 150ms ease, transform 460ms ${EASE}, visibility 0s 460ms;
  }

  .rf-crumb-account {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 6px;
    margin-left: 0;
    transition: margin-left 460ms ${EASE};
  }
  .rf-crumb-account .rf-account-divider {
    position: absolute;
    left: -7px;
    width: 1px;
    margin-right: 0;
    opacity: 1;
    pointer-events: none;
    transition: opacity 180ms ease;
  }
  /* Width follows the actual name; short names never leave a blank pill. */
  .rf-crumb-account .rf-account-profile {
    box-sizing: border-box;
    width: max-content;
    min-width: 36px;
    max-width: 36px;
    height: 36px;
    gap: 0;
    padding: 2px;
    overflow: hidden;
    transition: max-width 460ms ${EASE}, padding 460ms ${EASE}, gap 460ms ${EASE}, background-color 180ms ease;
  }
  .rf-crumb-account .rf-account-avatar { width: 26px; height: 26px; }
  .rf-crumb-account .rf-account-name {
    max-width: 0;
    opacity: 0;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    transition: max-width 460ms ${EASE}, opacity 180ms ease;
  }
  @media(min-width:1536px) {
    .rf-crumb-account .rf-account-profile {
      max-width: 132px;
      justify-content: flex-start;
      gap: 6px;
      padding: 3px 9px 3px 4px;
    }
    .rf-crumb-account .rf-account-name { max-width: 84px; opacity: 1; }
  }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account { margin-left: 8px; }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account .rf-account-profile {
    max-width: 36px;
    justify-content: center;
    gap: 0;
    padding: 2px;
  }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account .rf-account-name {
    max-width: 0;
    opacity: 0;
  }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account .rf-account-divider {
    opacity: 0;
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

  .rf-crumb-pill {
    position: absolute;
    top: 0;
    left: 0;
    border-radius: 9999px;
    pointer-events: none;
    will-change: transform, width, height, opacity;
    transition:
      transform 260ms ${EASE},
      width 260ms ${EASE},
      height 260ms ${EASE},
      opacity 170ms ease;
  }

  .rf-crumb-pill--hover {
    z-index: 0;
    background: rgba(24, 24, 27, 0.06);
  }
  :is(.dark .rf-crumb-pill--hover) {
    background: rgba(255, 255, 255, 0.09);
  }

  .rf-crumb-tagline-wrap {
    display: block;
    overflow: hidden;
    white-space: nowrap;
  }

  .rf-crumb-logo {
    transform: scale(1);
    transform-origin: center;
    transition: transform 460ms ${EASE};
  }

  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-logo {
    transform: rotate(360deg);
  }

  .rf-crumb-active-enter {
    animation: rfCrumbPop 320ms ${EASE} both;
  }

  @keyframes rfCrumbPop {
    from {
      opacity: 0;
      transform: translate3d(0, 2px, 0) scale(0.96);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0) scale(1);
    }
  }


  /* Compact floating capsule: fixed, symmetric control slots. */
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-shell {
    width: 176px;
    height: 48px;
    padding-inline: 8px;
    gap: 0;
  }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account {
    margin-left: 4px;
    gap: 4px;
  }
  .rf-crumb-outer[data-collapsed="true"] .rf-brand-link,
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account > :is(a, button) {
    box-sizing: border-box;
    width: 36px;
    min-width: 36px;
    max-width: 36px;
    height: 36px;
    flex: 0 0 36px;
    padding: 0;
    border: 0;
    background: transparent;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .rf-crumb-outer[data-collapsed="true"] .rf-brand-copy { display: none; }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-logo {
    width: 28px;
    height: 28px;
    background: transparent;
  }
  .rf-crumb-outer[data-collapsed="true"] .rf-account-avatar { width: 28px; height: 28px; }
  .rf-crumb-outer[data-collapsed="true"] .rf-account-name { display: none; }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account .rf-breadcrumb-glyph-mask,
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account .rf-breadcrumb-glyph-source { transform: none; }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account > :is(a, button):hover,
  .rf-crumb-outer[data-collapsed="true"] .rf-brand-link:hover { background: rgba(113,113,122,.10); }
  /* Keep the soft action colors in the collapsed breadcrumb as well. */
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account > .rf-account-theme { background: #f4f4f5; }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account > .rf-account-theme:hover { background: #e4e4e7; }
  .dark .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account > .rf-account-theme { background: rgba(113,113,122,.18); }
  .dark .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account > .rf-account-theme:hover { background: rgba(113,113,122,.27); }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account > .rf-account-logout { background: #fff1f2; }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account > .rf-account-logout:hover { background: #ffe4e6; }
  .dark .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account > .rf-account-logout { background: rgba(244,63,94,.10); }
  .dark .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account > .rf-account-logout:hover { background: rgba(244,63,94,.15); }

  @media (prefers-reduced-motion: reduce) {
    .rf-crumb-shell,
    .rf-brand-link,
    .rf-brand-copy,
    .rf-crumb-content,
    .rf-crumb-pill,
    .rf-crumb-account,
    .rf-account-profile,
    .rf-account-name,
    .rf-account-divider,
    .rf-crumb-logo,
    .rf-crumb-active-enter {
      transition: none !important;
      animation: none !important;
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
      <rect width="48" height="48" rx="24" fill="#000000" />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path
        d="m11 24 13 6.5L37 24"
        fill="none"
        stroke="#e4e4e7"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m11 30.5 13 6.5 13-6.5"
        fill="none"
        stroke="#a1a1aa"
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
      className={`rf-crumb-logo relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={BRAND.name}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain"
          draggable={false}
          decoding="async"
        />
      ) : (
        <OriginalBrandIcon size={36} />
      )}
    </div>
  );
}

const WORKSPACE_ICON_BASE = '/researchFlowIcons';

function WorkspaceGlyph({ file, size = 20, className, children }) {
  const [ready, setReady] = useState(false);
  const src = `${WORKSPACE_ICON_BASE}/${file}`;
  return (
    <span
      aria-hidden="true"
      data-ready={ready ? 'true' : 'false'}
      data-icon={file}
      className={`rf-breadcrumb-glyph inline-grid shrink-0 align-middle ${className || ''}`}
      style={{ width: size, height: size, '--rf-breadcrumb-icon-url': `url("${src}")` }}
    >
      <img
        alt="" src={src} width={size} height={size} decoding="async"
        draggable={false} className="rf-breadcrumb-glyph-source"
        onLoad={() => setReady(true)} onError={() => setReady(false)}
      />
      {ready ? (
        <span className="rf-breadcrumb-glyph-mask" />
      ) : (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor"
          focusable="false" className="rf-breadcrumb-glyph-fallback">
          {children}
        </svg>
      )}
    </span>
  );
}

function SolidOverviewIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-dashboard.png" size={size} className={className}>
      <path d="M4.5 3A2.5 2.5 0 0 0 2 5.5v4A2.5 2.5 0 0 0 4.5 12h5A2.5 2.5 0 0 0 12 9.5v-4A2.5 2.5 0 0 0 9.5 3h-5Zm10 0A2.5 2.5 0 0 0 12 5.5v1A2.5 2.5 0 0 0 14.5 9h5A2.5 2.5 0 0 0 22 6.5v-1A2.5 2.5 0 0 0 19.5 3h-5Zm0 8A2.5 2.5 0 0 0 12 13.5v5A2.5 2.5 0 0 0 14.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-5a2.5 2.5 0 0 0-2.5-2.5h-5Zm-10 3A2.5 2.5 0 0 0 2 16.5v2A2.5 2.5 0 0 0 4.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-2A2.5 2.5 0 0 0 9.5 14h-5Z" />
    </WorkspaceGlyph>
  );
}
function SolidProjectsIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-projects.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" />
    </WorkspaceGlyph>
  );
}
function SolidProjectNewIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-project-new.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm7 6.25a1 1 0 0 1 1 1v1.75h1.75a1 1 0 1 1 0 2H13v1.75a1 1 0 1 1-2 0V14.5H9.25a1 1 0 1 1 0-2H11v-1.75a1 1 0 0 1 1-1Z" />
    </WorkspaceGlyph>
  );
}
function SolidGroupsIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-users.png" size={size} className={className}>
      <path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" />
    </WorkspaceGlyph>
  );
}
function SolidKeyIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-key.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M14.75 2.75a6.5 6.5 0 0 0-6.1 8.74l-5.54 5.54a1.3 1.3 0 0 0-.36.91V20c0 .72.58 1.3 1.3 1.3h2.45a1.3 1.3 0 0 0 1.3-1.3v-1.2h1.2a1.3 1.3 0 0 0 1.3-1.3v-1.2h1.16c.34 0 .67-.14.91-.38l.54-.54a6.5 6.5 0 1 0 1.84-12.63Zm1.65 4.4a1.65 1.65 0 1 0 0 3.3 1.65 1.65 0 0 0 0-3.3Z" />
    </WorkspaceGlyph>
  );
}
function SolidIdeasIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-project-ideas.png" size={size} className={className}>
      <path d="M12 2a7 7 0 0 0-4.38 12.46c.64.52 1.11 1.21 1.28 2.04h6.2c.17-.83.64-1.52 1.28-2.04A7 7 0 0 0 12 2ZM9 18h6a1.05 1.05 0 0 1 0 2.1H9A1.05 1.05 0 1 1 9 18Zm1.4 3.1h3.2a.8.8 0 0 1 0 1.6h-3.2a.8.8 0 0 1 0-1.6Z" />
    </WorkspaceGlyph>
  );
}
function SolidTasksIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-tasks.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" />
    </WorkspaceGlyph>
  );
}
function SolidVideoIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-video.png" size={size} className={className}>
      <path d="M2.25 7.25A2.75 2.75 0 0 1 5 4.5h9a2.75 2.75 0 0 1 2.75 2.75v9.5A2.75 2.75 0 0 1 14 19.5H5a2.75 2.75 0 0 1-2.75-2.75v-9.5Zm15.75 2.2 2.75-1.83A1.3 1.3 0 0 1 22.75 8.7v6.6a1.3 1.3 0 0 1-2 1.08L18 14.55v-5.1Z" />
    </WorkspaceGlyph>
  );
}
function SolidInvitationIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-invitation.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M4.5 4.5h15A2.5 2.5 0 0 1 22 7v2c-3.8 0-3.8 6 0 6v2A2.5 2.5 0 0 1 19.5 19.5h-15A2.5 2.5 0 0 1 2 17v-2c3.8 0 3.8-6 0-6V7a2.5 2.5 0 0 1 2.5-2.5Zm5 3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Zm0 5.6c-2.1 0-3.8 1.35-3.8 3.05v.35h7.6v-.35c0-1.7-1.7-3.05-3.8-3.05ZM16.2 9.9a.75.75 0 0 0-.75.75v1.15H14.3a.75.75 0 0 0 0 1.5h1.15v1.15a.75.75 0 0 0 1.5 0V13.3h1.15a.75.75 0 0 0 0-1.5h-1.15v-1.15a.75.75 0 0 0-.75-.75Z" />
    </WorkspaceGlyph>
  );
}
function SolidBellIcon({ size = 21, className }) {
  return (
    <WorkspaceGlyph file="rf-bell.png" size={size} className={className}>
      <path d="M12 2a1.1 1.1 0 0 1 1.1 1.1v.58a6.85 6.85 0 0 1 5.75 6.75v3.52l1.34 2.02A1.35 1.35 0 0 1 19.06 18H4.94a1.35 1.35 0 0 1-1.13-2.03l1.34-2.02v-3.52a6.85 6.85 0 0 1 5.75-6.75V3.1A1.1 1.1 0 0 1 12 2ZM9.1 19.45a2.95 2.95 0 0 0 5.8 0H9.1Z" />
    </WorkspaceGlyph>
  );
}
function SolidProfileIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-user.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 6.75a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Zm-5.4 10.6a7.72 7.72 0 0 0 10.8 0 6.2 6.2 0 0 0-10.8 0Z" />
    </WorkspaceGlyph>
  );
}
function SolidSettingsIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-settings.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M10.25 2.4a1.85 1.85 0 0 1 3.5 0l.37 1.14c.28.1.55.21.81.34l1.08-.55a1.85 1.85 0 0 1 2.46.8l.88 1.52a1.85 1.85 0 0 1-.54 2.54l-.98.7c.03.29.05.59.05.89s-.02.6-.05.89l.98.7a1.85 1.85 0 0 1 .54 2.54l-.88 1.52a1.85 1.85 0 0 1-2.46.8l-1.08-.55c-.26.13-.53.24-.81.34l-.37 1.14a1.85 1.85 0 0 1-3.5 0l-.37-1.14a7.3 7.3 0 0 1-.81-.34l-1.08.55a1.85 1.85 0 0 1-2.46-.8l-.88-1.52a1.85 1.85 0 0 1 .54-2.54l.98-.7A7.2 7.2 0 0 1 6.12 12c0-.3.02-.6.05-.89l-.98-.7a1.85 1.85 0 0 1-.54-2.54l.88-1.52a1.85 1.85 0 0 1 2.46-.8l1.08.55c.26-.13.53-.24.81-.34l.37-1.14ZM12 8.75a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Z" />
    </WorkspaceGlyph>
  );
}
function SolidCreditCardIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-credit-card.png" size={size} className={className}>
      <path d="M2.25 6.75A2.75 2.75 0 0 1 5 4h14a2.75 2.75 0 0 1 2.75 2.75v10.5A2.75 2.75 0 0 1 19 20H5a2.75 2.75 0 0 1-2.75-2.75V6.75Zm2.5-.55a.55.55 0 0 0-.55.55V7.5h15.6v-.75a.55.55 0 0 0-.55-.55H4.75ZM4.2 9.7v1.55h15.6V9.7H4.2Zm2.3 4.05a1.1 1.1 0 0 0 0 2.2h4.5a1.1 1.1 0 1 0 0-2.2H6.5Z" />
    </WorkspaceGlyph>
  );
}
function SolidSunIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-sun.png" size={size} className={className}>
      <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 1.75a1.1 1.1 0 0 1 1.1 1.1v1.55a1.1 1.1 0 1 1-2.2 0V2.85A1.1 1.1 0 0 1 12 1.75Zm0 16.7a1.1 1.1 0 0 1 1.1 1.1v1.55a1.1 1.1 0 1 1-2.2 0v-1.55a1.1 1.1 0 0 1 1.1-1.1ZM4.75 4.75a1.1 1.1 0 0 1 1.56 0l1.1 1.1a1.1 1.1 0 1 1-1.56 1.56l-1.1-1.1a1.1 1.1 0 0 1 0-1.56Zm11.84 11.84a1.1 1.1 0 0 1 1.56 0l1.1 1.1a1.1 1.1 0 1 1-1.56 1.56l-1.1-1.1a1.1 1.1 0 0 1 0-1.56ZM1.75 12a1.1 1.1 0 0 1 1.1-1.1H4.4a1.1 1.1 0 1 1 0 2.2H2.85A1.1 1.1 0 0 1 1.75 12Zm16.7 0a1.1 1.1 0 0 1 1.1-1.1h1.55a1.1 1.1 0 1 1 0 2.2h-1.55a1.1 1.1 0 0 1-1.1-1.1ZM4.75 19.25a1.1 1.1 0 0 1 0-1.56l1.1-1.1a1.1 1.1 0 1 1 1.56 1.56l-1.1 1.1a1.1 1.1 0 0 1-1.56 0ZM16.59 7.41a1.1 1.1 0 0 1 0-1.56l1.1-1.1a1.1 1.1 0 1 1 1.56 1.56l-1.1 1.1a1.1 1.1 0 0 1-1.56 0Z" />
    </WorkspaceGlyph>
  );
}
function SolidMoonIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-moon.png" size={size} className={className}>
      <path d="M11.63 2.55a.9.9 0 0 1 .98 1.02 7.45 7.45 0 0 0 8.82 8.82.9.9 0 0 1 1.02.98A9.75 9.75 0 1 1 11.63 2.55Z" />
    </WorkspaceGlyph>
  );
}
function SolidLogoutIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-logout.png" size={size} className={className}>
      <path d="M5.75 3.25A2.75 2.75 0 0 0 3 6v12a2.75 2.75 0 0 0 2.75 2.75h5.5a1.1 1.1 0 1 0 0-2.2h-5.5a.55.55 0 0 1-.55-.55V6c0-.3.25-.55.55-.55h5.5a1.1 1.1 0 1 0 0-2.2h-5.5Zm10.42 4.17a1.1 1.1 0 0 1 1.56 0l3.48 3.48a1.55 1.55 0 0 1 0 2.2l-3.48 3.48a1.1 1.1 0 1 1-1.56-1.56l1.6-1.6H10.5a1.1 1.1 0 1 1 0-2.2h7.27l-1.6-1.6a1.1 1.1 0 0 1 0-1.56Z" />
    </WorkspaceGlyph>
  );
}
function SolidMenuIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-menu.png" size={size} className={className}>
      <rect x="3" y="4.75" width="18" height="2.6" rx="1.3" />
      <rect x="3" y="10.7" width="14" height="2.6" rx="1.3" />
      <rect x="3" y="16.65" width="18" height="2.6" rx="1.3" />
    </WorkspaceGlyph>
  );
}
function SolidCloseIcon({ size = 19, className }) {
  return (
    <WorkspaceGlyph file="rf-close.png" size={size} className={className}>
      <path d="M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z" />
    </WorkspaceGlyph>
  );
}
function SolidSidebarCollapseIcon({ size = 18, className }) {
  return (
    <WorkspaceGlyph file="rf-sidebar-collapse.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.5 2.5 0 0 0 2.5 6v12A2.5 2.5 0 0 0 5 20.5h14a2.5 2.5 0 0 0 2.5-2.5V6A2.5 2.5 0 0 0 19 3.5H5ZM9 6v12h10a.5.5 0 0 0 .5-.5v-11A.5.5 0 0 0 19 6H9Zm6.78 3.47a.85.85 0 0 1 0 1.2L14.45 12l1.33 1.33a.85.85 0 1 1-1.2 1.2l-1.93-1.93a.85.85 0 0 1 0-1.2l1.93-1.93a.85.85 0 0 1 1.2 0Z" />
    </WorkspaceGlyph>
  );
}
function SolidSidebarExpandIcon({ size = 18, className }) {
  return (
    <WorkspaceGlyph file="rf-sidebar-expand.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.5 2.5 0 0 0 2.5 6v12A2.5 2.5 0 0 0 5 20.5h14a2.5 2.5 0 0 0 2.5-2.5V6A2.5 2.5 0 0 0 19 3.5H5ZM9 6v12h10a.5.5 0 0 0 .5-.5v-11A.5.5 0 0 0 19 6H9Zm3.47 3.47a.85.85 0 0 1 1.2 0l1.93 1.93a.85.85 0 0 1 0 1.2l-1.93 1.93a.85.85 0 1 1-1.2-1.2L13.8 12l-1.33-1.33a.85.85 0 0 1 0-1.2Z" />
    </WorkspaceGlyph>
  );
}
function SolidSearchIcon({ size = 19, className }) {
  return (
    <WorkspaceGlyph file="rf-search.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" />
    </WorkspaceGlyph>
  );
}
function SolidChevronRightIcon({ size = 15, className }) {
  return (
    <WorkspaceGlyph file="rf-chevron-right.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M9.47 6.22a.75.75 0 0 1 1.06 0l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 1 1-1.06-1.06L14.19 12 9.47 7.28a.75.75 0 0 1 0-1.06Z" />
    </WorkspaceGlyph>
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

const SolidMailIcon = SolidInvitationIcon;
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
  dashboard: 'Overview',
  groups: 'My Groups',
  projects: 'My Projects',
  new: 'New Project',
  join: 'Join by ID',
  tasks: 'My Tasks',
  ideas: 'Ideas Library',
  meetings: 'Meeting Room',
  invitations: 'Invitations',
  notifications: 'Notifications',
  profile: 'Profile',
  settings: 'Settings',
  submission: 'Submission',
  submissions: 'Submissions',
};

function formatSegmentLabel(segment, isLast, customCurrentLabel) {
  if (isLast && typeof customCurrentLabel === 'string' && customCurrentLabel.trim()) {
    return customCurrentLabel.trim();
  }
  let clean;
  try { clean = decodeURIComponent(segment).trim(); }
  catch { clean = segment.trim(); }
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
  const cleanPath = (pathname || '/app/groups').replace(/\/+$/, '') || '/app/groups';
  const parts = cleanPath.split('/').filter(Boolean);
  const appIndex = parts.indexOf('app');
  const routeParts = appIndex >= 0 ? parts.slice(appIndex + 1) : parts;

  if (routeParts.length === 0) {
    return [{ label: 'Dashboard', to: '/app/dashboard' }];
  }

  const nodes = [];
  let accPath = appIndex >= 0 ? '/app' : '';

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
    if (item.to === '/app/dashboard') return SolidOverviewIcon;
    if (item.to === '/app/projects/new') return SolidProjectNewIcon;
    if (item.to === '/app/projects/join') return SolidKeyIcon;
    if (item.to.startsWith('/app/projects')) return SolidProjectsIcon;
    if (/\/submissions?(?:\/|$)/.test(item.to)) return SolidSubmissionIcon;
    if (item.to.startsWith('/app/billing')) return SolidCreditCardIcon;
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
  'relative z-10 inline-flex h-9 shrink-0 touch-manipulation items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold leading-none transition-colors duration-200 sm:text-[13.5px]';
const current = 'rf-crumb-active-enter cursor-default select-none bg-[#eef3ff] text-[#3159d4] dark:bg-[#202c45] dark:text-[#a5bfff]';
const crumbLink =
  'text-zinc-600 hover:text-zinc-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:text-zinc-300 dark:hover:text-white';

const EMPTY_BOX = { x: 0, y: 0, width: 0, height: 0, visible: false };

/* Account controls use the existing workspace auth and theme providers. */
function BreadcrumbAccountActions() {
  const { profile, user, signOut, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const signOutLock = useRef(false);

  const avatarUrl = profile?.avatar_url;
  const displayName = profile?.full_name?.trim() || user?.email || 'Student';
  const initial = Array.from(displayName)[0]?.toUpperCase() || '?';
  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  const ThemeIcon = theme === 'dark' ? SolidSunIcon : SolidMoonIcon;

  useEffect(() => {
    setAvatarFailed(false);
  }, [avatarUrl]);

  async function handleSignOut() {
    if (signOutLock.current || loading || !user?.id) return;
    signOutLock.current = true;
    setIsSigningOut(true);
    try {
      // Keep the rabbit visible for one gallop before auth can unmount the breadcrumb.
      await new Promise((resolve) => window.setTimeout(resolve, 650));
      const result = await signOut();
      if (result?.error) throw result.error;
      queryClient.removeQueries({ queryKey: ['notifications'] });
      queryClient.removeQueries({ queryKey: ['invitations'] });
      try {
        window.sessionStorage.removeItem(TRAIL_STORAGE_KEY);
      } catch {
        // Storage can be unavailable in restricted environments.
      }
      navigate('/auth', { replace: true });
    } catch {
      signOutLock.current = false;
      setIsSigningOut(false);
      toast.error('Logout failed. Please try again.');
    }
  }

  const iconButton = 'inline-flex h-9 w-9 shrink-0 touch-manipulation items-center justify-center rounded-full border-0 shadow-none transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed motion-reduce:transition-none';

  return (
    <div className="rf-crumb-account relative" aria-label="Account actions">
      <span aria-hidden="true" className="rf-account-divider h-6 w-px shrink-0 bg-zinc-200/80 dark:bg-zinc-800" />

      <Link
        to="/app/profile"
        title={`View profile · ${displayName}`}
        aria-label={`View profile: ${displayName}`}
        className="rf-account-profile group flex shrink-0 items-center justify-center rounded-full border-0 bg-zinc-100 hover:bg-zinc-200/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:bg-zinc-800/80 dark:hover:bg-zinc-800"
      >
        <span className="rf-account-avatar grid shrink-0 place-items-center overflow-hidden rounded-full bg-zinc-900 text-xs font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
          {avatarUrl && !avatarFailed ? (
            <img
              src={avatarUrl}
              alt=""
              className="h-full w-full object-cover"
              onError={() => setAvatarFailed(true)}
              decoding="async"
              draggable={false}
            />
          ) : initial}
        </span>
        <span className="rf-account-name min-w-0 truncate text-xs font-semibold text-zinc-800 dark:text-zinc-200" aria-hidden="true">{displayName}</span>
      </Link>

      <button
        type="button"
        onClick={toggleTheme}
        disabled={isSigningOut}
        title={themeLabel}
        aria-label={themeLabel}
        className={`${iconButton} rf-account-theme bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950 focus-visible:outline-zinc-500 dark:bg-zinc-800/80 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white`}
      >
        <ThemeIcon size={19} />
      </button>

      <button
        type="button"
        onClick={handleSignOut}
        disabled={loading || isSigningOut}
        title={isSigningOut ? 'Logging out…' : 'Logout'}
        aria-label={isSigningOut ? 'Logging out' : 'Logout'}
        aria-busy={isSigningOut}
        className={`${iconButton} rf-account-logout bg-rose-50 text-rose-600 hover:bg-rose-100 focus-visible:outline-rose-500 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/15 aria-busy:!cursor-wait`}
      >
        {isSigningOut ? (
          <RunningRabbit size={28} running={true} eyeColor="var(--rf-crumb-rabbit-eye, #fff1f2)" className="[--rf-crumb-rabbit-eye:#fff1f2] dark:[--rf-crumb-rabbit-eye:#2a1821]" />
        ) : <SolidLogoutIcon size={19} />}
      </button>

    </div>
  );
}

function findBreadcrumbScrollRoot(element) {
  let fallback = null;
  for (let parent = element?.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    if (!/(auto|scroll|overlay)/.test(window.getComputedStyle(parent).overflowY)) continue;
    fallback ||= parent;
    if (parent.scrollHeight > parent.clientHeight + 1) return parent;
  }
  return fallback;
}

function nextBreadcrumbScrollState(state, rawY, hasFocusedControls = false) {
  const y = Math.max(0, Number(rawY) || 0);
  if (y <= 8) return { y, direction: 0, travel: 0, collapsed: false };
  const delta = y - state.y;
  if (Math.abs(delta) < 0.5) return state;
  const direction = delta > 0 ? 1 : -1;
  let travel = state.direction === direction ? state.travel + Math.abs(delta) : Math.abs(delta);
  let collapsed = state.collapsed;
  if (direction === -1 && travel >= 10) {
    collapsed = false;
    travel = 0;
  } else if (direction === 1 && y >= 44 && travel >= 14 && !hasFocusedControls) {
    collapsed = true;
    travel = 0;
  }
  return { y, direction, travel, collapsed };
}

export default function StudentGroupBreadcrumb({
  submission = false,
  items = null,
  currentLabel = null,
}) {
  const location = useLocation();
  const outerRef = useRef(null);
  const trackRef = useRef(null);
  const itemRefs = useRef(new Map());
  const contentRef = useRef(null);
  const [collapsed, setCollapsed] = useState(false);
  const [historyTrail, setHistoryTrail] = useState(() => readStoredTrail());
  const [hoverBox, setHoverBox] = useState(EMPTY_BOX);

  const hierarchyNodes = useMemo(
    () => buildPathHierarchy(location.pathname, submission, currentLabel),
    [location.pathname, submission, currentLabel],
  );

  useEffect(() => {
    const scrollRoot = findBreadcrumbScrollRoot(outerRef.current);
    const readY = () => scrollRoot && scrollRoot.scrollHeight > scrollRoot.clientHeight + 1
      ? scrollRoot.scrollTop
      : window.scrollY || document.documentElement.scrollTop || 0;
    let state = { y: Math.max(0, readY()), direction: 0, travel: 0, collapsed: false };
    let frame = 0;
    setCollapsed(false);

    const update = () => {
      frame = 0;
      const controlFocused = Boolean(contentRef.current?.contains(document.activeElement));
      const next = nextBreadcrumbScrollState(state, readY(), controlFocused);
      if (next.collapsed !== state.collapsed) {
        setCollapsed(next.collapsed);
        if (next.collapsed) setHoverBox(EMPTY_BOX);
      }
      state = next;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    scrollRoot?.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      scrollRoot?.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (contentRef.current) contentRef.current.inert = collapsed;
  }, [collapsed]);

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

    const baseList = hierarchyNodes;

    return baseList.map((node, idx) => ({
      ...node,
      isCurrent: idx === baseList.length - 1,
    }));
  }, [items, historyTrail, hierarchyNodes]);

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

  useEffect(() => {
    const reset = () => setHoverBox(EMPTY_BOX);
    reset();
    window.addEventListener('resize', reset);
    return () => window.removeEventListener('resize', reset);
  }, [location.pathname]);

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
      <header
        ref={outerRef}
        data-collapsed={collapsed}
        className="student-breadcrumb rf-crumb-outer sticky top-0 z-30 hidden w-full min-w-0 lg:block"
      >
        <div className="rf-crumb-shell">
          <Link to="/app/dashboard" aria-label={BRAND.name} title={BRAND.name} className="rf-brand-link shrink-0">
            <BrandLogo />
            <span className="rf-brand-copy hidden xl:block" aria-hidden="true">
              <span className="block text-sm font-bold leading-4 tracking-tight text-zinc-950 dark:text-white">
                {BRAND.name}
              </span>
              <span className="rf-crumb-tagline-wrap block">
                <span className="mt-0.5 block text-[11px] font-medium leading-4 text-zinc-500 dark:text-zinc-400">
                  {BRAND.tagline}
                </span>
              </span>
            </span>
          </Link>

          <div ref={contentRef} className="rf-crumb-content" aria-hidden={collapsed || undefined}>
          <span aria-hidden="true" className="h-5 w-px shrink-0 bg-zinc-200/80 dark:bg-zinc-800" />

          <nav aria-label="Breadcrumb" className="rf-crumb-scroll min-w-0 flex-1 overflow-x-auto overflow-y-visible py-0.5">
            <ol
              ref={trackRef}
              onMouseLeave={handleTrackLeave}
              className="rf-crumb-track isolate flex w-max min-w-full items-center gap-1.5 py-0.5 text-zinc-600 dark:text-zinc-400"
            >
              <span
                aria-hidden="true"
                className="rf-crumb-pill rf-crumb-pill--hover"
                style={{
                  width: `${hoverBox.width}px`,
                  height: `${hoverBox.height}px`,
                  opacity: hoverBox.visible ? 1 : 0,
                  transform: `translate3d(${hoverBox.x}px, ${hoverBox.y}px, 0)`,
                }}
              />

              <li className="flex shrink-0 items-center gap-1.5">
                <Link
                  ref={(node) => {
                    if (node) itemRefs.current.set('workspace', node);
                    else itemRefs.current.delete('workspace');
                  }}
                  onMouseEnter={() => handlePreviousEnter('workspace')}
                  onFocus={() => handlePreviousEnter('workspace')}
                  onBlur={handleTrackLeave}
                  onClick={handleTrackLeave}
                  to="/app/dashboard"
                  className={`${crumb} ${crumbLink} group`}
                >
                  <SolidOverviewIcon
                    size={15}
                    className="shrink-0 text-zinc-500 transition-colors duration-200 group-hover:text-zinc-950 dark:text-zinc-300 dark:group-hover:text-white"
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
                    className="flex shrink-0 items-center gap-1.5"
                  >
                    <SolidChevronRightIcon
                      size={14}
                      className="shrink-0 text-zinc-400 dark:text-zinc-500"
                    />
                    {isLast || !item.to ? (
                      <span
                        key={item.label}
                        onMouseEnter={handleTrackLeave}
                        aria-current={isLast ? 'page' : undefined}
                        className={`${crumb} ${current}`}
                      >
                        {Icon && (
                          <Icon
                            size={15}
                            className="shrink-0 text-current"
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
                        onClick={handleTrackLeave}
                        to={item.to}
                        className={`${crumb} ${crumbLink} group`}
                      >
                        {Icon && (
                          <Icon
                            size={15}
                            className="shrink-0 text-zinc-500 transition-colors duration-200 group-hover:text-zinc-950 dark:text-zinc-300 dark:group-hover:text-white"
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
          </div>
          <BreadcrumbAccountActions />
        </div>
      </header>
    </>
  );
}
