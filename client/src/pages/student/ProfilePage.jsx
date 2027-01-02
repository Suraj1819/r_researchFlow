import { mergePrefill, useAssistantPrefill } from '../../lib/assistantPrefill';
import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Crop, RotateCcw, RotateCw, FlipHorizontal2, RefreshCw as RefreshCwIcon } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '../../features/auth/AuthContext';
import { supabase } from '../../lib/supabase';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import RunningRabbit, { RabbitRefreshButton } from '../../components/ui/RunningRabbit';

/* -------------------------------------------------------
   Styles (Extra Rounded Circular Matte-Gray System)
------------------------------------------------------- */

const layoutStyles = `
  /* Direct image display; selectors also cover the profile-photo portal. */
  .rf-profile-glyph > .rf-profile-png {
    filter: var(--rf-profile-image-tone, none);
  }
  .dark .rf-profile-glyph > .rf-profile-png {
    filter: var(--rf-profile-image-tone, brightness(1.9) saturate(.85));
  }
  .rf-profile-tone-empty { --rf-profile-image-tone: grayscale(1) contrast(.65) brightness(1.6); }
  .dark .rf-profile-tone-empty { --rf-profile-image-tone: grayscale(1) contrast(.65) brightness(1.45); }
  .rf-profile-tone-sky { --rf-profile-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.2) hue-rotate(157deg); }
  .rf-profile-tone-indigo { --rf-profile-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4) hue-rotate(193deg); }
  .rf-profile-tone-emerald { --rf-profile-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(105deg); }
  .rf-profile-tone-amber { --rf-profile-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.7) hue-rotate(355deg); }
  .rf-profile-tone-orange { --rf-profile-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4) hue-rotate(350deg); }
  .rf-profile-tone-rose { --rf-profile-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(4.2) hue-rotate(290deg); }
  .dark .rf-profile-tone-sky { --rf-profile-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(157deg) brightness(1.75); }
  .dark .rf-profile-tone-indigo { --rf-profile-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.5) hue-rotate(193deg) brightness(1.8); }
  .dark .rf-profile-tone-emerald { --rf-profile-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3) hue-rotate(105deg) brightness(1.65); }
  .dark .rf-profile-tone-amber { --rf-profile-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.4) hue-rotate(355deg) brightness(1.5); }
  .dark .rf-profile-tone-orange { --rf-profile-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.7) hue-rotate(350deg) brightness(1.55); }
  .dark .rf-profile-tone-rose { --rf-profile-image-tone: grayscale(1) contrast(.65) sepia(1) saturate(3.8) hue-rotate(290deg) brightness(1.75); }
  .text-white > .rf-profile-glyph > .rf-profile-png,
  .dark .text-white > .rf-profile-glyph > .rf-profile-png {
    filter: brightness(0) invert(1);
  }

  html {
    scroll-behavior: smooth;
    overscroll-behavior-y: none;
  }

  .profile-page {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: none;
    box-sizing: border-box;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-x: clip;
    overscroll-behavior-y: contain;
    overflow-wrap: break-word;
    word-break: normal;
  }

  .profile-page .profile-card { border-radius: 28px; }
  @media (min-width: 640px) {
    .profile-page .profile-card { border-radius: 34px; }
  }
  .profile-page .profile-panel { border-radius: 26px; }
  @media (min-width: 640px) {
    .profile-page .profile-panel { border-radius: 30px; }
  }
  .profile-page .profile-icon { border-radius: 9999px; }

  .profile-page :is(button:not([data-dialog-backdrop]):not([data-square-btn]), .profile-control) {
    border-radius: 9999px;
  }

  .profile-page :is(button, a, select, label.profile-control):focus-visible,
  .profile-page label.profile-control:focus-within {
    outline: 2px solid #71717a;
    outline-offset: 2px;
  }

  .profile-page .profile-field-with-icon {
    padding-inline-start: 2.75rem;
  }
  .profile-page .profile-rabbit-status {
    display: inline-flex; align-items:center; justify-content:center; flex-shrink:0;
    min-width: 28px; min-height: 22px; color:inherit;
  }
  .profile-page .profile-rabbit-refresh { width:42px; height:42px; padding:0; flex:0 0 42px; }
  .profile-page .profile-rabbit-refresh:disabled[aria-busy="true"] { opacity:1; }
  .profile-page button.profile-action-busy:disabled { opacity:1; cursor:wait; }
  .profile-page .profile-cover-loader {
    position:absolute; inset:0; display:grid; place-items:center; pointer-events:none;
  }
  .profile-page .profile-header-actions { align-items:center; }
  .profile-photo-preview button[aria-busy="true"] { opacity:1; cursor:wait; }

  /* Monochrome premium controls — neutral surfaces in both themes. */
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) {
    --rf-surface:#ffffff; --rf-raised:#f5f5f6; --rf-neutral:#f1f1f3;
    --rf-neutral-ink:#3f3f46; --rf-neutral-hover:#e7e7ea;
    --rf-ink:#18181b; --rf-muted:#71717a;
    --rf-primary:#e4e4e7; --rf-primary-ink:#18181b; --rf-primary-hover:#d4d4d8;
  }
  .dark :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview),
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview).dark {
    --rf-surface:#18181b; --rf-raised:#222225; --rf-neutral:#29292d;
    --rf-neutral-ink:#dedee3; --rf-neutral-hover:#35353a;
    --rf-ink:#f4f4f5; --rf-muted:#a1a1aa;
    --rf-primary:#39393d; --rf-primary-ink:#fafafa; --rf-primary-hover:#48484c;
  }
  .rf-premium-profile .profile-card {
    border:0 !important; box-shadow:none !important; background:var(--rf-surface) !important;
  }
  .rf-premium-profile .rf-profile-field {
    border:0 !important; box-shadow:none; background:var(--rf-raised); color:var(--rf-ink);
  }
  .rf-premium-profile .rf-profile-field:focus-visible { outline:2px solid var(--rf-neutral-ink); outline-offset:1px; }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action {
    --rf-action-bg:var(--rf-neutral);--rf-action-ink:var(--rf-neutral-ink);--rf-action-hover:var(--rf-neutral-hover);
    border:0 !important;box-shadow:none !important;border-radius:999px !important;
    background:var(--rf-action-bg) !important;color:var(--rf-action-ink) !important;
    text-decoration:none;transition:background-color 160ms ease,opacity 160ms ease;
  }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action.rf-action-primary {
    --rf-action-bg:var(--rf-primary);--rf-action-ink:var(--rf-primary-ink);--rf-action-hover:var(--rf-primary-hover);
  }
  .rf-premium-profile .rf-matte-action.rf-menu-action,
  .rf-premium-profile .rf-matte-action.rf-link-action {
    --rf-action-bg:transparent;--rf-action-ink:var(--rf-neutral-ink);--rf-action-hover:var(--rf-neutral);
  }
  /* Colored glyphs on neutral action surfaces. These apply to both PNGs and SVG fallbacks. */
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) {
    --rf-icon-sky:#0284c7;--rf-icon-violet:#7c3aed;--rf-icon-emerald:#059669;
    --rf-icon-amber:#b77908;--rf-icon-orange:#ea580c;--rf-icon-rose:#e11d48;
    --rf-icon-neutral:#71717a;
    --rf-filter-sky:brightness(0) saturate(100%) invert(42%) sepia(91%) saturate(1342%) hue-rotate(170deg) brightness(91%) contrast(101%);
    --rf-filter-violet:brightness(0) saturate(100%) invert(27%) sepia(96%) saturate(3129%) hue-rotate(253deg) brightness(93%) contrast(100%);
    --rf-filter-emerald:brightness(0) saturate(100%) invert(43%) sepia(77%) saturate(1030%) hue-rotate(125deg) brightness(90%) contrast(99%);
    --rf-filter-amber:brightness(0) saturate(100%) invert(49%) sepia(98%) saturate(1141%) hue-rotate(16deg) brightness(94%) contrast(94%);
    --rf-filter-orange:brightness(0) saturate(100%) invert(43%) sepia(99%) saturate(2410%) hue-rotate(358deg) brightness(96%) contrast(93%);
    --rf-filter-rose:brightness(0) saturate(100%) invert(23%) sepia(98%) saturate(3077%) hue-rotate(337deg) brightness(94%) contrast(99%);
  }
  .dark :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) {
    --rf-icon-sky:#7dd3fc;--rf-icon-violet:#c4b5fd;--rf-icon-emerald:#6ee7b7;
    --rf-icon-amber:#fcd34d;--rf-icon-orange:#fdba74;--rf-icon-rose:#fda4af;
    --rf-icon-neutral:#a1a1aa;
    --rf-filter-sky:brightness(0) saturate(100%) invert(80%) sepia(58%) saturate(731%) hue-rotate(167deg) brightness(100%) contrast(98%);
    --rf-filter-violet:brightness(0) saturate(100%) invert(79%) sepia(25%) saturate(1087%) hue-rotate(207deg) brightness(104%) contrast(98%);
    --rf-filter-emerald:brightness(0) saturate(100%) invert(84%) sepia(39%) saturate(734%) hue-rotate(100deg) brightness(98%) contrast(92%);
    --rf-filter-amber:brightness(0) saturate(100%) invert(91%) sepia(45%) saturate(929%) hue-rotate(340deg) brightness(105%) contrast(98%);
    --rf-filter-orange:brightness(0) saturate(100%) invert(83%) sepia(53%) saturate(807%) hue-rotate(327deg) brightness(105%) contrast(98%);
    --rf-filter-rose:brightness(0) saturate(100%) invert(76%) sepia(32%) saturate(869%) hue-rotate(299deg) brightness(105%) contrast(97%);
  }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action :is(svg,.rf-profile-glyph) {
    color:var(--rf-action-glyph,var(--rf-icon-neutral)) !important;
  }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action .rf-profile-png {
    filter:var(--rf-action-glyph-filter,brightness(0) invert(.45)) !important;
  }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action .rf-profile-tone-sky { --rf-action-glyph:var(--rf-icon-sky);--rf-action-glyph-filter:var(--rf-filter-sky); }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action .rf-profile-tone-indigo { --rf-action-glyph:var(--rf-icon-violet);--rf-action-glyph-filter:var(--rf-filter-violet); }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action .rf-profile-tone-emerald { --rf-action-glyph:var(--rf-icon-emerald);--rf-action-glyph-filter:var(--rf-filter-emerald); }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action .rf-profile-tone-amber { --rf-action-glyph:var(--rf-icon-amber);--rf-action-glyph-filter:var(--rf-filter-amber); }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action .rf-profile-tone-orange { --rf-action-glyph:var(--rf-icon-orange);--rf-action-glyph-filter:var(--rf-filter-orange); }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action .rf-profile-tone-rose { --rf-action-glyph:var(--rf-icon-rose);--rf-action-glyph-filter:var(--rf-filter-rose); }
  .dark :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action .rf-profile-png {
    filter:var(--rf-action-glyph-filter,brightness(0) invert(.75)) !important;
  }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action .profile-rabbit-status {
    color:var(--rf-neutral-ink)!important;
  }
  .rf-premium-editor .rf-editor-icon {
    background:var(--rf-neutral)!important;color:var(--rf-icon-violet)!important;
  }
  .rf-premium-profile .rf-menu-action {
    min-height:42px; gap:11px; padding:9px 13px; font-size:13px;
  }
  .rf-premium-profile .rf-menu-action .rf-profile-glyph {
    min-width:18px; min-height:18px;
  }
  .rf-premium-profile .rf-profile-field:focus { box-shadow:0 0 0 2px var(--rf-neutral-hover)!important; }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action:focus-visible {
    outline:2px solid var(--rf-action-ink);outline-offset:2px;
  }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action:disabled:not([aria-busy="true"]) { opacity:.45;cursor:not-allowed; }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action[aria-pressed="true"] {
    background:var(--rf-action-hover) !important;
  }
  @media(hover:hover) {
    :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action:hover:not(:disabled) {
      background:var(--rf-action-hover) !important;
    }
  }
  .rf-premium-profile .profile-cover-popover {
    border:0 !important;background:var(--rf-surface) !important;box-shadow:0 12px 32px #0002 !important;
  }
  .rf-premium-editor {
    background:var(--rf-surface) !important;color:var(--rf-ink) !important;border:0 !important;
    border-radius:30px !important;box-shadow:0 20px 70px #0004 !important;
    width:min(100%, 620px);max-width:620px !important;max-height:calc(100dvh - 24px);
    display:flex;flex-direction:column;overflow:hidden;
  }
  .rf-premium-editor[data-crop-kind="avatar"] { max-width:470px !important; }
  .rf-premium-editor .rf-editor-header { padding:12px 16px 10px;flex-shrink:0; }
  .rf-premium-editor .rf-editor-title { font-size:16px;font-weight:700;letter-spacing:-.025em;line-height:1.25; }
  .rf-premium-editor .rf-editor-body { overflow-y:auto;min-height:0;padding:0 16px 10px;overscroll-behavior:contain; }
  .rf-premium-editor .rf-crop-stage {
    height:clamp(150px,39dvh,340px);width:100%;display:flex;align-items:center;justify-content:center;
    overflow:hidden;background:var(--rf-raised);border-radius:18px;padding:12px;box-sizing:border-box;
  }
  .rf-premium-editor .rf-crop-viewport { position:relative;overflow:visible;flex:none;touch-action:none;user-select:none; }
  .rf-premium-editor .rf-crop-viewport canvas { display:block;width:100%;height:100%; }
  .rf-premium-editor .rf-crop-selection { position:absolute;cursor:move;touch-action:none;outline:none; }
  .rf-premium-editor .rf-crop-mask { position:absolute;inset:0;border:1.5px solid white;box-shadow:0 0 0 9999px rgba(0,0,0,.48);overflow:hidden;pointer-events:none; }
  .rf-premium-editor .rf-crop-viewport { clip-path:inset(-10px); }
  .rf-premium-editor .rf-crop-circle { border-radius:50%; }
  .rf-premium-editor .rf-crop-selection:focus-visible .rf-crop-mask { outline:2px solid white;outline-offset:2px; }
  .rf-premium-editor .rf-crop-grid { position:absolute;inset:0;pointer-events:none; }
  .rf-premium-editor .rf-crop-grid i { position:absolute;display:block;background:#fff7; }
  .rf-premium-editor .rf-crop-grid i:nth-child(1) { left:33.333%;top:0;bottom:0;width:1px; }
  .rf-premium-editor .rf-crop-grid i:nth-child(2) { left:66.667%;top:0;bottom:0;width:1px; }
  .rf-premium-editor .rf-crop-grid i:nth-child(3) { top:33.333%;left:0;right:0;height:1px; }
  .rf-premium-editor .rf-crop-grid i:nth-child(4) { top:66.667%;left:0;right:0;height:1px; }
  .rf-premium-editor .rf-crop-handle { position:absolute;display:grid;place-items:center;width:24px;height:24px;padding:0;border:0;background:transparent;touch-action:none;z-index:2; }
  .rf-premium-editor .rf-crop-handle span { display:block;width:13px;height:13px;border:3px solid #fff;box-shadow:0 1px 3px #0007;background:#ffffff38;border-radius:3px; }
  .rf-premium-editor .rf-crop-nw { top:-12px;left:-12px;cursor:nwse-resize; }
  .rf-premium-editor .rf-crop-ne { top:-12px;right:-12px;cursor:nesw-resize; }
  .rf-premium-editor .rf-crop-sw { bottom:-12px;left:-12px;cursor:nesw-resize; }
  .rf-premium-editor .rf-crop-se { bottom:-12px;right:-12px;cursor:nwse-resize; }
  .rf-premium-editor .rf-crop-handle:focus-visible { outline:2px solid white;outline-offset:0;border-radius:4px; }
  .rf-premium-editor .rf-crop-caption { display:flex;justify-content:space-between;gap:8px;margin:8px 2px 10px;color:var(--rf-muted);font-size:11px; }
  .rf-premium-editor .rf-editor-ratios { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:3px;background:var(--rf-raised);border-radius:999px;margin-bottom:7px; }
  .rf-premium-editor .rf-editor-ratios button { min-height:30px;font-size:12px;font-weight:600;--rf-action-bg:transparent; }
  .rf-premium-editor .rf-editor-ratios button[aria-pressed=true] { --rf-action-hover:var(--rf-primary);color:var(--rf-ink)!important; }
  .rf-premium-editor .rf-editor-zoom { display:flex;align-items:center;gap:10px;min-height:34px;padding:5px 10px;background:var(--rf-raised);border-radius:999px; }
  .rf-premium-editor .rf-editor-zoom-value { font-size:11px;font-weight:650;color:var(--rf-neutral-ink);min-width:33px;text-align:right; }
  .rf-premium-editor .rf-editor-tools { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-top:8px; }
  .rf-premium-editor .rf-editor-tools .rf-matte-action { min-height:36px;display:flex;align-items:center;justify-content:center;gap:5px;padding:4px 3px;font-size:12px;line-height:1.15;font-weight:600; }
  .rf-premium-editor .rf-editor-tools .rf-matte-action svg { width:15px;height:15px;flex-shrink:0; }
  .rf-premium-editor .rf-editor-footer { display:grid;grid-template-columns:1fr 1.25fr;gap:7px;padding:2px 16px max(12px,env(safe-area-inset-bottom));flex-shrink:0; }
  .rf-premium-editor .rf-editor-footer .rf-matte-action { min-height:39px;font-size:13px;padding:6px 10px; }
  .rf-premium-editor .rf-editor-icon { color:var(--rf-neutral-ink)!important; }
   .rf-premium-editor .rf-matte-action :is(svg,.rf-profile-glyph),
  .rf-premium-profile .rf-matte-action:not(.rf-menu-action):not(.rf-link-action) :is(svg,.rf-profile-glyph),
  .rf-premium-preview .rf-matte-action :is(svg,.rf-profile-glyph) { color:var(--rf-neutral-ink)!important; }
  .rf-premium-editor .rf-matte-action .rf-profile-png,
  .rf-premium-profile .rf-matte-action:not(.rf-menu-action):not(.rf-link-action) .rf-profile-png,
  .rf-premium-preview .rf-matte-action .rf-profile-png { filter:brightness(0) invert(.45)!important; }
  .dark .rf-premium-editor .rf-matte-action .rf-profile-png,
  .dark .rf-premium-profile .rf-matte-action:not(.rf-menu-action):not(.rf-link-action) .rf-profile-png,
  .dark .rf-premium-preview .rf-matte-action .rf-profile-png { filter:brightness(0) invert(.8)!important; }
  :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) :is(.profile-rabbit-status,.rf-rabbit-mascot) { color:var(--rf-neutral-ink)!important;--rf-rabbit-eye:#888; }
  @media(max-width:480px) {
    .rf-premium-editor { border-radius:24px!important; }
    .rf-premium-editor .rf-editor-header { padding:11px 12px 9px; }
    .rf-premium-editor .rf-editor-body { padding:0 12px 8px; }
    .rf-premium-editor .rf-editor-footer { padding:2px 12px max(11px,env(safe-area-inset-bottom)); }
    .rf-premium-editor .rf-editor-tools .rf-matte-action { font-size:11px; }
  }
  @media(prefers-reduced-motion:reduce) {
    :is(.rf-premium-profile,.rf-premium-editor,.rf-premium-preview) .rf-matte-action { transition:none; }
  }
  .rf-photo-crop-dialog {
    --rf-photo-range-track:#e4e4e7;
    --rf-photo-range-fill:#71717a;
    --rf-photo-range-thumb:#52525b;
  }
  .dark .rf-photo-crop-dialog {
    --rf-photo-range-track:#3f3f46;
    --rf-photo-range-fill:#a1a1aa;
    --rf-photo-range-thumb:#e4e4e7;
  }
  .rf-photo-range {
    appearance:none; -webkit-appearance:none; height:7px; border:0; border-radius:9999px;
    background:linear-gradient(to right,var(--rf-photo-range-fill) 0%,var(--rf-photo-range-fill) var(--rf-range-value,0%),var(--rf-photo-range-track) var(--rf-range-value,0%),var(--rf-photo-range-track) 100%);
    outline:none; cursor:pointer;
  }
  .rf-photo-range::-webkit-slider-runnable-track { height:7px; border:0; border-radius:9999px; background:transparent; }
  .rf-photo-range::-webkit-slider-thumb { appearance:none; -webkit-appearance:none; width:19px;height:19px;margin-top:-6px;border:0;border-radius:50%;background:var(--rf-photo-range-thumb);box-shadow:0 1px 3px #0002; }
  .rf-photo-range::-moz-range-track { height:7px;border:0;border-radius:9999px;background:transparent; }
  .rf-photo-range::-moz-range-thumb { width:19px;height:19px;border:0;border-radius:50%;background:var(--rf-photo-range-thumb); }
  .rf-photo-range:focus-visible { outline:2px solid var(--rf-photo-range-fill);outline-offset:5px; }
  .rf-photo-crop-dialog button[aria-busy="true"] { opacity:1!important;cursor:wait!important; }
  .rf-photo-crop-dialog:focus { outline:none; }
  .profile-cover-popover, .profile-cover-preview-content {
    animation: rfProfilePhotoEnter 160ms ease-out both;
  }
  @keyframes rfProfilePhotoEnter {
    from { opacity:0; transform:translateY(5px) scale(.98); }
    to { opacity:1; transform:translateY(0) scale(1); }
  }
  @media (prefers-reduced-motion: reduce) {
    .profile-cover-popover, .profile-cover-preview-content { animation:none; }
  }
  @media(max-width:767px) {
    .profile-page .profile-header-card { padding:12px; }
    .profile-page .profile-header-actions { gap:6px; }
  }
`;

