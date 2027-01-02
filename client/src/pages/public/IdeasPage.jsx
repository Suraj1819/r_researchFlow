import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';
import { cn } from '../../lib/utils';
import StudentGroupBreadcrumb from '../student/StudentGroupBreadcrumb';
import RunningRabbit, { RabbitRefreshButton } from '../../components/ui/RunningRabbit';

const IDEA_ICON_BASE = '/researchFlowIcons';

function solidIcon(file, path, rule = 'evenodd', accent = '') {
  return function SolidIcon({size = 16, className, style, ...props}) {
    const [status, setStatus] = useState('loading');
    const url = IDEA_ICON_BASE + '/' + file;
    return (
      <span {...props} aria-hidden="true" className={cn('rf-idea-glyph shrink-0',className)}
        style={{display:'inline-grid',width:size,height:size,gridTemplate:'100% / 100%',verticalAlign:'middle',...style}}>
        {status !== 'error' && <img src={url} alt="" draggable={false} width={size} height={size}
          onLoad={() => setStatus('loaded')} onError={() => setStatus('error')}
          style={{gridArea:'1 / 1',width:'100%',height:'100%',opacity:0,pointerEvents:'none'}} />}
        {status === 'loaded' ? <span style={{gridArea:'1 / 1',width:'100%',height:'100%',backgroundColor:'currentColor',
          mask: 'url("' + url + '") center / contain no-repeat', WebkitMask: 'url("' + url + '") center / contain no-repeat',transform:'scale(1.10)'}}/>
          : <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{gridArea:'1 / 1'}}><path d={path} fillRule={rule} clipRule={rule}/>{accent && <path d={accent} fillRule="evenodd" clipRule="evenodd" opacity=".48"/>}</svg>}
      </span>
    );
  };
}


