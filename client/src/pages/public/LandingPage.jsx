import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import PublicHeader from '../../components/layout/PublicHeader';
import PublicFooter from '../../components/layout/PublicFooter';
import { cn } from '../../lib/utils';

const BRAND = {
  name: 'Research Flow',
  tagline: 'Research & Project Workspace',
  logoUrl: '/researchFlow3.png',
  chatBotUrl: '/researchFlowIcons/rf-ai.png',
};

const landingStyles = `
  .rf-landing-glyph {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    vertical-align: middle;
  }
  .rf-landing-glyph-image {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    transform: scale(1.22);
    pointer-events: none;
  }
  /* Neutral icons are the default; only roles, statuses and actions receive accent color. */
  .rf-landing-glyph-image { filter: grayscale(1) brightness(1.28); }
  .dark .rf-landing-glyph-image { filter: grayscale(1) brightness(2.45); }
  .rf-landing-selected .rf-landing-glyph-image {
    filter: hue-rotate(-45deg) saturate(0.78) brightness(1.12);
  }
  .dark .rf-landing-selected .rf-landing-glyph-image {
    filter: hue-rotate(-45deg) saturate(0.75) brightness(1.72);
  }
  .rf-landing-inverse .rf-landing-glyph-image,
  .dark .rf-landing-inverse .rf-landing-glyph-image {
    filter: brightness(0) invert(1);
  }
  .rf-landing-glyph-mask {
    display: none;
    width: 100%;
    height: 100%;
    transform: scale(1.22);
    background-color: currentColor;
    -webkit-mask: var(--rf-icon-url) center / contain no-repeat;
    mask: var(--rf-icon-url) center / contain no-repeat;
  }
  /* Keep semantic status glyphs green, amber and red where the original UI uses them. */
  :is([class*="text-emerald-"], [class*="text-amber-"], [class*="text-rose-"]) > .rf-landing-glyph > .rf-landing-glyph-image,
  .rf-landing-glyph:is([class*="text-emerald-"], [class*="text-amber-"], [class*="text-rose-"]) > .rf-landing-glyph-image { display: none; }
  :is([class*="text-emerald-"], [class*="text-amber-"], [class*="text-rose-"]) > .rf-landing-glyph > .rf-landing-glyph-mask,
  .rf-landing-glyph:is([class*="text-emerald-"], [class*="text-amber-"], [class*="text-rose-"]) > .rf-landing-glyph-mask { display: block; }

  .rf-landing-glyph[data-icon="rf-student.png"] > .rf-landing-glyph-image {
    display: block;
    filter: hue-rotate(-45deg) saturate(.85) brightness(1.12);
  }
  .rf-landing-glyph[data-icon="rf-faculty.png"] > .rf-landing-glyph-image {
    display: block;
    filter: hue-rotate(-90deg) saturate(.88) brightness(1.10);
  }
  .dark .rf-landing-glyph[data-icon="rf-student.png"] > .rf-landing-glyph-image {
    filter: hue-rotate(-45deg) saturate(.82) brightness(1.35);
  }
  .dark .rf-landing-glyph[data-icon="rf-faculty.png"] > .rf-landing-glyph-image {
    filter: hue-rotate(-90deg) saturate(.85) brightness(1.35);
  }
  .rf-landing-glyph:is([data-icon="rf-student.png"], [data-icon="rf-faculty.png"]) > .rf-landing-glyph-mask {
    display: none;
  }

  @keyframes rf-float-slow {
    0%, 100% { transform: translateY(0px) rotate(var(--rf-rot, 0deg)); }
    50% { transform: translateY(-9px) rotate(var(--rf-rot, 0deg)); }
  }
  .rf-float-card {
    transform: rotate(var(--rf-rot, 0deg));
    animation: rf-float-slow 7.5s ease-in-out infinite;
    will-change: transform;
  }
  @keyframes rf-pulse-dot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.45; transform: scale(0.85); }
  }
  .rf-live-dot {
    animation: rf-pulse-dot 2s ease-in-out infinite;
  }
  .rf-reveal {
    opacity: 0;
    transform: translateY(18px);
    transition: opacity 560ms cubic-bezier(0.22, 1, 0.36, 1), transform 560ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .rf-reveal.is-visible {
    opacity: 1;
    transform: translateY(0);
  }
  .rf-chat-input,
  .rf-chat-input:focus,
  .rf-chat-input:focus-visible {
    outline: none !important;
    box-shadow: none !important;
    border: none !important;
  }
  .rf-timeline-wrap { container-type: inline-size; min-width: 0; }
  .rf-timeline {
    --rf-timeline-gap: 18px;
    --rf-marker-size: 42px;
    --rf-marker-half: 21px;
    --rf-timeline-line: #dddde4;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-auto-rows: auto;
    gap: var(--rf-timeline-gap);
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .dark .rf-timeline { --rf-timeline-line: #3f3f49; }
  .rf-timeline-item {
    position: relative;
    display: flex;
    min-width: 0;
  }
  .rf-timeline-connector {
    position: absolute;
    pointer-events: none;
    z-index: 0;
    left: calc(var(--rf-marker-half) - 1px);
    top: var(--rf-marker-half);
    bottom: calc(0px - var(--rf-timeline-gap) - var(--rf-marker-half));
    width: 2px;
    border-radius: 999px;
    background: var(--rf-timeline-line);
  }
  .rf-timeline-entry {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: var(--rf-marker-size) minmax(0, 1fr);
    align-items: start;
    column-gap: 10px;
    width: 100%;
    min-width: 0;
    height: 100%;
    color: inherit;
    text-align: left;
  }
  .rf-timeline-button {
    appearance: none;
    border: 0;
    padding: 0;
    background: transparent;
    font: inherit;
    cursor: pointer;
    border-radius: 22px;
  }
  .rf-timeline-button:focus-visible {
    outline: 2px solid #3159d4;
    outline-offset: 4px;
  }
  .rf-timeline-marker {
    position: relative;
    display: grid;
    place-items: center;
    width: var(--rf-marker-size);
    height: var(--rf-marker-size);
    border: 1px solid #e4e4e7;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 0 4px #f7f7fa, 0 5px 10px -7px rgba(24,24,27,.2);
  }
  .dark .rf-timeline-marker {
    border-color: #494950;
    background: #202025;
    box-shadow: 0 0 0 4px #131318;
  }
  .rf-timeline-marker[data-selected="true"] {
    border-color: #93b4ff;
    background: #eef3ff;
    box-shadow: 0 0 0 4px #f7f7fa, 0 0 0 6px #c9d9ff;
  }
  .dark .rf-timeline-marker[data-selected="true"] {
    border-color: #93b4ff;
    background: #202c45;
    box-shadow: 0 0 0 4px #131318, 0 0 0 6px #4162af;
  }
  .rf-timeline-card {
    display: flex;
    min-width: 0;
    min-height: 0;
    height: 100%;
    flex-direction: column;
    padding: 17px;
    border: 1px solid #e4e4e7;
    border-radius: 20px;
    background: white;
    box-shadow: 0 8px 20px -17px rgba(24,24,27,.14);
    transition: border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease;
  }
  .dark .rf-timeline-card {
    border-color: #35353d;
    background: #18181c;
    box-shadow: none;
  }
  .rf-timeline-button:hover .rf-timeline-card { border-color: #a1a1aa; }
  .dark .rf-timeline-button:hover .rf-timeline-card { border-color: #71717a; }
  .rf-timeline-card[data-selected="true"] {
    border-color: #6384e5;
    box-shadow: 0 0 0 1px #6384e5, 0 10px 25px -22px rgba(49,89,212,.25);
  }
  .dark .rf-timeline-card[data-selected="true"] {
    border-color: #93b4ff;
    box-shadow: 0 0 0 1px #93b4ff;
  }
  .rf-timeline-meta { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; gap: 6px 10px; }
  @container (min-width: 735px) {
    .rf-timeline {
      --rf-marker-size: 52px;
      --rf-marker-half: 26px;
      --rf-timeline-gap: 20px;
      grid-template-columns: repeat(var(--rf-timeline-columns, 3), minmax(0, 1fr));
      grid-auto-rows: 1fr;
    }
    .rf-timeline-entry {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 16px;
    }
    .rf-timeline-marker { align-self: center; flex-shrink: 0; }
    .rf-timeline-connector {
      top: calc(var(--rf-marker-half) - 1px);
      left: 50%;
      bottom: auto;
      height: 2px;
      width: calc(100% + var(--rf-timeline-gap));
    }
    .rf-timeline-card {
      flex: 1 1 auto;
      height: auto;
      padding: 22px;
      border-radius: 24px;
    }
  }
  @container (min-width: 1050px) {
    .rf-timeline { --rf-timeline-gap: 24px; }
    .rf-timeline-card { padding: 24px; }
  }
  .rf-showcase {
    background: linear-gradient(145deg, rgba(255,255,255,.85), rgba(235,241,250,.82));
  }
  .dark .rf-showcase {
    background: linear-gradient(145deg, #22262d, #191c23);
  }
  .rf-preview { container-type: inline-size; }
  .rf-strip-wrap { container-type: inline-size; min-width: 0; }

  /* ===== Summary strip fix (rounded corners + clean dividers) ===== */
  .rf-summary-strip {
    --rf-divider: #e4e4e7;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    overflow: hidden;
    list-style: none;
    margin: 0;
    padding: 0;
    border: 1px solid #e4e4e7;
    border-radius: 24px;
    background: #fff;
    box-shadow: 0 2px 5px rgba(24,24,27,.035);
  }
  .dark .rf-summary-strip {
    --rf-divider: #2e2e35;
    border-color: #34343b;
    background: #18181c;
    box-shadow: none;
  }
  .rf-summary-strip[data-layout="list"] {
    border-radius: 24px;
    padding: 4px;
  }
  .rf-strip-item { min-width: 0; display: flex; align-items: stretch; }
  .rf-strip-icon { flex-shrink: 0; transition: color 160ms ease; }
  .rf-strip-item + .rf-strip-item { border-top: 1px solid var(--rf-divider); }
  .rf-strip-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-width: 0;
    gap: 8px;
    min-height: 42px;
    padding: 8px 16px;
    text-align: left;
    border-radius: 0;
  }
  .rf-summary-strip[data-density="compact"] .rf-strip-content {
    min-height: 36px;
    padding: 7px 14px;
    gap: 6px;
    border-radius: 0;
  }
  .rf-strip-key { min-width: 0; display: flex; align-items: center; gap: 7px; flex: 1 1 auto; }
  .rf-strip-label, .rf-strip-value { min-width: 0; overflow-wrap: anywhere; }
  .rf-strip-label { line-height: 1.35; font-size: 12px; font-weight: 500; }
  .rf-strip-value { font-size: 12px; line-height: 1.35; text-align: right; font-variant-numeric: tabular-nums; max-width: 62%; flex: 0 1 auto; }
  .rf-summary-strip[data-density="compact"] .rf-strip-key { gap: 6px; }
  .rf-summary-strip[data-density="compact"] .rf-strip-label,
  .rf-summary-strip[data-density="compact"] .rf-strip-value { font-size: 11px; }
  .rf-strip-action { transition: background-color 160ms ease, color 160ms ease; }
  .rf-strip-action:hover { background: #f4f4f5; }
  .rf-strip-action:focus-visible { outline: 2px solid #71717a; outline-offset: -2px; }
  .dark .rf-strip-action:hover { background: #27272d; }

  @container (min-width: 278px) {
    .rf-summary-strip:not([data-layout="list"])[data-count="2"],
    .rf-summary-strip:not([data-layout="list"])[data-count="3"],
    .rf-summary-strip:not([data-layout="list"])[data-count="4"] {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      border-radius: 24px;
    }
    .rf-summary-strip:not([data-layout="list"]) > .rf-strip-item + .rf-strip-item {
      border-top: 0;
      border-left: 0;
    }
    .rf-summary-strip:not([data-layout="list"]) > .rf-strip-item:nth-child(even) {
      border-left: 1px solid var(--rf-divider);
    }
    .rf-summary-strip:not([data-layout="list"]) > .rf-strip-item:nth-child(n+3) {
      border-top: 1px solid var(--rf-divider);
    }
    .rf-summary-strip:not([data-layout="list"])[data-count="3"] > .rf-strip-item:last-child {
      grid-column: 1 / -1;
    }
  }
  @container (min-width: 450px) {
    .rf-summary-strip:not([data-layout="list"])[data-count="3"] {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .rf-summary-strip:not([data-layout="list"])[data-count="3"] > .rf-strip-item:last-child { grid-column: auto; }
    .rf-summary-strip:not([data-layout="list"])[data-count="3"] > .rf-strip-item + .rf-strip-item {
      border-top: 0;
      border-left: 1px solid var(--rf-divider);
    }
  }
  @container (min-width: 680px) {
    .rf-summary-strip:not([data-layout="list"])[data-count="4"] {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    .rf-summary-strip:not([data-layout="list"])[data-count="4"] > .rf-strip-item + .rf-strip-item {
      border-top: 0;
      border-left: 1px solid var(--rf-divider);
    }
  }
  @media (max-width: 639px) {
    .rf-reveal { opacity: 1; transform: none; transition: none; }
    .rf-timeline {
      --rf-marker-size: 34px;
      --rf-marker-half: 17px;
      --rf-timeline-gap: 12px;
    }
    .rf-timeline-entry { column-gap: 9px; }
    .rf-timeline-card { border-radius: 16px; padding: 12px; }
    .rf-summary-strip:not([data-layout="list"]) { border-radius: 20px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .rf-float-card, .rf-live-dot { animation: none; }
    .rf-float-card { will-change: auto; }
    .rf-reveal { opacity: 1; transform: none; transition: none; }
    .rf-timeline-card { transition: none; }
  }
`;

function Reveal({ children, className, delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(max-width: 639px)').matches
    ) {
      setVisible(true);
      return undefined;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn('rf-reveal', visible && 'is-visible', className)}
    >
      {children}
    </div>
  );
}

const LANDING_ICON_BASE = '/researchFlowIcons';

function SolidGlyph({ file, children, size = 20, className }) {
  const [failed, setFailed] = useState(false);
  const src = `${LANDING_ICON_BASE}/${file}`;
  useEffect(() => setFailed(false), [file]);

  if (!file || failed) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
        {children}
      </svg>
    );
  }

  return (
    <span
      aria-hidden="true"
      data-icon={file}
      className={cn('rf-landing-glyph', className)}
      style={{ width: size, height: size, '--rf-icon-url': `url("${src}")` }}
    >
      <img src={src} alt="" width={size} height={size} className="rf-landing-glyph-image" decoding="async" draggable={false} onError={() => setFailed(true)} />
      <span className="rf-landing-glyph-mask" />
    </span>
  );
}

