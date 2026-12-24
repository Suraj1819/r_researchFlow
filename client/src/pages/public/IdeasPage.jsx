import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';
import { cn } from '../../lib/utils';
import StudentGroupBreadcrumb from '../student/StudentGroupBreadcrumb';

function Icon({ children, size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const AlertCircle = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" /></Icon>
);
const ArrowRight = (p) => (
  <Icon {...p}><path fillRule="evenodd" d="M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z" /></Icon>
);
const ArrowLeft = (p) => (
  <Icon {...p}><path fillRule="evenodd" d="M21 10.5H9l5-5-2-2L3 12l9 8.5 2-2-5-5h12Z" /></Icon>
);
const BookOpen = (p) => (
  <Icon {...p}><path d="M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z" /></Icon>
);
const Check = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M19.7 6.3a1 1 0 0 1 0 1.4l-9.5 9.5a1 1 0 0 1-1.4 0l-4.5-4.5a1 1 0 1 1 1.4-1.4l3.8 3.8 8.8-8.8a1 1 0 0 1 1.4 0Z" /></Icon>
);
const Clock = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5Zm.85 4.9a.85.85 0 0 0-1.7 0v5.2c0 .23.09.44.25.6l3.1 3.1a.85.85 0 0 0 1.2-1.2l-2.85-2.85V7.15Z" /></Icon>
);
const Code2 = (p) => (
  <Icon {...p}><path fillRule="evenodd" d="M7.4 5 1 12l6.4 7 2-2L5 12l4.4-5zm9.2 0-2 2 4.4 5-4.4 5 2 2 6.4-7zM12 4h2.5L12 20H9.5z" /></Icon>
);
const Copy = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 3.75A2.75 2.75 0 0 1 10.25 1h7.5A2.75 2.75 0 0 1 20.5 3.75v9.5A2.75 2.75 0 0 1 17.75 16H16v1.75A2.75 2.75 0 0 1 13.25 20.5h-7.5A2.75 2.75 0 0 1 3 17.75v-9.5A2.75 2.75 0 0 1 5.75 5.5H7.5V3.75Zm2 1.75h3.75A2.75 2.75 0 0 1 16 8.25V14h1.75a.75.75 0 0 0 .75-.75v-9.5a.75.75 0 0 0-.75-.75h-7.5a.75.75 0 0 0-.75.75V5.5Z" /></Icon>
);
const Cpu = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M9 2.75a.75.75 0 0 1 .75.75V5h4.5V3.5a.75.75 0 0 1 1.5 0V5h1.5A2.75 2.75 0 0 1 20 7.75V9h1.5a.75.75 0 0 1 0 1.5H20v3h1.5a.75.75 0 0 1 0 1.5H20v1.25A2.75 2.75 0 0 1 17.25 19h-1.5v1.5a.75.75 0 0 1-1.5 0V19h-4.5v1.5a.75.75 0 0 1-1.5 0V19h-1.5A2.75 2.75 0 0 1 4 16.25V15H2.5a.75.75 0 0 1 0-1.5H4v-3H2.5a.75.75 0 0 1 0-1.5H4V7.75A2.75 2.75 0 0 1 6.75 5h1.5V3.5A.75.75 0 0 1 9 2.75Zm.5 6.75a.75.75 0 0 0-.75.75v3.5c0 .41.34.75.75.75h5a.75.75 0 0 0 .75-.75v-3.5a.75.75 0 0 0-.75-.75h-5Z" /></Icon>
);
const Eye = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M12 5.25c-4.96 0-8.72 3.31-10.22 6.18a1.25 1.25 0 0 0 0 1.14C3.28 15.44 7.04 18.75 12 18.75s8.72-3.31 10.22-6.18a1.25 1.25 0 0 0 0-1.14C20.72 8.56 16.96 5.25 12 5.25Zm0 10.25a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" /></Icon>
);
const FileText = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M6.75 2.75A2.75 2.75 0 0 0 4 5.5v13A2.75 2.75 0 0 0 6.75 21.25h10.5A2.75 2.75 0 0 0 20 18.5V8.81a2.75 2.75 0 0 0-.8-1.94l-4.06-4.06a2.75 2.75 0 0 0-1.95-.81H6.75Zm6.25 2.1v3.4c0 .41.34.75.75.75h3.4L13 4.85Z" /></Icon>
);
const Filter = (p) => (
  <Icon {...p}><path d="M3.25 5.5A1.25 1.25 0 0 1 4.5 4.25h15a1.25 1.25 0 0 1 .96 2.05l-5.71 6.85v4.88c0 .48-.27.92-.7 1.13l-2.75 1.38a1.25 1.25 0 0 1-1.8-1.12v-6.27L3.54 6.3a1.25 1.25 0 0 1-.29-.8Z" /></Icon>
);
const FolderKanban = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></Icon>
);
const GraduationCap = (p) => (
  <Icon {...p}><path d="M12 3.5 1.75 8.5 12 13.5l8.25-4v6.75h1.5V8.5L12 3.5Zm-6.5 9.1v4.15c0 1.65 2.9 3.25 6.5 3.25s6.5-1.6 6.5-3.25V12.6L12 15.85l-6.5-3.25Z" /></Icon>
);
const Layers = (p) => (
  <Icon {...p}><path fillRule="evenodd" d="M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z" /></Icon>
);
const Lightbulb = (p) => (
  <Icon {...p}><path d="M12 2a7 7 0 0 1 5 12c-1 1-1.5 2-1.5 3h-7c0-1-.5-2-1.5-3a7 7 0 0 1 5-12ZM9 19h6v2H9Z" /></Icon>
);
const Loader2 = (p) => (
  <Icon {...p}><path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" /></Icon>
);
const Plus = (p) => (
  <Icon {...p}><path fillRule="evenodd" d="M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z" /></Icon>
);
const RefreshCw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" /></Icon>
);
const Search = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></Icon>
);
const Shuffle = (p) => (
  <Icon {...p}><path fillRule="evenodd" d="M16.5 3.5 21 7l-4.5 3.5V8.5H15c-1.8 0-3.1.9-4.5 2.7l-1.2 1.6c-1.7 2.2-3.4 3.2-5.8 3.2H3v-2h.5c1.8 0 3-.7 4.3-2.4l1.2-1.6C10.9 7.8 12.6 6.5 15 6.5h1.5V3.5ZM3 7h.5c1.5 0 2.8.6 4 1.8l1.4 1.5-1.3 1.7-1.2-1.3C5.5 9.4 4.6 9 3.5 9H3V7Zm18 10-4.5 3.5v-2H15c-1.5 0-2.8-.6-4-1.8l-1.4-1.5 1.3-1.7 1.2 1.3c.9 1 1.8 1.4 2.9 1.4h1.5v-2.2L21 17Z" /></Icon>
);
const Sparkles = (p) => (
  <Icon {...p}><path d="M12 2l2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7ZM20 2l.7 2.3L23 5l-2.3.7L20 8l-.7-2.3L17 5l2.3-.7Z" /></Icon>
);
const Target = (p) => (
  <Icon {...p}><path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" /></Icon>
);
const Trash2 = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M9 3.75A1.75 1.75 0 0 1 10.75 2h2.5A1.75 1.75 0 0 1 15 3.75V5h4.25a.75.75 0 0 1 0 1.5h-.8l-.76 12.16A2.25 2.25 0 0 1 15.45 20.75h-6.9a2.25 2.25 0 0 1-2.24-2.09L5.55 6.5h-.8a.75.75 0 0 1 0-1.5H9V3.75Zm1.5 1.25h3V3.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25V5ZM7.05 6.5l.75 12.06a.75.75 0 0 0 .75.69h6.9a.75.75 0 0 0 .75-.69L16.95 6.5H7.05Zm3.2 3.25a.75.75 0 0 1 .75.75v5.5a.75.75 0 0 1-1.5 0v-5.5a.75.75 0 0 1 .75-.75Zm3.5 0a.75.75 0 0 1 .75.75v5.5a.75.75 0 0 1-1.5 0v-5.5a.75.75 0 0 1 .75-.75Z" /></Icon>
);
const Trophy = (p) => (
  <Icon {...p}><path d="M6 3.5h12V7a6 6 0 0 1-5.25 5.95V16.5H16a1.5 1.5 0 0 1 1.5 1.5V20h-11v-2A1.5 1.5 0 0 1 8 16.5h3.25v-3.55A6 6 0 0 1 6 7V3.5Zm-2.5 2H5v2.5a3.5 3.5 0 0 1-2.5-3.36V5.5Zm15.5 0h1.5v.14A3.5 3.5 0 0 1 19 8V5.5Z" /></Icon>
);
const X = (p) => (
  <Icon {...p}><path d="M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z" /></Icon>
);