/* -------------------------------------------------------
   Solid-Filled Geometric Icons
------------------------------------------------------- */

// Display real PNG images directly rather than drawing a CSS mask.
// A missing/unloaded PNG never hides the original vector fallback.
const PROFILE_ICON_BASE = '/researchFlowIcons';

function solidIcon(file, path, rule = 'evenodd') {
  return function SolidIcon({ size = 16, className, style, ...props }) {
    const [status, setStatus] = useState('loading');
    const loaded = status === 'loaded';
    return (
      <span
        className={cn('rf-profile-glyph shrink-0', className)}
        aria-hidden="true"
        {...props}
        style={{ display: 'inline-grid', width: size, height: size, gridTemplate: '100% / 100%', verticalAlign: 'middle', ...style }}
      >
        {status !== 'error' && (
          <img
            className="rf-profile-png"
            src={`${PROFILE_ICON_BASE}/${file}`}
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

const BadgeCheck = solidIcon('rf-check-circle.png', 'M12 1.9l2.45 1.8 3.03-.02.93 2.89 2.46 1.78L19.92 11.25l.95 2.9-2.46 1.78-.93 2.89-3.03-.02L12 20.6l-2.45-1.8-3.03.02-.93-2.89-2.46-1.78.95-2.9-.95-2.9 2.46-1.78.93-2.89 3.03.02L12 1.9Zm4.03 7.38a1 1 0 0 0-1.42-1.4l-3.86 3.9-1.46-1.46a1 1 0 0 0-1.42 1.42l2.17 2.17a1 1 0 0 0 1.42 0l4.57-4.63Z');
const BookOpen = solidIcon('rf-book-open.png', 'M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z', 'nonzero');
const Building2 = solidIcon('rf-building.png', 'M6 2.5h8A2 2 0 0 1 16 4.5V9h2.5a2 2 0 0 1 2 2v9.25a1.25 1.25 0 0 1-1.25 1.25H4.75A.75.75 0 0 1 4 20.75V4.5a2 2 0 0 1 2-2ZM7 6v2h2V6H7Zm4 0v2h2V6h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm-4 4v2h2v-2H7Zm4 0v2h2v-2h-2Zm5-2v2h2v-2h-2Zm0 4v2h2v-2h-2Z');
const Camera = solidIcon('rf-camera.png', 'M8 4h8l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2Zm4 5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z');
const Check = solidIcon('rf-check.png', 'M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const ChevronDown = solidIcon('rf-chevron-down.png', 'M5.3 8.3a1.3 1.3 0 0 1 1.84 0L12 13.16l4.86-4.86a1.3 1.3 0 0 1 1.84 1.84l-5.78 5.78a1.3 1.3 0 0 1-1.84 0L5.3 10.14a1.3 1.3 0 0 1 0-1.84Z');
const CodeRepoIcon = solidIcon('rf-code-repo.png', 'M7 2.75a3 3 0 0 1 1.2 5.75v1.25c0 .7.55 1.25 1.25 1.25h5.1c.7 0 1.25-.55 1.25-1.25V8.5a3 3 0 1 1 2.4 0v1.25a3.65 3.65 0 0 1-3.65 3.65H13.2v2.1a3 3 0 1 1-2.4 0v-2.1H9.45A3.65 3.65 0 0 1 5.8 9.75V8.5A3 3 0 0 1 7 2.75Z');
const Copy = solidIcon('rf-copy.png', 'M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z');
const Edit3 = solidIcon('rf-edit.png', 'M16.86 3.49a2.25 2.25 0 0 1 3.18 3.18L8.29 18.42a2.25 2.25 0 0 1-1.06.59l-3.44.86a.75.75 0 0 1-.91-.91l.86-3.44a2.25 2.25 0 0 1 .59-1.06L16.86 3.49ZM15.8 6.67l-9.9 9.9-.42 1.69 1.69-.42 9.9-9.9-1.27-1.27Z');
const ExternalLink = solidIcon('rf-arrow-up-right.png', 'M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const Eye = solidIcon('rf-eye.png', 'M12 4.75c4.9 0 8.7 3.05 10.4 6.55a1.6 1.6 0 0 1 0 1.4c-1.7 3.5-5.5 6.55-10.4 6.55S3.3 16.2 1.6 12.7a1.6 1.6 0 0 1 0-1.4C3.3 7.8 7.1 4.75 12 4.75Zm0 3.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z');
const Globe = solidIcon('rf-globe.png', 'M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM4.7 11h3.05c.1-1.9.5-3.6 1.15-4.9A7.55 7.55 0 0 0 4.7 11Zm0 2a7.55 7.55 0 0 0 4.2 4.9c-.65-1.3-1.05-3-1.15-4.9H4.7Zm5.05-2h4.5c-.15-2.9-1.25-5.7-2.25-6.4-1 .7-2.1 3.5-2.25 6.4Zm0 2c.15 2.9 1.25 5.7 2.25 6.4 1-.7 2.1-3.5 2.25-6.4h-4.5Zm6.5 0c-.1 1.9-.5 3.6-1.15 4.9A7.55 7.55 0 0 0 19.3 13h-3.05Zm3.05-2a7.55 7.55 0 0 0-4.2-4.9c.65 1.3 1.05 3 1.15 4.9h3.05Z');
const GraduationCap = solidIcon('rf-graduation-cap.png', 'M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z', 'nonzero');
const Hash = solidIcon('rf-hash.png', 'M10.3 3.3a1.2 1.2 0 0 1 .9 1.45L10.65 7h3.9l.7-2.8a1.2 1.2 0 1 1 2.33.58L17.03 7H19a1.2 1.2 0 0 1 0 2.4h-2.57l-1.3 5.2H18a1.2 1.2 0 0 1 0 2.4h-3.47l-.7 2.8a1.2 1.2 0 1 1-2.33-.58L12.05 17h-3.9l-.7 2.8a1.2 1.2 0 1 1-2.33-.58L5.67 17H4a1.2 1.2 0 0 1 0-2.4h2.27l1.3-5.2H5a1.2 1.2 0 0 1 0-2.4h3.17l.7-2.8a1.2 1.2 0 0 1 1.43-.9Zm-.25 6.1-1.3 5.2h3.9l1.3-5.2h-3.9Z');
const Link2 = solidIcon('rf-link.png', 'M10.6 13.4a1 1 0 0 1 0-1.4l2.8-2.8a3 3 0 0 1 4.24 4.24l-1.4 1.4a1 1 0 0 1-1.42-1.42l1.4-1.4a1 1 0 0 0-1.41-1.41l-2.8 2.8a1 1 0 0 1-1.4 0Zm2.8-2.8a1 1 0 0 1 0 1.4l-2.8 2.8a3 3 0 0 1-4.24-4.24l1.4-1.4a1 1 0 0 1 1.42 1.42l-1.4 1.4a1 1 0 0 0 1.41 1.41l2.8-2.8a1 1 0 0 1 1.4 0Z', 'nonzero');
const Mail = solidIcon('rf-mail.png', 'M4.5 4.5h15a2.25 2.25 0 0 1 2.1 1.45L12 12.3 2.4 5.95A2.25 2.25 0 0 1 4.5 4.5ZM2.25 8.4l9.13 6.05a1.1 1.1 0 0 0 1.24 0l9.13-6.05v8.85a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V8.4Z');
const ProfileIcon = solidIcon('rf-contact.png', 'M5 3.5h14a2.75 2.75 0 0 1 2.75 2.75v11.5A2.75 2.75 0 0 1 19 20.5H5a2.75 2.75 0 0 1-2.75-2.75V6.25A2.75 2.75 0 0 1 5 3.5Zm3.75 4a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5ZM5 16.75h7.5c0-2-1.7-3.4-3.75-3.4S5 14.75 5 16.75ZM14.5 9a.9.9 0 0 0 0 1.8h3.75a.9.9 0 0 0 0-1.8H14.5Zm0 3.75a.9.9 0 0 0 0 1.8h3.75a.9.9 0 0 0 0-1.8H14.5Z');
const Save = solidIcon('rf-save.png', 'M5.25 3h11.1c.6 0 1.17.24 1.59.66l2.4 2.4c.42.42.66.99.66 1.59v11.1A2.25 2.25 0 0 1 18.75 21H5.25A2.25 2.25 0 0 1 3 18.75V5.25A2.25 2.25 0 0 1 5.25 3ZM7 5v3.5h8V5H7Zm5 7.25a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Z');
const SessionCalendar = solidIcon('rf-calendar.png', 'M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm2.5 3.75a.95.95 0 0 1 .95-.95h7.6a.95.95 0 1 1 0 1.9H8.2a.95.95 0 0 1-.95-.95Z');
const AcademicYearLayers = solidIcon('rf-layers.png', 'M12 2.5 2.5 7l9.5 4.5L21.5 7 12 2.5Zm-8.5 7.4L12 14l8.5-4.1 1 2L12 16.5 2.5 11.9l1-2Zm0 4.5L12 18.5l8.5-4.1 1 2L12 21 2.5 16.4l1-2Z', 'nonzero');
const Trash2 = solidIcon('rf-trash.png', 'M9.5 2.5h5A1.75 1.75 0 0 1 16.25 4.25v.5h3.25a1.1 1.1 0 0 1 0 2.2h-15a1.1 1.1 0 0 1 0-2.2h3.25v-.5A1.75 1.75 0 0 1 9.5 2.5ZM5.75 8.5h12.5l-.78 11.02a2.15 2.15 0 0 1-2.15 1.98H8.68a2.15 2.15 0 0 1-2.15-1.98L5.75 8.5Zm4.25 2.75a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Zm4 0a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Z');
const UserRound = solidIcon('rf-user.png', 'M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z', 'nonzero');
const X = solidIcon('rf-close.png', 'M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z');

/* -------------------------------------------------------
   Matte-gray neutral tokens
------------------------------------------------------- */

const card =
  'profile-card min-w-0 !border-0 !shadow-none bg-white dark:bg-zinc-900';

const muted = 'text-zinc-500 dark:text-zinc-400';

const iconBox =
  'profile-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';

const fieldBase =
  'rf-profile-field w-full min-w-0 border-0 bg-zinc-100/80 px-4 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:bg-zinc-100 focus:ring-2 focus:ring-zinc-500/30 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-rose-400 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:ring-zinc-400/30 sm:text-sm';

const input = `${fieldBase} min-h-11 rounded-full`;
const textArea = `${fieldBase} min-h-24 resize-y rounded-[28px] leading-6 sm:min-h-28 sm:rounded-[32px]`;
const inputWithIcon = `${input} profile-field-with-icon`;

const label =
  'mb-1.5 flex items-center justify-between gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:text-sm';

const buttonBase =
  'profile-control rf-matte-action inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full border-0 px-4 py-2 text-center text-sm font-semibold leading-5 shadow-none transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none';

const secondaryButton = cn(buttonBase,
  'rf-action-neutral bg-zinc-100 text-zinc-700 hover:bg-zinc-200/70 active:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700');

// Keep semantic handler names but intentionally use one neutral action system.
const editButton = secondaryButton;
const dangerButton = secondaryButton;
const violetButton = secondaryButton;
const amberButton = secondaryButton;
const primaryButton = cn(buttonBase,
  'rf-action-primary bg-zinc-200 text-zinc-950 hover:bg-zinc-300 dark:bg-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-600');

const iconButton = 'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-0 p-0 shadow-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50';
const menuAction = 'rf-menu-action w-full min-h-10 justify-start gap-2.5 px-3.5 py-2 text-left text-[13px]';

const ICON_TONE = {
  sky: 'rf-profile-tone-sky text-sky-600 dark:text-sky-400',
  violet: 'rf-profile-tone-indigo text-indigo-600 dark:text-indigo-400',
  emerald: 'rf-profile-tone-emerald text-emerald-600 dark:text-emerald-400',
  amber: 'rf-profile-tone-amber text-amber-600 dark:text-amber-400',
  orange: 'rf-profile-tone-orange text-orange-600 dark:text-orange-400',
  red: 'rf-profile-tone-rose text-rose-600 dark:text-rose-400',
  rose: 'rf-profile-tone-rose text-rose-600 dark:text-rose-400',
  slate: 'text-zinc-600 dark:text-zinc-300',
};

const ICON_SURFACE = {
  sky: 'bg-sky-50 dark:bg-sky-500/15',
  violet: 'bg-violet-50 dark:bg-violet-500/15',
  emerald: 'bg-emerald-50 dark:bg-emerald-500/15',
  amber: 'bg-amber-50 dark:bg-amber-500/15',
  orange: 'bg-orange-50 dark:bg-orange-500/15',
  red: 'bg-rose-50 dark:bg-rose-500/15',
  rose: 'bg-rose-50 dark:bg-rose-500/15',
  slate: 'bg-zinc-100 dark:bg-zinc-800',
};

const EMPTY_ICON = 'rf-profile-tone-empty text-zinc-400 dark:text-zinc-500';

function isFilled(value) {
  if (value === null || value === undefined) return false;
  return String(value).trim() !== '';
}

function adaptiveIconClass(filled, tone) {
  return filled ? ICON_TONE[tone] || ICON_TONE.slate : EMPTY_ICON;
}

/* -------------------------------------------------------
   UI Building Blocks
------------------------------------------------------- */

function SectionHeading({ icon: Icon, title, description, number, action, tone = 'slate' }) {
  return (
    <div className="mb-4 flex min-w-0 flex-col gap-3 border-b border-zinc-100 pb-3.5 dark:border-zinc-700/60 sm:mb-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:pb-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className={cn(iconBox, ICON_SURFACE[tone], 'h-10 w-10 sm:h-11 sm:w-11')}>
          <Icon aria-hidden="true" size={18} className={ICON_TONE[tone]} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold leading-snug tracking-tight text-zinc-950 dark:text-white">
              {title}
            </h2>
            {number && (
              <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {number}
              </span>
            )}
          </div>

          {description && (
            <p className={cn('mt-0.5 text-xs leading-5 sm:text-sm', muted)}>
              {description}
            </p>
          )}
        </div>
      </div>

      {action ? <div className="flex max-w-full flex-wrap items-center gap-2 sm:shrink-0">{action}</div> : null}
    </div>
  );
}

function InfoRow({ icon: Icon, label: rowLabel, children, filled = false, tone = 'slate' }) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-3 py-3 text-sm sm:items-center sm:gap-4">
      <span className="inline-flex shrink-0 items-center gap-2.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm">
        <Icon size={15} className={cn('shrink-0 transition-colors', adaptiveIconClass(filled, tone))} />
        <span className="whitespace-nowrap">{rowLabel}</span>
      </span>
      <span className="min-w-0 break-words text-right text-xs font-semibold leading-5 text-zinc-800 dark:text-zinc-100 sm:text-sm">
        {children}
      </span>
    </div>
  );
}

// Reuse the exact shared ResearchFlow running rabbit. No extra requests or timers.
function ProfileRabbit({ label = 'Loading…', size = 30 }) {
  return (
    <span className="profile-rabbit-status inline-flex shrink-0 items-center justify-center text-zinc-600 dark:text-zinc-300" role="status" aria-label={label}>
      <RunningRabbit size={size} className="shrink-0" eyeColor="#888888" running />
    </span>
  );
}

function Field({ label: fieldLabel, htmlFor, required, children }) {
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className={label}>
        <span className="inline-flex items-center gap-1.5">
          <span>{fieldLabel}</span>
          {required && (
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          )}
        </span>
      </label>
      {children}
    </div>
  );
}

function IconInput({ icon: Icon, className, endAdornment, tone = 'slate', filledValue, ...props }) {
  const filled = filledValue !== undefined ? isFilled(filledValue) : isFilled(props.value);
  return (
    <div className="relative flex items-center">
      <span
        className={cn(
          'pointer-events-none absolute inset-y-0 left-4 flex items-center transition-colors',
          adaptiveIconClass(filled, tone),
        )}
      >
        <Icon aria-hidden="true" size={16} />
      </span>
      <input
        className={cn(
          inputWithIcon,
          endAdornment && 'pr-20',
          className,
        )}
        {...props}
      />
      {endAdornment ? (
        <div className="absolute inset-y-0 right-2 flex items-center gap-1">
          {endAdornment}
        </div>
      ) : null}
    </div>
  );
}

function IconSelect({ icon: Icon, className, children, tone = 'slate', filledValue, busy = false, ...props }) {
  const filled = filledValue !== undefined ? isFilled(filledValue) : isFilled(props.value);
  return (
    <div className="relative flex items-center">
      <span
        className={cn(
          'pointer-events-none absolute inset-y-0 left-4 flex items-center transition-colors',
          adaptiveIconClass(filled, tone),
        )}
      >
        <Icon aria-hidden="true" size={16} />
      </span>
      <select
        className={cn(
          inputWithIcon,
          busy ? 'appearance-none pr-14' : 'appearance-none pr-10',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-zinc-400 dark:text-zinc-500">
        {busy ? <ProfileRabbit size={27} label="Loading branches" className="text-violet-600 dark:text-violet-400" /> : <ChevronDown aria-hidden="true" size={16} />}
      </span>
    </div>
  );
}

/* -------------------------------------------------------
   Config & Helpers
------------------------------------------------------- */

const ACADEMIC_YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year', 'Other'];
const SEMESTER_OPTIONS = ['1', '2', '3', '4', '5', '6', '7', '8'];

function buildFormState(source) {
  return {
    full_name: source?.full_name ?? '',
    bio: source?.bio ?? '',
    registration_number: source?.registration_number ?? '',
    roll_number: source?.roll_number ?? '',
    academic_year: source?.academic_year ?? '',
    semester: source?.semester !== undefined && source?.semester !== null ? String(source.semester) : '',
    session_year: source?.session_year ?? '',
    branch: source?.branch ?? '',
    github_url: source?.github_url ?? '',
    linkedin_url: source?.linkedin_url ?? '',
    portfolio_url: source?.portfolio_url ?? '',
  };
}

async function loadAcademicDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

const professionalLinksConfig = [
  {
    key: 'github_url',
    label: 'GitHub',
    icon: CodeRepoIcon,
    tone: 'violet',
    placeholder: 'https://github.com/username',
  },
  {
    key: 'linkedin_url',
    label: 'LinkedIn Profile',
    icon: ProfileIcon,
    tone: 'sky',
    placeholder: 'https://linkedin.com/in/username',
  },
  {
    key: 'portfolio_url',
    label: 'Portfolio',
    icon: Globe,
    tone: 'emerald',
    placeholder: 'https://your-portfolio.com',
  },
];

/* -------------------------------------------------------
   Main ProfilePage Component
------------------------------------------------------- */

const PHOTO_MAX_BYTES = 2 * 1024 * 1024;
const PHOTO_MIME_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const PHOTO_ACCEPT = Object.keys(PHOTO_MIME_EXT).join(',');
const photoBucket = () => supabase.storage.from('avatars');

function validatePhoto(file) {
  const extension = PHOTO_MIME_EXT[file.type];
  if (!extension) throw new Error('Choose a JPG, PNG, or WebP image.');
  if (!file.size || file.size > PHOTO_MAX_BYTES) throw new Error('Choose an image up to 2 MB.');
  return extension;
}

// Local-only photo editor. The original file never leaves this browser.
const PHOTO_SOURCE_MAX_BYTES = 15 * 1024 * 1024;
const PHOTO_SOURCE_MAX_PIXELS = 40_000_000;
const DEFAULT_CROP = { x: 0, y: 0, w: 1, h: 1 };
const clampCrop = (value, min, max) => Math.max(min, Math.min(max, value));
const orientedSize = (image, turns) => turns % 2
  ? { w: image.naturalHeight, h: image.naturalWidth }
  : { w: image.naturalWidth, h: image.naturalHeight };

function centeredCrop(size, ratio, factor = 1) {
  if (!ratio) return { ...DEFAULT_CROP };
  const r = ratio * size.h / size.w;
  const w = Math.min(1, r) * factor, h = Math.min(1, 1 / r) * factor;
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}

function moveCrop(c, dx, dy) {
  return { ...c, x: clampCrop(c.x + dx, 0, 1 - c.w), y: clampCrop(c.y + dy, 0, 1 - c.h) };
}

function resizeCrop(c, handle, dx, dy, size, ratio) {
  const sx = handle.includes('e') ? 1 : -1;
  const sy = handle.includes('s') ? 1 : -1;
  const ax = sx > 0 ? c.x : c.x + c.w;
  const ay = sy > 0 ? c.y : c.y + c.h;
  const maxW = sx > 0 ? 1 - ax : ax;
  const maxH = sy > 0 ? 1 - ay : ay;
  let w = clampCrop(c.w + sx * dx, Math.min(.035, maxW), maxW);
  let h = clampCrop(c.h + sy * dy, Math.min(.035, maxH), maxH);
  if (ratio) {
    const r = ratio * size.h / size.w;
    const limit = Math.min(maxW, maxH * r);
    const desired = Math.abs(dx / c.w) >= Math.abs(dy / c.h)
      ? c.w + sx * dx : (c.h + sy * dy) * r;
    w = clampCrop(desired, Math.min(limit, Math.max(.035, .035 * r)), limit);
    h = w / r;
  }
  return { x: sx > 0 ? ax : ax - w, y: sy > 0 ? ay : ay - h, w, h };
}

function scaleCrop(c, amount) {
  const scale = clampCrop(amount / Math.max(c.w, c.h), .035 / Math.max(c.w, c.h), 1 / Math.max(c.w, c.h));
  const w = c.w * scale, h = c.h * scale;
  return { x: clampCrop(c.x + (c.w - w) / 2, 0, 1 - w), y: clampCrop(c.y + (c.h - h) / 2, 0, 1 - h), w, h };
}

function drawOriented(context, image, size, edit) {
  context.translate(size.w / 2, size.h / 2);
  context.scale(edit.flip ? -1 : 1, 1);
  context.rotate(edit.turns * Math.PI / 2);
  context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
}

function drawPhotoCrop(canvas, image, edit, selection = DEFAULT_CROP) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Photo editing is not supported on this device.');
  const size = orientedSize(image, edit.turns);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(canvas.width / (size.w * selection.w), canvas.height / (size.h * selection.h));
  ctx.translate(-selection.x * size.w, -selection.y * size.h);
  drawOriented(ctx, image, size, edit);
  ctx.restore();
}

async function makeCroppedPhoto(image, edit, kind, selection) {
  const size = orientedSize(image, edit.turns);
  const w = selection.w * size.w, h = selection.h * size.h;
  const scale = Math.min(1, (kind === 'avatar' ? 640 : 1600) / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  if (kind === 'avatar') canvas.height = canvas.width;
  for (const quality of [0.92, 0.84, 0.72, 0.58]) {
    drawPhotoCrop(canvas, image, edit, selection);
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => result ? resolve(result) : reject(new Error('Could not export photo.')), 'image/jpeg', quality);
    });
    if (blob.size > 0 && blob.size <= PHOTO_MAX_BYTES) {
      const file = new File([blob], kind + '-cropped.jpg', { type: 'image/jpeg' });
      validatePhoto(file);
      return file;
    }
    if (quality <= 0.72) {
      canvas.width = Math.max(1, Math.round(canvas.width * .8));
      canvas.height = Math.max(1, Math.round(canvas.height * .8));
    }
  }
  throw new Error('Could not fit the cropped photo within 2 MB.');
}

function PhotoCropDialog({ source, onClose, onSave }) {
  const avatar = source.kind === 'avatar';
  const [image, setImage] = useState(null);
  const [failure, setFailure] = useState('');
  const [edit, setEdit] = useState({ turns: 0, flip: false });
  const [ratio, setRatio] = useState(avatar ? 1 : 0);
  const [selection, setSelection] = useState(DEFAULT_CROP);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [busy, setBusy] = useState(false);
  const lock = useRef(false), mounted = useRef(true), drag = useRef(null);
  const stageRef = useRef(null), viewportRef = useRef(null), canvasRef = useRef(null);
  const dialogRef = useRef(null), closeRef = useRef(null);

  useEffect(() => {
    mounted.current = true;
    const before = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });
    const url = URL.createObjectURL(source.file), decoded = new Image();
    let active = true;
    decoded.onload = () => {
      if (!active) return;
      if (!decoded.naturalWidth || !decoded.naturalHeight || decoded.naturalWidth * decoded.naturalHeight > PHOTO_SOURCE_MAX_PIXELS) {
        setFailure('Choose a photo below 40 megapixels.');
      } else {
        setImage(decoded);
        setSelection(centeredCrop(orientedSize(decoded, 0), avatar ? 1 : 0, avatar ? .86 : 1));
      }
    };
    decoded.onerror = () => { if (active) setFailure('Could not read this photo. Choose another JPG, PNG or WebP.'); };
    decoded.src = url;
    return () => {
      active = false; mounted.current = false; drag.current = null;
      decoded.onload = null; decoded.onerror = null; URL.revokeObjectURL(url);
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
    };
  }, [source.file, avatar]);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setStage({ w: Math.max(1, el.clientWidth - 24), h: Math.max(1, el.clientHeight - 24) });
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    window.addEventListener('resize', measure);
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure); };
  }, []);

  const size = image ? orientedSize(image, edit.turns) : { w: 1, h: 1 };
  const fit = Math.min(stage.w / size.w, stage.h / size.h);
  const previewScale = Math.min(1, 1000 / Math.max(size.w, size.h));
  const previewW = Math.max(1, Math.round(size.w * previewScale));
  const previewH = Math.max(1, Math.round(size.h * previewScale));

  useLayoutEffect(() => {
    if (image && canvasRef.current) {
      try { drawPhotoCrop(canvasRef.current, image, edit); }
      catch (error) { setFailure(error.message || 'Unable to preview photo.'); }
    }
  }, [image, edit, previewW, previewH]);

  useEffect(() => { if (busy) dialogRef.current?.focus({ preventScroll: true }); }, [busy]);

  const rotate = (direction) => {
    const turns = (edit.turns + direction + 4) % 4;
    setEdit({ ...edit, turns });
    setSelection(centeredCrop(orientedSize(image, turns), ratio, avatar ? .86 : 1));
  };
  const reset = () => {
    setEdit({ turns: 0, flip: false }); setRatio(avatar ? 1 : 0);
    setSelection(centeredCrop(orientedSize(image, 0), avatar ? 1 : 0, avatar ? .86 : 1));
  };
  const chooseRatio = (next) => {
    setRatio(next);
    if (next) setSelection(centeredCrop(size, next));
  };
  const flip = () => {
    setEdit((prev) => ({ ...prev, flip: !prev.flip }));
    setSelection((prev) => ({ ...prev, x: 1 - prev.x - prev.w }));
  };
  const startDrag = (event, handle) => {
    if (busy || drag.current || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    event.stopPropagation();
    const rect = viewport.getBoundingClientRect();
    drag.current = { id: event.pointerId, handle, x: event.clientX, y: event.clientY, rect, selection };
    viewport.setPointerCapture(event.pointerId);
  };
  const move = (event) => {
    const d = drag.current;
    if (busy || !d || d.id !== event.pointerId) return;
    const dx = (event.clientX - d.x) / d.rect.width, dy = (event.clientY - d.y) / d.rect.height;
    setSelection(d.handle === 'move' ? moveCrop(d.selection, dx, dy) : resizeCrop(d.selection, d.handle, dx, dy, size, ratio));
  };
  const endDrag = (event) => { if (drag.current?.id === event.pointerId) drag.current = null; };
  const keyboard = (event, handle) => {
    if (busy) return;
    const step = event.shiftKey ? .04 : .01;
    const dir = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (!dir) return;
    event.preventDefault(); event.stopPropagation();
    setSelection((c) => handle === 'move' ? moveCrop(c, ...dir) : resizeCrop(c, handle, ...dir, size, ratio));
  };
  const close = () => { if (!lock.current) onClose(); };
  const onDialogKeyDown = (event) => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return; }
    if (event.key !== 'Tab') return;
    const controls = Array.from(dialogRef.current?.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex="0"]') || []);
    if (!controls.length) { event.preventDefault(); return; }
    const first = controls[0], last = controls[controls.length - 1];
    if (document.activeElement === dialogRef.current || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault(); (event.shiftKey ? last : first).focus();
    }
  };
  const save = async () => {
    if (!image || failure || lock.current) return;
    lock.current = true; setBusy(true);
    try {
      const file = await makeCroppedPhoto(image, edit, source.kind, selection);
      if (mounted.current) await onSave(file);
    } catch (error) { toast.error(error?.message || 'Could not prepare the photo.'); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };

  const fraction = Math.max(selection.w, selection.h);
  const controlClass = 'rf-matte-action rf-action-neutral';
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-2.5 backdrop-blur-[3px] sm:p-6"
      onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <section ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={avatar ? 'Crop profile photo' : 'Crop cover photo'}
        data-crop-kind={source.kind} onKeyDown={onDialogKeyDown}
        className="rf-premium-editor rf-photo-crop-dialog profile-cover-preview-content">
        <header className="rf-editor-header flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="rf-editor-icon grid h-9 w-9 shrink-0 place-items-center rounded-full"><Crop size={18} /></span>
            <div className="min-w-0">
              <h2 className="rf-editor-title">{avatar ? 'Crop profile photo' : 'Crop cover photo'}</h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{avatar ? 'Circular profile preview' : 'Select any part of your photo'}</p>
            </div>
          </div>
          <button ref={closeRef} type="button" aria-label="Close editor" disabled={busy} onClick={close} className={cn(controlClass, 'grid h-9 w-9 shrink-0 place-items-center')}><X size={16} /></button>
        </header>
        <div className="rf-editor-body">
          <div ref={stageRef} className="rf-crop-stage">
            {failure ? <p role="alert" className="px-3 text-center text-sm text-rose-600 dark:text-rose-400">{failure}</p> : !image ? (
              <div className="grid place-items-center gap-2 text-zinc-600 dark:text-zinc-300"><ProfileRabbit label="Preparing photo" size={40} /><span className="text-xs">Preparing photo…</span></div>
            ) : (
              <div ref={viewportRef} className="rf-crop-viewport" style={{ width: size.w * fit, height: size.h * fit }}
                onPointerMove={move} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
                <canvas ref={canvasRef} width={previewW} height={previewH} aria-label="Full original photo" />
                <div className="rf-crop-selection" style={{ left: selection.x * 100 + '%', top: selection.y * 100 + '%', width: selection.w * 100 + '%', height: selection.h * 100 + '%' }}
                  tabIndex={busy ? -1 : 0} role="group" aria-label="Selected crop, use arrow keys to move" onKeyDown={(e) => keyboard(e, 'move')} onPointerDown={(e) => startDrag(e, 'move')}>
                  <div className={cn('rf-crop-mask', avatar && 'rf-crop-circle')}>
                    <div className="rf-crop-grid" aria-hidden="true"><i /><i /><i /><i /></div>
                  </div>
                  {['nw', 'ne', 'sw', 'se'].map((corner) => (
                    <button key={corner} type="button" className={'rf-crop-handle rf-crop-' + corner} aria-label={'Resize crop ' + corner} disabled={busy}
                      onPointerDown={(e) => startDrag(e, corner)} onKeyDown={(e) => keyboard(e, corner)}><span /></button>
                  ))}
                </div>
              </div>
            )}
          </div>
          {image && !failure && <>
            <div className="rf-crop-caption"><span>Drag box · Resize corners</span><span className="tabular-nums">{Math.max(1, Math.round(selection.w * size.w))} × {Math.max(1, Math.round(selection.h * size.h))}</span></div>
            {!avatar && <div className="rf-editor-ratios" aria-label="Crop ratio">
              {[[0,'Free'],[4,'4:1'],[16/9,'16:9'],[1,'1:1']].map(([value, label]) => <button key={label} type="button" disabled={busy} aria-pressed={ratio === value} onClick={() => chooseRatio(value)} className={controlClass}>{label}</button>)}
            </div>}
            <div className="rf-editor-zoom">
              <span className="shrink-0 text-xs font-medium">Crop size</span>
              <input aria-label="Crop size" type="range" min=".035" max="1" step=".005" value={fraction} disabled={busy}
                onChange={(e) => setSelection((c) => scaleCrop(c, Number(e.target.value)))}
                style={{ '--rf-range-value': ((fraction - .035) / .965 * 100) + '%' }} className="rf-photo-range min-w-0 flex-1" />
              <span className="rf-editor-zoom-value tabular-nums">{Math.round(fraction * 100)}%</span>
            </div>
            <div className="rf-editor-tools">
              <button type="button" disabled={busy} onClick={() => rotate(-1)} aria-label="Rotate left" className={controlClass}><RotateCcw size={15} /> Left</button>
              <button type="button" disabled={busy} onClick={() => rotate(1)} aria-label="Rotate right" className={controlClass}><RotateCw size={15} /> Right</button>
              <button type="button" disabled={busy} aria-pressed={edit.flip} onClick={flip} className={controlClass}><FlipHorizontal2 size={15} /> Flip</button>
              <button type="button" disabled={busy} onClick={reset} className={controlClass}><RefreshCwIcon size={15} /> Reset</button>
            </div>
          </>}
        </div>
        <footer className="rf-editor-footer">
          <button type="button" disabled={busy} onClick={close} className={secondaryButton}>Cancel</button>
          <button type="button" disabled={!image || Boolean(failure) || busy} aria-busy={busy} onClick={save} className={primaryButton}>
            {busy ? <ProfileRabbit label="Saving photo" size={25} /> : <Check size={15} />}
            {busy ? 'Saving…' : 'Save photo'}
          </button>
        </footer>
      </section>
    </div>, document.body,
  );
}

