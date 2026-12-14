import { useState, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';
import { cn, formatDate } from '../../lib/utils';

/* -------------------------------------------------------
   Layout Styles
------------------------------------------------------- */

const layoutStyles = `
  :where(main, [role="main"]):has(.workspace-page),
  :where(main, [role="main"]) :where(div, section, article):has(.workspace-page),
  :where(div, section, article):has(> .workspace-page) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.workspace-page),
  :where(div, section, article):has(> .workspace-page) {
    padding-block-start: 0 !important;
  }

  .workspace-page {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    container: workspace-page / inline-size;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: anywhere;
  }

  .workspace-page .workspace-card { border-radius: 24px; }
  @media (min-width: 640px) {
    .workspace-page .workspace-card { border-radius: 28px; }
  }
  .workspace-page .workspace-icon { border-radius: 9999px; }

  @container workspace-page (max-width: 24rem) {
    .workspace-metric-grid { grid-template-columns: minmax(0, 1fr); }
  }
`;

/* -------------------------------------------------------
   100% Solid-Filled Geometric Icons (Symmetric with AppLayout)
------------------------------------------------------- */

function SolidHomeIcon({ size = 15, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M11.2 2.72a1.25 1.25 0 0 1 1.6 0l8 6.67a1.25 1.25 0 0 1 .45.96V19.5A2.25 2.25 0 0 1 19 21.75h-3.75a1.25 1.25 0 0 1-1.25-1.25v-4.75a1.5 1.5 0 0 0-1.5-1.5h-1a1.5 1.5 0 0 0-1.5 1.5v4.75a1.25 1.25 0 0 1-1.25 1.25H5A2.25 2.25 0 0 1 2.75 19.5v-9.15c0-.37.16-.72.45-.96l8-6.67Z" />
    </svg>
  );
}

function SolidChevronRightIcon({ size = 14, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9.22 6.22a1.25 1.25 0 0 1 1.76 0l4.9 4.9a1.25 1.25 0 0 1 0 1.76l-4.9 4.9a1.25 1.25 0 1 1-1.76-1.76L13.24 12 9.22 7.98a1.25 1.25 0 0 1 0-1.76Z" />
    </svg>
  );
}

function SolidArrowLeftIcon({ size = 15, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M11.28 5.47a1.25 1.25 0 0 1 0 1.76L7.76 10.75H19.5a1.25 1.25 0 1 1 0 2.5H7.76l3.52 3.52a1.25 1.25 0 1 1-1.76 1.76l-5.65-5.65a1.25 1.25 0 0 1 0-1.76l5.65-5.65a1.25 1.25 0 0 1 1.76 0Z" />
    </svg>
  );
}

function SolidArrowUpRightIcon({ size = 15, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" />
    </svg>
  );
}

function SolidExternalLinkIcon({ size = 13, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M14 3.25a1 1 0 1 0 0 2h3.34l-6.55 6.54a1 1 0 1 0 1.42 1.42l6.54-6.55V10a1 1 0 1 0 2 0V4.25a1 1 0 0 0-1-1H14ZM5.75 5.5A2.75 2.75 0 0 0 3 8.25v10A2.75 2.75 0 0 0 5.75 21h10a2.75 2.75 0 0 0 2.75-2.75V14a1 1 0 1 0-2 0v4.25a.75.75 0 0 1-.75.75h-10a.75.75 0 0 1-.75-.75v-10a.75.75 0 0 1 .75-.75H10a1 1 0 1 0 0-2H5.75Z" />
    </svg>
  );
}

function SolidDownloadIcon({ size = 14, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 3.25a1.1 1.1 0 0 1 1.1 1.1v7.84l2.47-2.47a1.1 1.1 0 1 1 1.56 1.56l-4.35 4.35a1.1 1.1 0 0 1-1.56 0l-4.35-4.35a1.1 1.1 0 1 1 1.56-1.56l2.47 2.47V4.35A1.1 1.1 0 0 1 12 3.25ZM4.5 17.5a1.1 1.1 0 0 1 1.1 1.1v.65c0 .14.11.25.25.25h12.3a.25.25 0 0 0 .25-.25v-.65a1.1 1.1 0 1 1 2.2 0v.65a2.45 2.45 0 0 1-2.45 2.45H5.85a2.45 2.45 0 0 1-2.45-2.45v-.65a1.1 1.1 0 0 1 1.1-1.1Z" />
    </svg>
  );
}

function SolidCopyIcon({ size = 13, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9 3.25A2.75 2.75 0 0 0 6.25 6v9A2.75 2.75 0 0 0 9 17.75h9A2.75 2.75 0 0 0 20.75 15V6A2.75 2.75 0 0 0 18 3.25H9ZM4.75 8.5a1 1 0 0 0-1.5.86v8.89A2.75 2.75 0 0 0 6 21h8.89a1 1 0 0 0 .86-1.5H6a1.25 1.25 0 0 1-1.25-1.25V8.5Z" />
    </svg>
  );
}

function SolidCheckIcon({ size = 13, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19.53 6.47a1.25 1.25 0 0 1 0 1.76l-9.25 9.25a1.25 1.25 0 0 1-1.76 0l-4.05-4.05a1.25 1.25 0 1 1 1.76-1.76l3.17 3.17 8.37-8.37a1.25 1.25 0 0 1 1.76 0Z" />
    </svg>
  );
}

function SolidRefreshIcon({ size = 15, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" />
    </svg>
  );
}

function SolidSendIcon({ size = 15, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M3.48 3.63a1.25 1.25 0 0 1 1.32-.16l16.25 7.5a1.25 1.25 0 0 1 0 2.26l-16.25 7.5a1.25 1.25 0 0 1-1.74-1.44l1.56-5.54 8.63-1.75-8.63-1.75L3.06 4.7a1.25 1.25 0 0 1 .42-1.08Z" />
    </svg>
  );
}

function SolidPencilIcon({ size = 15, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M15.65 3.65a2.35 2.35 0 0 1 3.32 0l1.38 1.38a2.35 2.35 0 0 1 0 3.32l-9.9 9.9a2.5 2.5 0 0 1-1.14.65l-4.26 1.06a1 1 0 0 1-1.21-1.21l1.06-4.26a2.5 2.5 0 0 1 .65-1.14l9.9-9.9Z" />
    </svg>
  );
}

function SolidSparklesIcon({ size = 15, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M10.5 2.75a.9.9 0 0 1 .84.58l1.62 4.21 4.21 1.62a.9.9 0 0 1 0 1.68l-4.21 1.62-1.62 4.21a.9.9 0 0 1-1.68 0l-1.62-4.21-4.21-1.62a.9.9 0 0 1 0-1.68l4.21-1.62 1.62-4.21a.9.9 0 0 1 .84-.58Zm7.75 11.5a.7.7 0 0 1 .65.45l.83 2.17 2.17.83a.7.7 0 0 1 0 1.3l-2.17.83-.83 2.17a.7.7 0 0 1-1.3 0l-.83-2.17-2.17-.83a.7.7 0 0 1 0-1.3l2.17-.83.83-2.17a.7.7 0 0 1 .65-.45Z" />
    </svg>
  );
}

function SolidCheckCircleIcon({ size = 16, className }) {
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

function SolidAlertCircleIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z"
      />
    </svg>
  );
}

function SolidAlertTriangleIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.48 3.63a1.75 1.75 0 0 1 3.04 0l7.72 13.52A1.75 1.75 0 0 1 19.72 19.75H4.28a1.75 1.75 0 0 1-1.52-2.6l7.72-13.52ZM12 8.25a1 1 0 0 1 1 1v3.75a1 1 0 1 1-2 0V9.25a1 1 0 0 1 1-1Zm0 8.5a1.15 1.15 0 1 0 0-2.3 1.15 1.15 0 0 0 0 2.3Z"
      />
    </svg>
  );
}

function SolidClockIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z"
      />
    </svg>
  );
}

function SolidCircleXIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM9.78 8.36a1 1 0 0 0-1.42 1.42L10.59 12l-2.23 2.22a1 1 0 1 0 1.42 1.42L12 13.41l2.22 2.23a1 1 0 1 0 1.42-1.42L13.41 12l2.23-2.22a1 1 0 0 0-1.42-1.42L12 10.59 9.78 8.36Z"
      />
    </svg>
  );
}

function SolidCircleDotIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19Zm0 5.75a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z"
      />
    </svg>
  );
}

function SolidCircleIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.75a9.25 9.25 0 1 0 0 18.5 9.25 9.25 0 0 0 0-18.5Zm0 2.75a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13Z"
      />
    </svg>
  );
}

function SolidProjectsIcon({ size = 20, className }) {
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

function SolidHashIcon({ size = 13, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9.8 3.25a1 1 0 0 1 .98 1.2l-.55 2.8h4.5l.57-2.9a1 1 0 1 1 1.96.4l-.55 2.5H19.5a1 1 0 1 1 0 2h-3.18l-.8 4h3.23a1 1 0 1 1 0 2h-3.62l-.57 2.9a1 1 0 1 1-1.96-.4l.55-2.5h-4.5l-.57 2.9a1 1 0 1 1-1.96-.4l.55-2.5H4.5a1 1 0 1 1 0-2h2.57l.8-4H5.25a1 1 0 1 1 0-2h3.01l.56-2.9a1 1 0 0 1 .98-.8Zm.04 6-.8 4h4.5l.8-4h-4.5Z" />
    </svg>
  );
}

function SolidLayersIcon({ size = 14, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M11.44 3.16a1.25 1.25 0 0 1 1.12 0l8.5 4.25a1.1 1.1 0 0 1 0 1.98l-8.5 4.25a1.25 1.25 0 0 1-1.12 0l-8.5-4.25a1.1 1.1 0 0 1 0-1.98l8.5-4.25ZM4.3 12.95l6.58 3.29a2.5 2.5 0 0 0 2.24 0l6.58-3.29 1.36.68a1.1 1.1 0 0 1 0 1.98l-8.5 4.25a1.25 1.25 0 0 1-1.12 0l-8.5-4.25a1.1 1.1 0 0 1 0-1.98l1.36-.68Z" />
    </svg>
  );
}

function SolidEyeIcon({ size = 14, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 5C6.8 5 2.73 8.11 1.35 12c1.38 3.89 5.45 7 10.65 7s9.27-3.11 10.65-7C21.27 8.11 17.2 5 12 5Zm0 10.75a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5Zm0-2.25a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
      />
    </svg>
  );
}

function SolidGitBranchIcon({ size = 14, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M7.5 3.25a3.25 3.25 0 0 0-1.1 6.31v4.88a3.25 3.25 0 1 0 2.2 0v-2.19h4.65A4.25 4.25 0 0 0 17.5 8V7.56a3.25 3.25 0 1 0-2.2 0V8a2.05 2.05 0 0 1-2.05 2.05H8.6v-.49A3.25 3.25 0 0 0 7.5 3.25Z" />
    </svg>
  );
}

function SolidTargetIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19Zm0 2.5a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm0 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 2.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z"
      />
    </svg>
  );
}