const DEPARTMENTS = [
  { id: '9ab7c381-ce72-4af6-a0aa-45b7291ad821', code: 'CSE', name: 'Computer Science and Engineering' },
  { id: 'a38b6670-4fd4-49d6-a604-34485042ef8a', code: 'IT', name: 'Information Technology' },
  { id: '1b461f9a-36c2-45a5-9994-76b7ec33e6ff', code: 'ECE', name: 'Electronics and Communication' },
  { id: 'c950e937-1103-4ffc-80ec-19f56ab6388e', code: 'EE', name: 'Electrical Engineering' },
  { id: 'ea9c5c0e-4a0f-4013-b18b-e0a323eb7d74', code: 'ME', name: 'Mechanical Engineering' },
  { id: '01364449-3abe-4191-bbfc-736c0612e927', code: 'ECSE', name: 'Electronics and Computer Engineering' },
  { id: 'ea2962e6-3c7f-4054-a1cc-014f087882ac', code: 'CHE', name: 'Chemical Engineering' },
  { id: '23843a5a-7828-498b-82cd-1fa3f9020600', code: 'AI & DS', name: 'Artificial Intelligence and Data Science' },
  { id: 'f95f7598-0e7f-44c5-a293-3d037b9a5e5d', code: 'AI & ML', name: 'Artificial Intelligence and Machine Learning' },
  { id: '31997231-08d4-48eb-a063-691b9273301b', code: 'CSE (IoT)', name: 'Computer Science and Engineering (IoT)' },
  { id: '37e53e05-9fa0-473b-8a5a-16f62f5df24e', code: 'CE', name: 'Civil Engineering' },
];

const DURATION_OPTIONS = [
  '4-6 weeks',
  '8-10 weeks',
  '12-16 weeks (1 Semester)',
  '6 months (Final Year)',
  'Custom',
];

const TRACK_OPTIONS = [
  'Capstone / Final Year',
  'Research & Publication',
  'Industry / Product Prototype',
  'Hackathon / Mini Project',
];

const DEPT_TECH_PRESETS = {
  CSE: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'System Design'],
  IT: ['Next.js', 'Express', 'MongoDB', 'Redis', 'REST APIs', 'CI/CD'],
  'AI & DS': ['Python', 'Pandas', 'PyTorch', 'Scikit-learn', 'SQL', 'FastAPI'],
  'AI & ML': ['Python', 'PyTorch', 'TensorFlow', 'HuggingFace', 'ONNX', 'OpenCV'],
  'CSE (IoT)': ['ESP32', 'MQTT', 'React', 'InfluxDB', 'Edge AI', 'Node.js'],
  ECSE: ['STM32', 'Embedded C', 'Python', 'React', 'BLE', 'RTOS'],
  ECE: ['Verilog', 'FPGA', 'MATLAB', 'STM32', 'PCB Design', 'SDR'],
  EE: ['MATLAB / Simulink', 'PSCAD', 'PLC / SCADA', 'Power Electronics', 'IoT Sensors'],
  ME: ['SolidWorks', 'ANSYS', 'AutoCAD', 'Fusion 360', 'ROS2', 'CFD'],
  CE: ['AutoCAD Civil 3D', 'STAAD.Pro', 'Revit', 'QGIS', 'BIM', 'HEC-RAS'],
  CHE: ['Aspen Plus', 'MATLAB', 'Python', 'ChemCAD', 'Process Control'],
};

const layoutStyles = `
  .ideas-page {
    box-sizing: border-box;
    container: ideas-page / inline-size;
    min-inline-size: 0;
    max-inline-size: 100%;
    overflow-wrap: anywhere;
    padding-inline: clamp(0.45rem, 2vw, 1.25rem);
    overflow-x: clip;
  }
  .ideas-page svg { flex-shrink: 0; }
  .no-scrollbar { scrollbar-width: none; -ms-overflow-style: none; }
  .no-scrollbar::-webkit-scrollbar { display: none; }
  .ideas-grid { grid-template-columns: minmax(0, 1fr); }
  @container ideas-page (min-width: 40rem) {
    .ideas-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container ideas-page (min-width: 66rem) {
    .ideas-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  .ideas-summary { display: none; }
  @media (min-width: 1024px) { .ideas-summary { display: block; } }
  .ideas-summary-scroll {
    overflow-x: auto; scrollbar-width: none; overscroll-behavior-inline: contain;
  }
  .ideas-summary-scroll::-webkit-scrollbar { display: none; }
  .ideas-summary-track {
    display: grid; grid-template-columns: repeat(5, minmax(max-content, 1fr));
    inline-size: max-content; min-inline-size: 100%;
  }
  .ideas-summary-track > * + * { border-inline-start: 1px solid #e4e4e7; }
  .dark .ideas-summary-track > * + * { border-inline-start-color: #3f3f46; }
  .ideas-page .ideas-metric, .ideas-page .ideas-metric:is(:hover, :active, [aria-pressed="true"]) {
    background: transparent; box-shadow: none;
  }
  .ideas-filter-row { grid-template-columns: minmax(0, 1fr) auto; }
  .ideas-filter-fields { grid-template-columns: minmax(0, 1fr); }
  @container ideas-page (min-width: 36rem) {
    .ideas-filter-fields { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  .ideas-page :is(button,a) { -webkit-tap-highlight-color: transparent; }
  .ideas-page .ideas-search, .ideas-page .ideas-search:focus { outline:none; border:0; box-shadow:none; }

  .rf-modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.6rem;
    background: rgb(9 9 11 / 0.65);
    backdrop-filter: blur(6px);
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  @media (min-width: 640px) { .rf-modal-backdrop { padding: 1.25rem; } }
  .rf-modal-panel {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: 46rem;
    max-height: calc(100dvh - 1.2rem);
    margin: auto;
    border-radius: 28px;
    overflow: hidden;
    border: 1px solid rgb(228 228 231 / 0.95);
    background: #ffffff;
    box-shadow: 0 28px 64px -16px rgb(0 0 0 / 0.48);
  }
  .dark .rf-modal-panel {
    border-color: rgb(63 63 70 / 0.75);
    background: #18181b;
  }
  @media (min-width: 640px) {
    .rf-modal-panel { max-height: calc(100dvh - 2.5rem); border-radius: 32px; }
  }
  .rf-modal-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
  }
  .rf-clean-textarea,
  .rf-clean-textarea:focus,
  .rf-clean-textarea:focus-visible {
    border: 0 !important;
    outline: none !important;
    box-shadow: none !important;
    --tw-ring-shadow: 0 0 #0000 !important;
  }
`;

const card =
  'min-w-0 rounded-[28px] border border-zinc-200/90 bg-white shadow-xs dark:border-zinc-700/60 dark:bg-zinc-900 sm:rounded-[32px]';
const muted = 'text-zinc-600 dark:text-zinc-400';
const iconBox = 'flex shrink-0 items-center justify-center rounded-full';

const TONES = {
  sky: 'bg-zinc-100 text-sky-700 dark:bg-zinc-700 dark:text-sky-300',
  emerald: 'bg-zinc-100 text-emerald-700 dark:bg-zinc-700 dark:text-emerald-300',
  amber: 'bg-zinc-100 text-amber-700 dark:bg-zinc-700 dark:text-amber-300',
  violet: 'bg-zinc-100 text-violet-700 dark:bg-zinc-700 dark:text-violet-300',
  red: 'bg-zinc-100 text-rose-700 dark:bg-zinc-700 dark:text-rose-300',
};
const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  violet: 'text-violet-600 dark:text-violet-300',
};

const IDEAS_PER_PAGE = 12;

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#3D5875] bg-[#3D5875] px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-[#324962] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#587596] sm:px-5';
const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-700 shadow-2xs transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-zinc-200 dark:hover:bg-white/[0.05] sm:px-4';
const dangerButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20';

function safeTrim(v) {
  return typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim();
}

function iconToneClass(filled, colorClass) {
  return filled ? colorClass : 'text-zinc-400 dark:text-zinc-500';
}

