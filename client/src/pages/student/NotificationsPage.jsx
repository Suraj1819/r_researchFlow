import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';
import { useProjectJoinRequests, joinRequestEvent, joinRequestStatus } from '../../lib/projectJoinRequests';
import { cn, formatDate } from '../../lib/utils';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import RunningRabbit from '../../components/ui/RunningRabbit';

/* -------------------------------------------------------
   Styles (Matched to ProfilePage Matte-Gray Rounded System)
------------------------------------------------------- */

const layoutStyles = `
  /* Direct image display; selectors also cover the profile-photo portal. */
  .rf-notification-glyph > .rf-notification-png {
    filter: var(--rf-notification-image-tone, grayscale(1) contrast(.65) brightness(1.15));
  }
  .dark .rf-notification-glyph > .rf-notification-png {
    filter: var(--rf-notification-image-tone, grayscale(1) contrast(.65) brightness(1.9));
  }
  .rf-notification-tone-empty { --rf-notification-image-tone: grayscale(1) contrast(.65) brightness(1.6); }
  .dark .rf-notification-tone-empty { --rf-notification-image-tone: grayscale(1) contrast(.65) brightness(1.45); }
  .rf-notification-tone-sky { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.2) hue-rotate(157deg); }
  .rf-notification-tone-indigo { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4) hue-rotate(193deg); }
  .rf-notification-tone-emerald { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(105deg); }
  .rf-notification-tone-amber { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.7) hue-rotate(355deg); }
  .rf-notification-tone-orange { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4) hue-rotate(350deg); }
  .rf-notification-tone-rose { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4.2) hue-rotate(290deg); }
  .dark .rf-notification-tone-sky { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(157deg) brightness(1.75); }
  .dark .rf-notification-tone-indigo { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(193deg) brightness(1.8); }
  .dark .rf-notification-tone-emerald { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(105deg) brightness(1.65); }
  .dark .rf-notification-tone-amber { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.4) hue-rotate(355deg) brightness(1.5); }
  .dark .rf-notification-tone-orange { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.7) hue-rotate(350deg) brightness(1.55); }
  .dark .rf-notification-tone-rose { --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.8) hue-rotate(290deg) brightness(1.75); }
  .text-white > .rf-notification-glyph > .rf-notification-png,
  .dark .text-white > .rf-notification-glyph > .rf-notification-png {
    filter: brightness(0) invert(1);
  }

  .notifications-page .text-emerald-700 > .rf-notification-glyph,
  .notifications-page .text-emerald-300 > .rf-notification-glyph {
    --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(105deg);
  }
  .notifications-page .text-rose-700 > .rf-notification-glyph {
    --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4.2) hue-rotate(290deg);
  }
  .dark .notifications-page .text-emerald-700 > .rf-notification-glyph {
    --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(105deg) brightness(1.65);
  }
  .dark .notifications-page .text-rose-700 > .rf-notification-glyph {
    --rf-notification-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.8) hue-rotate(290deg) brightness(1.75);
  }


  .notifications-page {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-x: clip;
    overflow-wrap: break-word;
    word-break: normal;
  }

  .notifications-page .profile-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .notifications-page .profile-card { border-radius: 34px; }
  }
  .notifications-page .profile-panel { border-radius: 26px; }
  @media (min-width: 640px) {
    .notifications-page .profile-panel { border-radius: 30px; }
  }
  .notifications-page .profile-icon { border-radius: 9999px; }

  .notifications-page :is(button:not([data-dialog-backdrop]):not([data-square-btn]), .profile-control) {
    border-radius: 9999px;
  }

  .notifications-page :is(button, a, select, input):focus-visible {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .notifications-page .inbox-metrics { display: none; }
  @media (min-width: 1024px) {
    .notifications-page .inbox-metrics { display: block; }
  }
  .notifications-page .inbox-metric-scroll {
    overflow-x: auto; scrollbar-width: none; -ms-overflow-style: none;
    overscroll-behavior-inline: contain;
  }
  .notifications-page .inbox-metric-scroll::-webkit-scrollbar { display: none; }
  .notifications-page .inbox-metric-track {
    display: grid; grid-template-columns: repeat(var(--metric-count), minmax(max-content, 1fr));
    min-inline-size: 100%; inline-size: max-content;
  }
  .notifications-page .inbox-metric-cell + .inbox-metric-cell { border-inline-start: 1px solid #e4e4e7; }
  .dark .notifications-page .inbox-metric-cell + .inbox-metric-cell { border-color: #3f3f46; }
  /* No mouse/touch selection tint or border; retain accessible keyboard focus. */
  .notifications-page .inbox-metric-button,
  .notifications-page .inbox-metric-button:hover,
  .notifications-page .inbox-metric-button:active,
  .notifications-page .inbox-metric-button[aria-pressed="true"] {
    background: transparent;
    border: 0;
    box-shadow: none;
    -webkit-tap-highlight-color: transparent;
  }
  .notifications-page .inbox-metric-button:focus:not(:focus-visible) {
    outline: none;
    box-shadow: none;
  }

  .notifications-page .inbox-item-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-start;
    gap: .5rem;
  }
  .notifications-page .inbox-item-actions > * {
    min-height: 44px;
    flex: 0 0 auto;
    gap: .45rem;
    padding-inline: 1rem;
  }
  .notifications-page .inbox-item-actions .inbox-delete {
    min-width: 104px;
  }
  @media (min-width: 640px) {
    .notifications-page .inbox-item-actions { margin-inline-start: 3.75rem; }
  }
  @media (max-width: 639px) {
    .notifications-page {
      padding-block-end: max(5.75rem, calc(5rem + env(safe-area-inset-bottom, 0px)));
    }
    .notifications-page .inbox-item-actions {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      margin-inline-start: 0;
      gap: .5rem;
    }
    .notifications-page .inbox-item-actions > * {
      inline-size: 100%;
      min-width: 0;
      min-height: 44px;
      padding-inline: .55rem;
      gap: .35rem;
    }
    .notifications-page .inbox-item-actions[data-action-count="0"] .inbox-delete,
    .notifications-page .inbox-item-actions[data-action-count="2"] .inbox-delete {
      grid-column: 1 / -1;
    }
  }
  .notifications-page .inbox-filter-popover {
    animation: rf-notification-filter-in .14s ease-out;
  }
  @media (max-width: 639px) {
    /* In-flow compact filter on Android: the page scrolls normally and the
       options cannot be clipped under the floating bottom navigation. */
    .notifications-page .inbox-filter-popover {
      position: static;
      inset: auto;
      inline-size: 100%;
      max-inline-size: none;
      margin-block-start: .75rem;
      box-shadow: none;
    }
    .notifications-page .inbox-filter-options {
      max-height: min(34vh, 240px);
      max-height: min(34dvh, 240px);
      overscroll-behavior-y: contain;
      -webkit-overflow-scrolling: touch;
    }
  }
  @keyframes rf-notification-filter-in {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @media (prefers-reduced-motion: reduce) {
    .notifications-page .inbox-filter-popover { animation: none; }
  }
  .notifications-page input[type="search"]::-webkit-search-cancel-button {
    -webkit-appearance: none;
    appearance: none;
  }
  .notifications-page .profile-field-with-icon {
    padding-inline-start: 2.75rem;
  }
  .notifications-page .rf-refresh-rabbit[data-running="false"] .rf-running-rabbit-track * {
    animation-play-state: paused !important;
  }
  .notifications-page .rf-refresh-rabbit[data-running="false"] .rf-running-rabbit-speed {
    visibility: hidden;
  }
  .notifications-page .rf-inbox-action {
    transition: background-color .18s ease, color .18s ease, opacity .18s ease, transform .16s ease;
    -webkit-tap-highlight-color: transparent;
  }
  .notifications-page .rf-inbox-action:active:not(:disabled) { transform: scale(.97); }
  .notifications-page .rf-inbox-action[aria-busy="true"] { opacity: 1; cursor: wait; }
  .notifications-page .rf-inbox-item { animation: rfInboxEnter .24s cubic-bezier(.2,.75,.25,1) both; }
  @keyframes rfInboxEnter { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
  .notifications-page .rf-inbox-collapse {
    display: grid; grid-template-rows: 0fr; opacity: 0; visibility: hidden; pointer-events: none;
    transition: grid-template-rows .32s cubic-bezier(.2,.75,.25,1), opacity .24s ease, visibility 0s linear .32s;
  }
  .notifications-page .rf-inbox-collapse[data-open="true"] { grid-template-rows: 1fr; opacity: 1; visibility: visible; pointer-events: auto; transition-delay: 0s; }
  .notifications-page .rf-inbox-collapse > div { min-height: 0; overflow: hidden; }
  .notifications-page .inbox-filter-popover {
    animation: none; opacity: 0; visibility: hidden; pointer-events: none;
    transform: translateY(-5px) scale(.985); transform-origin: top right;
    transition: opacity .18s ease, transform .22s ease, visibility 0s linear .22s;
  }
  .notifications-page .inbox-filter-popover[data-open="true"] {
    opacity: 1; visibility: visible; pointer-events: auto; transform: none;
    transition-delay: 0s;
  }
  @media (max-width: 639px) {
    .notifications-page .rf-filter-shell { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .25s cubic-bezier(.2,.75,.25,1); }
    .notifications-page .rf-filter-shell[data-open="true"] { grid-template-rows: 1fr; }
    .notifications-page .rf-filter-shell > div { min-height: 0; overflow: hidden; }
  }
  @media (prefers-reduced-motion: reduce) {
    .notifications-page .rf-inbox-item { animation: none; }
    .notifications-page :is(.rf-inbox-action, .rf-inbox-collapse, .rf-filter-shell, .inbox-filter-popover) { transition: none !important; transform: none !important; }
  }
  /* List mode follows the compact project rows, measured against the available
     content width rather than the screen width (the app has a collapsible sidebar). */
  .notifications-page .rf-notification-results { container-type: inline-size; }
  .notifications-page .rf-notification-collection { display: grid; grid-template-columns: minmax(0, 1fr); gap: .65rem; }
  .notifications-page .rf-notification-collection[data-view="cards"] { grid-template-columns: minmax(0, 1fr); gap: .85rem; align-items: stretch; }
  .notifications-page .rf-notification-row {
    border-radius: 26px;
    padding: .75rem;
    min-width: 0;
  }
  .notifications-page .rf-notification-change-row {
    display: grid; grid-template-columns: minmax(0,1fr); gap: .45rem;
  }
  .notifications-page .rf-notification-change-values {
    display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); align-items: start; gap: .45rem;
  }
  @container (min-width: 560px) {
    .notifications-page .rf-notification-change-row {
      grid-template-columns: minmax(100px,140px) minmax(0,1fr); align-items: center; gap: .9rem;
    }
    .notifications-page .rf-notification-change-values { max-width: 44rem; gap: .8rem; }
  }
  .notifications-page .rf-notification-row-top {
    display: flex; flex-wrap: wrap; align-items: center; gap: .55rem .8rem;
  }
  .notifications-page .rf-notification-row-main {
    display: flex; align-items: center; gap: .7rem; min-width: 0; flex: 1 1 100%;
  }
  .notifications-page .rf-notification-row-meta {
    display: flex; flex-wrap: wrap; align-items: center; gap: .35rem .65rem;
    flex: 1 1 auto; min-width: 0;
  }
  .notifications-page .rf-notification-row-actions {
    display: flex; flex-wrap: wrap; align-items: center; gap: .35rem; margin-left: auto;
  }
  .notifications-page .rf-notification-row-actions > :is(button,a) {
    min-height: 42px; min-width: 42px; padding: .55rem .72rem; gap: .35rem; flex: 0 0 auto;
  }
  .notifications-page .rf-notification-row-actions .rf-row-details-button { width: 42px; padding: 0; }
  .notifications-page .rf-list-icon { width: 44px; height: 44px; }
  .notifications-page .rf-list-preview { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .notifications-page .rf-notification-row .rf-invitation-description { display: none; }
  .notifications-page .rf-notification-row .rf-invitation-box {
    padding: 0; border: 0; background: transparent; margin-top: .5rem;
  }
  .notifications-page .rf-notification-row .rf-decision-buttons { margin-top: .5rem; }
  .notifications-page .rf-view-switch { display: inline-flex; flex: 0 0 auto; gap: .2rem; padding: .2rem; border-radius: 9999px; }
  .notifications-page .rf-view-switch button { min-height: 37px; min-width: 38px; padding: .35rem .65rem; }
  @container (min-width: 560px) {
    .notifications-page .rf-notification-row { padding: .85rem 1rem; border-radius: 30px; }
    .notifications-page .rf-notification-row-main { flex-basis: 100%; }
    .notifications-page .rf-notification-row-meta { padding-left: 3.45rem; }
    .notifications-page .rf-notification-row .rf-invitation-box,
    .notifications-page .rf-notification-row > .rf-decision-buttons,
    .notifications-page .rf-notification-row .rf-row-expanded-content { margin-left: 3.45rem; }
  }
  @container (min-width: 1050px) {
    .notifications-page .rf-notification-row-main { flex: 1 1 250px; }
    .notifications-page .rf-notification-row-meta { flex: 0 1 auto; padding-left: 0; }
    .notifications-page .rf-notification-row-actions { flex: 0 0 auto; }
  }
  @media (max-width: 639px) {
    .notifications-page .rf-list-icon { width: 40px; height: 40px; }
    .notifications-page .rf-notification-row-actions { margin-left: 0; }
    .notifications-page .rf-notification-row-actions > :is(button,a) { min-height: 44px; min-width: 44px; padding: .45rem .6rem; }
    .notifications-page .rf-notification-row-meta { flex: 1 1 100%; padding-left: 3.2rem; }
  }
  @media (min-width: 640px) {
    .notifications-page .inbox-filter-popover { right: .75rem; }
  }
  @media (min-width: 768px) {
    .notifications-page .inbox-filter-popover { right: min(11rem, max(.75rem, calc(100% - 18.75rem))); }
  }
  @media (max-width: 767px) {
    .notifications-page .rf-notification-row-actions {
      flex: 1 1 100%; width: 100%; padding-left: 0; margin-left: 0;
      gap: .4rem; align-items: stretch;
    }
    .notifications-page .rf-notification-row-actions > :is(button,a) {
      flex: 1 1 auto; min-width: 0; min-height: 44px;
      padding: .5rem .64rem; font-size: .75rem; line-height: 1.2;
      gap: .35rem; white-space: normal; text-align: center;
    }
    .notifications-page .rf-notification-row-actions .rf-list-action-label {
      display: inline; min-width: 0; overflow-wrap: anywhere;
    }
    .notifications-page .rf-notification-row-actions > :is(.inbox-delete,.rf-row-details-button) {
      flex: 0 0 44px; width: 44px; min-width: 44px; max-width: 44px; height: 44px; padding: 0;
    }
    .notifications-page .rf-notification-row-actions .inbox-delete .rf-list-action-label { display: none; }
    .notifications-page .rf-notification-row-actions > :is(button,a):not(.inbox-delete):not(.rf-row-details-button) {
      flex: 1 1 auto; min-width: max-content;
    }
    .notifications-page .rf-notification-row .rf-decision-buttons > button {
      min-height: 44px; min-width: 0; padding-inline: .65rem; white-space: normal;
    }
    .notifications-page .rf-view-switch { display: none; }
    .notifications-page .rf-toolbar { flex-wrap: nowrap; }
    .notifications-page .rf-toolbar-search { flex: 1 1 0%; min-width: 0; }
    .notifications-page .rf-toolbar-filter { flex: 0 0 auto; min-height: 44px; }
  }
  .notifications-page .rf-card-summary-toggle { display:flex; flex:1 1 0; min-width:0; align-items:flex-start; gap:.75rem; text-align:left; border-radius:18px !important; }
  .notifications-page .rf-card-preview { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; overflow-wrap:anywhere; }
  .notifications-page .rf-notification-card .rf-card-expand { width:44px; min-width:44px; height:44px; padding:0; flex:none; }
  .notifications-page .rf-notification-pagination { display:flex; flex-direction:column; align-items:center; gap:.65rem; padding:.75rem .25rem .25rem; }
  .notifications-page .rf-notification-pagination-actions { display:flex; flex-wrap:wrap; justify-content:center; gap:.5rem; }
  .notifications-page .rf-notification-pagination-actions > button { min-height:44px; min-width:120px; }
  /* Compact row stays stable; its complete details open in one rounded panel. */
  .notifications-page .rf-row-summary-toggle { flex:1 1 100%; min-width:0; text-align:left; border-radius:18px !important; }
  .notifications-page .rf-row-summary-toggle:focus-visible { outline:2px solid #71717a; outline-offset:3px; }
  .notifications-page .rf-row-summary-title { overflow:hidden; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow-wrap:anywhere; }
  .notifications-page .rf-list-preview { overflow-wrap:anywhere; }
  .notifications-page .rf-row-expanded-content { margin-left:0 !important; }
  .notifications-page .rf-detail-field dd { padding-inline-start:25px; overflow-wrap:anywhere; }
  .notifications-page .rf-detail-field { border-bottom:1px solid rgba(161,161,170,.15); }
  .notifications-page .rf-detail-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.7rem 1.1rem; }
  .notifications-page .rf-detail-value { overflow-wrap:anywhere; }
  .notifications-page .rf-detail-field-wide { grid-column:1 / -1; }
  .notifications-page .rf-row-message { white-space:pre-wrap; overflow-wrap:anywhere; }
  .notifications-page .rf-notification-row-actions .rf-row-details-button { border-radius:9999px; }
  @container (min-width: 700px) {
    .notifications-page .rf-detail-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
  }
  @container (min-width: 1050px) {
    .notifications-page .rf-row-summary-toggle { flex:1 1 250px; }
    .notifications-page .rf-detail-grid { grid-template-columns:repeat(4,minmax(0,1fr)); }
  }
  @media (max-width:360px) {
    .notifications-page .rf-detail-grid { grid-template-columns:minmax(0,1fr); }
  }
  @media (max-width: 360px) {
    .notifications-page .rf-notification-row-actions > :is(button,a):not(.inbox-delete):not(.rf-row-details-button) {
      min-width: min(100%, 112px);
    }
  }
  .notifications-page .rf-change-comparison { display:grid; grid-template-columns:minmax(0,1fr) auto minmax(0,1fr); gap:.85rem; align-items:center; }
  .notifications-page .rf-change-comparison { width:100%; }
  @container (max-width: 520px) {
    .notifications-page .rf-change-comparison { grid-template-columns: minmax(0,1fr); gap:.5rem; }
    .notifications-page .rf-change-arrow { justify-self:center; transform:rotate(90deg); }
  }
  .notifications-page .rf-change-comparison p { overflow-wrap:anywhere; }

  /* Match ResearchFlow workspace surfaces: distinct cards, no outer borders or gray tray. */
  .notifications-page {
    --rf-inbox-surface: #fff;
    --rf-inbox-item: #fff;
    --rf-inbox-elevation: 0 2px 12px rgba(24,24,27,.065), 0 1px 3px rgba(24,24,27,.035);
    --rf-rabbit-eye-default: #fff;
    padding-block-start: .65rem;
  }
  .dark .notifications-page {
    --rf-inbox-surface: #18181b;
    --rf-inbox-item: #222225;
    --rf-inbox-elevation: 0 2px 8px rgba(0,0,0,.14);
    --rf-rabbit-eye-default: #222225;
  }
  .notifications-page :is(.profile-card, .rf-notification-row, .rf-inbox-metric-surface) {
    background: var(--rf-inbox-surface);
    border: 0;
    box-shadow: var(--rf-inbox-elevation);
  }
  .notifications-page :is(.rf-notification-row, .rf-notification-card) {
    background: var(--rf-inbox-item);
    border: 0;
    box-shadow: var(--rf-inbox-elevation);
    border-radius: 28px;
  }
  .notifications-page .rf-notification-collection {
    gap: .75rem;
    padding: .15rem .1rem;
    margin: 0;
    list-style: none;
    background: transparent;
  }
  .notifications-page .rf-notification-collection[data-view="cards"] {
    gap: 1rem;
    align-items: stretch;
  }
  .notifications-page .rf-notification-card { display:flex; flex-direction:column; }
  .notifications-page .rf-notification-card > .rf-card-footer { margin-top:auto; padding-top:.85rem; }
  .notifications-page .rf-notification-row .rf-row-expanded-content { padding: .9rem .15rem .2rem; }
  .notifications-page .rf-invitation-box {
    background: transparent; border: 0; padding: .75rem 0 0;
    border-top: 1px solid rgba(161,161,170,.15); border-radius: 0;
  }
  @container (min-width: 690px) {
    .notifications-page .rf-notification-collection[data-view="cards"] {
      grid-template-columns: repeat(2,minmax(0,1fr));
    }
    .notifications-page .rf-notification-row { border-radius: 32px; }
  }
  @container (min-width: 1150px) {
    .notifications-page .rf-notification-collection[data-view="cards"] {
      grid-template-columns: repeat(3,minmax(0,1fr));
    }
  }
  .notifications-page .rf-notification-card .rf-detail-grid {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }
  .notifications-page .rf-notification-card .rf-change-comparison {
    grid-template-columns: minmax(0,1fr);
  }
  .notifications-page .rf-notification-card .rf-change-arrow { justify-self:center; transform:rotate(90deg); }
  .notifications-page .rf-notification-card .rf-notification-row-actions > :is(button,a) {
    flex: 1 1 auto;
    min-width: 0;
    white-space: normal;
  }
  .notifications-page .rf-notification-card .rf-notification-row-actions { gap:.45rem; }
  .notifications-page .inbox-metric-cell + .inbox-metric-cell { border-inline-start:0; }
  /* Clicking filters changes the results, not the surface background. */
  .notifications-page .inbox-metric-button:is(:hover,:active,:focus,[aria-pressed="true"]),
  .dark .notifications-page .inbox-metric-button:is(:hover,:active,:focus,[aria-pressed="true"]),
  .notifications-page .rf-view-switch button,
  .notifications-page .inbox-filter-options button {
    background:transparent !important;
    box-shadow:none !important;
  }
  .notifications-page .rf-view-switch { background:transparent; border:0; }
  .notifications-page .rf-view-switch button[aria-pressed="true"] { font-weight:700; }
  .notifications-page :is(button,a) { -webkit-tap-highlight-color:transparent; }
  .notifications-page button { user-select:none; }
  .notifications-page :is(.rf-row-details-button,.rf-card-expand,.rf-toolbar-filter):is(:hover,:active,[aria-expanded="true"]) {
    background:rgb(244 244 245 / .9);
  }
  .dark .notifications-page :is(.rf-row-details-button,.rf-card-expand,.rf-toolbar-filter):is(:hover,:active,[aria-expanded="true"]) {
    background:#27272a;
  }
  .notifications-page .rf-notification-results[data-collapsing="true"] .rf-notification-collection > li:nth-child(n+7) {
    animation: rfInboxExit .2s ease both;
    pointer-events:none;
  }
  @keyframes rfInboxExit { to { opacity:0; transform:translateY(-5px); } }
  @media(prefers-reduced-motion:reduce) {
    .notifications-page .rf-notification-results[data-collapsing="true"] .rf-notification-collection > li:nth-child(n+7) { animation:none; }
  }
  .notifications-page .rf-notification-pagination-actions > button {
    background:var(--rf-inbox-surface);
    box-shadow:var(--rf-inbox-elevation);
  }
  .notifications-page .rf-inbox-action:active:not(:disabled) { transform:none; }
  @media(max-width:639px) {
    .notifications-page .rf-notification-row { padding:.85rem; border-radius:26px; }
    .notifications-page .rf-notification-row-actions { justify-content:flex-end; }
    .notifications-page .rf-notification-row-actions > :is(button,a):not(.inbox-delete):not(.rf-row-details-button) {
      min-width:0; flex:1 1 100px;
    }
    .notifications-page .rf-notification-row-actions .inbox-delete[aria-busy="true"] {
      width:auto; max-width:none; flex:1 1 104px; padding-inline:.65rem;
    }
    .notifications-page .rf-notification-row-actions .inbox-delete[aria-busy="true"] .rf-list-action-label { display:inline; }
  }
  .notifications-page .rf-inbox-collapse { transition-duration:.38s,.28s,0s; transition-delay:0s,0s,.38s; }
  .notifications-page .rf-inbox-collapse[data-open="true"] { transition-delay:0s; }
  @media(max-width:420px) { .notifications-page .rf-change-comparison { gap:.4rem; } .notifications-page .rf-change-comparison .rf-notification-glyph { flex-shrink:0; } }
`;