function SolidTrendingUpIcon({ size = 17, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M14.5 5.5a1.1 1.1 0 1 0 0 2.2h2.94l-4.69 4.69-2.97-2.97a1.1 1.1 0 0 0-1.56 0l-5.5 5.5a1.1 1.1 0 1 0 1.56 1.56L9 11.76l2.97 2.97a1.1 1.1 0 0 0 1.56 0L19 9.26v2.94a1.1 1.1 0 1 0 2.2 0V6.6c0-.61-.49-1.1-1.1-1.1h-5.6Z" />
    </svg>
  );
}

function SolidFlagIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M5.75 3a1.1 1.1 0 0 1 1.1 1.1v.4h11.3a1.25 1.25 0 0 1 1.04 1.94L17.15 9.5l2.04 3.06a1.25 1.25 0 0 1-1.04 1.94H6.85V20a1.1 1.1 0 1 1-2.2 0V4.1A1.1 1.1 0 0 1 5.75 3Z" />
    </svg>
  );
}

function SolidRocketIcon({ size = 15, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M14.75 3.12c2.52-.42 4.86-.24 5.88.78 1.02 1.02 1.2 3.36.78 5.88-.47 2.81-1.92 5.42-4.13 7.63l-1.95 1.95a1.25 1.25 0 0 1-1.77 0l-2.16-2.16-2.66.66a1.1 1.1 0 0 1-1.04-.29l-1.35-1.35a1.1 1.1 0 0 1-.29-1.04l.66-2.66-2.16-2.16a1.25 1.25 0 0 1 0-1.77l1.95-1.95c2.21-2.21 4.82-3.66 7.63-4.13Zm.5 5.13a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5Z" />
    </svg>
  );
}

function SolidGroupsIcon({ size = 17, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" />
    </svg>
  );
}

function SolidCrownIcon({ size = 13, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M11.12 4.66a1.1 1.1 0 0 1 1.76 0l3.35 4.46 4.11-2.46a1.1 1.1 0 0 1 1.64 1.17l-1.92 9.6A2.25 2.25 0 0 1 17.85 19.25H6.15a2.25 2.25 0 0 1-2.21-1.82l-1.92-9.6a1.1 1.1 0 0 1 1.64-1.17l4.11 2.46 3.35-4.46Z" />
    </svg>
  );
}

function SolidUserIcon({ size = 14, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" />
    </svg>
  );
}

function SolidUserPlusIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9.5 3.25a4.25 4.25 0 1 0 0 8.5 4.25 4.25 0 0 0 0-8.5ZM2.5 19c0-3.1 3.02-5.5 7-5.5s7 2.4 7 5.5v.35c0 .8-.65 1.4-1.45 1.4H3.95c-.8 0-1.45-.6-1.45-1.4V19Zm16.5-9a1 1 0 0 1 1 1v1.75h1.75a1 1 0 1 1 0 2H20v1.75a1 1 0 1 1-2 0v-1.75h-1.75a1 1 0 1 1 0-2H18V11a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

function SolidOverviewIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M3.25 5.25A2 2 0 0 1 5.25 3.25h4.5a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2h-4.5a2 2 0 0 1-2-2v-5.5Zm11 0a2 2 0 0 1 2-2h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2v-2.5Zm0 7.5a2 2 0 0 1 2-2h2.5a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2v-6Zm-11 3a2 2 0 0 1 2-2h4.5a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-4.5a2 2 0 0 1-2-2v-3Z" />
    </svg>
  );
}

function SolidTasksIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M8.78 5.22a.95.95 0 0 1 0 1.34L5.6 9.74a.95.95 0 0 1-1.34 0L2.72 8.2a.95.95 0 1 1 1.34-1.34l.87.87 2.51-2.51a.95.95 0 0 1 1.34 0ZM11.25 6.5a1 1 0 0 0 0 2h9a1 1 0 1 0 0-2h-9Zm-2.47 6.22a.95.95 0 0 1 0 1.34L5.6 17.24a.95.95 0 0 1-1.34 0L2.72 15.7a.95.95 0 1 1 1.34-1.34l.87.87 2.51-2.51a.95.95 0 0 1 1.34 0ZM11.25 14a1 1 0 1 0 0 2h9a1 1 0 1 0 0-2h-9Z" />
    </svg>
  );
}

function SolidReviewsIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9 2.75A2.25 2.25 0 0 0 6.75 5v.25H6A2.75 2.75 0 0 0 3.25 8v10.75A2.75 2.75 0 0 0 6 21.5h12a2.75 2.75 0 0 0 2.75-2.75V8A2.75 2.75 0 0 0 18 5.25h-.75V5A2.25 2.25 0 0 0 15 2.75H9Zm-.25 2.5V5c0-.14.11-.25.25-.25h6c.14 0 .25.11.25.25v.25h-6.5ZM8.25 11a1 1 0 0 1 1-1h5.5a1 1 0 1 1 0 2h-5.5a1 1 0 0 1-1-1Zm0 4a1 1 0 0 1 1-1h3.5a1 1 0 1 1 0 2h-3.5a1 1 0 0 1-1-1Z"
      />
    </svg>
  );
}

function SolidActivityIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9.6 3.5a1.1 1.1 0 0 1 1.05.77l3.08 9.86 1.72-4.41A1.1 1.1 0 0 1 16.48 9h4.27a1.1 1.1 0 1 1 0 2.2h-3.52l-2.55 6.53a1.1 1.1 0 0 1-2.08-.07L9.5 7.75l-1.82 5.3a1.1 1.1 0 0 1-1.04.75H3.25a1.1 1.1 0 1 1 0-2.2h2.6l2.7-7.86A1.1 1.1 0 0 1 9.6 3.5Z" />
    </svg>
  );
}

function SolidCodeIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M14.37 4.29a1 1 0 0 1 .69 1.24l-3.75 13.5a1 1 0 1 1-1.92-.54l3.75-13.5a1 1 0 0 1 1.23-.7ZM8.47 7.72a1.1 1.1 0 0 1 0 1.56L5.76 12l2.71 2.72a1.1 1.1 0 1 1-1.56 1.56l-3.5-3.5a1.1 1.1 0 0 1 0-1.56l3.5-3.5a1.1 1.1 0 0 1 1.56 0Zm7.06 0a1.1 1.1 0 0 1 1.56 0l3.5 3.5a1.1 1.1 0 0 1 0 1.56l-3.5 3.5a1.1 1.1 0 1 1-1.56-1.56L18.24 12l-2.71-2.72a1.1 1.1 0 0 1 0-1.56Z" />
    </svg>
  );
}

function SolidInboxIcon({ size = 20, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.75 3.5A2.75 2.75 0 0 0 3 6.25v11.5A2.75 2.75 0 0 0 5.75 20.5h12.5A2.75 2.75 0 0 0 21 17.75V6.25A2.75 2.75 0 0 0 18.25 3.5H5.75Zm-.5 10.25h3.38a1.25 1.25 0 0 1 1.12.69l.4.81a2 2 0 0 0 3.7 0l.4-.81a1.25 1.25 0 0 1 1.12-.69h3.38v-7.5a.5.5 0 0 0-.5-.5H5.75a.5.5 0 0 0-.5.5v7.5Z"
      />
    </svg>
  );
}

function SolidBriefcaseIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.5 3.25A2.25 2.25 0 0 0 7.25 5.5v1.25H5A2.75 2.75 0 0 0 2.25 9.5v8.25A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V9.5A2.75 2.75 0 0 0 19 6.75h-2.25V5.5a2.25 2.25 0 0 0-2.25-2.25h-5Zm5.25 3.5V5.5a.25.25 0 0 0-.25-.25h-5a.25.25 0 0 0-.25.25v1.25h5.5Z"
      />
    </svg>
  );
}

function SolidCalendarIcon({ size = 14, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z"
      />
    </svg>
  );
}

