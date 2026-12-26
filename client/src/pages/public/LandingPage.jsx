import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import PublicHeader from '../../components/layout/PublicHeader';
import PublicFooter from '../../components/layout/PublicFooter';
import { cn } from '../../lib/utils';

/* Solid-filled geometric icons — shared ResearchFlow visual language. */
function SolidGlyph({ children, size = 20, className }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className}>{children}</svg>;
}

const Users = (p) => (
  <SolidGlyph {...p}><path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" /></SolidGlyph>
);
const FolderOpen = (p) => (
  <SolidGlyph {...p}><path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></SolidGlyph>
);
const CheckCircle = (p) => (
  <SolidGlyph {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" /></SolidGlyph>
);
const Clock = (p) => (
  <SolidGlyph {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm.95 5.25a.95.95 0 1 0-1.9 0v4.75c0 .31.15.6.4.78l3.1 2.2a.95.95 0 1 0 1.1-1.55l-2.7-1.92V7.5Z" /></SolidGlyph>
);
const ShieldCheck = (p) => (
  <SolidGlyph {...p}><path fillRule="evenodd" clipRule="evenodd" d="M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z" /></SolidGlyph>
);
const GraduationCap = (p) => (
  <SolidGlyph {...p}><path d="M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z" /></SolidGlyph>
);
const CalendarDays = (p) => (
  <SolidGlyph {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></SolidGlyph>
);
const MessageSquare = (p) => (
  <SolidGlyph {...p}><path fillRule="evenodd" clipRule="evenodd" d="M4.5 3.75A2.75 2.75 0 0 0 1.75 6.5v8.25A2.75 2.75 0 0 0 4.5 17.5h2.1l3.65 3.1a1.1 1.1 0 0 0 1.8-.84V17.5h7.45a2.75 2.75 0 0 0 2.75-2.75V6.5a2.75 2.75 0 0 0-2.75-2.75h-15Zm3 5.25a.9.9 0 0 0 0 1.8h9a.9.9 0 1 0 0-1.8h-9Zm0 3.5a.9.9 0 0 0 0 1.8h5.5a.9.9 0 1 0 0-1.8h-5.5Z" /></SolidGlyph>
);
const Search = (p) => (
  <SolidGlyph {...p}><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></SolidGlyph>
);
const Layers3 = (p) => (
  <SolidGlyph {...p}><path d="M11.48 3.12a1.15 1.15 0 0 1 1.04 0l8.25 4.25a1 1 0 0 1 0 1.78l-8.25 4.25a1.15 1.15 0 0 1-1.04 0L3.23 9.15a1 1 0 0 1 0-1.78l8.25-4.25Zm-7.3 9.65 7.3 3.76a1.15 1.15 0 0 0 1.04 0l7.3-3.76 1.05.54a1 1 0 0 1 0 1.78l-8.35 4.3a1.15 1.15 0 0 1-1.04 0l-8.35-4.3a1 1 0 0 1 0-1.78l1.05-.54Z" /></SolidGlyph>
);
const ArrowRight = (p) => (
  <SolidGlyph {...p}><path d="M13.22 5.47a1.1 1.1 0 0 1 1.56 0l5.5 5.5a1.1 1.1 0 0 1 0 1.56l-5.5 5.5a1.1 1.1 0 1 1-1.56-1.56l3.62-3.62H4.5a1.1 1.1 0 1 1 0-2.2h12.34l-3.62-3.62a1.1 1.1 0 0 1 0-1.56Z" /></SolidGlyph>
);
const ArrowUpRight = (p) => (
  <SolidGlyph {...p}><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></SolidGlyph>
);
const Check = (p) => (
  <SolidGlyph {...p}><path d="M19.28 6.72a1.15 1.15 0 0 1 0 1.62l-8.5 8.5a1.15 1.15 0 0 1-1.62 0l-4-4a1.15 1.15 0 1 1 1.62-1.62l3.19 3.19 7.69-7.69a1.15 1.15 0 0 1 1.62 0Z" /></SolidGlyph>
);
const Sparkles = (p) => (
  <SolidGlyph {...p}><path d="M12 2.5c.35 0 .66.22.77.55l1.48 4.45 4.45 1.48a.81.81 0 0 1 0 1.54l-4.45 1.48-1.48 4.45a.81.81 0 0 1-1.54 0l-1.48-4.45-4.45-1.48a.81.81 0 0 1 0-1.54l4.45-1.48 1.48-4.45A.81.81 0 0 1 12 2.5Z" /></SolidGlyph>
);
const Bot = (p) => (
  <SolidGlyph {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25a1 1 0 0 1 1 1v1.5h2.25A3.75 3.75 0 0 1 19 8.5v6.75A3.75 3.75 0 0 1 15.25 19h-6.5A3.75 3.75 0 0 1 5 15.25V8.5a3.75 3.75 0 0 1 3.75-3.75H11v-1.5a1 1 0 0 1 1-1Zm-2.75 7.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm5.5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm-5.25 5.25a.9.9 0 0 0 0 1.8h5a.9.9 0 1 0 0-1.8h-5Z" /></SolidGlyph>
);
const Workflow = (p) => (
  <SolidGlyph {...p}><path d="M5.5 3.25A2.25 2.25 0 0 0 3.25 5.5v3A2.25 2.25 0 0 0 5.5 10.75h3A2.25 2.25 0 0 0 10.75 8.5V7.75h2.5v4.5H10.75V11.5A2.25 2.25 0 0 0 8.5 9.25h-3A2.25 2.25 0 0 0 3.25 11.5v3A2.25 2.25 0 0 0 5.5 16.75h3a2.25 2.25 0 0 0 2.25-2.25v-.75h2.5v1.75A2.25 2.25 0 0 0 15.5 17.75h3a2.25 2.25 0 0 0 2.25-2.25v-3A2.25 2.25 0 0 0 18.5 10.25h-3a2.25 2.25 0 0 0-2.25 2.25v.75h-2.5v-4.5h2.5V9.5A2.25 2.25 0 0 0 15.5 11.75h3A2.25 2.25 0 0 0 20.75 9.5v-3A2.25 2.25 0 0 0 18.5 4.25h-3A2.25 2.25 0 0 0 13.25 6.5v.25h-2.5V5.5A2.25 2.25 0 0 0 8.5 3.25h-3Z" /></SolidGlyph>
);

const FileText = (p) => (
  <SolidGlyph {...p}><path fillRule="evenodd" d="M6 2.5h8.15c.4 0 .78.16 1.06.44l4.35 4.35c.28.28.44.66.44 1.06V19A2.5 2.5 0 0 1 17.5 21.5H6A2.5 2.5 0 0 1 3.5 19V5A2.5 2.5 0 0 1 6 2.5Zm7.5 1.9V8h3.6l-3.6-3.6ZM8 11.5a1 1 0 1 0 0 2h7a1 1 0 1 0 0-2H8Zm0 4a1 1 0 1 0 0 2h5a1 1 0 1 0 0-2H8Z" clipRule="evenodd" /></SolidGlyph>
);
const BookOpen = (p) => (
  <SolidGlyph {...p}><path d="M3.2 4.3c3.5-.6 6.3.2 7.8 1.7v14.1c-2.2-1.6-5-2-8.1-1.4A1.6 1.6 0 0 1 1 17.1V6.7c0-1.2.9-2.2 2.2-2.4ZM20.8 4.3c-3.5-.6-6.3.2-7.8 1.7v14.1c2.2-1.6 5-2 8.1-1.4a1.6 1.6 0 0 0 1.9-1.6V6.7c0-1.2-.9-2.2-2.2-2.4Z" /></SolidGlyph>
);
const ClipboardCheck = (p) => (
  <SolidGlyph {...p}><path fillRule="evenodd" d="M8 3.5A2.5 2.5 0 0 1 10.5 1h3A2.5 2.5 0 0 1 16 3.5h2A2.5 2.5 0 0 1 20.5 6v13A2.5 2.5 0 0 1 18 21.5H6A2.5 2.5 0 0 1 3.5 19V6A2.5 2.5 0 0 1 6 3.5h2Zm2.5-.5a.5.5 0 0 0-.5.5V5h4V3.5a.5.5 0 0 0-.5-.5h-3Zm5.58 7.74a1 1 0 0 0-1.42-1.4l-4 4.03-1.66-1.65a1 1 0 1 0-1.41 1.42l2.37 2.35a1 1 0 0 0 1.41 0l4.71-4.75Z" clipRule="evenodd" /></SolidGlyph>
);
const ListTodo = (p) => (
  <SolidGlyph {...p}><path fillRule="evenodd" d="M4 3a2 2 0 0 0-2 2v3.5a2 2 0 0 0 2 2h3.5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4Zm3.9 2.35a.8.8 0 0 0-1.13 0L5.3 6.8l-.55-.55a.8.8 0 0 0-1.13 1.13l1.12 1.12c.31.31.82.31 1.13 0l2.03-2.02a.8.8 0 0 0 0-1.13ZM4 13.5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h3.5a2 2 0 0 0 2-2v-3.5a2 2 0 0 0-2-2H4Zm.3 2.3v2.9h2.9v-2.9H4.3ZM12 5h8.5a1.25 1.25 0 1 1 0 2.5H12A1.25 1.25 0 1 1 12 5Zm0 10.5h8.5a1.25 1.25 0 1 1 0 2.5H12a1.25 1.25 0 1 1 0-2.5Z" clipRule="evenodd" /></SolidGlyph>
);
const LayoutDashboard = (p) => (
  <SolidGlyph {...p}><rect x="2.5" y="2.5" width="8.5" height="12" rx="2.2" /><rect x="13" y="2.5" width="8.5" height="7.5" rx="2.2" /><rect x="2.5" y="16.5" width="8.5" height="5" rx="2" /><rect x="13" y="12" width="8.5" height="9.5" rx="2.2" /></SolidGlyph>
);
const Mic = (p) => (
  <SolidGlyph {...p}><rect x="8" y="2" width="8" height="13" rx="4" /><path d="M5.5 10a1 1 0 0 1 1 1v.5a5.5 5.5 0 0 0 11 0V11a1 1 0 1 1 2 0v.5a7.5 7.5 0 0 1-6.5 7.43V21h2a1 1 0 1 1 0 2H9a1 1 0 1 1 0-2h2v-2.07a7.5 7.5 0 0 1-6.5-7.43V11a1 1 0 0 1 1-1Z" /></SolidGlyph>
);
const Play = (p) => (
  <SolidGlyph {...p}><path d="M7 3.8a1.6 1.6 0 0 0-2.4 1.38v13.64a1.6 1.6 0 0 0 2.4 1.38l12-6.82a1.6 1.6 0 0 0 0-2.76L7 3.8Z" /></SolidGlyph>
);
const Pause = (p) => (
  <SolidGlyph {...p}><rect x="5" y="3" width="5" height="18" rx="1.6" /><rect x="14" y="3" width="5" height="18" rx="1.6" /></SolidGlyph>
);
const RotateCcw = (p) => (
  <SolidGlyph {...p}><path d="M12 3.5a8.5 8.5 0 1 1-8.3 10.4 1.2 1.2 0 0 0-2.34.53A10.9 10.9 0 1 0 12 1.1c-2.7 0-5.17.98-7.1 2.59V1.8a1.2 1.2 0 1 0-2.4 0V7c0 .66.54 1.2 1.2 1.2h5.2a1.2 1.2 0 1 0 0-2.4H6.55A8.43 8.43 0 0 1 12 3.5Z" /></SolidGlyph>
);
const ArrowUp = (p) => (
  <SolidGlyph {...p}><path d="M11.15 3.7a1.2 1.2 0 0 1 1.7 0l5.75 5.75a1.2 1.2 0 0 1-1.7 1.7L13.2 7.46v12.1a1.2 1.2 0 0 1-2.4 0V7.46l-3.7 3.69a1.2 1.2 0 0 1-1.7-1.7l5.75-5.75Z" /></SolidGlyph>
);
const ChevronDown = (p) => (
  <SolidGlyph {...p}><path d="M5.3 8.2a1.35 1.35 0 0 1 1.9 0l4.8 4.8 4.8-4.8a1.35 1.35 0 0 1 1.9 1.9l-5.75 5.75a1.35 1.35 0 0 1-1.9 0L5.3 10.1a1.35 1.35 0 0 1 0-1.9Z" /></SolidGlyph>
);
const ChevronRight = (p) => (
  <SolidGlyph {...p}><path d="M8.2 5.3a1.35 1.35 0 0 1 1.9 0l5.75 5.75a1.35 1.35 0 0 1 0 1.9L10.1 18.7a1.35 1.35 0 0 1-1.9-1.9L13 12 8.2 7.2a1.35 1.35 0 0 1 0-1.9Z" /></SolidGlyph>
);

/* Research Flow Workspace — public landing page */
const container = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8';
const panel = 'min-w-0 rounded-[20px] border border-zinc-200/90 bg-white shadow-[0_14px_32px_-24px_rgba(24,24,27,0.24)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none';
const muted = 'text-zinc-600 dark:text-zinc-400';
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#3159d4] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2749b9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-500 dark:bg-indigo-500 dark:hover:bg-indigo-400';
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800';
const loginRoute = '/auth?tab=student-login';
const registerRoute = '/auth?tab=student-register';

function ResearchFlowMark({ className }) {
  return (
    <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950', className)} aria-hidden="true">
      <svg className="h-[58%] w-[58%]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="5.5" cy="17.5" r="2.5" />
        <path d="M7.2 16.35H11a2 2 0 0 0 2-2V12.7a4.2 4.2 0 0 1 4.2-4.2h1.2a1.15 1.15 0 1 1 0 2.3h-1.2a1.9 1.9 0 0 0-1.9 1.9v1.65a4.3 4.3 0 0 1-4.3 4.3H7.2Z" />
        <path d="M19 2.5c.34 0 .64.22.74.55l.77 2.3 2.3.77a.78.78 0 0 1 0 1.48l-2.3.77-.77 2.3a.78.78 0 0 1-1.48 0l-.77-2.3-2.3-.77a.78.78 0 0 1 0-1.48l2.3-.77.77-2.3c.1-.33.4-.55.74-.55Z" />
      </svg>
    </span>
  );
}

/* Landing commands are local navigation, not authenticated AI actions. */
const destinations = [
  { label: 'Sign in', icon: ArrowUpRight, type: 'route', target: loginRoute, terms: /\b(login|log\s*in|sign\s*in|signin|auth)\b|लॉगिन|लॉग इन/ },
  { label: 'Create an account', icon: ArrowUpRight, type: 'route', target: registerRoute, terms: /\b(register|registration|sign\s*up|signup|create\s+an?\s+account|create\s+account)\b|रजिस्टर|साइन अप/ },
  { label: 'Workspace', icon: Layers3, type: 'scroll', target: 'roles', terms: /\b(workspace|roles?|students?|faculty|cohorts?|projects?|groups?|kanban|tasks?|meetings?|personal space)\b|वर्कस्पेस|प्रोजेक्ट|छात्र|फैकल्टी/ },
  { label: 'ResearchFlow AI', icon: Sparkles, type: 'scroll', target: 'researchflow-ai', terms: /\b(ai|researchflow|assistant|voice)\b|एआई|असिस्टेंट/ },
  { label: 'Workflow', icon: Workflow, type: 'scroll', target: 'automation', terms: /\b(workflows?|automation|triggers?|reviews?|submissions?)\b|वर्कफ्लो|ऑटोमेशन/ },
  { label: 'Help & FAQ', icon: MessageSquare, type: 'scroll', target: 'faq', terms: /\b(faq|questions?|help)\b|मदद|सवाल/ },
];

function findDestination(value) {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return null;
  // Match specific intents before generic words such as "workspace".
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
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500';
const sectionSpace = 'py-8 sm:py-12 lg:py-16';
const indigo = 'text-indigo-700 dark:text-indigo-300';

function IconTile({ icon: Icon, className, size = 20 }) {
  return (
    <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200', className)}>
      <Icon size={size} aria-hidden="true" />
    </span>
  );
}

/* Shared visual surfaces mirror the approved hero, without repeating its layout. */
const paperSurface = 'relative isolate min-w-0 overflow-hidden rounded-[24px] border border-zinc-200/90 bg-[#f7f8fa] dark:border-zinc-800 dark:bg-[#111216] sm:rounded-[30px]';
const raisedCard = 'min-w-0 rounded-[20px] border border-zinc-200/90 bg-white shadow-[0_18px_40px_-24px_rgba(24,24,27,0.27)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none';
const miniCard = 'min-w-0 rounded-xl border border-zinc-200/90 bg-white shadow-[0_9px_20px_-12px_rgba(24,24,27,0.25)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none';
const accentText = 'text-[#3159d4] dark:text-indigo-300';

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

function SectionHeading({ title, description, children, className, centered = false }) {
  return (
    <div className={cn('flex flex-col gap-4', centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="max-w-2xl">
        <h2 className="text-[27px] font-semibold leading-[1.13] tracking-[-0.045em] sm:text-[38px] lg:text-[43px]">{title}</h2>
        {description && <p className={cn('mt-3 max-w-xl text-sm leading-6 sm:text-base sm:leading-7', centered && 'mx-auto', muted)}>{description}</p>}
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
  };
  return <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium leading-4', tones[tone])}>{children}</span>;
}

/* ---------------------------------------------------------
   Interactive AI navigation preview
   Examples never navigate automatically. Only user commands do.
---------------------------------------------------------- */
const navigatorExamples = [
  { destination: 0, prompt: 'Take me to the login page.', reply: 'You can sign in to your student or faculty workspace.', label: 'Sign in to ResearchFlow', detail: 'Authentication portal' },
  { destination: 2, prompt: 'Show me the academic workspace.', reply: 'Explore the student, faculty and coordinator workspaces.', label: 'Academic workspaces', detail: 'Projects and collaboration' },
  { destination: 3, prompt: 'What can ResearchFlow AI do?', reply: 'Explore how AI can help with tasks, navigation and academic forms.', label: 'ResearchFlow AI', detail: 'Assistant capabilities' },
  { destination: 4, prompt: 'Show the connected workflows.', reply: 'See how academic submissions, reviews and follow-ups connect.', label: 'Connected workflows', detail: 'Submission and review process' },
];

function NavigatorCard() {
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const [exampleIndex, setExampleIndex] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [userTurn, setUserTurn] = useState(null);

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
      setUserTurn({ prompt: prompt || item.label, reply: `Opened ${item.label}.`, label: item.label, detail: 'Landing page section', destination: item });
      setMessage(`Opened ${item.label}.`);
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
      setMessage('Try Login, Workspace, Workflow, ResearchFlow AI or FAQ.');
    }
  }

  function reset() {
    setUserTurn(null);
    setInput('');
    setMessage('');
    setPlaying(false);
    setExampleIndex(1);
  }

  const current = userTurn || { ...example, destination: destinations[example.destination] };

  return (
    <div className="relative min-w-0 rounded-[24px] border border-white/70 bg-white/45 p-2 dark:border-zinc-700 dark:bg-zinc-900/50 sm:rounded-[28px] sm:p-3">
      <div className={cn(raisedCard, "overflow-hidden sm:rounded-[23px]")}>
        <header className={cn('flex items-center gap-3 border-b px-3.5 py-3.5 sm:px-5 sm:py-4', fineBorder)}>
          <ResearchFlowMark />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold tracking-tight sm:text-[15px]">ResearchFlow AI</h3>
            <p className={cn('mt-0.5 text-xs', muted)}>Workspace navigator</p>
          </div>
          <button type="button" onClick={() => { setUserTurn(null); setMessage(''); setPlaying((v) => !v); }} aria-label={playing ? 'Pause preview' : 'Play preview'} title={playing ? 'Pause preview' : 'Play preview'} className={cn('hidden h-9 w-9 shrink-0 place-items-center rounded-full text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 sm:grid', focus)}>
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <button type="button" onClick={reset} aria-label="Reset navigator" title="Reset navigator" className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-full text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800', focus)}>
            <RotateCcw size={16} />
          </button>
        </header>

        <div className="px-3.5 py-4 sm:px-5 sm:py-5">
          <div className="hidden min-h-[190px] flex-col justify-center gap-3 sm:flex">
            <div className="flex items-center justify-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
              <span className="h-px flex-1 bg-zinc-100 dark:bg-zinc-800" />
              {userTurn ? 'Your command' : 'Example conversation'}
              <span className="h-px flex-1 bg-zinc-100 dark:bg-zinc-800" />
            </div>
            <div className="ml-auto max-w-[86%] rounded-2xl rounded-br-sm bg-[#3159d4] px-4 py-2.5 text-sm leading-6 text-white dark:bg-indigo-600">
              {current.prompt}
            </div>
            <div className="flex items-start gap-2">
              <ResearchFlowMark className="mt-0.5 h-7 w-7 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="max-w-md text-sm leading-6 text-zinc-700 dark:text-zinc-300">{current.reply}</p>
                <button type="button" onClick={() => openDestination(current.destination, current.prompt)} className={cn('mt-2.5 flex w-full max-w-md items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 text-left hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600', focus)}>
                  <IconTile icon={current.destination.icon} className="h-9 w-9 bg-white dark:bg-zinc-800" size={17} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold sm:text-sm">{current.label}</p>
                    <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">{current.detail}</p>
                  </div>
                  <ArrowUpRight size={15} className="shrink-0 text-zinc-500" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 sm:mt-4 sm:border-t sm:border-zinc-100 sm:pt-4 sm:dark:border-zinc-800">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Quick navigation</p>
            <div className="hidden gap-1.5 sm:flex" aria-label="Preview examples">
              {navigatorExamples.map((item, index) => (
                <button key={item.label} type="button" onClick={() => { setExampleIndex(index); setPlaying(false); setUserTurn(null); }} aria-label={`Preview: ${item.label}`} aria-pressed={!userTurn && index === exampleIndex} className={cn('grid h-7 w-7 place-items-center rounded-full', focus)}>
                  <span className={cn('h-1.5 rounded-full transition-all', !userTurn && index === exampleIndex ? 'w-4 bg-zinc-800 dark:bg-zinc-200' : 'w-1.5 bg-zinc-300 dark:bg-zinc-700')} />
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {[0, 2, 3, 4].map((index) => {
              const item = destinations[index];
              const Icon = item.icon;
              return (
                <button key={item.label} type="button" onClick={() => openDestination(item)} className={cn('flex min-h-11 min-w-0 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-left text-xs font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 sm:px-3 sm:text-sm', focus)}>
                  <Icon size={15} className="shrink-0 text-zinc-500 dark:text-zinc-400" />
                  <span className="min-w-0 flex-1">{item.label}</span>
                  <ChevronRight size={13} className="hidden shrink-0 text-zinc-400 sm:block" />
                </button>
              );
            })}
          </div>
          {message && <p role="status" className="mt-2 text-xs leading-5 text-zinc-600 dark:text-zinc-400">{message}</p>}
        </div>

        <form onSubmit={submit} className={cn('border-t p-3 dark:bg-zinc-950 sm:p-4', fineBorder)}>
          <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 p-1.5 pl-3.5 focus-within:border-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:focus-within:border-zinc-500">
            <input value={input} onFocus={() => setPlaying(false)} onChange={(event) => { setInput(event.target.value); setMessage(''); }} placeholder="Type a navigation command..." aria-label="Navigate ResearchFlow" className="min-w-0 flex-1 bg-transparent text-base text-zinc-900 outline-none placeholder:text-zinc-500 dark:text-zinc-100 sm:text-sm" />
            <button type="submit" disabled={!input.trim()} aria-label="Run command" className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#3159d4] text-white disabled:opacity-40 dark:bg-indigo-500', focus)}>
              <ArrowUp size={17} />
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-zinc-500 dark:text-zinc-400">Sign in for AI project and task actions.</p>
        </form>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Reference-inspired hero, original ResearchFlow artwork.
   The surrounding UI cards are decorative product examples.
---------------------------------------------------------- */
function HeroProjectCard() {
  return (
    <div className="relative w-full rounded-[20px] border border-zinc-200/90 bg-white p-4 shadow-[0_18px_36px_-18px_rgba(24,24,27,0.26)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
      <div className="flex items-center gap-2.5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"><FolderOpen size={22} /></span>
        <div className="min-w-0">
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Example project</p>
          <p className="truncate text-[13px] font-semibold tracking-tight">Smart Campus</p>
        </div>
      </div>
      <div className="mt-4 space-y-2.5 rounded-xl border border-zinc-100 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
        {[
          ['Research & planning', true],
          ['System design', true],
          ['Implementation', false],
        ].map(([label, done]) => (
          <div key={label} className="flex items-center gap-2 text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
            {done ? <CheckCircle size={15} className="shrink-0 text-emerald-600 dark:text-emerald-400" /> : <Clock size={15} className="shrink-0 text-zinc-400" />}
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-[10px] font-medium text-zinc-500 dark:text-zinc-400"><span>Project progress</span><span className="text-zinc-800 dark:text-zinc-200">68%</span></div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"><div className="h-full w-[68%] rounded-full bg-indigo-500" /></div>
      <div className="absolute -right-4 -top-5 grid h-12 w-12 place-items-center rounded-2xl border border-zinc-200/90 bg-white text-emerald-600 shadow-lg shadow-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-800 dark:text-emerald-400 dark:shadow-none">
        <CheckCircle size={25} />
      </div>
    </div>
  );
}

function HeroNotesCard() {
  return (
    <div className="rounded-[18px] border border-[#eadfc2] bg-[#fcf3d9] p-4 text-[#57492e] shadow-[0_14px_30px_-16px_rgba(66,49,19,0.24)] dark:border-zinc-700 dark:bg-[#302b20] dark:text-amber-100 dark:shadow-none">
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
    <div className="relative rounded-[20px] border border-zinc-200/90 bg-white p-4 shadow-[0_18px_36px_-18px_rgba(24,24,27,0.27)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
      <div className="flex items-center gap-2.5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300"><CalendarDays size={22} /></span>
        <div className="min-w-0"><p className="text-[11px] text-zinc-500 dark:text-zinc-400">Supervision</p><p className="text-[13px] font-semibold">Project review</p></div>
      </div>
      <div className="mt-3 rounded-xl border border-zinc-100 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300">Faculty meeting</p>
        <p className="mt-0.5 text-[10px] text-zinc-500">Review agenda &amp; feedback</p>
        <div className="mt-2.5 flex items-center gap-1.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400"><Clock size={13} className="text-blue-500" />Scheduled session</div>
      </div>
      <span className="absolute -bottom-3 -left-3 grid h-11 w-11 place-items-center rounded-[14px] border border-zinc-200 bg-white text-blue-600 shadow-md dark:border-zinc-700 dark:bg-zinc-800 dark:text-blue-300"><CalendarDays size={23} /></span>
    </div>
  );
}

function HeroWorkflowCard() {
  return (
    <div className="rounded-[20px] border border-zinc-200/90 bg-white p-4 shadow-[0_16px_35px_-18px_rgba(24,24,27,0.24)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
      <div className="flex items-center gap-2 text-[12px] font-semibold"><Workflow size={17} className="text-zinc-500 dark:text-zinc-400" />Connected workflow</div>
      <div className="mt-3 flex items-center justify-between gap-1.5">
        {[
          { icon: FileText, label: 'Submit', tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300' },
          { icon: ClipboardCheck, label: 'Review', tone: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300' },
          { icon: CheckCircle, label: 'Approve', tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' },
        ].map(({ icon: Icon, label, tone }, i) => (
          <div key={label} className="flex min-w-0 flex-1 items-center gap-1">
            {i > 0 && <span className="mb-5 h-px flex-1 bg-zinc-200 dark:bg-zinc-700" />}
            <div className="flex min-w-0 flex-col items-center gap-1.5">
              <span className={cn('grid h-9 w-9 place-items-center rounded-xl', tone)}><Icon size={20} /></span>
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
    <section className="px-3 pt-3 sm:px-5 sm:pt-5 lg:px-6">
      <div className="relative isolate mx-auto flex min-h-[410px] max-w-[1440px] items-center justify-center overflow-hidden rounded-[26px] border border-zinc-200/90 bg-[#f7f8fa] px-5 py-14 dark:border-zinc-800 dark:bg-[#111216] sm:min-h-[500px] sm:rounded-[34px] sm:px-10 sm:py-20 xl:min-h-[610px]">
        {/* Low-contrast paper texture. The text remains the visual focus. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-[0.29] dark:opacity-[0.14]" style={{ backgroundImage: 'radial-gradient(circle, #a1a1aa 0.62px, transparent 0.75px)', backgroundSize: '5px 5px' }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-[5%] -z-10 rounded-full bg-white/55 blur-3xl dark:bg-zinc-800/25" />

        {/* The outer examples are deliberately removed on narrower layouts. */}
        <div aria-hidden="true" className="pointer-events-none absolute left-[2.5%] top-[11%] hidden w-[19%] max-w-[245px] -rotate-[7deg] xl:block">
          <HeroProjectCard />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute bottom-[12%] left-[4.5%] hidden w-[16%] max-w-[205px] rotate-[5deg] xl:block">
          <HeroNotesCard />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute right-[3%] top-[13%] hidden w-[17.5%] max-w-[225px] rotate-[8deg] xl:block">
          <HeroReviewCard />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute bottom-[12%] right-[3.5%] hidden w-[19%] max-w-[245px] -rotate-[5deg] xl:block">
          <HeroWorkflowCard />
        </div>

        <div className="relative z-10 flex w-full max-w-[690px] flex-col items-center text-center xl:w-[58%]">
          <div className="flex flex-col items-center gap-3 sm:gap-4">
            <span className="grid h-[66px] w-[66px] place-items-center rounded-[21px] border border-white/70 bg-white shadow-[0_14px_30px_-10px_rgba(24,24,27,0.24)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none sm:h-[78px] sm:w-[78px] sm:rounded-[24px]">
              <ResearchFlowMark className="h-11 w-11 rounded-[14px] sm:h-[50px] sm:w-[50px]" />
            </span>
            <span className="text-xs font-semibold tracking-[-0.015em] text-zinc-600 dark:text-zinc-400 sm:text-sm">Research Flow Workspace</span>
          </div>
          <h1 className="mt-5 text-[clamp(2.3rem,7.4vw,4.6rem)] font-semibold leading-[1.06] tracking-[-0.055em] text-zinc-950 dark:text-white sm:mt-6 xl:text-[clamp(3.35rem,4.5vw,4.8rem)]">
            Plan your research.<span className="mt-1 block font-medium text-zinc-500 dark:text-zinc-400">Move work forward.</span>
          </h1>
          <p className="mt-4 max-w-[460px] text-sm leading-6 text-zinc-600 dark:text-zinc-300 sm:mt-5 sm:text-base sm:leading-7">
            Manage academic projects, collaborate with faculty, and track every milestone in one connected workspace.
          </p>
          <div className="mt-6 flex w-full max-w-[340px] flex-wrap justify-center gap-2.5 sm:mt-8 sm:w-auto sm:max-w-none">
            <Link to={registerRoute} className={cn('inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#3159d4] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2749b9] dark:bg-indigo-500 dark:hover:bg-indigo-400 sm:flex-none sm:px-6', focus)}>Get started <ArrowRight size={17} /></Link>
            <Link to={loginRoute} className={cn(secondary, 'min-h-12 flex-1 bg-white/90 sm:flex-none sm:px-6')}>Sign in</Link>
          </div>
          <a href="#navigator" className={cn('mt-4 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white sm:mt-5 sm:text-sm', focus)}><Sparkles size={15} className="text-indigo-600 dark:text-indigo-300" /> Try ResearchFlow AI <ChevronRight size={13} /></a>
        </div>
      </div>
    </section>
  );
}

function NavigatorSection() {
  return (
    <section id="navigator" className={cn('scroll-mt-24', sectionSpace)}>
      <div className={container}>
        <PaperSurface className="grid items-center gap-6 p-4 sm:p-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12 lg:p-12">
          <div className="min-w-0 sm:px-2">
            <span className="mb-4 inline-grid h-14 w-14 place-items-center rounded-[18px] border border-white/80 bg-white shadow-[0_10px_25px_-13px_rgba(24,24,27,0.3)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none sm:h-16 sm:w-16"><ResearchFlowMark className="h-10 w-10 rounded-[13px]" /></span>
            <SectionHeading title={<>One command.<span className="block text-zinc-500 dark:text-zinc-400">The right workspace.</span></>} description="Explore ResearchFlow using natural navigation commands, then sign in to use AI project actions." />
            <a href="#researchflow-ai" className={cn(primary, 'mt-5 w-full sm:w-auto')}>Explore AI capabilities <ArrowRight size={16} /></a>
            <div className="mt-6 hidden items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:flex"><Sparkles size={16} className={accentText} /> Hindi &amp; English commands</div>
          </div>
          <NavigatorCard />
        </PaperSurface>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------
   Workspace modules
---------------------------------------------------------- */
const modules = [
  { icon: FolderOpen, title: 'Project management', description: 'Create projects, define milestones and track research progress from start to finish.' },
  { icon: ListTodo, title: 'Tasks & Kanban', description: 'Organize deliverables by priority, update status and assign work to teammates.' },
  { icon: Users, title: 'Groups & cohorts', description: 'Join or manage academic submission groups by semester, branch and session.' },
  { icon: CalendarDays, title: 'Meetings & reviews', description: 'Schedule supervision, review sessions and follow-up discussions.' },
  { icon: MessageSquare, title: 'Personal Space', description: 'Keep notes, checklists and private faculty communication in one place.' },
  { icon: FileText, title: 'Submissions & files', description: 'Manage reports, project links, document versions and faculty feedback.' },
];

/* Product-like miniature illustrations, shown on larger screens only.
   These are static examples, not live project data. */
function FeatureIllustration({ index }) {
  const boardClass = 'relative isolate hidden h-[150px] items-center justify-center overflow-hidden rounded-[15px] border border-zinc-200/70 bg-[#f7f8fa] dark:border-zinc-800 dark:bg-[#131419] sm:flex';
  const labelClass = 'text-[11px] font-semibold text-zinc-800 dark:text-zinc-100';
  const smallClass = 'text-[10px] leading-4 text-zinc-500 dark:text-zinc-400';

  return (
    <div className={boardClass} aria-hidden="true">
      <PaperTexture />
      {index === 0 && (
        <div className="relative w-[82%] max-w-[272px] rotate-[-3deg]">
          <div className="absolute inset-x-3 -top-1.5 h-11 rounded-xl border border-zinc-200 bg-white/75 shadow-sm dark:border-zinc-700 dark:bg-zinc-800" />
          <div className={cn(miniCard, 'relative p-3')}>
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"><FolderOpen size={17} /></span>
              <div><p className={labelClass}>Research project</p><p className={smallClass}>Planning &amp; milestones</p></div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2"><span className={smallClass}>Project progress</span><span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-300">68%</span></div>
            <div className="mt-1.5 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800"><div className="h-full w-[68%] rounded-full bg-indigo-500" /></div>
          </div>
        </div>
      )}
      {index === 1 && (
        <div className="grid w-[88%] max-w-[280px] grid-cols-2 gap-2.5">
          <div className="min-w-0">
            <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-medium text-zinc-500"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />In progress</p>
            <div className={cn(miniCard, 'rotate-[-3deg] p-2.5')}>
              <ListTodo size={16} className="text-amber-600 dark:text-amber-300" />
              <p className={cn(labelClass, 'mt-1.5')}>System design</p>
              <p className={smallClass}>Project task</p>
            </div>
          </div>
          <div className="min-w-0">
            <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-medium text-zinc-500"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Completed</p>
            <div className={cn(miniCard, 'rotate-[3deg] p-2.5')}>
              <CheckCircle size={16} className="text-emerald-600 dark:text-emerald-300" />
              <p className={cn(labelClass, 'mt-1.5')}>Research plan</p>
              <p className={smallClass}>Project task</p>
            </div>
          </div>
        </div>
      )}
      {index === 2 && (
        <div className={cn(miniCard, 'w-[83%] max-w-[270px] rotate-[2deg] p-3')}>
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300"><Users size={19} /></span>
            <div className="min-w-0"><p className={labelClass}>Final year projects</p><p className={smallClass}>CSE · Semester 8</p></div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
            <div className="flex -space-x-2">
              {['A', 'M', 'S'].map((letter, i) => <span key={letter} className={cn('grid h-7 w-7 place-items-center rounded-full border-2 border-white text-[10px] font-semibold dark:border-zinc-900', ['bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200', 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200', 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200'][i])}>{letter}</span>)}
            </div>
            <Status tone="green">Active group</Status>
          </div>
        </div>
      )}
      {index === 3 && (
        <div className={cn(miniCard, 'flex w-[83%] max-w-[270px] rotate-[-3deg] items-center gap-3 p-3')}>
          <div className="grid h-[66px] w-[60px] shrink-0 place-items-center overflow-hidden rounded-xl border border-blue-100 bg-blue-50 dark:border-blue-500/25 dark:bg-blue-500/10">
            <div className="w-full bg-[#3159d4] py-1 text-center text-[9px] font-semibold uppercase text-white">Review</div>
            <CalendarDays size={24} className="text-blue-600 dark:text-blue-300" />
          </div>
          <div className="min-w-0"><p className={labelClass}>Faculty meeting</p><p className={smallClass}>Supervision session</p><p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-blue-600 dark:text-blue-300"><Clock size={12} /> Scheduled</p></div>
        </div>
      )}
      {index === 4 && (
        <div className="relative w-[77%] max-w-[245px]">
          <div className="absolute inset-x-2 -top-2 h-20 -rotate-[6deg] rounded-xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800" />
          <div className="relative rotate-[4deg] rounded-[13px] border border-[#eaddba] bg-[#fcf3d9] p-3 shadow-[0_12px_25px_-17px_rgba(66,49,19,0.28)] dark:border-zinc-700 dark:bg-[#302b20] dark:shadow-none">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#57492e] dark:text-amber-100"><MessageSquare size={17} className="text-amber-700 dark:text-amber-300" />Research notes</div>
            <p className="mt-2 text-[11px] leading-5 text-[#75633f] dark:text-amber-100/75">Prepare the draft and note feedback from the faculty guide.</p>
          </div>
        </div>
      )}
      {index === 5 && (
        <div className={cn(miniCard, 'w-[84%] max-w-[270px] rotate-[2deg] p-2.5')}>
          {[['Project report.pdf', 'Awaiting review', false], ['Proposal.pdf', 'Approved', true]].map(([title, status, done]) => (
            <div key={title} className="flex items-center gap-2 rounded-lg px-1.5 py-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"><FileText size={17} /></span>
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
    <section id="workspace" className={cn('scroll-mt-24', sectionSpace)}>
      <div className={container}>
        <SectionHeading centered title={<>Everything your research <span className="text-zinc-500 dark:text-zinc-400">needs.</span></>} description="One connected workspace, from the first idea to the final academic review." />
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-9 sm:gap-4 lg:grid-cols-3 lg:gap-5">
          {modules.map(({ icon: Icon, title, description }, index) => (
            <article key={title} className={cn(panel, 'p-3 sm:p-3.5')}>
              <FeatureIllustration index={index} />
              <div className="sm:px-2 sm:pb-2 sm:pt-4">
                <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-2.5">
                  <IconTile icon={Icon} className="h-9 w-9 rounded-xl bg-zinc-50 sm:h-9 sm:w-9" size={19} />
                  <h3 className="text-sm font-semibold leading-5 tracking-tight sm:text-[16px]">{title}</h3>
                </div>
                <p className={cn('mt-2 hidden text-sm leading-6 sm:block', muted)}>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------
   Role-specific preview: examples are illustrative, not user data
---------------------------------------------------------- */
const roles = [
  {
    id: 'students', label: 'Student', title: 'Own your academic progress.',
    icon: GraduationCap,
    description: 'A dedicated workspace for students and project teams to organize work, monitor deadlines and connect with their faculty guide.',
    features: [
      ['Project workspace', 'Manage projects, members, technologies and links.'],
      ['Tasks & milestones', 'Track work using status, priority and deadlines.'],
      ['Student Personal Space', 'Keep research notes and communicate privately with faculty.'],
      ['Academic submissions', 'Prepare and submit project work for feedback.'],
    ],
    nav: ['Dashboard', 'Projects', 'Tasks', 'Groups', 'Personal Space'],
    stats: [['3', 'Projects'], ['5', 'Open tasks'], ['1', 'Review due']],
    previewTitle: 'My projects',
    previewSubtitle: 'Track your active research work',
    rows: [
      { title: 'Smart Campus Platform', sub: 'Web application · Team project', label: 'In progress', tone: 'blue', progress: 68, icon: FolderOpen },
      { title: 'Literature Review', sub: 'Research · Documentation', label: 'Review', tone: 'amber', progress: 85, icon: FileText },
      { title: 'System Design Report', sub: 'Semester project', label: 'Complete', tone: 'green', progress: 100, icon: ClipboardCheck },
    ],
  },
  {
    id: 'faculty', label: 'Faculty', title: 'Supervise with clarity.',
    icon: BookOpen,
    description: 'Manage submission groups, communicate with students and make academic reviews easier to organize and track.',
    features: [
      ['Semester groups', 'Create submission groups by branch, year and session.'],
      ['Review queue', 'Review submissions and request revisions.'],
      ['Supervision meetings', 'Schedule review meetings and guide project teams.'],
      ['Student communication', 'Share private feedback and follow-up notes.'],
    ],
    nav: ['Overview', 'Groups', 'Reviews', 'Meetings', 'Personal Space'],
    stats: [['4', 'Groups'], ['6', 'Pending reviews'], ['2', 'Meetings']],
    previewTitle: 'Submission review',
    previewSubtitle: 'Project work awaiting faculty decisions',
    rows: [
      { title: 'Team Innovators', sub: 'CSE · Semester 8', label: 'Awaiting', tone: 'amber', icon: Users },
      { title: 'Research Dashboard', sub: 'CSE · Semester 8', label: 'Changes asked', tone: 'blue', icon: FolderOpen },
      { title: 'Campus Connect', sub: 'CSE · Semester 8', label: 'Approved', tone: 'green', icon: ClipboardCheck },
    ],
  },
  {
    id: 'cohorts', label: 'Coordinator', title: 'Keep every cohort organized.',
    icon: Layers3,
    description: 'Organize academic groups and see the status of projects, submissions and meetings within the appropriate workspace.',
    features: [
      ['Cohort organization', 'Manage groups by branch, session and semester.'],
      ['Team overview', 'View student teams and project submissions.'],
      ['Submission visibility', 'Monitor academic review progress.'],
      ['Access boundaries', 'Keep role and group permissions separated.'],
    ],
    nav: ['Overview', 'Cohorts', 'Projects', 'Submissions', 'Meetings'],
    stats: [['4', 'Cohorts'], ['12', 'Teams'], ['8', 'Reviewed']],
    previewTitle: 'Academic groups',
    previewSubtitle: 'Overview of academic progress',
    rows: [
      { title: 'Final Year Projects', sub: 'CSE · Semester 8', label: 'Active', tone: 'blue', icon: Users },
      { title: 'Research Seminar', sub: 'CSE · Semester 6', label: 'Review', tone: 'amber', icon: BookOpen },
      { title: 'Minor Projects', sub: 'CSE · Semester 5', label: 'Complete', tone: 'green', icon: ClipboardCheck },
    ],
  },
];

function RolePreview({ role }) {
  return (
    <div className={cn(raisedCard, "overflow-hidden sm:rounded-[22px]")}>
      <div className={cn('flex items-center justify-between gap-2 border-b px-3 py-3 sm:px-4', fineBorder)}>
        <div className="flex min-w-0 items-center gap-2.5">
          <ResearchFlowMark className="h-8 w-8 rounded-lg" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold sm:text-sm">{role.label} workspace</p>
            <p className="text-[10px] text-zinc-500 sm:text-xs">Research Flow</p>
          </div>
        </div>
        <Status>Preview</Status>
      </div>
      <div className="grid min-h-0 md:grid-cols-[120px_1fr] xl:grid-cols-[132px_1fr]">
        <aside className={cn('hidden border-r bg-zinc-50/80 p-2.5 dark:bg-zinc-950/50 md:block', fineBorder)} aria-label="Illustrative workspace navigation">
          {role.nav.map((name, index) => {
            const Icon = [LayoutDashboard, FolderOpen, ListTodo, Users, MessageSquare][index];
            return <div key={name} className={cn('mb-1 flex items-center gap-2 rounded-lg px-2 py-2.5 text-[11px] font-medium', index === 0 ? 'bg-zinc-200/70 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100' : 'text-zinc-500 dark:text-zinc-400')}><Icon size={13} className="shrink-0" /><span>{name}</span></div>;
          })}
        </aside>
        <div className="min-w-0 p-3 sm:p-4">
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
            {role.stats.map(([value, label]) => (
              <div key={label} className="min-w-0 rounded-xl border border-zinc-200 bg-zinc-50/80 p-2 dark:border-zinc-800 dark:bg-zinc-900 sm:p-3">
                <p className="text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">{value}</p>
                <p className="mt-1 text-[10px] leading-4 text-zinc-500 dark:text-zinc-400 sm:text-[11px]">{label}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between gap-2 sm:mt-5">
            <div className="min-w-0">
              <h4 className="text-sm font-semibold">{role.previewTitle}</h4>
              <p className="mt-0.5 hidden text-[11px] text-zinc-500 sm:block">{role.previewSubtitle}</p>
            </div>
            <span aria-hidden="true" className="hidden h-7 w-7 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 sm:grid"><Search size={13} /></span>
          </div>
          <div className="mt-3 divide-y divide-zinc-100 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {role.rows.map(({ title, sub, label, tone, progress, icon: Icon }, index) => (
              <div key={title} className={cn('p-2.5 sm:p-3', index === 2 && 'hidden sm:block')}>
                <div className="flex items-center gap-2">
                  <IconTile icon={Icon} size={15} className="h-8 w-8 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold sm:text-xs">{title}</p>
                    <p className="mt-0.5 truncate text-[10px] text-zinc-500 dark:text-zinc-400">{sub}</p>
                  </div>
                  <Status tone={tone}>{label}</Status>
                </div>
                {typeof progress === 'number' && <div className="ml-10 mt-2 hidden items-center gap-2 sm:flex"><div className="h-1.5 min-w-0 flex-1 rounded-full bg-zinc-100 dark:bg-zinc-800"><div className={cn('h-full rounded-full', progress === 100 ? 'bg-emerald-500' : 'bg-indigo-400')} style={{ width: `${progress}%` }} /></div><span className="w-8 text-right text-[10px] tabular-nums text-zinc-500">{progress}%</span></div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Selector({ items, active, onSelect, label, className }) {
  return (
    <div role="group" aria-label={label} className={cn('grid gap-1 rounded-[18px] border border-zinc-200/90 bg-zinc-100/75 p-1 dark:border-zinc-800 dark:bg-zinc-950', className)}>
      {items.map((item, index) => {
        const Icon = item.icon;
        const selected = active === index;
        return (
          <button key={item.id} type="button" aria-pressed={selected} onClick={() => onSelect(index)} className={cn('flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl px-1.5 text-center text-xs font-medium transition-colors sm:gap-2 sm:px-3 sm:text-sm', focus, selected ? 'bg-white text-[#3159d4] shadow-sm ring-1 ring-zinc-200/75 dark:bg-zinc-800 dark:text-indigo-300 dark:ring-zinc-700' : 'text-zinc-600 hover:bg-white/70 dark:text-zinc-400 dark:hover:bg-zinc-900')}>
            {Icon && <Icon size={16} className="hidden shrink-0 min-[390px]:block" />}
            <span className="min-w-0">{item.label}</span>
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
        <SectionHeading centered title={<>Built around <span className="text-zinc-500 dark:text-zinc-400">every role.</span></>} description="Focused workspaces for students, faculty and academic coordinators." />
        <Selector items={roles} active={active} onSelect={setActive} label="Choose workspace role" className="mx-auto mt-5 grid-cols-3 sm:mt-7 sm:max-w-xl" />
        <PaperSurface className="mt-3 grid gap-5 p-4 sm:mt-5 sm:p-7 lg:grid-cols-[0.84fr_1.16fr] lg:items-center lg:gap-12 lg:p-10">
          <div className="min-w-0 sm:px-1">
            <IconTile icon={role.icon} className="mb-4 hidden h-12 w-12 rounded-[15px] bg-white text-indigo-600 shadow-sm dark:bg-zinc-800 dark:text-indigo-300 sm:grid" size={24} />
            <h3 className="text-[23px] font-semibold leading-tight tracking-[-0.035em] sm:text-[32px]">{role.title}</h3>
            <p className={cn('mt-2 text-sm leading-6 sm:mt-3 sm:text-base sm:leading-7', muted)}>{role.description}</p>
            <div className="mt-4 space-y-3 sm:mt-6 sm:space-y-4">
              {role.features.map(([title, detail], index) => (
                <div key={title} className={cn('items-start gap-2.5', index > 1 ? 'hidden sm:flex' : 'flex')}>
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-indigo-600 shadow-sm dark:bg-zinc-800 dark:text-indigo-300"><CheckCircle size={17} /></span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{title}</p>
                    <p className={cn('mt-0.5 hidden text-xs leading-5 sm:block sm:text-sm', muted)}>{detail}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link to={loginRoute} className={cn(primary, 'mt-5 w-full sm:mt-6 sm:w-auto')}>Open workspace <ArrowRight size={16} /></Link>
          </div>
          <div className="relative isolate min-w-0 py-1 sm:px-2 sm:py-5">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 inset-y-0 -z-10 hidden rotate-[3deg] rounded-[24px] border border-zinc-200/90 bg-white/70 shadow-[0_18px_40px_-25px_rgba(24,24,27,0.2)] dark:border-zinc-700 dark:bg-zinc-800 dark:shadow-none sm:block" />
            <div className="relative overflow-hidden rounded-[20px] border border-white/80 bg-white/50 p-1.5 dark:border-zinc-700 dark:bg-zinc-900/50 sm:rounded-[25px] sm:p-2.5">
              <RolePreview role={role} />
            </div>
          </div>
          <details className="rounded-xl border border-zinc-200 bg-white/90 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900 sm:hidden">
            <summary className="cursor-pointer py-1 text-xs font-medium">More {role.label.toLowerCase()} features</summary>
            <ul className="mt-2 space-y-2 pb-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
              {role.features.map(([title, detail]) => <li key={title}><strong className="text-zinc-900 dark:text-zinc-200">{title}:</strong> {detail}</li>)}
            </ul>
          </details>
        </PaperSurface>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------
   ResearchFlow AI: feature explorer + illustrative conversation
---------------------------------------------------------- */
const aiFeatures = [
  {
    id: 'projects', label: 'Projects', icon: FolderOpen,
    title: 'Move projects forward with a command.',
    description: 'Turn a project idea into structured work, with a clear plan, milestones and assigned tasks.',
    points: ['Create project workspaces and starter tasks.', 'Inspect task status, owners and deadlines.', 'Navigate project details, files and activity.'],
    prompt: 'Create a project for Smart Campus and prepare the initial tasks.',
    reply: 'I can prepare the project details and a starter task list for you to review.',
    actions: [['Project details', 'Name, description and scope'], ['Milestone plan', 'Planning, development and review'], ['Initial tasks', 'Requirements and implementation']],
  },
  {
    id: 'groups', label: 'Groups', icon: Users,
    title: 'Prepare academic groups faster.',
    description: 'Help faculty set up semester groups, find relevant academic records and prepare forms with the required information.',
    points: ['Autofill academic year, semester and branch.', 'Search available groups and faculty guides.', 'Review the form before publishing.'],
    prompt: 'Prepare a submission group for CSE, semester 8, session 2026–27.',
    reply: 'I can prepare the group form using the specified branch, semester and session.',
    actions: [['Academic fields', 'CSE · Semester 8'], ['Session', '2026–27'], ['Group form', 'Ready to review']],
  },
  {
    id: 'navigation', label: 'Navigation', icon: Mic,
    title: 'Find your way with natural language.',
    description: 'Use conversational commands to navigate the workspace instead of searching through menus.',
    points: ['Open projects, groups, meetings and tasks.', 'Use Hindi or English prompts.', 'Switch between supported pages and project tabs.'],
    prompt: 'मेरे पेंडिंग टास्क दिखाओ और मीटिंग रूम खोलो।',
    reply: 'I can help you find your pending tasks and navigate to the meeting room.',
    actions: [['Understand command', 'Hindi / English'], ['Locate tasks', 'Pending tasks'], ['Navigate', 'Meeting room']],
  },
  {
    id: 'review', label: 'Reviews', icon: ShieldCheck,
    title: 'Prepare submissions with confidence.',
    description: 'Organize project submission details and turn academic feedback into clearly defined next steps.',
    points: ['Prepare supported submission forms.', 'Organize feedback into revision tasks.', 'Review sensitive actions before confirmation.'],
    prompt: 'Prepare my project submission for the faculty group.',
    reply: 'I can help prepare your draft details so you can review them before submission.',
    actions: [['Draft details', 'Project and team'], ['Review checklist', 'Required fields'], ['Confirmation', 'Review before submitting']],
  },
];

function AIResponsePreview({ data }) {
  return (
    <div className={cn(raisedCard, 'overflow-hidden')}>
      <header className={cn('flex items-center justify-between gap-3 border-b px-3.5 py-3 sm:px-5 sm:py-4', fineBorder)}>
        <div className="flex min-w-0 items-center gap-2.5">
          <ResearchFlowMark className="h-9 w-9" />
          <div className="min-w-0">
            <h4 className="truncate text-sm font-semibold">ResearchFlow AI</h4>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Illustrative conversation</p>
          </div>
        </div>
        <Status>Preview</Status>
      </header>
      <div className="space-y-3 p-3.5 sm:space-y-4 sm:p-5">
        <div className="ml-auto max-w-[92%] rounded-2xl rounded-br-sm bg-[#3159d4] px-3.5 py-2.5 text-sm leading-6 text-white dark:bg-indigo-600">{data.prompt}</div>
        <div className="flex items-start gap-2">
          <ResearchFlowMark className="mt-0.5 h-7 w-7 rounded-lg" />
          <p className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-zinc-50 px-3.5 py-2.5 text-sm leading-6 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">{data.reply}</p>
        </div>
        <div className="hidden divide-y divide-zinc-100 overflow-hidden rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800 sm:block">
          {data.actions.map(([title, detail]) => (
            <div key={title} className="flex items-center gap-3 px-3.5 py-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"><Sparkles size={14} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold">{title}</p>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">{detail}</p>
              </div>
              <Status>Example</Status>
            </div>
          ))}
        </div>
      </div>
      <div className={cn('flex items-center justify-between gap-2 border-t bg-zinc-50/70 px-3.5 py-3 dark:bg-zinc-900/60 sm:px-5', fineBorder)}>
        <p className="min-w-0 text-xs text-zinc-500 dark:text-zinc-400">Live actions are available after sign-in.</p>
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
        <SectionHeading centered title={<>An intelligent <span className="text-zinc-500 dark:text-zinc-400">academic assistant.</span></>} description="ResearchFlow AI helps you organize projects, prepare academic forms and navigate your workspace." />
        <Selector items={aiFeatures} active={active} onSelect={setActive} label="ResearchFlow AI capabilities" className="mx-auto mt-5 grid-cols-2 sm:mt-7 sm:max-w-3xl sm:grid-cols-4" />
        <PaperSurface className="mt-3 grid gap-6 p-4 sm:mt-5 sm:p-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-12 lg:p-10">
          <div className="min-w-0">
            <IconTile icon={data.icon} className="mb-4 hidden h-12 w-12 rounded-[15px] bg-white text-indigo-600 shadow-sm dark:bg-zinc-800 dark:text-indigo-300 sm:grid" size={24} />
            <h3 className="text-[23px] font-semibold leading-tight tracking-[-0.035em] sm:text-[32px]">{data.title}</h3>
            <p className={cn('mt-2 text-sm leading-6 sm:mt-3 sm:text-base sm:leading-7', muted)}>{data.description}</p>
            <ul className="mt-4 space-y-3 sm:mt-6">
              {data.points.map((point, index) => (
                <li key={point} className={cn('items-start gap-2.5 text-sm leading-5 text-zinc-700 dark:text-zinc-300 sm:leading-6', index > 1 ? 'hidden sm:flex' : 'flex')}>
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-indigo-600 shadow-sm dark:bg-zinc-800 dark:text-indigo-300"><CheckCircle size={17} /></span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <Link to={loginRoute} className={cn(primary, 'mt-5 w-full sm:mt-6 sm:w-auto')}>Open ResearchFlow AI <ArrowRight size={16} /></Link>
          </div>
          <div className="relative isolate min-w-0 sm:px-2 sm:py-4">
            <div aria-hidden="true" className="absolute inset-x-4 inset-y-0 -z-10 hidden -rotate-[3deg] rounded-[24px] border border-zinc-200 bg-white/75 dark:border-zinc-700 dark:bg-zinc-800 sm:block" />
            <AIResponsePreview data={data} />
          </div>
        </PaperSurface>
        <div className="mt-3 hidden grid-cols-2 gap-3 sm:mt-4 sm:grid">
          <div className={cn(panel, 'flex items-center gap-3.5 p-4 sm:p-5')}>
            <IconTile icon={MessageSquare} className="h-11 w-11 bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300" />
            <div><h3 className="text-sm font-semibold">Hindi &amp; English commands</h3><p className={cn('mt-1 text-sm leading-5', muted)}>Work with natural conversational prompts.</p></div>
          </div>
          <div className={cn(panel, 'flex items-center gap-3.5 p-4 sm:p-5')}>
            <IconTile icon={ShieldCheck} className="h-11 w-11 bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300" />
            <div><h3 className="text-sm font-semibold">Role-aware actions</h3><p className={cn('mt-1 text-sm leading-5', muted)}>Use supported actions within your workspace permissions.</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------
   Workflows: three connected, illustrative academic processes
---------------------------------------------------------- */
const workflows = [
  {
    id: 'submission', label: 'Submissions', icon: FileText,
    title: 'Project submission & review',
    description: 'Follow a project from its submitted draft through faculty review and the final decision.',
    nodes: [
      { icon: FolderOpen, title: 'Submit project', detail: 'Student sends the project draft to the academic group.', type: 'Trigger', tone: 'indigo' },
      { icon: ClipboardCheck, title: 'Faculty review', detail: 'Faculty evaluates the project and records feedback.', type: 'Review', tone: 'blue' },
      { icon: Check, title: 'Review decision', detail: 'Approve work or request further changes.', type: 'Outcome', tone: 'green' },
    ],
  },
  {
    id: 'meetings', label: 'Meetings', icon: CalendarDays,
    title: 'Supervision & follow-up',
    description: 'Keep meetings connected to the student project and the next steps discussed with the faculty guide.',
    nodes: [
      { icon: CalendarDays, title: 'Schedule meeting', detail: 'Faculty sets a supervision or project review session.', type: 'Trigger', tone: 'indigo' },
      { icon: MessageSquare, title: 'Discuss progress', detail: 'Review the current work and record feedback.', type: 'Review', tone: 'blue' },
      { icon: ListTodo, title: 'Follow-up tasks', detail: 'Students organize the next set of deliverables.', type: 'Outcome', tone: 'green' },
    ],
  },
  {
    id: 'revisions', label: 'Revisions', icon: Workflow,
    title: 'Feedback & revision cycle',
    description: 'Turn revision requests into clear next steps and keep project teams aligned during review rounds.',
    nodes: [
      { icon: MessageSquare, title: 'Request changes', detail: 'Faculty identifies changes needed in submitted work.', type: 'Trigger', tone: 'indigo' },
      { icon: Sparkles, title: 'Plan revisions', detail: 'AI assistance can help structure revision tasks.', type: 'Review', tone: 'blue' },
      { icon: FileText, title: 'Resubmit work', detail: 'Student updates and submits the revised project.', type: 'Outcome', tone: 'green' },
    ],
  },
];

const nodeTone = {
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:border-indigo-500/25 dark:bg-indigo-500/10 dark:text-indigo-300',
  blue: 'bg-blue-50 text-blue-700 border-blue-200 dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-blue-300',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300',
};

function WorkflowSection() {
  const [active, setActive] = useState(0);
  const data = workflows[active];

  return (
    <section id="automation" className={cn('scroll-mt-24', sectionSpace)}>
      <div className={container}>
        <SectionHeading centered title={<>Connected by a <span className="text-zinc-500 dark:text-zinc-400">clear workflow.</span></>} description="Link the important stages of academic work, from the project submission to the next review." />
        <Selector items={workflows} active={active} onSelect={setActive} label="Choose an academic workflow" className="mx-auto mt-5 grid-cols-3 sm:mt-7 sm:max-w-xl" />
        <PaperSurface className="mt-3 p-3 sm:mt-5 sm:p-6 lg:p-8">
          <div className={cn(miniCard, 'flex items-start justify-between gap-3 px-4 py-4 sm:px-5 sm:py-5')}>
            <div className="min-w-0">
              <h3 className="text-base font-semibold tracking-tight sm:text-xl">{data.title}</h3>
              <p className={cn('mt-1.5 text-sm leading-6', muted)}>{data.description}</p>
            </div>
            <IconTile icon={data.icon} className="hidden h-11 w-11 bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300 sm:grid" />
          </div>
          <div className="relative grid grid-cols-1 gap-5 px-1 py-6 sm:grid-cols-3 sm:gap-8 sm:px-1 sm:py-10 lg:gap-12">
            {data.nodes.map((node, index) => {
              const Icon = node.icon;
              return (
                <div key={node.title} className="relative min-w-0">
                  {index < data.nodes.length - 1 && (
                    <div aria-hidden="true" className="pointer-events-none absolute left-[27px] top-full z-0 h-5 w-px bg-zinc-300 dark:bg-zinc-700 sm:left-full sm:top-1/2 sm:h-px sm:w-8 lg:w-12">
                      <span className="absolute -bottom-1 -left-1 grid h-2 w-2 rotate-45 border-b-2 border-r-2 border-zinc-400 dark:border-zinc-500 sm:bottom-auto sm:left-auto sm:right-1 sm:top-[-3px] sm:rotate-[-45deg]" />
                    </div>
                  )}
                  <div className={cn(raisedCard, 'relative z-10 flex min-h-full items-center gap-3 p-3 sm:block sm:p-5 lg:p-6')}>
                    <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl border sm:h-12 sm:w-12', nodeTone[node.tone])}><Icon size={22} /></span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 sm:mt-4">{node.type}</p>
                      <h4 className="mt-0.5 text-sm font-semibold tracking-tight sm:mt-1 sm:text-[17px]">{node.title}</h4>
                      <p className={cn('mt-2 hidden text-sm leading-6 sm:block', muted)}>{node.detail}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className={cn(miniCard, 'flex items-center justify-between gap-3 px-3.5 py-3 sm:px-5 sm:py-4')}>
            <span className="flex min-w-0 items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"><Workflow size={16} className="shrink-0 text-indigo-600 dark:text-indigo-300" /> Academic workflow example</span>
            <Link to={loginRoute} className={cn('inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold sm:text-sm', accentText, focus)}>Open workspace <ArrowRight size={14} /></Link>
          </div>
        </PaperSurface>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------
   Access and collaboration
---------------------------------------------------------- */
const permissions = [
  { title: 'Projects & tasks', values: ['Manage own', 'Review', 'Overview'] },
  { title: 'Group submissions', values: ['Submit', 'Review', 'Organize'] },
  { title: 'Supervision meetings', values: ['Participate', 'Schedule', 'Overview'] },
  { title: 'ResearchFlow AI', values: ['Student actions', 'Faculty actions', 'Role-specific'] },
];

function AccessSection() {
  return (
    <section className={sectionSpace}>
      <div className={container}>
        <PaperSurface className="grid items-center gap-6 p-4 sm:p-8 lg:grid-cols-[0.76fr_1.24fr] lg:gap-10 lg:p-10">
          <div className="min-w-0">
            <IconTile icon={ShieldCheck} className="mb-4 hidden h-12 w-12 rounded-[15px] bg-white text-emerald-600 shadow-sm dark:bg-zinc-800 dark:text-emerald-300 sm:grid" size={24} />
            <SectionHeading title={<>Collaborate with <span className="text-zinc-500 dark:text-zinc-400">clear access.</span></>} description="Keep student work, faculty reviews and coordinator responsibilities organized with role-based access." />
            <ul className="mt-5 hidden space-y-3 sm:block">
              {['Separate role-based workspaces', 'Branch and cohort organization', 'Confirmation for supported sensitive actions'].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-emerald-600 shadow-sm dark:bg-zinc-800 dark:text-emerald-300"><CheckCircle size={17} /></span>{item}
                </li>
              ))}
            </ul>
          </div>
          <div className={cn(raisedCard, 'overflow-hidden')}>
            <div className={cn('flex items-center gap-3 border-b px-3.5 py-3.5 sm:px-5 sm:py-4', fineBorder)}>
              <IconTile icon={Users} className="h-9 w-9 bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300" size={19} />
              <h3 className="text-sm font-semibold">Workspace responsibilities</h3>
            </div>
            <div className="hidden sm:block">
              <table className="w-full table-fixed text-left text-xs">
                <thead className="bg-zinc-50/80 dark:bg-zinc-950/50">
                  <tr className={cn('border-b text-zinc-500 dark:text-zinc-400', fineBorder)}>
                    <th scope="col" className="w-[31%] px-3 py-3 font-medium sm:px-4">Capability</th>
                    {roles.map(({ label, icon: Icon }) => <th key={label} scope="col" className="px-2 py-3 font-medium"><span className="flex flex-col gap-1.5"><Icon size={17} className="text-indigo-600 dark:text-indigo-300" /><span className="break-words">{label}</span></span></th>)}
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
            </div>
            <div className="divide-y divide-zinc-100 px-3.5 dark:divide-zinc-800 sm:hidden">
              {roles.map(({ label, icon: Icon }, index) => (
                <div key={label} className="flex items-center gap-3 py-3">
                  <IconTile icon={Icon} className="h-9 w-9 bg-zinc-50" size={17} />
                  <div className="min-w-0"><p className="text-sm font-medium">{label}</p><p className={cn('mt-0.5 text-xs leading-5', muted)}>{['Projects, tasks and submissions', 'Groups, supervision and reviews', 'Academic cohorts and overview'][index]}</p></div>
                </div>
              ))}
            </div>
            <p className="border-t border-zinc-100 bg-zinc-50/60 px-3.5 py-3 text-xs leading-5 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-400 sm:px-5">Actual permissions depend on your account and assigned workspace.</p>
          </div>
        </PaperSurface>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------
   Frequently asked questions
---------------------------------------------------------- */
const faqs = [
  { q: 'What is Research Flow Workspace?', a: 'It is an academic project and research management workspace for students, faculty and coordinators. It brings projects, tasks, academic groups, supervision and submissions together.' },
  { q: 'What can ResearchFlow AI do?', a: 'ResearchFlow AI helps you navigate supported pages, work with projects and tasks, search groups and faculty, and prepare supported forms using conversational commands. Your available actions depend on your account permissions.' },
  { q: 'Can students and faculty work together?', a: 'Yes. Students can work on projects, submit work to faculty groups and communicate with faculty. Faculty can organize groups, review submissions, schedule meetings and share supervision feedback.' },
  { q: 'How do semester submission groups work?', a: 'Faculty and academic coordinators can organize submission groups by academic year, session, semester and branch. Students can prepare and submit project work to the relevant group for review.' },
  { q: 'Does ResearchFlow AI support Hindi and English?', a: 'The assistant supports natural Hindi and English prompts. The public page provides basic navigation commands; sign in to use workspace actions.' },
  { q: 'Can I access Research Flow on mobile?', a: 'The landing page and supported workspace screens are responsive, so you can access essential academic features on a mobile device, tablet or desktop.' },
];

function FAQSection() {
  const [active, setActive] = useState(null);

  return (
    <section id="faq" className={cn('scroll-mt-24', sectionSpace)}>
      <div className={container}>
        <SectionHeading centered title={<>Frequently asked <span className="text-zinc-500 dark:text-zinc-400">questions.</span></>} description="Find answers about Research Flow Workspace, AI and collaboration." />
        <PaperSurface className="mx-auto mt-6 max-w-4xl p-3 sm:mt-8 sm:p-5 lg:p-6">
          <div className="grid gap-2.5">
            {faqs.map(({ q, a }, index) => {
              const open = active === index;
              return (
                <div key={q} className={cn(miniCard, 'overflow-hidden', open && 'border-indigo-200 dark:border-indigo-500/45')}>
                  <button type="button" id={`landing-faq-button-${index}`} aria-expanded={open} aria-controls={`landing-faq-answer-${index}`} onClick={() => setActive(open ? null : index)} className={cn('flex min-h-14 w-full items-center justify-between gap-3 px-3.5 py-3.5 text-left text-sm font-medium sm:px-5 sm:py-4 sm:text-base', focus)}>
                    <span>{q}</span>
                    <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors', open ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300' : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300')}>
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
        </PaperSurface>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="px-3 pb-5 pt-3 sm:px-5 sm:pb-10 sm:pt-5 lg:px-6">
      <div className="relative isolate mx-auto max-w-[1440px] overflow-hidden rounded-[26px] border border-zinc-200/90 bg-[#f7f8fa] px-5 py-10 dark:border-zinc-800 dark:bg-[#111216] sm:rounded-[34px] sm:px-10 sm:py-16">
        <PaperTexture />
        <div aria-hidden="true" className="pointer-events-none absolute left-[6%] top-[24%] hidden rotate-[-10deg] lg:block">
          <div className="relative rounded-[22px] border border-zinc-200 bg-white p-4 shadow-[0_16px_36px_-20px_rgba(24,24,27,0.25)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
            <span className="grid h-12 w-12 place-items-center rounded-[14px] bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"><GraduationCap size={28} /></span>
            <span className="absolute -bottom-5 -right-5 grid h-11 w-11 rotate-[12deg] place-items-center rounded-[14px] border border-zinc-200 bg-white text-emerald-600 shadow-md dark:border-zinc-700 dark:bg-zinc-800 dark:text-emerald-300"><CheckCircle size={23} /></span>
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute bottom-[18%] right-[7%] hidden rotate-[9deg] lg:block">
          <div className="rounded-[21px] border border-zinc-200 bg-white p-4 shadow-[0_16px_36px_-20px_rgba(24,24,27,0.25)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
            <span className="grid h-12 w-12 place-items-center rounded-[14px] bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300"><Workflow size={27} /></span>
          </div>
        </div>
        <div className="relative z-10 mx-auto flex max-w-[650px] flex-col items-center text-center">
          <span className="grid h-16 w-16 place-items-center rounded-[21px] border border-white/80 bg-white shadow-[0_14px_30px_-12px_rgba(24,24,27,0.24)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none"><ResearchFlowMark className="h-11 w-11 rounded-[14px]" /></span>
          <h2 className="mt-5 text-[28px] font-semibold leading-[1.15] tracking-[-0.045em] sm:mt-6 sm:text-[42px] lg:text-[48px]">Bring your academic work <span className="block text-zinc-500 dark:text-zinc-400">together.</span></h2>
          <p className={cn('mt-3 max-w-md text-sm leading-6 sm:mt-4 sm:text-base sm:leading-7', muted)}>Start with Research Flow Workspace and manage your projects from one place.</p>
          <div className="mt-6 flex w-full max-w-[340px] flex-wrap justify-center gap-2.5 sm:mt-7 sm:w-auto sm:max-w-none">
            <Link to={registerRoute} className={cn(primary, 'min-h-12 flex-1 sm:flex-none sm:px-6')}>Get started <ArrowRight size={16} /></Link>
            <Link to={loginRoute} className={cn(secondary, 'min-h-12 flex-1 bg-white/90 sm:flex-none sm:px-6')}>Sign in</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------
   Landing page entry
---------------------------------------------------------- */
export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-100">
      <PublicHeader />
      <main>
        <Hero />
        <FeatureOverview />
        <RolesSection />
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