async function uploadProfilePhoto(userId, kind, file, extension) {
  // Unique keys prevent stale browser/CDN caches and avoid overwriting the saved photo.
  const path = `${userId}/${kind}-${crypto.randomUUID()}.${extension}`;
  const { error } = await photoBucket().upload(path, file, {
    upsert: false, contentType: file.type, cacheControl: '3600',
  });
  if (error) throw error;
  return path;
}

function publicPhotoUrl(path) {
  return path ? photoBucket().getPublicUrl(path).data.publicUrl : null;
}

function ownedPhotoPath(path, userId, kind) {
  if (typeof path !== 'string' || !path.startsWith(userId + '/')) return null;
  const filename = path.slice(userId.length + 1);
  return new RegExp('^' + kind + '(?:-[0-9a-f-]{36})?\\.(?:jpg|jpeg|png|webp)$', 'i').test(filename) ? path : null;
}

function avatarStoragePath(url, userId) {
  try {
    const current = new URL(url);
    const bucketRoot = new URL(publicPhotoUrl('avatar.jpg'));
    if (current.origin !== bucketRoot.origin) return null;
    const marker = ['/storage/v1/object/public/avatars/', '/storage/v1/object/sign/avatars/']
      .find((prefix) => current.pathname.startsWith(prefix));
    return marker ? ownedPhotoPath(decodeURIComponent(current.pathname.slice(marker.length)), userId, 'avatar') : null;
  } catch {
    return null; // External or legacy data URL: never delete an unrelated object.
  }
}