function IconInput({
  icon: FieldIcon,
  colorClass = ICON.sky,
  filled = false,
  className,
  inputClassName,
  children,
  ...props
}) {
  return (
    <div
      className={cn(
        'flex min-h-11 w-full min-w-0 max-w-full items-center gap-2.5 rounded-full border border-zinc-200 bg-zinc-50/70 px-3.5 transition focus-within:border-[#3D5875]/60 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#3D5875]/15 dark:border-white/15 dark:bg-zinc-800/80 dark:focus-within:border-sky-400/60 dark:focus-within:bg-zinc-800 dark:focus-within:ring-sky-400/15',
        props['aria-invalid'] && 'border-rose-500 ring-2 ring-rose-500/15',
        className,
      )}
    >
      {FieldIcon && <FieldIcon size={16} className={cn('shrink-0 transition-colors', iconToneClass(filled, colorClass))} />}
      {children || (
        <input
          {...props}
          className={cn(
            'rf-clean-textarea min-h-10 w-full min-w-0 flex-1 bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500',
            inputClassName,
          )}
        />
      )}
    </div>
  );
}

function IconTextarea({
  icon: FieldIcon,
  colorClass = ICON.violet,
  filled = false,
  className,
  ...props
}) {
  return (
    <div
      className={cn(
        'flex w-full min-w-0 max-w-full items-start gap-2.5 rounded-[24px] border border-zinc-200 bg-zinc-50/70 px-3.5 py-3 transition focus-within:border-zinc-300 focus-within:bg-white dark:border-white/15 dark:bg-zinc-800/80 dark:focus-within:border-zinc-600 dark:focus-within:bg-zinc-800',
        className,
      )}
    >
      {FieldIcon && <FieldIcon size={16} className={cn('mt-0.5 shrink-0 transition-colors', iconToneClass(filled, colorClass))} />}
      <textarea
        {...props}
        className="rf-clean-textarea min-h-[5rem] w-full min-w-0 flex-1 resize-none bg-transparent text-sm leading-6 text-zinc-950 placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
      />
    </div>
  );
}

const DIFFICULTY = {
  easy: { label: 'Easy', tone: 'emerald', order: 0 },
  medium: { label: 'Intermediate', tone: 'sky', order: 1 },
  hard: { label: 'Hard', tone: 'amber', order: 2 },
  advanced: { label: 'Advanced', tone: 'violet', order: 3 },
};

function findDepartment(codeOrId) {
  if (!codeOrId) return null;
  const key = String(codeOrId).trim().toLowerCase();
  return DEPARTMENTS.find((d) => d.id.toLowerCase() === key || d.code.toLowerCase() === key) || null;
}

function normalizeDifficulty(value) {
  const d = String(value || 'medium').toLowerCase().trim();
  if (d.includes('beginner') || d === 'easy') return 'easy';
  if (d.includes('intermediate') || d === 'medium') return 'medium';
  if (d.includes('advanced')) return 'advanced';
  if (d.includes('hard') || d.includes('expert')) return 'hard';
  return DIFFICULTY[d] ? d : 'medium';
}

function getDifficulty(idea) {
  return normalizeDifficulty(idea.difficulty || idea.level || idea.difficulty_level);
}

function getDepartmentCodes(idea) {
  const raw = Array.isArray(idea.department_ids) && idea.department_ids.length
    ? idea.department_ids
    : Array.isArray(idea.branches) && idea.branches.length
      ? idea.branches
      : idea.department_id
        ? [idea.department_id]
        : idea.branch
          ? [idea.branch]
          : [];

  const codes = raw
    .map((item) => findDepartment(item)?.code || String(item || '').trim())
    .filter(Boolean);
  return codes.length ? [...new Set(codes)] : ['CSE'];
}

function getCategory(idea) {
  const value = typeof idea.category === 'object' ? idea.category?.name : idea.category;
  return value || idea.category_name || '';
}

function getTechnologies(idea) {
  if (Array.isArray(idea.recommended_technologies)) return idea.recommended_technologies;
  if (Array.isArray(idea.technologies)) return idea.technologies;
  if (Array.isArray(idea.tech_stack)) return idea.tech_stack;
  return [];
}

function getFeatures(idea) {
  if (Array.isArray(idea.suggested_features)) return idea.suggested_features;
  if (Array.isArray(idea.features)) return idea.features;
  return [];
}

function techName(tech) {
  return typeof tech === 'string' ? tech : tech?.name || tech?.title || 'Technology';
}

function getIdeas(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.ideas)) return response.ideas;
  if (Array.isArray(response?.data?.ideas)) return response.data.ideas;
  if (Array.isArray(response?.data)) return response.data;
  return [];
}

function getCurrentUserId(auth) {
  return auth?.user?.id || auth?.profile?.id || auth?.session?.user?.id || null;
}

function isIdeaAuthor(idea, userId) {
  if (!userId || !idea) return false;
  const authorId = idea.author_id || idea.author?.id || idea.created_by || idea.user_id;
  return Boolean(authorId && String(authorId) === String(userId));
}

function parseListInput(raw) {
  const seen = new Set();
  const out = [];
  for (const item of String(raw || '').split(/[,\n]/)) {
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}

function useBodyScrollLock(locked) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}