const AlertCircle = solidIcon('rf-alert.png', 'M12 2.1a9.9 9.9 0 1 0 0 19.8 9.9 9.9 0 0 0 0-19.8Zm-1.4 5.8a1.4 1.4 0 1 1 2.8 0v4.7a1.4 1.4 0 0 1-2.8 0Zm1.4 7.1a1.45 1.45 0 1 1 0 2.9 1.45 1.45 0 0 1 0-2.9Z', 'evenodd', '');
const ArrowRight = solidIcon('rf-arrow-right.png', 'M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z', 'evenodd');
const BookOpen = solidIcon('rf-book-open.png', 'M2.3 4.3c3.7-1.2 6.6-.4 8.65 1.35v14.1C8.5 18.1 5.7 17.8 2.3 18.8Zm19.4 0c-3.7-1.2-6.6-.4-8.65 1.35v14.1c2.45-1.65 5.25-1.95 8.65-.95ZM4.5 7.75v1.4c1.65-.23 3.12.01 4.25.65V8.3c-1.35-.6-2.77-.77-4.25-.55Zm10.75.55v1.5c1.13-.64 2.6-.88 4.25-.65v-1.4c-1.48-.22-2.9-.05-4.25.55Z', 'evenodd', 'M2.3 20.3c3.4-1.05 6.2-.7 9.7 1.4 3.5-2.1 6.3-2.45 9.7-1.4V22c-3.5-1-6.3-.7-9.7 1.1C8.6 21.3 5.8 21 2.3 22Z');
const Check = solidIcon('rf-check.png', 'M20.6 5.5a1.55 1.55 0 0 1 .1 2.2L10.3 19a1.55 1.55 0 0 1-2.25.05L3.3 14.3a1.55 1.55 0 1 1 2.2-2.2l3.6 3.6 9.3-10.1a1.55 1.55 0 0 1 2.2-.1Z', 'evenodd', '');
const Clock = solidIcon('rf-clock.png', 'M12 3.2a8.8 8.8 0 1 0 8.8 8.8A8.81 8.81 0 0 0 12 3.2Zm0 2.6a6.2 6.2 0 1 1 0 12.4 6.2 6.2 0 0 1 0-12.4Zm-1.3 1.1a1.3 1.3 0 0 1 2.6 0v4.45l3.15 2a1.3 1.3 0 0 1-1.39 2.2L11.3 13.2a1.3 1.3 0 0 1-.6-1.1Z', 'evenodd', 'M12 1a11 11 0 0 1 11 11h-2.1A8.9 8.9 0 0 0 12 3.1Z');
const Copy = solidIcon('rf-copy.png', 'M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z', 'evenodd');
const Eye = solidIcon('rf-eye.png', 'M12 4.75c4.9 0 8.7 3.05 10.4 6.55a1.6 1.6 0 0 1 0 1.4c-1.7 3.5-5.5 6.55-10.4 6.55S3.3 16.2 1.6 12.7a1.6 1.6 0 0 1 0-1.4C3.3 7.8 7.1 4.75 12 4.75Zm0 3.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z');
const FileText = solidIcon('rf-file.png', 'M5 2h9l5 5v15H5Zm9 2v4h4ZM9 11l-3 3 3 3 1-1.2L8.2 14l1.8-1.8Zm6 0-1 1.2 1.8 1.8-1.8 1.8 1 1.2 3-3Z', 'evenodd');
const Filter = solidIcon('rf-sliders.png', 'M3 5.6h4.8v2.2H3a1.1 1.1 0 0 1 0-2.2Zm10.4 0H21a1.1 1.1 0 0 1 0 2.2h-7.6ZM3 11h10.8v2.2H3A1.1 1.1 0 0 1 3 11Zm16.4 0H21a1.1 1.1 0 0 1 0 2.2h-1.6ZM3 16.4h3.3v2.2H3a1.1 1.1 0 0 1 0-2.2Zm8.9 0H21a1.1 1.1 0 0 1 0 2.2h-9.1Z', 'evenodd', 'M10.6 3.7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm6 5.4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm-7.5 5.4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z');
const FolderKanban = solidIcon('rf-projects.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z', 'evenodd', '');
const GraduationCap = solidIcon('rf-graduation-cap.png', 'M12 2.8 23 7.9 12 13 2.9 8.8v5.8a1.05 1.05 0 0 1-2.1 0V8.2L0 7.9ZM6 12.3l6 2.8 6-2.8v4.1c0 2.15-2.7 4.15-6 4.15s-6-2-6-4.15Z', 'evenodd', 'M12 13l6-2.8v2.1l-6 2.8-6-2.8v-2.1Z');
const Layers = solidIcon('rf-layers.png', 'M12 2.3 22 7.1 12 12 2 7.1ZM2 15.1l10 5 10-5v2.6l-10 5-10-5Z', 'evenodd', 'M2 9.8l10 5 10-5v2.6l-10 5-10-5Z');
const Lightbulb = solidIcon('rf-project-ideas.png', 'M12 2a7 7 0 0 0-4.38 12.46c.64.52 1.11 1.21 1.28 2.04h6.2c.17-.83.64-1.52 1.28-2.04A7 7 0 0 0 12 2ZM9 18h6a1.05 1.05 0 0 1 0 2.1H9A1.05 1.05 0 1 1 9 18Zm1.4 3.1h3.2a.8.8 0 0 1 0 1.6h-3.2a.8.8 0 0 1 0-1.6Z', 'evenodd');
const Loader2 = solidIcon('rf-loader.png', 'M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z', 'evenodd', '');
const RefreshCw = solidIcon('rf-refresh.png', 'M12 2.8a9.2 9.2 0 0 1 7.1 3.3V3.8h2.7v7h-7V8.1h2.8A6.5 6.5 0 0 0 5.6 10.5H2.85A9.2 9.2 0 0 1 12 2.8ZM21.15 13.5A9.2 9.2 0 0 1 4.9 17.9v2.3H2.2v-7h7v2.7H6.4a6.5 6.5 0 0 0 12-2.4Z', 'evenodd', '');
const Search = solidIcon('rf-search.png', 'M10.3 2.2a8.1 8.1 0 1 0 4.9 14.56l4.7 4.7a1.4 1.4 0 0 0 1.98-1.98l-4.7-4.7A8.1 8.1 0 0 0 10.3 2.2Zm0 3a5.1 5.1 0 1 1 0 10.2 5.1 5.1 0 0 1 0-10.2Z', 'evenodd', '');
const Sparkles = solidIcon('rf-sparkles.png', 'M12 2l2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7ZM20 2l.7 2.3L23 5l-2.3.7L20 8l-.7-2.3L17 5l2.3-.7Z', 'evenodd');
const Trash2 = solidIcon('rf-trash.png', 'M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z', 'evenodd', '');
const X = solidIcon('rf-close.png', 'M5.2 3.5 12 10.3l6.8-6.8 1.7 1.7L13.7 12l6.8 6.8-1.7 1.7-6.8-6.8-6.8 6.8-1.7-1.7 6.8-6.8-6.8-6.8Z', 'evenodd', '');
const ProjectNew = solidIcon('rf-project-new.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm7 6.25a1 1 0 0 1 1 1v1.75h1.75a1 1 0 1 1 0 2H13v1.75a1 1 0 1 1-2 0V14.5H9.25a1 1 0 1 1 0-2H11v-1.75a1 1 0 0 1 1-1Z', 'evenodd');
const SortIcon = solidIcon('rf-sort.png', 'M6.7 2.2a1.35 1.35 0 0 1 1.35 1.35v13.7l2.25-2.25a1.35 1.35 0 1 1 1.91 1.91l-4.54 4.54a1.35 1.35 0 0 1-1.91 0l-4.54-4.54a1.35 1.35 0 0 1 1.91-1.91l2.22 2.25V3.55A1.35 1.35 0 0 1 6.7 2.2Z', 'evenodd', 'M17.3 21.8a1.35 1.35 0 0 1-1.35-1.35V6.75L13.7 9a1.35 1.35 0 1 1-1.91-1.91l4.54-4.54a1.35 1.35 0 0 1 1.91 0l4.54 4.54A1.35 1.35 0 0 1 20.87 9l-2.22-2.25v13.7a1.35 1.35 0 0 1-1.35 1.35Z');
const CheckCircle = solidIcon('rf-check-circle.png', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.26 7.62-6.1 6.35a1.24 1.24 0 0 1-1.76.02l-2.9-2.9a1.25 1.25 0 0 1 1.77-1.77l1.98 1.99 5.2-5.42a1.25 1.25 0 1 1 1.81 1.73Z', 'evenodd', '');
const Code2 = solidIcon('rf-code.png', 'M7.4 5 1 12l6.4 7 2-2L5 12l4.4-5zm9.2 0-2 2 4.4 5-4.4 5 2 2 6.4-7zM12 4h2.5L12 20H9.5z', 'evenodd');
const Cpu = solidIcon('rf-chip.png', 'M9 2.75a.75.75 0 0 1 .75.75V5h4.5V3.5a.75.75 0 0 1 1.5 0V5h1.5A2.75 2.75 0 0 1 20 7.75V9h1.5a.75.75 0 0 1 0 1.5H20v3h1.5a.75.75 0 0 1 0 1.5H20v1.25A2.75 2.75 0 0 1 17.25 19h-1.5v1.5a.75.75 0 0 1-1.5 0V19h-4.5v1.5a.75.75 0 0 1-1.5 0V19h-1.5A2.75 2.75 0 0 1 4 16.25V15H2.5a.75.75 0 0 1 0-1.5H4v-3H2.5a.75.75 0 0 1 0-1.5H4V7.75A2.75 2.75 0 0 1 6.75 5h1.5V3.5A.75.75 0 0 1 9 2.75Zm.5 6.75a.75.75 0 0 0-.75.75v3.5c0 .41.34.75.75.75h5a.75.75 0 0 0 .75-.75v-3.5a.75.75 0 0 0-.75-.75h-5Z', 'evenodd');
const Plus = solidIcon('rf-add.png', 'M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z', 'evenodd');
const Shuffle = solidIcon('rf-shuffle.png', 'M16.5 3.5 21 7l-4.5 3.5V8.5H15c-1.8 0-3.1.9-4.5 2.7l-1.2 1.6c-1.7 2.2-3.4 3.2-5.8 3.2H3v-2h.5c1.8 0 3-.7 4.3-2.4l1.2-1.6C10.9 7.8 12.6 6.5 15 6.5h1.5V3.5ZM3 7h.5c1.5 0 2.8.6 4 1.8l1.4 1.5-1.3 1.7-1.2-1.3C5.5 9.4 4.6 9 3.5 9H3V7Zm18 10-4.5 3.5v-2H15c-1.5 0-2.8-.6-4-1.8l-1.4-1.5 1.3-1.7 1.2 1.3c.9 1 1.8 1.4 2.9 1.4h1.5v-2.2L21 17Z', 'evenodd');
const Target = solidIcon('rf-difficulty.png', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z', 'evenodd');
const Trophy = solidIcon('rf-trophy.png', 'M6 3.5h12V7a6 6 0 0 1-5.25 5.95V16.5H16a1.5 1.5 0 0 1 1.5 1.5V20h-11v-2A1.5 1.5 0 0 1 8 16.5h3.25v-3.55A6 6 0 0 1 6 7V3.5Zm-2.5 2H5v2.5a3.5 3.5 0 0 1-2.5-3.36V5.5Zm15.5 0h1.5v.14A3.5 3.5 0 0 1 19 8V5.5Z', 'nonzero');
const ChevronDown = solidIcon('rf-chevron-down.png', 'M5.2 8.1a1.4 1.4 0 0 1 1.98 0L12 12.92l4.82-4.82a1.4 1.4 0 1 1 1.98 1.98l-5.81 5.81a1.4 1.4 0 0 1-1.98 0L5.2 10.08a1.4 1.4 0 0 1 0-1.98Z');
const ArrowLeft = ({ className, ...props }) => <ArrowRight {...props} className={cn('rotate-180', className)} />;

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
    .ideas-filter-fields { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  .ideas-page :is(button,a), .rf-modal-backdrop :is(button,a) { -webkit-tap-highlight-color: transparent; }
  .ideas-page :is(button,a):focus:not(:focus-visible), .rf-modal-backdrop :is(button,a):focus:not(:focus-visible) { outline: none; box-shadow: none; }
  .ideas-page :is(button,a):focus-visible, .rf-modal-backdrop :is(button,a):focus-visible { outline: 2px solid #71717a; outline-offset: 2px; }
  .ideas-branch-strip { display:flex; align-items:center; gap:.25rem; overflow-x:auto; overflow-y:hidden; scrollbar-width:none; overscroll-behavior-inline:contain; -webkit-overflow-scrolling:touch; min-width:0; padding:.25rem .5rem; }
  .ideas-branch-strip::-webkit-scrollbar { display:none; }
  .ideas-branch-strip button { flex:0 0 auto; white-space:nowrap; border:0; }
  .ideas-header-actions {
    display:grid; width:100%; min-width:0; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.5rem;
  }
  .ideas-header-actions > button {
    min-width:0; min-height:46px; padding-inline:.65rem; gap:.4rem;
    white-space:nowrap; font-size:.8125rem; font-weight:600;
  }
  .ideas-header-actions .rf-ideas-create { grid-column:1 / -1; background:#f4f6f8; border-color:#e2e7ec; color:#3D5875; }
  .ideas-header-actions .rf-ideas-create:hover { background:#eaf0f5; }
  .ideas-header-actions .rf-ideas-refresh {
    gap:.4rem; background:#fff; border-color:#e1e4e8; color:#3D5875;
    --rf-refresh-eye:#fff;
  }
  .ideas-header-actions .rf-ideas-refresh:hover:not(:disabled) { background:#f6f8fa; border-color:#cdd5dd; }
  .ideas-header-actions .rf-ideas-refresh[aria-busy="true"] { background:#fff; border-color:#d7dfe7; color:#3D5875; }
  .rf-refresh-label { min-width:0; white-space:nowrap; line-height:1.2; font-weight:600; }
  .rf-refresh-glyph { display:inline-flex; flex:0 0 26px; width:26px; height:24px; align-items:center; justify-content:center; }
  .dark .ideas-header-actions .rf-ideas-create { background:#26313c; border-color:#364555; color:#d3e0ec; }
  .dark .ideas-header-actions .rf-ideas-create:hover { background:#2d3c4a; }
  .dark .ideas-header-actions .rf-ideas-refresh { background:#232326; border-color:#3f3f46; color:#c8d8e9; --rf-refresh-eye:#232326; }
  .dark .ideas-header-actions .rf-ideas-refresh:hover:not(:disabled) { background:#2c2c30; border-color:#52525b; }
  .dark .ideas-header-actions .rf-ideas-refresh[aria-busy="true"] { background:#232326; border-color:#455365; color:#c8d8e9; }
  @container ideas-page (min-width: 50rem) {
    .ideas-header-actions { display:flex; width:auto; flex-wrap:wrap; align-items:center; }
    .ideas-header-actions > button { min-height:44px; padding-inline:1rem; font-size:.875rem; }
    .ideas-header-actions .rf-ideas-refresh { min-width:140px; }
  }
  @container ideas-page (max-width: 18rem) {
    .ideas-header-actions > button { gap:.25rem; padding-inline:.4rem; font-size:.75rem; }
    .ideas-header-actions .rf-ideas-refresh { gap:.2rem; padding-inline:.25rem; }
    .rf-refresh-glyph { flex-basis:22px; width:22px; }
    .rf-refresh-glyph > span { transform:scale(.85); }
    .rf-refresh-label { font-size:.6875rem; }
  }
  .idea-card { container: idea-card / inline-size; }
  .idea-card .idea-fact { display:grid; grid-template-columns:minmax(0,auto) minmax(0,1fr); gap:.75rem; align-items:center; }
  .idea-card .idea-fact > :last-child { text-align:right; min-width:0; overflow-wrap:anywhere; }
  @container idea-card (max-width: 15rem) { .idea-actions { grid-template-columns:1fr; } }
  .ideas-page .rf-ideas-refreshing:disabled { opacity:1; cursor:wait; }
  .ideas-page .ideas-search:focus-visible { outline:none; }
  @media (prefers-reduced-motion: reduce) { .ideas-page *, .rf-modal-backdrop * { animation-duration:.01ms !important; transition-duration:.01ms !important; } }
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

  /* Floating dropdown: fixed portal above the content, independent of layout and modal clipping. */
  .rf-idea-select { width:100%; min-width:0; max-width:100%; align-self:start; }
  .rf-idea-select-trigger {
    display:flex; align-items:center; gap:.65rem; width:100%; min-width:0;
    min-height:44px; border:1px solid #e4e4e7; border-radius:999px;
    padding:.625rem .875rem; background:#fafafa; color:#18181b;
    font:inherit; font-size:.875rem; text-align:left; cursor:pointer;
  }
  .rf-idea-select-trigger:hover { background:#f4f4f5; }
  .rf-idea-select-trigger[aria-expanded="true"] { border-color:#a1a1aa; background:#fff; }
  .rf-idea-select-trigger:focus-visible { outline:2px solid #71717a; outline-offset:2px; }
  .rf-idea-select-value { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .rf-idea-select-chevron { color:#71717a; transition:transform .18s ease; }
  .rf-idea-select-trigger[aria-expanded="true"] .rf-idea-select-chevron { transform:rotate(180deg); }
  .rf-idea-select-list {
    position:fixed; z-index:10020; display:block; box-sizing:border-box; min-width:0;
    max-height:280px; padding:.25rem; visibility:hidden;
    box-shadow:0 14px 38px -12px rgb(15 23 42 / .28), 0 3px 8px rgb(15 23 42 / .07);
    overflow-y:auto; overflow-x:hidden; overscroll-behavior:contain;
    scrollbar-width:thin; border:1px solid #e4e4e7; border-radius:20px; background:#fff;
  }
  .rf-idea-select-option {
    display:flex; width:100%; min-width:0; align-items:center; gap:.5rem;
    min-height:42px; padding:.625rem .75rem; border-radius:15px; color:#3f3f46;
    font-size:.8125rem; line-height:1.4; text-align:left; cursor:pointer;
  }
  .rf-idea-select-option > :first-child { flex:1; min-width:0; overflow-wrap:anywhere; white-space:normal; }
  .rf-idea-select-option[data-active="true"] { background:#f4f4f5; }
  .rf-idea-select-option[aria-selected="true"] { color:#3D5875; background:#edf2f6; font-weight:600; }
  .dark .rf-idea-select-trigger { border-color:#3f3f46; background:#27272a; color:#f4f4f5; }
  .dark .rf-idea-select-trigger:hover, .dark .rf-idea-select-trigger[aria-expanded="true"] { background:#27272a; border-color:#71717a; }
  .dark .rf-idea-select-chevron { color:#a1a1aa; }
  .dark .rf-idea-select-list, .rf-idea-select-dark { background:#18181b; border-color:#3f3f46; box-shadow:0 14px 38px -12px rgb(0 0 0 / .7); }
  .dark .rf-idea-select-option, .rf-idea-select-dark .rf-idea-select-option { color:#e4e4e7; }
  .dark .rf-idea-select-option[data-active="true"], .rf-idea-select-dark .rf-idea-select-option[data-active="true"] { background:#27272a; }
  .dark .rf-idea-select-option[aria-selected="true"], .rf-idea-select-dark .rf-idea-select-option[aria-selected="true"] { color:#bfdbfe; background:#293b4d; }
  .rf-idea-select-option:hover:not([aria-selected="true"]) { background:#f4f4f5; }
  .dark .rf-idea-select-option:hover:not([aria-selected="true"]), .rf-idea-select-dark .rf-idea-select-option:hover:not([aria-selected="true"]) { background:#27272a; }

  /* Same ResearchFlow visual system as Projects, Groups and Meeting Room. */
  .ideas-page {--rf-idea-surface:#fff;--rf-idea-card:#fff;--rf-idea-shadow:0 2px 12px rgba(24,24,27,.065),0 1px 3px rgba(24,24,27,.035);}
  .dark .ideas-page {--rf-idea-surface:#18181b;--rf-idea-card:#222225;--rf-idea-shadow:none;}
  .ideas-page .rf-idea-surface, .rf-modal-backdrop .rf-idea-surface {
    border:0!important;box-shadow:none;border-radius:36px;
  }
  .ideas-page .rf-idea-surface {background:var(--rf-idea-surface);}
  .ideas-page :is(.idea-card,.idea-list-row) {
    border:0!important;background:var(--rf-idea-card);box-shadow:var(--rf-idea-shadow)!important;border-radius:36px;
    animation:rfIdeaCardIn .26s ease-out both;
  }
  .ideas-page .idea-list-row {animation-name:rfIdeaListIn;}
  .ideas-page .ideas-grid {gap:16px;align-items:stretch;}
  .ideas-page .ideas-list {display:flex;flex-direction:column;gap:12px;}
  .ideas-page .idea-list-row {display:grid;grid-template-columns:minmax(0,1fr);align-items:center;gap:10px;padding:14px 18px;}
  .ideas-page .idea-list-meta {display:flex;flex-wrap:wrap;align-items:center;gap:7px 12px;min-width:0;}
  .ideas-page .idea-list-actions {display:flex;flex-wrap:wrap;gap:6px;align-items:center;}
  @container ideas-page (min-width:59rem) {
    .ideas-page .idea-list-row {grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) auto;gap:16px;}
    .ideas-page .idea-list-actions {justify-content:flex-end;}
  }
  .ideas-page .idea-card .idea-actions {border-top:1px solid #f0f0f1;margin-top:auto;padding-top:12px;}
  .dark .ideas-page .idea-card .idea-actions {border-color:#303035;}
  .ideas-page .idea-expected {border:0;background:transparent;padding:0;}
  .ideas-page .idea-results-tools {display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}
  .ideas-page .idea-view-switch {display:inline-flex;align-items:center;gap:3px;padding:4px;border-radius:9999px;background:#f4f4f5;flex-shrink:0;}
  .dark .ideas-page .idea-view-switch {background:#27272a;}
  .ideas-page .idea-view-switch button {display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:33px;padding:7px 12px;color:#71717a;font-size:12px;font-weight:600;white-space:nowrap;border-radius:9999px;transition:background-color .18s,color .18s;}
  .dark .ideas-page .idea-view-switch button {color:#a1a1aa;}
  .ideas-page .idea-view-switch button[aria-pressed=true] {background:#fff;color:#18181b;}
  .dark .ideas-page .idea-view-switch button[aria-pressed=true] {background:#18181b;color:#fafafa;}
  .ideas-page .idea-pager {display:flex;justify-content:center;flex-wrap:wrap;gap:8px;padding:6px 0 14px;}
  .ideas-page .idea-pager button {min-width:130px;}
  .ideas-page .idea-pager-icon {display:inline-flex;width:26px;flex:none;height:20px;align-items:center;justify-content:center;}
  .ideas-page .idea-loading-panel {display:flex;min-height:220px;flex-direction:column;align-items:center;justify-content:center;gap:12px;}
  .ideas-page .rf-idea-control,.rf-modal-backdrop .rf-idea-control {border:0;box-shadow:none;min-height:40px;border-radius:9999px;font-weight:600;}
  .ideas-page .rf-idea-control[aria-busy=true],.rf-modal-backdrop .rf-idea-control[aria-busy=true] {opacity:1;cursor:wait;}
  .ideas-page .rf-rabbit-mascot,.rf-modal-backdrop .rf-rabbit-mascot {color:#71717a!important;}
  .dark .ideas-page .rf-rabbit-mascot,.dark .rf-modal-backdrop .rf-rabbit-mascot {color:#a1a1aa!important;}
  .ideas-page .rf-idea-danger .rf-rabbit-mascot,.rf-modal-backdrop .rf-idea-danger .rf-rabbit-mascot {color:#be123c!important;}
  .dark .ideas-page .rf-idea-danger .rf-rabbit-mascot,.dark .rf-modal-backdrop .rf-idea-danger .rf-rabbit-mascot {color:#fda4af!important;}
  .ideas-page .ideas-header-actions .rf-ideas-refresh,.ideas-page .ideas-header-actions .rf-ideas-create {background:#f4f4f5;border:0;color:#3f3f46;}
  .dark .ideas-page .ideas-header-actions .rf-ideas-refresh,.dark .ideas-page .ideas-header-actions .rf-ideas-create {background:#27272a;border:0;color:#e4e4e7;}
  .ideas-page .ideas-branch-strip,.ideas-page .ideas-summary {border:0;box-shadow:none;background:var(--rf-idea-surface);}
  .ideas-page .ideas-filter-fields {border:0;background:transparent;padding:4px 0;animation:rfIdeaListIn .24s ease-out;}
  .rf-modal-backdrop .rf-modal-panel {border:0;}
  @keyframes rfIdeaCardIn {from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
  @keyframes rfIdeaListIn {from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
  @media(max-width:767px) {
    .ideas-page :is(.rf-idea-surface,.idea-card,.idea-list-row) {border-radius:30px;}
    .ideas-page .idea-list-row {padding:12px;}
    .ideas-page .idea-list-actions > button {flex:1 1 auto;}
    .ideas-page .idea-view-switch button {padding:7px 9px;}
    .ideas-page .ideas-grid {gap:12px;}
  }
  @media(prefers-reduced-motion:reduce) {
    .ideas-page :is(.idea-card,.idea-list-row,.ideas-filter-fields) {animation:none!important;}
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
  'rf-idea-surface min-w-0 bg-white dark:bg-zinc-900';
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

const IDEAS_PAGE_SIZE = { list:6, cards:3 };

const primaryButton =
  'rf-idea-control inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-sky-50 px-4 text-sm font-semibold text-sky-700 transition-colors hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-500/20 sm:px-5';
const secondaryButton =
  'rf-idea-control inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-zinc-100 px-3.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200/70 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 sm:px-4';
const dangerButton =
  'rf-idea-control rf-idea-danger inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-rose-50 px-4 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20';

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


// A fully controlled, keyboard-accessible select, rendered as a viewport-clamped overlay.
function IdeaSelect({ icon: FieldIcon, colorClass = ICON.sky, filled = false, label, value, onChange, options }) {
  const id = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = options.findIndex((option) => option.value === value);
  const activeIndex = Math.min(Math.max(0, active), Math.max(0, options.length - 1));

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!rootRef.current?.contains(event.target) && !listRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  // The popup is portaled out of the container, so it never expands the filter grid.
  // Prefer upward placement when it fits, and flip when the screen edge requires it.
  useLayoutEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const list = listRef.current;
    if (!trigger || !list) return;
    let frame = 0;

    function positionPopup() {
      const rect = trigger.getBoundingClientRect();
      const viewport = window.visualViewport;
      const leftEdge = viewport?.offsetLeft || 0;
      const topEdge = viewport?.offsetTop || 0;
      const viewportWidth = viewport?.width || document.documentElement.clientWidth;
      const viewportHeight = viewport?.height || document.documentElement.clientHeight;
      const edge = 8;
      const gap = 7;
      const rightEdge = leftEdge + viewportWidth;
      const bottomEdge = topEdge + viewportHeight;
      if (rect.bottom <= topEdge || rect.top >= bottomEdge || rect.right <= leftEdge || rect.left >= rightEdge) {
        setOpen(false);
        return;
      }

      const width = Math.min(rect.width, Math.max(1, viewportWidth - edge * 2));
      const left = Math.max(leftEdge + edge, Math.min(rect.left, rightEdge - edge - width));
      const above = Math.max(0, rect.top - topEdge - edge - gap);
      const below = Math.max(0, bottomEdge - rect.bottom - edge - gap);
      list.style.width = width + 'px';
      list.style.maxHeight = '280px';
      const naturalHeight = list.scrollHeight + 2;
      const desired = Math.min(naturalHeight, 280);
      const upward = above >= desired || above >= below;
      const room = upward ? above : below;
      if (room < 32) {
        setOpen(false);
        return;
      }
      list.style.maxHeight = Math.min(desired, room) + 'px';
      const height = list.getBoundingClientRect().height;
      list.style.left = left + 'px';
      list.style.top = (upward ? rect.top - gap - height : rect.bottom + gap) + 'px';
      list.style.visibility = 'visible';
      list.classList.toggle('rf-idea-select-dark', Boolean(trigger.closest('.dark')));
      list.dataset.placement = upward ? 'top' : 'bottom';
    }

    function schedule(event) {
      if (event?.type === 'scroll' && event.target instanceof Node && list.contains(event.target)) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(positionPopup);
    }
    positionPopup();
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, true);
    window.visualViewport?.addEventListener('resize', schedule);
    window.visualViewport?.addEventListener('scroll', schedule);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    observer?.observe(trigger);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule, true);
      window.visualViewport?.removeEventListener('resize', schedule);
      window.visualViewport?.removeEventListener('scroll', schedule);
      observer?.disconnect();
    };
  }, [open, options.length]);

  useLayoutEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const row = list?.children[activeIndex];
    if (!row || !list) return;
    const parentRect = list.getBoundingClientRect();
    const rect = row.getBoundingClientRect();
    if (rect.top < parentRect.top + 4) list.scrollTop -= parentRect.top + 4 - rect.top;
    else if (rect.bottom > parentRect.bottom - 4) list.scrollTop += rect.bottom - parentRect.bottom + 4;
  }, [open, activeIndex]);

  function showList(index = Math.max(0, selected)) {
    if (!options.length) return;
    setActive(index);
    setOpen(true);
  }
  function choose(index) {
    if (!options[index]) return;
    onChange(options[index].value);
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }
  function onKeyDown(event) {
    const { key } = event;
    if (key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    } else if (key === 'Tab') {
      setOpen(false);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open) choose(activeIndex);
      else showList();
    } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
      event.preventDefault();
      if (key === 'Home') showList(0);
      else if (key === 'End') showList(options.length - 1);
      else if (!open) showList();
      else setActive((i) => Math.max(0, Math.min(options.length - 1, i + (key === 'ArrowDown' ? 1 : -1))));
    } else if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const next = options.findIndex((option, i) => i > (open ? activeIndex : selected) && option.label.toLowerCase().startsWith(key.toLowerCase()));
      const first = next >= 0 ? next : options.findIndex((option) => option.label.toLowerCase().startsWith(key.toLowerCase()));
      if (first >= 0) { event.preventDefault(); showList(first); }
    }
  }

  return (
    <div ref={rootRef} className="rf-idea-select">
      <button ref={triggerRef} type="button" role="combobox" aria-label={label}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined}
        aria-activedescendant={open && options.length ? id + '-' + activeIndex : undefined}
        className="rf-idea-select-trigger"
        onClick={() => open ? setOpen(false) : showList()}
        onKeyDown={onKeyDown}
        onBlur={(event) => { if (event.relatedTarget && !rootRef.current?.contains(event.relatedTarget) && !listRef.current?.contains(event.relatedTarget)) setOpen(false); }}
      >
        {FieldIcon && <FieldIcon size={16} className={cn('shrink-0', iconToneClass(filled, colorClass))} />}
        <span className="rf-idea-select-value" title={options[selected]?.label}>{options[selected]?.label || label}</span>
        <ChevronDown size={14} className="rf-idea-select-chevron" />
      </button>
      {open && typeof document !== 'undefined' && createPortal(
        <div ref={listRef} id={id} role="listbox" aria-label={label} className="rf-idea-select-list">
          {options.map((option, index) => (
            <div key={option.value} id={id + '-' + index} role="option"
              aria-selected={option.value === value} data-active={index === activeIndex}
              className="rf-idea-select-option"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
            >
              <span>{option.label}</span>
              {option.value === value && <Check size={15} className="shrink-0" />}
            </div>
          ))}
        </div>, document.body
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
    ['easy', 'Easy', stats.easy, Target, 'emerald'],
    ['medium', 'Intermediate', stats.medium, Target, 'sky'],
    ['hard', 'Hard', stats.hard, Target, 'amber'],
    ['advanced', 'Advanced', stats.advanced, Target, 'violet'],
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
                )}
              >
                <MetricIcon size={17} className={loading || !value ? 'text-zinc-400' : ICON[tone]} />
                <span className={cn('whitespace-nowrap text-sm', selected === id ? 'font-semibold text-[#3D5875] dark:text-sky-300' : cn('font-medium', loading || !value ? muted : 'text-zinc-900 dark:text-white'))}>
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

function legacyCopyText(text) {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return false;
  const previous = document.activeElement;
  const selection = document.getSelection();
  const ranges = [];
  if (selection) {
    for (let i = 0; i < selection.rangeCount; i++) ranges.push(selection.getRangeAt(i).cloneRange());
  }
  const input = document.createElement('textarea');
  input.value = text;
  input.readOnly = true;
  input.setAttribute('aria-hidden', 'true');
  input.style.cssText = 'position:fixed;top:0;left:-9999px;width:1px;height:1px;opacity:0;font-size:16px;';
  document.body.appendChild(input);
  try {
    input.focus({ preventScroll: true });
    input.select();
    input.setSelectionRange(0, text.length);
    return document.execCommand('copy') === true;
  } catch {
    return false;
  } finally {
    input.remove();
    previous?.focus?.({ preventScroll: true });
    if (selection && ranges.length) {
      try {
        selection.removeAllRanges();
        ranges.forEach(range => selection.addRange(range));
      } catch { /* selection can change while the page updates */ }
    }
  }
}
async function copyIdeaText(text, label) {
  if (!text) return false;
  try {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(text);
  } catch {
    if (!legacyCopyText(text)) {
      toast.error(`Could not copy ${label}. Select it and copy manually.`);
      return false;
    }
  }
  toast.success('Copied');
  return true;
}

// Each button owns its timer; copying one field never changes another button.
function useCopyFeedback() {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  const pending = useRef(false);
  const timer = useRef(null);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);
  async function copy(text, label) {
    if (pending.current || !text) return null;
    pending.current = true;
    setBusy(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    setCopied(false);
    try {
      const success = await copyIdeaText(text, label);
      if (active.current && success) {
        setCopied(true);
        timer.current = window.setTimeout(() => {
          if (active.current) setCopied(false);
          timer.current = null;
        }, 2000);
      }
      return success;
    } finally {
      pending.current = false;
      if (active.current) setBusy(false);
    }
  }
  return { copied, busy, copy };
}


function IdeaCard({ idea, view, onInspect, onUse, onDelete, canDelete, isUsing, isDeleting, busy }) {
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

  const { copied, busy: copyBusy, copy } = useCopyFeedback();
  function copyStack() {
    return copy(technologies.map(techName).join(', '), 'tech stack');
  }

  if (view === 'list') return (
    <article className={cn(card,'idea-list-row')}>
      <div className="flex min-w-0 items-center gap-3">
        <span className={cn(iconBox,'h-11 w-11',TONES[meta.tone])}><Lightbulb size={21}/></span>
        <button type="button" onClick={() => onInspect(idea)} className="min-w-0 flex-1 text-left rounded-xl">
          <h3 className="line-clamp-2 break-words text-sm font-semibold text-zinc-900 dark:text-white">{title}</h3>
          <p className={cn('mt-0.5 line-clamp-2 text-xs leading-5',muted)}>{summary}</p>
        </button>
      </div>
      <div className="idea-list-meta">
        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',badgeTone[difficulty])}><Target size={12}/>{meta.label}</span>
        {deptCodes.slice(0,2).map(code => <span key={code} className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs dark:bg-zinc-800">{code}</span>)}
        {deptCodes.length > 2 && <span className={cn('text-xs',muted)}>+{deptCodes.length-2}</span>}
        {category && <span className={cn('inline-flex items-center gap-1.5 text-xs',muted)}><Layers size={13} className={ICON.amber}/>{category}</span>}
        <span className={cn('inline-flex items-center gap-1.5 text-xs',muted)}><Clock size={13} className={ICON.sky}/>{idea.estimated_duration || 'Flexible'}</span>
        {idea.is_published === false && <span className="rounded-full bg-amber-50 px-2 py-1 text-xs text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">Draft</span>}
        {canDelete && <span className={cn('text-xs',muted)}>Your idea</span>}
      </div>
      <div className="idea-list-actions">
        {technologies.length > 0 && <button type="button" onClick={copyStack} disabled={copyBusy} className={cn(secondaryButton,'px-3 text-xs')} aria-label={copied?'Copied':'Copy tech stack'}>{copied?<CheckCircle size={14}/>:<Copy size={14} className={ICON.sky}/>} {copied?'Copied':'Stack'}</button>}
        <button type="button" onClick={() => onInspect(idea)} className={cn(secondaryButton,'px-3 text-xs')}><Eye size={15} className={ICON.sky}/>Details</button>
        <button type="button" onClick={() => onUse(idea)} disabled={busy || isUsing || !idea.id} aria-busy={isUsing} className={cn(primaryButton,'px-3 text-xs')}>{isUsing?<RunningRabbit size={25} running/>:<ProjectNew size={15}/>} {isUsing?'Creating…':'Use idea'}</button>
        {canDelete && <button type="button" onClick={() => onDelete(idea)} disabled={busy || isDeleting} aria-busy={isDeleting} className={cn(dangerButton,'px-3 text-xs')} aria-label={`Delete ${title}`}>{isDeleting?<RunningRabbit size={25} running/>:<Trash2 size={15}/>} {isDeleting?'Deleting…':'Delete'}</button>}
      </div>
    </article>
  );

  return (
    <article className={cn(card, 'idea-card flex h-full min-w-0 flex-col gap-1 p-3.5 sm:p-5')}>
      <div className="flex min-w-0 items-start gap-2.5">
        <span className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11', TONES[meta.tone])}><Lightbulb size={19} /></span>

        <div className="min-w-0 flex-1">
          <h3 className="break-words text-base font-bold leading-snug text-zinc-900 dark:text-white">{title}</h3>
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
            aria-busy={isDeleting}
            className={cn(dangerButton,'h-10 w-10 shrink-0 !px-0')}
          >
            {isDeleting ? <RunningRabbit size={25} running/> : <Trash2 size={15} />}
          </button>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 pt-3">
        <p className={cn('line-clamp-3 break-words text-sm leading-6', muted)}>{summary}</p>

        {idea.expected_outcome && (
          <div className="idea-expected text-xs leading-5">
            <span className="font-semibold text-zinc-900 dark:text-white">Expected outcome: </span>
            <span className={muted}><span className="line-clamp-2 sm:line-clamp-3">{idea.expected_outcome}</span></span>
          </div>
        )}

        <div className="min-w-0 divide-y divide-zinc-100 border-t border-zinc-100 text-xs dark:divide-zinc-700/60 dark:border-zinc-700/60 sm:text-sm">
          <div className="idea-fact py-2">
            <span className={cn('flex items-center gap-2', muted)}><Layers size={15} className={category ? ICON.amber : 'text-zinc-400'} /> Domain</span>
            <span className={cn('break-words font-semibold', category ? 'text-zinc-900 dark:text-white' : muted)}>{category || 'General'}</span>
          </div>
          <div className="idea-fact py-2">
            <span className={cn('flex items-center gap-2', muted)}><Clock size={15} className={ICON.amber} /> Timeline & scope</span>
            <span className="font-medium tabular-nums text-zinc-900 dark:text-white">
              {idea.estimated_duration || 'Flexible'} · {features.length} deliverables
            </span>
          </div>
        </div>

        {technologies.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <span>Tools & stack ({technologies.length})</span>
              <button type="button" onClick={copyStack} disabled={copyBusy} aria-label={copied ? "Copied" : "Copy tech stack"} className={cn('inline-flex min-h-8 items-center gap-1.5 rounded-full px-2 text-xs font-semibold whitespace-nowrap', copied ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800')}>
                {copied ? <CheckCircle size={13}/> : <Copy size={13} className={ICON.sky}/>}
                <span className="inline-grid"><span className={cn('col-start-1 row-start-1', copied && 'invisible')}>Copy</span><span className={cn('col-start-1 row-start-1', !copied && 'invisible')}>Copied</span></span>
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

      <div className="idea-actions mt-auto grid grid-cols-2 gap-2 pt-4">
        <button type="button" onClick={() => onInspect(idea)} className={cn(secondaryButton, "min-w-0 px-2.5 text-xs sm:text-sm")}><Eye size={15} className={ICON.sky} /> Details</button>
        <button type="button" onClick={() => onUse(idea)} disabled={busy || isUsing || !idea.id} aria-busy={isUsing} className={cn(primaryButton, "min-w-0 px-2.5 text-xs sm:text-sm")}>
          {isUsing ? <RunningRabbit size={25} running/> : <ProjectNew size={15} />}
          {isUsing ? 'Creating…' : 'Use idea'}
        </button>
      </div>
    </article>
  );
}

function DetailRow({ icon: RowIcon, colorClass, label, value, subValue }) {
  return (
    <div className="grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] items-center gap-3 py-2.5">
      <span className={cn('flex min-w-0 items-center gap-2.5 text-xs sm:text-sm', muted)}>
        <RowIcon size={16} className={colorClass} />
        {label}
      </span>
      <div className="min-w-0 text-right">
        <span className="block break-words text-sm font-semibold text-zinc-900 dark:text-white">{value}</span>
        {subValue && <span className={cn('block text-xs', muted)}>{subValue}</span>}
      </div>
    </div>
  );
}

function IdeaDetailsModal({ idea, onClose, onUse, isUsing, busy }) {
  useBodyScrollLock(Boolean(idea));
  const { copied, busy: copyBusy, copy } = useCopyFeedback();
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
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <h3 className="flex min-w-0 items-center gap-2.5 font-semibold text-zinc-900 dark:text-white">
                  <Code2 size={17} className={ICON.violet} /> Tools & technologies ({techs.length})
                </h3>
                <button type="button" disabled={copyBusy} onClick={() => copy(techs.map(techName).join(', '), 'tech stack')} className={cn(secondaryButton, 'min-h-8 px-3 text-xs', copied && 'text-emerald-600 dark:text-emerald-400')}>
                  {copied ? <CheckCircle size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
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
          <button type="button" onClick={() => onUse(idea)} disabled={busy || isUsing} aria-busy={isUsing} className={primaryButton}>
            {isUsing ? <RunningRabbit size={25} running/> : <ProjectNew size={15} />}
            {isUsing ? 'Creating…' : 'Use this idea'}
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
            aria-busy={isUsingRandom}
            className={cn(primaryButton, 'w-full justify-between px-5 py-3.5')}
          >
            <span className="flex items-center gap-2.5">
              {isUsingRandom ? <RunningRabbit size={26} running/> : <Shuffle size={16} />}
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
            <div className="grid min-w-0 items-start gap-4 sm:grid-cols-2">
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

              <div className="block min-w-0 space-y-1.5">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Primary branch</span>
                <IdeaSelect icon={GraduationCap} colorClass={ICON.sky} filled={Boolean(form.primaryDeptCode)}
                  label="Primary branch" value={form.primaryDeptCode} onChange={handlePrimaryBranchChange}
                  options={DEPARTMENTS.map((d) => ({ value: d.code, label: d.code + " — " + d.name }))}
                />
              </div>

              <div className="block min-w-0 space-y-1.5">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Duration</span>
                <IdeaSelect icon={Clock} colorClass={ICON.amber} filled={Boolean(form.durationPreset)}
                  label="Duration" value={form.durationPreset} onChange={(value) => setForm((f) => ({ ...f, durationPreset: value }))}
                  options={DURATION_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                />
              </div>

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

              <div className="block min-w-0 space-y-1.5">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Difficulty</span>
                <IdeaSelect icon={Target} colorClass={ICON.emerald} filled={Boolean(form.difficulty)}
                  label="Difficulty" value={form.difficulty} onChange={(value) => setForm((f) => ({ ...f, difficulty: value }))}
                  options={Object.entries(DIFFICULTY).map(([value, item]) => ({ value, label: item.label }))}
                />
              </div>

              <div className="block min-w-0 space-y-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Project track</span>
                <IdeaSelect icon={Sparkles} colorClass={ICON.violet} filled={Boolean(form.target_track)}
                  label="Project track" value={form.target_track} onChange={(value) => setForm((f) => ({ ...f, target_track: value }))}
                  options={TRACK_OPTIONS.map((t) => ({ value: t, label: t }))}
                />
              </div>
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
            <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className={primaryButton}>
              {isSubmitting && <RunningRabbit size={25} running/>}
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
          <button type="button" onClick={() => onConfirm(idea)} disabled={isDeleting} aria-busy={isDeleting} className={dangerButton}>
            {isDeleting && <RunningRabbit size={25} running/>}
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
  const [view, setView] = useState('list');
  const pageSize = IDEAS_PAGE_SIZE[view];
  const [limit, setLimit] = useState(IDEAS_PAGE_SIZE.list);
  const [revealing, setRevealing] = useState(false);
  const revealTimer = useRef(null);
  const pagerRef = useRef(null);
  const focusAfter = useRef(null);
  useEffect(() => {
    window.clearTimeout(revealTimer.current);
    revealTimer.current = null;
    focusAfter.current = null;
    setLimit(pageSize);
    setRevealing(false);
    return () => window.clearTimeout(revealTimer.current);
  }, [search,branchFilter,difficultyFilter,categoryFilter,sort,view,pageSize]);
  useLayoutEffect(() => {
    const action = focusAfter.current;
    focusAfter.current = null;
    if (!action || !pagerRef.current) return;
    (pagerRef.current.querySelector('[data-idea-more]') || pagerRef.current.querySelector('[data-idea-less]'))?.focus({preventScroll:true});
    if (action === 'less') pagerRef.current.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  },[limit]);
  function revealMore(total) {
    if (revealing || revealTimer.current !== null || limit >= total) return;
    setRevealing(true);
    const focused = pagerRef.current?.querySelector('[data-idea-more]') === document.activeElement;
    revealTimer.current = window.setTimeout(() => {
      revealTimer.current = null;
      if (focused) focusAfter.current = 'more';
      setLimit(n => Math.min(n + pageSize,total));
      setRevealing(false);
    },350);
  }
  function revealLess() {
    if (revealing || revealTimer.current !== null) return;
    focusAfter.current = 'less';
    setLimit(pageSize);
  }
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

  const shownError = useRef(false);
  const refreshBusy = useRef(false);
  const [refreshing, setRefreshing] = useState(false);
  useEffect(() => {
    if (!isError) shownError.current = false;
    if (isError && !shownError.current && !refreshBusy.current) {
      shownError.current = true;
      toast.error(error?.message || 'Unable to load project ideas.', { id: 'ideas-load' });
    }
  }, [isError, error]);
  async function refreshIdeas() {
    if (refreshBusy.current || isFetching) return;
    refreshBusy.current = true;
    setRefreshing(true);
    try {
      const result = await refetch();
      if (result.isSuccess) toast.success('Ideas refreshed', { id: 'ideas-load' });
      else {
        shownError.current = true;
        toast.error(result.error?.message || 'Unable to refresh project ideas.', { id: 'ideas-load' });
      }
    } catch (error) {
      toast.error(error?.message || 'Unable to refresh project ideas.', { id: 'ideas-load' });
    } finally { refreshBusy.current = false; setRefreshing(false); }
  }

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

  const visibleIdeas = filteredIdeas.slice(0,limit);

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
  const clearFilters = () => { setSearch(''); setBranchFilter('ALL'); setDifficultyFilter('all'); setCategoryFilter('all'); setSort('default'); };
  const anyBusy = useIdeaMutation.isPending || deleteIdeaMutation.isPending;

  return (
    <div ref={pageRef} className="ideas-page w-full min-w-0 space-y-3 pb-8 sm:space-y-3.5">
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Project ideas', icon: Lightbulb }]} />
      </div>

      <section className={cn(card, 'min-h-[80px] px-4 py-3.5 sm:px-5')}>
        <div className="flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className={cn(iconBox, 'h-11 w-11', TONES.sky)}><Lightbulb size={20} /></span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">Project ideas</h1>
              <p className={cn('hidden text-sm leading-5 sm:block', muted)}>Explore research and capstone ideas across engineering branches.</p>
            </div>
          </div>

          <div className="ideas-header-actions">
            <RabbitRefreshButton onClick={refreshIdeas} refreshing={refreshing || (isFetching && !isLoading)}
              disabled={isLoading} size={28} eyeColor="#888888" label="Refresh"
              aria-label="Refresh ideas" className={cn(secondaryButton,'rf-ideas-refresh')}/>
            <button type="button" onClick={() => setNewProjectModalOpen(true)} className={cn(primaryButton, 'rf-ideas-new-project')}>
              <ProjectNew size={16} /> New project
            </button>
            <button type="button" onClick={() => { setServerTitleError(''); setAddOpen(true); }} className={cn(secondaryButton, "rf-ideas-create")}>
              <Plus size={16} /> Create idea
            </button>
          </div>
        </div>

      </section>
      <div role="group" aria-label="Filter ideas by branch" className="ideas-branch-strip rounded-full border border-zinc-200/90 bg-white dark:border-zinc-700/60 dark:bg-zinc-900">
          {['ALL', ...DEPARTMENTS.map((d) => d.code)].map((code) => {
            const active = branchFilter === code;
            return (
              <button
                key={code}
                type="button"
                aria-pressed={active}
                onClick={() => { setBranchFilter(code); }}
                className={cn(
                  'shrink-0 rounded-full px-3 py-2 text-xs font-semibold transition-colors sm:text-sm',
                  active
                    ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-white'
                    : 'bg-transparent text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800',
                )}
              >
                {code === 'ALL' ? 'All branches' : code}
              </button>
            );
          })}
        </div>

      <SummaryStrip stats={stats} loading={isLoading && !data} selected={difficultyFilter} onSelect={(v) => { setDifficultyFilter(v); }} />

      {isError && (
        <div className={cn(card, 'flex items-start gap-3 p-4 text-sm')}>
          <span className={cn(iconBox, 'h-9 w-9', TONES.red)}><AlertCircle size={17} /></span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-zinc-900 dark:text-white">Unable to load project ideas</p>
            <p className={cn('mt-1', muted)}>{error?.message || 'Unable to load project ideas. Please try again.'}</p>
          </div>
        </div>
      )}

      <section className={cn(card, 'space-y-3 p-3.5')}>
        <div className="ideas-filter-row grid items-center gap-2">
          <IconInput icon={Search} colorClass={ICON.sky} filled={Boolean(safeTrim(search))}>
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); }}
              placeholder="Search ideas…"
              className="ideas-search min-h-10 w-full min-w-0 flex-1 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500 dark:text-white"
            />
            {search && <button type="button" onClick={() => { setSearch(''); }} aria-label="Clear search"><X size={15} /></button>}
          </IconInput>

          <div className="flex items-center gap-2">
            {hasFilters && <button type="button" onClick={clearFilters} className={cn(secondaryButton, 'hidden sm:inline-flex')}><X size={14} /> Clear</button>}
            <button type="button" onClick={() => setFilterOpen((v) => !v)} aria-expanded={filterOpen} aria-controls="ideas-filter-fields" className={secondaryButton}><Filter size={15} className={hasFilters ? ICON.sky : muted} /> Filter</button>
          </div>
        </div>

        {filterOpen && (
          <div id="ideas-filter-fields" className="ideas-filter-fields grid items-start gap-2.5 rounded-[24px] border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-800/40">
            <IdeaSelect icon={GraduationCap} colorClass={ICON.sky} filled={branchFilter !== 'ALL'}
              label="Branch" value={branchFilter} onChange={(value) => { setBranchFilter(value); }}
              options={[{ value: "ALL", label: "All branches (" + DEPARTMENTS.length + ")" }, ...DEPARTMENTS.map((d) => ({ value: d.code, label: d.code + " — " + d.name }))]}
            />
            <IdeaSelect icon={Layers} colorClass={ICON.amber} filled={categoryFilter !== 'all'}
              label="Domain" value={categoryFilter} onChange={(value) => { setCategoryFilter(value); }}
              options={[{ value: "all", label: "All domains" }, ...categories.map((c) => ({ value: c, label: c }))]}
            />
            <IdeaSelect icon={Target} colorClass={ICON.emerald} filled={difficultyFilter !== 'all'}
              label="Difficulty" value={difficultyFilter} onChange={(value) => { setDifficultyFilter(value); }}
              options={[{ value: "all", label: "All difficulty levels" }, ...Object.entries(DIFFICULTY).map(([value, item]) => ({ value, label: item.label }))]}
            />
            <IdeaSelect icon={SortIcon} colorClass={ICON.violet} filled={sort !== 'default'}
              label="Sort order" value={sort} onChange={(value) => { setSort(value); }}
              options={[{ value: "default", label: "Default order" }, { value: "az", label: "Title A–Z" }, { value: "easiest", label: "Easiest first" }, { value: "hardest", label: "Hardest first" }]}
            />
          </div>
        )}
        {hasFilters && <button type="button" onClick={clearFilters} className={cn(secondaryButton, 'w-full min-h-9 text-xs sm:hidden')}><X size={14}/> Clear filters</button>}
      </section>

      <section className="space-y-4">
        <div className="idea-results-tools">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className={cn(iconBox,'h-9 w-9',TONES.emerald)}><BookOpen size={17}/></span>
            <div className="min-w-0">
              <h2 ref={ideasHeadingRef} tabIndex={-1} className="text-lg font-semibold text-zinc-900 dark:text-white">Explore ideas</h2>
              <p className={cn('text-xs',muted)} aria-live="polite">{isLoading?'Loading…':`Showing ${visibleIdeas.length} of ${filteredIdeas.length} ideas`}</p>
            </div>
          </div>
          <div className="idea-view-switch" role="group" aria-label="Ideas view">
            {['list','cards'].map(mode => <button type="button" key={mode} aria-pressed={view === mode} onClick={() => setView(mode)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{mode==='list'?<path d="M3 4h4v4H3zm6 0h12v4H9zM3 10h4v4H3zm6 0h12v4H9zM3 16h4v4H3zm6 0h12v4H9z"/>:<path d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z"/>}</svg>
              {mode==='list'?'List':'Cards'}
            </button>)}
          </div>
        </div>

        {isLoading ? (
          <div className={cn(card,'idea-loading-panel')} role="status" aria-live="polite" aria-busy="true">
            <RunningRabbit size={60} running/>
            <span className={cn('text-sm font-medium',muted)}>Loading ideas…</span>
          </div>
        ) : visibleIdeas.length === 0 && !isError ? (
          <div className={cn(card, 'border-dashed px-5 py-14 text-center')}>
            <h3 className="font-semibold text-zinc-900 dark:text-white">No matching ideas</h3>
            <div className="mt-4 flex justify-center gap-2">
              {hasFilters && <button type="button" onClick={clearFilters} className={secondaryButton}>Clear filters</button>}
              <button type="button" onClick={() => setAddOpen(true)} className={primaryButton}>Add idea</button>
            </div>
          </div>
        ) : (
          <div className={view === 'cards' ? 'ideas-grid grid' : 'ideas-list'}>
            {visibleIdeas.map((idea, i) => (
              <IdeaCard
                key={idea.id ?? `${idea.title}-${i}`}
                idea={idea}
                view={view}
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

        {!isLoading && filteredIdeas.length > pageSize && (
          <div ref={pagerRef} className="idea-pager">
            {limit < filteredIdeas.length && <button type="button" data-idea-more onClick={() => revealMore(filteredIdeas.length)} disabled={revealing} aria-busy={revealing} className={secondaryButton}>
              <span className="idea-pager-icon">{revealing?<RunningRabbit size={26} running/>:<ChevronDown size={15}/>}</span>View more
            </button>}
            {limit > pageSize && <button type="button" data-idea-less onClick={revealLess} disabled={revealing} className={secondaryButton}>
              <span className="idea-pager-icon"><ChevronDown size={15} className="rotate-180"/></span>View less
            </button>}
          </div>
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
        key={inspectedIdea?.id ?? "closed"}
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