async function removePreviousPhoto(path, userId, kind) {
  const owned = ownedPhotoPath(path, userId, kind);
  if (!owned) return;
  try {
    const { error } = await photoBucket().remove([owned]);
    if (error) throw error;
  } catch (error) {
    console.warn('Previous photo cleanup failed:', error);
  }
}

async function readMyCover() {
  const { data, error } = await supabase.rpc('get_my_profile_cover');
  if (error) throw error;
  return data || null;
}

export default function ProfilePage() {
  const pageRef = useRef(null);
  const { profile, user, refreshProfile } = useAuth();
  const queryClient = useQueryClient();
  const coverKey = ['researchflow-profile-cover', user?.id];
  const { data: coverPath = null, isLoading: coverPending, isError: coverError, refetch: reloadCover } = useQuery({
    queryKey: coverKey,
    queryFn: readMyCover,
    enabled: Boolean(user?.id),
    staleTime: 5 * 60_000,
    retry: false,
  });
  const [coverBusy, setCoverBusy] = useState('');
  const [cropSource, setCropSource] = useState(null);
  const [confirmCoverDelete, setConfirmCoverDelete] = useState(false);
  const [coverMenuOpen, setCoverMenuOpen] = useState(false);
  const [viewCoverOpen, setViewCoverOpen] = useState(false);
  const coverMenuRef = useRef(null);
  const coverPreviewCloseRef = useRef(null);
  const [failedCoverPath, setFailedCoverPath] = useState(null);
  const coverInputRef = useRef(null);
  const photoMutation = useRef(false);
  const profileAction = useRef(null);
  const coverUrl = coverPath && failedCoverPath !== coverPath ? publicPhotoUrl(coverPath) : null;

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

  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState(() => buildFormState(profile));
  const formStateRef = useRef(formState);
  formStateRef.current = formState;

  useEffect(() => {
    if (!isEditing) {
      const synced = buildFormState(profile);
      setFormState(synced);
      formStateRef.current = synced;
    }
  }, [isEditing, profile]);

  const setField = (key, value) => {
    setFormState((prev) => {
      const next = { ...prev, [key]: value };
      formStateRef.current = next;
      return next;
    });
  };

  const {
    data: departments = [],
    isFetching: departmentsLoading,
    isError: departmentsFailed,
    refetch: reloadDepartments,
  } = useQuery({
    queryKey: ['researchflow-academic-departments'],
    queryFn: loadAcademicDepartments,
    enabled: isEditing || Boolean(profile?.branch),
    staleTime: 60_000,
    retry: false,
  });

  const branchCode = profile?.branch?.trim();
  const departmentName = departments.find(
    ({ code }) => code?.trim().toUpperCase() === branchCode?.toUpperCase(),
  )?.name;
  const branchLabel = departmentName ? `${departmentName} (${branchCode})` : branchCode || 'Not specified';

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedLinkKey, setCopiedLinkKey] = useState('');
  const [copyingLinkKey, setCopyingLinkKey] = useState('');
  const copyLock = useRef(false);
  const copyTimer = useRef(null);
  const pageMounted = useRef(true);
  useEffect(() => {
    pageMounted.current = true;
    return () => {
      pageMounted.current = false;
      clearTimeout(copyTimer.current);
    };
  }, []);

  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const [viewPhotoOpen, setViewPhotoOpen] = useState(false);
  const [confirmDeleteInline, setConfirmDeleteInline] = useState(false);
  const [deletingPhoto, setDeletingPhoto] = useState(false);

  useEffect(() => {
    if (!viewPhotoOpen && !viewCoverOpen && !cropSource) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [viewPhotoOpen, viewCoverOpen, cropSource]);

  useEffect(() => {
    if (viewCoverOpen) coverPreviewCloseRef.current?.focus({ preventScroll: true });
  }, [viewCoverOpen]);

  const fileRef = useRef(null);
  const photoMenuRef = useRef(null);

  useAssistantPrefill(
    profile ? 'profile' : null,
    (draft) => {
      const saved = buildFormState(profile);
      const current = isEditing ? { ...saved, ...formStateRef.current } : saved;
      const next = mergePrefill(current, draft);
      const changedKeys = Object.keys(saved).filter((key) => next[key] !== current[key]);

      if (changedKeys.length) {
        const updated = { ...formStateRef.current };
        for (const key of changedKeys) {
          updated[key] = next[key];
        }
        setFormState(updated);
        formStateRef.current = updated;
        setIsEditing(true);
      }

      return changedKeys;
    },
    user?.id,
  );

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (deletingPhoto || coverBusy) return;
      if (coverMenuRef.current && !coverMenuRef.current.contains(event.target)) {
        setCoverMenuOpen(false);
        if (!viewCoverOpen) setConfirmCoverDelete(false);
      }
      if (photoMenuRef.current && !photoMenuRef.current.contains(event.target)) {
        setPhotoMenuOpen(false);
        setConfirmDeleteInline(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape' && !cropSource && !deletingPhoto && !coverBusy) {
        setPhotoMenuOpen(false);
        setConfirmDeleteInline(false);
        setViewPhotoOpen(false);
        setCoverMenuOpen(false);
        setViewCoverOpen(false);
        setConfirmCoverDelete(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [deletingPhoto, coverBusy, viewCoverOpen, cropSource]);

  const copyLinkToClipboard = async (key, urlValue) => {
    const trimmed = String(urlValue || '').trim();
    if (!trimmed || copyLock.current) return;
    copyLock.current = true;
    setCopyingLinkKey(key);
    clearTimeout(copyTimer.current);
    setCopiedLinkKey('');
    try {
      await navigator.clipboard.writeText(trimmed);
      if (pageMounted.current) {
        setCopiedLinkKey(key);
        copyTimer.current = setTimeout(() => setCopiedLinkKey(''), 1800);
      }
      toast.success('Link copied to clipboard');
    } catch {
      toast.error('Unable to copy link');
    } finally {
      copyLock.current = false;
      if (pageMounted.current) setCopyingLinkKey('');
    }
  };

  const isValidUrl = (val) => {
    const trimmed = String(val || '').trim();
    if (!trimmed) return true;
    try {
      const url = new URL(trimmed);
      return ['http:', 'https:'].includes(url.protocol);
    } catch {
      return false;
    }
  };

  const onSave = async (event) => {
    event?.preventDefault();
    if (!isEditing || !user?.id || profileAction.current || photoMutation.current) return;
    const values = formStateRef.current;

    if (!values.full_name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    for (const item of professionalLinksConfig) {
      if (!isValidUrl(values[item.key])) {
        toast.error(`Enter a valid URL for ${item.label} including https://`);
        return;
      }
    }

    profileAction.current = 'save';
    setSaving(true);

    try {
      const payload = {
        full_name: values.full_name.trim(),
        bio: values.bio.trim() || null,
        registration_number: values.registration_number.trim() || null,
        roll_number: values.roll_number.trim() || null,
        academic_year: values.academic_year.trim() || null,
        semester: values.semester.trim() || null,
        session_year: String(values.session_year ?? '').trim() || null,
        branch: values.branch.trim() || null,
        github_url: values.github_url.trim() || null,
        linkedin_url: values.linkedin_url.trim() || null,
        portfolio_url: values.portfolio_url.trim() || null,
      };

      await api.updateProfile(payload);
      await refreshProfile?.();

      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error?.message || 'Failed to update profile');
    } finally {
      profileAction.current = null;
      setSaving(false);
    }
  };

  const selectPhotoForCrop = (event, kind) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !user?.id || photoMutation.current || profileAction.current || cropSource) return;
    if (!PHOTO_MIME_EXT[file.type] || !file.size) {
      toast.error('Choose a JPG, PNG or WebP image.');
      return;
    }
    if (file.size > PHOTO_SOURCE_MAX_BYTES) {
      toast.error('Choose a photo up to 15 MB for editing.');
      return;
    }
    if (kind === 'cover' && coverError) {
      toast.error('Cover photo setup is unavailable. Refresh and try again.');
      return;
    }
    setPhotoMenuOpen(false);
    setConfirmDeleteInline(false);
    setViewPhotoOpen(false);
    setCoverMenuOpen(false);
    setConfirmCoverDelete(false);
    setViewCoverOpen(false);
    setCropSource({ file, kind, userId: user.id });
  };

  const uploadAvatar = async (file) => {
    if (!file || !user?.id || photoMutation.current || profileAction.current || saving || refreshing) return false;

    let extension;
    try { extension = validatePhoto(file); }
    catch (error) { toast.error(error.message); return false; }

    photoMutation.current = true;
    setUploading(true);
    try {
      const previous = avatarStoragePath(profile?.avatar_url, user.id);
      const path = await uploadProfilePhoto(user.id, 'avatar', file, extension);
      await api.updateProfile({ avatar_url: publicPhotoUrl(path) });
      await removePreviousPhoto(previous, user.id, 'avatar');
      try { await refreshProfile?.(); } catch (error) { console.warn('Profile refresh failed:', error); }
      setPhotoMenuOpen(false);
      setConfirmDeleteInline(false);
      setViewPhotoOpen(false);
      toast.success('Profile photo updated');
      return true;
    } catch (error) {
      console.error('Profile photo upload failed:', error);
      toast.error(error?.message || 'Photo upload failed. Check avatars storage permissions.');
      return false;
    } finally {
      setUploading(false);
      photoMutation.current = false;
    }
  };

  const onDeleteAvatar = async () => {
    if (!user?.id || !profile?.avatar_url || photoMutation.current || profileAction.current || saving || refreshing) return;
    photoMutation.current = true;
    setDeletingPhoto(true);
    try {
      const previous = avatarStoragePath(profile.avatar_url, user.id);
      await api.updateProfile({ avatar_url: null });
      await removePreviousPhoto(previous, user.id, 'avatar');
      try { await refreshProfile?.(); } catch (error) { console.warn('Profile refresh failed:', error); }
      setPhotoMenuOpen(false);
      setConfirmDeleteInline(false);
      setViewPhotoOpen(false);
      toast.success('Profile photo deleted');
    } catch (error) {
      console.error('Profile photo deletion failed:', error);
      toast.error(error?.message || 'Could not delete profile photo');
    } finally {
      setDeletingPhoto(false);
      photoMutation.current = false;
    }
  };

  const changeCover = async (file) => {
    if (!user?.id || photoMutation.current || profileAction.current || saving || refreshing) return false;
    if (coverError) {
      toast.error('Cover photo setup is unavailable. Refresh or run the cover photo SQL setup.');
      return false;
    }
    let extension;
    if (file) {
      try { extension = validatePhoto(file); }
      catch (error) { toast.error(error.message); return false; }
    }
    photoMutation.current = true;
    setCoverBusy(file ? 'uploading' : 'removing');
    setConfirmCoverDelete(false);
    setCoverMenuOpen(false);
    try {
      await queryClient.cancelQueries({ queryKey: coverKey, exact: true });
      const path = file ? await uploadProfilePhoto(user.id, 'cover', file, extension) : null;
      const { data: previous, error } = await supabase.rpc('set_my_profile_cover', { p_path: path });
      if (error) throw error;
      queryClient.setQueryData(coverKey, path);
      setFailedCoverPath(null);
      if (previous !== path) await removePreviousPhoto(previous, user.id, 'cover');
      setViewCoverOpen(false);
      toast.success(file ? 'Cover photo updated' : 'Cover photo removed');
      return true;
    } catch (error) {
      console.error('Cover photo update failed:', error);
      toast.error(error?.message || 'Could not save cover photo. Please try again.');
      return false;
    } finally {
      setCoverBusy('');
      photoMutation.current = false;
    }
  };

  const saveCroppedPhoto = async (file) => {
    if (!cropSource || cropSource.userId !== user?.id) {
      toast.error('Your session changed. Please select the photo again.');
      return false;
    }
    const saved = cropSource.kind === 'avatar' ? await uploadAvatar(file) : await changeCover(file);
    if (saved) setCropSource(null);
    return saved;
  };

  const handleRefresh = async () => {
    if (!user?.id || profileAction.current || photoMutation.current || refreshing || saving || uploading || deletingPhoto || Boolean(coverBusy)) return;
    profileAction.current = 'refresh';
    setRefreshing(true);

    try {
      const [profileResult, departmentResult, coverResult] = await Promise.allSettled([
        refreshProfile(),
        isEditing || branchCode ? reloadDepartments({ throwOnError: true, cancelRefetch: false }) : Promise.resolve(),
        user?.id ? reloadCover({ throwOnError: true, cancelRefetch: false }) : Promise.resolve(),
      ]);
      if (coverResult.status === 'fulfilled') setFailedCoverPath(null);

      if (profileResult.status === 'rejected' || !profileResult.value) {
        toast.error('Could not refresh your profile');
      } else if (coverResult.status === 'rejected') {
        toast.warning('Profile refreshed. Cover photo could not be updated.');
      } else if (departmentResult.status === 'rejected') {
        toast.warning('Profile refreshed. Department information could not be updated.');
      } else {
        toast.success(isEditing ? 'Profile refreshed. Unsaved edits kept.' : 'Profile refreshed');
      }
    } catch {
      toast.error('Could not refresh your profile');
    } finally {
      profileAction.current = null;
      setRefreshing(false);
    }
  };

  const startEditing = ({ scrollToTopOnMobile = false } = {}) => {
    if (profileAction.current || photoMutation.current || saving || refreshing || uploading || deletingPhoto || Boolean(coverBusy)) return;
    const prefilled = buildFormState(profile);
    setFormState(prefilled);
    formStateRef.current = prefilled;
    setIsEditing(true);

    if (scrollToTopOnMobile) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop > 0) {
          parent.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    }
  };

  const cancelEdit = () => {
    if (profileAction.current || photoMutation.current) return;
    const resetValues = buildFormState(profile);
    setFormState(resetValues);
    formStateRef.current = resetValues;
    setIsEditing(false);
  };

  const actionBusy = saving || refreshing || uploading || deletingPhoto || Boolean(coverBusy) || Boolean(cropSource);
  const branchBusy = departmentsLoading && !refreshing && !actionBusy;
  const coverLookupBusy = coverPending && !refreshing && !actionBusy;
  const refreshControl = (
    <RabbitRefreshButton
      refreshing={refreshing}
      onClick={handleRefresh}
      disabled={!user?.id || saving || uploading || deletingPhoto || Boolean(coverBusy) || Boolean(cropSource)}
      iconOnly
      minimumBusyMs={0}
      size={30}
      label="Refresh profile"
      busyLabel="Refreshing profile…"
      eyeColor="#71717a"
      className="rf-matte-action rf-action-neutral profile-rabbit-refresh inline-flex items-center justify-center rounded-full border-0 bg-zinc-100 text-zinc-700 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-800 dark:text-zinc-200"
    />
  );

  return (
    <div
      ref={pageRef}
      data-rf-profile-ui="neutral-colored-icons-v4"
      className="rf-premium-profile profile-page w-full min-w-0 space-y-3.5 pb-[calc(6.5rem+env(safe-area-inset-bottom))] text-zinc-950 dark:text-white sm:space-y-5 md:pb-10"
    >
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Profile', icon: UserRound }]} />
      </div>

      {/* Tablet and desktop header only */}
      <section className={cn(card, 'profile-header-card hidden min-h-[80px] px-5 py-3.5 md:block')}>
        <div className="flex min-w-0 items-center justify-between gap-2 sm:gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <span className={cn(iconBox, ICON_SURFACE.violet, 'h-11 w-11')}>
              <UserRound size={18} className={ICON_TONE.violet} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white lg:text-2xl">
                  My Profile
                </h1>
                <span className="hidden shrink-0 items-center rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold capitalize leading-4 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 sm:inline-flex">
                  {profile?.role || 'Student'}
                </span>
              </div>
              <p className={cn('mt-0.5 hidden text-sm leading-5 md:block', muted)}>
                View and edit your personal information, academic details and professional links.
              </p>
            </div>
          </div>

          <div className="profile-header-actions flex shrink-0 items-center gap-2">
            {refreshControl}

            {!isEditing ? (
              <button
                type="button"
                onClick={() => startEditing({ scrollToTopOnMobile: false })}
                disabled={actionBusy}
                className={cn(editButton, 'hidden min-h-10 w-auto px-4 md:inline-flex')}
              >
                <Edit3 size={15} className={ICON_TONE.sky} />
                <span>Edit profile</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={cancelEdit}
                disabled={actionBusy}
                className={cn(secondaryButton, 'hidden min-h-10 w-auto px-4 md:inline-flex')}
              >
                <X size={15} />
                <span>Cancel</span>
              </button>
            )}
          </div>
        </div>

      </section>

      {/* Top Profile Card */}
      <section className={cn(card, 'overflow-visible max-md:!mt-3')}>
        <div className="relative h-20 rounded-t-[28px] bg-zinc-100/90 dark:bg-zinc-800/80 sm:h-36 sm:rounded-t-[34px]">
          <div className="absolute inset-0 overflow-hidden rounded-t-[28px] sm:rounded-t-[34px]">
            {coverLookupBusy && (
              <div className="profile-cover-loader text-violet-600 dark:text-violet-400">
                <ProfileRabbit label="Loading cover photo" size={36} />
              </div>
            )}
            {coverUrl && (
              <button
                type="button"
                data-square-btn
                disabled={actionBusy}
                onClick={() => {
                  setCoverMenuOpen(false);
                  setConfirmCoverDelete(false);
                  setViewPhotoOpen(false);
                  setViewCoverOpen(true);
                }}
                aria-label="View cover photo"
                title="View cover photo"
                className="block h-full w-full cursor-zoom-in disabled:cursor-default"
              >
                <img
                  key={coverPath}
                  src={coverUrl}
                  alt="Profile cover"
                  className="h-full w-full object-cover object-center"
                  onError={() => setFailedCoverPath(coverPath)}
                />
              </button>
            )}
          </div>
          <input
            ref={coverInputRef}
            type="file"
            accept={PHOTO_ACCEPT}
            onChange={(event) => selectPhotoForCrop(event, 'cover')}
            className="hidden"
            aria-label="Choose cover photo, maximum 15 MB before cropping"
          />
          <div ref={coverMenuRef} className="absolute right-2.5 top-2.5 z-30 sm:right-4 sm:top-3">
            {!(viewCoverOpen && coverUrl && coverBusy) && (
              <button
                type="button"
                aria-label={coverBusy ? 'Updating cover photo' : coverPath ? 'Cover photo options' : 'Add cover photo'}
                title={coverBusy ? 'Updating cover photo' : coverPath ? 'Cover photo options' : 'Add cover photo'}
                aria-expanded={coverPath ? coverMenuOpen : undefined}
                aria-busy={Boolean(coverBusy)}
                disabled={!user?.id || coverPending || actionBusy}
                onClick={() => {
                  setPhotoMenuOpen(false);
                  setConfirmDeleteInline(false);
                  setConfirmCoverDelete(false);
                  if (coverPath) setCoverMenuOpen((open) => !open);
                  else coverInputRef.current?.click();
                }}
                className={cn('rf-matte-action rf-action-neutral grid h-10 w-10 place-items-center rounded-full border-0 bg-white/95 text-zinc-700 shadow-none transition-colors hover:bg-zinc-100 disabled:opacity-60 dark:bg-zinc-900/95 dark:text-zinc-200 dark:hover:bg-zinc-800', coverBusy && 'profile-action-busy')}
              >
                {coverBusy && !cropSource ? <ProfileRabbit size={28} label={coverBusy === 'removing' ? 'Removing cover photo' : 'Uploading cover photo'} className="text-violet-600 dark:text-violet-400" /> : <Camera size={17} className={ICON_TONE.violet} />}
              </button>
            )}

            {coverMenuOpen && !coverBusy && (
              <div className="profile-cover-popover absolute right-0 top-full mt-2 w-52 max-w-[calc(100vw-3rem)] rounded-[24px] border-0 bg-white p-2 shadow-lg dark:bg-zinc-900">
                {!confirmCoverDelete ? (
                  <>
                    {coverUrl && (
                      <button type="button" disabled={actionBusy}
                        onClick={() => { setCoverMenuOpen(false); setViewPhotoOpen(false); setViewCoverOpen(true); }}
                        className={cn(editButton, menuAction)}>
                        <Eye size={16} className={ICON_TONE.sky} /> View photo
                      </button>
                    )}
                    <button type="button" disabled={actionBusy}
                      onClick={() => { setCoverMenuOpen(false); coverInputRef.current?.click(); }}
                      className={cn(violetButton, menuAction, "mt-0.5")}>
                      <Camera size={16} className={ICON_TONE.violet} /> Change photo
                    </button>
                    <button type="button" disabled={actionBusy}
                      onClick={() => setConfirmCoverDelete(true)}
                      className={cn(dangerButton, menuAction, "mt-0.5")}>
                      <Trash2 size={16} className="rf-profile-tone-rose" /> Delete photo
                    </button>
                  </>
                ) : (
                  <div className="space-y-2 p-2" role="group" aria-label="Confirm cover deletion">
                    <p className="text-sm font-semibold">Delete cover photo?</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button type="button" onClick={() => setConfirmCoverDelete(false)} className={cn(secondaryButton, 'min-h-9 px-2 py-1.5 text-xs')}>Cancel</button>
                      <button type="button" disabled={actionBusy} onClick={() => changeCover(null)} className={cn(dangerButton, 'min-h-9 px-2 py-1.5 text-xs')}>Delete</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="relative px-4 pb-6 sm:px-8 sm:pb-8">
          <div className="absolute right-4 top-3 md:hidden sm:right-8">
            {refreshControl}
          </div>
          <div
            ref={photoMenuRef}
            className="absolute -top-14 left-4 z-20 sm:-top-16 sm:left-8"
          >
            <div className="group relative h-28 w-28 sm:h-32 sm:w-32">
              <div className="relative h-full w-full overflow-hidden rounded-full border-4 border-white bg-zinc-100 dark:border-zinc-900 dark:bg-zinc-800">
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => {
                    setCoverMenuOpen(false);
                    setConfirmCoverDelete(false);
                    setPhotoMenuOpen((open) => !open);
                    setConfirmDeleteInline(false);
                  }}
                  className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:opacity-70"
                  aria-label="Open profile photo options"
                  aria-expanded={photoMenuOpen}
                >
                  {uploading && !cropSource ? (
                    <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      <ProfileRabbit size={48} label="Uploading profile photo" className="text-violet-600 dark:text-violet-400" />
                    </div>
                  ) : profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile?.full_name || 'Profile'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
                      <UserRound size={48} />
                    </div>
                  )}
                </button>

                {!actionBusy && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoMenuOpen((open) => !open);
                      setConfirmDeleteInline(false);
                    }}
                    title="Photo options"
                    aria-label="Photo options"
                    className="absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-zinc-900 shadow-md">
                      <Edit3 size={17} className={ICON_TONE.sky} />
                    </span>
                  </button>
                )}
              </div>

              {photoMenuOpen && (
                <div className="profile-cover-popover absolute left-0 top-full z-40 mt-3 w-52 overflow-visible rounded-[24px] border-0 bg-white p-2 shadow-lg dark:bg-zinc-900">
                  {profile?.avatar_url && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoMenuOpen(false);
                        setConfirmDeleteInline(false);
                        setViewPhotoOpen(true);
                      }}
                      className={cn(editButton, menuAction)}
                    >
                      <Eye size={16} className={ICON_TONE.sky} />
                      <span>View photo</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => {
                      setPhotoMenuOpen(false);
                      setConfirmDeleteInline(false);
                      fileRef.current?.click();
                    }}
                    className={cn(violetButton, menuAction, "mt-0.5")}
                  >
                    <Camera size={16} className={ICON_TONE.violet} />
                    <span>Change photo</span>
                  </button>

                  {profile?.avatar_url && (
                    <div className="relative">
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => setConfirmDeleteInline((prev) => !prev)}
                        className={cn(dangerButton, menuAction, "mt-0.5")}
                      >
                        <Trash2 size={16} className="rf-profile-tone-rose" />
                        <span>Delete photo</span>
                      </button>

                      {confirmDeleteInline && (
                        <div
                          role="alertdialog"
                          aria-label="Confirm delete profile photo"
                          className="profile-cover-popover absolute left-0 top-full z-50 mt-2 flex w-56 flex-col gap-2.5 rounded-[22px] border-0 bg-white p-3 shadow-lg dark:bg-zinc-900 sm:left-full sm:top-1/2 sm:ml-2.5 sm:mt-0 sm:-translate-y-1/2"
                        >
                          <p className="px-1 text-xs font-semibold text-zinc-900 dark:text-white">
                            Delete this photo?
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => setConfirmDeleteInline(false)}
                              className={cn(secondaryButton, 'min-h-9 flex-1 px-3 py-1.5 text-xs')}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={actionBusy}
                              aria-busy={deletingPhoto}
                              onClick={onDeleteAvatar}
                              className={cn(
                                dangerButton,
                                deletingPhoto && 'profile-action-busy',
                                'min-h-9 flex-1 px-3 py-1.5 text-xs',
                              )}
                            >
                              {deletingPhoto ? (
                                <ProfileRabbit size={26} label="Deleting profile photo" eyeColor="#e11d48" />
                              ) : (
                                <Trash2 size={13} className="rf-profile-tone-rose" />
                              )}
                              <span>{deletingPhoto ? '...' : 'Delete'}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <input
                ref={fileRef}
                type="file"
                accept={PHOTO_ACCEPT}
                className="hidden"
                onChange={(event) => selectPhotoForCrop(event, 'avatar')}
              />
            </div>
          </div>

          <div className="pt-16 sm:pt-20">
            <div className="min-w-0">
              {isEditing ? (
                <div className="max-w-md">
                  <Field label="Full name" htmlFor="profile-full-name" required>
                    <IconInput
                      id="profile-full-name"
                      name="full_name"
                      icon={UserRound}
                      tone="violet"
                      value={formState.full_name}
                      onChange={(e) => setField('full_name', e.target.value)}
                      placeholder="Your full name"
                    />
                  </Field>
                </div>
              ) : (
                <h2 className="break-words text-2xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                  {profile?.full_name || 'Your Name'}
                </h2>
              )}

              <div className={cn('mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm', muted)}>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-0.5 text-xs font-semibold capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                  {profile?.role || 'Student'}
                </span>

                {user?.email && (
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-xs sm:text-sm">
                    <Mail size={14} className={ICON_TONE.orange} />
                    <span className="break-all">{user.email}</span>
                  </span>
                )}
              </div>

              <div className="mt-4 max-w-2xl">
                {isEditing ? (
                  <Field label="Bio" htmlFor="profile-bio">
                    <textarea
                      id="profile-bio"
                      name="bio"
                      className={textArea}
                      maxLength={500}
                      value={formState.bio}
                      onChange={(e) => setField('bio', e.target.value)}
                      placeholder="Write a short introduction about yourself..."
                    />
                  </Field>
                ) : (
                  <p className="break-words text-sm leading-6 text-zinc-600 dark:text-zinc-300">
                    {profile?.bio || 'No bio added yet. Click “Edit profile” to add one.'}
                  </p>
                )}
              </div>
            </div>


          </div>
        </div>
      </section>

      <form id="profile-edit-form" onSubmit={onSave} className="space-y-4 sm:space-y-5">
        {/* 01: Academic Information */}
        <section className={cn(card, 'p-4 sm:p-6')}>
          <SectionHeading
            icon={GraduationCap}
            title="Academic Information"
            description="Your college identifiers and current study details."
            tone="emerald"
          />

          {isEditing ? (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field label="Registration number" htmlFor="profile-registration_number">
                <IconInput
                  id="profile-registration_number"
                  name="registration_number"
                  icon={Hash}
                  tone="violet"
                  value={formState.registration_number}
                  onChange={(e) => setField('registration_number', e.target.value)}
                  placeholder="Enter registration number"
                />
              </Field>

              <Field label="Roll number" htmlFor="profile-roll_number">
                <IconInput
                  id="profile-roll_number"
                  name="roll_number"
                  icon={BadgeCheck}
                  tone="emerald"
                  value={formState.roll_number}
                  onChange={(e) => setField('roll_number', e.target.value)}
                  placeholder="Enter roll number"
                />
              </Field>

              <Field label="Academic year" htmlFor="profile-academic_year">
                <IconSelect
                  id="profile-academic_year"
                  name="academic_year"
                  icon={AcademicYearLayers}
                  tone="violet"
                  value={formState.academic_year}
                  onChange={(e) => setField('academic_year', e.target.value)}
                >
                  <option value="">Select academic year</option>
                  {formState.academic_year && !ACADEMIC_YEAR_OPTIONS.includes(String(formState.academic_year)) && (
                    <option value={formState.academic_year}>{formState.academic_year}</option>
                  )}
                  {ACADEMIC_YEAR_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </IconSelect>
              </Field>

              <Field label="Semester" htmlFor="profile-semester">
                <IconSelect
                  id="profile-semester"
                  name="semester"
                  icon={GraduationCap}
                  tone="emerald"
                  value={formState.semester}
                  onChange={(e) => setField('semester', e.target.value)}
                >
                  <option value="">Select semester</option>
                  {formState.semester && !SEMESTER_OPTIONS.includes(String(formState.semester)) && (
                    <option value={formState.semester}>{formState.semester}</option>
                  )}
                  {SEMESTER_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {`Semester ${option}`}
                    </option>
                  ))}
                </IconSelect>
              </Field>

              <Field label="Session" htmlFor="profile-session-year">
                <IconInput
                  id="profile-session-year"
                  name="session_year"
                  icon={SessionCalendar}
                  tone="sky"
                  value={formState.session_year}
                  onChange={(e) => setField('session_year', e.target.value)}
                  placeholder="e.g. 2023-2027"
                />
              </Field>

              <Field label="Branch" htmlFor="profile-branch">
                <IconSelect
                  id="profile-branch"
                  name="branch"
                  icon={BookOpen}
                  tone="orange"
                  busy={branchBusy}
                  aria-busy={departmentsLoading}
                  value={formState.branch}
                  onChange={(e) => setField('branch', e.target.value)}
                >
                  <option value="">
                    {departmentsLoading && !departments.length ? 'Loading branches…' : 'Select branch'}
                  </option>
                  {formState.branch && !departments.some(({ code }) => code === formState.branch) && (
                    <option value={formState.branch}>{formState.branch} (saved)</option>
                  )}
                  {departments.map(({ code, name }) => (
                    <option key={code} value={code}>
                      {name} ({code})
                    </option>
                  ))}
                </IconSelect>
                {!departmentsLoading && !departments.length && (
                  <p role="status" className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
                    {departmentsFailed ? 'Could not load branches.' : 'No active branches are available.'}{' '}
                    <button
                      type="button"
                      onClick={() => reloadDepartments()}
                      className="rounded-full px-1.5 font-semibold text-zinc-700 underline dark:text-zinc-300"
                    >
                      Retry
                    </button>
                  </p>
                )}
              </Field>
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 lg:gap-x-10">
              <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
                <InfoRow
                  icon={Hash}
                  label="Registration No."
                  filled={isFilled(profile?.registration_number)}
                  tone="violet"
                >
                  {profile?.registration_number || <span className={cn('font-medium', muted)}>Not specified</span>}
                </InfoRow>
                <InfoRow
                  icon={BadgeCheck}
                  label="Roll Number"
                  filled={isFilled(profile?.roll_number)}
                  tone="emerald"
                >
                  {profile?.roll_number || <span className={cn('font-medium', muted)}>Not specified</span>}
                </InfoRow>
                <InfoRow
                  icon={AcademicYearLayers}
                  label="Academic Year"
                  filled={isFilled(profile?.academic_year)}
                  tone="violet"
                >
                  {profile?.academic_year || <span className={cn('font-medium', muted)}>Not specified</span>}
                </InfoRow>
              </div>

              <div className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-700/60 lg:border-t-0">
                <InfoRow
                  icon={GraduationCap}
                  label="Semester"
                  filled={isFilled(profile?.semester)}
                  tone="emerald"
                >
                  {profile?.semester ? `Semester ${profile.semester}` : <span className={cn('font-medium', muted)}>Not specified</span>}
                </InfoRow>
                <InfoRow
                  icon={SessionCalendar}
                  label="Session"
                  filled={isFilled(profile?.session_year)}
                  tone="sky"
                >
                  {profile?.session_year || <span className={cn('font-medium', muted)}>Not specified</span>}
                </InfoRow>
                <InfoRow
                  icon={BookOpen}
                  label="Branch"
                  filled={isFilled(profile?.branch)}
                  tone="orange"
                >
                  {branchBusy && !departmentName ? (
                    <span className="inline-flex flex-wrap items-center justify-end gap-1.5">
                      <ProfileRabbit size={27} label="Loading branches" className="text-violet-600 dark:text-violet-400" />
                      <span>{branchCode || 'Loading…'}</span>
                    </span>
                  ) : isFilled(profile?.branch) ? branchLabel : <span className={cn('font-medium', muted)}>Not specified</span>}
                </InfoRow>
              </div>
            </div>
          )}
        </section>

        {/* 02: Professional Links */}
        <section className={cn(card, 'p-4 sm:p-6')}>
          <SectionHeading
            icon={Link2}
            title="Professional links"
            description="Your GitHub, LinkedIn profile and portfolio details."
            tone="orange"
          />

          {isEditing ? (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {professionalLinksConfig.map((item) => {
                const LinkIcon = item.icon;
                const currentValue = formState[item.key] ?? '';
                const trimmedValue = String(currentValue).trim();

                return (
                  <Field key={item.key} label={item.label} htmlFor={`profile-${item.key}`}>
                    <IconInput
                      id={`profile-${item.key}`}
                      name={item.key}
                      icon={LinkIcon}
                      tone={item.tone}
                      type="url"
                      value={currentValue}
                      onChange={(e) => setField(item.key, e.target.value)}
                      placeholder={item.placeholder}
                      endAdornment={
                        trimmedValue ? (
                          <>
                            <button
                              type="button"
                              onClick={() => copyLinkToClipboard(item.key, trimmedValue)}
                              disabled={Boolean(copyingLinkKey)}
                              aria-busy={copyingLinkKey === item.key}
                              className={cn(violetButton, iconButton, "rf-link-action h-8 w-8 min-h-8")}
                              title={`Copy ${item.label}`}
                            >
                              {copyingLinkKey === item.key ? (
                                <ProfileRabbit size={25} label="Copying link" className="text-zinc-600 dark:text-zinc-300" />
                              ) : copiedLinkKey === item.key ? (
                                <Check size={15} className="rf-profile-tone-emerald text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy size={15} className={ICON_TONE.violet} />
                              )}
                            </button>
                            <a
                              href={trimmedValue}
                              target="_blank"
                              rel="noreferrer"
                              className={cn(editButton, iconButton, "rf-link-action h-8 w-8 min-h-8")}
                              title={`Open ${item.label}`}
                            >
                              <ExternalLink size={15} className={ICON_TONE.sky} />
                            </a>
                          </>
                        ) : null
                      }
                    />
                  </Field>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-700/60">
              {professionalLinksConfig.map((item) => {
                const LinkIcon = item.icon;
                const trimmedValue = String(profile?.[item.key] || '').trim();
                const filled = isFilled(trimmedValue);

                return (
                  <div
                    key={item.key}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <span className="inline-flex items-center gap-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-300">
                      <LinkIcon
                        size={16}
                        className={cn('shrink-0 transition-colors', adaptiveIconClass(filled, item.tone))}
                      />
                      <span>{item.label}</span>
                    </span>

                    {filled ? (
                      <div className="flex min-w-0 items-center justify-between gap-2 pl-6 sm:justify-end sm:pl-0">
                        <a
                          href={trimmedValue}
                          target="_blank"
                          rel="noreferrer"
                          className="break-all text-sm font-semibold text-zinc-900 underline-offset-4 hover:underline dark:text-white"
                        >
                          {trimmedValue.replace(/^https?:\/\//, '')}
                        </a>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => copyLinkToClipboard(item.key, trimmedValue)}
                              disabled={Boolean(copyingLinkKey)}
                              aria-busy={copyingLinkKey === item.key}
                            className={cn(violetButton, iconButton, "rf-link-action h-9 w-9 min-h-9")}
                            title={`Copy ${item.label}`}
                            aria-label={`Copy ${item.label}`}
                          >
                            {copyingLinkKey === item.key ? (
                                <ProfileRabbit size={25} label="Copying link" className="text-zinc-600 dark:text-zinc-300" />
                              ) : copiedLinkKey === item.key ? (
                              <Check size={15} className="rf-profile-tone-emerald text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy size={15} className={ICON_TONE.violet} />
                            )}
                          </button>
                          <a
                            href={trimmedValue}
                            target="_blank"
                            rel="noreferrer"
                            className={cn(editButton, iconButton, "rf-link-action h-9 w-9 min-h-9")}
                            title={`Open ${item.label}`}
                            aria-label={`Open ${item.label}`}
                          >
                            <ExternalLink size={15} className={ICON_TONE.sky} />
                          </a>
                        </div>
                      </div>
                    ) : (
                      <span className={cn('pl-6 text-sm font-medium sm:pl-0', muted)}>Not provided</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Normal-flow Mobile Edit Profile Button right below Professional Links */}
        {!isEditing && (
          <div className="pt-1 md:hidden">
            <button
              type="button"
              onClick={() => startEditing({ scrollToTopOnMobile: true })}
              disabled={actionBusy}
              className={cn(editButton, 'w-full py-3')}
            >
              <Edit3 size={16} className={ICON_TONE.sky} aria-hidden="true" />
              <span>Edit profile</span>
            </button>
          </div>
        )}

        {/* Shared Save / Cancel controls; one rabbit and one submit button on every viewport. */}
        {isEditing && (
          <div className="grid grid-cols-2 gap-2.5 pt-1 md:flex md:items-center md:justify-center md:gap-3 md:pt-3">
            <button
              type="button"
              onClick={cancelEdit}
              disabled={actionBusy}
              className={cn(secondaryButton, 'md:min-h-12 md:px-6')}
            >
              <X size={15} aria-hidden="true" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              aria-busy={saving}
              disabled={actionBusy}
              className={cn(primaryButton, 'md:min-h-12 md:px-7', saving && 'profile-action-busy')}
            >
              {saving ? <ProfileRabbit size={28} label="Saving profile" eyeColor="#3d5875" /> : <Save size={15} className={ICON_TONE.emerald} aria-hidden="true" />}
              <span>{saving ? 'Saving…' : 'Save profile'}</span>
            </button>
          </div>
        )}
      </form>

      {cropSource && (
        <PhotoCropDialog source={cropSource} onClose={() => setCropSource(null)} onSave={saveCroppedPhoto} />
      )}

      {/* Cover preview: complete uncropped image, with the same photo actions as avatar. */}
      {viewCoverOpen && coverUrl && createPortal(
        <div
          className="rf-premium-preview profile-photo-preview fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => { if (!coverBusy) { setViewCoverOpen(false); setConfirmCoverDelete(false); } }}
          role="presentation"
        >
          <div className="profile-cover-preview-content relative w-full max-w-4xl text-center"
            role="dialog" aria-modal="true" aria-label="Cover photo preview"
            onClick={(event) => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-3 text-white">
              <p className="text-sm font-semibold sm:text-base">Cover photo</p>
              <button ref={coverPreviewCloseRef} type="button" disabled={Boolean(coverBusy)}
                onClick={() => { setViewCoverOpen(false); setConfirmCoverDelete(false); }}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white disabled:opacity-50"
                aria-label="Close cover photo">
                <X size={18} />
              </button>
            </div>
            <img src={coverUrl} alt="Full cover photo"
              className="mx-auto max-h-[60dvh] w-auto max-w-full rounded-[24px] object-contain sm:rounded-[28px]"
              onError={() => { setFailedCoverPath(coverPath); setViewCoverOpen(false); toast.error('Could not display cover photo'); }}
            />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              {coverBusy ? (
                <span className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white/10 px-4 text-sm font-semibold text-white">
                  <ProfileRabbit size={30} label="Deleting cover photo" /> Deleting…
                </span>
              ) : confirmCoverDelete ? (
                <>
                  <p className="w-full text-sm font-semibold text-white">Delete cover photo?</p>
                  <button type="button" onClick={() => setConfirmCoverDelete(false)} className={cn(secondaryButton, 'min-h-10')}>Cancel</button>
                  <button type="button" disabled={actionBusy} onClick={() => changeCover(null)} className={cn(dangerButton, 'min-h-10')}>
                    <Trash2 size={15} className="rf-profile-tone-rose" /> Delete photo
                  </button>
                </>
              ) : (
                <>
                  <button type="button" disabled={actionBusy}
                    onClick={() => { setViewCoverOpen(false); setConfirmCoverDelete(false); coverInputRef.current?.click(); }}
                    className={cn(violetButton, 'min-h-10')}>
                    <Camera size={16} className={ICON_TONE.violet} /> Change photo
                  </button>
                  <button type="button" disabled={actionBusy} onClick={() => setConfirmCoverDelete(true)} className={cn(dangerButton, 'min-h-10')}>
                    <Trash2 size={16} className="rf-profile-tone-rose" /> Delete photo
                  </button>
                </>
              )}
            </div>
          </div>
        </div>, document.body,
      )}

      {/* Full-screen profile photo preview */}
      {viewPhotoOpen &&
        profile?.avatar_url &&
        createPortal(
          <div
            className="rf-premium-preview profile-photo-preview fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            onClick={() => { if (!deletingPhoto) setViewPhotoOpen(false); }}
            role="presentation"
          >
            <button
              type="button"
              disabled={deletingPhoto}
              onClick={() => setViewPhotoOpen(false)}
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Close profile photo"
            >
              <X size={20} />
            </button>

            <div
              className="w-full max-w-lg text-center"
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Profile photo preview"
            >
              <img
                src={profile.avatar_url}
                alt={profile.full_name || 'Profile photo'}
                className="mx-auto max-h-[75vh] max-w-full rounded-[28px] object-contain shadow-2xl"
              />

              <p className="mt-4 text-base font-semibold text-white">
                {profile.full_name || 'Your Name'}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => {
                    setViewPhotoOpen(false);
                    fileRef.current?.click();
                  }}
                  className={cn(violetButton, 'min-h-10')}
                >
                  <Camera size={16} className={ICON_TONE.violet} />
                  <span>Change photo</span>
                </button>

                <button
                  type="button"
                  onClick={onDeleteAvatar}
                  disabled={actionBusy}
                  aria-busy={deletingPhoto}
                  className={cn(dangerButton, 'min-h-10', deletingPhoto && 'profile-action-busy')}
                >
                  {deletingPhoto ? <ProfileRabbit size={28} label="Deleting profile photo" className="text-rose-600 dark:text-rose-400" /> : <Trash2 size={16} className="rf-profile-tone-rose" />}
                  <span>{deletingPhoto ? 'Deleting...' : 'Delete photo'}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