/* -------------------------------------------------------
   Solid-Filled Geometric Icons (ProfilePage Style)
------------------------------------------------------- */

const NOTIFICATION_ICON_BASE = '/researchFlowIcons';

function solidIcon(file, path, rule = 'evenodd') {
  return function SolidIcon({ size = 16, className, style, ...props }) {
    const [status, setStatus] = useState('loading');
    const loaded = status === 'loaded';
    return (
      <span
        className={cn('rf-notification-glyph shrink-0', className)}
        aria-hidden="true"
        {...props}
        style={{ display: 'inline-grid', width: size, height: size, gridTemplate: '100% / 100%', verticalAlign: 'middle', ...style }}
      >
        {status !== 'error' && (
          <img
            className="rf-notification-png"
            src={`${NOTIFICATION_ICON_BASE}/${file}`}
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

const Activity = solidIcon('rf-activity.png', 'M3 12.5h4.2l2.3-7.2 4.1 13.4 2.7-6.2H21v-2h-5.9l-1.5 3.4L9.5 2.4 5.8 10.5H3v2Z');
const AlertCircle = solidIcon('rf-alert.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm1.1 5.05a1.1 1.1 0 0 0-2.2 0v4.4a1.1 1.1 0 0 0 2.2 0V7.3Zm-.1 9.55a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z');
const Bell = solidIcon('rf-bell.png', 'M12 2a2.25 2.25 0 0 1 2.25 2.25v.28a6.75 6.75 0 0 1 4.5 6.37v3.35l1.95 2.45a1.1 1.1 0 0 1-.86 1.8H4.16a1.1 1.1 0 0 1-.86-1.8l1.95-2.45V10.9a6.75 6.75 0 0 1 4.5-6.37v-.28A2.25 2.25 0 0 1 12 2Zm-3 17.5h6a3 3 0 0 1-6 0Z');
const MeetingIcon = solidIcon('rf-video.png', 'M2.25 7.25A2.75 2.75 0 0 1 5 4.5h9a2.75 2.75 0 0 1 2.75 2.75v9.5A2.75 2.75 0 0 1 14 19.5H5a2.75 2.75 0 0 1-2.75-2.75v-9.5Zm15.75 2.2 2.75-1.83A1.3 1.3 0 0 1 22.75 8.7v6.6a1.3 1.3 0 0 1-2 1.08L18 14.55v-5.1Z');
const Check = solidIcon('rf-check.png', 'M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const NotificationRead = solidIcon('rf-notification-read.png', 'M17.7 6.3a1.25 1.25 0 0 1 1.77 1.77l-8.4 8.4a1.25 1.25 0 0 1-1.77 0l-3.8-3.8a1.25 1.25 0 0 1 1.77-1.77l2.92 2.92 7.51-7.52Zm3.5 2.5a1.25 1.25 0 0 1 0 1.77l-8.4 8.4a1.25 1.25 0 0 1-1.77 0l-1.5-1.5a1.25 1.25 0 0 1 1.77-1.77l.61.61 7.52-7.51a1.25 1.25 0 0 1 1.77 0Z');
const ChevronDown = solidIcon('rf-chevron-down.png', 'M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
// Status dots intentionally remain a CSS shape; no new asset is needed.
function Circle({ size = 16, className }) {
  return <span aria-hidden="true" className={cn('inline-block shrink-0 rounded-full bg-current', className)} style={{ width: size, height: size }} />;
}
const NotificationUnread = solidIcon('rf-notification-unread.png', 'M5 3.5h9.25a1 1 0 0 1 .85.47L18 8.8v9.45A2.75 2.75 0 0 1 15.25 21H5a2.75 2.75 0 0 1-2.75-2.75v-12A2.75 2.75 0 0 1 5 3.5Zm1.6 7.25a1 1 0 0 0 0 2h7.1a1 1 0 1 0 0-2H6.6Zm0 4.5a1 1 0 0 0 0 2h4.5a1 1 0 1 0 0-2H6.6ZM19.75 2.25a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 0 0 0-5.5Z');
const Clock = solidIcon('rf-clock.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z');
const ExternalLink = solidIcon('rf-arrow-up-right.png', 'M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const FilterIcon = solidIcon('rf-sliders.png', 'M3.75 5.25A1.25 1.25 0 0 1 5 4h14a1.25 1.25 0 0 1 .98 2.02L14.5 13v5.75a1.25 1.25 0 0 1-1.95 1.03l-2.5-1.67A1.25 1.25 0 0 1 9.5 17.07V13L4.02 6.02A1.25 1.25 0 0 1 3.75 5.25Z');
const FolderOpen = solidIcon('rf-projects.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const Inbox = solidIcon('rf-inbox.png', 'M4.75 3.5h14.5A2.25 2.25 0 0 1 21.5 5.75v12.5A2.25 2.25 0 0 1 19.25 20.5H4.75A2.25 2.25 0 0 1 2.5 18.25V5.75A2.25 2.25 0 0 1 4.75 3.5Zm.25 9.5v5.25h14V13h-3.6l-1.2 2.4a1 1 0 0 1-.9.55h-4.2a1 1 0 0 1-.9-.55L8.6 13H5Z');
const Search = solidIcon('rf-search.png', 'M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3Zm0 2.5a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5Z');
const ProjectMeetings = solidIcon('rf-project-meetings.png', 'M5 3.5h5a2.4 2.4 0 0 1 1.7.7l1.7 1.7H19a2.75 2.75 0 0 1 2.75 2.75v9.1A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm3 6A1.5 1.5 0 0 0 6.5 11v5A1.5 1.5 0 0 0 8 17.5h5a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 13 9.5H8Zm7.5 2.6v2.8l2.8 1.7a.65.65 0 0 0 .95-.56v-5.08a.65.65 0 0 0-.95-.56l-2.8 1.7Z');
const Trash2 = solidIcon('rf-trash.png', 'M9.5 2.5h5A1.75 1.75 0 0 1 16.25 4.25v.5h3.25a1.1 1.1 0 0 1 0 2.2h-15a1.1 1.1 0 0 1 0-2.2h3.25v-.5A1.75 1.75 0 0 1 9.5 2.5ZM5.75 8.5h12.5l-.78 11.02a2.15 2.15 0 0 1-2.15 1.98H8.68a2.15 2.15 0 0 1-2.15-1.98L5.75 8.5Zm4.25 2.75a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Zm4 0a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Z');
const InvitationIcon = solidIcon('rf-invitation.png', 'M4.5 4.5h15A2.5 2.5 0 0 1 22 7v2c-3.8 0-3.8 6 0 6v2A2.5 2.5 0 0 1 19.5 19.5h-15A2.5 2.5 0 0 1 2 17v-2c3.8 0 3.8-6 0-6V7a2.5 2.5 0 0 1 2.5-2.5Zm5 3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Zm0 5.6c-2.1 0-3.8 1.35-3.8 3.05v.35h7.6v-.35c0-1.7-1.7-3.05-3.8-3.05ZM16.2 9.9a.75.75 0 0 0-.75.75v1.15H14.3a.75.75 0 0 0 0 1.5h1.15v1.15a.75.75 0 0 0 1.5 0V13.3h1.15a.75.75 0 0 0 0-1.5h-1.15v-1.15a.75.75 0 0 0-.75-.75Z');
const Users = solidIcon('rf-submission-groups.png', 'M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z');
const ListViewIcon = solidIcon('rf-view-list.png', 'M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z');
const CardViewIcon = solidIcon('rf-view-grid.png', 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z');
const X = solidIcon('rf-close.png', 'M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z');

/* -------------------------------------------------------
   Minimal Matte-Gray Tokens & Icon Tones
------------------------------------------------------- */

const card =
  'profile-card min-w-0 border-0 bg-white dark:bg-zinc-900';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'profile-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800';

const ICON_TONE = {
  sky: 'rf-notification-tone-sky text-sky-600 dark:text-sky-400',
  violet: 'rf-notification-tone-indigo text-indigo-600 dark:text-indigo-400',
  emerald: 'rf-notification-tone-emerald text-emerald-600 dark:text-emerald-400',
  amber: 'rf-notification-tone-amber text-amber-600 dark:text-amber-400',
  orange: 'rf-notification-tone-orange text-orange-600 dark:text-orange-400',
  red: 'rf-notification-tone-rose text-rose-600 dark:text-rose-400',
  rose: 'rf-notification-tone-rose text-rose-600 dark:text-rose-400',
  slate: 'text-zinc-600 dark:text-zinc-300',
};

const READ_ICON_TONE = 'rf-notification-tone-empty text-zinc-500 dark:text-zinc-400';

function getNotificationIconClass(unread, tone) {
  return unread ? ICON_TONE[tone] || ICON_TONE.slate : READ_ICON_TONE;
}

const BADGE_TONE = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  violet: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300',
  red: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
  slate: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
};

const buttonBase =
  'rf-inbox-action text-center leading-snug py-2 inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full profile-control px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

const neutralActionButton = cn(
  buttonBase,
  'border-0 bg-zinc-100/90 text-zinc-700 hover:bg-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 sm:px-4',
);
const refreshButton = neutralActionButton;
const primaryButton = cn(buttonBase,
  'border-0 bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/20 sm:px-4');
const secondaryButton = neutralActionButton;
const dangerButton = cn(buttonBase,
  'border-0 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20 sm:px-4');
const successButton = cn(buttonBase,
  'border-0 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20 sm:px-4');

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

// Central semantic mapping: metadata.event is the new server contract;
// type/title fallbacks keep older notifications working without extra requests.
const notificationStyle = (icon, label, tone, category) => ({ icon, label, tone, category });
const inviteStates = {
  accepted: ['Invitation accepted', 'emerald', Check],
  declined: ['Invitation declined', 'red', X],
  expired: ['Invitation expired', 'amber', Clock],
  cancelled: ['Invitation cancelled', 'red', X],
  revoked: ['Invitation cancelled', 'red', X],
};
function getInvitationStatus(item) {
  const metadata = item.metadata || {};
  const status = String(metadata.invitation_status || 'pending').toLowerCase();
  const expiry = Date.parse(metadata.expires_at || '');
  return status === 'pending' && Number.isFinite(expiry) && expiry <= Date.now() ? 'expired' : status;
}
function isInvitationHistory(item) {
  return item.type !== 'invitation' && Boolean(item.metadata?.invitation_id) &&
    (['invitation_created', 'invitation_resent'].includes(item.metadata?.event) ||
      /project (team )?invitation( resent)?$/i.test(String(item.title || '')));
}

function getNotificationStyle(item) {
  const type = String(item.type || '').toLowerCase();
  const metadata = item.metadata || {};
  const event = String(metadata.event || '').toLowerCase();
  const title = String(item.title || '').toLowerCase();
  const make = (icon, label, tone, category) => notificationStyle(icon, label, tone, category);

  if (joinRequestEvent(item)) {
    const status = joinRequestStatus(item);
    if (status === 'approved') return make(Check, 'Join request approved', 'emerald', 'join-requests');
    if (status === 'rejected') return make(X, 'Join request rejected', 'red', 'join-requests');
    return make(InvitationIcon, 'Join request', 'amber', 'join-requests');
  }
  if (type === 'supervision_meeting' || metadata.meeting_id) {
    if (event === 'deleted' || event === 'cancelled' || /meeting (removed|cancelled)/.test(title)) return make(X, 'Meeting cancelled', 'red', 'meetings');
    if (event === 'rescheduled' || /reschedul/.test(title)) return make(Clock, 'Meeting rescheduled', 'amber', 'meetings');
    if (event === 'completed' || /meeting completed/.test(title)) return make(Check, 'Meeting completed', 'emerald', 'meetings');
    if (event === 'updated') return make(MeetingIcon, 'Meeting update', 'sky', 'meetings');
    if (event === 'scheduled') return make(MeetingIcon, 'Meeting scheduled', 'sky', 'meetings');
    return make(MeetingIcon, 'Meeting invitation', 'sky', 'meetings');
  }
  if (type === 'submission_group' || metadata.group_id) {
    if (['group_deleted', 'group_unpublished'].includes(event)) return make(X, 'Group unavailable', 'red', 'groups');
    if (event === 'deadline_updated' || event === 'group_deadline_updated' || /deadline/.test(title)) return make(Clock, 'Submission deadline', 'amber', 'groups');
    if (event === 'group_updated') return make(Users, 'Group updated', 'sky', 'groups');
    if (event === 'group_created' || event === 'group_published') return make(Users, 'New submission group', 'violet', 'groups');
    if (/approv|accept/.test(title)) return make(Check, 'Submission approved', 'emerald', 'groups');
    if (/reject/.test(title)) return make(X, 'Submission rejected', 'red', 'groups');
    return make(Users, 'Submission group', 'violet', 'groups');
  }
  if (type === 'invitation' || event.startsWith('invitation_') || metadata.invitation_id) {
    if (isInvitationHistory(item)) return make(InvitationIcon, 'Invitation history', 'slate', 'invitations');
    const status = getInvitationStatus(item);
    const outcome = Object.prototype.hasOwnProperty.call(inviteStates, status) ? inviteStates[status] : null;
    if (outcome) return make(outcome[2], outcome[0], outcome[1], 'invitations');
    return make(InvitationIcon, event === 'invitation_resent' ? 'Invitation resent' : 'Project invitation', 'violet', 'invitations');
  }
  if (type.startsWith('review_') || event.startsWith('review_') || event === 'faculty_feedback_updated' || metadata.review_id) {
    const decision = String(metadata.decision || type.replace(/^review_/, '') || event).toLowerCase();
    if (decision === 'approved' || event === 'review_approved') return make(Check, 'Approved', 'emerald', 'reviews');
    if (decision === 'rejected' || event === 'review_rejected') return make(X, 'Rejected', 'red', 'reviews');
    if (event === 'faculty_feedback_updated') return make(NotificationUnread, 'Faculty feedback updated', 'amber', 'reviews');
    if (decision === 'changes_requested' || event === 'review_changes_requested') return make(NotificationUnread, 'Changes requested', 'amber', 'reviews');
    return make(NotificationUnread, 'Faculty review', 'sky', 'reviews');
  }
  if (type.startsWith('task_') || /^(task|module|milestone)_/.test(event)) {
    if (event === 'task_deleted') return make(Trash2, 'Task deleted', 'red', 'tasks');
    const status = String(metadata.changes?.status?.to || '').toLowerCase();
    if (event === 'task_deadline_updated' || metadata.changes?.due_date || metadata.changes?.planned_date) return make(Clock, 'Deadline updated', 'amber', 'tasks');
    if (['completed', 'done'].includes(status)) return make(Check, 'Completed', 'emerald', 'tasks');
    if (['blocked', 'cancelled'].includes(status)) return make(AlertCircle, 'Task blocked', 'red', 'tasks');
    if (event.startsWith('milestone_')) return make(Clock, event.endsWith('_created') ? 'New milestone' : 'Milestone update', 'violet', 'tasks');
    if (event.startsWith('module_')) return make(FolderOpen, event.endsWith('_created') ? 'New module' : 'Module update', 'sky', 'tasks');
    if (type === 'task_assigned') return make(NotificationUnread, 'Task assigned', 'sky', 'tasks');
    return make(NotificationUnread, event === 'task_status_updated' ? 'Task status updated' : event === 'task_updated' ? 'Task updated' : 'New task', 'sky', 'tasks');
  }
  if (type === 'project' || type === 'project_update' || type.startsWith('member_') || event.startsWith('project_') || event.startsWith('member_')) {
    if (event === 'project_deleted' || type === 'member_removed' || event === 'member_removed') return make(X, type === 'member_removed' || event === 'member_removed' ? 'Member removed' : 'Project removed', 'red', 'projects');
    if (event === 'project_deadline_updated') return make(Clock, 'Project deadline', 'amber', 'projects');
    if (type === 'member_joined' || event === 'member_joined') return make(Users, 'Member joined', 'emerald', 'projects');
    if (event === 'project_team_updated' || event === 'project_roster_updated') return make(Users, 'Team updated', 'sky', 'projects');
    if (event === 'project_finalized') return make(Check, 'Project finalized', 'emerald', 'projects');
    if (event === 'project_resubmitted') return make(FolderOpen, 'Project resubmitted', 'sky', 'projects');
    if (event === 'project_submitted') return make(FolderOpen, 'Project submitted', 'sky', 'projects');
    return make(FolderOpen, 'Project update', 'sky', 'projects');
  }
  if (type === 'success') return make(Check, 'Success', 'emerald', 'general');
  if (type === 'error' || type === 'warning') return make(AlertCircle, type === 'error' ? 'Alert' : 'Warning', type === 'error' ? 'red' : 'amber', 'general');
  return make(Bell, 'General', 'slate', 'general');
}

function getNotificationDestination(item) {
  const metadata = item.metadata || {};
  if (metadata.deleted || ['deleted', 'project_deleted', 'group_deleted', 'group_unpublished', 'member_removed'].includes(metadata.event) || item.type === 'member_removed') return null;
  if (joinRequestEvent(item)) return { url: '/app/invitations?tab=requested&direction=' + (metadata.event === 'project_join_requested' ? 'received' : 'sent'), label: 'View request' };
  if (metadata.meeting_id) return { url: '/app/meetings/' + encodeURIComponent(metadata.meeting_id), label: metadata.event === 'cancelled' ? 'View meeting' : 'Open meeting' };
  if (metadata.group_id) return { url: '/app/groups/' + encodeURIComponent(metadata.group_id), label: 'Open group' };
  // Only accepted inbound invitation cards may link into the team workspace.
  if ((item.type === 'invitation' || isInvitationHistory(item)) && getInvitationStatus(item) !== 'accepted') return null;
  if (!item.project_id) return null;
  return { url: '/app/projects/' + encodeURIComponent(item.project_id), label: getNotificationStyle(item).category === 'reviews' ? 'View review' : 'Open project' };
}

function RefreshGlyph({ busy = false }) {
  return (
    <span aria-hidden="true" data-running={busy ? 'true' : 'false'}
      className="rf-refresh-rabbit inline-flex h-5 w-7 shrink-0 items-center justify-center text-zinc-600 dark:text-zinc-300">
      <RunningRabbit size={26} running={busy} eyeColor="var(--rf-rabbit-eye-default)" />
    </span>
  );
}

function formatRelativeOrDate(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return formatDate(dateValue);

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 0) return formatDate(dateValue);
  if (diffSeconds < 60) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 172800) return 'Yesterday';
  return formatDate(dateValue);
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

function InboxMetricStrip({ items, selected, onSelect, ready, label }) {
  return (
    <section className="inbox-metrics min-w-0" aria-label={label}>
      <div className="rf-inbox-metric-surface min-w-0 max-w-full rounded-full">
        <div className="inbox-metric-scroll rounded-[inherit] py-1.5" role="region" aria-label={label} tabIndex={0}>
          <div className="inbox-metric-track" role="group" style={{ '--metric-count': items.length }}>
            {items.map(({ id, label: metricLabel, value, icon: MetricIcon, tone }) => {
              const filled = ready && value > 0;
              return <div key={id} className="inbox-metric-cell px-1.5">
                <button type="button" disabled={!ready} aria-pressed={selected === id} onClick={() => onSelect(id)}
                  className="inbox-metric-button flex min-h-10 w-full items-center gap-2.5 whitespace-nowrap rounded-full border-0 bg-transparent px-3 py-2 text-left shadow-none ring-0 hover:bg-transparent active:bg-transparent focus:bg-transparent dark:bg-transparent dark:hover:bg-transparent dark:active:bg-transparent dark:focus:bg-transparent xl:px-4">
                  <MetricIcon size={filled ? 18 : 16} className={filled ? ICON_TONE[tone] : READ_ICON_TONE}/>
                  <span className={cn('text-sm font-medium', filled ? 'text-zinc-900 dark:text-zinc-100' : muted)}>{metricLabel}</span>
                  <span className={cn('ml-auto text-right text-sm font-semibold tabular-nums xl:text-base', filled ? 'text-zinc-950 dark:text-white' : muted)}>{ready ? value : '—'}</span>
                </button>
              </div>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function RabbitBusy({ danger = false } = {}) {
  return <span aria-hidden="true" className={cn("inline-flex h-5 w-7 shrink-0 items-center justify-center", danger ? 'text-rose-600 dark:text-rose-400' : 'text-zinc-600 dark:text-zinc-300')}><RunningRabbit size={26} running eyeColor="var(--rf-rabbit-eye-default)" /></span>;
}

// Use the fields already available in the notification payload, never fetch per card.
const isUuid = value => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
function readable(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  const clean = String(value).trim();
  return clean && !isUuid(clean) ? clean : '';
}
function humanStatus(value) {
  const text = readable(value);
  return text ? text.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : '';
}
function exactTime(value, dateOnly = false) {
  if (!value || !Number.isFinite(Date.parse(value))) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return formatDate(value);
  return new Intl.DateTimeFormat('en-IN', dateOnly ? { dateStyle: 'medium' } : { dateStyle: 'medium', timeStyle: 'short', hour12: true }).format(new Date(value));
}
// Meeting notifications can contain a legacy human-readable schedule instead of structured metadata.
function meetingSchedule(item) {
  const m = item.metadata || {};
  const match = String(item.message || '').match(/^(.+?)\s*[—–]\s*(\d{4}-\d{2}-\d{2})\s*[•·]\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*[–—-]\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*$/);
  const heading = match?.[1] || '';
  const colon = heading.indexOf(':');
  const start = m.starts_at || m.start_time || m.scheduled_at || m.meeting_start_time || match?.[3];
  const end = m.ends_at || m.end_time || m.meeting_end_time || match?.[4];
  const date = m.meeting_date || m.scheduled_date || m.date || (String(start || '').match(/^\d{4}-\d{2}-\d{2}/)?.[0]) || match?.[2];
  const clock = value => {
    const t = String(value || '').match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (t) { const h=Number(t[1]), min=Number(t[2]); return h<24 && min<60 ? `${h%12||12}:${t[2]} ${h<12?'AM':'PM'}` : ''; }
    return value && Number.isFinite(Date.parse(value)) ? new Intl.DateTimeFormat('en-IN',{hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(value)).toUpperCase() : '';
  };
  const minutes = value => { const t=String(value||'').match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/); return t && Number(t[1])<24 && Number(t[2])<60 ? Number(t[1])*60+Number(t[2]) : NaN; };
  const delta = minutes(end)-minutes(start);
  const duration = Number.isFinite(delta) ? delta : start && end ? (Date.parse(end)-Date.parse(start))/60000 : NaN;
  const day = date && /^\d{4}-\d{2}-\d{2}$/.test(String(date)) ? new Date(date+'T00:00:00') : null;
  return { title:m.meeting_title || m.meeting_name || (colon>=0?heading.slice(colon+1).trim():heading), inviter:m.inviter_name || m.faculty_name || m.sender_name || (colon>=0?heading.slice(0,colon).trim():''), date:day && Number.isFinite(day.getTime()) ? new Intl.DateTimeFormat('en-IN',{weekday:'long',day:'2-digit',month:'short',year:'numeric'}).format(day) : '', start:clock(start), end:clock(end), duration:Number.isFinite(duration)&&duration>0?`${Math.round(duration)} minutes`:'', parsed:Boolean(match) };
}
// Format clock ranges in the collapsed preview without changing stored messages.
function notificationPreview(item) {
  const message = String(item.message || '');
  if (getNotificationStyle(item).category !== 'meetings') return message;
  const formatClock = (hour, minute) => {
    const h = Number(hour);
    return `${h % 12 || 12}:${minute} ${h < 12 ? 'AM' : 'PM'}`;
  };
  return message.replace(/\b([01]?\d|2[0-3]):([0-5]\d)\s*[–—-]\s*([01]?\d|2[0-3]):([0-5]\d)\b(?!\s*[AP]M)/gi,
    (_, h1, m1, h2, m2) => `${formatClock(h1, m1)} – ${formatClock(h2, m2)}`);
}
function getNotificationDetails(item, joinRow, userId) {
  const m = item.metadata || {};
  const category = getNotificationStyle(item).category;
  const rows = [];
  const add = (label, ...values) => {
    const value = values.map(readable).find(Boolean);
    if (value) rows.push({label, value});
  };
  const meeting = category === 'meetings' ? meetingSchedule(item) : null;
  if (meeting) {
    add('Meeting', meeting.title);
    add(/cancel|reschedul|updated|completed/i.test(String(m.event || '') + ' ' + String(item.title || '')) ? 'Updated by' : 'Invited by', meeting.inviter, m.actor_name);
    add('Meeting date', meeting.date);
    add('Start time', meeting.start);
    add('End time', meeting.end);
    add('Duration', meeting.duration);
  }
  if (!meeting) add('Updated by', m.actor_name, m.faculty_name, m.sender_name, m.inviter_name, m.actor?.full_name);
  add('Project', m.project_title, m.project_name, m.project?.title, joinRow?.project?.title);
  add('Project code', m.project_code, m.project?.project_code, joinRow?.project?.project_code);
  add('Team member', m.member_name, m.member_full_name, m.member?.full_name, m.removed_member_name, m.added_member_name);
  add('Role', humanStatus(m.member_role || m.role));
  add('Task', m.task_title, m.task_name, m.task?.title, category === 'tasks' && !/^(milestone|module)_/.test(String(m.event || '')) ? m.item_title : '');
  add('Group', m.group_name, m.group_title, m.submission_group_name);
  add('Milestone', m.milestone_title, m.milestone_name, category === 'tasks' && String(m.event || '').startsWith('milestone_') ? m.item_title : '');
  add('Module', m.module_title, m.module_name, category === 'tasks' && String(m.event || '').startsWith('module_') ? m.item_title : '');
  if (!meeting) add('Meeting', m.meeting_title, m.meeting_name);
  add('Requested by', m.requester_name, m.student_name, joinRow?.requester?.full_name, joinRow?.student?.full_name);
  add('Project owner', m.owner_name, joinRow?.owner?.full_name);
  if (!meeting && (category !== 'invitations' || readable(m.inviter_name) !== rows.find(row=>row.label==='Updated by')?.value)) add('Invited by', m.inviter_name, m.inviter?.full_name);
  add('Invitee', m.invitee_name, m.invitee?.full_name);
  add('Responded on', exactTime(m.responded_at || joinRow?.responded_at));
  add('Requested on', exactTime(joinRow?.created_at || m.requested_at));
  add('Assigned to', m.assignee_name, m.assigned_to_name, m.new_assignee_name, m.assigned_to && String(m.assigned_to) === String(userId) ? 'You' : '');
  add('Deadline', exactTime(m.due_date || m.deadline || m.submission_deadline));
  if (!meeting) add('Meeting time', exactTime(m.scheduled_at || m.starts_at || m.start_time));
  add('Expires', exactTime(m.expires_at));
  add('Previous meeting time', exactTime(m.previous_scheduled_at || m.old_scheduled_at));
  if (!meeting) add('Meeting end', exactTime(m.ends_at || m.end_time));
  add('Location', m.meeting_location, m.location, m.venue);
  add('Agenda', m.agenda, m.meeting_agenda);
  add('Description', m.description, m.task_description);
  add('Registration number', m.registration_number, joinRow?.requester?.registration_number);
  add('Branch', m.branch, joinRow?.requester?.branch);
  add('Semester', m.semester, joinRow?.requester?.semester);
  add('Feedback', m.feedback, m.review_feedback, m.remarks);
  add('Reason', m.reason, m.rejection_reason, m.cancellation_reason);
  add('Revision', m.revision);
  add('Priority', humanStatus(m.priority));
  add('Status', humanStatus(category === 'invitations' ? getInvitationStatus(item) : category === 'join-requests' ? joinRequestStatus(item) : m.status || m.decision));
  const changes = [];
  const fields = {status:'Status', priority:'Priority', due_date:'Deadline', planned_date:'Planned date', title:'Title', description:'Description', estimated_effort:'Estimated effort', actual_effort:'Actual effort', assigned_to:'Assignee'};
  for (const [key,label] of Object.entries(fields)) {
    const change = m.changes?.[key];
    if (!change || typeof change !== 'object' || !('from' in change) || !('to' in change)) continue;
    const value = (raw, before) => {
      if (key === 'assigned_to') {
        if (raw == null || raw === '') return 'Unassigned';
        const named = before
          ? [m.previous_assignee_name, m.old_assignee_name, m.previous_assignee?.full_name, change.from_name, change.old_name]
          : [m.new_assignee_name, m.assignee_name, m.assigned_to_name, m.new_assignee?.full_name, change.to_name, change.new_name];
        return (userId && String(raw) === String(userId) ? 'You' : '')
          || named.map(readable).find(Boolean)
          || (m.actor_id && String(raw) === String(m.actor_id) ? readable(m.actor_name) : '')
          || readable(raw?.full_name || raw?.name || raw) || 'Team member';
      }
      if (raw == null || raw === '') return 'Not set';
      if (key === 'due_date' || key === 'planned_date') return exactTime(raw) || readable(raw);
      return key === 'status' || key === 'priority' ? humanStatus(raw) : readable(raw);
    };
    const before = value(change.from,true), after = value(change.to,false);
    if (key === 'assigned_to' && before === 'Team member' && after === 'Team member') {
      if (JSON.stringify(change.from) !== JSON.stringify(change.to)) changes.push({label,summary:'Reassigned to another team member',note:'Member names not included in this notification'});
    } else if (before && after && (before !== after || (key === 'assigned_to' && JSON.stringify(change.from) !== JSON.stringify(change.to)))) {
      changes.push({label,before,after});
    }
  }
  if (!changes.some(c => c.label === 'Assignee') && (readable(m.previous_assignee_name) || readable(m.new_assignee_name))) {
    const before = readable(m.previous_assignee_name), after = readable(m.new_assignee_name);
    if (before && after && before !== after) changes.push({label:'Assignee',before,after});
  }
  if (!changes.some(c => c.label === 'Status') && readable(m.status_before) && readable(m.status_after) && m.status_before !== m.status_after) {
    changes.push({label:'Status',before:humanStatus(m.status_before),after:humanStatus(m.status_after)});
  }
  return {rows, changes, received:exactTime(item.created_at)};
}

function AnimatedNotifications({ children, view }) {
  const ref = useRef(null);
  const previous = useRef(new Map());
  useLayoutEffect(() => {
    const nodes = Array.from(ref.current?.children || []);
    const next = new Map(nodes.map(node=>[node.dataset.notificationId,{x:node.offsetLeft,y:node.offsetTop}]));
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const node of nodes) {
        const old = previous.current.get(node.dataset.notificationId);
        const current = next.get(node.dataset.notificationId);
        const dx = old ? old.x-current.x : 0, dy = old ? old.y-current.y : 0;
        if ((dx || dy) && typeof node.animate === 'function') node.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration:230,easing:'cubic-bezier(.2,.75,.25,1)'});
      }
    }
    previous.current = next;
  });
  return <ul ref={ref} data-view={view} className="rf-notification-collection relative">{children}</ul>;
}
function changeTone(label, value) {
  if (label !== 'Status' && label !== 'Priority') return BADGE_TONE.sky;
  const v = String(value).toLowerCase();
  if (['completed','done','approved','accepted','active'].includes(v)) return BADGE_TONE.emerald;
  if (['blocked','rejected','declined','cancelled','expired','urgent'].includes(v)) return BADGE_TONE.rose;
  if (['pending','planned','high','waiting','changes requested'].includes(v)) return BADGE_TONE.amber;
  if (['in progress','medium'].includes(v)) return BADGE_TONE.sky;
  return BADGE_TONE.slate;
}
// Inline semantic glyphs: no additional image requests or dependencies.
const detailGlyphs = {
  person: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM3 22v-2a9 9 0 0 1 18 0v2Z',
  calendar: 'M5 2h2v3h10V2h2v3h3v17H2V5h3V2ZM4 10v10h16V10H4Zm3 3h3v3H7Zm7 0h3v3h-3Z',
  flag: 'M4 2h2v20H4V2Zm4 1h13l-4 6 4 6H8V3Z',
  text: 'M4 3h16v3H4Zm0 6h16v2H4Zm0 5h16v2H4Zm0 5h10v2H4Z',
  pin: 'M12 2a8 8 0 0 0-8 8c0 6 8 12 8 12s8-6 8-12a8 8 0 0 0-8-8Zm0 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z',
  arrow: 'M3 11h14l-5-5 2-2 8 8-8 8-2-2 5-5H3Z',
  hash: 'M8 2h2L9 8h6l1-6h2l-1 6h5v2h-5l-1 5h5v2h-5l-1 5h-2l1-5H8l-1 5H5l1-5H2v-2h4l1-5H3V8h4Zm1 8-1 5h6l1-5Z',
  academic: 'M12 2 1 7l11 5 9-4.1V15h2V7L12 2ZM5 11v5c0 2.4 3.1 4 7 4s7-1.6 7-4v-5l-7 3.2L5 11Z',
  layers: 'M12 2 2 7l10 5 10-5-10-5ZM2 11v2l10 5 10-5v-2l-10 5-10-5ZM2 17v2l10 5 10-5v-2l-10 5-10-5Z',
  task: 'M6 3h12a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm4.5 13 6.5-6.5-1.4-1.4-5.1 5.1-2.1-2.1L7 12.5l3.5 3.5Z',
};
// Keep field icon colors semantic and consistent in both themes.
function detailTone(label, value) {
  const name = String(label || '').toLowerCase();
  const status = String(value || '').trim().toLowerCase().replace(/[_-]+/g,' ');
  if (/status|priority/.test(name)) {
    if (/^(approved|accepted|completed|done|active|resolved|success|low)$/.test(status)) return 'emerald';
    if (/^(rejected|declined|blocked|cancelled|canceled|failed|expired|urgent|critical|high)$/.test(status)) return 'rose';
    if (/^(in progress|ongoing|medium|scheduled)$/.test(status)) return 'sky';
    return 'amber';
  }
  if (/deadline|expires/.test(name)) return 'orange';
  if (/date|time|duration|received on|responded on|requested on|meeting end/.test(name)) return 'sky';
  if (/owner|role/.test(name)) return 'amber';
  if (/requested by|invited by|updated by/.test(name)) return 'violet';
  if (/assignee|assigned to|invitee|member/.test(name)) return 'emerald';
  if (/registration number|code|revision/.test(name)) return 'violet';
  if (/branch/.test(name)) return 'orange';
  if (/semester/.test(name)) return 'emerald';
  if (/project/.test(name)) return 'amber';
  if (/group|module/.test(name)) return 'violet';
  if (/task|milestone/.test(name)) return 'emerald';
  if (/meeting/.test(name)) return 'sky';
  if (/location/.test(name)) return 'rose';
  if (/feedback/.test(name)) return 'emerald';
  if (/reason/.test(name)) return 'orange';
  if (/agenda|description|title/.test(name)) return 'violet';
  return 'slate';
}
function DetailGlyph({ label, value, size = 17, className }) {
  const toneClass = className || ICON_TONE[detailTone(label, value)] || ICON_TONE.slate;
  if (/start time|end time|duration|received on/i.test(label)) return <Clock size={size} className={toneClass}/>;
  const key = /assignee|assigned to|updated by|requested by|owner|invited by|invitee|member|role/i.test(label) ? 'person'
    : /date|deadline|time|expires|received on|responded on|requested on|meeting end/i.test(label) ? 'calendar'
    : /priority|status/i.test(label) ? 'flag'
    : /location/i.test(label) ? 'pin'
    : /branch/i.test(label) ? 'academic'
    : /semester/i.test(label) ? 'layers'
    : /code|revision|registration number/i.test(label) ? 'hash'
    : /task|milestone/i.test(label) ? 'task'
    : label === 'arrow' ? 'arrow' : null;
  if (!key) {
    const Glyph = /project|module/i.test(label) ? FolderOpen : /group/i.test(label) ? Users : /meeting/i.test(label) ? MeetingIcon : /effort/i.test(label) ? Clock : null;
    if (Glyph) return <Glyph size={size} className={toneClass}/>;
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={cn('shrink-0',toneClass)}><path fillRule="evenodd" d={detailGlyphs[key || 'text']}/></svg>;
}
function NotificationDetails({ item, joinRow, userId, allDetails = false }) {
  const {rows, changes, received} = getNotificationDetails(item, joinRow, userId);
  const [open,setOpen] = useState(false);
  const id = useId();
  const visible = allDetails ? rows : rows.slice(0, 4);
  const remaining = allDetails ? [] : rows.slice(4);
  if (!rows.length && !changes.length && !received) return null;
  const content = (list) => list.map(({label,value}) => <div key={label} className={cn('rf-detail-field min-w-0 grid gap-1.5 py-2',String(value).length>90&&'rf-detail-field-wide')}>
    <dt className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400"><DetailGlyph label={label} value={value} size={17}/>{label}</dt><dd className="rf-detail-value whitespace-pre-wrap break-words text-sm font-semibold leading-5 text-zinc-800 dark:text-zinc-200">{value}</dd>
  </div>);
  const actor = visible.find(row => row.label === 'Updated by');
  const fields = visible.filter(row => row.label !== 'Updated by');
  return <div className="rf-notification-detail-panel mt-3 min-w-0 border-t border-zinc-100 pt-3 dark:border-zinc-800 sm:pt-4">
    {actor && <div className="flex items-center gap-3 py-1">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-50 dark:bg-violet-500/10"><DetailGlyph label="Updated by" size={18}/></span>
      <div className="min-w-0"><p className="text-xs text-zinc-500 dark:text-zinc-400">Updated by</p><p className="break-words text-sm font-semibold text-zinc-950 dark:text-white">{actor.value}</p></div>
    </div>}
    {fields.length > 0 && <dl className={cn('rf-detail-grid',actor && 'mt-2')}>{content(fields)}</dl>}
    {changes.length > 0 && <div className={cn('min-w-0', visible.length && 'mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800')}>
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200"><Activity size={16} className={ICON_TONE.sky}/> Change history <span className="ml-auto text-xs font-medium text-zinc-500 dark:text-zinc-400">{changes.length} {changes.length === 1 ? 'change' : 'changes'}</span></div>
      <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {changes.map(({label,before,after,summary,note}) => <div key={label} className="min-w-0 py-3 first:pt-0 last:pb-0">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 sm:text-sm"><DetailGlyph label={label} value={after} size={16}/>{label}</p>
          {summary ? <div className="min-w-0"><p className="break-words text-sm font-medium text-sky-700 dark:text-sky-300">{summary}</p>{note && <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{note}</p>}</div> : <div className="rf-change-comparison">
            <div className="min-w-0">
              <p className="mb-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">{label === 'Assignee' ? 'Previous assignee' : 'Previous value'}</p>
              <div className="flex min-w-0 items-center gap-2.5"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300"><DetailGlyph label={label} value={before} className={ICON_TONE.slate}/></span><p className="min-w-0 whitespace-pre-wrap break-words text-sm font-semibold text-zinc-700 dark:text-zinc-200">{before}</p></div>
            </div>
            <span aria-label="changed to" className="rf-change-arrow flex h-8 w-8 shrink-0 items-center justify-center self-center rounded-full text-zinc-400 dark:text-zinc-500"><DetailGlyph label="arrow" size={18}/></span>
            <div className="min-w-0">
              <p className="mb-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">{label === 'Assignee' ? 'New assignee' : 'Updated value'}</p>
              <div className="flex min-w-0 items-center gap-2.5"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-50 dark:bg-sky-500/10"><DetailGlyph label={label} value={after}/></span><p className={cn('min-w-0 whitespace-pre-wrap break-words text-sm font-semibold',changeTone(label,after).split(' ').filter(token => !token.includes('bg-')).join(' '))}>{after}</p></div>
            </div>
          </div>}
        </div>)}
      </div>
    </div>}
    {allDetails && received && <div className={cn("flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400",(visible.length>0||changes.length>0)&&"mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800")}><Clock size={14} className={ICON_TONE.sky}/><span>Received on <strong className="font-medium text-zinc-700 dark:text-zinc-200">{received}</strong></span></div>}
    {!allDetails && (remaining.length > 0 || received) && <>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(v=>!v)}
        className={cn(secondaryButton, 'min-h-8 gap-1.5 px-3 py-1 text-xs', (visible.length > 0 || changes.length > 0) && 'mt-2.5')}>
        {open ? 'Less details' : 'More details'} <ChevronDown size={13} className={cn('transition-transform duration-200',open && 'rotate-180')} />
      </button>
      <div id={id} className="rf-inbox-collapse" data-open={open} aria-hidden={!open}><div ref={el=>{if(el)el.inert=!open;}}>
        <dl className="rf-detail-grid mt-2 border-t border-zinc-200/70 pt-2.5 dark:border-zinc-700/60">
          {content(remaining)}
          {received && content([{label:'Received on',value:received}])}
        </dl>
      </div></div>
    </>}
  </div>;
}

function NotificationViewSwitch({ view, onChange }) {
  return <div role="group" aria-label="Notification view" className="rf-view-switch">
    {[['list',ListViewIcon,'List view','List'],['cards',CardViewIcon,'Card view','Cards']].map(([value,Icon,label,short])=>
      <button key={value} type="button" title={label} aria-label={label} aria-pressed={view===value} onClick={()=>onChange(value)}
        className={cn('rf-inbox-action inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors',view===value?'text-zinc-950 dark:text-white':'text-zinc-500 dark:text-zinc-400')}>
        <Icon size={15} className={view===value?ICON_TONE.slate:READ_ICON_TONE}/><span className="hidden md:inline">{short}</span>
      </button>
    )}
  </div>;
}

function CompactNotification({ item, style, unread, actions, decisions, joinRow, userId }) {
  const [expanded,setExpanded] = useState(false);
  const detailsId = useId();
  const title = item.title || style.label;
  const NotificationIcon = style.icon;
  const toggle = () => setExpanded(v=>!v);
  return <li data-notification-id={item.id} data-expanded={expanded?'true':'false'} className="rf-inbox-item rf-notification-row min-w-0">
    <div className="rf-notification-row-top">
      <button type="button" aria-expanded={expanded} aria-controls={detailsId} aria-label={(expanded?'Collapse ':'Expand ')+title} onClick={toggle} className="rf-notification-row-main rf-row-summary-toggle">
        <span className={cn('rf-list-icon inline-flex shrink-0 items-center justify-center rounded-full',BADGE_TONE[style.tone] || BADGE_TONE.slate)}>
          <NotificationIcon size={19} className={ICON_TONE[style.tone] || ICON_TONE.slate}/>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-start gap-1.5 text-sm font-semibold leading-5 text-zinc-950 dark:text-white sm:text-base">
            {unread && <span aria-label="Unread" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500"/>}
            <span className="rf-row-summary-title min-w-0">{title}</span>
          </span>
          {item.message && <span title={notificationPreview(item)} className="rf-list-preview mt-0.5 block text-xs leading-5 text-zinc-500 dark:text-zinc-400 sm:text-sm">{notificationPreview(item)}</span>}
        </span>
      </button>
      <div className="rf-notification-row-meta">
        <span className={cn('inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-4 sm:text-xs',BADGE_TONE[style.tone] || BADGE_TONE.slate)}>
          <NotificationIcon size={12} className={ICON_TONE[style.tone] || ICON_TONE.slate}/>{style.label}
        </span>
        <span title={exactTime(item.created_at)||formatDate(item.created_at)} className={cn('inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs',muted)}>
          <Clock size={13} className={READ_ICON_TONE}/>{formatRelativeOrDate(item.created_at)}
        </span>
      </div>
      <div className="rf-notification-row-actions">
        {actions}
        <button type="button" aria-label={expanded?'Hide notification details':'Show notification details'} title={expanded?'Hide details':'Show details'} aria-expanded={expanded} aria-controls={detailsId}
          onClick={toggle} className={cn(secondaryButton,'rf-row-details-button shrink-0')}>
          <ChevronDown size={17} className={cn('transition-transform duration-300',expanded && 'rotate-180')}/>
        </button>
      </div>
    </div>
    {decisions}
    <div id={detailsId} className="rf-inbox-collapse" data-open={expanded} aria-hidden={!expanded}>
      <div ref={el=>{if(el)el.inert=!expanded;}}>
        <div className="rf-row-expanded-content mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <h4 className="rf-detail-value text-sm font-semibold leading-5 text-zinc-900 dark:text-zinc-100">{title}</h4>
          {item.message && !(getNotificationStyle(item).category === 'meetings' && meetingSchedule(item).parsed) && <p className="rf-row-message mt-1 text-sm leading-6 text-zinc-700 dark:text-zinc-200">{notificationPreview(item)}</p>}
          <NotificationDetails item={item} joinRow={joinRow} userId={userId} allDetails/>
        </div>
      </div>
    </div>
  </li>;
}

const NOTIFICATION_BATCH_SIZE = 6;
const NOTIFICATION_REVEAL_MS = 360;

function ExpandableNotificationCard({ item, style, unread, actions, decisions, joinRow, userId }) {
  const [expanded,setExpanded] = useState(false);
  const detailsId = useId();
  const title = item.title || style.label;
  const NotificationIcon = style.icon;
  const toggle = () => setExpanded(v=>!v);
  return <li data-notification-id={item.id} className={cn(card,'rf-inbox-item rf-notification-card relative w-full min-w-0 p-4 sm:p-5')}>
    <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
      <button type="button" aria-expanded={expanded} aria-controls={detailsId} aria-label={(expanded?'Collapse ':'Expand ')+title} onClick={toggle} className="rf-card-summary-toggle">
        <span className={cn('inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full',BADGE_TONE[style.tone]||BADGE_TONE.slate)}>
          <NotificationIcon size={19} className={ICON_TONE[style.tone]||ICON_TONE.slate}/>
        </span>
        <span className="min-w-0 flex-1">
          <span className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',BADGE_TONE[style.tone]||BADGE_TONE.slate)}>{style.label}</span>
            {unread&&<span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-300"><Circle size={6} className={ICON_TONE.violet}/>Unread</span>}
          </span>
          <span className="rf-row-summary-title block text-base font-semibold leading-6 text-zinc-950 dark:text-white">{title}</span>
          {item.message&&<span className={cn('rf-card-preview mt-1 block text-sm leading-6',muted)}>{notificationPreview(item)}</span>}
          <span title={exactTime(item.created_at)||formatDate(item.created_at)} className={cn('mt-2 inline-flex items-center gap-1.5 text-xs',muted)}><Clock size={13} className={READ_ICON_TONE}/>{formatRelativeOrDate(item.created_at)}</span>
        </span>
      </button>
      <button type="button" aria-expanded={expanded} aria-controls={detailsId} aria-label={expanded?'Hide notification details':'Show notification details'} title={expanded?'Hide details':'Show details'} onClick={toggle} className={cn(secondaryButton,'rf-card-expand')}>
        <ChevronDown size={17} className={cn('transition-transform duration-300',expanded&&'rotate-180')}/>
      </button>
    </div>
    <div id={detailsId} className="rf-inbox-collapse" data-open={expanded} aria-hidden={!expanded}>
      <div ref={el=>{if(el)el.inert=!expanded;}}>
        <div className="mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <h4 className="rf-detail-value text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h4>
          {item.message && !(getNotificationStyle(item).category === 'meetings' && meetingSchedule(item).parsed) && <p className="rf-row-message mt-1 text-sm leading-6 text-zinc-700 dark:text-zinc-200">{notificationPreview(item)}</p>}
          <NotificationDetails item={item} joinRow={joinRow} userId={userId} allDetails/>
        </div>
      </div>
    </div>
    {decisions}
    <div className="rf-card-footer"><div className="rf-notification-row-actions !ml-0 border-t border-zinc-100 pt-3 dark:border-zinc-700/60">{actions}</div></div>
  </li>;
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

export default function NotificationsPage() {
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

  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [deletingItemId, setDeletingItemId] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  // Mobile uses compact list permanently; keep desktop preference separately.
  const [desktopViewMode,setDesktopViewMode] = useState('list');
  const [isMobileView,setIsMobileView] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );
  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobileView(media.matches);
    update();
    if (media.addEventListener) {
      media.addEventListener('change', update);
      return () => media.removeEventListener('change', update);
    }
    media.addListener(update);
    return () => media.removeListener(update);
  }, []);
  const viewMode = isMobileView ? 'list' : desktopViewMode;
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const filterRef = useRef(null);
  useEffect(() => {
    if (!filterDrawerOpen) return undefined;
    const dismiss = (event) => {
      if (!filterRef.current?.contains(event.target)) setFilterDrawerOpen(false);
    };
    const keyboard = (event) => {
      if (event.key === 'Escape') setFilterDrawerOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', keyboard);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', keyboard);
    };
  }, [filterDrawerOpen]);

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.listNotifications(false),
    staleTime: 30_000,
    refetchInterval: false,
  });

  const items = useMemo(
    () => (Array.isArray(data?.notifications) ? data.notifications : []),
    [data],
  );

  const requests = useProjectJoinRequests(user?.id, items, items.some(joinRequestEvent));
  const requestMap = useMemo(() => new Map(requests.received.map(row => [String(row.id),row])), [requests.received]);
  const requestDetailsMap = useMemo(() => new Map([...(requests.sent || []), ...(requests.received || [])].map(row => [String(row.id),row])), [requests.sent, requests.received]);
  const unreadCount = useMemo(
    () => items.filter((item) => !item.is_read).length,
    [items],
  );
  const readCount = items.length - unreadCount;

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const item of items) {
      const key = getNotificationStyle(item).category;
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [items]);
  const invitationCount = categoryCounts.invitations || 0;
  const projectActivityCount = (categoryCounts.projects || 0) + (categoryCounts.meetings || 0);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeFilter === 'unread' && item.is_read) return false;
      if (activeFilter === 'read' && !item.is_read) return false;
      const style = getNotificationStyle(item);
      if (activeFilter === 'project-activity' && !['projects', 'meetings'].includes(style.category)) return false;
      if (!['all', 'unread', 'read', 'project-activity'].includes(activeFilter) && activeFilter !== style.category) return false;
      if (!query) return true;
      const {rows,changes} = getNotificationDetails(item, requestDetailsMap.get(String(item.metadata?.join_request_id)), user?.id);
      return [item.title, item.message, style.label, ...rows.map(r=>r.value), ...changes.flatMap(c=>[c.label,c.before,c.after,c.summary,c.note])]
        .some(value => String(value || '').toLowerCase().includes(query));
    });
  }, [items, activeFilter, searchQuery, requestDetailsMap, user?.id]);

  // Reveal in batches from the existing cached result, without network requests.
  const [visibleCount,setVisibleCount] = useState(NOTIFICATION_BATCH_SIZE);
  const [revealing,setRevealing] = useState(false);
  const [collapsing,setCollapsing] = useState(false);
  const revealTimer = useRef(null);
  const paginationRef = useRef(null);
  const visibleItems = filteredItems.slice(0,visibleCount);
  const remainingCount = Math.max(0,filteredItems.length-visibleItems.length);
  const canShowLess = visibleItems.length > NOTIFICATION_BATCH_SIZE;

  useEffect(() => {
    setVisibleCount(NOTIFICATION_BATCH_SIZE);
    setRevealing(false);
    setCollapsing(false);
    return () => {
      if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
      revealTimer.current = null;
    };
  },[activeFilter,searchQuery,user?.id]);

  const showMoreNotifications = () => {
    if (revealTimer.current !== null || remainingCount === 0) return;
    setRevealing(true);
    // Short local reveal transition so the requested rabbit is visible.
    revealTimer.current = window.setTimeout(() => {
      revealTimer.current = null;
      setVisibleCount(count=>count+NOTIFICATION_BATCH_SIZE);
      setRevealing(false);
    }, NOTIFICATION_REVEAL_MS);
  };

  const showLessNotifications = () => {
    if (revealTimer.current !== null) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finish = () => {
      revealTimer.current = null;
      setVisibleCount(NOTIFICATION_BATCH_SIZE);
      setCollapsing(false);
      window.requestAnimationFrame(() => {
        const el = paginationRef.current;
        if (!el) return;
        el.querySelector('button')?.focus({preventScroll:true});
        el.scrollIntoView({block:'nearest',behavior:reducedMotion?'auto':'smooth'});
      });
    };
    if (reducedMotion) { finish(); return; }
    setCollapsing(true);
    revealTimer.current = window.setTimeout(finish, 200);
  };

  const [manualRefreshing, setManualRefreshing] = useState(false);
  const refreshLock = useRef(false);
  const refreshNotifications = async () => {
    if (refreshLock.current) return;
    refreshLock.current = true;
    setManualRefreshing(true);
    const started = Date.now();
    try {
      const result = await refetch({ cancelRefetch: false });
      const joinResult = !result.error && items.some(joinRequestEvent) ? await requests.query.refetch({ cancelRefetch: false }) : null;
      if (result.error || joinResult?.error) throw result.error || joinResult.error;
      toast.success('Notifications refreshed');
      return result;
    } catch (error) {
      toast.error(error?.message || 'Could not refresh notifications');
    } finally {
      const remaining = Math.max(0, 450 - (Date.now() - started));
      if (remaining) await new Promise(resolve => setTimeout(resolve, remaining));
      refreshLock.current = false;
      setManualRefreshing(false);
    }
  };
  const refreshing = manualRefreshing || (isFetching && !isLoading) || (requests.query.isFetching && !requests.query.isLoading);

  const updateNotificationCache = (transform) => {
    queryClient.setQueryData(['notifications'], old => (
      old && Array.isArray(old.notifications)
        ? { ...old, notifications: transform(old.notifications) }
        : old
    ));
  };
  const cancelNotificationFetch = () => queryClient.cancelQueries({ queryKey: ['notifications'] });

  const markRead = useMutation({
    mutationFn: (id) => api.markNotificationRead(id),
    onMutate: cancelNotificationFetch,
    onSuccess: (_result, id) => {
      updateNotificationCache(list => list.map(item => item.id === id ? { ...item, is_read: true } : item));
      toast.success('Marked as read');
    },
    onError: error => toast.error(error?.message || 'Unable to mark as read'),
  });

  const markAllRead = useMutation({
    mutationFn: () => api.markAllNotificationsRead(),
    onMutate: cancelNotificationFetch,
    onSuccess: () => {
      updateNotificationCache(list => list.map(item => ({ ...item, is_read: true })));
      toast.success('All notifications marked as read');
    },
    onError: error => toast.error(error?.message || 'Unable to mark all as read'),
  });

  const respondToInvitation = useMutation({
    mutationFn: ({ invitationId, accept }) => {
      if (!invitationId) {
        throw new Error(
          'Invitation ID nahi mila. Page refresh karke dobara try karein.',
        );
      }

      return accept
        ? api.acceptInvitation(invitationId)
        : api.declineInvitation(invitationId);
    },

    onMutate: cancelNotificationFetch,
    onError: error => toast.error(error?.message || 'Unable to respond to invitation'),
    onSuccess: async (_result, { invitationId, accept }) => {
      updateNotificationCache(list => list.map(item => item.type === 'invitation' && String(item.metadata?.invitation_id) === String(invitationId)
        ? { ...item, metadata: { ...item.metadata, invitation_status: accept ? 'accepted' : 'declined' } } : item));
      toast.success(accept ? 'Invitation accepted' : 'Invitation declined');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
        queryClient.invalidateQueries({ queryKey: ['projects'] }),
        queryClient.invalidateQueries({ queryKey: ['project-members'] }),
        queryClient.invalidateQueries({ queryKey: ['invitations'] }),
      ]);
    },
  });

  const deleteNotification = useMutation({
    mutationFn: (id) => api.deleteNotification(id),
    onMutate: async (id) => {
      setDeletingItemId(id);
      await cancelNotificationFetch();
    },
    onSettled: () => setDeletingItemId(null),
    onSuccess: (_result, id) => {
      updateNotificationCache(list => list.filter(item => item.id !== id));
      toast.success('Notification deleted');
    },
    onError: error => toast.error(error?.message || 'Unable to delete notification'),
  });

  const deleteAllNotifications = useMutation({
    mutationFn: () => api.deleteAllNotifications(),
    onMutate: cancelNotificationFetch,
    onSuccess: () => {
      updateNotificationCache(() => []);
      toast.success('All notifications deleted');
    },
    onError: error => toast.error(error?.message || 'Unable to delete notifications'),
  });

  const anyDeletePending =
    deleteNotification.isPending || deleteAllNotifications.isPending;

  const hasLoadError = Boolean(error) && !data;
  const dash = isLoading || hasLoadError;

  const filterOptions = [
    { id: 'all', label: 'All notifications', count: items.length, icon: Bell, tone: 'sky' },
    { id: 'unread', label: 'Unread', count: unreadCount, icon: NotificationUnread, tone: 'violet' },
    { id: 'read', label: 'Read', count: readCount, icon: NotificationRead, tone: 'slate' },
    { id: 'invitations', label: 'Invitations', count: invitationCount, icon: InvitationIcon, tone: 'violet' },
    { id: 'join-requests', label: 'Join requests', count: categoryCounts['join-requests'] || 0, icon: InvitationIcon, tone: 'amber' },
    { id: 'groups', label: 'Submission groups', count: categoryCounts.groups || 0, icon: Users, tone: 'violet' },
    { id: 'projects', label: 'Projects', count: categoryCounts.projects || 0, icon: FolderOpen, tone: 'sky' },
    { id: 'meetings', label: 'Meetings', count: categoryCounts.meetings || 0, icon: MeetingIcon, tone: 'sky' },
    { id: 'reviews', label: 'Faculty reviews', count: categoryCounts.reviews || 0, icon: NotificationUnread, tone: 'emerald' },
    { id: 'tasks', label: 'Tasks & milestones', count: categoryCounts.tasks || 0, icon: Activity, tone: 'amber' },
    { id: 'general', label: 'General', count: categoryCounts.general || 0, icon: Bell, tone: 'slate' },
    { id: 'project-activity', label: 'Projects & meetings', count: projectActivityCount, icon: ProjectMeetings, tone: 'sky' },
  ];

  const activeFilterOption =
    filterOptions.find((opt) => opt.id === activeFilter) || filterOptions[0];

  return (
    <div
      ref={pageRef}
      className="notifications-page w-full min-w-0 space-y-3.5 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-10"
    >
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Notifications', icon: Bell }]} />
      </div>

      {!isLoading && (<>
      {/* Header Section */}
      <section className={cn(card, 'min-h-[80px] px-4 py-3.5 sm:px-5')}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className={cn(iconBox, 'h-11 w-11')}>
              <Bell
                aria-hidden="true"
                size={19}
                className={unreadCount > 0 ? ICON_TONE.violet : ICON_TONE.slate}
              />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white lg:text-2xl">
                  Notifications
                </h1>
                {unreadCount > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                    <Circle size={6} className={cn('fill-current', ICON_TONE.violet)} />
                    <span>{unreadCount} unread</span>
                  </span>
                ) : (
                  !dash &&
                  items.length > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      <NotificationRead size={12} className={READ_ICON_TONE} />
                      <span>All caught up</span>
                    </span>
                  )
                )}
              </div>

              <p className={cn('mt-0.5 text-sm leading-5', muted)}>
                Keep track of project updates, invitations, submissions and team activity.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={refreshNotifications}
              disabled={refreshing || requests.decision.isPending || anyDeletePending || markRead.isPending || markAllRead.isPending || respondToInvitation.isPending}
              aria-busy={refreshing}
              className={cn(refreshButton, 'min-h-10 w-full whitespace-nowrap px-3.5 sm:w-auto sm:min-w-[148px]', refreshing && 'disabled:opacity-100 disabled:cursor-wait')}
            >
              <RefreshGlyph busy={refreshing} />
              <span>{refreshing ? 'Refreshing…' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={() => deleteAllNotifications.mutate()}
              disabled={items.length === 0 || requests.decision.isPending || anyDeletePending || respondToInvitation.isPending || markAllRead.isPending || markRead.isPending}
              aria-busy={deleteAllNotifications.isPending}
              className={cn(dangerButton, 'min-h-10 w-full px-3.5 sm:w-auto', deleteAllNotifications.isPending && 'disabled:opacity-100 disabled:cursor-wait')}
            >
              {deleteAllNotifications.isPending ? (
                <RabbitBusy danger />
              ) : (
                <Trash2 size={15} className={ICON_TONE.red} />
              )}
              <span>{deleteAllNotifications.isPending ? 'Deleting...' : 'Delete all'}</span>
            </button>

            {(unreadCount > 0 || markAllRead.isPending) && (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                disabled={markAllRead.isPending || markRead.isPending || anyDeletePending || respondToInvitation.isPending || requests.decision.isPending}
                aria-busy={markAllRead.isPending}
                className={cn(successButton, 'col-span-2 min-h-10 w-full px-3.5 sm:col-span-1 sm:w-auto')}
              >
                {markAllRead.isPending ? (
                  <RabbitBusy />
                ) : (
                  <NotificationRead size={15} className={ICON_TONE.emerald} />
                )}
                <span>{markAllRead.isPending ? 'Marking…' : 'Mark all read'}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <InboxMetricStrip label="Notification summary" selected={activeFilter} onSelect={(id) => {
        setActiveFilter(id);
        requestAnimationFrame(() => {
          const target = pageRef.current?.querySelector('#notifications-results');
          target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        });
      }} ready={!dash} items={[
        { id: 'all', label: 'All notifications', value: items.length, icon: Bell, tone: 'sky' },
        { id: 'unread', label: 'Unread', value: unreadCount, icon: NotificationUnread, tone: 'violet' },
        { id: 'read', label: 'Read', value: readCount, icon: NotificationRead, tone: 'emerald' },
        { id: 'invitations', label: 'Invitations', value: invitationCount, icon: InvitationIcon, tone: 'amber' },
        { id: 'project-activity', label: 'Projects & meetings', value: projectActivityCount, icon: ProjectMeetings, tone: 'sky' },
      ]}/>

      </>)}

      {/* Load error */}
      {hasLoadError && !isLoading && (
        <section
          className={cn(
            card,
            'flex flex-col items-center px-5 py-12 text-center',
          )}
        >
          <div className={cn(iconBox, 'h-14 w-14')}>
            <AlertCircle size={24} className={ICON_TONE.red} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-zinc-950 dark:text-white">
            Unable to load notifications
          </h2>
          <p className={cn('mt-2 max-w-md break-words text-sm leading-6', muted)}>
            {error.message || 'Something went wrong. Please try again.'}
          </p>
          <button
            type="button"
            onClick={refreshNotifications}
            disabled={refreshing || isFetching}
            aria-busy={refreshing || isFetching}
            className={cn(refreshButton, 'mt-5')}
          >
            <RefreshGlyph busy={refreshing || isFetching} />
            <span>{refreshing || isFetching ? 'Refreshing…' : 'Try again'}</span>
          </button>
        </section>
      )}

      {/* Loading */}
      {isLoading && (
        <section className="space-y-3 sm:space-y-4" role="status" aria-busy="true" aria-label="Loading notifications">
          <div aria-hidden="true" className={cn(card, 'animate-pulse motion-reduce:animate-none overflow-hidden')}>
            <div className="flex items-center gap-3 p-4 sm:p-5">
              <div className="h-11 w-11 shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-800" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-40 max-w-full rounded-full bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-3 w-24 rounded-full bg-zinc-200 dark:bg-zinc-800" />
              </div>
            </div>
            <div className="space-y-3 border-t border-zinc-100 p-4 dark:border-zinc-800 sm:p-5">
              <div className="flex gap-2"><div className="h-6 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800"/><div className="h-6 w-24 rounded-full bg-zinc-200 dark:bg-zinc-800"/></div>
              <div className="h-3 w-full rounded-full bg-zinc-200 dark:bg-zinc-800"/>
              <div className="h-3 w-2/3 rounded-full bg-zinc-200 dark:bg-zinc-800"/>
            </div>
            <div className="flex justify-between border-t border-zinc-100 p-4 dark:border-zinc-800"><div className="h-8 w-28 rounded-full bg-zinc-200 dark:bg-zinc-800"/><div className="h-8 w-16 rounded-full bg-zinc-200 dark:bg-zinc-800"/></div>
          </div>
          <div className={cn(card, 'grid h-[clamp(104px,calc(100dvh_-_35rem),260px)] place-items-center px-5 py-6 sm:h-[clamp(120px,calc(100dvh_-_32rem),320px)]')}>
            <div className="flex flex-col items-center gap-4 text-center text-zinc-600 dark:text-zinc-300">
              <span aria-hidden="true"><RunningRabbit size={64} running eyeColor="var(--rf-rabbit-eye-default)" /></span>
              <p className="text-sm font-medium">Loading notifications...</p>
            </div>
          </div>
        </section>
      )}

      {/* Empty */}
      {!isLoading && !hasLoadError && items.length === 0 && (
        <section id="notifications-results" style={{ scrollMarginTop: "6rem" }}
          className={cn(
            card,
            'flex min-h-72 flex-col items-center justify-center border-dashed px-5 py-12 text-center',
          )}
        >
          <div className={cn(iconBox, 'h-16 w-16')}>
            <Inbox size={26} className={READ_ICON_TONE} />
          </div>
          <h2 className="mt-5 text-lg font-bold text-zinc-950 dark:text-white">
            You&apos;re all caught up
          </h2>
          <p className={cn('mt-2 max-w-sm text-sm leading-6', muted)}>
            There are no notifications right now. Project invitations, updates,
            submission groups and faculty activity will appear here.
          </p>
          <button
            type="button"
            onClick={refreshNotifications}
            disabled={refreshing || isFetching}
            aria-busy={refreshing || isFetching}
            className={cn(refreshButton, 'mt-5')}
          >
            <RefreshGlyph busy={refreshing || isFetching} />
            <span>{refreshing || isFetching ? 'Refreshing…' : 'Check again'}</span>
          </button>
        </section>
      )}

      {/* Search + Desktop Filter + Recent Activity */}
      {!isLoading && !hasLoadError && items.length > 0 && (
        <section className="rf-notification-results space-y-4 sm:space-y-5" data-collapsing={collapsing}>
          {/* Search, filter, and view switch */}
          <div ref={filterRef} className={cn(card, 'relative z-20 p-3 sm:px-4 sm:py-3')}>
            <div className="rf-toolbar flex items-center gap-2 sm:gap-2.5">
              <div className="rf-toolbar-search relative min-w-0 flex-1">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-zinc-500 dark:text-zinc-400">
                  <Search size={16} className={searchQuery.trim() ? ICON_TONE.sky : READ_ICON_TONE} />
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search..."
                  aria-label="Search notifications"
                  className="profile-field-with-icon min-h-11 w-full rounded-full border border-transparent bg-zinc-100/80 pr-9 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-500/10 dark:border-transparent dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 sm:text-sm"
                />
                {searchQuery && <button type="button" aria-label="Clear search" onClick={() => setSearchQuery('')} className="absolute inset-y-0 right-2 my-auto flex h-7 w-7 items-center justify-center rounded-full text-zinc-500 dark:text-zinc-400"><X size={14}/></button>}
              </div>

              <button
                type="button"
                onClick={() => setFilterDrawerOpen((prev) => !prev)}
                aria-expanded={filterDrawerOpen}
                aria-controls="notifications-filter-panel"
                className={cn(
                  secondaryButton,
                  'rf-toolbar-filter shrink-0 gap-1.5 px-2.5 sm:px-4',
                )}
              >
                <FilterIcon size={15} className={ICON_TONE.slate} />
                <span>{activeFilter === 'all' ? 'Filter' : 'Filtered'}</span>
                <ChevronDown
                  size={14}
                  className={cn(
                    'transition-transform duration-200',
                    filterDrawerOpen && 'rotate-180',
                  )}
                />
              </button>
              {!isMobileView && <NotificationViewSwitch view={viewMode} onChange={value=>{setDesktopViewMode(value);setFilterDrawerOpen(false);}} />}
            </div>

            {activeFilter !== 'all' && (
              <div className="mt-2.5 flex items-center justify-between gap-2 px-1 text-xs">
                <span className={muted}>
                  Active filter:{' '}
                  <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {activeFilterOption.label}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveFilter('all')}
                  className="font-semibold text-zinc-700 underline underline-offset-2 dark:text-zinc-300"
                >
                  Clear filter
                </button>
              </div>
            )}

            <div className="rf-filter-shell" data-open={filterDrawerOpen}><div ref={el => { if (el) el.inert = !filterDrawerOpen; }}>
              <div id="notifications-filter-panel" data-open={filterDrawerOpen} aria-hidden={!filterDrawerOpen} role="group" aria-label="Filter notifications"
                className="inbox-filter-popover absolute right-3 top-full z-30 mt-1.5 w-72 max-w-[calc(100vw_-_2.75rem)] rounded-[22px] border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 sm:right-3 md:right-44">
                <div className="mb-1 flex items-center justify-between px-2">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Filter notifications</span>
                  <button type="button" onClick={() => setFilterDrawerOpen(false)} aria-label="Close filter options"
                    className="inline-flex h-8 w-8 items-center justify-center text-zinc-500 dark:text-zinc-400"><X size={14} /></button>
                </div>
                <div className="inbox-filter-options max-h-[min(60vh,390px)] space-y-0.5 overflow-y-auto pr-0.5">
                  {filterOptions.filter(option => option.id !== 'project-activity' || activeFilter === 'project-activity').map(option => {
                    const selected = activeFilter === option.id;
                    const OptionIcon = option.icon;
                    return <button key={option.id} type="button" aria-pressed={selected}
                      onClick={() => { setActiveFilter(option.id); setFilterDrawerOpen(false); }}
                      className={cn('flex min-h-10 w-full items-center gap-2.5 !rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors sm:min-h-9',
                        selected ? 'text-zinc-950 dark:text-white' : 'text-zinc-600 dark:text-zinc-300')}>
                      <OptionIcon size={16} className={option.count ? ICON_TONE[option.tone] : READ_ICON_TONE} />
                      <span className="min-w-0 flex-1 truncate">{option.label}</span>
                      <span className="tabular-nums text-zinc-500 dark:text-zinc-400">{option.count}</span>
                      <span className="inline-flex w-4 shrink-0 justify-center">{selected && <Check size={13} className={ICON_TONE.emerald} />}</span>
                    </button>;
                  })}
                </div>
              </div>
            </div></div>
          </div>

          {/* Section Heading */}
          <div id="notifications-results" style={{ scrollMarginTop: "6rem" }} className="flex items-center justify-between gap-3 px-0.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className={cn(iconBox, 'h-9 w-9')}>
                <Activity
                  size={16}
                  className={unreadCount > 0 ? ICON_TONE.emerald : READ_ICON_TONE}
                />
              </span>
              <h2 className="truncate text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-lg">
                Recent activity
              </h2>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
              <Bell
                size={13}
                className={unreadCount > 0 ? ICON_TONE.violet : READ_ICON_TONE}
              />
              <span>
                {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
              </span>
            </span>
          </div>

          {/* Empty Filtered Results */}
          {filteredItems.length === 0 ? (
            <div
              className={cn(
                card,
                'flex flex-col items-center justify-center border-dashed px-5 py-10 text-center',
              )}
            >
              <div className={cn(iconBox, 'h-12 w-12')}>
                <Search size={20} className={READ_ICON_TONE} />
              </div>
              <p className="mt-3 text-sm font-bold text-zinc-950 dark:text-white">
                No matching notifications
              </p>
              <p className={cn('mt-1 max-w-xs text-xs leading-5', muted)}>
                Try changing the filter or clearing your search text.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                }}
                className={cn(secondaryButton, 'mt-4 min-h-9 text-xs')}
              >
                <X size={14} className={ICON_TONE.slate} />
                <span>Reset filters</span>
              </button>
            </div>
          ) : (
            <>
            <AnimatedNotifications key={viewMode} view={viewMode}>
              {visibleItems.map((item) => {
                const unread = !item.is_read;
                const style = getNotificationStyle(item);
                const NotificationIcon = style.icon;
                const mainIconClass = getNotificationIconClass(unread, style.tone);

                const invitationId = item.metadata?.invitation_id;
                const invitationStatus = getInvitationStatus(item);
                const isInvitationNotification = item.type === 'invitation';
                const responding = isInvitationNotification &&
                  respondToInvitation.isPending &&
                  String(respondToInvitation.variables?.invitationId) === String(invitationId);
                const isInvitation = isInvitationNotification && Boolean(invitationId) &&
                  (invitationStatus === 'pending' || responding);
                const destination = getNotificationDestination(item);
                const metadata = item.metadata || {};
                const joinRow = metadata.event === 'project_join_requested' ? requestMap.get(String(metadata.join_request_id)) : null;
                const detailJoinRow = requestDetailsMap.get(String(metadata.join_request_id)) || joinRow;
                const pendingJoin = joinRow?.can_decide !== false && joinRow?.status === 'pending' && joinRequestStatus(item) === 'pending';
                const joinBusy = Boolean(joinRow) && requests.decision.isPending && String(requests.decision.variables?.id) === String(joinRow.id);
                const canApproveJoin = joinRow?.already_member || joinRow?.project?.join_requests_allowed !== false;

                const deleting =
                  deleteNotification.isPending && deletingItemId === item.id;

                const markingRead =
                  markRead.isPending && markRead.variables === item.id;

                const itemActions = (<>
                          {destination && !responding && (
                              <Link
                                to={destination.url}
                                aria-label={destination.label}
                                title={destination.label}
                                onClick={() => {
                                  if (unread && !markRead.isPending && !markAllRead.isPending && !anyDeletePending && !respondToInvitation.isPending && !requests.decision.isPending) markRead.mutate(item.id);
                                }}
                                className={cn(primaryButton, 'min-h-11 px-4 py-2 text-xs sm:text-sm')}
                              >
                                <span className="rf-list-action-label">{destination.label}</span>
                                <ExternalLink size={13} className={ICON_TONE.sky} />
                              </Link>
                            )}

                          {unread && (
                            <button
                              type="button"
                              onClick={() => markRead.mutate(item.id)}
                              disabled={
                                markRead.isPending || markAllRead.isPending || requests.decision.isPending ||
                                anyDeletePending ||
                                respondToInvitation.isPending
                              }
                              aria-busy={markingRead}
                              aria-label={markingRead ? "Marking as read" : "Mark as read"}
                              title="Mark as read"
                              className={cn(successButton, 'min-h-11 px-4 py-2 text-xs sm:text-sm')}
                            >
                              {markingRead ? (
                                <RabbitBusy />
                              ) : (
                                <NotificationRead size={13} className={ICON_TONE.emerald} />
                              )}
                              <span className="rf-list-action-label">{markingRead ? 'Marking…' : 'Mark as read'}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => deleteNotification.mutate(item.id)}
                            disabled={
                              anyDeletePending || requests.decision.isPending ||
                              markRead.isPending ||
                              markAllRead.isPending ||
                              respondToInvitation.isPending
                            }
                            aria-busy={deleting}
                            aria-label={`${deleting ? 'Deleting' : 'Delete'} ${item.title || 'notification'}`}
                            title={deleting ? "Deleting notification" : "Delete notification"}
                            className={cn(dangerButton, 'inbox-delete min-h-11 px-4 py-2 text-xs sm:text-sm', deleting && 'disabled:opacity-100 disabled:cursor-wait')}
                          >
                            {deleting ? (
                              <RabbitBusy danger />
                            ) : (
                              <Trash2 size={16} className={ICON_TONE.red} />
                            )}
                            <span className="rf-list-action-label">{deleting ? 'Deleting…' : 'Delete'}</span>
                          </button>
                </>);
                const decisionActions = (<>
                        {(pendingJoin || joinBusy) && !requests.query.error && (
                          <div className="rf-decision-buttons mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                            <button type="button" disabled={requests.decision.isPending || respondToInvitation.isPending || anyDeletePending || !canApproveJoin}
                              onClick={() => requests.decision.mutate({id:joinRow.id,action:'approve'})}
                              aria-busy={joinBusy && requests.decision.variables?.action==='approve'} className={cn(successButton,'min-h-11 px-4 text-sm')}>
                              {joinBusy && requests.decision.variables?.action==='approve' ? <RabbitBusy /> : <Check size={15} className={ICON_TONE.emerald}/>}
                              {joinBusy && requests.decision.variables?.action==='approve' ? 'Approving…' : 'Approve'}
                            </button>
                            <button type="button" disabled={requests.decision.isPending || respondToInvitation.isPending || anyDeletePending || joinRow.already_member}
                              onClick={() => requests.decision.mutate({id:joinRow.id,action:'reject'})}
                              aria-busy={joinBusy && requests.decision.variables?.action==='reject'} className={cn(dangerButton,'min-h-11 px-4 text-sm')}>
                              {joinBusy && requests.decision.variables?.action==='reject' ? <RabbitBusy danger /> : <X size={15} className={ICON_TONE.red}/>}
                              {joinBusy && requests.decision.variables?.action==='reject' ? 'Rejecting…' : 'Reject'}
                            </button>
                            {joinRow.already_member && <p className={cn('col-span-2 w-full text-xs',muted)}>Already a member. Approve to resolve the request.</p>}
                            {!canApproveJoin && <p className={cn('col-span-2 w-full text-xs',muted)}>Project is closed to new members.</p>}
                          </div>
                        )}
                        {metadata.event === 'project_join_requested' && joinRequestStatus(item)==='pending' && requests.query.error && <p className={cn('mt-2 text-xs',muted)}>Unable to verify this request. Open Requested to retry.</p>}

                        {isInvitation && (
                          <div className="rf-invitation-box mt-3">
                            <div className="rf-invitation-description flex items-start gap-2.5">
                              <span className={cn(iconBox, 'h-8 w-8')}>
                                <InvitationIcon size={14} className={mainIconClass} />
                              </span>
                              <div>
                                <p className="text-xs font-bold text-zinc-950 dark:text-white sm:text-sm">
                                  Project team invitation
                                </p>
                                <p className={cn('mt-0.5 text-xs', muted)}>
                                  Accept to join the project team, or decline this invitation.
                                </p>
                              </div>
                            </div>

                            <div className="rf-decision-buttons mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                              <button
                                type="button"
                                disabled={
                                  respondToInvitation.isPending || requests.decision.isPending || anyDeletePending
                                }
                                onClick={() =>
                                  respondToInvitation.mutate({
                                    invitationId,
                                    accept: true,
                                  })
                                }
                                aria-busy={responding && respondToInvitation.variables?.accept}
                                className={cn(successButton, 'min-h-10 py-1.5 text-xs')}
                              >
                                {responding &&
                                respondToInvitation.variables?.accept ? (
                                  <RabbitBusy />
                                ) : (
                                  <Check size={14} className={ICON_TONE.emerald} />
                                )}
                                <span>{responding && respondToInvitation.variables?.accept ? 'Accepting…' : 'Accept'}</span>
                              </button>

                              <button
                                type="button"
                                disabled={
                                  respondToInvitation.isPending || requests.decision.isPending || anyDeletePending
                                }
                                onClick={() =>
                                  respondToInvitation.mutate({
                                    invitationId,
                                    accept: false,
                                  })
                                }
                                aria-busy={responding && !respondToInvitation.variables?.accept}
                                className={cn(dangerButton, 'min-h-10 py-1.5 text-xs')}
                              >
                                {responding &&
                                !respondToInvitation.variables?.accept ? (
                                  <RabbitBusy danger />
                                ) : (
                                  <X size={14} className={ICON_TONE.red} />
                                )}
                                <span>{responding && !respondToInvitation.variables?.accept ? 'Declining…' : 'Decline'}</span>
                              </button>
                            </div>
                          </div>
                        )}

                </>);

                if (viewMode === 'list') return <CompactNotification key={item.id} item={item} style={style} unread={unread} actions={itemActions} decisions={decisionActions} joinRow={detailJoinRow} userId={user?.id} />;

                return <ExpandableNotificationCard key={item.id} item={item} style={style} unread={unread} actions={itemActions} decisions={decisionActions} joinRow={detailJoinRow} userId={user?.id}/>;

              })}
            </AnimatedNotifications>
            {filteredItems.length>NOTIFICATION_BATCH_SIZE&&<div ref={paginationRef} className="rf-notification-pagination">
              <p className={cn('text-xs font-medium tabular-nums',muted)} aria-live="polite">Showing {visibleItems.length} of {filteredItems.length} notifications</p>
              <div className="rf-notification-pagination-actions">
                {remainingCount>0&&<button type="button" onClick={showMoreNotifications} disabled={revealing || collapsing} aria-busy={revealing} className={cn(secondaryButton,'!min-h-11 px-5',revealing&&'disabled:opacity-100 disabled:cursor-wait')}>
                  {revealing?<RabbitBusy/>:<ChevronDown size={15} className={READ_ICON_TONE}/>}
                  <span>{revealing?'Showing more…':'View more'}</span>
                  {!revealing&&<span className="rounded-full bg-zinc-200/80 px-2 py-0.5 text-[11px] tabular-nums dark:bg-zinc-700">+{Math.min(NOTIFICATION_BATCH_SIZE,remainingCount)}</span>}
                </button>}
                {canShowLess&&<button type="button" disabled={revealing || collapsing} aria-busy={collapsing} onClick={showLessNotifications} className={cn(secondaryButton,'!min-h-11 px-5')}>{collapsing?<RabbitBusy/>:<ChevronDown size={15} className={cn(READ_ICON_TONE,'rotate-180')}/>}<span>{collapsing?'Showing less…':'View less'}</span></button>}
              </div>
            </div>}
            </>
          )}
        </section>
      )}
    </div>
  );
}