const Users = (p) => (
  <SolidGlyph {...p} file="rf-users.png"><path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" /></SolidGlyph>
);
const FolderOpen = (p) => (
  <SolidGlyph {...p} file="rf-projects.png"><path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></SolidGlyph>
);
const CheckCircle = (p) => (
  <SolidGlyph {...p} file="rf-check-circle.png"><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></SolidGlyph>
);
const Clock = (p) => (
  <SolidGlyph {...p} file="rf-clock.png"><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" /></SolidGlyph>
);
const ShieldCheck = (p) => (
  <SolidGlyph {...p} file="rf-shield-check.png"><path fillRule="evenodd" clipRule="evenodd" d="M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z" /></SolidGlyph>
);
const GraduationCap = (p) => (
  <SolidGlyph {...p} file="rf-student.png"><path d="M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z" /></SolidGlyph>
);
const CalendarDays = (p) => (
  <SolidGlyph {...p} file="rf-calendar.png"><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></SolidGlyph>
);
const MessageSquare = (p) => (
  <SolidGlyph {...p} file="rf-messages.png"><path fillRule="evenodd" clipRule="evenodd" d="M4.5 3.75A2.75 2.75 0 0 0 1.75 6.5v8.25A2.75 2.75 0 0 0 4.5 17.5h2.1l3.65 3.1a1.1 1.1 0 0 0 1.8-.84V17.5h7.45a2.75 2.75 0 0 0 2.75-2.75V6.5a2.75 2.75 0 0 0-2.75-2.75h-15Zm3 5.25a.9.9 0 0 0 0 1.8h9a.9.9 0 1 0 0-1.8h-9Zm0 3.5a.9.9 0 0 0 0 1.8h5.5a.9.9 0 1 0 0-1.8h-5.5Z" /></SolidGlyph>
);
const Search = (p) => (
  <SolidGlyph {...p} file="rf-search.png"><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></SolidGlyph>
);
const Layers3 = (p) => (
  <SolidGlyph {...p} file="rf-layers.png"><path d="M11.48 3.12a1.15 1.15 0 0 1 1.04 0l8.25 4.25a1 1 0 0 1 0 1.78l-8.25 4.25a1.15 1.15 0 0 1-1.04 0L3.23 9.15a1 1 0 0 1 0-1.78l8.25-4.25Zm-7.3 9.65 7.3 3.76a1.15 1.15 0 0 0 1.04 0l7.3-3.76 1.05.54a1 1 0 0 1 0 1.78l-8.35 4.3a1.15 1.15 0 0 1-1.04 0l-8.35-4.3a1 1 0 0 1 0-1.78l1.05-.54Z" /></SolidGlyph>
);
const ArrowRight = (p) => (
  <SolidGlyph {...p} file="rf-arrow-right.png"><path d="M13.22 5.47a1.1 1.1 0 0 1 1.56 0l5.5 5.5a1.1 1.1 0 0 1 0 1.56l-5.5 5.5a1.1 1.1 0 0 1-1.56-1.56l3.62-3.62H4.5a1.1 1.1 0 1 1 0-2.2h12.34l-3.62-3.62a1.1 1.1 0 0 1 0-1.56Z" /></SolidGlyph>
);
const ArrowUpRight = (p) => (
  <SolidGlyph {...p} file="rf-arrow-up-right.png"><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></SolidGlyph>
);
const Check = (p) => (
  <SolidGlyph {...p} file="rf-check.png"><path d="M19.28 6.72a1.15 1.15 0 0 1 0 1.62l-8.5 8.5a1.15 1.15 0 0 1-1.62 0l-4-4a1.15 1.15 0 1 1 1.62-1.62l3.19 3.19 7.69-7.69a1.15 1.15 0 0 1 1.62 0Z" /></SolidGlyph>
);
const Sparkles = (p) => (
  <SolidGlyph {...p} file="rf-sparkles.png"><path d="M12 2.5c.35 0 .66.22.77.55l1.48 4.45 4.45 1.48a.81.81 0 0 1 0 1.54l-4.45 1.48-1.48 4.45a.81.81 0 0 1-1.54 0l-1.48-4.45-4.45-1.48a.81.81 0 0 1 0-1.54l4.45-1.48 1.48-4.45A.81.81 0 0 1 12 2.5Z" /></SolidGlyph>
);
const Workflow = (p) => (
  <SolidGlyph {...p} file="rf-workflows.png"><path d="M5.5 3.25A2.25 2.25 0 0 0 3.25 5.5v3A2.25 2.25 0 0 0 5.5 10.75h3A2.25 2.25 0 0 0 10.75 8.5V7.75h2.5v4.5H10.75V11.5A2.25 2.25 0 0 0 8.5 9.25h-3A2.25 2.25 0 0 0 3.25 11.5v3A2.25 2.25 0 0 0 5.5 16.75h3a2.25 2.25 0 0 0 2.25-2.25v-.75h2.5v1.75A2.25 2.25 0 0 0 15.5 17.75h3a2.25 2.25 0 0 0 2.25-2.25v-3A2.25 2.25 0 0 0 18.5 10.25h-3a2.25 2.25 0 0 0-2.25 2.25v.75h-2.5v-4.5h2.5V9.5A2.25 2.25 0 0 0 15.5 11.75h3A2.25 2.25 0 0 0 20.75 9.5v-3A2.25 2.25 0 0 0 18.5 4.25h-3A2.25 2.25 0 0 0 13.25 6.5v.25h-2.5V5.5A2.25 2.25 0 0 0 8.5 3.25h-3Z" /></SolidGlyph>
);
const FileText = (p) => (
  <SolidGlyph {...p} file="rf-file.png"><path fillRule="evenodd" d="M6 2.5h8.15c.4 0 .78.16 1.06.44l4.35 4.35c.28.28.44.66.44 1.06V19A2.5 2.5 0 0 1 17.5 21.5H6A2.5 2.5 0 0 1 3.5 19V5A2.5 2.5 0 0 1 6 2.5Zm7.5 1.9V8h3.6l-3.6-3.6ZM8 11.5a1 1 0 1 0 0 2h7a1 1 0 1 0 0-2H8Zm0 4a1 1 0 1 0 0 2h5a1 1 0 1 0 0-2H8Z" clipRule="evenodd" /></SolidGlyph>
);
const BookOpen = (p) => (
  <SolidGlyph {...p} file="rf-faculty.png"><path d="M3.2 4.3c3.5-.6 6.3.2 7.8 1.7v14.1c-2.2-1.6-5-2-8.1-1.4A1.6 1.6 0 0 1 1 17.1V6.7c0-1.2.9-2.2 2.2-2.4ZM20.8 4.3c-3.5-.6-6.3.2-7.8 1.7v14.1c2.2-1.6 5-2 8.1-1.4a1.6 1.6 0 0 0 1.9-1.6V6.7c0-1.2-.9-2.2-2.2-2.4Z" /></SolidGlyph>
);
const ClipboardCheck = (p) => (
  <SolidGlyph {...p} file="rf-review.png"><path fillRule="evenodd" d="M8 3.5A2.5 2.5 0 0 1 10.5 1h3A2.5 2.5 0 0 1 16 3.5h2A2.5 2.5 0 0 1 20.5 6v13A2.5 2.5 0 0 1 18 21.5H6A2.5 2.5 0 0 1 3.5 19V6A2.5 2.5 0 0 1 6 3.5h2Zm2.5-.5a.5.5 0 0 0-.5.5V5h4V3.5a.5.5 0 0 0-.5-.5h-3Zm5.58 7.74a1 1 0 0 0-1.42-1.4l-4 4.03-1.66-1.65a1 1 0 1 0-1.41 1.42l2.37 2.35a1 1 0 0 0 1.41 0l4.71-4.75Z" clipRule="evenodd" /></SolidGlyph>
);
const ListTodo = (p) => (
  <SolidGlyph {...p} file="rf-tasks.png"><path fillRule="evenodd" d="M4 3a2 2 0 0 0-2 2v3.5a2 2 0 0 0 2 2h3.5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4Zm3.9 2.35a.8.8 0 0 0-1.13 0L5.3 6.8l-.55-.55a.8.8 0 0 0-1.13 1.13l1.12 1.12c.31.31.82.31 1.13 0l2.03-2.02a.8.8 0 0 0 0-1.13ZM4 13.5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h3.5a2 2 0 0 0 2-2v-3.5a2 2 0 0 0-2-2H4Zm.3 2.3v2.9h2.9v-2.9H4.3ZM12 5h8.5a1.25 1.25 0 1 1 0 2.5H12A1.25 1.25 0 1 1 12 5Zm0 10.5h8.5a1.25 1.25 0 1 1 0 2.5H12a1.25 1.25 0 1 1 0-2.5Z" clipRule="evenodd" /></SolidGlyph>
);
const LayoutDashboard = (p) => (
  <SolidGlyph {...p} file="rf-dashboard.png"><rect x="2.5" y="2.5" width="8.5" height="12" rx="2.2" /><rect x="13" y="2.5" width="8.5" height="7.5" rx="2.2" /><rect x="2.5" y="16.5" width="8.5" height="5" rx="2" /><rect x="13" y="12" width="8.5" height="9.5" rx="2.2" /></SolidGlyph>
);
const Mic = (p) => (
  <SolidGlyph {...p} file="rf-mic.png"><rect x="8" y="2" width="8" height="13" rx="4" /><path d="M5.5 10a1 1 0 0 1 1 1v.5a5.5 5.5 0 0 0 11 0V11a1 1 0 1 1 2 0v.5a7.5 7.5 0 0 1-6.5 7.43V21h2a1 1 0 1 1 0 2H9a1 1 0 1 1 0-2h2v-2.07a7.5 7.5 0 0 1-6.5-7.43V11a1 1 0 0 1 1-1Z" /></SolidGlyph>
);
const Play = (p) => (
  <SolidGlyph {...p} file="rf-play.png"><path d="M7 3.8a1.6 1.6 0 0 0-2.4 1.38v13.64a1.6 1.6 0 0 0 2.4 1.38l12-6.82a1.6 1.6 0 0 0 0-2.76L7 3.8Z" /></SolidGlyph>
);
const Pause = (p) => (
  <SolidGlyph {...p} file="rf-pause.png"><rect x="5" y="3" width="5" height="18" rx="1.6" /><rect x="14" y="3" width="5" height="18" rx="1.6" /></SolidGlyph>
);
const RotateCcw = (p) => (
  <SolidGlyph {...p} file="rf-reset.png"><path d="M12 3.5a8.5 8.5 0 1 1-8.3 10.4 1.2 1.2 0 0 0-2.34.53A10.9 10.9 0 1 0 12 1.1c-2.7 0-5.17.98-7.1 2.59V1.8a1.2 1.2 0 1 0-2.4 0V7c0 .66.54 1.2 1.2 1.2h5.2a1.2 1.2 0 1 0 0-2.4H6.55A8.43 8.43 0 0 1 12 3.5Z" /></SolidGlyph>
);
const ArrowUp = (p) => (
  <SolidGlyph {...p} file="rf-arrow-up.png"><path d="M11.15 3.7a1.2 1.2 0 0 1 1.7 0l5.75 5.75a1.2 1.2 0 0 1-1.7 1.7L13.2 7.46v12.1a1.2 1.2 0 0 1-2.4 0V7.46l-3.7 3.69a1.2 1.2 0 0 1-1.7-1.7l5.75-5.75Z" /></SolidGlyph>
);
const ChevronDown = (p) => (
  <SolidGlyph {...p} file="rf-chevron-down.png"><path d="M5.3 8.2a1.35 1.35 0 0 1 1.9 0l4.8 4.8 4.8-4.8a1.35 1.35 0 0 1 1.9 1.9l-5.75 5.75a1.35 1.35 0 0 1-1.9 0L5.3 10.1a1.35 1.35 0 0 1 0-1.9Z" /></SolidGlyph>
);
const ChevronRight = (p) => (
  <SolidGlyph {...p} file="rf-chevron-right.png"><path d="M8.2 5.3a1.35 1.35 0 0 1 1.9 0l5.75 5.75a1.35 1.35 0 0 1 0 1.9L10.1 18.7a1.35 1.35 0 0 1-1.9-1.9L13 12 8.2 7.2a1.35 1.35 0 0 1 0-1.9Z" /></SolidGlyph>
);
const Lock = (p) => (
  <SolidGlyph {...p} file="rf-lock.png"><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25A4.75 4.75 0 0 0 7.25 7v2.5H6A2.75 2.75 0 0 0 3.25 12.25v6.5A2.75 2.75 0 0 0 6 21.5h12a2.75 2.75 0 0 0 2.75-2.75v-6.5A2.75 2.75 0 0 0 18 9.5h-1.25V7A4.75 4.75 0 0 0 12 2.25Zm2.75 7.25V7a2.75 2.75 0 1 0-5.5 0v2.5h5.5ZM12 13.75a1.25 1.25 0 0 1 .75 2.25v1.5a.75.75 0 0 1-1.5 0V16a1.25 1.25 0 0 1 .75-2.25Z" /></SolidGlyph>
);
const Sliders = (p) => (
  <SolidGlyph {...p} file="rf-sliders.png"><path d="M4.5 6.25a1.25 1.25 0 1 0 0 2.5h6.6a2.75 2.75 0 0 0 5.3 0h3.1a1.25 1.25 0 1 0 0-2.5h-3.1a2.75 2.75 0 0 0-5.3 0H4.5Zm0 9a1.25 1.25 0 1 0 0 2.5h3.1a2.75 2.75 0 0 0 5.3 0h6.6a1.25 1.25 0 1 0 0-2.5h-6.6a2.75 2.75 0 0 0-5.3 0H4.5Z" /></SolidGlyph>
);

const SignInIcon = (p) => (
  <SolidGlyph {...p} file="rf-login.png"><path d="M13 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7v-2h7V5h-7V3ZM11 6l6 6-6 6-1.5-1.5L13 13H2v-2h11L9.5 7.5 11 6Z" /></SolidGlyph>
);
const RegisterIcon = (p) => (
  <SolidGlyph {...p} file="rf-register.png"><path d="M9 2a5 5 0 1 0 0 10A5 5 0 0 0 9 2ZM1 20c0-4 3.6-6 8-6 2 0 3.8.4 5.2 1.2A5.4 5.4 0 0 0 14 21H1v-1Zm17-8h2v4h4v2h-4v4h-2v-4h-4v-2h4v-4Z" /></SolidGlyph>
);
const WorkspaceIcon = (p) => (
  <SolidGlyph {...p} file="rf-workspaces.png"><path fillRule="evenodd" d="M4 3h14a2 2 0 0 1 2 2v12H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 5v7h14V8H4ZM6 19h15V7h1v12a2 2 0 0 1-2 2H6v-2Z" /></SolidGlyph>
);

const container = 'mx-auto w-full max-w-[1312px] px-3 sm:px-4';
const panel =
  'min-w-0 rounded-[24px] border border-zinc-200/90 bg-white shadow-[0_4px_14px_-10px_rgba(24,24,27,0.17)] transition-colors duration-200 hover:border-blue-200 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none dark:hover:border-blue-500/40';

const muted = 'text-zinc-600 dark:text-zinc-400';
const primary =
  'rf-landing-inverse inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#3159d4] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2749b9] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 dark:bg-[#4567d8] dark:text-white dark:hover:bg-[#3858c4]';