function SolidScaleIcon({ size = 14, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 3a1 1 0 0 1 1 1v1.25h5.25a1 1 0 1 1 0 2h-.78l2.63 5.26a1 1 0 0 1 .1.44c0 1.93-1.79 3.5-4 3.5s-4-1.57-4-3.5c0-.15.04-.3.1-.44L14.93 7.25H13v11.5h3.5a1 1 0 1 1 0 2h-9a1 1 0 1 1 0-2H11V7.25H9.07l2.63 5.26c.06.14.1.29.1.44 0 1.93-1.79 3.5-4 3.5s-4-1.57-4-3.5c0-.15.04-.3.1-.44L6.53 7.25h-.78a1 1 0 1 1 0-2H11V4a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

function SolidTypeIcon({ size = 14, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M4.5 4.25a1 1 0 0 0-1 1v2.5a1 1 0 1 0 2 0V6.25h5.5v11.5H8.75a1 1 0 1 0 0 2h6.5a1 1 0 1 0 0-2H13V6.25h5.5v1.5a1 1 0 1 0 2 0v-2.5a1 1 0 0 0-1-1h-15Z" />
    </svg>
  );
}

function SolidTagIcon({ size = 14, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.25 3.25A2.25 2.25 0 0 0 3 5.5v5.69c0 .6.24 1.17.66 1.59l7.56 7.56a2.25 2.25 0 0 0 3.18 0l5.94-5.94a2.25 2.25 0 0 0 0-3.18l-7.56-7.56a2.25 2.25 0 0 0-1.59-.66H5.25ZM7.75 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
      />
    </svg>
  );
}

function SolidHistoryIcon({ size = 14, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.5 3.25a8.75 8.75 0 1 1-8.57 10.52 1.1 1.1 0 1 1 2.16-.44A6.55 6.55 0 1 0 7.45 7.9h1.8a1.1 1.1 0 1 1 0 2.2H4.75a1.1 1.1 0 0 1-1.1-1.1V4.5a1.1 1.1 0 1 1 2.2 0v1.74A8.72 8.72 0 0 1 12.5 3.25Zm.45 4.25a.95.95 0 0 1 .95.95v3.3l2.45 1.75a.95.95 0 1 1-1.1 1.55l-2.85-2.04a.95.95 0 0 1-.4-.77V8.45a.95.95 0 0 1 .95-.95Z" />
    </svg>
  );
}

function SolidFileIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.25 2.75A2.25 2.25 0 0 0 4 5v14a2.25 2.25 0 0 0 2.25 2.25h11.5A2.25 2.25 0 0 0 20 19V8.66c0-.6-.24-1.17-.66-1.59l-3.66-3.66a2.25 2.25 0 0 0-1.59-.66H6.25Zm2 8.5a.9.9 0 0 1 .9-.9h5.7a.9.9 0 1 1 0 1.8h-5.7a.9.9 0 0 1-.9-.9Zm0 3.75a.9.9 0 0 1 .9-.9h3.7a.9.9 0 1 1 0 1.8h-3.7a.9.9 0 0 1-.9-.9Z"
      />
    </svg>
  );
}

function SolidImageIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.25 3.5A2.75 2.75 0 0 0 2.5 6.25v11.5A2.75 2.75 0 0 0 5.25 20.5h13.5a2.75 2.75 0 0 0 2.75-2.75V6.25A2.75 2.75 0 0 0 18.75 3.5H5.25Zm3.5 6.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5Zm-3.25 8h13l-4.2-5.6a.9.9 0 0 0-1.42-.03l-2.68 3.35-1.6-1.85a.9.9 0 0 0-1.38.03L5.5 17.75Z"
      />
    </svg>
  );
}

function SolidVideoIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M4.75 5.25A2.75 2.75 0 0 0 2 8v8a2.75 2.75 0 0 0 2.75 2.75h9.5A2.75 2.75 0 0 0 17 16V8a2.75 2.75 0 0 0-2.75-2.75h-9.5Zm16.92 2.22a1.1 1.1 0 0 0-1.15.08L18.5 8.98v6.04l2.02 1.43a1.1 1.1 0 0 0 1.73-.9V8.45a1.1 1.1 0 0 0-.58-.98Z" />
    </svg>
  );
}

function SolidSheetIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.25 3.25A2.75 2.75 0 0 0 2.5 6v12a2.75 2.75 0 0 0 2.75 2.75h13.5A2.75 2.75 0 0 0 21.5 18V6a2.75 2.75 0 0 0-2.75-2.75H5.25Zm.5 5.5h5v3.25h-5V8.75Zm7 0h5.5v3.25h-5.5V8.75Zm-7 5.25h5v3.75h-5V14Zm7 0h5.5v3.75h-5.5V14Z"
      />
    </svg>
  );
}

function SolidArchiveIcon({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.5 3.5A2.25 2.25 0 0 0 2.25 5.75v1.5c0 .83.45 1.55 1.12 1.94v8.81A2.75 2.75 0 0 0 6.12 20.75h11.76a2.75 2.75 0 0 0 2.75-2.75V9.19c.67-.39 1.12-1.11 1.12-1.94v-1.5A2.25 2.25 0 0 0 19.5 3.5h-15Zm5 8.75a1 1 0 0 1 1-1h3a1 1 0 1 1 0 2h-3a1 1 0 0 1-1-1Z"
      />
    </svg>
  );
}

/* -------------------------------------------------------
   Unified Surface, Badge & Button Tokens (Zinc + Indigo)
------------------------------------------------------- */

const BRAND = {
  name: 'ProjectHub',
  tagline: 'Student project workspace',
};

function BrandMark({ size = 36, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={`${BRAND.name} logo`}
      className={cn('shrink-0', className)}
    >
      <rect width="48" height="48" rx="14" fill="#4f46e5" />
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#c7d2fe" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a5b4fc" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const card =
  'workspace-card min-w-0 border border-zinc-200/90 bg-white shadow-xs dark:border-zinc-800/90 dark:bg-[#0e0e11]';

const cardHover =
  'transition-[border-color,box-shadow,transform] duration-200 ease-out hover:border-indigo-200/90 hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:hover:border-zinc-700';

const muted = 'text-zinc-600 dark:text-zinc-400';
const iconBox = 'workspace-icon inline-flex shrink-0 items-center justify-center shadow-2xs';

const TONES = {
  indigo: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/25',
  sky: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/25',
  emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25',
  amber: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
  orange: 'bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200/80 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-400/25',
  rose: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
  teal: 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/80 dark:bg-teal-500/15 dark:text-teal-300 dark:ring-teal-400/25',
  pink: 'bg-pink-50 text-pink-700 ring-1 ring-inset ring-pink-200/80 dark:bg-pink-500/15 dark:text-pink-300 dark:ring-pink-400/25',
  neutral: 'bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-200/80 dark:bg-zinc-800/80 dark:text-zinc-300 dark:ring-zinc-700/80',
};

const ICON_COLOR = {
  indigo: 'text-indigo-600 dark:text-indigo-400',
  sky: 'text-sky-600 dark:text-sky-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  orange: 'text-orange-600 dark:text-orange-400',
  rose: 'text-rose-600 dark:text-rose-400',
  teal: 'text-teal-600 dark:text-teal-400',
  neutral: 'text-zinc-500 dark:text-zinc-400',
};

const metricSurface = {
  indigo: 'border-indigo-200/80 bg-indigo-50/75 dark:border-indigo-500/20 dark:bg-indigo-500/[0.08]',
  sky: 'border-sky-200/80 bg-sky-50/70 dark:border-sky-500/20 dark:bg-sky-500/[0.07]',
  emerald: 'border-emerald-200/80 bg-emerald-50/70 dark:border-emerald-500/20 dark:bg-emerald-500/[0.07]',
  rose: 'border-rose-200/80 bg-rose-50/70 dark:border-rose-500/20 dark:bg-rose-500/[0.07]',
  neutral: 'border-zinc-200/90 bg-white dark:border-zinc-800/90 dark:bg-[#0e0e11]',
};

/* Crisp Pill Buttons (Matching AppLayout & StudentGroupsPage) */
const primaryButton =
  'inline-flex min-h-10 touch-manipulation items-center justify-center gap-2 rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all duration-150 motion-safe:active:scale-95 hover:bg-indigo-700 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600';

const emeraldButton =
  'inline-flex min-h-10 touch-manipulation items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition-all duration-150 motion-safe:active:scale-95 hover:bg-emerald-700 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:cursor-not-allowed disabled:opacity-50';

const secondaryButton =
  'inline-flex min-h-10 touch-manipulation items-center justify-center gap-2 rounded-full border border-zinc-200/90 bg-white px-4 text-sm font-semibold text-zinc-700 shadow-2xs transition-all duration-150 motion-safe:active:scale-95 hover:border-zinc-300 hover:bg-zinc-100/85 hover:text-zinc-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white';

/* -------------------------------------------------------
   Status, Health, Priority & Category Maps
------------------------------------------------------- */

const STATUS_STYLE = {
  personal: TONES.teal,
  draft: TONES.neutral,
  awaiting_members: TONES.amber,
  submitted: TONES.sky,
  under_review: TONES.indigo,
  changes_requested: TONES.orange,
  approved: TONES.emerald,
  rejected: TONES.rose,
};

const STATUS_DOT = {
  personal: 'bg-teal-500',
  draft: 'bg-zinc-400',
  awaiting_members: 'bg-amber-500',
  submitted: 'bg-sky-500',
  under_review: 'bg-indigo-500',
  changes_requested: 'bg-orange-500',
  approved: 'bg-emerald-500',
  rejected: 'bg-rose-500',
};

const HEALTH_STYLE = {
  on_track: {
    pill: TONES.emerald,
    label: 'On Track',
    icon: SolidCheckCircleIcon,
  },
  at_risk: {
    pill: TONES.amber,
    label: 'At Risk',
    icon: SolidAlertCircleIcon,
  },
  delayed: {
    pill: TONES.orange,
    label: 'Delayed',
    icon: SolidClockIcon,
  },
  blocked: {
    pill: TONES.rose,
    label: 'Blocked',
    icon: SolidCircleXIcon,
  },
  completed: {
    pill: TONES.emerald,
    label: 'Completed',
    icon: SolidCheckCircleIcon,
  },
};

const PRIORITY_STYLE = {
  low: {
    pill: TONES.neutral,
    icon: SolidCircleDotIcon,
  },
  medium: {
    pill: TONES.sky,
    icon: SolidClockIcon,
  },
  high: {
    pill: TONES.orange,
    icon: SolidAlertTriangleIcon,
  },
  urgent: {
    pill: TONES.rose,
    icon: SolidAlertCircleIcon,
  },
};

const TASK_STATUS_STYLE = {
  todo: {
    iconColor: 'text-zinc-400 dark:text-zinc-500',
    icon: SolidCircleIcon,
    label: 'To Do',
  },
  in_progress: {
    iconColor: 'text-sky-600 dark:text-sky-400',
    icon: SolidClockIcon,
    label: 'In Progress',
  },
  blocked: {
    iconColor: 'text-rose-600 dark:text-rose-400',
    icon: SolidCircleXIcon,
    label: 'Blocked',
  },
  completed: {
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    icon: SolidCheckCircleIcon,
    label: 'Completed',
  },
};

const REVIEW_DECISION_STYLE = {
  approved: TONES.emerald,
  rejected: TONES.rose,
  changes_requested: TONES.orange,
};

const REVIEW_DECISION_ICON = {
  approved: SolidCheckCircleIcon,
  rejected: SolidCircleXIcon,
  changes_requested: SolidAlertTriangleIcon,
};

const STAGE_LABELS = {
  idea: 'Idea',
  planning: 'Planning',
  design: 'Design',
  development: 'Development',
  testing: 'Testing',
  completed: 'Completed',
  maintenance: 'Maintenance',
};

const STAGE_ICONS = {
  idea: SolidSparklesIcon,
  planning: SolidTargetIcon,
  design: SolidPencilIcon,
  development: SolidCodeIcon,
  testing: SolidAlertTriangleIcon,
  completed: SolidRocketIcon,
  maintenance: SolidRefreshIcon,
};

const FILE_ICON_CONFIG = [
  { test: (m) => m?.startsWith('image/'), Icon: SolidImageIcon, tone: TONES.pink },
  { test: (m) => m?.startsWith('video/'), Icon: SolidVideoIcon, tone: TONES.amber },
  { test: (m) => m === 'application/pdf' || m?.includes('pdf'), Icon: SolidFileIcon, tone: TONES.rose },
  { test: (m) => m?.includes('sheet') || m?.includes('csv') || m?.includes('excel'), Icon: SolidSheetIcon, tone: TONES.emerald },
  { test: (m) => m?.includes('zip') || m?.includes('compressed') || m?.includes('rar'), Icon: SolidArchiveIcon, tone: TONES.indigo },
  { test: (m) => m?.includes('msword') || m?.includes('document'), Icon: SolidFileIcon, tone: TONES.sky },
  { test: () => true, Icon: SolidFileIcon, tone: TONES.neutral },
];

const getFileIcon = (mime) => {
  const cfg = FILE_ICON_CONFIG.find((c) => c.test(mime));
  return cfg || FILE_ICON_CONFIG[FILE_ICON_CONFIG.length - 1];
};

const ACTIVITY_ICON_MAP = {
  task: { Icon: SolidTasksIcon, tone: TONES.sky },
  project: { Icon: SolidProjectsIcon, tone: TONES.indigo },
  member: { Icon: SolidGroupsIcon, tone: TONES.emerald },
  file: { Icon: SolidFileIcon, tone: TONES.amber },
  link: { Icon: SolidArrowUpRightIcon, tone: TONES.pink },
  review: { Icon: SolidReviewsIcon, tone: TONES.emerald },
  milestone: { Icon: SolidFlagIcon, tone: TONES.indigo },
  default: { Icon: SolidActivityIcon, tone: TONES.neutral },
};

const getActivityIcon = (action = '') => {
  const a = action.toLowerCase();
  if (a.includes('task')) return ACTIVITY_ICON_MAP.task;
  if (a.includes('member')) return ACTIVITY_ICON_MAP.member;
  if (a.includes('file') || a.includes('upload')) return ACTIVITY_ICON_MAP.file;
  if (a.includes('link')) return ACTIVITY_ICON_MAP.link;
  if (a.includes('review') || a.includes('approval') || a.includes('submit')) return ACTIVITY_ICON_MAP.review;
  if (a.includes('milestone')) return ACTIVITY_ICON_MAP.milestone;
  if (a.includes('project') || a.includes('status')) return ACTIVITY_ICON_MAP.project;
  return ACTIVITY_ICON_MAP.default;
};

/* -------------------------------------------------------
   Tabs
------------------------------------------------------- */

const TABS = [
  { id: 'overview', label: 'Overview', icon: SolidOverviewIcon },
  { id: 'team', label: 'Team', icon: SolidGroupsIcon },
  { id: 'tasks', label: 'Tasks', icon: SolidTasksIcon },
  { id: 'milestones', label: 'Milestones', icon: SolidFlagIcon },
  { id: 'reviews', label: 'Reviews', icon: SolidReviewsIcon },
  { id: 'activity', label: 'Activity', icon: SolidActivityIcon },
  { id: 'files', label: 'Files', icon: SolidFileIcon },
];

/* -------------------------------------------------------
   UI Helper Components
------------------------------------------------------- */

function Avatar({ name, src, size = 36, ring = false }) {
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-indigo-100 to-zinc-200 text-indigo-800 ring-1 ring-inset ring-zinc-200/80 dark:from-indigo-500/25 dark:to-zinc-800 dark:text-indigo-200 dark:ring-zinc-700',
        ring && 'ring-2 ring-white dark:ring-[#0e0e11]',
      )}
      style={{ width: size, height: size }}
      title={name}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className={cn('font-bold', size <= 24 ? 'text-[10px]' : 'text-xs')}>
          {initial}
        </span>
      )}
    </div>
  );
}