function SummaryStrip({ stats, loading, selected, onSelect }) {
  const items = [
    ['all', 'All ideas', stats.total, Lightbulb, 'violet'],
    ['easy', 'Easy', stats.easy, Sparkles, 'emerald'],
    ['medium', 'Intermediate', stats.medium, Code2, 'sky'],
    ['hard', 'Hard', stats.hard, Target, 'amber'],
    ['advanced', 'Advanced', stats.advanced, Layers, 'violet'],
  ];

  return (
    <section aria-label="Idea summary" className="ideas-summary rounded-full border border-zinc-200 bg-white py-1 shadow-xs dark:border-zinc-700/60 dark:bg-zinc-900">
      <div className="ideas-summary-scroll rounded-[inherit]" role="region" tabIndex={0} aria-label="Filter ideas by difficulty">
        <div className="ideas-summary-track">
          {items.map(([id, label, value, MetricIcon, tone]) => (
            <div key={id} className="px-1.5">
              <button
                type="button"
                onClick={() => onSelect(id)}
                aria-pressed={selected === id}
                className={cn(
                  'ideas-metric flex min-h-11 w-full items-center gap-3 rounded-full px-3.5 py-2 text-left transition',
                  selected === id && 'ring-1 ring-zinc-300 dark:ring-zinc-600',
                )}
              >
                <MetricIcon size={17} className={loading || !value ? 'text-zinc-400' : ICON[tone]} />
                <span className={cn('whitespace-nowrap text-sm font-medium', loading || !value ? muted : 'text-zinc-900 dark:text-white')}>
                  {label}
                </span>
                <span className={cn('ml-auto text-sm font-semibold tabular-nums', loading || !value ? muted : 'text-zinc-950 dark:text-white')}>
                  {loading ? '—' : value}
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function IdeaCard({ idea, onInspect, onUse, onDelete, canDelete, isUsing, isDeleting, busy }) {
  const difficulty = getDifficulty(idea);
  const meta = DIFFICULTY[difficulty];
  const deptCodes = getDepartmentCodes(idea);
  const technologies = getTechnologies(idea);
  const features = getFeatures(idea);
  const category = getCategory(idea);
  const title = idea.title || idea.name || 'Untitled idea';
  const summary = idea.problem_statement || idea.description || idea.short_description || 'No problem statement provided.';

  const badgeTone = {
    easy: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
    medium: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
    hard: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
    advanced: 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300',
  };

  async function copyStack() {
    if (!technologies.length) return;
    try {
      await navigator.clipboard.writeText(technologies.map(techName).join(', '));
      toast.success('Tech stack copied');
    } catch {
      toast.error('Copy failed');
    }
  }

  return (
    <article className={cn(card, 'flex h-full min-w-0 flex-col overflow-hidden transition hover:border-zinc-300 dark:hover:border-zinc-600')}>
      <div className="flex min-w-0 items-start gap-2.5 px-4 pt-4">
        <span className={cn(iconBox, 'h-10 w-10', TONES[meta.tone])}><Lightbulb size={19} /></span>

        <div className="min-w-0 flex-1">
          <h3 className="break-words text-base font-semibold leading-snug text-zinc-900 dark:text-white">{title}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium', badgeTone[difficulty])}>
              <Target size={12} /> {meta.label}
            </span>
            {deptCodes.slice(0, 2).map((code) => (
              <span key={code} className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                {code}
              </span>
            ))}
            {deptCodes.length > 2 && (
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800">
                +{deptCodes.length - 2}
              </span>
            )}
            {idea.is_published === false && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                Draft
              </span>
            )}
            {canDelete && (
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                Your idea
              </span>
            )}
          </div>
        </div>

        {canDelete && (
          <button
            type="button"
            onClick={() => onDelete(idea)}
            disabled={busy || isDeleting}
            aria-label={`Delete ${title}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
          >
            {isDeleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
          </button>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 px-4 pb-3 pt-3">
        <p className={cn('line-clamp-3 break-words text-sm leading-6', muted)}>{summary}</p>

        {idea.expected_outcome && (
          <div className="rounded-[22px] border border-zinc-200/70 bg-zinc-50/90 px-4 py-3 text-xs leading-5 dark:border-zinc-800 dark:bg-zinc-800/60">
            <span className="font-semibold text-zinc-900 dark:text-white">Expected outcome: </span>
            <span className={muted}>{idea.expected_outcome}</span>
          </div>
        )}

        <div className="min-w-0 divide-y divide-zinc-100 border-y border-zinc-100 text-xs dark:divide-zinc-800 dark:border-zinc-800 sm:text-sm">
          <div className="flex items-center justify-between gap-2 py-2">
            <span className={cn('flex items-center gap-2', muted)}><Layers size={15} className={category ? ICON.amber : 'text-zinc-400'} /> Domain</span>
            <span className={cn('truncate font-medium', category ? 'text-zinc-900 dark:text-white' : muted)}>{category || 'General'}</span>
          </div>
          <div className="flex items-center justify-between gap-2 py-2">
            <span className={cn('flex items-center gap-2', muted)}><Code2 size={15} className={technologies.length ? ICON.violet : 'text-zinc-400'} /> Timeline & scope</span>
            <span className="font-medium tabular-nums text-zinc-900 dark:text-white">
              {idea.estimated_duration || 'Flexible'} · {features.length} deliverables
            </span>
          </div>
        </div>

        {technologies.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <span>Tools & stack ({technologies.length})</span>
              <button type="button" onClick={copyStack} className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-white">
                <Copy size={12} /> Copy
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {technologies.slice(0, 4).map((tech, idx) => (
                <span key={`${techName(tech)}-${idx}`} className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                  {techName(tech)}
                </span>
              ))}
              {technologies.length > 4 && (
                <button type="button" onClick={() => onInspect(idea)} className={cn('rounded-full border border-zinc-200 px-2.5 py-1 text-xs dark:border-zinc-700', muted)}>
                  +{technologies.length - 4} more
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2 border-t border-zinc-100 px-4 py-3 dark:border-zinc-800">
        <button type="button" onClick={() => onInspect(idea)} className={secondaryButton}><Eye size={15} /> Details</button>
        <button type="button" onClick={() => onUse(idea)} disabled={busy || isUsing} className={primaryButton}>
          {isUsing ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
          {isUsing ? 'Creating…' : 'Use idea'}
        </button>
      </div>
    </article>
  );
}

function DetailRow({ icon: RowIcon, colorClass, label, value, subValue }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className={cn('flex shrink-0 items-center gap-2.5 text-sm', muted)}>
        <RowIcon size={16} className={colorClass} />
        {label}
      </span>
      <div className="min-w-0 text-right">
        <span className="block truncate text-sm font-semibold text-zinc-900 dark:text-white">{value}</span>
        {subValue && <span className={cn('block text-xs', muted)}>{subValue}</span>}
      </div>
    </div>
  );
}

function IdeaDetailsModal({ idea, onClose, onUse, isUsing, busy }) {
  useBodyScrollLock(Boolean(idea));
  if (!idea || typeof document === 'undefined') return null;

  const difficulty = getDifficulty(idea);
  const meta = DIFFICULTY[difficulty];
  const deptCodes = getDepartmentCodes(idea);
  const techs = getTechnologies(idea);
  const features = getFeatures(idea);
  const category = getCategory(idea);
  const criteria = idea.evaluation_criteria || idea.criteria || '';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="rf-modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="rf-modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-800 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className={cn(iconBox, 'h-11 w-11', TONES[meta.tone])}>
              <Lightbulb size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Project idea specification · {deptCodes.join(', ')}
              </p>
              <h2 className="mt-0.5 text-base font-bold leading-snug text-zinc-900 dark:text-white sm:text-lg">
                {idea.title || idea.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700"
          >
            <X size={16} />
          </button>
        </div>

        <div className="rf-modal-body space-y-4 px-4 py-4 text-sm sm:px-6 sm:py-5">
          <section className={cn(card, 'px-4 py-1 sm:px-5')}>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              <DetailRow icon={GraduationCap} colorClass={ICON.sky} label="Branches" value={deptCodes.join(' · ')} />
              <DetailRow icon={Target} colorClass={ICON.emerald} label="Difficulty" value={meta.label} />
              <DetailRow icon={Clock} colorClass={ICON.amber} label="Duration" value={idea.estimated_duration || 'Flexible'} />
              <DetailRow icon={Layers} colorClass={ICON.amber} label="Domain" value={category || 'General'} />
              <DetailRow icon={Sparkles} colorClass={ICON.violet} label="Track" value={idea.target_track || 'Capstone / Final Year'} />
              <DetailRow
                icon={BookOpen}
                colorClass={idea.is_published === false ? 'text-amber-500' : ICON.emerald}
                label="Status"
                value={idea.is_published === false ? 'Draft' : 'Published'}
                subValue={`${features.length} deliverables · ${techs.length} tools`}
              />
            </div>
          </section>

          {idea.problem_statement && (
            <section className={cn(card, 'p-4 sm:p-5')}>
              <h3 className="flex items-center gap-2.5 font-semibold text-zinc-900 dark:text-white">
                <AlertCircle size={17} className="text-rose-500 dark:text-rose-400" />
                Problem statement
              </h3>
              <p className={cn('mt-2.5 whitespace-pre-line leading-6', muted)}>{idea.problem_statement}</p>
            </section>
          )}

          {idea.description && (
            <section className={cn(card, 'p-4 sm:p-5')}>
              <h3 className="flex items-center gap-2.5 font-semibold text-zinc-900 dark:text-white">
                <FileText size={17} className={ICON.sky} />
                Objective & methodology
              </h3>
              <p className={cn('mt-2.5 whitespace-pre-line leading-6', muted)}>{idea.description}</p>
            </section>
          )}

          {criteria && (
            <section className={cn(card, 'p-4 sm:p-5')}>
              <h3 className="flex items-center gap-2.5 font-semibold text-zinc-900 dark:text-white">
                <Cpu size={17} className={ICON.amber} />
                Evaluation & lab requirements
              </h3>
              <p className={cn('mt-2.5 whitespace-pre-line leading-6', muted)}>{criteria}</p>
            </section>
          )}

          {techs.length > 0 && (
            <section className={cn(card, 'p-4 sm:p-5')}>
              <h3 className="flex items-center gap-2.5 font-semibold text-zinc-900 dark:text-white">
                <Code2 size={17} className={ICON.violet} />
                Tools & technologies ({techs.length})
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {techs.map((t, i) => (
                  <span
                    key={`${techName(t)}-${i}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  >
                    <Cpu size={13} className={ICON.violet} />
                    {techName(t)}
                  </span>
                ))}
              </div>
            </section>
          )}

          {features.length > 0 && (
            <section className={cn(card, 'p-4 sm:p-5')}>
              <h3 className="flex items-center gap-2.5 font-semibold text-zinc-900 dark:text-white">
                <Check size={17} className={ICON.emerald} />
                Suggested features & deliverables ({features.length})
              </h3>
              <ul className="mt-3 divide-y divide-zinc-100 dark:divide-zinc-800">
                {features.map((f, i) => (
                  <li key={`${f}-${i}`} className="flex items-start gap-3 py-2.5 text-zinc-800 dark:text-zinc-200">
                    <Check size={16} className={cn('mt-0.5 shrink-0', ICON.emerald)} />
                    <span className="leading-6">
                      <strong className="mr-2 text-[#3D5875] dark:text-sky-300">0{i + 1}.</strong>
                      {f}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {idea.expected_outcome && (
            <section className={cn(card, 'border-[#3D5875]/20 bg-[#3D5875]/[0.04] p-4 dark:border-sky-400/20 dark:bg-sky-500/10 sm:p-5')}>
              <h3 className="flex items-center gap-2.5 font-semibold text-zinc-900 dark:text-white">
                <Trophy size={17} className={ICON.emerald} />
                Expected outcome
              </h3>
              <p className="mt-2.5 leading-6 text-zinc-700 dark:text-zinc-200">{idea.expected_outcome}</p>
            </section>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-zinc-100 bg-white px-4 py-3.5 dark:border-zinc-800 dark:bg-zinc-900 sm:px-6 sm:py-4">
          <button type="button" onClick={onClose} className={secondaryButton}>Close</button>
          <button type="button" onClick={() => onUse(idea)} disabled={busy || isUsing} className={primaryButton}>
            {isUsing ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
            Use this idea
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function NewProjectChoiceModal({ open, ideasCount, onClose, onUseRandom, onContinueBlank, isUsingRandom }) {
  useBodyScrollLock(open);
  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="new-project-choice-title" className="rf-modal-backdrop" onClick={(e) => e.target === e.currentTarget && !isUsingRandom && onClose()}>
      <div className={cn(card, 'w-full max-w-md p-5 sm:p-6')} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className={cn(iconBox, 'h-10 w-10', TONES.sky)}><FolderKanban size={19} /></span>
            <div>
              <h2 id="new-project-choice-title" className="text-base font-bold text-zinc-900 dark:text-white sm:text-lg">Create new project</h2>
              <p className={cn('text-xs', muted)}>Start from a random idea in this catalog or continue with a blank project.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={isUsingRandom} aria-label="Close" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700">
            <X size={16} />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            onClick={onUseRandom}
            disabled={isUsingRandom || ideasCount === 0}
            className={cn(primaryButton, 'w-full justify-between px-5 py-3.5')}
          >
            <span className="flex items-center gap-2.5">
              {isUsingRandom ? <Loader2 size={16} className="animate-spin" /> : <Shuffle size={16} />}
              <span>{isUsingRandom ? 'Creating from random idea…' : 'Use random idea'}</span>
            </span>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs">{ideasCount} available</span>
          </button>

          <button
            type="button"
            onClick={onContinueBlank}
            disabled={isUsingRandom}
            className={cn(secondaryButton, 'w-full justify-between px-5 py-3.5')}
          >
            <span className="flex items-center gap-2.5">
              <ArrowRight size={16} />
              <span>Continue to blank project</span>
            </span>
            <span className={cn('text-xs', muted)}>Setup wizard</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const INITIAL_FORM = {
  title: '',
  primaryDeptCode: 'CSE',
  departmentCodes: ['CSE'],
  category_name: '',
  target_track: 'Capstone / Final Year',
  difficulty: 'medium',
  durationPreset: '8-10 weeks',
  customDuration: '',
  problem_statement: '',
  description: '',
  evaluation_criteria: '',
  expected_outcome: '',
  features: [],
  featureInput: '',
  technologies: [],
  techInput: '',
  is_published: true,
};

function AddIdeaModal({ open, categories, serverTitleError, onClearTitleError, onClose, onSubmit, isSubmitting }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [titleError, setTitleError] = useState('');
  const titleRef = useRef(null);
  const bodyRef = useRef(null);

  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
      titleRef.current?.focus({ preventScroll: true });
    }, 30);
    const onKey = (e) => e.key === 'Escape' && !isSubmitting && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, isSubmitting, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const activeTitleError = serverTitleError || titleError;
  const presets = DEPT_TECH_PRESETS[form.primaryDeptCode] || DEPT_TECH_PRESETS.CSE;

  function handlePrimaryBranchChange(code) {
    setForm((f) => ({
      ...f,
      primaryDeptCode: code,
      departmentCodes: f.departmentCodes.includes(code) ? f.departmentCodes : [code, ...f.departmentCodes],
    }));
  }

  function toggleExtraBranch(code) {
    setForm((f) => {
      const exists = f.departmentCodes.includes(code);
      const next = exists ? f.departmentCodes.filter((c) => c !== code) : [...f.departmentCodes, code];
      const safe = next.length ? next : [code];
      return { ...f, departmentCodes: safe, primaryDeptCode: safe.includes(f.primaryDeptCode) ? f.primaryDeptCode : safe[0] };
    });
  }

  function addTech(name) {
    const clean = safeTrim(name);
    if (!clean) return;
    setForm((f) => ({
      ...f,
      technologies: f.technologies.some((t) => t.toLowerCase() === clean.toLowerCase()) ? f.technologies : [...f.technologies, clean],
      techInput: '',
    }));
  }

  function addFeature(text) {
    const items = parseListInput(text);
    if (!items.length) return;
    setForm((f) => {
      const existing = new Set(f.features.map((x) => x.toLowerCase()));
      const merged = [...f.features];
      for (const item of items) {
        if (!existing.has(item.toLowerCase())) {
          existing.add(item.toLowerCase());
          merged.push(item);
        }
      }
      return { ...f, features: merged, featureInput: '' };
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const title = safeTrim(form.title);
    if (title.length < 5) {
      const msg = 'Title must be at least 5 characters.';
      setTitleError(msg);
      toast.error(msg);
      titleRef.current?.focus();
      return;
    }
    setTitleError('');
    onClearTitleError?.();

    const finalTechs = [...form.technologies, ...parseListInput(form.techInput)];
    const finalFeatures = [...form.features, ...parseListInput(form.featureInput)];
    const duration = form.durationPreset === 'Custom' ? safeTrim(form.customDuration) : form.durationPreset;
    const selectedDepts = form.departmentCodes.map((code) => findDepartment(code)).filter(Boolean);

    const payload = {
      title,
      branch: form.primaryDeptCode,
      branches: form.departmentCodes,
      department_id: selectedDepts[0]?.id,
      department_ids: selectedDepts.map((d) => d.id),
      difficulty: form.difficulty,
      is_published: Boolean(form.is_published),
    };
    if (duration) payload.estimated_duration = duration;
    if (form.target_track) payload.target_track = form.target_track;
    if (safeTrim(form.category_name)) payload.category_name = safeTrim(form.category_name);
    if (safeTrim(form.problem_statement)) payload.problem_statement = safeTrim(form.problem_statement);
    if (safeTrim(form.description)) payload.description = safeTrim(form.description);
    if (safeTrim(form.evaluation_criteria)) payload.evaluation_criteria = safeTrim(form.evaluation_criteria);
    if (safeTrim(form.expected_outcome)) payload.expected_outcome = safeTrim(form.expected_outcome);
    if (finalFeatures.length > 0) payload.suggested_features = finalFeatures;
    if (finalTechs.length > 0) payload.recommended_technologies = finalTechs;

    onSubmit(payload, () => {
      setForm(INITIAL_FORM);
      setTitleError('');
    });
  }

  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="add-idea-title" className="rf-modal-backdrop" onClick={(e) => e.target === e.currentTarget && !isSubmitting && onClose()}>
      <div className="rf-modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4 dark:border-zinc-800 sm:px-7">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className={cn(iconBox, 'h-11 w-11', TONES.violet)}><Lightbulb size={20} /></span>
            <div className="min-w-0">
              <h2 id="add-idea-title" className="text-lg font-bold text-zinc-900 dark:text-white sm:text-xl">Add detailed project idea</h2>
              <p className={cn('text-xs leading-5', muted)}>Branch-mapped proposal with duration, track, methodology, tools, and deliverables.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={isSubmitting} aria-label="Close modal" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700">
            <X size={17} />
          </button>
        </div>

        <form id="add-idea-form" onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div ref={bodyRef} className="rf-modal-body space-y-5 px-5 py-5 sm:px-7">
            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
              <label className="block min-w-0 space-y-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Project title (min 5 letters) <span className="text-rose-500">*</span></span>
                <IconInput
                  icon={Lightbulb}
                  colorClass={ICON.violet}
                  filled={Boolean(safeTrim(form.title))}
                  aria-invalid={Boolean(activeTitleError)}
                >
                  <input
                    ref={titleRef}
                    type="text"
                    required
                    minLength={5}
                    value={form.title}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, title: e.target.value }));
                      if (titleError) setTitleError('');
                      onClearTitleError?.();
                    }}
                    placeholder="e.g., AI-Assisted Grid Fault Classifier"
                    className="rf-clean-textarea min-h-10 w-full min-w-0 flex-1 bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
                  />
                </IconInput>
                {activeTitleError && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{activeTitleError}</p>}
              </label>

              <label className="block min-w-0 space-y-1.5">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Primary branch</span>
                <IconInput icon={GraduationCap} colorClass={ICON.sky} filled={Boolean(form.primaryDeptCode)}>
                  <select
                    value={form.primaryDeptCode}
                    onChange={(e) => handlePrimaryBranchChange(e.target.value)}
                    className="rf-clean-textarea min-h-10 w-full min-w-0 flex-1 bg-transparent text-sm text-zinc-950 dark:text-white"
                  >
                    {DEPARTMENTS.map((d) => <option key={d.id} value={d.code}>{d.code} — {d.name}</option>)}
                  </select>
                </IconInput>
              </label>

              <label className="block min-w-0 space-y-1.5">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Duration</span>
                <IconInput icon={Clock} colorClass={ICON.amber} filled={Boolean(form.durationPreset)}>
                  <select
                    value={form.durationPreset}
                    onChange={(e) => setForm((f) => ({ ...f, durationPreset: e.target.value }))}
                    className="rf-clean-textarea min-h-10 w-full min-w-0 flex-1 bg-transparent text-sm text-zinc-950 dark:text-white"
                  >
                    {DURATION_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </IconInput>
              </label>

              {form.durationPreset === 'Custom' && (
                <label className="block min-w-0 space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Custom duration</span>
                  <IconInput
                    icon={Clock}
                    colorClass={ICON.amber}
                    filled={Boolean(safeTrim(form.customDuration))}
                    type="text"
                    value={form.customDuration}
                    onChange={(e) => setForm((f) => ({ ...f, customDuration: e.target.value }))}
                    placeholder="e.g., 14 weeks or 2 semesters"
                  />
                </label>
              )}

              <div className="min-w-0 space-y-2.5 rounded-[24px] border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-700/80 dark:bg-zinc-800/40 sm:col-span-2">
                <span className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 dark:text-zinc-200">
                  Applicable branches ({form.departmentCodes.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {DEPARTMENTS.map((d) => {
                    const active = form.departmentCodes.includes(d.code);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toggleExtraBranch(d.code)}
                        title={d.name}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition',
                          active
                            ? 'border-[#3D5875] bg-[#3D5875] text-white dark:border-sky-400 dark:bg-sky-500/20 dark:text-sky-200'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300',
                        )}
                      >
                        {active && <Check size={12} />} {d.code}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block min-w-0 space-y-1.5">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Domain / category</span>
                <IconInput
                  icon={Layers}
                  colorClass={ICON.amber}
                  filled={Boolean(safeTrim(form.category_name))}
                  type="text"
                  list="idea-categories-datalist"
                  value={form.category_name}
                  onChange={(e) => setForm((f) => ({ ...f, category_name: e.target.value }))}
                  placeholder="e.g., Embedded IoT, ML"
                />
                <datalist id="idea-categories-datalist">
                  {categories.map((c) => <option key={c} value={c} />)}
                </datalist>
              </label>

              <label className="block min-w-0 space-y-1.5">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Difficulty</span>
                <IconInput icon={Target} colorClass={ICON.emerald} filled={Boolean(form.difficulty)}>
                  <select
                    value={form.difficulty}
                    onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}
                    className="rf-clean-textarea min-h-10 w-full min-w-0 flex-1 bg-transparent text-sm text-zinc-950 dark:text-white"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Intermediate</option>
                    <option value="hard">Hard</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </IconInput>
              </label>

              <label className="block min-w-0 space-y-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Project track</span>
                <IconInput icon={Sparkles} colorClass={ICON.violet} filled={Boolean(form.target_track)}>
                  <select
                    value={form.target_track}
                    onChange={(e) => setForm((f) => ({ ...f, target_track: e.target.value }))}
                    className="rf-clean-textarea min-h-10 w-full min-w-0 flex-1 bg-transparent text-sm text-zinc-950 dark:text-white"
                  >
                    {TRACK_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </IconInput>
              </label>
            </div>

            <div className="space-y-3.5">
              <label className="block min-w-0 space-y-1.5">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Problem statement</span>
                <IconTextarea
                  icon={AlertCircle}
                  colorClass="text-rose-500 dark:text-rose-400"
                  filled={Boolean(safeTrim(form.problem_statement))}
                  value={form.problem_statement}
                  onChange={(e) => setForm((f) => ({ ...f, problem_statement: e.target.value }))}
                  placeholder="Describe the field/lab problem this project solves..."
                />
              </label>

              <label className="block min-w-0 space-y-1.5">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Objective & methodology</span>
                <IconTextarea
                  icon={FileText}
                  colorClass={ICON.sky}
                  filled={Boolean(safeTrim(form.description))}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Architecture, lab workflow, datasets/sensors, evaluation plan..."
                />
              </label>

              <label className="block min-w-0 space-y-1.5">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Evaluation & lab requirements</span>
                <IconTextarea
                  icon={Cpu}
                  colorClass={ICON.amber}
                  filled={Boolean(safeTrim(form.evaluation_criteria))}
                  value={form.evaluation_criteria}
                  onChange={(e) => setForm((f) => ({ ...f, evaluation_criteria: e.target.value }))}
                  placeholder="Hardware/GPU needs, benchmarks, accuracy/latency targets, viva checklist..."
                />
              </label>

              <label className="block min-w-0 space-y-1.5">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Expected outcome</span>
                <IconInput
                  icon={Trophy}
                  colorClass={ICON.emerald}
                  filled={Boolean(safeTrim(form.expected_outcome))}
                  type="text"
                  value={form.expected_outcome}
                  onChange={(e) => setForm((f) => ({ ...f, expected_outcome: e.target.value }))}
                  placeholder="Prototype, simulation results, CAD/PCB files, or paper"
                />
              </label>
            </div>

            <div className="min-w-0 space-y-2.5 rounded-[26px] border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-700/80 dark:bg-zinc-800/40">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-700 dark:text-zinc-200">
                  Tools & tech stack ({form.technologies.length})
                </span>
                <div className="flex w-full min-w-0 gap-2 sm:w-auto">
                  <IconInput
                    icon={Code2}
                    colorClass={ICON.violet}
                    filled={Boolean(safeTrim(form.techInput))}
                    className="min-h-10 flex-1 sm:w-56"
                    type="text"
                    value={form.techInput}
                    onChange={(e) => setForm((f) => ({ ...f, techInput: e.target.value }))}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTech(form.techInput); } }}
                    placeholder="Add tool & Enter"
                  />
                  <button type="button" onClick={() => addTech(form.techInput)} className={cn(secondaryButton, 'min-h-10 shrink-0 px-3 text-xs')}>
                    <Plus size={14} /> Add
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((preset) => {
                  const active = form.technologies.some((t) => t.toLowerCase() === preset.toLowerCase());
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, technologies: active ? f.technologies.filter((t) => t !== preset) : [...f.technologies, preset] }))}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition',
                        active
                          ? 'border-[#3D5875] bg-[#3D5875] text-white dark:border-sky-400 dark:bg-sky-500/20 dark:text-sky-200'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300',
                      )}
                    >
                      {active && <Check size={12} />} {preset}
                    </button>
                  );
                })}
              </div>
              {form.technologies.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {form.technologies.map((tech) => (
                    <span key={tech} className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 py-1 text-xs font-medium text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-white">
                      {tech}
                      <button type="button" onClick={() => setForm((f) => ({ ...f, technologies: f.technologies.filter((t) => t !== tech) }))} aria-label={`Remove ${tech}`}><X size={12} /></button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="min-w-0 space-y-2.5 rounded-[26px] border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-700/80 dark:bg-zinc-800/40">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-700 dark:text-zinc-200">
                  Suggested features / deliverables ({form.features.length})
                </span>
                <div className="flex w-full min-w-0 gap-2 sm:w-auto">
                  <IconInput
                    icon={Check}
                    colorClass={ICON.emerald}
                    filled={Boolean(safeTrim(form.featureInput))}
                    className="min-h-10 flex-1 sm:w-64"
                    type="text"
                    value={form.featureInput}
                    onChange={(e) => setForm((f) => ({ ...f, featureInput: e.target.value }))}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addFeature(form.featureInput); } }}
                    placeholder="e.g., Telemetry dashboard, BOM"
                  />
                  <button type="button" onClick={() => addFeature(form.featureInput)} className={cn(secondaryButton, 'min-h-10 shrink-0 px-3 text-xs')}>
                    <Plus size={14} /> Add
                  </button>
                </div>
              </div>
              {form.features.length > 0 && (
                <ul className="space-y-1.5">
                  {form.features.map((feat, idx) => (
                    <li key={`${feat}-${idx}`} className="flex items-center justify-between gap-2 rounded-[18px] border border-zinc-200 bg-white px-4 py-2 text-xs text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                      <span className="min-w-0 break-words">{feat}</span>
                      <button type="button" onClick={() => setForm((f) => ({ ...f, features: f.features.filter((_, i) => i !== idx) }))} aria-label={`Remove ${feat}`}><X size={13} /></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-[24px] border border-zinc-200 bg-zinc-50 px-4 py-3.5 text-sm dark:border-zinc-700 dark:bg-zinc-800/50">
              <input type="checkbox" checked={form.is_published} onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))} className="mt-0.5 h-4 w-4 shrink-0 accent-[#3D5875]" />
              <span>
                <span className="block font-medium text-zinc-900 dark:text-white">Publish immediately for students</span>
                <span className={cn('text-xs', muted)}>Uncheck to save as a private draft.</span>
              </span>
            </label>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-zinc-100 bg-white px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900 sm:px-7">
            <button type="button" onClick={onClose} disabled={isSubmitting} className={secondaryButton}>Cancel</button>
            <button type="submit" disabled={isSubmitting} className={primaryButton}>
              {isSubmitting && <Loader2 size={15} className="animate-spin" />}
              {isSubmitting ? 'Saving…' : 'Publish idea'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

function DeleteIdeaModal({ idea, onClose, onConfirm, isDeleting }) {
  useBodyScrollLock(Boolean(idea));
  if (!idea || typeof document === 'undefined') return null;

  return createPortal(
    <div role="dialog" aria-modal="true" className="rf-modal-backdrop" onClick={(e) => e.target === e.currentTarget && !isDeleting && onClose()}>
      <div className={cn(card, 'w-full max-w-md p-5')} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          <span className={cn(iconBox, 'h-10 w-10', TONES.red)}><Trash2 size={18} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">Delete this idea?</h2>
            <p className={cn('mt-1 text-sm leading-6', muted)}>
              &ldquo;{idea.title || idea.name}&rdquo; will be removed permanently. Only you as its author can delete it.
            </p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={isDeleting} className={secondaryButton}>Cancel</button>
          <button type="button" onClick={() => onConfirm(idea)} disabled={isDeleting} className={dangerButton}>
            {isDeleting && <Loader2 size={15} className="animate-spin" />}
            {isDeleting ? 'Deleting…' : 'Delete idea'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function IdeasPage() {
  const pageRef = useRef(null);
  const ideasHeadingRef = useRef(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const auth = useAuth();
  const isAuthenticated = auth?.isAuthenticated ?? true;
  const currentUserId = getCurrentUserId(auth);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sort, setSort] = useState('default');
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [newProjectModalOpen, setNewProjectModalOpen] = useState(false);
  const [serverTitleError, setServerTitleError] = useState('');
  const [inspectedIdea, setInspectedIdea] = useState(null);
  const [ideaToDelete, setIdeaToDelete] = useState(null);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ['ideas'],
    queryFn: () => api.listIdeas(),
    enabled: isAuthenticated,
    staleTime: 120_000,
    refetchOnWindowFocus: false,
  });

  const ideas = useMemo(() => getIdeas(data), [data]);
  const categories = useMemo(
    () => [...new Set(ideas.map(getCategory).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [ideas],
  );

  const stats = useMemo(() => ({
    total: ideas.length,
    easy: ideas.filter((i) => getDifficulty(i) === 'easy').length,
    medium: ideas.filter((i) => getDifficulty(i) === 'medium').length,
    hard: ideas.filter((i) => getDifficulty(i) === 'hard').length,
    advanced: ideas.filter((i) => getDifficulty(i) === 'advanced').length,
  }), [ideas]);

  const filteredIdeas = useMemo(() => {
    const term = safeTrim(search).toLowerCase();
    const list = ideas.filter((idea) => {
      const codes = getDepartmentCodes(idea);
      if (branchFilter !== 'ALL' && !codes.includes(branchFilter)) return false;
      if (difficultyFilter !== 'all' && getDifficulty(idea) !== difficultyFilter) return false;
      if (categoryFilter !== 'all' && getCategory(idea) !== categoryFilter) return false;
      if (!term) return true;
      const haystack = [
        idea.title, idea.name, idea.problem_statement, idea.description, idea.expected_outcome, idea.evaluation_criteria,
        getCategory(idea), ...codes, ...getTechnologies(idea).map(techName), ...getFeatures(idea),
      ].filter(Boolean).join(' ').toLowerCase();
      return haystack.includes(term);
    });

    if (sort === 'az') return [...list].sort((a, b) => String(a.title || a.name || '').localeCompare(String(b.title || b.name || '')));
    if (sort === 'easiest') return [...list].sort((a, b) => DIFFICULTY[getDifficulty(a)].order - DIFFICULTY[getDifficulty(b)].order);
    if (sort === 'hardest') return [...list].sort((a, b) => DIFFICULTY[getDifficulty(b)].order - DIFFICULTY[getDifficulty(a)].order);
    return list;
  }, [ideas, search, branchFilter, difficultyFilter, categoryFilter, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredIdeas.length / IDEAS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const startIndex = (currentPage - 1) * IDEAS_PER_PAGE;
  const visibleIdeas = filteredIdeas.slice(startIndex, startIndex + IDEAS_PER_PAGE);

  const createIdeaMutation = useMutation({
    mutationFn: async (payload) => {
      if (typeof api.createIdea === 'function') return api.createIdea(payload);
      if (typeof api.addIdea === 'function') return api.addIdea(payload);
      throw new Error('api.createIdea is not configured');
    },
    onSuccess: async () => {
      setServerTitleError('');
      toast.success('Project idea added');
      setAddOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['ideas'] });
    },
    onError: (e) => {
      const titleMsg = Array.isArray(e?.fieldErrors?.title) ? e.fieldErrors.title[0] : '';
      if (titleMsg) setServerTitleError(titleMsg);
      toast.error(titleMsg || e?.message || 'Could not add project idea');
    },
  });

  const deleteIdeaMutation = useMutation({
    mutationFn: async (idea) => {
      if (!isIdeaAuthor(idea, currentUserId)) throw new Error('Only the author can delete this idea.');
      if (typeof api.deleteIdea === 'function') return api.deleteIdea(idea.id);
      if (typeof api.removeIdea === 'function') return api.removeIdea(idea.id);
      throw new Error('api.deleteIdea is not configured');
    },
    onSuccess: async () => {
      toast.success('Project idea deleted');
      setIdeaToDelete(null);
      await queryClient.invalidateQueries({ queryKey: ['ideas'] });
    },
    onError: (e) => toast.error(e?.message || 'Could not delete project idea'),
  });

  const useIdeaMutation = useMutation({
    mutationFn: (ideaId) => api.useIdea(ideaId),
    onSuccess: (response) => {
      toast.success('Project created from idea');
      setInspectedIdea(null);
      setNewProjectModalOpen(false);
      navigate(response?.project?.id ? `/app/projects/${response.project.id}/setup` : '/app/projects');
    },
    onError: (e) => toast.error(e?.message || 'Could not use this idea'),
  });

  const poolForRandom = filteredIdeas.length ? filteredIdeas : ideas;

  function handleUseRandomIdea() {
    if (!poolForRandom.length || useIdeaMutation.isPending) return;
    const pick = poolForRandom[Math.floor(Math.random() * poolForRandom.length)];
    if (!pick?.id) {
      toast.error('Selected random idea has no ID');
      return;
    }
    toast.info(`Picked: ${pick.title || pick.name || 'Random idea'}`);
    useIdeaMutation.mutate(pick.id);
  }

  const hasFilters = Boolean(safeTrim(search)) || branchFilter !== 'ALL' || difficultyFilter !== 'all' || categoryFilter !== 'all' || sort !== 'default';
  const clearFilters = () => { setPage(1); setSearch(''); setBranchFilter('ALL'); setDifficultyFilter('all'); setCategoryFilter('all'); setSort('default'); };
  const anyBusy = useIdeaMutation.isPending || deleteIdeaMutation.isPending;

  return (
    <div ref={pageRef} className="ideas-page w-full min-w-0 space-y-3 pb-8 sm:space-y-3.5">
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Project ideas', icon: Lightbulb }]} />
      </div>

      <section className={cn(card, 'p-4 sm:px-5 sm:py-4')}>
        <div className="flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className={cn(iconBox, 'h-12 w-12', TONES.violet)}><FolderKanban size={22} /></span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">Project ideas</h1>
              <p className={cn('text-sm leading-5', muted)}>Department-wise research & capstone catalog across 11 engineering branches.</p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <button type="button" onClick={() => refetch()} disabled={isFetching} className={secondaryButton}>
              <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
              {isFetching ? 'Refreshing…' : 'Refresh'}
            </button>
            <button type="button" onClick={() => { setServerTitleError(''); setAddOpen(true); }} className={secondaryButton}>
              <Plus size={15} /> Add idea
            </button>
            <button type="button" onClick={() => setNewProjectModalOpen(true)} className={cn(primaryButton, 'col-span-2 sm:col-span-1')}>
              <Plus size={15} /> New project
            </button>
          </div>
        </div>

        <div className="no-scrollbar mt-3.5 flex gap-1.5 overflow-x-auto pb-0.5">
          {['ALL', ...DEPARTMENTS.map((d) => d.code)].map((code) => {
            const active = branchFilter === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => { setBranchFilter(code); setPage(1); }}
                className={cn(
                  'shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition',
                  active
                    ? 'border-[#3D5875] bg-[#3D5875] text-white dark:border-sky-400 dark:bg-sky-500/20 dark:text-sky-200'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
                )}
              >
                {code === 'ALL' ? 'All branches' : code}
              </button>
            );
          })}
        </div>
      </section>

      <SummaryStrip stats={stats} loading={isLoading && !data} selected={difficultyFilter} onSelect={(v) => { setDifficultyFilter(v); setPage(1); }} />

      {isError && (
        <div className={cn(card, 'flex items-start gap-3 p-4 text-sm')}>
          <span className={cn(iconBox, 'h-9 w-9', TONES.red)}><AlertCircle size={17} /></span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-zinc-900 dark:text-white">Unable to load project ideas</p>
            <p className={cn('mt-1', muted)}>{error?.message || 'Backend server on port 4000 is unreachable.'}</p>
          </div>
        </div>
      )}

      <section className={cn(card, 'space-y-3 p-3.5')}>
        <div className="ideas-filter-row grid items-center gap-2">
          <IconInput icon={Search} colorClass={ICON.sky} filled={Boolean(safeTrim(search))}>
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search branches, titles, tools, outcomes…"
              className="ideas-search min-h-10 w-full min-w-0 flex-1 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500 dark:text-white"
            />
            {search && <button type="button" onClick={() => { setSearch(''); setPage(1); }} aria-label="Clear search"><X size={15} /></button>}
          </IconInput>

          <div className="flex items-center gap-2">
            {hasFilters && <button type="button" onClick={clearFilters} className={cn(secondaryButton, 'hidden sm:inline-flex')}><X size={14} /> Clear</button>}
            <button type="button" onClick={() => setFilterOpen((v) => !v)} className={secondaryButton}><Filter size={15} className={hasFilters ? ICON.sky : muted} /> Filter</button>
          </div>
        </div>

        {filterOpen && (
          <div className="ideas-filter-fields grid gap-2.5 rounded-[24px] border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-800/40">
            <IconInput icon={GraduationCap} colorClass={ICON.sky} filled={branchFilter !== 'ALL'}>
              <select value={branchFilter} onChange={(e) => { setBranchFilter(e.target.value); setPage(1); }} className="rf-clean-textarea min-h-10 w-full min-w-0 flex-1 bg-transparent text-sm text-zinc-950 dark:text-white">
                <option value="ALL">All branches (11)</option>
                {DEPARTMENTS.map((d) => <option key={d.id} value={d.code}>{d.code} — {d.name}</option>)}
              </select>
            </IconInput>
            <IconInput icon={Layers} colorClass={ICON.amber} filled={categoryFilter !== 'all'}>
              <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} className="rf-clean-textarea min-h-10 w-full min-w-0 flex-1 bg-transparent text-sm text-zinc-950 dark:text-white">
                <option value="all">All domains</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </IconInput>
            <IconInput icon={Target} colorClass={ICON.violet} filled={sort !== 'default'}>
              <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="rf-clean-textarea min-h-10 w-full min-w-0 flex-1 bg-transparent text-sm text-zinc-950 dark:text-white">
                <option value="default">Default order</option>
                <option value="az">Title A–Z</option>
                <option value="easiest">Easiest first</option>
                <option value="hardest">Hardest first</option>
              </select>
            </IconInput>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className={cn(iconBox, 'h-9 w-9', TONES.emerald)}><BookOpen size={17} /></span>
          <div>
            <h2 ref={ideasHeadingRef} tabIndex={-1} className="text-lg font-semibold text-zinc-900 dark:text-white">Explore ideas</h2>
            <p className={cn('text-sm', muted)}>
              {isLoading ? 'Loading…' : `${filteredIdeas.length} of ${ideas.length} ideas · ${branchFilter === 'ALL' ? 'All branches' : branchFilter}`}
            </p>
          </div>
        </div>

        {visibleIdeas.length === 0 && !isLoading ? (
          <div className={cn(card, 'border-dashed px-5 py-14 text-center')}>
            <h3 className="font-semibold text-zinc-900 dark:text-white">No matching ideas</h3>
            <div className="mt-4 flex justify-center gap-2">
              {hasFilters && <button type="button" onClick={clearFilters} className={secondaryButton}>Clear filters</button>}
              <button type="button" onClick={() => setAddOpen(true)} className={primaryButton}>Add idea</button>
            </div>
          </div>
        ) : (
          <div className="ideas-grid grid gap-3 sm:gap-4">
            {visibleIdeas.map((idea, i) => (
              <IdeaCard
                key={idea.id ?? `${idea.title}-${startIndex + i}`}
                idea={idea}
                onInspect={(item) => setInspectedIdea(item)}
                canDelete={isIdeaAuthor(idea, currentUserId)}
                onDelete={(item) => setIdeaToDelete(item)}
                onUse={(item) => item.id && !anyBusy && useIdeaMutation.mutate(item.id)}
                busy={anyBusy}
                isUsing={useIdeaMutation.isPending && useIdeaMutation.variables === idea.id}
                isDeleting={deleteIdeaMutation.isPending && deleteIdeaMutation.variables?.id === idea.id}
              />
            ))}
          </div>
        )}

        {pageCount > 1 && (
          <nav className="flex items-center justify-between">
            <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className={secondaryButton}><ArrowLeft size={15} /> Previous</button>
            <span className={cn('text-sm', muted)}>Page {currentPage} of {pageCount}</span>
            <button type="button" onClick={() => setPage((p) => Math.min(pageCount, p + 1))} disabled={currentPage === pageCount} className={secondaryButton}>Next <ArrowRight size={15} /></button>
          </nav>
        )}
      </section>

      <NewProjectChoiceModal
        open={newProjectModalOpen}
        ideasCount={poolForRandom.length}
        isUsingRandom={useIdeaMutation.isPending}
        onClose={() => !useIdeaMutation.isPending && setNewProjectModalOpen(false)}
        onUseRandom={handleUseRandomIdea}
        onContinueBlank={() => {
          setNewProjectModalOpen(false);
          navigate('/app/projects/new');
        }}
      />

      <IdeaDetailsModal
        idea={inspectedIdea}
        onClose={() => setInspectedIdea(null)}
        onUse={(item) => item.id && !anyBusy && useIdeaMutation.mutate(item.id)}
        busy={anyBusy}
        isUsing={useIdeaMutation.isPending && useIdeaMutation.variables === inspectedIdea?.id}
      />

      <AddIdeaModal
        open={addOpen}
        categories={categories}
        serverTitleError={serverTitleError}
        onClearTitleError={() => setServerTitleError('')}
        onClose={() => !createIdeaMutation.isPending && setAddOpen(false)}
        isSubmitting={createIdeaMutation.isPending}
        onSubmit={(payload, resetForm) => createIdeaMutation.mutate(payload, { onSuccess: resetForm })}
      />

      <DeleteIdeaModal
        idea={ideaToDelete}
        onClose={() => !deleteIdeaMutation.isPending && setIdeaToDelete(null)}
        isDeleting={deleteIdeaMutation.isPending}
        onConfirm={(item) => deleteIdeaMutation.mutate(item)}
      />
    </div>
  );
}