const secondary =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-5 text-sm font-semibold text-zinc-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-blue-500/30 dark:hover:bg-blue-500/10';
const loginRoute = '/auth?tab=student-login';
const registerRoute = '/auth?tab=student-register';

function ResearchFlowMark({ className }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span
      className={cn(
        'relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-zinc-200/90 bg-white shadow-[0_2px_5px_-3px_rgba(24,24,27,.18)] dark:border-white/15 dark:bg-white',
        className,
      )}
      aria-hidden="true"
    >
      {!imgFailed ? (
        <img
          src={BRAND.logoUrl}
          alt=""
          onError={() => setImgFailed(true)}
          className="h-full w-full scale-105 object-cover"
          draggable={false}
          decoding="async"
        />
      ) : (
        <svg className="h-full w-full" viewBox="0 0 48 48" fill="none">
          <rect width="48" height="48" rx="24" fill="#f4f0ff" />
          <path d="M24 17c-3.8-3.3-9-4.5-14-3v17c5-1.4 10.2-.2 14 3.2 3.8-3.4 9-4.6 14-3.2V14c-5-1.5-10.2-.3-14 3Z" fill="#6d45c8" />
          <path d="M24 17v17" stroke="#e9e1ff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}
    </span>
  );
}

function AiBotMark({ className, size = 18 }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span
      className={cn(
        'relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-zinc-200/90 bg-white text-zinc-950 shadow-2xs dark:border-white/25 dark:bg-white dark:text-zinc-950',
        className,
      )}
      aria-hidden="true"
    >
      {!imgFailed ? (
        <img
          src={BRAND.chatBotUrl}
          alt=""
          onError={() => setImgFailed(true)}
          className="block h-full w-full rounded-full object-contain"
          draggable={false}
          decoding="async"
        />
      ) : (
        <Sparkles size={size} />
      )}
    </span>
  );
}

const destinations = [
  { label: 'Sign in', icon: SignInIcon, type: 'route', target: loginRoute, terms: /\b(login|log\s*in|sign\s*in|signin|auth)\b|लॉगिन|लॉग इन/ },
  { label: 'Create an account', icon: RegisterIcon, type: 'route', target: registerRoute, terms: /\b(register|registration|sign\s*up|signup|create\s+an?\s+account|create\s+account)\b|रजिस्टर|साइन अप/ },
  { label: 'Workspace', icon: WorkspaceIcon, type: 'scroll', target: 'roles', terms: /\b(workspace|roles?|students?|faculty|cohorts?|projects?|groups?|kanban|tasks?|meetings?|personal space)\b|वर्कस्पेस|प्रोजेक्ट|छात्र|फैकल्टी/ },
  { label: 'ResearchFlow AI', isAi: true, type: 'scroll', target: 'researchflow-ai', terms: /\b(ai|researchflow|assistant|voice)\b|एआई|असिस्टेंट/ },
  { label: 'Workflow', icon: Workflow, type: 'scroll', target: 'automation', terms: /\b(workflows?|automation|triggers?|reviews?|submissions?)\b|वर्कफ्लो|ऑटोमेशन/ },
  { label: 'Help & FAQ', icon: MessageSquare, type: 'scroll', target: 'faq', terms: /\b(faq|questions?|help)\b|मदद|सवाल/ },
];

function findDestination(value) {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return null;
  return [1, 0, 5, 4, 3, 2].map((i) => destinations[i]).find((item) => item.terms.test(normalized)) || null;
}

function navigateToSection(id) {
  const element = document.getElementById(id);
  if (!element) return false;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  return true;
}

const fineBorder = 'border-zinc-200/90 dark:border-zinc-800';
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500';
const sectionSpace = 'py-5 sm:py-14 lg:py-[72px]';

const iconTones = {
  teal: 'text-teal-700 dark:text-teal-300',
  neutral: 'text-zinc-400 dark:text-zinc-500',
  violet: 'text-blue-600 dark:text-blue-400',
  blue: 'text-blue-600 dark:text-blue-400',
  amber: 'text-amber-600 dark:text-amber-400',
  green: 'text-emerald-600 dark:text-emerald-400',
  red: 'text-rose-600 dark:text-rose-400',
};
const tileTones = {
  teal: 'border-teal-100 bg-teal-50 text-teal-700 dark:border-teal-500/20 dark:bg-teal-500/10 dark:text-teal-300',
  neutral: 'border-zinc-200 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400',
  violet: 'border-zinc-200 bg-white text-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-blue-400',
  blue: 'border-zinc-200 bg-white text-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-blue-400',
  amber: 'border-zinc-200 bg-white text-amber-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-amber-400',
  green: 'border-zinc-200 bg-white text-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-emerald-400',
  red: 'border-zinc-200 bg-white text-rose-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-rose-400',
};
const barTones = {
  teal: 'bg-teal-600 dark:bg-teal-400',
  neutral: 'bg-zinc-300 dark:bg-zinc-600',
  violet: 'bg-blue-600 dark:bg-blue-400',
  blue: 'bg-blue-600 dark:bg-blue-400',
  amber: 'bg-amber-500 dark:bg-amber-400',
  green: 'bg-emerald-500 dark:bg-emerald-400',
  red: 'bg-rose-500 dark:bg-rose-400',
};

function resolveStripTone({ value, tone, metric = false, onClick }) {
  const numeric = typeof value === 'number' ||
    (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value)));
  const validTone = tone && Object.prototype.hasOwnProperty.call(iconTones, tone) ? tone : undefined;
  if (metric || numeric) {
    const count = (typeof value === 'number' || typeof value === 'string') && value !== ''
      ? Number(value) : NaN;
    return Number.isFinite(count) && count > 0 ? (validTone && validTone !== 'neutral' ? validTone : 'violet') : 'neutral';
  }
  const empty = value === undefined || value === null ||
    (typeof value === 'string' && ['', '-', '—', '–'].includes(value.trim()));
  if (empty && !onClick) return 'neutral';
  return validTone || 'neutral';
}

function IconTile({ icon: Icon, isAi, className, size = 20, tone }) {
  if (isAi) {
    return (
      <AiBotMark
        size={size}
        className={cn('h-10 w-10 rounded-full', className)}
      />
    );
  }
  return (
    <span className={cn(
      'grid h-10 w-10 shrink-0 place-items-center rounded-full border',
      tone ? (tileTones[tone] || tileTones.neutral) : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200',
      className,
    )}>
      <Icon size={size} aria-hidden="true" />
    </span>
  );
}