function Badge({ children, className, dot, icon: Icon }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        className,
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dot)} />}
      {Icon && <Icon size={13} className="shrink-0" />}
      {children}
    </span>
  );
}

function StatusPill({ status, visibility, size = 'sm' }) {
  const label =
    status === 'personal'
      ? visibility === 'team'
        ? 'Team project'
        : 'Personal'
      : (status || 'draft')
          .replace(/_/g, ' ')
          .replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-semibold',
        size === 'xs' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs',
        STATUS_STYLE[status] || STATUS_STYLE.draft,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', STATUS_DOT[status] || STATUS_DOT.draft)} />
      {label}
    </span>
  );
}

function SectionCard({ title, subtitle, action, children, className, bodyClassName, icon: Icon, tone = 'indigo' }) {
  return (
    <section className={cn(card, 'overflow-hidden', className)}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-800/80 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className={cn(iconBox, 'h-9 w-9', TONES[tone])}>
              <Icon size={16} />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-sm font-bold tracking-tight text-zinc-950 dark:text-white sm:text-base">{title}</h2>
            {subtitle && (
              <p className={cn('mt-0.5 text-xs', muted)}>{subtitle}</p>
            )}
          </div>
        </div>
        {action}
      </header>
      <div className={cn('p-4 sm:p-5', bodyClassName)}>{children}</div>
    </section>
  );
}

function CopyCode({ code }) {
  const [ok, setOk] = useState(false);
  if (!code) return null;
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setOk(true);
          toast.success('Project ID copied');
          setTimeout(() => setOk(false), 1500);
        } catch {
          toast.error('Copy failed');
        }
      }}
      className="inline-flex touch-manipulation items-center gap-1.5 rounded-full border border-zinc-200/90 bg-zinc-50 px-3 py-1 font-mono text-xs font-semibold text-zinc-700 shadow-2xs transition-colors hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-indigo-400/30 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-200"
      title="Copy Project ID"
    >
      <SolidHashIcon size={12} className="text-indigo-500 dark:text-indigo-400" />
      {code}
      {ok ? (
        <SolidCheckIcon size={12} className="text-emerald-600 dark:text-emerald-400" />
      ) : (
        <SolidCopyIcon size={12} className="text-zinc-400" />
      )}
    </button>
  );
}

function EmptyState({ icon: Icon, title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200/90 bg-zinc-50/50 px-6 py-10 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
      <span className={cn(iconBox, 'h-12 w-12', TONES.indigo)}>
        <Icon size={20} />
      </span>
      <p className="mt-3.5 text-sm font-bold text-zinc-950 dark:text-white">{title}</p>
      {desc && <p className={cn('mt-1 max-w-xs text-xs leading-5', muted)}>{desc}</p>}
      {action}
    </div>
  );
}

function DetailRow({ icon: Icon, label, value, capitalize, tone = 'neutral' }) {
  const isMissing = value === null || value === undefined || value === '';
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {Icon && <Icon size={14} className={cn('shrink-0', ICON_COLOR[tone])} />}
        {label}
      </dt>
      <dd
        className={cn(
          'text-right text-xs font-semibold',
          isMissing ? 'text-zinc-400 dark:text-zinc-500' : 'text-zinc-900 dark:text-zinc-100',
          capitalize && 'capitalize',
        )}
      >
        {isMissing ? '—' : value}
      </dd>
    </div>
  );
}

function formatBytes(bytes) {
  if (!bytes) return '';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(n < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
}

/* -------------------------------------------------------
   Circular Progress Gauge
------------------------------------------------------- */

function CircularProgress({ value, label, sublabel }) {
  const size = 68;
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const percent = Math.round(Math.max(0, Math.min(100, Number(value) || 0)));

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center">
      <div
        className="relative h-16 w-16 shrink-0"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <svg viewBox="0 0 68 68" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle
            cx={34}
            cy={34}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            className="stroke-zinc-200 dark:stroke-zinc-800"
          />
          <circle
            cx={34}
            cy={34}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - percent / 100)}
            strokeLinecap="round"
            className="stroke-indigo-600 transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none dark:stroke-indigo-400"
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center text-sm font-bold tabular-nums text-zinc-950 dark:text-white">
          {percent}%
        </span>
      </div>
      <span className="text-xs font-bold leading-4 text-zinc-800 dark:text-zinc-100 sm:text-sm">{label}</span>
      {sublabel && <span className={cn('text-xs font-medium tabular-nums', muted)}>{sublabel}</span>}
    </div>
  );
}

/* -------------------------------------------------------
   Stat Tile (Matching StudentGroupsPage StatCard)
------------------------------------------------------- */

