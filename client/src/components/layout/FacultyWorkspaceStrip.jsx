import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../features/auth/AuthContext';
import { useTheme } from '../../lib/ThemeContext';

const BRAND = {
  name: 'Research Flow',
  tagline: 'Research & Project Workspace',
  logoUrl: '/researchFlow3.png',
};

const TRAIL_STORAGE_KEY = 'rf_faculty_breadcrumb_trail_v1';
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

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

  .faculty-breadcrumb ~ .faculty-breadcrumb,
  :has(> .faculty-breadcrumb) ~ :has(> .faculty-breadcrumb) .faculty-breadcrumb {
    display: none !important;
  }

  .faculty-breadcrumb {
    inline-size: 100%;
    box-sizing: border-box;
    flex-shrink: 0;
  }

  /* Keep the sticky area's height constant so collapsing never jumps the page. */
  .rf-crumb-outer {
    padding-top: 10px;
    min-height: 70px;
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
    height: 60px;
    min-width: 0;
    gap: 12px;
    padding-inline: 16px;
    border-radius: 9999px;
    background-color: rgba(255,255,255,.97);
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
    background-color: rgba(12,12,15,.97);
    box-shadow: 0 4px 16px -6px rgba(0,0,0,.5), 0 0 0 1px rgba(255,255,255,.08);
  }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-shell {
    width: 184px;
    height: 50px;
    gap: 0;
    padding-inline: 8px;
    box-shadow: 0 8px 24px -7px rgba(24,24,27,.23), 0 0 0 1px rgba(24,24,27,.08);
  }
  .dark .rf-crumb-outer[data-collapsed="true"] .rf-crumb-shell {
    box-shadow: 0 8px 24px -7px rgba(0,0,0,.65), 0 0 0 1px rgba(255,255,255,.09);
  }
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-shell:has(.rf-account-error) {
    width: 310px;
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
  .rf-crumb-outer[data-collapsed="true"] .rf-crumb-account .rf-account-error { max-width: 112px; }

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
      className={`rf-crumb-logo relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/5 dark:bg-white dark:ring-white/10 ${className}`}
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

function SolidSunIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 1.75a1.1 1.1 0 0 1 1.1 1.1v1.55a1.1 1.1 0 1 1-2.2 0V2.85A1.1 1.1 0 0 1 12 1.75Zm0 16.7a1.1 1.1 0 0 1 1.1 1.1v1.55a1.1 1.1 0 1 1-2.2 0v-1.55a1.1 1.1 0 0 1 1.1-1.1ZM4.75 4.75a1.1 1.1 0 0 1 1.56 0l1.1 1.1a1.1 1.1 0 1 1-1.56 1.56l-1.1-1.1a1.1 1.1 0 0 1 0-1.56Zm11.84 11.84a1.1 1.1 0 0 1 1.56 0l1.1 1.1a1.1 1.1 0 1 1-1.56 1.56l-1.1-1.1a1.1 1.1 0 0 1 0-1.56ZM1.75 12a1.1 1.1 0 0 1 1.1-1.1H4.4a1.1 1.1 0 1 1 0 2.2H2.85A1.1 1.1 0 0 1 1.75 12Zm16.7 0a1.1 1.1 0 0 1 1.1-1.1h1.55a1.1 1.1 0 1 1 0 2.2h-1.55a1.1 1.1 0 0 1-1.1-1.1ZM4.75 19.25a1.1 1.1 0 0 1 0-1.56l1.1-1.1a1.1 1.1 0 1 1 1.56 1.56l-1.1 1.1a1.1 1.1 0 0 1-1.56 0ZM16.59 7.41a1.1 1.1 0 0 1 0-1.56l1.1-1.1a1.1 1.1 0 1 1 1.56 1.56l-1.1 1.1a1.1 1.1 0 0 1-1.56 0Z" />
    </svg>
  );
}
function SolidMoonIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M11.63 2.55a.9.9 0 0 1 .98 1.02 7.45 7.45 0 0 0 8.82 8.82.9.9 0 0 1 1.02.98A9.75 9.75 0 1 1 11.63 2.55Z" />
    </svg>
  );
}
function SolidLogoutIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M5.75 3.25A2.75 2.75 0 0 0 3 6v12a2.75 2.75 0 0 0 2.75 2.75h5.5a1.1 1.1 0 1 0 0-2.2h-5.5a.55.55 0 0 1-.55-.55V6c0-.3.25-.55.55-.55h5.5a1.1 1.1 0 1 0 0-2.2h-5.5Zm10.42 4.17a1.1 1.1 0 0 1 1.56 0l3.48 3.48a1.55 1.55 0 0 1 0 2.2l-3.48 3.48a1.1 1.1 0 1 1-1.56-1.56l1.6-1.6H10.5a1.1 1.1 0 1 1 0-2.2h7.27l-1.6-1.6a1.1 1.1 0 0 1 0-1.56Z" />
    </svg>
  );
}
function SolidSpinnerIcon({ size = 18, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`animate-spin ${className || ''}`}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3.2" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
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
  let clean;
  try {
    clean = decodeURIComponent(segment).trim();
  } catch {
    clean = segment.trim();
  }
  const lower = clean.toLowerCase();
  if (ROUTE_LABEL_MAP[lower]) return ROUTE_LABEL_MAP[lower];
  if (/^[a-f\d-]{16,}$/i.test(clean) || /^\d+$/.test(clean)) {
    return isLast ? 'Details' : `#${clean.slice(0, 6)}`;
  }
  return clean.replace(/[-_]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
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
    if (item.to === '/faculty/dashboard' || item.to === '/admin/dashboard') return SolidOverviewIcon;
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
    if (item.to.startsWith('/faculty/student-lookup')) return SolidGroupsIcon;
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
  'relative z-10 inline-flex h-9 shrink-0 touch-manipulation items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold leading-none transition-colors duration-200 sm:text-[13.5px]';
const current = 'rf-crumb-active-enter cursor-default select-none bg-zinc-950 text-white dark:bg-white dark:text-zinc-950';
const crumbLink =
  'text-zinc-600 hover:text-zinc-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:text-zinc-400 dark:hover:text-white';

const EMPTY_BOX = { x: 0, y: 0, width: 0, height: 0, visible: false };

/* Account controls use the existing workspace auth and theme providers. */
function BreadcrumbAccountActions() {
  const { profile, user, role, signOut, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const signOutLock = useRef(false);

  const workspaceRole = String(profile?.role || role || '').trim().toLowerCase();
  const canOpenAdmin = ['coordinator', 'admin'].includes(workspaceRole);
  const avatarUrl = profile?.avatar_url;
  const displayName = profile?.full_name?.trim() || user?.email || (canOpenAdmin ? 'Coordinator' : 'Faculty');

  const initial = Array.from(displayName)[0]?.toUpperCase() || '?';
  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  const ThemeIcon = theme === 'dark' ? SolidSunIcon : SolidMoonIcon;

  useEffect(() => {
    setAvatarFailed(false);
  }, [avatarUrl]);

  async function handleSignOut() {
    if (signOutLock.current) return;
    signOutLock.current = true;
    setIsSigningOut(true);
    setSignOutError('');
    try {
      const result = await signOut();
      if (result?.error) throw result.error;
      queryClient.removeQueries({ queryKey: ['notifications'] });
      try {
        window.sessionStorage.removeItem(TRAIL_STORAGE_KEY);
      } catch {
        // Storage can be unavailable in restricted environments.
      }
      navigate('/auth', { replace: true });
    } catch {
      signOutLock.current = false;
      setIsSigningOut(false);
      setSignOutError('Logout failed. Please try again.');
    }
  }

  const iconButton = 'inline-flex h-9 w-9 shrink-0 touch-manipulation items-center justify-center rounded-full border transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none';

  return (
    <div className="rf-crumb-account relative" aria-label="Account actions">
      <span aria-hidden="true" className="rf-account-divider h-6 w-px shrink-0 bg-zinc-200/80 dark:bg-zinc-800" />

      <Link
        to="/faculty/profile"
        title={`View profile · ${displayName}`}
        aria-label={`View profile: ${displayName}`}
        className="rf-account-profile group flex shrink-0 items-center justify-center rounded-full border border-zinc-200/90 bg-white hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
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
        title={themeLabel}
        aria-label={themeLabel}
        className={`${iconButton} border-zinc-200/90 bg-white text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white`}
      >
        <ThemeIcon size={17} />
      </button>

      <button
        type="button"
        onClick={handleSignOut}
        disabled={loading || isSigningOut}
        title={isSigningOut ? 'Logging out…' : 'Logout'}
        aria-label={isSigningOut ? 'Logging out' : 'Logout'}
        aria-busy={isSigningOut}
        className={`${iconButton} border-rose-200/80 bg-rose-50 text-rose-600 hover:bg-rose-100 focus-visible:outline-rose-500 dark:border-rose-500/25 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-500/20`}
      >
        {isSigningOut ? <SolidSpinnerIcon size={16} /> : <SolidLogoutIcon size={17} />}
      </button>
      {signOutError && (
        <span role="alert" className="rf-account-error max-w-[8rem] text-xs font-medium leading-tight text-rose-600 dark:text-rose-300">{signOutError}</span>
      )}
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

export default function FacultyWorkspaceStrip({
  title,
  icon: Icon,
  logoUrl = BRAND.logoUrl,
  submission = false,
  items = null,
  currentLabel = null,
}) {
  const location = useLocation();
  const { profile, role } = useAuth();
  const workspaceRole = String(profile?.role || role || '').trim().toLowerCase();
  const homePath = ['coordinator', 'admin'].includes(workspaceRole) ? '/admin/dashboard' : '/faculty/dashboard';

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
        className="faculty-breadcrumb rf-crumb-outer sticky top-0 z-30 hidden w-full min-w-0 lg:block"
      >
        <div className="rf-crumb-shell">
          <Link to={homePath} aria-label={BRAND.name} title={BRAND.name} className="rf-brand-link shrink-0">
            <BrandLogo src={logoUrl} />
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
              className="rf-crumb-track isolate flex w-fit max-w-full items-center gap-1.5 py-0.5 text-zinc-600 dark:text-zinc-400"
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
                  to={homePath}
                  className={`${crumb} ${crumbLink} group`}
                >
                  <SolidOverviewIcon
                    size={15}
                    className="shrink-0 text-zinc-500 transition-colors duration-200 group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-white"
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
                      className="shrink-0 text-zinc-400 dark:text-zinc-600"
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
                            className="shrink-0 text-zinc-500 transition-colors duration-200 group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-white"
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