function SummaryStrip({ items, label, className, compact = false, list = false }) {
  return (
    <div className={cn('rf-strip-wrap', className)}>
      <ul
        aria-label={label}
        className="rf-summary-strip"
        data-count={items.length}
        data-density={compact ? 'compact' : 'regular'}
        data-layout={list ? 'list' : 'auto'}
      >
        {items.map(({ icon: Icon, isAi, label: itemLabel, value, onClick, tone, metric = false }) => {
          const resolvedTone = resolveStripTone({ value, tone, metric, onClick });
          const iconColor = iconTones[resolvedTone];
          const validMetric = (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) &&
            Number.isFinite(Number(value)) && Number(value) >= 0;
          const displayValue = metric ? (validMetric ? Number(value) : '—') : value;
          const inner = (
            <>
              <span className="rf-strip-key">
                {isAi ? (
                  <AiBotMark size={compact ? 14 : 16} className={cn(compact ? 'h-5 w-5' : 'h-6 w-6')} />
                ) : (
                  Icon && <Icon size={compact ? 15 : 18} className={cn('rf-strip-icon', iconColor)} />
                )}
                <span className="rf-strip-label text-zinc-600 dark:text-zinc-300">{itemLabel}</span>
              </span>
              {displayValue !== undefined && displayValue !== null &&
                <span className={cn('rf-strip-value shrink font-semibold', metric && resolvedTone === 'neutral' ? 'text-zinc-400 dark:text-zinc-500' : 'text-zinc-800 dark:text-zinc-200')}>{displayValue}</span>}
              {onClick && value === undefined && <ChevronRight size={14} className="shrink-0 text-zinc-400 dark:text-zinc-500" />}
            </>
          );
          return (
            <li key={itemLabel} className="rf-strip-item" data-tone={resolvedTone}>
              {onClick ? (
                <button type="button" onClick={onClick} className="rf-strip-content rf-strip-action">
                  {inner}
                </button>
              ) : (
                <div className="rf-strip-content">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const paperSurface = 'relative isolate min-w-0 overflow-hidden rounded-[24px] border border-zinc-200/90 bg-[#f7f7fa] dark:border-zinc-800 dark:bg-[#131318] sm:rounded-[30px]';
const raisedCard = 'min-w-0 rounded-[22px] border border-zinc-200/90 bg-white shadow-[0_20px_42px_-25px_rgba(24,24,27,0.21)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none';
const miniCard = 'min-w-0 rounded-[18px] border border-zinc-200/90 bg-white shadow-[0_9px_20px_-12px_rgba(24,24,27,0.2)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none';

function PaperTexture({ className }) {
  return (
    <>
      <div aria-hidden="true" className={cn('pointer-events-none absolute inset-0 -z-10 opacity-[0.25] dark:opacity-[0.12]', className)} style={{ backgroundImage: 'radial-gradient(circle, #a1a1aa 0.62px, transparent 0.75px)', backgroundSize: '5px 5px' }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-[12%] inset-y-[8%] -z-10 rounded-full bg-white/55 blur-3xl dark:bg-zinc-800/20" />
    </>
  );
}

function PaperSurface({ children, className }) {
  return (
    <div className={cn(paperSurface, className)}>
      <PaperTexture />
      {children}
    </div>
  );
}

function MobileDisclosure({ id, label, icon: Icon = ChevronDown, isAi = false, children, className }) {
  const [open, setOpen] = useState(false);
  const panelId = `landing-mobile-${id}`;

  return (
    <div className={cn('min-w-0', className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((previous) => !previous)}
        className={cn('flex min-h-12 w-full items-center gap-2.5 rounded-full border border-zinc-200 bg-white px-4 py-3 text-left text-sm font-semibold text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:shadow-none dark:hover:bg-zinc-800 sm:hidden', focus)}
      >
        {isAi ? (
          <AiBotMark size={15} className="h-7 w-7" />
        ) : (
          <Icon size={17} className="shrink-0 text-blue-600 dark:text-blue-400" />
        )}
        <span className="min-w-0 flex-1">{open ? label.replace(/^(View|Try|Explore)\s+/i, 'Hide ') : label}</span>
        <ChevronDown size={16} className={cn('shrink-0 text-zinc-400 transition-transform motion-reduce:transition-none', open && 'rotate-180')} />
      </button>
      <div id={panelId} className={cn('min-w-0 sm:block', open ? 'mt-3 block sm:mt-0' : 'hidden')}>
        {children}
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description, children, className, centered = false }) {
  return (
    <div className={cn('flex flex-col gap-3', centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className={cn('mb-1.5 text-[11px] font-semibold tracking-[0.055em] text-zinc-500 dark:text-zinc-400 sm:mb-2.5 sm:text-xs', centered && 'mx-auto')}>
            {eyebrow}
          </p>
        )}
        <h2 className="text-[24px] font-semibold leading-[1.15] tracking-[-0.04em] sm:text-[38px] lg:text-[42px]">{title}</h2>
        {description && <p className={cn('mt-2 max-w-xl text-[13px] leading-5 sm:mt-3 sm:text-base sm:leading-7', centered && 'mx-auto', muted)}>{description}</p>}
      </div>
      {children}
    </div>
  );
}

function Status({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
    blue: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300',
    green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    amber: 'bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300',
    violet: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300',
    red: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
  };
  return <span className={cn('inline-flex max-w-full shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium leading-4', tones[tone])}>{children}</span>;
}

const navigatorExamples = [
  { destination: 0, prompt: 'Take me to the login page.', reply: 'You can sign in to your student or faculty workspace.', label: 'Sign in to ResearchFlow', detail: 'Authentication portal' },
  { destination: 2, prompt: 'Show me the academic workspace.', reply: 'Explore the Student and Faculty workspaces.', label: 'Academic workspaces', detail: 'Projects and collaboration' },
  { destination: 3, prompt: 'What can ResearchFlow AI do?', reply: 'Explore how AI can help with tasks, navigation and academic forms.', label: 'ResearchFlow AI', detail: 'Assistant capabilities' },
  { destination: 4, prompt: 'Show the connected workflows.', reply: 'See how academic submissions, reviews and follow-ups connect.', label: 'Connected workflows', detail: 'Submission and review process' },
];

function NavigatorCard() {
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const [exampleIndex, setExampleIndex] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!playing) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setExampleIndex((previous) => (previous + 1) % navigatorExamples.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [playing]);

  const example = navigatorExamples[exampleIndex];

  function openDestination(item, prompt = null) {
    if (!item) return;
    setPlaying(false);
    setInput('');
    if (item.type === 'route') {
      navigate(item.target);
      return;
    }
    if (navigateToSection(item.target)) {
      const turn = { prompt: prompt || item.label, reply: `Opened ${item.label}.`, label: item.label, detail: 'Landing page section', destination: item };
      setHistory((prev) => [...prev.slice(-2), turn]);
      setMessage('');
    } else {
      setMessage('This section is currently unavailable.');
    }
  }

  function submit(event) {
    event.preventDefault();
    const value = input.trim();
    if (!value) return;
    const destination = findDestination(value);
    if (destination) openDestination(destination, value);
    else {
      setPlaying(false);
      setMessage('Try: Login, Workspace, Workflow, AI or FAQ.');
    }
  }

  function reset() {
    setHistory([]);
    setInput('');
    setMessage('');
    setPlaying(false);
    setExampleIndex(1);
  }

  const displayed = history.length > 0 ? history[history.length - 1] : { ...example, destination: destinations[example.destination] };

  return (
    <div className="relative min-w-0 rounded-[26px] border border-zinc-200/80 bg-white/80 p-2 shadow-sm dark:border-zinc-700/80 dark:bg-zinc-900/60 sm:rounded-[28px] sm:p-3">
      <div className={cn(raisedCard, 'overflow-hidden rounded-[22px]')}>
        <header className={cn('flex items-center gap-3 border-b bg-white px-4 py-3.5 dark:bg-zinc-900 sm:px-5 sm:py-4', fineBorder)}>
          <AiBotMark className="h-9 w-9" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold tracking-tight sm:text-[15px]">ResearchFlow AI</h3>
            <p className={cn('mt-0.5 flex items-center gap-1.5 text-xs', muted)}>
              <span className="rf-live-dot h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Public page navigator
            </p>
          </div>
          <button type="button" onClick={() => { setHistory([]); setMessage(''); setPlaying((v) => !v); }} aria-label={playing ? 'Pause preview' : 'Play preview'} className={cn('hidden h-9 w-9 shrink-0 place-items-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 sm:grid', focus)}>
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <button type="button" onClick={reset} aria-label="Reset navigator" className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100', focus)}>
            <RotateCcw size={15} />
          </button>
        </header>

        <div className="bg-white px-4 py-4 dark:bg-zinc-900 sm:px-5 sm:py-5">
          <div className="flex min-h-[196px] flex-col justify-center gap-3">
            <div className="flex items-center justify-center gap-2 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <span className="h-px flex-1 bg-zinc-100 dark:bg-zinc-800" />
              {history.length > 0 ? 'Your chat' : 'Example chat'}
              <span className="h-px flex-1 bg-zinc-100 dark:bg-zinc-800" />
            </div>
            <div className="ml-auto max-w-[86%] rounded-full bg-[#3159d4] px-4 py-2.5 text-sm leading-6 text-white shadow-sm dark:bg-[#4567d8] dark:text-white">
              {displayed.prompt}
            </div>
            <div className="flex items-start gap-2.5">
              <AiBotMark className="mt-0.5 h-7 w-7" />
              <div className="min-w-0 flex-1">
                <p className="max-w-md text-sm leading-6 text-zinc-700 dark:text-zinc-300">{displayed.reply}</p>
                <button
                  type="button"
                  onClick={() => openDestination(displayed.destination, displayed.prompt)}
                  className={cn('mt-2.5 flex w-full max-w-md items-center gap-3 rounded-full border border-zinc-200 bg-white px-3 py-2 text-left transition-all hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700', focus)}
                >
                  <IconTile icon={displayed.destination.icon} isAi={displayed.destination.isAi} className="h-9 w-9 rounded-full bg-white dark:bg-zinc-900" size={17} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100 sm:text-sm">{displayed.label}</p>
                    <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">{displayed.detail}</p>
                  </div>
                  <ArrowUpRight size={15} className="shrink-0 text-zinc-500" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Quick navigation</p>
            <div className="hidden gap-1.5 sm:flex" aria-label="Preview examples">
              {navigatorExamples.map((item, index) => (
                <button key={item.label} type="button" onClick={() => { setExampleIndex(index); setPlaying(false); setHistory([]); }} aria-label={`Preview: ${item.label}`} aria-pressed={history.length === 0 && index === exampleIndex} className={cn('grid h-7 w-7 place-items-center rounded-full', focus)}>
                  <span className={cn('h-1.5 rounded-full transition-all', history.length === 0 && index === exampleIndex ? 'w-4 bg-[#3159d4] dark:bg-[#93b4ff]' : 'w-1.5 bg-zinc-300 dark:bg-zinc-700')} />
                </button>
              ))}
            </div>
          </div>
          <SummaryStrip
            className="mt-2"
            compact
            label="Quick navigation"
            items={[0, 2, 3, 4].map((index) => ({
              icon: destinations[index].icon,
              isAi: destinations[index].isAi,
              label: destinations[index].label,
              onClick: () => openDestination(destinations[index]),
            }))}
          />
          {message && <p role="status" className="mt-2 text-xs leading-5 text-zinc-600 dark:text-zinc-400">{message}</p>}
        </div>

        <form onSubmit={submit} className={cn('border-t bg-zinc-50 px-4 py-3 dark:bg-zinc-950/80 sm:px-5', fineBorder)}>
          <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white py-1.5 pl-4 pr-1.5 shadow-2xs focus-within:border-zinc-400 focus-within:ring-2 focus-within:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-900">
            <input
              value={input}
              onFocus={() => setPlaying(false)}
              onChange={(event) => {
                setInput(event.target.value);
                setMessage('');
              }}
              placeholder="Try Login, Workspace, AI..."
              aria-label="Navigate ResearchFlow"
              className="rf-chat-input min-w-0 flex-1 bg-transparent py-1.5 text-sm text-zinc-900 placeholder:text-zinc-500 dark:text-zinc-100"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send command"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full rf-landing-inverse bg-[#3159d4] text-white transition-all hover:bg-[#2749b9] disabled:bg-blue-200 disabled:text-blue-600 dark:bg-[#4567d8] dark:text-white dark:hover:bg-[#3858c4] dark:disabled:bg-zinc-700"
            >
              <ArrowUp size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function HeroProjectCard() {
  return (
    <div className="relative w-full rounded-[22px] border border-zinc-200/90 bg-white p-4 shadow-[0_18px_36px_-18px_rgba(24,24,27,0.22)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
      <div className="flex items-center gap-2.5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"><FolderOpen size={20} /></span>
        <div className="min-w-0">
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Example project</p>
          <p className="truncate text-[13px] font-semibold tracking-tight">Smart Campus</p>
        </div>
      </div>
      <div className="mt-4 space-y-2.5 rounded-2xl border border-zinc-100 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
        {[['Research & planning', true], ['System design', true], ['Implementation', false]].map(([label, done]) => (
          <div key={label} className="flex items-center gap-2 text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
            {done ? <CheckCircle size={15} className="shrink-0 text-emerald-600 dark:text-emerald-400" /> : <Clock size={15} className="shrink-0 text-zinc-400" />}
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-[10px] font-medium text-zinc-500 dark:text-zinc-400"><span>Project progress</span><span className="text-zinc-800 dark:text-zinc-200">68%</span></div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"><div className="h-full w-[68%] rounded-full bg-[#3159d4] dark:bg-[#93b4ff]" /></div>
      <div className="absolute -right-4 -top-5 grid h-12 w-12 place-items-center rounded-full border border-zinc-200/90 bg-white text-emerald-600 shadow-lg shadow-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-emerald-400 dark:shadow-none">
        <CheckCircle size={24} />
      </div>
    </div>
  );
}

function HeroNotesCard() {
  return (
    <div className="rounded-[24px] border border-[#eadfc2] bg-[#fcf3d9] p-4 text-[#57492e] shadow-[0_14px_30px_-16px_rgba(66,49,19,0.2)] dark:border-zinc-700 dark:bg-[#302b20] dark:text-amber-100 dark:shadow-none">
      <div className="flex items-center gap-2">
        <MessageSquare size={19} className="text-amber-700 dark:text-amber-300" />
        <p className="text-xs font-semibold">Personal Space</p>
      </div>
      <p className="mt-2 text-xs leading-5 opacity-80">Research notes, reading list and faculty feedback.</p>
      <div className="mt-3 flex gap-1.5" aria-hidden="true">
        <span className="h-1.5 w-14 rounded-full bg-amber-800/15 dark:bg-amber-200/20" />
        <span className="h-1.5 w-7 rounded-full bg-amber-800/15 dark:bg-amber-200/20" />
      </div>
    </div>
  );
}

function HeroReviewCard() {
  return (
    <div className="relative rounded-[22px] border border-zinc-200/90 bg-white p-4 shadow-[0_18px_36px_-18px_rgba(24,24,27,0.22)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
      <div className="flex items-center gap-2.5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"><CalendarDays size={20} /></span>
        <div className="min-w-0"><p className="text-[11px] text-zinc-500 dark:text-zinc-400">Supervision</p><p className="text-[13px] font-semibold">Project review</p></div>
      </div>
      <div className="mt-3 rounded-2xl border border-zinc-100 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300">Faculty meeting</p>
        <p className="mt-0.5 text-[10px] text-zinc-500">Review agenda &amp; feedback</p>
        <div className="mt-2.5 flex items-center gap-1.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400"><Clock size={13} />Scheduled session</div>
      </div>
      <span className="absolute -bottom-3 -left-3 grid h-11 w-11 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-800 shadow-md dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"><CalendarDays size={20} /></span>
    </div>
  );
}

function HeroWorkflowCard() {
  return (
    <div className="rounded-[22px] border border-zinc-200/90 bg-white p-4 shadow-[0_16px_35px_-18px_rgba(24,24,27,0.2)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
      <div className="flex items-center gap-2 text-[12px] font-semibold"><Workflow size={17} className="text-zinc-500 dark:text-zinc-400" />Connected workflow</div>
      <div className="mt-3 flex items-center justify-between gap-1.5">
        {[
          { icon: FileText, label: 'Submit', tone: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300' },
          { icon: ClipboardCheck, label: 'Review', tone: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300' },
          { icon: CheckCircle, label: 'Approve', tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' },
        ].map(({ icon: Icon, label, tone }, i) => (
          <div key={label} className="flex min-w-0 flex-1 items-center gap-1">
            {i > 0 && <span className="mb-5 h-px flex-1 bg-zinc-200 dark:bg-zinc-700" />}
            <div className="flex min-w-0 flex-col items-center gap-1.5">
              <span className={cn('grid h-9 w-9 place-items-center rounded-full', tone)}><Icon size={18} /></span>
              <span className="text-[9px] font-medium text-zinc-500 dark:text-zinc-400">{label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="px-3 pt-1 sm:px-4 sm:pt-2">
      <div className="relative isolate mx-auto flex min-h-0 max-w-7xl items-center justify-center overflow-hidden rounded-[26px] border border-zinc-200/90 bg-[#f6f8fb] px-4 py-8 dark:border-zinc-800 dark:bg-[#13161c] sm:min-h-[520px] sm:rounded-[32px] sm:px-10 sm:py-20 xl:min-h-[610px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-[0.29] dark:opacity-[0.14]" style={{ backgroundImage: 'radial-gradient(circle, #a1a1aa 0.62px, transparent 0.75px)', backgroundSize: '5px 5px' }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-[5%] -z-10 rounded-full bg-white/55 blur-3xl dark:bg-zinc-800/25" />

        <div aria-hidden="true" style={{ '--rf-rot': '-7deg', animationDelay: '0s' }} className="rf-float-card pointer-events-none absolute left-[2.5%] top-[11%] hidden w-[19%] max-w-[245px] xl:block">
          <HeroProjectCard />
        </div>
        <div aria-hidden="true" style={{ '--rf-rot': '5deg', animationDelay: '-2.2s' }} className="rf-float-card pointer-events-none absolute bottom-[12%] left-[4.5%] hidden w-[16%] max-w-[205px] xl:block">
          <HeroNotesCard />
        </div>
        <div aria-hidden="true" style={{ '--rf-rot': '8deg', animationDelay: '-1.4s' }} className="rf-float-card pointer-events-none absolute right-[3%] top-[13%] hidden w-[17.5%] max-w-[225px] xl:block">
          <HeroReviewCard />
        </div>
        <div aria-hidden="true" style={{ '--rf-rot': '-5deg', animationDelay: '-3.5s' }} className="rf-float-card pointer-events-none absolute bottom-[12%] right-[3.5%] hidden w-[19%] max-w-[245px] xl:block">
          <HeroWorkflowCard />
        </div>

        <div className="relative z-10 flex w-full max-w-[690px] flex-col items-center text-center xl:w-[58%]">
          <div className="flex flex-col items-center gap-3 sm:gap-4">
            <span className="grid h-[58px] w-[58px] place-items-center rounded-full border border-white/80 bg-white shadow-[0_14px_30px_-10px_rgba(24,24,27,0.2)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none sm:h-[80px] sm:w-[80px]">
              <ResearchFlowMark className="h-11 w-11 sm:h-14 sm:w-14" />
            </span>
            <span className="hidden items-center gap-2 rounded-full border border-zinc-200 bg-white/85 px-3.5 py-1 text-xs font-semibold tracking-tight text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300 dark:shadow-none sm:inline-flex">
              <span className="rf-live-dot h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {BRAND.name} · {BRAND.tagline}
            </span>
          </div>
          <h1 className="mt-4 text-[clamp(1.95rem,8.6vw,2.5rem)] font-semibold leading-[1.06] tracking-[-0.055em] text-zinc-950 dark:text-white sm:mt-6 sm:text-[clamp(2.3rem,7.4vw,4.6rem)] xl:text-[clamp(3.35rem,4.5vw,4.8rem)]">
            Plan your research.<span className="mt-1 block font-medium text-zinc-500 dark:text-zinc-400">Move work forward.</span>
          </h1>
          <p className="mt-3 max-w-[480px] text-[13px] leading-5 text-zinc-600 dark:text-zinc-300 sm:mt-5 sm:text-base sm:leading-7">
            <span className="sm:hidden">Manage projects, collaborate with faculty and track academic progress with AI.</span>
            <span className="hidden sm:inline">Manage academic projects, collaborate with faculty, and track every milestone in one structured, AI-assisted workspace.</span>
          </p>
          <div className="mt-5 flex w-full max-w-[340px] flex-wrap justify-center gap-2 sm:mt-8 sm:w-auto sm:max-w-none sm:gap-2.5">
            <Link to={registerRoute} className={cn(primary, 'min-h-12 flex-1 sm:flex-none sm:px-6')}>
              <RegisterIcon size={16} /> Get started
            </Link>
            <Link to={loginRoute} className={cn(secondary, 'min-h-12 flex-1 sm:flex-none sm:px-6')}>
              <SignInIcon size={16} /> Sign in
            </Link>
          </div>
          <div className="mt-6 hidden flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:flex">
            <span className="inline-flex items-center gap-1.5"><CheckCircle size={14} className="text-emerald-600 dark:text-emerald-400" /> Role-based access</span>
            <span className="inline-flex items-center gap-1.5"><AiBotMark size={12} className="h-4 w-4" /> Hindi &amp; English AI</span>
            <span className="inline-flex items-center gap-1.5"><Workflow size={14} className="text-zinc-700 dark:text-zinc-300" /> Connected reviews</span>
          </div>
        </div>
      </div>
    </section>
  );
}

const highlights = [
  { icon: GraduationCap, label: 'Student', value: 'Projects', tone: 'violet' },
  { icon: BookOpen, label: 'Faculty', value: 'Supervision', tone: 'teal' },
  { isAi: true, label: 'ResearchFlow AI', value: 'Hindi & English', tone: 'violet' },
  { icon: Lock, label: 'Access', value: 'Role-based', tone: 'green' },
];

function HighlightsStrip() {
  return (
    <section className="hidden pt-3 sm:block sm:pt-4">
      <div className={container}>
        <Reveal>
          <SummaryStrip label="ResearchFlow workspace capabilities" items={highlights} />
        </Reveal>
      </div>
    </section>
  );
}

const steps = [
  {
    id: 'setup', icon: Users, title: 'Set up your academic cohort',
    description: 'Faculty create semester submission groups organized by branch, year, and academic session.',
    mobileDescription: 'Faculty creates a semester group.',
    role: 'Faculty', roleIcon: BookOpen, tone: 'teal', meta: 'Structured onboarding',
  },
  {
    id: 'build', icon: FolderOpen, title: 'Build projects & track tasks',
    description: 'Students form teams, define milestones, manage tasks, and keep notes and faculty feedback in Personal Space.',
    mobileDescription: 'Students plan projects and track tasks.',
    role: 'Student', roleIcon: GraduationCap, tone: 'violet', meta: 'Clear team ownership',
  },
  {
    id: 'review', icon: ClipboardCheck, title: 'Review, revise & approve',
    description: 'Submit project versions directly to your group, schedule supervision meetings, and turn feedback into next steps.',
    mobileDescription: 'Faculty reviews work and shares feedback.',
    role: 'Student & Faculty', roleIcon: Users, tone: 'green', meta: 'Review history',
  },
];

function ProcessTimeline({ items, label, selectedIndex, onSelect }) {
  const interactive = typeof onSelect === 'function';
  const Entry = interactive ? 'button' : 'div';
  const Card = interactive ? 'span' : 'article';
  const Title = interactive ? 'span' : 'h3';

  return (
    <div className="rf-timeline-wrap">
      <ol className="rf-timeline" aria-label={label} style={{ '--rf-timeline-columns': items.length }}>
        {items.map((item, index) => {
          const Icon = item.icon;
          const selected = interactive && index === selectedIndex;
          const visualTone = interactive
            ? (selected ? (item.tone === 'neutral' ? 'violet' : item.tone) : 'neutral')
            : (item.tone || 'neutral');
          const dataTone = item.tone === 'neutral' ? 'violet' : item.tone;
          return (
            <li key={item.id} className="rf-timeline-item">
              {index < items.length - 1 && <span className="rf-timeline-connector" aria-hidden="true" />}
              <Entry
                className={cn('rf-timeline-entry', interactive && 'rf-timeline-button')}
                {...(interactive ? {
                  type: 'button',
                  onClick: () => onSelect(index),
                  'aria-pressed': selected,
                  'aria-label': `Step ${index + 1}: ${item.title}`,
                } : {})}
              >
                <span className="rf-timeline-marker" data-selected={selected} aria-hidden="true">
                  <Icon size={20} className={iconTones[visualTone] || iconTones.neutral} />
                </span>
                <Card className="rf-timeline-card" data-selected={selected}>
                  <span className="rf-timeline-meta">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      Step {index + 1}
                      {interactive && <><span aria-hidden="true" className="h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-600" />{item.type}</>}
                    </span>
                    {interactive && <span className="hidden max-w-full break-words rounded-full border border-zinc-200/80 bg-zinc-50 px-2.5 py-1 text-[10px] font-medium leading-4 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400 sm:inline-flex">{item.meta}</span>}
                  </span>
                  <Title className="mt-1.5 block break-words text-[14px] font-semibold leading-[1.35] tracking-tight text-zinc-950 dark:text-white sm:mt-3 sm:text-[18px]">{item.title}</Title>
                  <span className={cn('mt-1 flex-1 text-[12px] leading-5 sm:mt-2 sm:text-sm sm:leading-6', interactive ? 'hidden sm:block' : 'block', muted)}>
                    {interactive ? (
                      <span className="hidden sm:inline">{item.detail}</span>
                    ) : (
                      <>
                        <span className="sm:hidden">{item.mobileDescription || item.description}</span>
                        <span className="hidden sm:inline">{item.description}</span>
                      </>
                    )}
                  </span>
                  {interactive ? (
                    <span className="mt-2 flex items-center justify-between gap-2 text-[11px] font-medium sm:mt-5 sm:border-t sm:border-zinc-100 sm:pt-3.5 sm:text-xs dark:border-zinc-800">
                      {selected ? (
                        <span className={cn('inline-flex items-center gap-1.5', iconTones[dataTone] || iconTones.violet)}>
                          <span className="h-1.5 w-1.5 rounded-full bg-current" /> Selected step
                        </span>
                      ) : <span className="text-zinc-500 dark:text-zinc-400">View details</span>}
                      <ArrowRight size={15} className={selected ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-400 dark:text-zinc-500'} />
                    </span>
                  ) : (
                    <>
                      <span className={cn('mt-2 inline-flex items-center gap-1 self-start text-[11px] font-medium sm:hidden', iconTones[item.tone] || iconTones.neutral)}>
                        <item.roleIcon size={13} /> {item.role}
                      </span>
                      <SummaryStrip
                        className="mt-5 hidden sm:block"
                        compact
                        label={`${item.title} responsibility`}
                        items={[{ icon: item.roleIcon, label: item.role, value: item.meta, tone: item.tone }]}
                      />
                    </>
                  )}
                </Card>
              </Entry>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function HowItWorksSection() {
  return (
    <section id="how-it-works" className={cn('scroll-mt-24', sectionSpace)}>
      <div className={container}>
        <Reveal>
          <SectionHeading
            centered
            eyebrow="How it works"
            title={<>Three steps to <span className="text-zinc-500 dark:text-zinc-400">structured supervision.</span></>}
            description="From academic group setup to project completion, follow one connected timeline."
          />
        </Reveal>
        <Reveal className="mt-4 sm:mt-9">
          <div className="rounded-[26px] border border-zinc-200/80 bg-[#f7f7fa] p-2.5 dark:border-zinc-800 dark:bg-[#131318] sm:rounded-[30px] sm:p-6 lg:p-8">
            <ProcessTimeline items={steps} label="Academic project timeline" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function NavigatorSection() {
  return (
    <section id="navigator" className={cn('scroll-mt-24', sectionSpace)}>
      <div className={container}>
        <Reveal>
          <MobileDisclosure id="navigator-demo" label="Try AI navigator" isAi>
            <PaperSurface className="grid items-center gap-6 p-4 sm:p-8 lg:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] lg:gap-10 lg:p-9">
              <div className="min-w-0 sm:px-2">
                <span className="mb-4 inline-grid h-14 w-14 place-items-center rounded-full border border-white/80 bg-white shadow-[0_10px_25px_-13px_rgba(24,24,27,0.22)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none sm:h-16 sm:w-16">
                  <AiBotMark className="h-10 w-10" />
                </span>
                <SectionHeading
                  title={<>Find what you need.<span className="block text-zinc-500 dark:text-zinc-400">With a command.</span></>}
                  description="Try the public navigation demo with topic keywords, then sign in to access supported AI workspace actions."
                />
                <a href="#researchflow-ai" className={cn(primary, 'mt-5 w-full sm:w-auto')}>
                  Explore AI capabilities <ArrowRight size={16} />
                </a>
                <div className="mt-6 hidden items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:flex">
                  <AiBotMark size={13} className="h-5 w-5" /> Hindi &amp; English navigation keywords
                </div>
              </div>
              <NavigatorCard />
            </PaperSurface>
          </MobileDisclosure>
        </Reveal>
      </div>
    </section>
  );
}

const modules = [
  { icon: FolderOpen, title: 'Project management', tone: 'violet', description: 'Create projects, define milestones and track research progress from start to finish.', student: 'Manage', faculty: 'Review' },
  { icon: ListTodo, title: 'Tasks & Kanban', tone: 'blue', description: 'Organize deliverables by priority, update status and assign work to teammates.', student: 'Track work', faculty: 'Guide' },
  { icon: Users, title: 'Groups & cohorts', tone: 'violet', description: 'Join or manage academic submission groups by semester, branch and session.', student: 'Join', faculty: 'Organize' },
  { icon: CalendarDays, title: 'Meetings & reviews', tone: 'blue', description: 'Schedule supervision, review sessions and follow-up discussions.', student: 'Attend', faculty: 'Schedule' },
  { icon: MessageSquare, title: 'Personal Space', tone: 'amber', description: 'Keep notes, checklists and private faculty communication in one place.', student: 'Notes', faculty: 'Feedback' },
  { icon: FileText, title: 'Submissions & files', tone: 'green', description: 'Manage reports, project links, document versions and faculty feedback.', student: 'Submit', faculty: 'Review' },
];

function FeatureIllustration({ index }) {
  const boardClass = 'relative isolate hidden h-[176px] items-center justify-center overflow-hidden rounded-[20px] border border-zinc-200/75 bg-[#f6f8fb] dark:border-zinc-800 dark:bg-[#131419] sm:flex';
  const labelClass = 'text-[11px] font-semibold text-zinc-800 dark:text-zinc-100';
  const smallClass = 'text-[10px] leading-4 text-zinc-500 dark:text-zinc-400';

  return (
    <div className={boardClass} aria-hidden="true">
      <PaperTexture />
      {index === 0 && (
        <div className={cn(miniCard, 'relative w-[84%] max-w-[276px] p-3')}>
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"><FolderOpen size={17} /></span>
            <div className="min-w-0 flex-1"><p className={labelClass}>Research project</p><p className={smallClass}>Planning &amp; milestones</p></div>
            <Status tone="blue">68%</Status>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800"><div className="h-full w-[68%] rounded-full bg-[#3159d4] dark:bg-[#93b4ff]" /></div>
        </div>
      )}
      {index === 1 && (
        <div className="grid w-[90%] max-w-[286px] grid-cols-2 gap-2.5">
          <div className={cn(miniCard, 'p-3')}>
            <p className="flex items-center gap-1.5 text-[10px] font-medium text-zinc-500"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />In progress</p>
            <p className={cn(labelClass, 'mt-1.5')}>System design</p>
            <p className={smallClass}>Assigned · Today</p>
          </div>
          <div className={cn(miniCard, 'p-3')}>
            <p className="flex items-center gap-1.5 text-[10px] font-medium text-zinc-500"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Completed</p>
            <p className={cn(labelClass, 'mt-1.5')}>Research plan</p>
            <p className={smallClass}>Verified</p>
          </div>
        </div>
      )}
      {index === 2 && (
        <div className={cn(miniCard, 'w-[85%] max-w-[274px] p-3')}>
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"><Users size={18} /></span>
            <div className="min-w-0 flex-1"><p className={labelClass}>Final year projects</p><p className={smallClass}>CSE · Semester 8</p></div>
            <Status tone="green">Active</Status>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
            <div className="flex -space-x-2">
              {['A', 'M', 'S'].map((letter, i) => <span key={letter} className={cn('grid h-7 w-7 place-items-center rounded-full border-2 border-white text-[10px] font-semibold dark:border-zinc-900', ['bg-zinc-900 text-white dark:bg-zinc-200 dark:text-zinc-950', 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200', 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200'][i])}>{letter}</span>)}
            </div>
            <span className={smallClass}>4 members</span>
          </div>
        </div>
      )}
      {index === 3 && (
        <div className={cn(miniCard, 'flex w-[85%] max-w-[274px] items-center gap-3 p-3')}>
          <div className="grid h-[64px] w-[58px] shrink-0 place-items-center overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
            <div className="w-full bg-zinc-900 py-1 text-center text-[9px] font-semibold uppercase text-white dark:bg-zinc-200 dark:text-zinc-950">Review</div>
            <CalendarDays size={22} className="text-zinc-800 dark:text-zinc-200" />
          </div>
          <div className="min-w-0"><p className={labelClass}>Faculty meeting</p><p className={smallClass}>Supervision session</p><p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400"><Clock size={12} /> Confirmed</p></div>
        </div>
      )}
      {index === 4 && (
        <div className="w-[82%] max-w-[260px] rounded-[22px] border border-[#eaddba] bg-[#fcf3d9] p-3 shadow-sm dark:border-zinc-700 dark:bg-[#302b20]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#57492e] dark:text-amber-100">
            <span className="flex items-center gap-1.5"><MessageSquare size={15} className="text-amber-700 dark:text-amber-300" />Research notes</span>
            <span className="rounded-full bg-amber-900/10 px-2 py-0.5 text-[10px] opacity-80 dark:bg-amber-100/10">Pinned</span>
          </div>
          <p className="mt-2 text-[11px] leading-5 text-[#75633f] dark:text-amber-100/75">Prepare the draft and note feedback from the faculty guide.</p>
        </div>
      )}
      {index === 5 && (
        <div className={cn(miniCard, 'w-[86%] max-w-[274px] p-2.5')}>
          {[['Project report.pdf', 'Awaiting review', false], ['Proposal.pdf', 'Approved', true]].map(([title, status, done]) => (
            <div key={title} className="flex items-center gap-2 rounded-full px-2 py-1.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"><FileText size={17} /></span>
              <div className="min-w-0 flex-1"><p className={cn(labelClass, 'truncate')}>{title}</p><p className={smallClass}>{status}</p></div>
              {done ? <CheckCircle size={17} className="shrink-0 text-emerald-500" /> : <Clock size={16} className="shrink-0 text-amber-500" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FeatureOverview() {
  return (
    <section id="modules" className={cn('scroll-mt-24', sectionSpace)}>
      <div className={container}>
        <Reveal>
          <SectionHeading
            centered
            eyebrow="Platform modules"
            title={<>Everything your research <span className="text-zinc-500 dark:text-zinc-400">needs.</span></>}
            description="One connected workspace, from the first idea to the final academic review."
          />
        </Reveal>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-9 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-5">
          {modules.map(({ icon: Icon, title, description, student, faculty, tone }, index) => (
            <Reveal key={title} delay={index * 60}>
              <article className={cn(panel, 'group flex h-full flex-col p-3 sm:p-4')}>
                <FeatureIllustration index={index} />
                <div className="flex flex-1 flex-col sm:px-1 sm:pb-1 sm:pt-4">
                  <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                    <IconTile icon={Icon} tone={tone} className="h-8 w-8 sm:h-9 sm:w-9" size={17} />
                    <h3 className="min-w-0 break-words text-xs font-semibold leading-[1.4] tracking-tight sm:text-[16px] sm:leading-5">
                      <span className="sm:hidden">{['Projects', 'Tasks & Kanban', 'Groups', 'Meetings', 'Personal Space', 'Submissions'][index]}</span>
                      <span className="hidden sm:inline">{title}</span>
                    </h3>
                  </div>
                  <p className={cn('mt-2 hidden flex-1 text-sm leading-6 sm:block', muted)}>{description}</p>

                  <div className="mt-4 hidden sm:block">
                    <SummaryStrip
                      compact
                      label={title}
                      items={[
                        { icon: GraduationCap, label: 'Student', value: student, tone: 'violet' },
                        { icon: BookOpen, label: 'Faculty', value: faculty, tone: 'teal' },
                      ]}
                    />
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const roles = [
  {
    id: 'students', label: 'Student', title: 'Own your academic progress.', icon: GraduationCap,
    description: 'A dedicated workspace for students and project teams to organize work, monitor deadlines and connect with their faculty guide.',
    features: [
      ['Project workspace', 'Manage projects, members, technologies and links.'],
      ['Tasks & milestones', 'Track work using status, priority and deadlines.'],
      ['Student Personal Space', 'Keep research notes and communicate privately with faculty.'],
      ['Academic submissions', 'Prepare and submit project work for feedback.'],
    ],
    aiHint: 'Show my tasks',
    tabs: {
      dashboard: {
        label: 'Dashboard',
        title: 'My projects',
        subtitle: 'Track your active research work',
        stats: [
          { icon: FolderOpen, label: 'Total', value: 3, metric: true, tone: 'violet' },
          { icon: FileText, label: 'Drafts', value: 1, metric: true, tone: 'amber' },
          { icon: Clock, label: 'In review', value: 1, metric: true, tone: 'blue' },
          { icon: CheckCircle, label: 'Approved', value: 1, metric: true, tone: 'green' },
        ],
        rows: [
          { title: 'Smart Campus Platform', sub: 'Web application · Team project', label: 'Draft', tone: 'amber', progress: 68, icon: FolderOpen },
          { title: 'Literature Review', sub: 'Research · Documentation', label: 'In review', tone: 'blue', progress: 85, icon: FileText },
          { title: 'System Design Report', sub: 'Semester project', label: 'Approved', tone: 'green', progress: 100, icon: ClipboardCheck },
        ],
      },
      projects: {
        label: 'Projects',
        title: 'Project workspace',
        subtitle: 'Active builds, repositories and progress',
        stats: [
          { icon: FolderOpen, label: 'Active', value: 2, metric: true, tone: 'violet' },
          { icon: Users, label: 'Team', value: 4, metric: true, tone: 'blue' },
          { icon: FileText, label: 'Reports', value: 3, metric: true, tone: 'amber' },
          { icon: CheckCircle, label: 'Done', value: 1, metric: true, tone: 'green' },
        ],
        rows: [
          { title: 'ResearchFlow', sub: 'MERN Stack · Updated today', label: 'Active', tone: 'violet', progress: 78, icon: FolderOpen },
          { title: 'WebDrop', sub: 'File sharing · 2 members', label: 'In review', tone: 'blue', progress: 92, icon: Layers3 },
          { title: 'Smart Campus AI', sub: 'Python · ML Pipeline', label: 'Draft', tone: 'amber', progress: 45, icon: Sparkles },
        ],
      },
      groups: {
        label: 'Groups',
        title: 'Joined groups',
        subtitle: 'Branch and semester submission cohorts',
        stats: [
          { icon: Users, label: 'Cohorts', value: 2, metric: true, tone: 'violet' },
          { icon: BookOpen, label: 'Guides', value: 2, metric: true, tone: 'blue' },
          { icon: Clock, label: 'Open', value: 1, metric: true, tone: 'amber' },
          { icon: CheckCircle, label: 'Verified', value: 2, metric: true, tone: 'green' },
        ],
        rows: [
          { title: 'CSE · Semester 8 Final', sub: 'Session 2026–27 · 42 students', label: 'Joined', tone: 'green', icon: Users },
          { title: 'AI & ML Research Group', sub: 'Faculty guide assigned', label: 'Active', tone: 'blue', icon: BookOpen },
        ],
      },
      tasks: {
        label: 'Tasks',
        title: 'My pending tasks',
        subtitle: 'Assigned deliverables and deadlines',
        stats: [
          { icon: ListTodo, label: 'Total', value: 6, metric: true, tone: 'violet' },
          { icon: Clock, label: 'Due soon', value: 2, metric: true, tone: 'amber' },
          { icon: FileText, label: 'Working', value: 1, metric: true, tone: 'blue' },
          { icon: CheckCircle, label: 'Done', value: 3, metric: true, tone: 'green' },
        ],
        rows: [
          { title: 'Finalize ER diagram', sub: 'Smart Campus Platform · Tomorrow', label: 'Due soon', tone: 'amber', icon: ListTodo },
          { title: 'Upload v2 synopsis PDF', sub: 'ResearchFlow · High priority', label: 'In progress', tone: 'blue', icon: FileText },
          { title: 'Update team member roles', sub: 'WebDrop · Completed', label: 'Done', tone: 'green', icon: CheckCircle },
        ],
      },
      meetings: {
        label: 'Meetings',
        title: 'Supervision meetings',
        subtitle: 'Upcoming and past faculty review calls',
        stats: [
          { icon: CalendarDays, label: 'Upcoming', value: 2, metric: true, tone: 'blue' },
          { icon: Clock, label: 'Today', value: 1, metric: true, tone: 'amber' },
          { icon: Users, label: 'Teams', value: 1, metric: true, tone: 'violet' },
          { icon: CheckCircle, label: 'Completed', value: 4, metric: true, tone: 'green' },
        ],
        rows: [
          { title: 'Weekly Progress Check-in', sub: 'Meeting ID: RF-804 · 4:00 PM', label: 'Today', tone: 'blue', icon: CalendarDays },
          { title: 'Synopsis Feedback Session', sub: 'Faculty guide · Friday', label: 'Scheduled', tone: 'violet', icon: Users },
        ],
      },
      messages: {
        label: 'Messages',
        title: 'Personal Space',
        subtitle: 'Private notes and faculty messages',
        stats: [
          { icon: MessageSquare, label: 'Unread', value: 1, metric: true, tone: 'blue' },
          { icon: FileText, label: 'Notes', value: 5, metric: true, tone: 'amber' },
          { icon: Users, label: 'Threads', value: 2, metric: true, tone: 'violet' },
          { icon: CheckCircle, label: 'Resolved', value: 3, metric: true, tone: 'green' },
        ],
        rows: [
          { title: 'Prof. Sharma (Guide)', sub: '"Please add database indexing notes."', label: 'New', tone: 'blue', icon: MessageSquare },
          { title: 'Research notes draft', sub: 'Pinned · Updated 2h ago', label: 'Pinned', tone: 'amber', icon: FileText },
        ],
      },
    },
  },
  {
    id: 'faculty', label: 'Faculty', title: 'Supervise with clarity.', icon: BookOpen,
    description: 'Manage submission groups, communicate with students and make academic reviews easier to organize and track.',
    features: [
      ['Semester groups', 'Create submission groups by branch, year and session.'],
      ['Review queue', 'Review submissions and request revisions.'],
      ['Supervision meetings', 'Schedule review meetings and guide project teams.'],
      ['Student communication', 'Share private feedback and follow-up notes.'],
    ],
    aiHint: 'Pending reviews',
    tabs: {
      dashboard: {
        label: 'Dashboard',
        title: 'Submission review',
        subtitle: 'Project work awaiting faculty decisions',
        stats: [
          { icon: FolderOpen, label: 'Total', value: 3, metric: true, tone: 'violet' },
          { icon: Sliders, label: 'Changes', value: 1, metric: true, tone: 'red' },
          { icon: Clock, label: 'In review', value: 1, metric: true, tone: 'blue' },
          { icon: CheckCircle, label: 'Approved', value: 1, metric: true, tone: 'green' },
        ],
        rows: [
          { title: 'Team Innovators', sub: 'CSE · Semester 8', label: 'In review', tone: 'blue', icon: Users },
          { title: 'Research Dashboard', sub: 'CSE · Semester 8', label: 'Changes requested', tone: 'red', icon: FolderOpen },
          { title: 'Campus Connect', sub: 'CSE · Semester 8', label: 'Approved', tone: 'green', icon: ClipboardCheck },
        ],
      },
      projects: {
        label: 'Projects',
        title: 'Supervised projects',
        subtitle: 'All student projects under your guidance',
        stats: [
          { icon: FolderOpen, label: 'Total', value: 12, metric: true, tone: 'violet' },
          { icon: Clock, label: 'Pending', value: 3, metric: true, tone: 'amber' },
          { icon: ClipboardCheck, label: 'Reviewed', value: 7, metric: true, tone: 'blue' },
          { icon: CheckCircle, label: 'Approved', value: 2, metric: true, tone: 'green' },
        ],
        rows: [
          { title: 'Smart Campus Platform', sub: 'Team Alpha · 4 students', label: 'Review due', tone: 'amber', progress: 72, icon: FolderOpen },
          { title: 'Low-Bandwidth Feed', sub: 'Team Beta · 3 students', label: 'In review', tone: 'blue', progress: 88, icon: Layers3 },
          { title: 'Attendance Vision AI', sub: 'Team Delta · 2 students', label: 'Approved', tone: 'green', progress: 100, icon: CheckCircle },
        ],
      },
      groups: {
        label: 'Groups',
        title: 'Academic cohorts',
        subtitle: 'Manage branch and semester submission groups',
        stats: [
          { icon: Users, label: 'Groups', value: 3, metric: true, tone: 'violet' },
          { icon: GraduationCap, label: 'Students', value: 84, metric: true, tone: 'blue' },
          { icon: FileText, label: 'Active', value: 2, metric: true, tone: 'green' },
          { icon: Clock, label: 'Closing', value: 1, metric: true, tone: 'amber' },
        ],
        rows: [
          { title: 'CSE · Semester 8 (2026–27)', sub: '42 students · 11 teams', label: 'Active', tone: 'green', icon: Users },
          { title: 'CSE · Semester 6 Mini Project', sub: '42 students · 14 teams', label: 'Closing soon', tone: 'amber', icon: BookOpen },
        ],
      },
      tasks: {
        label: 'Reviews',
        title: 'Faculty review queue',
        subtitle: 'Pending evaluations and revision checks',
        stats: [
          { icon: ClipboardCheck, label: 'Queue', value: 5, metric: true, tone: 'blue' },
          { icon: Sliders, label: 'Revisions', value: 2, metric: true, tone: 'red' },
          { icon: Clock, label: 'New', value: 3, metric: true, tone: 'amber' },
          { icon: CheckCircle, label: 'Cleared', value: 9, metric: true, tone: 'green' },
        ],
        rows: [
          { title: 'Team Innovators — v2 Report', sub: 'Submitted 3h ago · PDF', label: 'Pending', tone: 'amber', icon: FileText },
          { title: 'Research Dashboard — Schema', sub: 'Changes requested', label: 'Revision', tone: 'red', icon: Sliders },
        ],
      },
      meetings: {
        label: 'Meetings',
        title: 'Scheduled reviews',
        subtitle: 'Manage meeting IDs and evaluation slots',
        stats: [
          { icon: CalendarDays, label: 'Today', value: 2, metric: true, tone: 'blue' },
          { icon: Users, label: 'Teams', value: 6, metric: true, tone: 'violet' },
          { icon: Clock, label: 'Upcoming', value: 4, metric: true, tone: 'amber' },
          { icon: CheckCircle, label: 'Done', value: 11, metric: true, tone: 'green' },
        ],
        rows: [
          { title: 'Mid-Sem Viva · Batch A', sub: 'Meeting ID: RF-912 · 2:30 PM', label: 'Today', tone: 'blue', icon: CalendarDays },
          { title: 'Team Innovators Sync', sub: 'Meeting ID: RF-918 · 4:00 PM', label: 'Scheduled', tone: 'violet', icon: Users },
        ],
      },
      messages: {
        label: 'Messages',
        title: 'Student feedback',
        subtitle: 'Private supervision threads and remarks',
        stats: [
          { icon: MessageSquare, label: 'Unread', value: 2, metric: true, tone: 'blue' },
          { icon: Users, label: 'Teams', value: 8, metric: true, tone: 'violet' },
          { icon: FileText, label: 'Remarks', value: 6, metric: true, tone: 'amber' },
          { icon: CheckCircle, label: 'Closed', value: 14, metric: true, tone: 'green' },
        ],
        rows: [
          { title: 'Suraj Kumar · ResearchFlow', sub: '"Uploaded the updated ER diagram."', label: 'Unread', tone: 'blue', icon: MessageSquare },
          { title: 'Team Beta · Clarification', sub: '"Can we shift Friday slot?"', label: 'Open', tone: 'amber', icon: Clock },
        ],
      },
    },
  },
];

function RolePreview({ role, onOpenAi }) {
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    setActiveTab('dashboard');
  }, [role.id]);

  const railIcons = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'projects', icon: FolderOpen, label: 'Projects' },
    { id: 'groups', icon: Users, label: 'Groups' },
    { id: 'tasks', icon: role.id === 'faculty' ? ClipboardCheck : CheckCircle, label: role.id === 'faculty' ? 'Reviews' : 'Tasks' },
    { id: 'meetings', icon: CalendarDays, label: 'Meetings' },
    { id: 'messages', icon: MessageSquare, label: 'Messages' },
  ];

  const currentTab = role.tabs[activeTab] || role.tabs.dashboard;
  const isFaculty = role.id === 'faculty';

  return (
    <div className="rf-preview relative overflow-hidden rounded-[24px] border border-zinc-200/90 bg-[#f6f6f9] dark:border-zinc-700 dark:bg-zinc-950">
      <div className="flex min-h-[395px]">
        <aside className="hidden w-12 shrink-0 flex-col items-center gap-2 border-r border-zinc-200/80 bg-white py-3 dark:border-zinc-800 dark:bg-zinc-900 sm:flex" aria-label={`${role.label} preview navigation`}>
          <ResearchFlowMark className="mb-1 h-7 w-7" />
          {railIcons.map(({ id, icon: Icon, label }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                title={label}
                aria-label={label}
                aria-pressed={active}
                onClick={() => setActiveTab(id)}
                className={cn(
                  'grid h-8 w-8 place-items-center rounded-full transition-all',
                  focus,
                  active
                    ? 'rf-landing-selected bg-blue-50 text-blue-800 dark:bg-blue-500/15 dark:text-blue-200'
                    : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white',
                )}
              >
                <Icon size={15} />
              </button>
            );
          })}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col p-3 pb-16 sm:p-4 sm:pb-16">
          <header className="flex flex-wrap items-center justify-between gap-2 rounded-full border border-zinc-200/90 bg-white px-3.5 py-1.5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex min-w-0 items-center gap-2">
              <ResearchFlowMark className="h-7 w-7 sm:hidden" />
              <div className="hidden min-w-0 sm:block">
                <p className="truncate text-[11px] font-semibold leading-tight text-zinc-950 dark:text-white">{BRAND.name}</p>
                <p className="truncate text-[9px] leading-tight text-zinc-500 dark:text-zinc-400">
                  {role.label} Workspace
                </p>
              </div>
              <span className="hidden h-4 w-px bg-zinc-200 dark:bg-zinc-700 sm:block" aria-hidden="true" />
              <span className="hidden items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 sm:inline-flex">
                Workspace <ChevronRight size={12} />
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3159d4] px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-[#4567d8] dark:text-white">
                {currentTab.label}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/90 bg-zinc-50 px-2.5 py-1 text-[10px] font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {isFaculty ? 'Faculty view' : 'Sample'}
              </span>
            </div>
          </header>

          <div className="mt-2 flex gap-1 overflow-x-auto pb-1 sm:hidden">
            {railIcons.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={cn(
                  'shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors',
                  activeTab === id
                    ? 'rf-landing-selected bg-blue-50 text-blue-800 dark:bg-blue-500/15 dark:text-blue-200'
                    : 'border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <SummaryStrip
            compact
            className="mt-3"
            label={`${role.label} ${currentTab.label} summary`}
            items={currentTab.stats}
          />

          <div className="mt-3 flex-1 rounded-[20px] border border-zinc-200/90 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h4 className="text-[13px] font-semibold leading-5 text-zinc-950 dark:text-white">{currentTab.title}</h4>
                <p className="text-[10px] leading-4 text-zinc-500 dark:text-zinc-400">{currentTab.subtitle}</p>
              </div>
              <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800">
                <Search size={13} />
              </span>
            </div>

            <div className="mt-2.5 divide-y divide-zinc-100 overflow-hidden rounded-2xl border border-zinc-200/80 dark:divide-zinc-800 dark:border-zinc-800">
              {currentTab.rows.map(({ title, sub, label, tone, progress, icon: Icon }) => (
                <div key={title} className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <IconTile icon={Icon} size={15} tone={tone} className="h-8 w-8 rounded-full" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-zinc-950 dark:text-white">{title}</p>
                      <p className="truncate text-[10px] text-zinc-500 dark:text-zinc-400">{sub}</p>
                      {typeof progress === 'number' && (
                        <div className="mt-1 flex items-center gap-1.5">
                          <div className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                            <div className={cn('h-full rounded-full', barTones[tone] || barTones.neutral)} style={{ width: `${progress}%` }} />
                          </div>
                          <span className="shrink-0 text-[9px] tabular-nums text-zinc-500 dark:text-zinc-400">{progress}%</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <Status tone={tone}>{label}</Status>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-3.5 right-3.5 z-20 flex items-center gap-2">
        <span className="hidden rounded-full border border-zinc-200/90 bg-white px-3.5 py-2 text-xs font-medium text-zinc-600 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 sm:inline-flex">
          {role.aiHint} <span className="ml-1.5 text-zinc-300 dark:text-zinc-600">|</span>
        </span>
        <button
          type="button"
          onClick={onOpenAi}
          aria-label="Open ResearchFlow AI assistant"
          title="Ask ResearchFlow AI"
          className={cn(
            'pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-zinc-200/90 bg-white shadow-[0_8px_24px_-6px_rgba(24,24,27,0.22)] transition hover:-translate-y-0.5 hover:shadow-xl dark:border-white/20 dark:bg-white',
            focus,
          )}
        >
          <AiBotMark className="h-9 w-9 border-0 shadow-none" />
        </button>
      </div>
    </div>
  );
}

function Selector({ items, active, onSelect, label, className }) {
  return (
    <div role="group" aria-label={label} className={cn('grid gap-1 rounded-full border border-zinc-200/90 bg-white p-1 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none', className)}>
      {items.map((item, index) => {
        const Icon = item.icon;
        const selected = active === index;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(index)}
            className={cn(
              'flex min-h-10 min-w-0 items-center justify-center gap-1.5 rounded-full px-2 text-center text-xs font-semibold transition-all sm:gap-2 sm:px-3.5 sm:text-sm',
              focus,
              selected
                ? (item.id === 'faculty'
                    ? 'rf-landing-selected bg-teal-50 text-teal-800 dark:bg-teal-500/15 dark:text-teal-200'
                    : 'rf-landing-selected bg-blue-50 text-blue-800 dark:bg-blue-500/15 dark:text-blue-200')
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white',
            )}
          >
            {Icon && <Icon size={15} className="shrink-0" />}
            <span className="min-w-0 leading-4">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function RolesSection() {
  const [active, setActive] = useState(0);
  const role = roles[active];

  return (
    <section id="roles" className={cn('scroll-mt-24', sectionSpace)}>
      <div className={container}>
        <Reveal>
          <SectionHeading
            centered
            eyebrow="Role-based workspaces"
            title={<>Two workspaces. <span className="text-zinc-500 dark:text-zinc-400">One shared goal.</span></>}
            description="Purpose-built for students and faculty at every stage of academic work."
          />
          <Selector items={roles} active={active} onSelect={setActive} label="Choose workspace role" className="mx-auto mt-3 w-full max-w-sm grid-cols-2 sm:mt-7" />
          <PaperSurface className="mt-3 grid gap-3 p-3.5 sm:mt-6 sm:gap-5 sm:p-7 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-center lg:gap-8 lg:p-8">
            <div className="min-w-0 sm:px-1">
              <IconTile icon={role.icon} tone={role.id === 'students' ? 'blue' : 'teal'} className="mb-4 hidden h-12 w-12 sm:grid" size={24} />
              <h3 className="text-[20px] font-semibold leading-tight tracking-[-0.035em] sm:text-[32px]">{role.title}</h3>
              <p className={cn('mt-2 text-[13px] leading-5 sm:mt-3 sm:text-base sm:leading-7', muted)}>{role.description}</p>
              <div className="mt-3 grid grid-cols-1 gap-2 min-[370px]:grid-cols-2 sm:mt-6 sm:block sm:space-y-4">
                {role.features.map(([title, detail]) => (
                  <div key={title} className="flex min-w-0 items-start gap-1.5 sm:gap-2.5">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100 sm:h-6 sm:w-6"><CheckCircle size={17} /></span>
                    <div className="min-w-0">
                      <p className="break-words text-[12px] font-medium leading-5 sm:text-sm sm:font-semibold">{title}</p>
                      <p className={cn('mt-0.5 hidden text-xs leading-5 sm:block sm:text-sm', muted)}>{detail}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to={loginRoute} className={cn(primary, 'mt-4 w-full sm:mt-6 sm:w-auto')}><SignInIcon size={16} /> Sign in to workspace</Link>
            </div>
            <MobileDisclosure id="role-preview" label={`View ${role.label.toLowerCase()} preview`} icon={LayoutDashboard}>
              <div className="rf-showcase min-w-0 rounded-[26px] border border-white/80 p-2 dark:border-zinc-700 sm:p-3">
                <RolePreview role={role} onOpenAi={() => navigateToSection('researchflow-ai')} />
              </div>
            </MobileDisclosure>
          </PaperSurface>
        </Reveal>
      </div>
    </section>
  );
}

const aiFeatures = [
  {
    id: 'projects', label: 'Projects', icon: FolderOpen,
    title: 'Move projects forward with a command.',
    description: 'Turn a project idea into structured work, with a clear plan, milestones and assigned tasks.',
    points: ['Create project workspaces and starter tasks.', 'Inspect task status, owners and deadlines.', 'Navigate project details, files and activity.'],
    prompt: 'Create a project for Smart Campus and prepare the initial tasks.',
    reply: 'I can prepare the project details and a starter task list for you to review.',
    actions: [
      { icon: Layers3, label: 'Project details', value: 'Name, description and scope', tone: 'violet' },
      { icon: CalendarDays, label: 'Milestone plan', value: 'Planning, development and review', tone: 'blue' },
      { icon: CheckCircle, label: 'Initial tasks', value: 'Requirements and implementation', tone: 'green' },
    ],
  },
  {
    id: 'groups', label: 'Groups', icon: Users,
    title: 'Prepare academic groups faster.',
    description: 'Help faculty set up semester groups, find relevant academic records and prepare forms with the required information.',
    points: ['Autofill academic year, semester and branch.', 'Search available groups and faculty guides.', 'Review the form before publishing.'],
    prompt: 'Prepare a submission group for CSE, semester 8, session 2026–27.',
    reply: 'I can prepare the group form using the specified branch, semester and session.',
    actions: [
      { icon: Layers3, label: 'Academic fields', value: 'CSE · Semester 8', tone: 'violet' },
      { icon: CalendarDays, label: 'Session', value: '2026–27', tone: 'blue' },
      { icon: CheckCircle, label: 'Group form', value: 'Ready to review', tone: 'green' },
    ],
  },
  {
    id: 'navigation', label: 'Navigation', icon: Mic,
    title: 'Find your way with natural language.',
    description: 'Use conversational commands to navigate the workspace instead of searching through menus.',
    points: ['Open projects, groups, meetings and tasks.', 'Use Hindi or English prompts.', 'Switch between supported pages and project tabs.'],
    prompt: 'मेरे पेंडिंग टास्क दिखाओ और मीटिंग रूम खोलो।',
    reply: 'I can help you find your pending tasks and navigate to the meeting room.',
    actions: [
      { icon: Mic, label: 'Understand command', value: 'Hindi / English', tone: 'violet' },
      { icon: ListTodo, label: 'Locate tasks', value: 'Pending tasks', tone: 'blue' },
      { icon: ArrowUpRight, label: 'Navigate', value: 'Meeting room', tone: 'green' },
    ],
  },
  {
    id: 'review', label: 'Reviews', icon: ShieldCheck,
    title: 'Prepare submissions with confidence.',
    description: 'Organize project submission details and turn academic feedback into clearly defined next steps.',
    points: ['Prepare supported submission forms.', 'Organize feedback into revision tasks.', 'Review sensitive actions before confirmation.'],
    prompt: 'Prepare my project submission for the faculty group.',
    reply: 'I can help prepare your draft details so you can review them before submission.',
    actions: [
      { icon: FileText, label: 'Draft details', value: 'Project and team', tone: 'violet' },
      { icon: ClipboardCheck, label: 'Review checklist', value: 'Required fields', tone: 'blue' },
      { icon: ShieldCheck, label: 'Confirmation', value: 'Review before submitting', tone: 'green' },
    ],
  },
];

function AIResponsePreview({ data }) {
  return (
    <div className={cn(raisedCard, 'overflow-hidden rounded-[22px]')}>
      <header className={cn('flex items-center justify-between gap-3 border-b px-4 py-3.5 dark:bg-zinc-900 sm:px-5 sm:py-4', fineBorder)}>
        <div className="flex min-w-0 items-center gap-2.5">
          <AiBotMark className="h-9 w-9" />
          <div className="min-w-0">
            <h4 className="truncate text-sm font-semibold">ResearchFlow AI</h4>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Example conversation</p>
          </div>
        </div>
        <Status>Preview</Status>
      </header>
      <div className="space-y-3 p-3.5 sm:space-y-4 sm:p-5">
        <div className="ml-auto max-w-[92%] rounded-full bg-[#3159d4] px-4 py-2.5 text-sm leading-6 text-white dark:bg-[#4567d8] dark:text-white">{data.prompt}</div>
        <div className="flex items-start gap-2">
          <AiBotMark className="mt-0.5 h-7 w-7" />
          <p className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-zinc-50 px-3.5 py-2.5 text-sm leading-6 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">{data.reply}</p>
        </div>
        <SummaryStrip
          compact
          list
          label="Example AI preparation steps"
          items={data.actions}
        />
      </div>
      <div className={cn('flex items-center justify-between gap-2 border-t bg-zinc-50/70 px-4 py-3 dark:bg-zinc-900/60 sm:px-5', fineBorder)}>
        <p className="min-w-0 text-xs text-zinc-500 dark:text-zinc-400">Supported workspace actions are available after sign-in.</p>
        <Link to={loginRoute} className={cn('inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-zinc-900 dark:text-zinc-100', focus)}>Try AI <ArrowUpRight size={13} /></Link>
      </div>
    </div>
  );
}

function AISection() {
  const [active, setActive] = useState(0);
  const data = aiFeatures[active];

  return (
    <section id="researchflow-ai" className={cn('scroll-mt-24', sectionSpace)}>
      <div className={container}>
        <Reveal>
          <SectionHeading
            centered
            eyebrow="ResearchFlow AI"
            title={<>An intelligent <span className="text-zinc-500 dark:text-zinc-400">academic assistant.</span></>}
            description="ResearchFlow AI helps you organize projects, prepare academic forms and navigate your workspace."
          />
          <Selector items={aiFeatures} active={active} onSelect={setActive} label="ResearchFlow AI capabilities" className="mx-auto mt-3 grid-cols-2 rounded-full sm:mt-7 sm:max-w-3xl sm:grid-cols-4" />
          <PaperSurface className="mt-3 grid gap-3 p-3.5 sm:mt-6 sm:gap-6 sm:p-8 lg:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] lg:items-center lg:gap-10 lg:p-9">
            <div className="min-w-0">
              <AiBotMark className="mb-4 hidden h-12 w-12 shadow-sm sm:grid" size={22} />
              <h3 className="text-[20px] font-semibold leading-tight tracking-[-0.035em] sm:text-[32px]">{data.title}</h3>
              <p className={cn('mt-2 text-[13px] leading-5 sm:mt-3 sm:text-base sm:leading-7', muted)}>{data.description}</p>
              <ul className="mt-3 space-y-2 sm:mt-6 sm:space-y-3">
                {data.points.map((point, index) => (
                  <li key={point} className={cn('items-start gap-2 text-[12px] leading-5 text-zinc-700 dark:text-zinc-300 sm:gap-2.5 sm:text-sm sm:leading-6', index > 1 ? 'hidden sm:flex' : 'flex')}>
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100"><CheckCircle size={17} /></span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Link to={loginRoute} className={cn(primary, 'mt-4 w-full sm:mt-6 sm:w-auto')}>Open ResearchFlow AI <ArrowRight size={16} /></Link>
            </div>
            <MobileDisclosure id="ai-example" label="View AI example" isAi>
              <AIResponsePreview data={data} />
            </MobileDisclosure>
          </PaperSurface>
        </Reveal>
      </div>
    </section>
  );
}

const workflows = [
  {
    id: 'submission', label: 'Submissions', icon: FileText,
    title: 'Project submission & review',
    description: 'Follow academic submissions from the project draft through faculty feedback and a review decision.',
    nodes: [
      { id: 'n1', step: '01', icon: FolderOpen, title: 'Submit project', detail: 'Student sends the project draft to the academic group.', type: 'Trigger', tone: 'neutral', meta: 'PDF + Repo Link', rule: 'Prepare required project details before submission.' },
      { id: 'n2', step: '02', icon: ClipboardCheck, title: 'Faculty review', detail: 'Faculty evaluates the project and records structured feedback.', type: 'Review', tone: 'blue', meta: 'Rubric Check', rule: 'Faculty can record feedback and a review decision.' },
      { id: 'n3', step: '03', icon: Check, title: 'Review decision', detail: 'Approve work or branch into a revision cycle.', type: 'Outcome', tone: 'green', meta: 'Decision', rule: 'Record the outcome and communicate next steps.' },
    ],
  },
  {
    id: 'meetings', label: 'Meetings', icon: CalendarDays,
    title: 'Supervision & follow-up',
    description: 'Connect review sessions to project progress and follow-up tasks.',
    nodes: [
      { id: 'm1', step: '01', icon: CalendarDays, title: 'Schedule meeting', detail: 'Faculty sets a supervision or project review session.', type: 'Trigger', tone: 'neutral', meta: 'Meeting ID', rule: 'Shares agenda with team members.' },
      { id: 'm2', step: '02', icon: MessageSquare, title: 'Discuss progress', detail: 'Review the current work and record feedback.', type: 'Review', tone: 'blue', meta: 'Live Notes', rule: 'Captures blockers & faculty remarks.' },
      { id: 'm3', step: '03', icon: ListTodo, title: 'Follow-up tasks', detail: 'Students organize the next set of deliverables.', type: 'Outcome', tone: 'green', meta: 'Task planning', rule: 'Organize the next tasks and due dates.' },
    ],
  },
  {
    id: 'revisions', label: 'Revisions', icon: Workflow,
    title: 'Feedback & revision cycle',
    description: 'Turn revision requests into structured checklists and track resubmission deltas.',
    nodes: [
      { id: 'r1', step: '01', icon: MessageSquare, title: 'Request changes', detail: 'Faculty identifies changes needed in submitted work.', type: 'Trigger', tone: 'neutral', meta: 'Revision Flag', rule: 'Highlights exact sections to update.' },
      { id: 'r2', step: '02', icon: Sparkles, isAi: true, title: 'Plan revisions', detail: 'AI assistance structures revision tasks by priority.', type: 'Review', tone: 'blue', meta: 'AI Assist', rule: 'Groups fixes into actionable cards.' },
      { id: 'r3', step: '03', icon: FileText, title: 'Resubmit work', detail: 'Student updates and submits the revised project.', type: 'Outcome', tone: 'green', meta: 'v2 Queued', rule: 'Preserves previous review history.' },
    ],
  },
];

function WorkflowSection() {
  const [active, setActive] = useState(0);
  const [selectedNodeId, setSelectedNodeId] = useState(0);
  const data = workflows[active];
  const selectedNode = data.nodes[selectedNodeId] || data.nodes[0];
  const selectedTone = selectedNode.tone === 'neutral' ? 'violet' : selectedNode.tone;

  function handleTabChange(index) {
    setActive(index);
    setSelectedNodeId(0);
  }

  return (
    <section id="automation" className={cn('scroll-mt-24', sectionSpace)}>
      <div className={container}>
        <Reveal>
          <SectionHeading
            centered
            eyebrow="Academic workflows"
            title={<>Connected by a <span className="text-zinc-500 dark:text-zinc-400">clear workflow.</span></>}
            description="Select any stage on the timeline to explore the process and its next steps."
          />
          <MobileDisclosure id="workflow-timeline" label="Explore workflow examples" icon={Workflow} className="mt-3 sm:mt-0">
            <Selector items={workflows} active={active} onSelect={handleTabChange} label="Choose an academic workflow" className="mx-auto grid-cols-3 sm:mt-7 sm:max-w-xl" />

            <PaperSurface className="mt-3 p-3 sm:mt-6 sm:p-6 lg:p-8">
              <div className="flex min-w-0 flex-wrap items-start justify-between gap-3 sm:items-center">
                <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
                  <ResearchFlowMark className="h-11 w-11 sm:h-12 sm:w-12" />
                  <div className="min-w-0">
                    <h3 className="text-[18px] font-semibold leading-tight tracking-tight text-zinc-950 dark:text-white sm:text-[21px]">{data.title}</h3>
                    <p className={cn('mt-1 text-xs leading-5 sm:text-sm sm:leading-6', muted)}>{data.description}</p>
                  </div>
                </div>
                <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Example workflow
                </span>
              </div>

              <div className="mt-3 rounded-[22px] border border-zinc-200/75 bg-[#f7f7fa] p-3 dark:border-zinc-800 dark:bg-[#131318] sm:mt-7 sm:rounded-[26px] sm:p-5 lg:p-7">
                <ProcessTimeline
                  items={data.nodes}
                  label={`${data.label} timeline`}
                  selectedIndex={selectedNodeId}
                  onSelect={setSelectedNodeId}
                />
              </div>

              <div className="mt-4 rounded-[22px] border border-zinc-200/90 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900 sm:p-5" aria-live="polite">
                <div className="flex items-start gap-3">
                  <IconTile icon={selectedNode.icon} isAi={selectedNode.isAi} tone={selectedTone} size={19} className="h-10 w-10" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold leading-5">{selectedNode.title}</p>
                    <p className={cn('mt-1 text-xs leading-5 sm:text-sm sm:leading-6', muted)}>{selectedNode.rule}</p>
                  </div>
                </div>
                <SummaryStrip
                  className="mt-4 hidden sm:block"
                  label="Selected workflow step"
                  compact
                  items={[
                    { icon: Sliders, label: 'Step', value: `${selectedNodeId + 1} / ${data.nodes.length}`, tone: 'violet' },
                    { icon: selectedNode.icon, isAi: selectedNode.isAi, label: 'Stage', value: selectedNode.type, tone: selectedTone },
                    { icon: FileText, label: 'Details', value: selectedNode.meta, tone: 'blue' },
                  ]}
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-0.5 sm:px-1">
                <span className="inline-flex min-w-0 items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <ResearchFlowMark className="h-5 w-5" /> Academic workflow
                </span>
                <Link to={loginRoute} className={cn(primary, 'min-h-10 px-4 text-xs')}>Open workspace <ArrowRight size={14} /></Link>
              </div>
            </PaperSurface>
          </MobileDisclosure>
        </Reveal>
      </div>
    </section>
  );
}

const permissions = [
  { title: 'Projects & tasks', values: ['Manage own', 'Review'] },
  { title: 'Group submissions', values: ['Submit', 'Organize & review'] },
  { title: 'Supervision meetings', values: ['Participate', 'Schedule'] },
  { title: 'ResearchFlow AI', values: ['Student actions', 'Faculty actions'] },
];

const accessHighlights = [
  { icon: GraduationCap, title: 'Student', description: 'Projects and submissions' },
  { icon: BookOpen, title: 'Faculty', description: 'Guidance and reviews' },
];

function AccessSection() {
  return (
    <section className={cn('hidden sm:block', sectionSpace)}>
      <div className={container}>
        <Reveal>
          <PaperSurface className="grid items-center gap-6 p-4 sm:p-8 lg:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] lg:gap-10 lg:p-9">
            <div className="min-w-0">
              <ResearchFlowMark className="mb-4 hidden h-12 w-12 sm:grid" />
              <SectionHeading title={<>Collaborate with <span className="text-zinc-500 dark:text-zinc-400">clear access.</span></>} description="Keep student projects and faculty reviews organized with role-based access." />
              <SummaryStrip
                className="mt-5"
                label="Workspace responsibilities"
                compact
                items={accessHighlights.map(({ icon, title, description }) => ({ icon, label: title, value: description, tone: title === 'Student' ? 'blue' : 'teal' }))}
              />
              <ul className="mt-5 hidden space-y-3 sm:block">
                {['Separate role-based workspaces', 'Branch and cohort organization', 'Confirmation for supported sensitive actions'].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-emerald-600 shadow-sm dark:bg-zinc-800 dark:text-emerald-300"><CheckCircle size={17} /></span>{item}
                  </li>
                ))}
              </ul>
            </div>
            <div className={cn(raisedCard, 'overflow-hidden rounded-[22px]')}>
              <div className={cn('flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 dark:bg-zinc-900 sm:px-5 sm:py-4', fineBorder)}>
                <div className="flex items-center gap-3">
                  <IconTile icon={Users} className="h-9 w-9" size={19} />
                  <h3 className="text-sm font-semibold">Workspace responsibilities</h3>
                </div>
                <Status tone="green">Role access</Status>
              </div>
              <table className="w-full table-fixed text-left text-xs">
                <thead className="bg-zinc-50/80 dark:bg-zinc-950/50">
                  <tr className={cn('border-b text-zinc-500 dark:text-zinc-400', fineBorder)}>
                    <th scope="col" className="w-[39%] px-3 py-3 font-medium sm:px-4">Capability</th>
                    {roles.map(({ label, icon: Icon }) => <th key={label} scope="col" className="px-2 py-3 font-medium"><span className="flex flex-col gap-1.5"><Icon size={17} className="text-zinc-800 dark:text-zinc-200" /><span className="break-words">{label}</span></span></th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {permissions.map(({ title, values }) => (
                    <tr key={title}>
                      <th scope="row" className="px-3 py-3.5 font-medium sm:px-4">{title}</th>
                      {values.map((value, index) => <td key={index} className="break-words px-2 py-3.5 text-xs text-zinc-600 dark:text-zinc-400">{value}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="border-t border-zinc-100 bg-zinc-50/60 px-4 py-3 text-xs leading-5 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-400 sm:px-5">Actual permissions depend on your account and assigned workspace.</p>
            </div>
          </PaperSurface>
        </Reveal>
      </div>
    </section>
  );
}

const faqs = [
  {
    q: 'What is Research Flow Workspace?',
    a: 'Research Flow Workspace is a structured academic workspace where students and faculty can manage projects, track milestones, collaborate on reviews, and keep all research work in one place.',
  },
  {
    q: 'What can ResearchFlow AI do?',
    a: 'ResearchFlow AI helps you navigate the workspace, answer academic questions, summarize project notes, and supports both Hindi and English commands.',
  },
  {
    q: 'Can students and faculty work together?',
    a: 'Yes. Students can submit project versions to their assigned groups, and faculty can review them, share feedback, schedule supervision meetings, and approve work.',
  },
  {
    q: 'How do semester submission groups work?',
    a: 'Faculty create submission groups organized by branch, year, and academic session. Students join their relevant group and submit project work directly to it.',
  },
  {
    q: 'Does ResearchFlow AI support Hindi and English?',
    a: 'Yes, ResearchFlow AI supports both Hindi and English navigation keywords and commands.',
  },
  {
    q: 'Can I access Research Flow on mobile?',
    a: 'Yes, the workspace is fully responsive and works on mobile browsers. Some heavy project tools are optimized for desktop but remain accessible on mobile.',
  },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="min-w-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={cn(
          'flex w-full items-center justify-between gap-3 rounded-[20px] border border-zinc-200/90 bg-white px-4 py-3.5 text-left text-sm font-semibold text-zinc-900 shadow-[0_2px_8px_-6px_rgba(24,24,27,0.18)] transition-all hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-none dark:hover:border-zinc-700 sm:px-5 sm:py-4 sm:text-[15px]',
          focus,
        )}
      >
        <span className="min-w-0 flex-1">{q}</span>
        <span
          className={cn(
            'grid h-8 w-8 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-500 transition-transform dark:bg-zinc-800 dark:text-zinc-400',
            open && 'rotate-180',
          )}
        >
          <ChevronDown size={15} />
        </span>
      </button>
      {open && (
        <div className="px-4 pb-3 pt-1 text-[13px] leading-6 text-zinc-600 dark:text-zinc-400 sm:px-5 sm:pb-4 sm:text-sm">
          {a}
        </div>
      )}
    </li>
  );
}

function FaqSection() {
  return (
    <section id="faq" className={cn('scroll-mt-24', sectionSpace)}>
      <div className={container}>
        <Reveal>
          <SectionHeading
            centered
            eyebrow="FAQ"
            title={
              <>
                Frequently asked <span className="text-zinc-500 dark:text-zinc-400">questions.</span>
              </>
            }
            description="Find answers about Research Flow Workspace, AI and collaboration."
          />
        </Reveal>

        <Reveal className="mt-5 sm:mt-9">
          <PaperSurface className="mx-auto max-w-3xl p-3 sm:p-5">
            <ul className="space-y-2.5">
              {faqs.map((item) => (
                <FaqItem key={item.q} q={item.q} a={item.a} />
              ))}
            </ul>
          </PaperSurface>
        </Reveal>
      </div>
    </section>
  );
}

function FAQSection() {
  const [active, setActive] = useState(null);
  const [showAll, setShowAll] = useState(false);

  return (
    <section id="faq" className={cn('scroll-mt-24', sectionSpace)}>
      <div className={container}>
        <Reveal>
          <SectionHeading
            centered
            eyebrow="FAQ"
            title={<>Frequently asked <span className="text-zinc-500 dark:text-zinc-400">questions.</span></>}
            description="Find answers about Research Flow Workspace, AI and collaboration."
          />
          <PaperSurface className="mx-auto mt-4 max-w-4xl p-2 sm:mt-8 sm:p-4">
            <div id="landing-faq-list" className="grid gap-2.5">
              {faqs.map(({ q, a }, index) => {
                const open = active === index;
                return (
                  <div key={q} className={cn(miniCard, 'overflow-hidden rounded-[22px] transition-colors', index >= 3 && !showAll && 'hidden sm:block', open && 'border-zinc-400 dark:border-zinc-600')}>
                    <button type="button" id={`landing-faq-button-${index}`} aria-expanded={open} aria-controls={`landing-faq-answer-${index}`} onClick={() => setActive(open ? null : index)} className={cn('flex min-h-12 w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-[13px] font-medium sm:min-h-14 sm:gap-3 sm:px-5 sm:py-4 sm:text-base', focus)}>
                      <span>{q}</span>
                      <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors', open ? 'rf-landing-selected bg-blue-50 text-blue-800 dark:bg-blue-500/15 dark:text-blue-200' : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300')}>
                        <ChevronDown size={16} className={cn('transition-transform motion-reduce:transition-none', open && 'rotate-180')} />
                      </span>
                    </button>
                    <div id={`landing-faq-answer-${index}`} role="region" aria-labelledby={`landing-faq-button-${index}`} hidden={!open}>
                      <p className={cn('max-w-2xl px-3.5 pb-4 pr-8 text-sm leading-6 sm:px-5 sm:pb-5 sm:pr-12', muted)}>{a}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              aria-expanded={showAll}
              aria-controls="landing-faq-list"
              onClick={() => setShowAll((previous) => !previous)}
              className={cn('mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-3 text-xs font-semibold text-zinc-600 hover:bg-white dark:text-zinc-300 dark:hover:bg-zinc-800 sm:hidden', focus)}
            >
              {showAll ? 'Show fewer questions' : 'Show all questions'} <ChevronDown size={15} className={cn('transition-transform', showAll && 'rotate-180')} />
            </button>
          </PaperSurface>
        </Reveal>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className={cn(container, 'pb-8 pt-3 sm:pb-12 sm:pt-5')}>
      <Reveal>
        <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[26px] border border-zinc-200/90 bg-[#f6f8fb] px-4 py-6 dark:border-zinc-800 dark:bg-[#13161c] sm:rounded-[32px] sm:px-10 sm:py-16">
          <PaperTexture />
          <div className="relative z-10 mx-auto flex max-w-[650px] flex-col items-center text-center">
            <span className="hidden h-16 w-16 place-items-center rounded-full border border-white/80 bg-white shadow-[0_14px_30px_-12px_rgba(24,24,27,0.2)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none sm:grid">
              <ResearchFlowMark className="h-11 w-11" />
            </span>
            <h2 className="mt-0 text-[23px] font-semibold leading-[1.15] tracking-[-0.045em] sm:mt-6 sm:text-[42px] lg:text-[48px]">
              Bring your academic work <span className="block text-zinc-500 dark:text-zinc-400">together.</span>
            </h2>
            <p className={cn('mt-2 max-w-md text-[13px] leading-5 sm:mt-4 sm:text-base sm:leading-7', muted)}>
              Start with Research Flow Workspace and manage your projects from one place.
            </p>
            <div className="mt-4 flex w-full max-w-[340px] flex-wrap justify-center gap-2.5 sm:mt-7 sm:w-auto sm:max-w-none">
              <Link to={registerRoute} className={cn(primary, 'min-h-12 flex-1 sm:flex-none sm:px-6')}>
                <RegisterIcon size={16} /> Get started
              </Link>
              <Link to={loginRoute} className={cn(secondary, 'min-h-12 flex-1 sm:flex-none sm:px-6')}>
                <SignInIcon size={16} /> Sign in
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-100">
      <style>{landingStyles}</style>
      <PublicHeader />
      <main>
        <Hero />
        <HighlightsStrip />
        <RolesSection />
        <FeatureOverview />
        <HowItWorksSection />
        <NavigatorSection />
        <AISection />
        <WorkflowSection />
        <AccessSection />
        <FAQSection />
        <FinalCTA />
      </main>
      <PublicFooter />
    </div>
  );
}