function StatTile({ icon: Icon, value, label, hint, tone = 'neutral' }) {
  return (
    <div className={cn(card, metricSurface[tone], cardHover, 'p-4')}>
      <div className="flex items-start justify-between gap-2">
        <span className={cn(iconBox, 'h-9 w-9', TONES[tone])}>
          <Icon size={16} />
        </span>
        <span className="text-2xl font-bold tracking-tight tabular-nums text-zinc-950 dark:text-white">
          {value}
        </span>
      </div>
      <p className="mt-2.5 text-xs font-bold text-zinc-800 dark:text-zinc-100">{label}</p>
      {hint && <p className={cn('mt-0.5 text-[11px]', muted)}>{hint}</p>}
    </div>
  );
}

/* -------------------------------------------------------
   Milestone Timeline Item
------------------------------------------------------- */

function MilestoneItem({ m, isLast }) {
  const completed = m.status === 'completed';
  const missed = m.status === 'missed';
  const Icon = completed ? SolidCheckCircleIcon : missed ? SolidCircleXIcon : SolidClockIcon;
  const tone = completed ? 'emerald' : missed ? 'rose' : 'neutral';

  return (
    <li className={cn('relative pl-9', !isLast && 'pb-5')}>
      {!isLast && (
        <span className="absolute left-[13px] top-7 h-[calc(100%-1.25rem)] w-px bg-zinc-200 dark:bg-zinc-800" />
      )}
      <span className={cn(iconBox, 'absolute left-0 top-0 h-7 w-7', TONES[tone])}>
        <Icon size={14} />
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <p className={cn('text-sm font-bold text-zinc-950 dark:text-white', missed && 'text-zinc-500 line-through')}>
          {m.title}
        </p>
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize',
            TONES[tone],
          )}
        >
          {m.status}
        </span>
      </div>
      {m.description && (
        <p className={cn('mt-1 text-xs leading-5', muted)}>{m.description}</p>
      )}
      <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
        <SolidCalendarIcon size={12} className="text-zinc-400" />
        {m.planned_date ? formatDate(m.planned_date) : 'No planned date'}
        {m.completed_at && (
          <>
            <SolidChevronRightIcon size={11} className="text-zinc-400" />
            <SolidCheckCircleIcon size={12} className="text-emerald-600 dark:text-emerald-400" />
            <span>{formatDate(m.completed_at)}</span>
          </>
        )}
      </p>
    </li>
  );
}

/* -------------------------------------------------------
   Review Timeline Item
------------------------------------------------------- */

function ReviewItem({ r, isLast }) {
  const decision = r.decision;
  const DecisionIcon = REVIEW_DECISION_ICON[decision] || SolidAlertCircleIcon;
  const pillTone = REVIEW_DECISION_STYLE[decision] || TONES.neutral;
  const nodeTone =
    decision === 'approved' ? TONES.emerald : decision === 'rejected' ? TONES.rose : TONES.orange;

  return (
    <li className={cn('relative pl-9', !isLast && 'pb-5')}>
      {!isLast && (
        <span className="absolute left-[13px] top-7 h-[calc(100%-1.25rem)] w-px bg-zinc-200 dark:bg-zinc-800" />
      )}
      <span className={cn(iconBox, 'absolute left-0 top-0 h-7 w-7', nodeTone)}>
        <DecisionIcon size={14} />
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <Avatar name={r.reviewer?.full_name} src={r.reviewer?.avatar_url} size={22} />
        <p className="text-sm font-bold text-zinc-950 dark:text-white">
          {r.reviewer?.full_name || 'Reviewer'}
        </p>
        <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize', pillTone)}>
          {decision.replace(/_/g, ' ')}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          <SolidHistoryIcon size={11} />
          Rev {r.revision || 1}
        </span>
        <span className="text-[11px] text-zinc-400">{formatDate(r.created_at)}</span>
      </div>
      {r.overall_comment && (
        <p className="mt-2 rounded-2xl border border-zinc-200/80 bg-zinc-50/80 px-3.5 py-2.5 text-xs leading-5 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300">
          "{r.overall_comment}"
        </p>
      )}
      {r.rubric?.name && (
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          <SolidReviewsIcon size={12} className="text-indigo-500 dark:text-indigo-400" />
          Rubric: {r.rubric.name}
        </p>
      )}
    </li>
  );
}

/* -------------------------------------------------------
   Activity Timeline Item
------------------------------------------------------- */

function ActivityItem({ a, isLast }) {
  const cfg = getActivityIcon(a.action);
  const Icon = cfg.Icon;
  return (
    <li className={cn('relative pl-10', !isLast && 'pb-4')}>
      {!isLast && (
        <span className="absolute left-[14px] top-8 h-[calc(100%-1.5rem)] w-px bg-zinc-200 dark:bg-zinc-800" />
      )}
      <span className={cn(iconBox, 'absolute left-0 top-0 h-7 w-7', cfg.tone)}>
        <Icon size={13} />
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <Avatar name={a.actor?.full_name} src={a.actor?.avatar_url} size={22} />
        <span className="text-sm font-bold text-zinc-950 dark:text-white">
          {a.actor?.full_name || 'System'}
        </span>
        <code className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
          {a.action?.replace(/[\._]/g, ' ')}
        </code>
        <span className="text-[11px] text-zinc-400">{formatDate(a.created_at)}</span>
      </div>
      {a.metadata && Object.keys(a.metadata).length > 0 && (
        <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
          {Object.entries(a.metadata)
            .slice(0, 3)
            .map(([k, v]) => `${k}: ${typeof v === 'string' || typeof v === 'number' ? v : '…'}`)
            .join(' · ')}
        </p>
      )}
    </li>
  );
}

/* -------------------------------------------------------
   Breadcrumb Header (Matching StudentGroupBreadcrumb)
------------------------------------------------------- */

function PageBreadcrumb({ title = 'Project details' }) {
  return (
    <header className={cn(card, 'flex items-center gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3')}>
      <BrandMark size={34} className="sm:h-9 sm:w-9" />
      <div className="hidden min-w-0 md:block">
        <p className="text-sm font-bold leading-4 tracking-tight text-zinc-950 dark:text-white">{BRAND.name}</p>
        <p className={cn('mt-0.5 text-xs leading-4', muted)}>{BRAND.tagline}</p>
      </div>

      <span aria-hidden="true" className="mx-1 hidden h-7 w-px bg-zinc-200 dark:bg-zinc-800 md:block" />

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300 sm:text-sm">
          <li className="hidden items-center gap-1.5 px-1.5 sm:inline-flex">
            <SolidHomeIcon aria-hidden="true" size={14} className="text-zinc-400" />
            <span>Workspace</span>
          </li>
          <li className="inline-flex items-center gap-1">
            <SolidChevronRightIcon aria-hidden="true" size={14} className="hidden shrink-0 text-zinc-400 sm:block" />
            <Link
              to="/app/projects"
              className="inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:bg-zinc-800/80 dark:hover:text-white"
            >
              <SolidProjectsIcon aria-hidden="true" size={14} />
              <span>Projects</span>
            </Link>
          </li>
          <li className="inline-flex min-w-0 items-center gap-1">
            <SolidChevronRightIcon aria-hidden="true" size={14} className="shrink-0 text-zinc-400" />
            <span
              aria-current="page"
              className="inline-flex min-h-8 min-w-0 max-w-full items-center gap-1.5 rounded-full bg-indigo-50 px-3 font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/25"
            >
              <SolidProjectsIcon aria-hidden="true" size={14} className="shrink-0" />
              <span className="min-w-0 break-words">{title}</span>
            </span>
          </li>
        </ol>
      </nav>
    </header>
  );
}

/* -------------------------------------------------------
   Skeleton Loader (Matching Exact Layout)
------------------------------------------------------- */

function WorkspaceSkeleton() {
  return (
    <div className="workspace-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8" role="status" aria-label="Loading project">
      <style>{layoutStyles}</style>
      <PageBreadcrumb />
      <div className={cn(card, 'h-56 animate-pulse bg-zinc-100/80 dark:bg-zinc-900/70')} />
      <div className="grid gap-3 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div className={cn(card, 'h-48 animate-pulse bg-zinc-100/80 dark:bg-zinc-900/70')} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className={cn(card, 'h-24 animate-pulse bg-zinc-100/80 dark:bg-zinc-900/70')} />
          ))}
        </div>
      </div>
      <div className={cn(card, 'h-14 animate-pulse bg-zinc-100/80 dark:bg-zinc-900/70')} />
      <div className={cn(card, 'h-64 animate-pulse bg-zinc-100/80 dark:bg-zinc-900/70')} />
    </div>
  );
}

/* -------------------------------------------------------
   Main Component
------------------------------------------------------- */

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState('overview');

  // Parallel data fetch
  const projectQuery = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => api.getProject(projectId),
    enabled: !!projectId,
  });
  const progressQuery = useQuery({
    queryKey: ['progress', projectId],
    queryFn: () => api.getProgress(projectId),
    enabled: !!projectId,
  });
  const tasksQuery = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => api.listTasks(projectId),
    enabled: !!projectId,
  });
  const milestonesQuery = useQuery({
    queryKey: ['milestones', projectId],
    queryFn: () => api.listMilestones(projectId),
    enabled: !!projectId,
  });
  const reviewsQuery = useQuery({
    queryKey: ['reviews', projectId],
    queryFn: () => api.getProjectReviews(projectId),
    enabled: !!projectId,
  });
  const activityQuery = useQuery({
    queryKey: ['activity', projectId],
    queryFn: () => api.listActivity(projectId),
    enabled: !!projectId,
  });
  const filesQuery = useQuery({
    queryKey: ['files', projectId],
    queryFn: () => api.listFiles(projectId),
    enabled: !!projectId,
  });

  const isLoading = projectQuery.isLoading;
  const error = projectQuery.error;
  const p = projectQuery.data?.project;
  const progress = progressQuery.data;
  const tasks = tasksQuery.data?.tasks || [];
  const milestones = milestonesQuery.data || [];
  const reviews = reviewsQuery.data?.reviews || [];
  const activity = activityQuery.data?.activity || [];
  const files = filesQuery?.data || [];

  // Submit / Resubmit mutations
  const submitMutation = useMutation({
    mutationFn: () => api.submitProject(projectId),
    onSuccess: () => {
      toast.success('Project submitted for review');
      qc.invalidateQueries({ queryKey: ['project', projectId] });
    },
    onError: (err) => {
      if (err.fieldErrors) {
        const msgs = Object.entries(err.fieldErrors)
          .map(([k, v]) => `${k}: ${v}`)
          .join(' · ');
        toast.error(msgs || err.message);
      } else {
        toast.error(err.message || 'Submit failed');
      }
    },
  });

  const resubmitMutation = useMutation({
    mutationFn: () => api.resubmitProject(projectId),
    onSuccess: () => {
      toast.success('Project resubmitted');
      qc.invalidateQueries({ queryKey: ['project', projectId] });
    },
    onError: (err) => toast.error(err.message || 'Resubmit failed'),
  });

  // Derived values
  const activeMembers = useMemo(
    () => (p?.members || []).filter((m) => m.membership_status === 'active'),
    [p],
  );
  const leader = activeMembers.find((m) => m.team_role === 'leader');
  const isLeader = leader?.student_id === user?.id || p?.created_by === user?.id;

  const openTasks = tasks.filter((t) => t.status !== 'completed');
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const blockedTasks = tasks.filter((t) => t.status === 'blocked');
  const overdueTasks = openTasks.filter((t) => {
    if (!t.due_date) return false;
    return new Date(t.due_date) < new Date();
  });

  const daysLeft = useMemo(() => {
    if (!p?.target_end_date) return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const end = new Date(p.target_end_date);
    end.setHours(0, 0, 0, 0);
    return Math.round((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  }, [p]);

  const health = progress?.health || 'on_track';
  const hStyle = HEALTH_STYLE[health] || HEALTH_STYLE.on_track;
  const HealthIcon = hStyle.icon;
  const StageIcon = STAGE_ICONS[p?.stage] || SolidSparklesIcon;

  const tabCounts = {
    team: activeMembers.length,
    tasks: tasks.length,
    milestones: milestones.length,
    reviews: reviews.length,
    activity: activity.length,
    files: files.length,
  };

  if (isLoading) return <WorkspaceSkeleton />;

  if (error || !p) {
    return (
      <div className="workspace-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
        <style>{layoutStyles}</style>
        <PageBreadcrumb />
        <div>
          <button
            type="button"
            onClick={() => navigate('/app/projects')}
            className={secondaryButton}
          >
            <SolidArrowLeftIcon size={15} />
            <span>Back to projects</span>
          </button>
        </div>
        <div className={cn(card, 'border-dashed px-6 py-14 text-center')}>
          <span className={cn(iconBox, 'mx-auto h-14 w-14', TONES.rose)}>
            <SolidAlertCircleIcon size={24} />
          </span>
          <h2 className="mt-4 text-base font-bold text-zinc-950 dark:text-white">
            {error?.message || 'Project not found'}
          </h2>
          <p className={cn('mx-auto mt-1.5 max-w-md text-sm leading-6', muted)}>
            The project may have been deleted or you don't have access.
          </p>
          <Link to="/app/projects" className={cn(primaryButton, 'mt-6')}>
            <SolidArrowLeftIcon size={15} />
            <span>All projects</span>
          </Link>
        </div>
      </div>
    );
  }

  const canSubmit = ['draft', 'awaiting_members', 'changes_requested'].includes(p.status);
  const canResubmit = p.status === 'changes_requested';
  const canManageTeam = p.status === 'personal' && p.visibility === 'team' && p.created_by === user?.id;
  const canSetup = canManageTeam || ['draft', 'awaiting_members', 'changes_requested'].includes(p.status);

  return (
    <div className="workspace-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>
      <PageBreadcrumb title={p.title || 'Project details'} />

      {/* Hero Cover Card */}
      <section className={cn(card, 'overflow-hidden')}>
        <div className="relative h-24 bg-gradient-to-r from-indigo-100/90 via-indigo-50/75 to-zinc-50 dark:from-indigo-950/90 dark:via-indigo-950/35 dark:to-[#0e0e11]">
          <div
            className="absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                'radial-gradient(circle at 25% 30%, rgba(255,255,255,0.45) 0, transparent 42%), radial-gradient(circle at 80% 60%, rgba(99,102,241,0.18) 0, transparent 45%)',
            }}
          />
          <div className="absolute inset-x-3.5 top-3.5 flex flex-wrap items-center justify-end gap-2 sm:inset-x-5 sm:top-4">
            <StatusPill status={p.status} visibility={p.visibility} />
            <Badge className={hStyle.pill} icon={HealthIcon}>
              {hStyle.label}
            </Badge>
          </div>
        </div>

        <div className="px-4 pb-5 sm:px-6 sm:pb-6">
          <div className="-mt-8 flex flex-wrap items-end justify-between gap-4">
            <div className="flex min-w-0 items-end gap-3 sm:gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-indigo-600 text-white shadow-md shadow-indigo-600/20 dark:border-[#0e0e11] dark:bg-indigo-500">
                <SolidProjectsIcon size={28} />
              </span>
              <div className="min-w-0 pb-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <CopyCode code={p.project_code} />
                  <Badge className={TONES.indigo} icon={StageIcon}>
                    {STAGE_LABELS[p.stage] || p.stage}
                  </Badge>
                  {p.category?.name && (
                    <Badge className={TONES.neutral} icon={SolidTagIcon}>
                      {p.category.name}
                    </Badge>
                  )}
                  {p.visibility && (
                    <Badge className={TONES.neutral} icon={SolidEyeIcon}>
                      <span className="capitalize">{p.visibility}</span>
                    </Badge>
                  )}
                </div>
                <h1 className="mt-2.5 break-words text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                  {p.title}
                </h1>
              </div>
            </div>

            {/* Action Pills */}
            <div className="flex flex-wrap items-center gap-2 pb-0.5">
              <Link to={`/app/projects/${p.id}`} className={secondaryButton}>
                <SolidPencilIcon size={14} />
                <span>Open workspace</span>
              </Link>

              {canSetup && (
                <Link to={`/app/projects/${p.id}/setup`} className={secondaryButton}>
                  <SolidSparklesIcon size={14} />
                  <span>{canManageTeam ? 'Manage team' : 'Continue setup'}</span>
                </Link>
              )}

              {canResubmit && (
                <button
                  type="button"
                  onClick={() => resubmitMutation.mutate()}
                  disabled={resubmitMutation.isPending}
                  className={primaryButton}
                >
                  <SolidRefreshIcon size={14} className={resubmitMutation.isPending ? 'animate-spin' : ''} />
                  <span>{resubmitMutation.isPending ? 'Resubmitting...' : 'Resubmit'}</span>
                </button>
              )}

              {canSubmit && !canResubmit && isLeader && (
                <button
                  type="button"
                  onClick={() => submitMutation.mutate()}
                  disabled={submitMutation.isPending}
                  className={emeraldButton}
                >
                  <SolidSendIcon size={14} />
                  <span>{submitMutation.isPending ? 'Submitting...' : 'Submit for review'}</span>
                </button>
              )}
            </div>
          </div>

          {p.short_description && (
            <p className={cn('mt-4 max-w-3xl text-sm leading-7', muted)}>
              {p.short_description}
            </p>
          )}

          {/* Quick Meta Strip */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-zinc-100 pt-4 text-xs font-medium text-zinc-600 dark:border-zinc-800/80 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <SolidGroupsIcon size={14} className="text-indigo-500 dark:text-indigo-400" />
              {activeMembers.length} member{activeMembers.length === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <SolidTasksIcon size={14} className="text-sky-500 dark:text-sky-400" />
              {completedTasks.length}/{tasks.length} tasks done
            </span>
            {p.technologies?.length > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <SolidCodeIcon size={14} className="text-emerald-500 dark:text-emerald-400" />
                {p.technologies.length} tech
              </span>
            )}
            {p.start_date && (
              <span className="inline-flex items-center gap-1.5">
                <SolidCalendarIcon size={14} className="text-amber-500 dark:text-amber-400" />
                Started {formatDate(p.start_date)}
              </span>
            )}
            {daysLeft !== null && (
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                  daysLeft < 0 ? TONES.rose : daysLeft <= 14 ? TONES.amber : TONES.neutral,
                )}
              >
                <SolidClockIcon size={13} />
                {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Progress & Metric Tiles Row */}
      <div className="grid min-w-0 gap-3 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <section className={cn(card, cardHover, 'p-4 sm:p-5')} aria-labelledby="project-progress-heading">
          <div className="mb-4 flex items-center gap-3">
            <span className={cn(iconBox, 'h-9 w-9', TONES.indigo)}>
              <SolidTrendingUpIcon size={17} />
            </span>
            <div>
              <h2 id="project-progress-heading" className="text-sm font-bold text-zinc-950 dark:text-white sm:text-base">
                Project progress
              </h2>
              <p className={cn('text-xs', muted)}>Completion across tasks and milestones</p>
            </div>
          </div>

          <div className="flex flex-wrap justify-around gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/60 sm:gap-5 sm:p-4">
            <CircularProgress
              value={progress?.task_progress ?? (tasks.length ? (completedTasks.length / tasks.length) * 100 : 0)}
              label="Tasks complete"
              sublabel={`${progress?.completed_tasks ?? completedTasks.length}/${progress?.total_tasks ?? tasks.length}`}
            />
            {progress?.milestone_progress != null && (
              <CircularProgress
                value={progress.milestone_progress}
                label="Milestones"
                sublabel={`${progress.completed_milestones ?? 0}/${progress.total_milestones ?? 0}`}
              />
            )}
          </div>
        </section>

        <div className="workspace-metric-grid grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatTile
            icon={SolidTasksIcon}
            value={openTasks.length}
            label="Open tasks"
            hint={`${completedTasks.length} done`}
            tone="sky"
          />
          <StatTile
            icon={SolidCircleXIcon}
            value={blockedTasks.length}
            label="Blocked"
            hint={blockedTasks.length ? 'Needs attention' : 'All clear'}
            tone={blockedTasks.length > 0 ? 'rose' : 'neutral'}
          />
          <StatTile
            icon={SolidClockIcon}
            value={overdueTasks.length}
            label="Overdue"
            hint={overdueTasks.length ? 'Past due' : 'On schedule'}
            tone={overdueTasks.length > 0 ? 'rose' : 'neutral'}
          />
          <StatTile
            icon={SolidFlagIcon}
            value={`${progress?.completed_milestones ?? 0}/${progress?.total_milestones ?? 0}`}
            label="Milestones"
            hint={milestones.length ? `${milestones.length} total` : 'None set'}
            tone="emerald"
          />
          <StatTile
            icon={SolidFileIcon}
            value={files.length}
            label="Files"
            hint="Uploaded"
            tone="indigo"
          />
          <StatTile
            icon={SolidGroupsIcon}
            value={activeMembers.length}
            label="Team"
            hint={leader ? `Led by ${leader.student?.full_name?.split(' ')[0] || '—'}` : 'No leader'}
            tone="sky"
          />
        </div>
      </div>

      {/* Sticky Navigation Tabs */}
      <div className="sticky top-14 z-10 flex gap-1.5 overflow-x-auto overscroll-x-contain rounded-[24px] border border-zinc-200/90 bg-white/95 p-1.5 shadow-xs backdrop-blur-md dark:border-zinc-800/90 dark:bg-[#0e0e11]/95 lg:top-0">
        {TABS.map(({ id, label, icon: Icon }) => {
          const count = tabCounts[id];
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-pressed={active}
              className={cn(
                'inline-flex min-h-10 shrink-0 touch-manipulation items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all duration-150 motion-safe:active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 sm:px-4 sm:text-sm',
                active
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 dark:bg-indigo-500'
                  : 'text-zinc-600 hover:bg-zinc-100/85 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-white',
              )}
            >
              <Icon size={15} />
              <span>{label}</span>
              {count !== undefined && count !== null && (
                <span
                  className={cn(
                    'ml-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums',
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content: Overview */}
      {tab === 'overview' && (
        <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
          <div className="space-y-4 sm:space-y-5 lg:col-span-2">
            {p.problem_statement && (
              <SectionCard
                title="Problem statement"
                subtitle="What this project is solving"
                icon={SolidTargetIcon}
                tone="indigo"
              >
                <p className={cn('whitespace-pre-wrap text-sm leading-7', muted)}>
                  {p.problem_statement}
                </p>
              </SectionCard>
            )}

            {p.objectives?.length > 0 && (
              <SectionCard
                title="Objectives"
                subtitle={`${p.objectives.length} goals to achieve`}
                icon={SolidTrendingUpIcon}
                tone="emerald"
              >
                <ol className="space-y-2.5">
                  {p.objectives.map((o, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/75 px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-900/60"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold tabular-nums text-white dark:bg-indigo-500">
                        {i + 1}
                      </span>
                      <span className="text-sm leading-6 text-zinc-800 dark:text-zinc-200">{o}</span>
                    </li>
                  ))}
                </ol>
              </SectionCard>
            )}

            {p.technologies?.length > 0 && (
              <SectionCard
                title="Tech stack"
                subtitle={`${p.technologies.length} technologies in use`}
                icon={SolidCodeIcon}
                tone="sky"
              >
                <div className="flex flex-wrap gap-2">
                  {p.technologies.map((t) => (
                    <span
                      key={t.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/90 bg-zinc-50/80 px-3 py-1.5 text-xs font-semibold text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200"
                    >
                      <SolidGitBranchIcon size={13} className="text-indigo-500 dark:text-indigo-400" />
                      {t.technology?.name || 'Unknown'}
                      <span
                        className={cn(
                          'ml-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase',
                          t.usage_status === 'in_use'
                            ? TONES.emerald
                            : t.usage_status === 'replaced'
                              ? TONES.neutral
                              : TONES.sky,
                        )}
                      >
                        {t.usage_status.replace(/_/g, ' ')}
                      </span>
                    </span>
                  ))}
                </div>
              </SectionCard>
            )}

            <SectionCard
              title="Recent tasks"
              subtitle="Latest updates from the workspace"
              icon={SolidTasksIcon}
              tone="sky"
              action={
                <button
                  type="button"
                  onClick={() => setTab('tasks')}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/15"
                >
                  <span>View all</span>
                  <SolidArrowUpRightIcon size={13} />
                </button>
              }
            >
              {tasksQuery.isLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-11 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800/70" />
                  ))}
                </div>
              ) : tasks.length === 0 ? (
                <EmptyState
                  icon={SolidInboxIcon}
                  title="No tasks yet"
                  desc="Open the workspace to plan your first tasks."
                />
              ) : (
                <ul className="space-y-2">
                  {tasks.slice(0, 4).map((t) => {
                    const sCfg = TASK_STATUS_STYLE[t.status] || TASK_STATUS_STYLE.todo;
                    const pCfg = PRIORITY_STYLE[t.priority] || PRIORITY_STYLE.medium;
                    const StatusIcon = sCfg.icon;
                    return (
                      <li
                        key={t.id}
                        className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 px-3.5 py-2.5 transition-colors hover:border-indigo-200 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/80"
                      >
                        <StatusIcon size={16} className={cn('shrink-0', sCfg.iconColor)} />
                        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {t.title}
                        </p>
                        <span
                          className={cn(
                            'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize',
                            pCfg.pill,
                          )}
                        >
                          {t.priority}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </SectionCard>
          </div>

          {/* Right Column */}
          <div className="space-y-4 sm:space-y-5">
            <SectionCard
              title="Project details"
              subtitle="Metadata & timeline"
              icon={SolidBriefcaseIcon}
              tone="indigo"
              bodyClassName="divide-y divide-zinc-100 py-2 dark:divide-zinc-800/80"
            >
              <DetailRow icon={SolidTypeIcon} label="Type" value={p.project_type} capitalize tone="sky" />
              <DetailRow icon={SolidScaleIcon} label="Ownership" value={p.ownership_mode} capitalize tone="indigo" />
              <DetailRow icon={StageIcon} label="Stage" value={STAGE_LABELS[p.stage] || p.stage} tone="amber" />
              <DetailRow icon={SolidEyeIcon} label="Visibility" value={p.visibility} capitalize tone="neutral" />
              {p.category && <DetailRow icon={SolidTagIcon} label="Category" value={p.category.name} tone="sky" />}
              <DetailRow
                icon={SolidCalendarIcon}
                label="Duration"
                value={
                  p.duration_min_months && p.duration_max_months
                    ? `${p.duration_min_months}–${p.duration_max_months} months`
                    : null
                }
                tone="orange"
              />
              {p.start_date && <DetailRow icon={SolidCalendarIcon} label="Started" value={formatDate(p.start_date)} tone="emerald" />}
              {p.target_end_date && (
                <DetailRow icon={SolidClockIcon} label="Target end" value={formatDate(p.target_end_date)} tone="rose" />
              )}
              {p.submitted_at && (
                <DetailRow icon={SolidSendIcon} label="Submitted" value={formatDate(p.submitted_at)} tone="sky" />
              )}
              <DetailRow icon={SolidHistoryIcon} label="Created" value={formatDate(p.created_at)} tone="neutral" />
              <DetailRow icon={SolidRefreshIcon} label="Updated" value={formatDate(p.updated_at)} tone="neutral" />
            </SectionCard>

            <SectionCard
              title="Team"
              subtitle={`${activeMembers.length} active member${activeMembers.length === 1 ? '' : 's'}`}
              icon={SolidGroupsIcon}
              tone="emerald"
              action={
                <button
                  type="button"
                  onClick={() => setTab('team')}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/15"
                >
                  <span>View all</span>
                  <SolidArrowUpRightIcon size={13} />
                </button>
              }
            >
              <ul className="space-y-3">
                {activeMembers.slice(0, 5).map((m) => (
                  <li key={m.id} className="flex items-center gap-3">
                    <Avatar name={m.student?.full_name} src={m.student?.avatar_url} size={34} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {m.student?.full_name || 'Member'}
                      </p>
                      {m.student?.registration_number && (
                        <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">{m.student.registration_number}</p>
                      )}
                    </div>
                    {m.team_role === 'leader' ? (
                      <Badge className={TONES.indigo} icon={SolidCrownIcon}>
                        Leader
                      </Badge>
                    ) : (
                      <Badge className={TONES.neutral}>
                        Member
                      </Badge>
                    )}
                  </li>
                ))}
              </ul>
            </SectionCard>
          </div>
        </div>
      )}

      {/* Tab Content: Team */}
      {tab === 'team' && (
        <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
          <SectionCard
            title="Active members"
            subtitle={`${activeMembers.length} people on the team`}
            icon={SolidGroupsIcon}
            tone="emerald"
            bodyClassName="space-y-3"
          >
            {activeMembers.length === 0 ? (
              <EmptyState icon={SolidGroupsIcon} title="No active members" desc="Invite teammates from the workspace." />
            ) : (
              <ul className="space-y-3">
                {activeMembers.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-start gap-3.5 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40"
                  >
                    <Avatar name={m.student?.full_name} src={m.student?.avatar_url} size={44} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-zinc-950 dark:text-white">
                          {m.student?.full_name || 'Member'}
                        </p>
                        {m.team_role === 'leader' ? (
                          <Badge className={TONES.indigo} icon={SolidCrownIcon}>
                            Leader
                          </Badge>
                        ) : (
                          <Badge className={TONES.neutral}>
                            Member
                          </Badge>
                        )}
                      </div>
                      {m.student?.registration_number && (
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          Reg. no: {m.student.registration_number}
                          {m.student?.roll_number && ` · Roll: ${m.student.roll_number}`}
                        </p>
                      )}
                      {m.student?.bio && (
                        <p className={cn('mt-1 line-clamp-2 text-xs', muted)}>{m.student.bio}</p>
                      )}
                      {m.responsibility && (
                        <p className="mt-1.5 text-xs">
                          <span className="text-zinc-400">Responsibility: </span>
                          <span className="font-medium text-zinc-800 dark:text-zinc-200">{m.responsibility}</span>
                        </p>
                      )}
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        {m.student?.github_url && (
                          <a
                            href={m.student.github_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-zinc-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 transition-colors hover:border-indigo-300 hover:text-indigo-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-white"
                          >
                            <SolidExternalLinkIcon size={11} />
                            <span>GitHub</span>
                          </a>
                        )}
                        {m.student?.linkedin_url && (
                          <a
                            href={m.student.linkedin_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-zinc-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 transition-colors hover:border-indigo-300 hover:text-indigo-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-white"
                          >
                            <SolidExternalLinkIcon size={11} />
                            <span>LinkedIn</span>
                          </a>
                        )}
                        {m.accepted_at && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                            <SolidCalendarIcon size={11} />
                            joined {formatDate(m.accepted_at)}
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          {p.roster?.length > 0 && (
            <SectionCard
              title="Roster (offline)"
              subtitle="Pending teammates yet to link their account"
              icon={SolidUserPlusIcon}
              tone="amber"
              bodyClassName="space-y-2.5"
            >
              <ul className="space-y-2.5">
                {p.roster.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 px-3.5 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900/40"
                  >
                    <Avatar name={r.full_name} size={30} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-zinc-900 dark:text-zinc-100">{r.full_name}</p>
                      {r.registration_number && (
                        <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">{r.registration_number}</p>
                      )}
                    </div>
                    {r.is_leader ? (
                      <Badge className={TONES.indigo} icon={SolidCrownIcon}>
                        Leader
                      </Badge>
                    ) : r.linked_student_id ? (
                      <Badge className={TONES.emerald} icon={SolidCheckIcon}>
                        Linked
                      </Badge>
                    ) : (
                      <Badge className={TONES.amber} icon={SolidClockIcon}>
                        Pending
                      </Badge>
                    )}
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}
        </div>
      )}

      {/* Tab Content: Tasks */}
      {tab === 'tasks' && (
        <SectionCard
          title="All tasks"
          subtitle={`${tasks.length} task${tasks.length === 1 ? '' : 's'} total`}
          icon={SolidTasksIcon}
          tone="sky"
        >
          {tasksQuery.isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800/70" />
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <EmptyState
              icon={SolidTasksIcon}
              title="No tasks yet"
              desc="Open the workspace to create your first task."
            />
          ) : (
            <ul className="space-y-2.5">
              {tasks.map((t) => {
                const sCfg = TASK_STATUS_STYLE[t.status] || TASK_STATUS_STYLE.todo;
                const pCfg = PRIORITY_STYLE[t.priority] || PRIORITY_STYLE.medium;
                const StatusIcon = sCfg.icon;
                const PriorityIcon = pCfg.icon;
                const overdue = t.due_date && t.status !== 'completed' && new Date(t.due_date) < new Date();
                return (
                  <li
                    key={t.id}
                    className={cn(
                      'flex items-center gap-3 rounded-2xl border px-3.5 py-3 transition-colors',
                      overdue
                        ? 'border-rose-200/90 bg-rose-50/60 dark:border-rose-500/25 dark:bg-rose-500/10'
                        : 'border-zinc-200/80 bg-zinc-50/50 hover:border-indigo-200 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/80',
                    )}
                  >
                    <StatusIcon size={17} className={cn('shrink-0', sCfg.iconColor)} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {t.title}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {t.module?.title && (
                          <>
                            <SolidLayersIcon size={12} className="text-indigo-500 dark:text-indigo-400" />
                            <span>{t.module.title}</span>
                            <SolidChevronRightIcon size={11} />
                          </>
                        )}
                        {t.assignee?.full_name ? (
                          <>
                            <SolidUserIcon size={12} className="text-zinc-400" />
                            <span>{t.assignee.full_name}</span>
                          </>
                        ) : (
                          <span className="italic">Unassigned</span>
                        )}
                        {t.due_date && (
                          <>
                            <SolidChevronRightIcon size={11} />
                            <SolidClockIcon size={12} className={overdue ? 'text-rose-500' : 'text-zinc-400'} />
                            <span className={overdue ? 'font-semibold text-rose-600 dark:text-rose-400' : ''}>
                              {formatDate(t.due_date)}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase',
                        pCfg.pill,
                      )}
                    >
                      <PriorityIcon size={11} />
                      {t.priority}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </SectionCard>
      )}

      {/* Tab Content: Milestones */}
      {tab === 'milestones' && (
        <SectionCard
          title="Milestones"
          subtitle={`${milestones.length} milestone${milestones.length === 1 ? '' : 's'} tracked`}
          icon={SolidFlagIcon}
          tone="emerald"
        >
          {milestonesQuery.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800/70" />
              ))}
            </div>
          ) : milestones.length === 0 ? (
            <EmptyState
              icon={SolidFlagIcon}
              title="No milestones yet"
              desc="Set key dates to track project phases from the workspace."
            />
          ) : (
            <ol className="space-y-0">
              {milestones.map((m, i) => (
                <MilestoneItem key={m.id} m={m} isLast={i === milestones.length - 1} />
              ))}
            </ol>
          )}
        </SectionCard>
      )}

      {/* Tab Content: Reviews */}
      {tab === 'reviews' && (
        <SectionCard
          title="Review history"
          subtitle={`${reviews.length} review${reviews.length === 1 ? '' : 's'} so far`}
          icon={SolidReviewsIcon}
          tone="indigo"
        >
          {reviewsQuery.isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800/70" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <EmptyState
              icon={SolidReviewsIcon}
              title="No reviews yet"
              desc="Once submitted, faculty reviews and decisions will appear here."
            />
          ) : (
            <ol className="space-y-0">
              {reviews.map((r, i) => (
                <ReviewItem key={r.id} r={r} isLast={i === reviews.length - 1} />
              ))}
            </ol>
          )}
        </SectionCard>
      )}

      {/* Tab Content: Activity */}
      {tab === 'activity' && (
        <SectionCard
          title="Recent activity"
          subtitle={`${activity.length} event${activity.length === 1 ? '' : 's'} recorded`}
          icon={SolidActivityIcon}
          tone="amber"
        >
          {activityQuery.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800/70" />
              ))}
            </div>
          ) : activity.length === 0 ? (
            <EmptyState
              icon={SolidActivityIcon}
              title="No activity recorded"
              desc="Actions like task creation, file uploads and reviews will appear here."
            />
          ) : (
            <ol className="space-y-0">
              {activity.slice(0, 40).map((a, i) => (
                <ActivityItem key={a.id} a={a} isLast={i === Math.min(activity.length, 40) - 1} />
              ))}
            </ol>
          )}
        </SectionCard>
      )}

      {/* Tab Content: Files */}
      {tab === 'files' && (
        <SectionCard
          title="Project files"
          subtitle={`${files.length} file${files.length === 1 ? '' : 's'} uploaded`}
          icon={SolidFileIcon}
          tone="indigo"
        >
          {filesQuery.isLoading ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800/70" />
              ))}
            </div>
          ) : files.length === 0 ? (
            <EmptyState
              icon={SolidFileIcon}
              title="No files uploaded"
              desc="Share documents, presentations and code archives from the workspace."
            />
          ) : (
            <ul className="space-y-2.5">
              {files.map((f) => {
                const { Icon, tone } = getFileIcon(f.mime_type);
                return (
                  <li
                    key={f.id}
                    className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 px-3.5 py-3 transition-colors hover:border-indigo-200 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/80"
                  >
                    <span className={cn(iconBox, 'h-10 w-10', tone)}>
                      <Icon size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {f.original_name}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                        <SolidUserIcon size={12} className="text-zinc-400" />
                        <span>{f.uploader?.full_name || 'Someone'}</span>
                        <SolidChevronRightIcon size={11} />
                        <SolidCalendarIcon size={12} className="text-zinc-400" />
                        <span>{formatDate(f.created_at)}</span>
                        {f.size_bytes && (
                          <>
                            <SolidChevronRightIcon size={11} />
                            <span>{formatBytes(f.size_bytes)}</span>
                          </>
                        )}
                        {f.file_kind && (
                          <>
                            <SolidChevronRightIcon size={11} />
                            <span className="capitalize">{f.file_kind}</span>
                          </>
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const res = await api.getDownloadUrl(projectId, f.id);
                          if (res?.url) {
                            window.open(res.url, '_blank', 'noopener');
                          }
                        } catch (err) {
                          toast.error(err.message || 'Download failed');
                        }
                      }}
                      className={cn(secondaryButton, 'min-h-9 shrink-0 px-3.5 text-xs')}
                    >
                      <SolidDownloadIcon size={14} />
                      <span>Download</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </SectionCard>
      )}

      {/* Footer CTA Card */}
      <section
        className={cn(
          card,
          'flex flex-wrap items-center justify-between gap-4 border-indigo-200/75 bg-gradient-to-br from-indigo-50/75 via-white to-white p-4 dark:border-zinc-800/90 dark:from-indigo-500/[0.09] dark:via-[#0e0e11] dark:to-[#0e0e11] sm:p-5',
        )}
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <span className={cn(iconBox, 'h-11 w-11', TONES.indigo)}>
            <SolidPencilIcon size={18} />
          </span>
          <div className="min-w-0">
            <p className="font-bold text-zinc-950 dark:text-white">Open the full workspace</p>
            <p className={cn('mt-0.5 text-xs sm:text-sm', muted)}>
              Edit details, manage tasks, upload files, set milestones, and submit for review.
            </p>
          </div>
        </div>
        <Link to={`/app/projects/${p.id}`} className={cn(primaryButton, 'w-full sm:w-auto')}>
          <SolidPencilIcon size={14} />
          <span>Open workspace</span>
          <SolidArrowUpRightIcon size={14} />
        </Link>
      </section>
    </div>
  );
}