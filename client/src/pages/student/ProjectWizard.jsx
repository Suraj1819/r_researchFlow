import { useAuth } from '../../features/auth/AuthContext';
import { mergePrefill, useAssistantPrefill } from '../../lib/assistantPrefill';
import { Children, cloneElement, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import RunningRabbit, { RabbitRefreshButton } from '../../components/ui/RunningRabbit';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import {
  step1Schema,
  PROJECT_TYPES,
  STAGES,
  DURATION_PRESETS,
} from '../../schemas/project';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';

const WIZARD_ICON_BASE = '/researchFlowIcons';

function solidIcon(file, path, rule = 'evenodd', accent = '') {
  return function SolidIcon({size = 16, className, style, ...props}) {
    const [status, setStatus] = useState('loading');
    const url = WIZARD_ICON_BASE + '/' + file;
    return (
      <span {...props} aria-hidden="true" className={cn('rf-wizard-glyph shrink-0',className)}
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



const FolderOpen = solidIcon('rf-projects.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z', 'evenodd', '');
const FilePlus2 = solidIcon('rf-project-new.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm7 6.25a1 1 0 0 1 1 1v1.75h1.75a1 1 0 1 1 0 2H13v1.75a1 1 0 1 1-2 0V14.5H9.25a1 1 0 1 1 0-2H11v-1.75a1 1 0 0 1 1-1Z', 'evenodd');
const Check = solidIcon('rf-check.png', 'M20.6 5.5a1.55 1.55 0 0 1 .1 2.2L10.3 19a1.55 1.55 0 0 1-2.25.05L3.3 14.3a1.55 1.55 0 1 1 2.2-2.2l3.6 3.6 9.3-10.1a1.55 1.55 0 0 1 2.2-.1Z', 'evenodd', '');
const Plus = solidIcon('rf-add.png', 'M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z', 'evenodd');
const X = solidIcon('rf-close.png', 'M5.2 3.5 12 10.3l6.8-6.8 1.7 1.7L13.7 12l6.8 6.8-1.7 1.7-6.8-6.8-6.8 6.8-1.7-1.7 6.8-6.8-6.8-6.8Z', 'evenodd', '');
const Search = solidIcon('rf-search.png', 'M10.3 2.2a8.1 8.1 0 1 0 4.9 14.56l4.7 4.7a1.4 1.4 0 0 0 1.98-1.98l-4.7-4.7A8.1 8.1 0 0 0 10.3 2.2Zm0 3a5.1 5.1 0 1 1 0 10.2 5.1 5.1 0 0 1 0-10.2Z', 'evenodd', '');
const User = solidIcon('rf-user.png', 'M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z', 'nonzero');
const Users = solidIcon('rf-users.png', 'M12 2.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM5.5 19a6.5 6.5 0 0 1 13 0v1.4a1.35 1.35 0 0 1-1.35 1.35H6.85A1.35 1.35 0 0 1 5.5 20.4Z', 'evenodd', 'M4.45 5.5a3.05 3.05 0 1 0 .01 6.1 3.05 3.05 0 0 0-.01-6.1ZM19.55 5.5a3.05 3.05 0 1 0 .01 6.1 3.05 3.05 0 0 0-.01-6.1ZM4.4 13a4.7 4.7 0 0 0-4.2 4.7v1.2c0 .72.58 1.3 1.3 1.3h2.3V19a8.2 8.2 0 0 1 1.9-5.25ZM19.6 13a4.7 4.7 0 0 1 4.2 4.7v1.2c0 .72-.58 1.3-1.3 1.3h-2.3V19a8.2 8.2 0 0 0-1.9-5.25Z');
const FileText = solidIcon('rf-file.png', 'M5 2h9l5 5v15H5Zm9 2v4h4ZM9 11l-3 3 3 3 1-1.2L8.2 14l1.8-1.8Zm6 0-1 1.2 1.8 1.8-1.8 1.8 1 1.2 3-3Z', 'evenodd');
const Hash = solidIcon('rf-hash.png', 'M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z', 'evenodd');
const CalendarDays = solidIcon('rf-calendar.png', 'M7 2a1.25 1.25 0 0 1 1.25 1.25v1.5h7.5v-1.5a1.25 1.25 0 1 1 2.5 0v1.5h1.5A2.25 2.25 0 0 1 22 7v2.3H2V7a2.25 2.25 0 0 1 2.25-2.25h1.5v-1.5A1.25 1.25 0 0 1 7 2ZM2 11h20v8.6a2.4 2.4 0 0 1-2.4 2.4H4.4A2.4 2.4 0 0 1 2 19.6Zm4 2.5v2.7h2.7v-2.7Zm4.65 0v2.7h2.7v-2.7Zm4.65 0v2.7H18v-2.7ZM6 18v2h2.7v-2Zm4.65 0v2h2.7v-2Z', 'evenodd', '');
const BookOpen = solidIcon('rf-book-open.png', 'M2.3 4.3c3.7-1.2 6.6-.4 8.65 1.35v14.1C8.5 18.1 5.7 17.8 2.3 18.8Zm19.4 0c-3.7-1.2-6.6-.4-8.65 1.35v14.1c2.45-1.65 5.25-1.95 8.65-.95ZM4.5 7.75v1.4c1.65-.23 3.12.01 4.25.65V8.3c-1.35-.6-2.77-.77-4.25-.55Zm10.75.55v1.5c1.13-.64 2.6-.88 4.25-.65v-1.4c-1.48-.22-2.9-.05-4.25.55Z', 'evenodd', 'M2.3 20.3c3.4-1.05 6.2-.7 9.7 1.4 3.5-2.1 6.3-2.45 9.7-1.4V22c-3.5-1-6.3-.7-9.7 1.1C8.6 21.3 5.8 21 2.3 22Z');
const Layers = solidIcon('rf-layers.png', 'M12 2.3 22 7.1 12 12 2 7.1ZM2 15.1l10 5 10-5v2.6l-10 5-10-5Z', 'evenodd', 'M2 9.8l10 5 10-5v2.6l-10 5-10-5Z');
const Flag = solidIcon('rf-project-type.png', 'M9 2h6a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3V4a2 2 0 0 1 2-2Zm0 2v2h6V4ZM4 12v2h7v2h2v-2h7v-2Z', 'evenodd');
const Info = solidIcon('rf-info.png', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 8h2v7h-2Zm1-4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z', 'evenodd');
const CheckCircle2 = solidIcon('rf-check-circle.png', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.26 7.62-6.1 6.35a1.24 1.24 0 0 1-1.76.02l-2.9-2.9a1.25 1.25 0 0 1 1.77-1.77l1.98 1.99 5.2-5.42a1.25 1.25 0 1 1 1.81 1.73Z', 'evenodd', '');
const Trash2 = solidIcon('rf-trash.png', 'M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z', 'evenodd', '');
const Eye = solidIcon('rf-eye.png', 'M12 4.75c4.9 0 8.7 3.05 10.4 6.55a1.6 1.6 0 0 1 0 1.4c-1.7 3.5-5.5 6.55-10.4 6.55S3.3 16.2 1.6 12.7a1.6 1.6 0 0 1 0-1.4C3.3 7.8 7.1 4.75 12 4.75Zm0 3.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z');
const Clock3 = solidIcon('rf-clock.png', 'M12 3.2a8.8 8.8 0 1 0 8.8 8.8A8.81 8.81 0 0 0 12 3.2Zm0 2.6a6.2 6.2 0 1 1 0 12.4 6.2 6.2 0 0 1 0-12.4Zm-1.3 1.1a1.3 1.3 0 0 1 2.6 0v4.45l3.15 2a1.3 1.3 0 0 1-1.39 2.2L11.3 13.2a1.3 1.3 0 0 1-.6-1.1Z', 'evenodd', 'M12 1a11 11 0 0 1 11 11h-2.1A8.9 8.9 0 0 0 12 3.1Z');
const Save = solidIcon('rf-save.png', 'M5.25 3h11.1c.6 0 1.17.24 1.59.66l2.4 2.4c.42.42.66.99.66 1.59v11.1A2.25 2.25 0 0 1 18.75 21H5.25A2.25 2.25 0 0 1 3 18.75V5.25A2.25 2.25 0 0 1 5.25 3ZM7 5v3.5h8V5H7Zm5 7.25a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Z');
const AlertTriangle = solidIcon('rf-warning.png', 'M10.2 3.45a2.08 2.08 0 0 1 3.6 0l9.05 15.7A1.95 1.95 0 0 1 21.16 22H2.84a1.95 1.95 0 0 1-1.69-2.85Zm.45 5.9v4.4a1.35 1.35 0 1 0 2.7 0v-4.4a1.35 1.35 0 1 0-2.7 0Zm1.35 6.8a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9Z', 'evenodd', '');
const ExternalLink = solidIcon('rf-arrow-up-right.png', 'M6 3h13a2 2 0 0 1 2 2v13a1.5 1.5 0 1 1-3 0V8.12L5.6 20.5 3.5 18.4 15.88 6H6a1.5 1.5 0 0 1 0-3Z', 'evenodd', '');
const Inbox = solidIcon('rf-inbox.png', 'M4.75 3.5h14.5A2.25 2.25 0 0 1 21.5 5.75v12.5A2.25 2.25 0 0 1 19.25 20.5H4.75A2.25 2.25 0 0 1 2.5 18.25V5.75A2.25 2.25 0 0 1 4.75 3.5Zm.25 9.5v5.25h14V13h-3.6l-1.2 2.4a1 1 0 0 1-.9.55h-4.2a1 1 0 0 1-.9-.55L8.6 13H5Z');
const Copy = solidIcon('rf-copy.png', 'M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z', 'evenodd');
const ChevronDown = solidIcon('rf-chevron-down.png', 'M5.2 8.1a1.4 1.4 0 0 1 1.98 0L12 12.92l4.82-4.82a1.4 1.4 0 1 1 1.98 1.98l-5.81 5.81a1.4 1.4 0 0 1-1.98 0L5.2 10.08a1.4 1.4 0 0 1 0-1.98Z');
const ChevronRight = solidIcon('rf-chevron-right.png', 'M8 3l9 9-9 9-2-2 7-7-7-7Z');
const Code2 = solidIcon('rf-code.png', 'M7.4 5 1 12l6.4 7 2-2L5 12l4.4-5zm9.2 0-2 2 4.4 5-4.4 5 2 2 6.4-7zM12 4h2.5L12 20H9.5z', 'evenodd');
const GraduationCap = solidIcon('rf-graduation-cap.png', 'M12 2.8 23 7.9 12 13 2.9 8.8v5.8a1.05 1.05 0 0 1-2.1 0V8.2L0 7.9ZM6 12.3l6 2.8 6-2.8v4.1c0 2.15-2.7 4.15-6 4.15s-6-2-6-4.15Z', 'evenodd', 'M12 13l6-2.8v2.1l-6 2.8-6-2.8v-2.1Z');
const Link2 = solidIcon('rf-link.png', 'M10.6 13.4a1 1 0 0 1 0-1.4l2.8-2.8a3 3 0 0 1 4.24 4.24l-1.4 1.4a1 1 0 0 1-1.42-1.42l1.4-1.4a1 1 0 0 0-1.41-1.41l-2.8 2.8a1 1 0 0 1-1.4 0Zm2.8-2.8a1 1 0 0 1 0 1.4l-2.8 2.8a3 3 0 0 1-4.24-4.24l1.4-1.4a1 1 0 0 1 1.42 1.42l-1.4 1.4a1 1 0 0 0 1.41 1.41l2.8-2.8a1 1 0 0 1 1.4 0Z', 'nonzero');
const GitBranch = solidIcon('rf-code-repo.png', 'M7 2.75a3 3 0 0 1 1.2 5.75v1.25c0 .7.55 1.25 1.25 1.25h5.1c.7 0 1.25-.55 1.25-1.25V8.5a3 3 0 1 1 2.4 0v1.25a3.65 3.65 0 0 1-3.65 3.65H13.2v2.1a3 3 0 1 1-2.4 0v-2.1H9.45A3.65 3.65 0 0 1 5.8 9.75V8.5A3 3 0 0 1 7 2.75Z');
const Video = solidIcon('rf-video.png', 'M2.25 7.25A2.75 2.75 0 0 1 5 4.5h9a2.75 2.75 0 0 1 2.75 2.75v9.5A2.75 2.75 0 0 1 14 19.5H5a2.75 2.75 0 0 1-2.75-2.75v-9.5Zm15.75 2.2 2.75-1.83A1.3 1.3 0 0 1 22.75 8.7v6.6a1.3 1.3 0 0 1-2 1.08L18 14.55v-5.1Z');
const Globe = solidIcon('rf-globe.png', 'M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM4.7 11h3.05c.1-1.9.5-3.6 1.15-4.9A7.55 7.55 0 0 0 4.7 11Zm0 2a7.55 7.55 0 0 0 4.2 4.9c-.65-1.3-1.05-3-1.15-4.9H4.7Zm5.05-2h4.5c-.15-2.9-1.25-5.7-2.25-6.4-1 .7-2.1 3.5-2.25 6.4Zm0 2c.15 2.9 1.25 5.7 2.25 6.4 1-.7 2.1-3.5 2.25-6.4h-4.5Zm6.5 0c-.1 1.9-.5 3.6-1.15 4.9A7.55 7.55 0 0 0 19.3 13h-3.05Zm3.05-2a7.55 7.55 0 0 0-4.2-4.9c.65 1.3 1.05 3 1.15 4.9h3.05Z');
const Lock = solidIcon('rf-lock.png', 'M7 9V6a5 5 0 1 1 10 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm2 0h6V6a3 3 0 1 0-6 0Zm3 4a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7Z', 'evenodd');
const Pencil = solidIcon('rf-edit.png', 'M14.8 4.25 19.75 9.2 8.1 20.85 2.45 21.55l.7-5.65ZM17 2.05a1.6 1.6 0 0 1 2.25 0l2.7 2.7a1.6 1.6 0 0 1 0 2.25l-1 1-5-5Z', 'evenodd', 'M4.6 16.2 13.9 6.9l1.2 1.2-9.3 9.3Z');
const Cpu = solidIcon('rf-chip.png', 'M9 2.75a.75.75 0 0 1 .75.75V5h4.5V3.5a.75.75 0 0 1 1.5 0V5h1.5A2.75 2.75 0 0 1 20 7.75V9h1.5a.75.75 0 0 1 0 1.5H20v3h1.5a.75.75 0 0 1 0 1.5H20v1.25A2.75 2.75 0 0 1 17.25 19h-1.5v1.5a.75.75 0 0 1-1.5 0V19h-4.5v1.5a.75.75 0 0 1-1.5 0V19h-1.5A2.75 2.75 0 0 1 4 16.25V15H2.5a.75.75 0 0 1 0-1.5H4v-3H2.5a.75.75 0 0 1 0-1.5H4V7.75A2.75 2.75 0 0 1 6.75 5h1.5V3.5A.75.75 0 0 1 9 2.75Zm.5 6.75a.75.75 0 0 0-.75.75v3.5c0 .41.34.75.75.75h5a.75.75 0 0 0 .75-.75v-3.5a.75.75 0 0 0-.75-.75h-5Z', 'evenodd');
const ReviewIcon = solidIcon('rf-review.png', 'M5.05 4H8v3h8V4h2.95A2.05 2.05 0 0 1 21 6.05v13.9A2.05 2.05 0 0 1 18.95 22H5.05A2.05 2.05 0 0 1 3 19.95V6.05A2.05 2.05 0 0 1 5.05 4Zm2.25 8.3v2h2v-2Zm4.1 0v2h5.3v-2Zm-4.1 4.2v2h2v-2Zm4.1 0v2h5.3v-2Z', 'evenodd', 'M9 2h6a1.3 1.3 0 0 1 1.3 1.3V6H7.7V3.3A1.3 1.3 0 0 1 9 2Z');
const FacultyIcon = solidIcon('rf-faculty.png', 'M7.1 7.4c0-3.15 2-5.3 4.9-5.3 3.2 0 4.9 2.3 4.9 5.1v1.1H15v-1l-1.9-1.5-4.2 1.6v.9H7.1Zm1.25 1.8h2.9v1.7h1.5V9.2h2.9v2.1c0 2.17-1.6 3.7-3.65 3.7s-3.65-1.53-3.65-3.7ZM4.2 21.7v-2a5.6 5.6 0 0 1 4.5-5.5l2.1 2.2L9.7 20l2.3 1.7H4.2Zm15.6 0H12l2.3-1.7-1.1-3.6 2.1-2.2a5.6 5.6 0 0 1 4.5 5.5Z', 'evenodd', 'M11.2 16.9h1.6l.8 2.8-1.6 1.4-1.6-1.4ZM6.4 8.2h4.3v1.1h2.6V8.2h4.3v2.3h-4.3V10h-2.6v.5H6.4Z');
const DeadlineIcon = solidIcon('rf-deadline.png', 'M4.3 2h2.4v20H4.3Zm3.8 2.3c2.5-1.4 4.7-.3 6.5.2 1.6.45 3.2.4 5.1-.65v10.4c-1.9 1-3.7 1.2-5.6.65-1.8-.5-4.1-1.55-6-.15Z', 'evenodd', 'M8.1 14.75c1.9-1.4 4.2-.35 6 .15 1.9.55 3.7.35 5.6-.65v2.1c-1.9 1-3.7 1.2-5.6.65-1.8-.5-4.1-1.55-6-.15Z');
const StageIcon = solidIcon('rf-project-stage.png', 'M5 2.5a2.5 2.5 0 0 1 1.25 4.66V10h11.5V7.16a2.5 2.5 0 1 1 2.5 0V11a1.5 1.5 0 0 1-1.5 1.5H6.25v4.34a2.5 2.5 0 1 1-2.5 0V7.16A2.5 2.5 0 0 1 5 2.5Zm11 12h5v7h-5l-2.5-3.5Z', 'evenodd');
const InvitationIcon = solidIcon('rf-invitation.png', 'M4.5 4.5h15A2.5 2.5 0 0 1 22 7v2c-3.8 0-3.8 6 0 6v2A2.5 2.5 0 0 1 19.5 19.5h-15A2.5 2.5 0 0 1 2 17v-2c3.8 0 3.8-6 0-6V7a2.5 2.5 0 0 1 2.5-2.5Zm5 3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Zm0 5.6c-2.1 0-3.8 1.35-3.8 3.05v.35h7.6v-.35c0-1.7-1.7-3.05-3.8-3.05ZM16.2 9.9a.75.75 0 0 0-.75.75v1.15H14.3a.75.75 0 0 0 0 1.5h1.15v1.15a.75.75 0 0 0 1.5 0V13.3h1.15a.75.75 0 0 0 0-1.5h-1.15v-1.15a.75.75 0 0 0-.75-.75Z');
const LeaderIcon = solidIcon('rf-team-leader.png', 'M2.2 6.2 7 8.8l4-5.6a1.25 1.25 0 0 1 2 0l4 5.6 4.8-2.6-2 10.3H4.2ZM5 18.5h14v2.7H5Z', 'evenodd');
const ClipboardCheck = solidIcon('rf-review.png', 'M5.05 4H8v3h8V4h2.95A2.05 2.05 0 0 1 21 6.05v13.9A2.05 2.05 0 0 1 18.95 22H5.05A2.05 2.05 0 0 1 3 19.95V6.05A2.05 2.05 0 0 1 5.05 4Zm2.25 8.3v2h2v-2Zm4.1 0v2h5.3v-2Zm-4.1 4.2v2h2v-2Zm4.1 0v2h5.3v-2Z', 'evenodd', 'M9 2h6a1.3 1.3 0 0 1 1.3 1.3V6H7.7V3.3A1.3 1.3 0 0 1 9 2Z');
const ClipboardList = solidIcon('rf-project-planning.png', 'M7 3h3V1h4v2h3a3 3 0 0 1 3 3v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a3 3 0 0 1 3-3Zm2 2v2h6V5ZM7 10v2h2v-2Zm4 0v2h6v-2Zm-4 5v2h2v-2Zm4 0v2h6v-2Z', 'evenodd');
const Target = solidIcon('rf-objective.png', 'M12 2a10 10 0 1 0 10 10c0-1.1-.18-2.15-.5-3.13l-2 2a7.5 7.5 0 1 1-6.9-6.35l2-2A10 10 0 0 0 12 2Zm0 5a5 5 0 1 0 5 5l-3 3-2-2 2-2-2-2Zm8-6v3h3l-5 5-2.1-.1-4 4-1.8-1.8 4-4-.1-2.1Z', 'evenodd');
const Send = solidIcon('rf-send.png', 'M2.8 3.2a1.1 1.1 0 0 1 1.12-.24l18 7.85a1.3 1.3 0 0 1 0 2.38l-18 7.85a1.1 1.1 0 0 1-1.48-1.31L4.5 13H14v-2H4.5L2.44 4.27a1.1 1.1 0 0 1 .36-1.07Z', 'evenodd');
const Rocket = solidIcon('rf-live-demo.png', 'M13 3c3.1-1.8 6.6-1.1 8-.5.6 1.4 1.3 4.9-.5 8l-7.8 7.8-6-6L13 3Zm3.8 2.8a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM5.4 11 2 14.4l3.6 1.2 2.3-2.3Zm7.6 7.6-3.4 3.4-1.2-3.6 2.3-2.3ZM3 21l1-4 3 3Z', 'evenodd');
const PenTool = solidIcon('rf-tech-design.png', 'M12 2 22 12l-5 2-3 8L2 10l8-3 2-5Zm-3 9 4 4 1.4-1.4-4-4Zm8.4-1.4a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2Z', 'evenodd');
const Database = solidIcon('rf-tech-database.png', 'M3 5c0-2.2 4-4 9-4s9 1.8 9 4-4 4-9 4-9-1.8-9-4Zm0 3.8c2 1.8 5.4 2.7 9 2.7s7-.9 9-2.7v4.4c0 2.2-4 4-9 4s-9-1.8-9-4Zm0 8.5c2 1.8 5.4 2.7 9 2.7s7-.9 9-2.7v1.9c0 2.2-4 4-9 4s-9-1.8-9-4Z', 'evenodd');
const Server = solidIcon('rf-tech-server.png', 'M4 2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm0 11h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2ZM6 5v3h3V5Zm5 0v3h2V5ZM6 16v3h3v-3Zm5 0v3h2v-3Z', 'evenodd');
const Smartphone = solidIcon('rf-tech-mobile.png', 'M7 1h10a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3Zm0 4v13h10V5Zm5 15a.85.85 0 1 0 0 1.7.85.85 0 0 0 0-1.7Z', 'evenodd');
const Cloud = solidIcon('rf-tech-cloud.png', 'M7 20a6 6 0 0 1-.9-11.9A7 7 0 0 1 19.5 9a5.5 5.5 0 0 1-.5 11H7Z', 'evenodd');
const Brain = solidIcon('rf-tech-ai.png', 'M10.8 3a3.5 3.5 0 0 0-6.6 1.5A3.7 3.7 0 0 0 3 11a4 4 0 0 0 1.7 7.2 3.6 3.6 0 0 0 6.1 2.3V3Zm2.4 0a3.5 3.5 0 0 1 6.6 1.5A3.7 3.7 0 0 1 21 11a4 4 0 0 1-1.7 7.2 3.6 3.6 0 0 1-6.1 2.3V3ZM7 7v2h2V7Zm8 6v2h2v-2Z', 'evenodd');
const LayoutTemplate = solidIcon('rf-tech-frontend.png', 'M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm0 5v13h5V7Zm7 0v5h9V7Zm0 7v6h9v-6ZM5 4v1h2V4Z', 'evenodd');
const Braces = solidIcon('rf-tech-language.png', 'M9 3H6a3 3 0 0 0-3 3v3c0 1-.5 2-2 2v2c1.5 0 2 1 2 2v3a3 3 0 0 0 3 3h3v-2H7a2 2 0 0 1-2-2v-2a4 4 0 0 0-1.5-3A4 4 0 0 0 5 9V7a2 2 0 0 1 2-2h2Zm6 0h3a3 3 0 0 1 3 3v3c0 1 .5 2 2 2v2c-1.5 0-2 1-2 2v3a3 3 0 0 1-3 3h-3v-2h2a2 2 0 0 0 2-2v-2a4 4 0 0 1 1.5-3A4 4 0 0 1 19 9V7a2 2 0 0 0-2-2h-2Z', 'evenodd');
const ChevronLeft = ({ className, ...props }) => <ChevronRight {...props} className={cn('rotate-180', className)} />;
const Palette = PenTool;
const UserPlus = User;
const Circle = ({ size = 16, className }) => <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="8" /></svg>;

function WizardRabbit({size=25,running=true}) {
  return <span aria-hidden="true" className="pw-rabbit">
    <RunningRabbit running={running} size={size} eyeColor="var(--pw-rabbit-eye)" />
  </span>;
}

const layoutStyles = `
  .project-wizard {
    padding-block-start: 0.35rem;
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    max-inline-size: 100%;
    container: project-wizard / inline-size;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: normal;
    word-break: normal;
    --wizard-card-radius: 30px;
    --wizard-panel-radius: 26px;
    --wizard-option-radius: 24px;
  }

  @media (min-width: 640px) {
    .project-wizard {
      --wizard-card-radius: 34px;
      --wizard-panel-radius: 30px;
      --wizard-option-radius: 26px;
    }
  }

  /* Keep mobile bottom navigation clear of the final wizard action row. */
  @media (max-width: 1023px) {
    .project-wizard { padding-block-end: max(6rem, calc(5rem + env(safe-area-inset-bottom, 0px))); }
  }
  .project-wizard > :is(section,div,dl),
  .project-wizard .project-wizard-body > *,
  .project-wizard .project-wizard-form,
  .project-wizard .project-wizard-summary { min-inline-size:0; max-inline-size:100%; }
  .project-wizard .wizard-card { border-radius: var(--wizard-card-radius); }
  .project-wizard .wizard-panel { border-radius: var(--wizard-panel-radius); }
  .project-wizard .pw-review-card { border-radius:var(--wizard-card-radius); }
  .project-wizard .pw-review-roster {display:grid;grid-template-columns:minmax(0,1fr);gap:0.875rem;align-items:stretch;}
  @container project-form (min-width:39rem) {
    .project-wizard .pw-review-roster {grid-template-columns:repeat(2,minmax(0,1fr));}
  }
  .project-wizard .pw-review-roster > * {min-width:0;}
  .project-wizard .pw-review-person {border-radius:var(--wizard-panel-radius);overflow:hidden;}
  .project-wizard .pw-review-person :is(dt,dd) {overflow-wrap:anywhere;}
  .project-wizard .pw-stage-content :is(h3,h4,p,dd) {overflow-wrap:anywhere;word-break:normal;}
  .project-wizard .pw-section-heading {display:grid;grid-template-columns:auto minmax(0,1fr);align-items:start;}
  .project-wizard .pw-stage-content > .wizard-panel > .pw-section-heading:only-child {margin-bottom:0;padding-bottom:0;border-bottom:0;}
  .project-wizard .pw-action-heading {display:grid;grid-template-columns:minmax(0,1fr);align-items:start;gap:.875rem;}
  .project-wizard .pw-action-heading > button {width:100%;min-width:0;}
  @container project-form (min-width:34rem) {
    .project-wizard .pw-action-heading {grid-template-columns:minmax(0,1fr) auto;align-items:center;}
    .project-wizard .pw-action-heading > button {width:auto;}
  }
  .project-wizard .pw-invite-metrics {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));overflow:hidden;border-radius:9999px;padding:.15rem 0;}
  .project-wizard .pw-invite-metrics > * + * {border-inline-start:1px solid #e4e4e7;}
  .dark .project-wizard .pw-invite-metrics > * + * {border-color:#3f3f46;}
  .project-wizard .pw-mini-stat {min-width:0;display:flex;align-items:center;justify-content:space-between;gap:.3rem;padding:.65rem .6rem;}
  .project-wizard .pw-mini-stat-label {display:flex;min-width:0;align-items:center;gap:.3rem;white-space:nowrap;}
  @container project-form (min-width:34rem) {
    .project-wizard .pw-mini-stat {padding:.8rem 1.125rem;gap:.625rem;}
    .project-wizard .pw-mini-stat-label {font-size:.875rem;}
  }
  @container project-form (max-width:24rem) {
    .project-wizard .pw-mini-stat {flex-direction:column;justify-content:center;gap:.2rem;padding:.55rem .25rem;}
    .project-wizard .pw-mini-stat-label {font-size:.6875rem;gap:.2rem;}
  }
  .project-wizard .pw-review-card {min-width:0;}
  .project-wizard .pw-review-card :is(h3,h4,p,dd,li) {overflow-wrap:anywhere;}
  .project-wizard .pw-review-row {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);align-items:center;gap:.75rem;}
  .project-wizard .pw-review-row > dd {min-width:0;text-align:end;overflow-wrap:anywhere;}
  .project-wizard .pw-review-link {display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:.75rem;}
  .project-wizard .pw-academic-row {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);align-items:start;gap:.5rem;}
  .project-wizard .pw-review-title {white-space:normal;overflow-wrap:anywhere;}
  @container project-form (max-width:25rem) {
    .project-wizard .pw-review-person .pw-academic-row {grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:.45rem;align-items:center;}
    .project-wizard .pw-review-person .pw-academic-row > dd {text-align:end;}
    .project-wizard .pw-review-row {grid-template-columns:minmax(0,1fr);gap:.25rem;}
    .project-wizard .pw-review-row > dd {text-align:start;padding-inline-start:2.875rem;}
    .project-wizard .pw-review-card {padding:.875rem;}
    .project-wizard .pw-review-person > div {padding:.75rem;}
    .project-wizard .pw-invite-history-head {flex-wrap:wrap;gap:.5rem;}
    .project-wizard .pw-invite-history-head > button {flex-shrink:0;}
  }
  .project-wizard .pw-stage-content :is(input,textarea,button,select) {max-width:100%;}
  .project-wizard .pw-stage-content button > svg {flex-shrink:0;}
  .project-wizard .pw-stage-content .pw-delete-action {width:auto;min-width:2.25rem;padding-inline:.625rem;}


  .project-wizard .wizard-option { border-radius: var(--wizard-option-radius); }
  .project-wizard .wizard-control { border-radius: 9999px; }
  .project-wizard .wizard-ownership-choice { border-radius: 9999px; }
  .project-wizard .wizard-visibility-choice {
    border-radius: var(--wizard-card-radius);
  }
  .project-wizard .wizard-icon:where(:not([class*="rounded-"])) { border-radius: 9999px; }
  .project-wizard .wizard-footer {
    border-bottom-left-radius: var(--wizard-card-radius);
    border-bottom-right-radius: var(--wizard-card-radius);
  }

  .project-wizard-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  .project-wizard-form { container: project-form / inline-size; min-inline-size:0; }
  .project-wizard .pw-adaptive-pair,
  .project-wizard .pw-academic-grid { grid-template-columns:minmax(0,1fr); }
  @container project-form (min-width:34rem) {
    .project-wizard .pw-adaptive-pair { grid-template-columns:repeat(2,minmax(0,1fr)); }
  }
  @container project-form (min-width:44rem) {
    .project-wizard .pw-academic-grid { grid-template-columns:repeat(2,minmax(0,1fr)); column-gap:1.75rem; }
  }
  .project-wizard .pw-adaptive-pair > *,
  .project-wizard .pw-academic-grid > * { min-width:0; }

  .project-overview {
    display: none;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    align-items: stretch;
    padding: 0.5rem 0;
    border-radius: 9999px;
  }

  .project-overview > div + div {
    border-inline-start: 1px solid rgb(228 228 231 / .75);
  }
  .dark .project-overview > div + div {
    border-inline-start-color: rgb(63 63 70 / .8);
  }

  .project-wizard-form textarea { border-radius: 26px; }
  .project-wizard-form input:not([type="radio"]):not([type="checkbox"]),
  .project-wizard-form select { border-radius: 9999px; }
  .project-wizard-form p, .project-wizard-summary p,
  .project-wizard-form dd { overflow-wrap: anywhere; }

  .project-basics-grid,
  .project-fields-two,
  .project-fields-three {
    grid-template-columns: minmax(0, 1fr);
  }

  .project-wizard input[type="date"] { color-scheme: light; }
  .dark .project-wizard input[type="date"] { color-scheme: dark; }
  .project-wizard input[type="date"]::-webkit-calendar-picker-indicator { cursor: pointer; }

  .project-wizard input,
  .project-wizard textarea,
  .project-wizard select {
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 100%;
  }

  .pw-stepper-full { display: none; }
  .pw-stepper-compact { display: block; }
  .pw-step-hint { display: none; }

  .pw-summary-desktop { display: none; }
  .pw-summary-mobile { display: block; }

  summary.pw-summary-toggle::-webkit-details-marker { display: none; }

  .project-wizard .pw-progress-wide { display:none; }
  .project-wizard .pw-progress-compact { display:inline-flex; }
  .project-wizard .pw-progress-track { display:block; }
  @container project-wizard (min-width: 40rem) {
    .project-wizard .pw-progress-wide { display:inline-flex; }
    .project-wizard .pw-progress-compact { display:none; }
    .project-wizard .pw-progress-track { display:none; }
  }
  @container project-wizard (min-width: 48rem) {
    .pw-stepper-full { display: block; }
    .pw-stepper-compact { display: none; }
  }

  @container project-wizard (min-width: 64rem) {
    .project-overview { display: grid; }
    .project-wizard-body { grid-template-columns: minmax(0, 1fr) clamp(17rem, 23%, 22rem); }
    .pw-summary-desktop { display: block; }
    .pw-summary-mobile { display: none; }
    .project-wizard-summary { position: sticky; top: calc(3.75rem + 3.5rem + 0.75rem); }
  }

  /* The mobile/tablet footer stays in flow, not behind the floating app nav. */
  .project-wizard .wizard-footer { position: static; }
  @container project-wizard (min-width:64rem) {
    .project-wizard .wizard-footer { position:sticky; bottom:0; }
  }

  @container project-wizard (min-width: 75rem) {
    .pw-step-hint { display: block; }
  }

  @container project-form (min-width: 34rem) {
    .project-fields-two,
    .project-fields-three { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container project-form (min-width: 43rem) {
    .project-fields-three { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  @container project-form (min-width: 50rem) {
    .project-basics-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .project-basics-title { grid-column: 1 / -1; }
  }


  /* Header layout is based on actual card content width, not viewport width.
     The title never shares a row with a 100%-width actions block. */
  .project-wizard .wizard-page-head { container:pw-header / inline-size; min-inline-size:0; }
  .project-wizard .pw-header-layout {
    display:grid; grid-template-columns:minmax(0,1fr); align-items:center; gap:.875rem;
    min-inline-size:0; max-inline-size:100%;
  }
  .project-wizard .pw-header-identity { display:grid; grid-template-columns:auto minmax(0,1fr); align-items:start; gap:.75rem; min-width:0; }
  .project-wizard .pw-header-identity > * { min-width:0; }
  .project-wizard .pw-header-title-row { display:flex; flex-wrap:wrap; align-items:center; gap:.4rem .6rem; min-width:0; }
  .project-wizard .pw-header-title {
    max-inline-size:100%; min-inline-size:0; flex:0 1 auto;
    font-size:1.125rem; font-size:clamp(1.125rem,3.2cqi,1.5rem);
    line-height:1.3; white-space:normal; word-break:normal; overflow-wrap:break-word;
  }
  .project-wizard .pw-header-description { display:none; margin-top:.25rem; white-space:normal; word-break:normal; overflow-wrap:break-word; }
  .project-wizard .pw-header-actions {
    display:grid; grid-template-columns:minmax(0,1fr); align-items:center;
    gap:.5rem; min-width:0; width:100%; max-width:100%;
  }
  .project-wizard .pw-header-actions > * { width:100%; min-width:0; max-width:100%; }
  .project-wizard .pw-header-actions .pw-refresh { min-height:44px; height:44px; padding-inline:.75rem; gap:.4rem; color:#3D5875; background:#fff; }
  .project-wizard .pw-header-actions .pw-refresh[aria-busy="true"] { opacity:1; cursor:wait; border-color:#d7dfe7; color:#3D5875; }
  .dark .project-wizard .pw-header-actions .pw-refresh { color:#c8d8e9; background:#232326; }
  .dark .project-wizard .pw-header-actions .pw-refresh[aria-busy="true"] { border-color:#455365; }
  /* The same mascot is used for both idle and active refresh states.
     Fixed icon footprint prevents the button from resizing or jumping. */
  .project-wizard .pw-rabbit { --pw-rabbit-eye:#ffffff; display:inline-flex; flex:0 0 auto; align-items:center; justify-content:center; line-height:1; vertical-align:middle; pointer-events:none; }
  .dark .project-wizard .pw-rabbit { --pw-rabbit-eye:#18181b; }
  .project-wizard .pw-rabbit-inverse .pw-rabbit { --pw-rabbit-eye:#3D5875; }
  .dark .project-wizard .pw-rabbit-inverse .pw-rabbit { --pw-rabbit-eye:#4B6582; }
  .project-wizard .pw-rabbit-refresh[aria-busy="true"] { opacity:1; cursor:wait; }
  .project-wizard .pw-rabbit-refresh > span { flex-shrink:0; }
  .project-wizard .pw-rabbit-loading { min-height:44px; display:flex; align-items:center; justify-content:center; gap:.5rem; min-width:0; }
  .project-wizard .pw-header-actions .pw-copy {
    display:inline-flex; flex-wrap:nowrap; align-items:center; justify-content:center;
    gap:.5rem; padding-inline:.75rem; min-height:44px; height:44px; white-space:nowrap;
  }
  .project-wizard .pw-header-actions .pw-copy-code { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .project-wizard .pw-copy-icon { display:inline-flex; flex:0 0 25px; width:25px; align-items:center; justify-content:center; }
  @container pw-header (min-width:20rem) {
    .project-wizard .pw-header-layout[data-has-code="true"] .pw-header-actions { grid-template-columns:minmax(0,1fr) auto; }
  }
  @container pw-header (min-width: 25rem) {
    .project-wizard .pw-header-description { display:block; }
    .project-wizard .pw-header-layout[data-has-code="true"] .pw-header-actions { width:auto; justify-self:end; grid-template-columns:max-content max-content; }
  }
  @container pw-header (min-width: 34rem) {
    .project-wizard .pw-header-layout[data-has-code="false"] { grid-template-columns:minmax(0,1fr) auto; }
    .project-wizard .pw-header-layout[data-has-code="false"] .pw-header-actions { width:auto; min-width:8.5rem; }
    .project-wizard .pw-header-identity { align-items:center; }
  }
  @container pw-header (min-width: 49rem) {
    .project-wizard .pw-header-layout[data-has-code="true"] { grid-template-columns:minmax(0,1fr) auto; }
    .project-wizard .pw-header-layout[data-has-code="true"] .pw-header-actions { width:auto; grid-template-columns:max-content max-content; }
    .project-wizard .pw-header-layout[data-has-code="true"] .pw-copy { min-width:0; }
  }
  /* Skeleton uses the same responsive geometry, so loading cannot cause a
     temporary overflow or a large header layout shift. */
  .project-wizard .pw-header-skeleton-line { width:min(10rem,100%); }
  .project-wizard .pw-header-skeleton-description { width:min(18rem,100%); }
  .project-wizard .pw-skeleton-steps { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); }
  @container project-wizard (min-width:28rem) {
    .project-wizard .pw-skeleton-steps { grid-template-columns:repeat(3,minmax(0,1fr)); }
  }
  @container project-wizard (min-width:48rem) {
    .project-wizard .pw-skeleton-steps { grid-template-columns:repeat(6,minmax(0,1fr)); }
  }
  .project-wizard .pw-stage-content > .wizard-panel { box-shadow:0 1px 2px rgb(0 0 0 / .025); }
  .project-wizard .pw-stage-content { min-width:0; }
  .project-wizard .pw-stepper-compact { min-width:0; }
  .project-wizard .pw-stepper-compact ol {
    display:flex; align-items:center; gap:.375rem; overflow-x:auto;
    overflow-y:hidden; scrollbar-width:none; padding:.25rem 0;
    -webkit-overflow-scrolling:touch; overscroll-behavior-inline:contain;
  }
  .project-wizard .pw-stepper-compact ol::-webkit-scrollbar { display:none; }
  .project-wizard .pw-stepper-compact li { flex:0 0 auto; }
  .project-wizard .pw-stepper-compact button { white-space:nowrap; text-wrap:nowrap; min-height:44px; border:0; padding-inline:.75rem; }
  .project-wizard .pw-stepper-compact button:disabled { opacity:.85; }
  .project-wizard .wizard-footer { border:1px solid #e4e4e7; border-radius:var(--wizard-panel-radius); margin-top:.75rem; }
  .dark .project-wizard .wizard-footer { border-color:#3f3f46; }
  .project-wizard .wizard-footer button { line-height:1.25; min-width:0; white-space:normal; }
  .project-wizard .wizard-footer button > span { min-width:0; overflow-wrap:break-word; }
  .project-wizard .wizard-footer .pw-step-actions { grid-template-columns:repeat(2,minmax(0,1fr)); }
  @container project-form (min-width:28rem) {
    .project-wizard .wizard-footer .pw-step-actions[data-three="true"] { grid-template-columns:repeat(3,minmax(0,1fr)); }
  }
  @container project-form (max-width: 27.99rem) {
    .project-wizard .wizard-footer .pw-step-actions[data-three="true"] { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .project-wizard .wizard-footer .pw-step-actions[data-three="true"] > :last-child { grid-column:1/-1; }
  }
  .project-wizard :is(button,a):focus:not(:focus-visible) { outline:none; box-shadow:none; }
  .project-wizard .pw-surface-heading:focus { outline:none; }
  .project-wizard .pw-copy[data-copied="true"] { color:#047857; }
  .dark .project-wizard .pw-copy[data-copied="true"] { color:#6ee7b7; }
  .pw-floating-select-trigger[aria-invalid="true"] { border-color:#f87171; }
  .pw-floating-select-trigger:disabled { opacity:.6; cursor:not-allowed; }
  .pw-floating-select-option[aria-disabled="true"] { opacity:.5; cursor:not-allowed; }

  /* Floating dropdown: fixed portal above the content, independent of layout and modal clipping. */
  .pw-floating-select { width:100%; min-width:0; max-width:100%; align-self:start; }
  .pw-floating-select-trigger {
    display:flex; align-items:center; gap:.65rem; width:100%; min-width:0;
    min-height:44px; border:1px solid #e4e4e7; border-radius:999px;
    padding:.625rem .875rem; background:#fafafa; color:#18181b;
    font:inherit; font-size:.875rem; text-align:left; cursor:pointer;
  }
  .pw-floating-select-trigger:hover { background:#f4f4f5; }
  .pw-floating-select-trigger[aria-expanded="true"] { border-color:#a1a1aa; background:#fff; }
  .pw-floating-select-trigger:focus-visible { outline:2px solid #71717a; outline-offset:2px; }
  .pw-floating-select-value { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .pw-floating-select-chevron { color:#71717a; transition:transform .18s ease; }
  .pw-floating-select-trigger[aria-expanded="true"][data-placement="top"] .pw-floating-select-chevron { transform:rotate(180deg); }
  .pw-floating-select-list {
    position:fixed; z-index:10030; display:block; box-sizing:border-box; min-width:0;
    max-height:280px; padding:.25rem; visibility:hidden;
    box-shadow:0 14px 38px -12px rgb(15 23 42 / .28), 0 3px 8px rgb(15 23 42 / .07);
    overflow-y:auto; overflow-x:hidden; overscroll-behavior:contain;
    scrollbar-width:thin; border:1px solid #e4e4e7; border-radius:20px; background:#fff;
  }
  .pw-floating-select-option {
    display:flex; width:100%; min-width:0; align-items:center; gap:.5rem;
    min-height:42px; padding:.625rem .75rem; border-radius:15px; color:#3f3f46;
    font-size:.8125rem; line-height:1.4; text-align:left; cursor:pointer;
  }
  .pw-floating-select-option > :first-child { flex:1; min-width:0; overflow-wrap:anywhere; white-space:normal; }
  .pw-floating-select-option[data-active="true"] { background:#f4f4f5; }
  .pw-floating-select-option[aria-selected="true"] { color:#3D5875; background:#edf2f6; font-weight:600; }
  .dark .pw-floating-select-trigger { border-color:#3f3f46; background:#27272a; color:#f4f4f5; }
  .dark .pw-floating-select-trigger:hover, .dark .pw-floating-select-trigger[aria-expanded="true"] { background:#27272a; border-color:#71717a; }
  .dark .pw-floating-select-chevron { color:#a1a1aa; }
  .dark .pw-floating-select-list, .pw-floating-select-dark { background:#18181b; border-color:#3f3f46; box-shadow:0 14px 38px -12px rgb(0 0 0 / .7); }
  .dark .pw-floating-select-option, .pw-floating-select-dark .pw-floating-select-option { color:#e4e4e7; }
  .dark .pw-floating-select-option[data-active="true"], .pw-floating-select-dark .pw-floating-select-option[data-active="true"] { background:#27272a; }
  .dark .pw-floating-select-option[aria-selected="true"], .pw-floating-select-dark .pw-floating-select-option[aria-selected="true"] { color:#bfdbfe; background:#293b4d; }
  .pw-floating-select-option:hover:not([aria-selected="true"]) { background:#f4f4f5; }
  .dark .pw-floating-select-option:hover:not([aria-selected="true"]), .pw-floating-select-dark .pw-floating-select-option:hover:not([aria-selected="true"]) { background:#27272a; }


  @media (prefers-reduced-motion: reduce) {
    .pw-floating-select-list, .pw-floating-select-list * { animation:none !important; transition:none !important; }
    .project-wizard * { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
  }
`;

const card =
  'wizard-card min-w-0 border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const innerCard =
  'wizard-panel min-w-0 border border-zinc-200/90 bg-white dark:border-zinc-700/60 dark:bg-zinc-900';

const mutedPanel =
  'wizard-panel min-w-0 border border-zinc-200/90 bg-zinc-50/70 dark:border-zinc-700/60 dark:bg-zinc-800/40';

const muted = 'text-zinc-500 dark:text-zinc-400';

const labelClass =
  'mb-1.5 block text-[13px] font-medium text-zinc-800 dark:text-zinc-200 sm:text-sm';

const inputClass =
  'wizard-option min-h-11 w-full min-w-0 border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-400/15 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-rose-400 aria-[invalid=true]:focus:ring-rose-500/15 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-800 dark:focus:ring-zinc-400/15 sm:text-sm';

const primaryButton =
  'pw-rabbit-inverse inline-flex min-h-11 items-center justify-center gap-2 wizard-control border border-[#3D5875] bg-[#3D5875] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#324a63] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#3D5875]/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#6885A5] dark:bg-[#4B6582] dark:hover:bg-[#577494] sm:px-5';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 wizard-control border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/80 sm:px-4';

const ghostButton =
  'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-zinc-600 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:opacity-50 dark:text-zinc-300';

const dangerGhost = 'text-rose-600 dark:text-rose-400';

const iconBox =
  'wizard-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';

const TONES = {
  sky: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
  emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  amber: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  violet: 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30',
  pink: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
  indigo: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30',
  red: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
  neutral: 'bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  violet: 'text-violet-600 dark:text-violet-400',
  pink: 'text-rose-600 dark:text-rose-400',
  indigo: 'text-indigo-600 dark:text-indigo-400',
  red: 'text-rose-600 dark:text-rose-400',
  neutral: 'text-zinc-500 dark:text-zinc-400',
};

const EMPTY_ICON = 'text-zinc-400 dark:text-zinc-500';

const BASE_STEPS = [
  { id: 1, label: 'Basics', icon: FileText, tone: 'sky', hint: 'Title, problem and objectives' },
  { id: 2, label: 'Technologies', icon: Code2, tone: 'violet', hint: 'Stack and tools you will use' },
  { id: 3, label: 'Planning', icon: ClipboardList, tone: 'amber', hint: 'Modules and work structure' },
  { id: 4, label: 'Links', icon: Link2, tone: 'pink', hint: 'Repos, demo and design URLs' },
  { id: 5, label: 'Team', icon: Users, tone: 'amber', hint: 'Manage project participants' },
  { id: 6, label: 'Review', icon: ReviewIcon, tone: 'indigo', hint: 'Check everything and submit' },
];

const VISIBILITY_OPTIONS = [
  { value: 'private', label: 'Private (Personal)', desc: 'Only you can see this project. No teammate notifications.', icon: Lock, tone: 'violet' },
  { value: 'team', label: 'Team only', desc: 'Access is limited to the creator and accepted team members.', icon: Users, tone: 'amber' },
  { value: 'faculty', label: 'Faculty', desc: 'For projects that require a faculty supervisor.', icon: FacultyIcon, tone: 'violet' },
];

const LINK_TYPE_META = {
  github: { label: 'GitHub', icon: GitBranch, tone: 'neutral' },
  demo: { label: 'Live demo', icon: Rocket, tone: 'sky' },
  docs: { label: 'Documentation', icon: BookOpen, tone: 'indigo' },
  design: { label: 'Design', icon: PenTool, tone: 'pink' },
  video: { label: 'Video', icon: Video, tone: 'amber' },
  other: { label: 'Other', icon: Globe, tone: 'neutral' },
};

const MEMBER_ROLES = ['Team Lead', 'Developer', 'Designer', 'Researcher', 'Tester', 'Documentation'];
let memberSlotSequence = 0;

const emptyMember = () => ({
  slotId: `member-${++memberSlotSequence}`,
  full_name: '',
  avatar_url: '',
  student_id: null,
  registrationAuto: false,
  rollAuto: false,
  registration_number: '',
  roll_number: '',
  branch: '',
  semester: '',
  session: '',
  academic_year: '',
  role: '',
  status: 'idle',
  lookupStatus: 'idle',
  lookupMessage: '',
  inviteError: '',
});

const defaultForm = {
  title: 'Untitled project',
  short_description: '',
  problem_statement: '',
  objectives: [''],
  project_type: 'major',
  ownership_mode: 'team',
  category_id: null,
  stage: 'planning',
  duration_preset: '3-6',
  duration_min_months: 3,
  duration_max_months: 6,
  start_date: '',
  target_end_date: '',
  visibility: 'team',
};

const normalizeReg = (value) => String(value || '').trim().toLowerCase();

const extractStudentProfileFromDb = async ({ registrationNumber, rollNumber }) => {
  const reg = String(registrationNumber || '').trim();
  const roll = String(rollNumber || '').trim();
  if (!reg && !roll) return null;

  const matches = (student) =>
    student?.id &&
    (!reg || normalizeReg(student.registration_number) === normalizeReg(reg)) &&
    (!roll || normalizeReg(student.roll_number) === normalizeReg(roll));

  const response =
    typeof api.lookupTeamStudent === 'function'
      ? await api.lookupTeamStudent(reg, roll)
      : await api.getStudentByIdentifiers(reg, roll);

  const data = response?.data ?? response;
  const candidates = Array.isArray(data?.students) ? data.students
    : data?.student ? [data.student]
    : Array.isArray(data) ? data : null;

  if (!candidates) throw new Error('Unexpected student response.');

  const verified = candidates.filter(matches);
  if (verified.length > 1) {
    throw Object.assign(new Error('Multiple students match.'), { code: 'AMBIGUOUS_STUDENT' });
  }
  return verified[0] || null;
};

const academicText = (value) => String(value ?? '').trim();

function AcademicInformation({ person, compact = false, collapsible = true, review = false }) {
  const branchValue = academicText(person?.branch || person?.department);
  const semesterValue = academicText(person?.semester);
  const rows = [
    ['Registration no.', person?.registration_number, Hash, 'violet'],
    ['Roll no.', person?.roll_number, CheckCircle2, 'emerald'],
    ['Branch', branchValue, BookOpen, 'sky'],
    ['Semester', semesterValue, GraduationCap, 'orange'],
    ['Session', person?.session_year || person?.session, CalendarDays, 'sky'],
    ['Academic year', person?.academic_year, Layers, 'violet'],
  ];
  const content = (
    <div className={cn('grid min-w-0', review ? 'grid-cols-1' : 'pw-academic-grid border-t border-zinc-100 dark:border-zinc-700/70')}>
      {(review ? [rows] : [rows.slice(0, 3), rows.slice(3)]).map((column, index) => (
        <dl key={index} className="min-w-0 divide-y divide-zinc-100 dark:divide-zinc-800">
          {column.map(([label, value, RowIcon, tone]) => {
            const text = academicText(value);
            return (
              <div key={label} className={cn('pw-academic-row min-w-0', compact ? 'py-2.5' : 'py-3')}>
                <dt className="flex min-w-0 items-start gap-1.5 text-xs font-medium leading-5 text-zinc-500 dark:text-zinc-400 sm:text-sm">
                  <RowIcon size={15} className={cn('mt-0.5 shrink-0', text ? (ICON[tone] || ICON.amber) : EMPTY_ICON)} />
                  {label}
                </dt>
                <dd className={cn('min-w-0 break-words text-right text-sm font-semibold leading-5 [overflow-wrap:anywhere]', text ? 'text-zinc-900 dark:text-zinc-100' : cn(muted, 'font-normal'))}>
                  {text || 'Not specified'}
                </dd>
              </div>
            );
          })}
        </dl>
      ))}
    </div>
  );
  const heading = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-emerald-600 dark:bg-zinc-800 dark:text-emerald-300">
        <GraduationCap size={18} />
      </span>
      <span className="min-w-0 flex-1 text-sm font-semibold text-zinc-950 dark:text-white sm:text-base">
        Academic Information
      </span>
    </>
  );
  if (review && collapsible) {
    return (
      <details className="group min-w-0">
        <summary className="pw-summary-toggle flex min-h-11 cursor-pointer list-none items-center gap-2.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-semibold text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
          <GraduationCap size={17} className={ICON.sky}/>
          <span className="min-w-0 flex-1">Academic details</span>
          <ChevronDown size={16} className="shrink-0 transition-transform group-open:rotate-180"/>
        </summary>
        <div className="mt-2">{content}</div>
      </details>
    );
  }
  if (collapsible) {
    return (
      <details className={cn(card, 'group w-full min-w-0 overflow-hidden')}>
        <summary className="pw-summary-toggle flex cursor-pointer list-none items-center gap-3 p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400 sm:p-4">
          {heading}
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 dark:border-zinc-700 dark:text-zinc-300">
            <ChevronDown size={16} className="transition-transform group-open:rotate-180" />
          </span>
        </summary>
        <div className="px-3 pb-2 sm:px-4 sm:pb-3">{content}</div>
      </details>
    );
  }
  return (
    <section className="w-full min-w-0">
      <div className="mb-2 flex items-center gap-2">{heading}</div>
      {content}
    </section>
  );
}

function MemberLookupIndicator({ member }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const hasId = Boolean(academicText(member.registration_number) || academicText(member.roll_number));
  if (!hasId) return null;
  const loading = member.lookupStatus === 'loading';
  const matched = member.lookupStatus === 'found' && Boolean(member.student_id);
  const tip = loading ? 'Finding student profile…' : matched ? 'Student information matched' :
    member.lookupMessage || 'Not matched. You can continue with manual details.';
  const Icon = matched ? CheckCircle2 : AlertTriangle;
  return (
    <span className="group relative inline-flex shrink-0">
      <button type="button" aria-label={tip} aria-busy={loading} aria-describedby={id} aria-expanded={open} onClick={() => setOpen((v) => !v)} onBlur={() => setOpen(false)}
        className={cn('flex h-9 w-9 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400', loading ? 'border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800' : matched ? 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300' : 'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300')}>
        {loading?<WizardRabbit size={25}/>:<Icon size={17}/>} 
      </button>
      <span id={id} role="tooltip" className={cn('pointer-events-none absolute right-0 top-full z-30 mt-2 w-52 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium leading-5 text-zinc-700 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200', open ? 'block' : 'hidden group-hover:block group-focus-within:block')}>{tip}</span>
    </span>
  );
}

const hasMemberIdentifiers = (member) => Boolean(academicText(member.registration_number) || academicText(member.roll_number));
const hasMemberInput = (member) => Boolean(member && (
  member.student_id || ['full_name','registration_number','roll_number','branch','semester','session','academic_year','role']
    .some(key => academicText(member[key]))
));
const isSelfMember = (member, ownerId, ownerProfile) => {
  if (!member) return false;
  if (member.student_id && ownerId) return String(member.student_id) === String(ownerId);
  const reg=normalizeReg(member.registration_number);
  const ownerReg=normalizeReg(ownerProfile?.registration_number);
  if (reg && ownerReg) return reg === ownerReg;
  const roll=normalizeReg(member.roll_number);
  const ownerRoll=normalizeReg(ownerProfile?.roll_number);
  const branch=normalizeReg(member.branch);
  const ownerBranch=normalizeReg(ownerProfile?.branch || ownerProfile?.department);
  return Boolean(!reg && roll && ownerRoll && roll === ownerRoll && (!branch || !ownerBranch || branch === ownerBranch));
};
const canInviteMember = (member, ownerId, ownerProfile) => member.lookupStatus === 'found' && Boolean(member.student_id) && !isSelfMember(member,ownerId,ownerProfile) && member.status !== 'sent';
// Project ownership is persisted by the server; do not send the owner as a duplicate teammate.
const projectRosterPayload = (members, ownerId, ownerProfile) => members
  .filter(member => !isSelfMember(member,ownerId,ownerProfile) && hasMemberIdentifiers(member))
  .map(member => ({
    full_name: academicText(member.full_name),
    registration_number: academicText(member.registration_number),
    roll_number: academicText(member.roll_number),
    department: academicText(member.branch),
    semester: academicText(member.semester),
    academic_year: academicText(member.academic_year),
    responsibility: academicText(member.role),
  }));

function getCreatorContext(project, user, profile) {
  const creatorId = project?.created_by || user?.id;
  const isCurrentUser = Boolean(creatorId && user?.id && String(creatorId) === String(user.id));
  const matchesCreator = person => {
    const id = person?.student_id || person?.linked_student_id || person?.student?.id || person?.id;
    return Boolean(id && creatorId && String(id) === String(creatorId));
  };
  const roster = Array.isArray(project?.roster) ? project.roster : [];
  const membership = Array.isArray(project?.members) ? project.members : [];
  const savedRoster = roster.find(matchesCreator);
  const savedMember = membership.find(matchesCreator);
  const savedOwner = project?.owner || project?.creator || {};
  const creatorProfile = {
    ...(matchesCreator(savedOwner) ? savedOwner : {}),
    ...savedRoster, ...savedRoster?.student,
    ...savedMember, ...savedMember?.student,
    ...(isCurrentUser ? profile : {}),
  };
  const leader = membership.find(m => m.team_role === 'leader' && m.membership_status === 'active');
  return {
    creatorId,
    creatorUser: isCurrentUser ? user : {id:creatorId},
    creatorProfile,
    leaderId: leader?.student_id || leader?.student?.id || creatorId,
  };
}

function mergeReviewOwner(user,profile,selfEntries) {
  const typed = selfEntries.reduce((merged,member)=>Object.fromEntries(
    [...new Set([...Object.keys(merged),...Object.keys(member)])].map(key=>[key,academicText(member[key]) ? member[key] : merged[key]])
  ),{});
  const value=(...items)=>items.find(item=>academicText(item)) ?? '';
  return {
    ...profile,
    student_id:user?.id || profile?.id || typed.student_id,
    full_name:value(typed.full_name,profile?.full_name,profile?.name,user?.user_metadata?.full_name,user?.user_metadata?.name,'Student'),
    avatar_url:value(typed.avatar_url,profile?.avatar_url,user?.user_metadata?.avatar_url),
    registration_number:value(typed.registration_number,profile?.registration_number),
    roll_number:value(typed.roll_number,profile?.roll_number),
    branch:value(typed.branch,profile?.branch,profile?.department),
    semester:value(typed.semester,profile?.semester),
    session:value(typed.session,profile?.session_year,profile?.session),
    academic_year:value(typed.academic_year,profile?.academic_year),
    role:value(typed.role,'Project owner'),
  };
}

function mergeSavedTeam(project,ownerId,ownerProfile) {
  const roster=Array.isArray(project.roster) ? project.roster : [];
  const membership=Array.isArray(project.members) ? project.members : [];
  const people=[
    ...roster.map(person=>({...person,...(person.student || {}),linked_student_id:person.linked_student_id || person.student_id || person.student?.id})),
    ...membership.filter(member=>member.membership_status==='active').map(member=>({
      ...member,...(member.student || {}),
      linked_student_id:member.student_id || member.student?.id,
      responsibility:member.responsibility,
      alreadyJoined:true,
    })),
  ];
  const output=[];
  people.forEach(person=>{
    const candidate={...person,student_id:person.linked_student_id,branch:person.branch || person.department};
    if (isSelfMember(candidate,ownerId,ownerProfile) || (person.is_leader && String(project.created_by || '') === String(ownerId || '') && !candidate.student_id) || (!hasMemberIdentifiers(candidate) && !candidate.student_id)) return;
    const reg=normalizeReg(candidate.registration_number),roll=normalizeReg(candidate.roll_number);
    const same=output.findIndex(item=>{
      if (candidate.student_id && item.student_id) return String(candidate.student_id)===String(item.student_id);
      const itemReg=normalizeReg(item.registration_number);
      if (reg && itemReg) return reg===itemReg;
      const itemBranch=normalizeReg(item.branch),branch=normalizeReg(candidate.branch);
      return Boolean(roll && normalizeReg(item.roll_number)===roll && (!branch || !itemBranch || itemBranch===branch));
    });
    if (same<0) {output.push(candidate);return;}
    const old=output[same];
    const merged={...old};
    Object.entries(candidate).forEach(([key,value])=>{if(value != null && academicText(value)) merged[key]=value;});
    merged.alreadyJoined=Boolean(old.alreadyJoined || candidate.alreadyJoined);
    output[same]=merged;
  });
  return output.map(member=>{
    const fullName=member.full_name==='Unmatched student'?'':academicText(member.full_name || member.name);
    const studentId=member.student_id || null;
    return {
      ...emptyMember(),
      full_name:fullName,
      avatar_url:academicText(member.avatar_url),
      registration_number:academicText(member.registration_number),
      roll_number:academicText(member.roll_number),
      branch:academicText(member.branch || member.department),
      semester:academicText(member.semester),
      session:academicText(member.session_year || member.session),
      academic_year:academicText(member.academic_year),
      role:academicText(member.responsibility || member.role),
      student_id:studentId,
      status:member.alreadyJoined?'sent':'idle',
      lookupStatus:studentId && fullName?'found':hasMemberIdentifiers(member)?'loading':'idle',
    };
  });
}

const detectLinkType = (url) => {
  const value = String(url || '').toLowerCase();
  if (/github\.com|gitlab\.com|bitbucket\.org/.test(value)) return 'github';
  if (/figma\.com|dribbble\.com|behance\.net/.test(value)) return 'design';
  if (/youtube\.com|youtu\.be|vimeo\.com|loom\.com/.test(value)) return 'video';
  if (/notion\.|docs\.google|drive\.google|readthedocs|gitbook/.test(value)) return 'docs';
  if (/vercel\.app|netlify\.app|herokuapp\.com|onrender\.com|pages\.dev/.test(value)) return 'demo';
  return null;
};

const cleanTechnologyName = (value) => String(value ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ');
const technologyKey = (value) => cleanTechnologyName(value).toLowerCase();
const DEFAULT_TECH_CATEGORIES = ['Frontend', 'Backend', 'Database', 'AI and data', 'DevOps', 'Mobile', 'Cloud', 'Design', 'Programming language', 'Other'];

const techIcon = (category) => {
  const c = String(category || '').toLowerCase();
  if (/front|ui|web|css|html/.test(c)) return LayoutTemplate;
  if (/back|server|api|runtime/.test(c)) return Server;
  if (/data|sql|storage/.test(c)) return Database;
  if (/mobile|android|ios/.test(c)) return Smartphone;
  if (/cloud|devops|deploy|host/.test(c)) return Cloud;
  if (/\bai\b|ml|machine|learning/.test(c)) return Brain;
  if (/design|ux/.test(c)) return Palette;
  if (/embedded|iot|hardware/.test(c)) return Cpu;
  if (/lang/.test(c)) return Braces;
  return Code2;
};

const formatDate = (value) => {
  if (!value) return 'Not set';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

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

function SectionHeading({ icon: Icon, title, description, tone = 'neutral', filled = false }) {
  return (
    <div className="pw-section-heading mb-4 gap-3 border-b border-zinc-100 pb-3 dark:border-zinc-800">
      <div className={cn(iconBox, 'h-10 w-10 sm:h-11 sm:w-11', filled ? ICON[tone] : EMPTY_ICON)}>
        <Icon aria-hidden="true" size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-base font-semibold leading-snug tracking-tight text-zinc-950 dark:text-white">{title}</h3>
        <p className={cn('mt-1 max-w-prose text-[13px] leading-5 sm:text-sm sm:leading-6', muted)}>{description}</p>
      </div>
    </div>
  );
}

function WizardSelect({ id: controlId, value, onChange, children, disabled, label, 'aria-label': ariaLabel, 'aria-required': required, 'aria-invalid': invalid, 'aria-describedby': describedBy }) {
  const options = Children.toArray(children).filter((option) => isValidElement(option) && option.type === 'option').map((option) => ({
    value: String(option.props.value ?? ''),
    label: Children.toArray(option.props.children).map((part) => String(part)).join(''),
    disabled: Boolean(option.props.disabled),
  }));
  const fieldLabel = ariaLabel || label || 'Choose option';
  const id = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = options.findIndex((option) => option.value === String(value ?? ""));
  const activeIndex = Math.min(Math.max(0, active), Math.max(0, options.length - 1));

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!rootRef.current?.contains(event.target) && !listRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('click', closeOutside);
    return () => document.removeEventListener('click', closeOutside);
  }, [open]);

  // Keep the portal anchored on scroll; flip only when there is insufficient
  // space below. If the field scrolls offscreen, pin the menu to the viewport edge.
  useLayoutEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const list = listRef.current;
    if (!trigger || !list) return;
    if (disabled) { setOpen(false); return; }
    let frame = 0;
    function positionPopup() {
      const rect = trigger.getBoundingClientRect();
      const viewport = window.visualViewport;
      const left = viewport?.offsetLeft || 0;
      const top = viewport?.offsetTop || 0;
      const width = viewport?.width || document.documentElement.clientWidth;
      const height = viewport?.height || document.documentElement.clientHeight;
      const edge = 8, gap = 7;
      const topEdge = top + edge, bottomEdge = top + height - edge;
      const popupWidth = Math.min(rect.width, Math.max(1, width - 2 * edge));
      const maxHeight = Math.max(1, Math.min(280, height - 2 * edge, Math.max(112, Math.floor(height * .5))));
      list.style.width = popupWidth + 'px';
      list.style.maxHeight = maxHeight + 'px';
      const desired = Math.min(list.scrollHeight + 2, maxHeight);
      const below = Math.max(0, Math.min(bottomEdge - topEdge, bottomEdge - Math.max(topEdge, rect.bottom + gap)));
      const above = Math.max(0, Math.min(bottomEdge - topEdge, Math.min(bottomEdge, rect.top - gap) - topEdge));
      const placement = below >= desired || below >= above ? 'bottom' : 'top';
      const room = placement === 'bottom' ? below : above;
      // When a tall field occupies the visible area, preserve usable options.
      const menuHeight = Math.min(desired, room >= Math.min(88, desired) ? room : bottomEdge - topEdge);
      const anchorY = placement === 'bottom' ? rect.bottom + gap : rect.top - gap - menuHeight;
      const y = Math.max(topEdge, Math.min(anchorY, bottomEdge - menuHeight));
      const x = Math.max(left + edge, Math.min(rect.left, left + width - edge - popupWidth));
      list.style.left = x + 'px';
      list.style.top = y + 'px';
      list.style.maxHeight = menuHeight + 'px';
      list.style.visibility = 'visible';
      list.classList.toggle('pw-floating-select-dark', Boolean(trigger.closest('.dark')));
      list.dataset.placement = placement;
      trigger.dataset.placement = placement;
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
      delete trigger.dataset.placement;
    };
  }, [open, options.length, disabled]);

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
    if (disabled || !options.length) return;
    setActive(index);
    setOpen(true);
  }
  function choose(index) {
    if (disabled || !options[index] || options[index].disabled) return;
    const next = options[index].value;
    onChange?.({ target: { value: next }, currentTarget: { value: next } });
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
    <div ref={rootRef} className="pw-floating-select">
      <button ref={triggerRef} type="button" id={controlId} role="combobox" aria-label={fieldLabel} disabled={disabled} aria-required={required} aria-invalid={invalid} aria-describedby={describedBy}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined}
        aria-activedescendant={open && options.length ? id + '-' + activeIndex : undefined}
        className="pw-floating-select-trigger"
        onClick={() => open ? setOpen(false) : showList()}
        onKeyDown={onKeyDown}
        onBlur={(event) => { if (event.relatedTarget && !rootRef.current?.contains(event.relatedTarget) && !listRef.current?.contains(event.relatedTarget)) setOpen(false); }}
      >
        
        <span className="pw-floating-select-value" title={options[selected]?.label}>{options[selected]?.label || String(value || fieldLabel)}</span>
        <ChevronDown size={14} className="pw-floating-select-chevron" />
      </button>
      {open && typeof document !== 'undefined' && createPortal(
        <div ref={listRef} id={id} role="listbox" aria-label={fieldLabel} className="pw-floating-select-list">
          {options.map((option, index) => (
            <div key={option.value} id={id + '-' + index} role="option"
              aria-selected={option.value === String(value ?? "")} aria-disabled={option.disabled || undefined} data-active={index === activeIndex}
              className="pw-floating-select-option"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
            >
              <span>{option.label}</span>
              {option.value === String(value ?? "") && <Check size={15} className="shrink-0" />}
            </div>
          ))}
        </div>, document.body
      )}
    </div>
  );
}


function Field({ label, required, error, hint, counter, children, className, icon: FieldIcon, filled = false, tone = 'sky', processing=false, processingLabel='Loading…' }) {
  const generatedId = useId();
  const isControl =
    isValidElement(children) && ['input', 'select', 'textarea'].includes(children.type);
  const controlId = isControl ? children.props.id || generatedId : undefined;
  const messageId = `${generatedId}-message`;
  const isSelect = isControl && children.type === 'select';
  const control = isControl
    ? cloneElement(children, {
        id: controlId,
        'aria-required': required || children.props['aria-required'],
        'aria-invalid': error ? true : children.props['aria-invalid'],
        'aria-describedby':
          [children.props['aria-describedby'], (error || hint) && messageId].filter(Boolean).join(' ') || undefined,
        className: cn(children.props.className, isSelect && 'appearance-none pr-10'),
      })
    : children;

  return (
    <div className={cn('min-w-0', className)}>
      {label && (
        <label htmlFor={controlId} className={cn(labelClass, 'flex items-center gap-1.5')}>
          {FieldIcon && (
            <FieldIcon
              aria-hidden="true"
              size={14}
              className={cn('shrink-0', filled ? ICON[tone] : EMPTY_ICON)}
            />
          )}
          <span>
            {label}
            {required && <span aria-hidden="true" className="ml-1 text-zinc-500">*</span>}
          </span>
        </label>
      )}
      {isSelect ? (
        <WizardSelect {...control.props} label={label} />
      ) : (
        control
      )}
      {processing&&<p role="status" className={cn('mt-1.5 flex min-w-0 items-center gap-1.5 text-xs',muted)}><WizardRabbit size={22}/> {processingLabel}</p>}
      {(error || hint || counter) && (
        <div className="mt-1.5 flex items-start justify-between gap-3 text-xs leading-5">
          <p
            id={messageId}
            className={cn('flex min-w-0 items-start gap-1.5', error ? 'text-rose-600 dark:text-rose-400' : muted)}
          >
            {error && <AlertTriangle aria-hidden="true" size={13} className="mt-1 shrink-0" />}
            <span>{error || hint}</span>
          </p>
          {counter && <span className={cn('shrink-0 tabular-nums', muted)}>{counter}</span>}
        </div>
      )}
    </div>
  );
}

function InfoNote({ icon: Icon = Info, tone = 'sky', title, children, filled = true }) {
  return (
    <div className={cn(mutedPanel, 'flex items-start gap-2.5 p-3 sm:gap-3 sm:p-4')}>
      <div className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', filled ? ICON[tone] : EMPTY_ICON)}>
        <Icon size={15} />
      </div>
      <div className={cn('min-w-0 text-[13px] leading-5 sm:text-sm sm:leading-6', muted)}>
        {title && <p className="mb-0.5 font-medium text-zinc-900 dark:text-white">{title}</p>}
        {children}
      </div>
    </div>
  );
}

const STATUS_LABELS = {
  sent: 'Invited',
  pending: 'Pending',
  accepted: 'Accepted',
  declined: 'Declined',
  expired: 'Expired',
};

function StatusBadge({ status }) {
  const tone =
    status === 'accepted' || status === 'sent'
      ? TONES.emerald
      : status === 'pending'
        ? TONES.amber
        : status === 'declined' || status === 'expired'
          ? TONES.red
          : TONES.neutral;
  const Icon =
    status === 'accepted' || status === 'sent'
      ? CheckCircle2
      : status === 'pending'
        ? Clock3
        : status === 'declined' || status === 'expired'
          ? X
          : Circle;

  return (
    <span className={cn('inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium', tone)}>
      <Icon aria-hidden="true" size={12} />
      {STATUS_LABELS[status] || status}
    </span>
  );
}

function SummaryItem({ done, label, value, icon: Icon, tone, onClick }) {
  const body = (
    <>
      <span className="flex min-w-0 items-center gap-2.5">
        <span className={cn(iconBox, 'h-8 w-8', done ? (ICON[tone] || ICON.neutral) : EMPTY_ICON)}>
          <Icon aria-hidden="true" size={15} />
        </span>
        <span className={cn('truncate font-medium', done ? 'text-zinc-900 dark:text-white' : 'text-zinc-500 dark:text-zinc-400')}>{label}</span>
      </span>
      <span
        className={cn(
          'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold tabular-nums',
          done ? TONES[tone] || TONES.emerald : TONES.neutral,
        )}
      >
        {value}
      </span>
    </>
  );

  return (
    <li>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="-mx-1.5 flex w-[calc(100%+0.75rem)] items-center justify-between gap-2 rounded-lg px-1.5 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
        >
          {body}
        </button>
      ) : (
        <div className="flex items-center justify-between gap-2 py-2.5 text-sm">{body}</div>
      )}
    </li>
  );
}

function MiniStat({ label, value, tone = 'neutral', icon: Icon = Circle, filled = false }) {
  return (
    <div className="pw-mini-stat">
      <div className={cn('pw-mini-stat-label text-xs font-medium leading-snug', muted)}>
        <Icon aria-hidden="true" size={14} className={cn('shrink-0', filled ? (ICON[tone] || TONES.neutral) : EMPTY_ICON)} />
        <span>{label}</span>
      </div>
      <p className="shrink-0 text-sm font-semibold tabular-nums text-zinc-950 dark:text-white">{value}</p>
    </div>
  );
}

function ProgressRing({ percent, size = 64, stroke = 6 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-zinc-200 dark:stroke-white/10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-[#3D5875] transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none dark:stroke-[#6885A5]"
        />
      </svg>
      <span
        className={cn(
          'absolute inset-0 flex items-center justify-center font-semibold tabular-nums text-zinc-950 dark:text-white',
          size < 48 ? 'text-[10px]' : 'text-sm',
        )}
      >
        {percent}%
      </span>
    </div>
  );
}

function ReviewSection({ icon: Icon, tone, title, onEdit, children, filled = false }) {
  return (
    <section className={cn(innerCard, 'pw-review-card p-4 sm:p-5')}>
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-zinc-100 pb-3 dark:border-zinc-800">
        <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-white">
          <span className={cn(iconBox, 'h-8 w-8', filled ? ICON[tone] : EMPTY_ICON)}>
            <Icon aria-hidden="true" size={15} />
          </span>
          <span className="pw-review-title min-w-0 text-[15px] leading-snug">{title}</span>
        </h3>
        {onEdit && (
          <button type="button" onClick={onEdit} className={cn(secondaryButton, 'min-h-9 shrink-0 px-3 text-xs')} aria-label={`Edit ${title}`}>
            <Pencil aria-hidden="true" size={13} /> <span>Edit</span>
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function ReviewPersonCard({ person, owner=false, leader=false, you=false, index=0 }) {
  const initials=academicText(person.full_name).split(/\s+/).filter(Boolean).slice(0,2).map(word=>word[0]).join('').toUpperCase();
  const needsId=!owner && !hasMemberIdentifiers(person) && !person.student_id;
  return <li className={cn(innerCard,'pw-review-person flex min-w-0 flex-col')}>
    <div className="flex min-w-0 items-start gap-3 border-b border-zinc-100 p-4 dark:border-zinc-700/60">
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-100 text-base font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200" aria-hidden="true">
        {initials || <User size={21}/>}
        {person.avatar_url && <img src={person.avatar_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" onError={event=>{event.currentTarget.style.display='none';}}/>}
      </span>
      <div className="min-w-0 flex-1">
        <h4 className="break-words text-base font-semibold text-zinc-950 dark:text-white">{person.full_name || `Member ${index+1}`}</h4>
        <p className={cn('mt-0.5 break-words text-xs',muted)}>{person.role || (owner?'Project owner':leader?'Team leader':'Team member')}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {owner && <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',TONES.emerald)}><User size={12}/>Owner</span>}
          {leader && <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',TONES.violet)}><LeaderIcon size={12}/>Leader</span>}
          {you && <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold',TONES.sky)}>You</span>}
          {!owner && (person.status==='sent' ? <StatusBadge status="sent"/> :
            <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',person.lookupStatus==='found'?TONES.emerald:TONES.amber)}>{person.lookupStatus==='found'?<CheckCircle2 size={12}/>:<User size={12}/>} {person.lookupStatus==='found'?'Matched':needsId?'ID required':'Manual details'}</span>)}
        </div>
      </div>
      {!owner && <MemberLookupIndicator member={person}/>}
    </div>
    <div className="flex-1 p-4"><AcademicInformation person={person} compact review/></div>
  </li>;
}

function ReviewTeam({ count, solo, onEdit, children, summary }) {
  const [expanded, setExpanded] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  const contentId = useId();
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const sync = (event) => setExpanded(event.matches);
    media.addEventListener?.('change', sync);
    return () => media.removeEventListener?.('change', sync);
  }, []);
  return (
    <section className={cn(innerCard, 'pw-review-card p-4 sm:p-5')}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <h3 className="flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-white">
          <Users size={17} className={ICON.emerald}/>
          <span>{solo ? 'Project owner' : 'Project team'}</span>
        </h3>
        <button type="button" className={cn(secondaryButton, 'min-h-10 shrink-0 gap-1.5 text-xs sm:text-sm')} aria-expanded={expanded} aria-controls={contentId} onClick={() => setExpanded(value => !value)}>
          {count} {count === 1 ? 'member' : 'members'}
          <ChevronDown size={15} className={cn('transition-transform', expanded && 'rotate-180')}/>
        </button>
      </div>
      <div id={contentId} hidden={!expanded}>
        <div className="mb-3 mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          {summary && <p className={cn('min-w-0 flex-1 text-xs leading-5', muted)}>{summary}</p>}
          <button type="button" onClick={onEdit} className={cn(secondaryButton, 'ml-auto min-h-9 shrink-0 px-3 text-xs')}><Pencil size={13}/> Edit team</button>
        </div>
        <ul className="pw-review-roster list-none">{children}</ul>
      </div>
    </section>
  );
}

function EmptyLine({ children }) {
  return <p className={cn('text-sm leading-5', muted)}>{children}</p>;
}

function SummaryContent({ form, typeLabel, visibilityMeta, checklist, step, onGo, acceptedInvites, pendingInvites }) {
  const hasTitle = Boolean(form.title?.trim() && form.title.trim() !== 'Untitled project');

  return (
    <>
      <div className="wizard-panel border border-zinc-100 bg-zinc-50/60 p-3 dark:border-zinc-400/20 dark:bg-zinc-400/10">
        <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">{form.title || 'Untitled project'}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium capitalize', hasTitle ? TONES.indigo : TONES.neutral)}>
            <Flag aria-hidden="true" size={11} className={hasTitle ? undefined : EMPTY_ICON} /> {typeLabel}
          </span>
          <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium capitalize', form.ownership_mode === 'solo' ? TONES.violet : form.ownership_mode === 'team' ? TONES.amber : TONES.neutral)}>
            {form.ownership_mode === 'solo' ? <User aria-hidden="true" size={11} /> : <Users aria-hidden="true" size={11} />}
            {form.ownership_mode === 'solo' ? 'Personal' : 'Team project'}
          </span>
          <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium', form.visibility ? TONES[visibilityMeta.tone] : TONES.neutral)}>
            <visibilityMeta.icon aria-hidden="true" size={11} /> {visibilityMeta.label}
          </span>
        </div>
      </div>

      <ul className="mt-2 divide-y divide-zinc-100 dark:divide-white/[0.06]">
        {checklist.map((item) => (
          <SummaryItem
            key={item.key}
            done={item.done}
            label={item.label}
            value={item.value}
            icon={item.icon}
            tone={item.tone}
            onClick={item.go <= step && item.go !== step ? () => onGo(item.go) : undefined}
          />
        ))}
      </ul>

      {form.ownership_mode === 'team' && (
        <div className="mt-3 flex items-center gap-2 border-t border-zinc-100 pt-3 text-xs dark:border-white/[0.06]">
          <Clock3 aria-hidden="true" size={13} className={acceptedInvites.length || pendingInvites.length ? ICON.amber : EMPTY_ICON} />
          <span className={muted}>
            {acceptedInvites.length} accepted · {pendingInvites.length} pending
          </span>
        </div>
      )}
    </>
  );
}

function ProjectWizardSkeleton({ pageRef, projectId }) {
  return (
    <div ref={pageRef} className="project-wizard w-full min-w-0 space-y-3.5 pb-6 text-zinc-950 dark:text-white sm:space-y-5 sm:pb-10">
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb
          items={[
            { label: 'Projects', to: '/app/projects', icon: FolderOpen },
            {
              label: projectId ? 'Continue setup' : 'New project',
              icon: projectId ? FileText : FilePlus2,
            },
          ]}
        />
      </div>

      <div className={cn(card, 'wizard-page-head p-4 sm:p-5')}>
        <div className="pw-header-layout" data-has-code={projectId?'true':'false'}>
          <div className="pw-header-identity">
            <div className="h-10 w-10 shrink-0 rounded-full bg-zinc-100 dark:bg-zinc-800 sm:h-11 sm:w-11" />
            <div className="min-w-0 space-y-2">
              <div className="pw-header-skeleton-line h-5 rounded-full bg-zinc-100 dark:bg-zinc-800" />
              <div className="pw-header-skeleton-description h-3.5 rounded-full bg-zinc-100 dark:bg-zinc-800" />
            </div>
          </div>
          <div className="pw-header-actions">
            {projectId&&<div className="h-11 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800" />}
            <div role="status" className={cn('pw-rabbit-loading rounded-full border border-zinc-200 dark:border-zinc-700 text-sm font-medium',muted)}>
              <WizardRabbit size={30}/> Loading project…
            </div>
          </div>
        </div>
      </div>

      <div className={cn(card, 'animate-pulse p-4 sm:p-5')}>
        <div className="flex items-center justify-between gap-3">
          <div className="h-5 w-36 min-w-0 max-w-full rounded-full bg-zinc-100 dark:bg-zinc-800" />
          <div className="h-4 w-24 min-w-0 max-w-full rounded-full bg-zinc-100 dark:bg-zinc-800" />
        </div>
        <div className="pw-skeleton-steps mt-4 grid gap-2">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="h-10 rounded-full bg-zinc-100 dark:bg-zinc-800" />
          ))}
        </div>
      </div>

      <div className="project-wizard-body gap-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className={cn(card, 'h-44 animate-pulse p-5')} />
        ))}
      </div>
    </div>
  );
}

async function loadActiveDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

export default function ProjectWizard() {
  const { user, profile } = useAuth();
  const {
    data: departments = [],
    isFetching: departmentsLoading,
    refetch: reloadDepartments,
  } = useQuery({
    queryKey: ['researchflow-academic-departments'],
    queryFn: loadActiveDepartments,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const ownershipGroupId = useId();
  const { projectId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(1);
  useEffect(() => {
    const list = pageRef.current?.querySelector('.pw-stepper-compact ol');
    const active = list?.querySelector('[aria-current="step"]');
    if (!list || !active || !list.clientWidth) return;
    const bounds = list.getBoundingClientRect(), target = active.getBoundingClientRect();
    if (target.left < bounds.left) list.scrollLeft -= bounds.left - target.left + 6;
    else if (target.right > bounds.right) list.scrollLeft += target.right - bounds.right + 6;
  }, [step]);

  const stepStatusRef = useRef(null);
  const previousStep = useRef(step);
  const pageRef = useRef(null);
  const basicsEdited = useRef(false);
  const lookupTimers = useRef({});
  const lookupVersions = useRef({});
  const memberLookupCache = useRef(new Map());
  const membersHydratedFor = useRef(null);
  const rosterDirty = useRef(false);
  const rosterRevision = useRef(0);
  const markRosterEdited = () => { rosterDirty.current = true; rosterRevision.current += 1; };

  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    stepStatusRef.current?.focus({ preventScroll: true });
  }, [step]);

  const [form, setForm] = useState(defaultForm);
  const isFacultyProject = form.visibility === 'faculty' && form.ownership_mode !== 'solo';
  const isSoloProject = form.ownership_mode === 'solo' || form.visibility === 'private';
  const participantStep = isFacultyProject
    ? { id: 5, label: 'Faculty', icon: FacultyIcon, tone: 'violet', hint: 'Choose supervisors' }
    : isSoloProject
      ? { id: 5, label: 'Solo', icon: User, tone: 'violet', hint: 'Your profile details' }
      : BASE_STEPS[4];
  const STEPS = BASE_STEPS.map((item) => (item.id === 5 ? participantStep : item));
  const [facultyMode, setFacultyMode] = useState('auto');
  const [facultySearch, setFacultySearch] = useState('');
  const [facultyTerm, setFacultyTerm] = useState('');
  const [selectedFaculty, setSelectedFaculty] = useState([]);
  const [copyStatus, setCopyStatus] = useState('');
  const copyLock = useRef(false);
  const copyTimer = useRef(null);
  useEffect(() => () => clearTimeout(copyTimer.current), []);
  const copyProjectId = async () => {
    if (!projectCode || copyLock.current) return;
    copyLock.current = true;
    clearTimeout(copyTimer.current);
    setCopyStatus('Copying…');
    try {
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(projectCode);
      } catch (error) {
        if (!legacyCopyText(projectCode)) throw error;
      }
      setCopyStatus('Copied');
      toast.success('Copied');
    } catch {
      setCopyStatus('Copy failed');
      toast.error('Unable to copy project ID');
    }
    copyLock.current = false;
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopyStatus(''), 2200);
  };
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshingInvitations, setRefreshingInvitations] = useState(false);
  const refreshLock = useRef(false);
  const [currentId, setCurrentId] = useState(projectId || null);
  const [createdCode, setCreatedCode] = useState('');

  const [techSearch, setTechSearch] = useState('');
  const [debouncedTechSearch, setDebouncedTechSearch] = useState('');
  const [selectedTechs, setSelectedTechs] = useState([]);
  // Queue writes, but keep unrelated catalog buttons actionable.
  const technologyQueue = useRef(Promise.resolve());
  const pendingTechnologyKeys = useRef(new Set());
  const [pendingTechKeys, setPendingTechKeys] = useState([]);
  const pendingRemovalKeys = useRef(new Set());
  const [removingTechKeys, setRemovingTechKeys] = useState([]);
  const removalKey = (project, id) => JSON.stringify([project, id]);
  const selectedTechsRef = useRef([]);
  const activeProjectRef = useRef(currentId);
  activeProjectRef.current = currentId;
  const wizardMounted = useRef(false);
  useEffect(() => {
    wizardMounted.current = true;
    return () => { wizardMounted.current = false; };
  }, []);
  const [customTechOpen, setCustomTechOpen] = useState(false);
  const [customTechName, setCustomTechName] = useState('');
  const [customTechCategory, setCustomTechCategory] = useState('Other');
  const [customTechError, setCustomTechError] = useState('');
  const [customTechBusy, setCustomTechBusy] = useState(false);
  const customTechBusyRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedTechSearch(techSearch.trim()), 400);
    return () => clearTimeout(timer);
  }, [techSearch]);

  const [invitations, setInvitations] = useState([]);
  const [loadingInvitations, setLoadingInvitations] = useState(false);
  const [members, setMembers] = useState([]);
  const membersRef = useRef(members);
  membersRef.current = members;
  const [inviting, setInviting] = useState(false);

  const [links, setLinks] = useState([{ label: '', url: '', link_type: 'github' }]);
  const [modules, setModules] = useState([{ title: '', description: '' }]);

  const { data: projectData, isLoading: loadingProject, isError: projectFailed, error: projectError, refetch: reloadProject } = useQuery({
    queryKey: ['project', currentId],
    queryFn: () => api.getProject(currentId),
    enabled: !!currentId,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const savedProject = projectData?.project;
  const {creatorId, creatorUser, creatorProfile, leaderId} = getCreatorContext(savedProject,user,profile);
  const isCreatorMember = member => isSelfMember(member,creatorId,creatorProfile);
  const canInviteTeammate = member => canInviteMember(member,creatorId,creatorProfile) && !isSelfMember(member,user?.id,profile);
  const projectCode = String(savedProject?.project_code || createdCode || '').trim();
  const canEditExisting = !currentId || Boolean(user?.id &&
    (savedProject?.created_by === user.id || savedProject?.members?.some((member) =>
      member.student_id === user.id && member.team_role === 'leader' && member.membership_status === 'active')));
  const editingFinalized = Boolean(savedProject?.status && !['draft', 'awaiting_members'].includes(savedProject.status));
  const priorProjectStatus = String(savedProject?.status || '').toLowerCase().replace(/[\s-]+/g, '_');
  const isResubmitEdit = editingFinalized && ['rejected', 'changes_requested'].includes(priorProjectStatus);
  // Lock faculty only for normal finalized edits — resubmit must allow re-select / reuse IDs.
  const alreadySubmitted = editingFinalized && savedProject?.visibility === 'faculty' && !isResubmitEdit;
  const savedFacultyIds = (
    savedProject?.assigned_faculty_ids
    || savedProject?.faculty_ids
    || (Array.isArray(savedProject?.assigned_faculty) ? savedProject.assigned_faculty.map((f) => f.id).filter(Boolean) : null)
    || (Array.isArray(savedProject?.faculty) ? savedProject.faculty.map((f) => f.id).filter(Boolean) : null)
    || []
  );
  const savedFacultyPeople = (
    Array.isArray(savedProject?.assigned_faculty) ? savedProject.assigned_faculty
    : Array.isArray(savedProject?.faculty) ? savedProject.faculty
    : []
  );

  const defaultFacultyQuery = useQuery({
    queryKey: ['faculty-default', user?.id, profile?.branch, profile?.semester, profile?.session_year, profile?.academic_year],
    queryFn: () => api.projectFacultyOptions(''),
    enabled: Boolean(user?.id && isFacultyProject && !alreadySubmitted && step >= 5 && facultyMode === 'auto'),
    staleTime: 10 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const facultySearchQuery = useQuery({
    queryKey: ['faculty-search', user?.id, facultyTerm],
    queryFn: () => api.projectFacultyOptions(facultyTerm),
    enabled: Boolean(user?.id && isFacultyProject && !alreadySubmitted && step === 5 && facultyMode === 'manual' && facultyTerm.length >= 2),
    staleTime: 10 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  useEffect(() => {
    if (facultySearchQuery.isError && facultyTerm && step === 5 && facultyMode === 'manual') {
      toast.error(facultySearchQuery.error?.message || 'Unable to search faculty');
    }
  }, [facultySearchQuery.errorUpdatedAt, facultySearchQuery.isError, facultyTerm, step, facultyMode]);
  const defaultFaculty = defaultFacultyQuery.data?.faculty?.[0];
  const facultyReady = !isFacultyProject
    || alreadySubmitted
    || selectedFaculty.length > 0
    || (isResubmitEdit && savedFacultyIds.length > 0)
    || (facultyMode === 'auto' && Boolean(defaultFaculty) && !defaultFacultyQuery.isError);
  const searchFaculty = () => {
    const term = facultySearch.trim();
    if (term.length < 2) return;
    if (term === facultyTerm) facultySearchQuery.refetch();
    else setFacultyTerm(term);
  };
  const toggleFaculty = (person) => {
    const removing = selectedFaculty.some((p) => p.id === person.id);
    setSelectedFaculty((previous) => previous.some((p) => p.id === person.id)
      ? previous.filter((p) => p.id !== person.id) : [...previous, person]);
    toast.success(removing ? 'Faculty removed from selection' : 'Faculty selected');
  };

  useEffect(() => {
    if (!isResubmitEdit || !isFacultyProject) return;
    if (selectedFaculty.length > 0) return;
    if (savedFacultyPeople.length > 0) {
      setSelectedFaculty(
        savedFacultyPeople
          .filter((f) => f && (f.id || f.faculty_id))
          .map((f) => ({
            id: f.id || f.faculty_id,
            full_name: f.full_name || f.name || 'Faculty',
            branch: f.branch || f.department || '',
            registration_number: f.registration_number || f.faculty_code || '',
            roll_number: f.roll_number || f.staff_id || '',
          })),
      );
      setFacultyMode('manual');
      return;
    }
    if (savedFacultyIds.length > 0) {
      setSelectedFaculty(
        savedFacultyIds.map((id) => ({
          id,
          full_name: 'Assigned faculty',
          branch: '',
          registration_number: '',
          roll_number: '',
        })),
      );
      setFacultyMode('manual');
    }
  }, [isResubmitEdit, isFacultyProject, savedProject?.id]);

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
  }, [loadingProject, step]);

  const { data: techCatalog, isLoading: loadingTechnologies, isFetching: fetchingTechnologies, refetch: reloadTechnologies } = useQuery({
    queryKey: ['technologies', debouncedTechSearch],
    queryFn: () => api.listTechnologies(debouncedTechSearch ? { search: debouncedTechSearch } : {}),
    enabled: step === 2,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!projectData?.project) return;
    const p = projectData.project;

    if (!basicsEdited.current) {
      setForm({
        title: p.title || 'Untitled project',
        short_description: p.short_description || '',
        problem_statement: p.problem_statement || '',
        objectives: p.objectives?.length ? p.objectives : [''],
        project_type: p.project_type || 'major',
        ownership_mode: p.ownership_mode || 'team',
        category_id: p.category_id || null,
        stage: p.stage || 'planning',
        duration_preset: 'custom',
        duration_min_months: p.duration_min_months ?? 3,
        duration_max_months: p.duration_max_months ?? 6,
        start_date: p.start_date || '',
        target_end_date: p.target_end_date || '',
        visibility: p.visibility || 'team',
      });
    }

    if (membersHydratedFor.current !== p.id) {
      membersHydratedFor.current = p.id;
      const existing = mergeSavedTeam(p,creatorId,creatorProfile);
      // A draft may return while the user is entering teammates; do not reset the local roster.
      if (!rosterDirty.current && !membersRef.current.some(hasMemberInput)) {
        setMembers(existing);
        existing.forEach((member) => {
          if (member.lookupStatus === 'loading') scheduleMemberLookup(member.slotId,member.registration_number,member.roll_number);
        });
      }
    }

    const hydratedTechs = (p.technologies || []).map((t) => ({
      id: t.technology?.id || t.technology_id,
      name: t.technology?.name || 'Technology',
      category: t.technology?.category || '',
      usage_status: t.usage_status,
      purpose: t.purpose,
    }));
    selectedTechsRef.current = hydratedTechs;
    setSelectedTechs(hydratedTechs);
  }, [projectData]);

  const canInvite = form.ownership_mode === 'team' && form.visibility !== 'private';

  const loadInvitations = async (reportError = false) => {
    if (!currentId || !canInvite || !canEditExisting) {
      setInvitations([]);
      return [];
    }

    setLoadingInvitations(true);
    try {
      const response = await api.listProjectInvitations(currentId);
      const list = response.invitations || [];
      setInvitations(list);
      return list;
    } catch (err) {
      console.error('Failed to load project invitations:', err);
      if (reportError === true) throw err;
      return [];
    } finally {
      setLoadingInvitations(false);
    }
  };

  useEffect(() => {
    if (step !== 5 && step !== 6) return;
    loadInvitations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId, canInvite, canEditExisting, step]);

  useEffect(() => {
    if (!invitations.length) return;

    const invited = new Set(
      invitations
        .filter((item) => ['pending', 'accepted'].includes(item.status))
        .map((item) => normalizeReg(item.invitee?.registration_number)),
    );

    setMembers((previous) =>
      previous.map((member) =>
        member.status === 'idle' && invited.has(normalizeReg(member.registration_number))
          ? { ...member, status: 'sent' }
          : member,
      ),
    );
  }, [invitations]);

  const updateField = (key, value) => {
    basicsEdited.current = true;
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  useAssistantPrefill(!projectId && !currentId ? 'project' : null, (draft) => {
    const next = mergePrefill(form, {
      overwrite: draft.overwrite,
      fields: {
        title: draft.fields?.title?.slice(0, 200),
        short_description: draft.fields?.description?.slice(0, 500),
      },
    });
    const changed = ['title', 'short_description'].filter((key) => next[key] !== form[key]);
    for (const key of changed) updateField(key, next[key]);
    return changed;
  }, user?.id);

  const lookupMemberAcademicDetails = async (slotId, regNo, rollNo, version, force = false) => {
    const reg = academicText(regNo);
    const roll = academicText(rollNo);
    const current = () => lookupVersions.current[slotId] === version;
    const patch = (values) => {
      if (!current()) return;
      setMembers((previous) =>
        previous.map((m) => {
          if (m.slotId !== slotId || !current()) return m;
          const next={...m,...values};
          for (const key of ['full_name','registration_number','roll_number','branch','semester','session','academic_year']) {
            if (Object.hasOwn(values,key) && !academicText(values[key])) next[key]=m[key];
          }
          return next;
        }),
      );
    };
    if (!reg && !roll) return;
    patch({ lookupStatus: 'loading', lookupMessage: '' });
    const cacheKey = JSON.stringify([user?.id, normalizeReg(reg), normalizeReg(roll)]);
    try {
      const cached = memberLookupCache.current.get(cacheKey);
      const student = !force && cached && Date.now() - cached.at < 5 * 60 * 1000
        ? cached.student
        : await extractStudentProfileFromDb({ registrationNumber: reg, rollNumber: roll });
      if (!current()) return;
      if (!student) {
        patch({ lookupStatus: 'not_found', lookupMessage: 'Not matched. You can continue with manual details.' });
        return;
      }
      if (memberLookupCache.current.size >= 40) {
        memberLookupCache.current.delete(memberLookupCache.current.keys().next().value);
      }
      memberLookupCache.current.set(cacheKey, { student, at: Date.now() });
      markRosterEdited();
      patch({
        student_id: student.id,
        avatar_url: academicText(student.avatar_url),
        full_name: academicText(student.full_name || student.name),
        registration_number: academicText(student.registration_number) || reg,
        roll_number: academicText(student.roll_number) || roll,
        registrationAuto: !reg,
        rollAuto: !roll,
        branch: academicText(student.branch || student.department_code || student.department),
        semester: academicText(student.semester),
        session: academicText(student.session_year || student.session || student.batch_session),
        academic_year: academicText(student.academic_year || student.academicYear),
        lookupStatus: 'found',
        lookupMessage: '',
      });
    } catch (error) {
      const message = error?.code === 'AMBIGUOUS_STUDENT'
        ? 'Not matched. More than one student matches; enter both numbers or continue manually.'
        : error?.status === 401 || error?.status === 403
          ? 'Profile lookup unavailable. You can continue with manual details.'
          : 'Profile lookup unavailable. You can continue with manual details.';
      patch({ lookupStatus: 'error', lookupMessage: message });
    }
  };

  const scheduleMemberLookup = (slotId, reg, roll, immediate = false) => {
    clearTimeout(lookupTimers.current[slotId]);
    const version = (lookupVersions.current[slotId] || 0) + 1;
    lookupVersions.current[slotId] = version;
    const r = academicText(reg);
    const rl = academicText(roll);
    if (!r && !rl) return;
    if (immediate) {
      lookupMemberAcademicDetails(slotId, r, rl, version, true);
      return;
    }
    lookupTimers.current[slotId] = setTimeout(() => lookupMemberAcademicDetails(slotId, r, rl, version), 1000);
  };

  useEffect(() => () => {
    Object.values(lookupTimers.current).forEach(clearTimeout);
    lookupVersions.current = {};
    memberLookupCache.current.clear();
  }, [user?.id]);

  const updateMember = (slotId, key, value) => {
    markRosterEdited();
    if (key !== 'registration_number' && key !== 'roll_number') {
      setMembers((previous) => previous.map((member) => (member.slotId === slotId ? { ...member, [key]: value } : member)));
      return;
    }
    const old = membersRef.current.find(member => member.slotId === slotId);
    if (!old) return;
    const next = { ...old, [key]: value };
    if (key === 'registration_number') {
      next.registrationAuto = false;
      if (old.rollAuto && normalizeReg(old[key]) !== normalizeReg(value)) {
        next.roll_number = '';
        next.rollAuto = false;
      }
    } else {
      next.rollAuto = false;
      if (old.registrationAuto && normalizeReg(old[key]) !== normalizeReg(value)) {
        next.registration_number = '';
        next.registrationAuto = false;
      }
    }
    const hasId = Boolean(academicText(next.registration_number) || academicText(next.roll_number));
    Object.assign(next, {
      student_id: null,
      full_name: old.lookupStatus === 'found' ? '' : old.full_name,
      avatar_url: '',
      branch: old.lookupStatus === 'found' ? '' : old.branch,
      semester: old.lookupStatus === 'found' ? '' : old.semester,
      session: old.lookupStatus === 'found' ? '' : old.session,
      academic_year: old.lookupStatus === 'found' ? '' : old.academic_year,
      status: 'idle',
      inviteError: '',
      lookupStatus: hasId ? 'loading' : 'idle',
      lookupMessage: '',
    });
    setMembers((previous) => previous.map((member) => (member.slotId === slotId ? next : member)));
    scheduleMemberLookup(slotId, next.registration_number, next.roll_number);
  };

  const addMember = () => {
    const member = emptyMember();
    setMembers(previous => [member, ...previous]);
    toast.success('Team member field added');
  };

  const clearMember = (slotId) => {
    markRosterEdited();
    clearTimeout(lookupTimers.current[slotId]);
    lookupVersions.current[slotId] = (lookupVersions.current[slotId] || 0) + 1;
    delete lookupTimers.current[slotId];
    setMembers(previous => previous.filter(member => member.slotId !== slotId));
    toast.success('Member removed from draft');
  };

  const handleDurationPreset = (preset) => {
    const found = DURATION_PRESETS.find((d) => d.value === preset);
    updateField('duration_preset', preset);

    if (found && found.min !== null) {
      updateField('duration_min_months', found.min);
      updateField('duration_max_months', found.max);
    }
  };

  const projectPayload = () => ({
    title: form.title,
    short_description: form.short_description || null,
    problem_statement: form.problem_statement || null,
    objectives: form.objectives.filter((objective) => objective.trim()),
    project_type: form.project_type,
    ownership_mode: form.ownership_mode,
    category_id: form.category_id || null,
    stage: form.stage,
    duration_min_months: form.duration_min_months,
    duration_max_months: form.duration_max_months,
    start_date: form.start_date || null,
    target_end_date: form.target_end_date || null,
    visibility: form.ownership_mode === 'solo' ? 'private' : form.visibility,
  });

  const persistEditedRoster = async (id) => {
    if (!rosterDirty.current || !id || form.ownership_mode !== 'team' || form.visibility === 'private') return;
    const revision = rosterRevision.current;
    const rows = projectRosterPayload(membersRef.current, creatorId, creatorProfile);
    await api.saveRoster(id, rows);
    if (rosterRevision.current === revision) rosterDirty.current = false;
  };

  const saveDraft = async (showToast = true, redirectToProjects = false) => {
    if (redirectToProjects) setSavingDraft(true);
    else setSaving(true);

    try {
      const payload = projectPayload();
      if (currentId && !canEditExisting) throw new Error('Only the project leader can edit this project.');

      if (currentId) {
        await api.updateProject(currentId, payload);
        await persistEditedRoster(currentId);
        if (showToast) toast.success(editingFinalized ? 'Project changes saved' : 'Draft saved');
      } else {
        const response = await api.createDraft(payload);
        const newId = response?.project?.id;

        if (!newId) {
          throw new Error('The draft was created, but no project ID was returned.');
        }

        await persistEditedRoster(newId);
        setCreatedCode(String(response?.project?.project_code || ''));
        setCurrentId(newId);
        navigate(`/app/projects/${newId}/setup`, { replace: true });

        if (showToast) toast.success('Draft created');
      }

      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      if (redirectToProjects) navigate('/app/projects');
      return true;
    } catch (err) {
      toast.error(err.message || 'Failed to save draft');
      if (err.fieldErrors) setErrors(err.fieldErrors);
      return false;
    } finally {
      if (redirectToProjects) setSavingDraft(false);
      else setSaving(false);
    }
  };

  const validateStep1 = () => {
    const result = step1Schema.safeParse({
      ...form,
      objectives: form.objectives.filter((objective) => objective.trim()),
    });

    if (!result.success) {
      const fieldErrors = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });
      setErrors(fieldErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  const goNext = async () => {
    if (pendingTechnologyKeys.current.size || pendingRemovalKeys.current.size) {
      toast.message('Wait for technology changes to finish.');
      return;
    }
    if (step === 1) {
      if (!validateStep1()) return;
      const saved = await saveDraft(false);
      if (!saved) return;
    }

    if (step === 5 && canInvite && membersRef.current.some(member => member.lookupStatus === 'loading')) {
      toast.message('Please wait for teammate lookup to finish.');
      return;
    }
    if (step === 5 && canInvite && membersRef.current.some(member=>hasMemberInput(member) && !isCreatorMember(member) && !hasMemberIdentifiers(member) && !member.student_id)) {
      toast.error('Enter a registration or roll number for each added teammate.');
      return;
    }

    if ((step === 2 || step === 5) && currentId) {
      const saved = await saveDraft(false);
      if (!saved) return;
    }

    if (step === 5 && !facultyReady) {
      toast.error('Select a faculty member or find a matching default faculty.');
      return;
    }
    setStep((previous) => Math.min(6, previous + 1));
  };

  const goBack = () => setStep((previous) => Math.max(1, previous - 1));

  const enqueueTechnology = (technology, isCustom = false) => {
    const name = cleanTechnologyName(technology?.name);
    const nameKey = technologyKey(name);
    const category = cleanTechnologyName(technology?.category) || 'Other';
    const projectAtQueue = currentId;
    const pendingKey = JSON.stringify([projectAtQueue, nameKey]);
    const alreadySelected = (items) => items.some((item) =>
      (technology?.id && item.id === technology.id) || technologyKey(item.name) === nameKey
    );

    if (!name || (!isCustom && !technology?.id)) return Promise.resolve(false);
    if (!projectAtQueue || !canEditExisting) {
      toast.error('Save the draft first and make sure you can edit this project.');
      return Promise.resolve(false);
    }
    if (alreadySelected(selectedTechsRef.current) || pendingTechnologyKeys.current.has(pendingKey)) {
      toast.message(`${name} is already selected or queued.`);
      return Promise.resolve(false);
    }

    pendingTechnologyKeys.current.add(pendingKey);
    setPendingTechKeys([...pendingTechnologyKeys.current]);

    const job = technologyQueue.current.then(async () => {
      try {
        if (!wizardMounted.current || activeProjectRef.current !== projectAtQueue) return false;
        if (alreadySelected(selectedTechsRef.current)) return true;
        // Existing catalog contract is unchanged. Custom additions require backend
        // support for custom_name + category (the original technology service contract).
        const response = await api.addProjectTechnology(projectAtQueue, isCustom
          ? { custom_name: name, category, usage_status: 'planned' }
          : { technology_id: technology.id, usage_status: 'planned' });
        const saved = response?.technology;
        const id = saved?.technology?.id || saved?.technology_id || (!isCustom ? technology.id : null);

        if (!id || (isCustom && !saved)) {
          throw new Error('The server did not confirm a saved technology ID. Refresh the project before retrying.');
        }
        const item = {
          id,
          name: saved?.technology?.name || name,
          category: saved?.technology?.category || category,
          usage_status: saved?.usage_status || 'planned',
        };
        // Keep cached project data consistent without another GET request.
        queryClient.setQueryData(['project', projectAtQueue], (old) => {
          if (!old?.project) return old;
          const previous = old.project.technologies || [];
          if (previous.some((t) => (t.technology?.id || t.technology_id) === id)) return old;
          return { ...old, project: { ...old.project, technologies: [
            ...previous,
            { ...saved, technology_id: id, technology: { ...saved?.technology, id, name: item.name, category: item.category }, usage_status: item.usage_status },
          ] } };
        });
        if (wizardMounted.current && activeProjectRef.current === projectAtQueue) {
          const previous = selectedTechsRef.current;
          if (!previous.some((t) => t.id === id || technologyKey(t.name) === technologyKey(item.name))) {
            selectedTechsRef.current = [...previous, item];
            setSelectedTechs(selectedTechsRef.current);
          }
          toast.success(`${item.name} added to the project.`);
        }
        return true;
      } catch (err) {
        const message = err?.message || 'Failed to add technology.';
        if (wizardMounted.current && activeProjectRef.current === projectAtQueue) {
          const status = Number(err?.status ?? err?.response?.status);
          const fieldErrors = err?.fieldErrors;
          const validationDetails = Array.isArray(fieldErrors)
            ? fieldErrors.map((entry) => typeof entry === 'string' ? entry : entry?.message)
            : fieldErrors && typeof fieldErrors === 'object'
              ? Object.entries(fieldErrors).flatMap(([field, entries]) =>
                (Array.isArray(entries) ? entries : [entries]).map((entry) =>
                  typeof entry === 'string' ? `${field}: ${entry}` : entry?.message))
              : [];
          const validationMessage = validationDetails.filter((entry) => typeof entry === 'string')
            .slice(0, 3).join(' · ').slice(0, 400);
          const detail = isCustom && [400, 422].includes(status)
            ? `Custom technology could not be saved: ${validationMessage || message}`
            : message;
          if (isCustom) setCustomTechError(detail);
          toast.error(detail);
        }
        return false;
      } finally {
        pendingTechnologyKeys.current.delete(pendingKey);
        if (wizardMounted.current) setPendingTechKeys([...pendingTechnologyKeys.current]);
      }
    });
    technologyQueue.current = job.then(() => undefined, () => undefined);
    return job;
  };

  const addTech = (technology) => enqueueTechnology(technology);

  const addCustomTech = async () => {
    if (customTechBusyRef.current) return;
    const name = cleanTechnologyName(customTechName);
    if (name.length < 1 || name.length > 80) {
      setCustomTechError('Enter a technology name between 1 and 80 characters.');
      return;
    }
    setCustomTechError('');
    // Reuse any exact name in locally cached catalog results; server must also
    // enforce case-insensitive uniqueness when a name is not in the cache.
    const cachedItems = queryClient.getQueriesData({ queryKey: ['technologies'] })
      .flatMap(([, result]) => result?.technologies || []);
    const known = cachedItems.find((item) => item.id && technologyKey(item.name) === technologyKey(name));
    if (selectedTechsRef.current.some((item) => technologyKey(item.name) === technologyKey(name))) {
      setCustomTechError('This technology is already selected.');
      return;
    }
    customTechBusyRef.current = true;
    setCustomTechBusy(true);
    try {
      const ok = await enqueueTechnology(known || { name, category: customTechCategory }, !known);
      if (ok && wizardMounted.current) {
        setCustomTechName('');
        setCustomTechCategory('Other');
        setCustomTechOpen(false);
      }
    } finally {
      customTechBusyRef.current = false;
      if (wizardMounted.current) setCustomTechBusy(false);
    }
  };

  const removeTech = async (technologyId) => {
    if (!currentId || !canEditExisting) return;
    const projectAtRemove = currentId;
    const key = removalKey(projectAtRemove, technologyId);
    if (pendingRemovalKeys.current.has(key)) return;
    const name = selectedTechsRef.current.find(item => item.id === technologyId)?.name || 'Technology';
    pendingRemovalKeys.current.add(key);
    setRemovingTechKeys([...pendingRemovalKeys.current]);
    try {
      await api.removeProjectTechnology(projectAtRemove, technologyId);
      queryClient.setQueryData(['project', projectAtRemove], (old) => {
        if (!old?.project) return old;
        return { ...old, project: { ...old.project, technologies: (old.project.technologies || [])
          .filter((t) => (t.technology?.id || t.technology_id) !== technologyId) } };
      });
      if (wizardMounted.current && activeProjectRef.current === projectAtRemove) {
        selectedTechsRef.current = selectedTechsRef.current.filter((item) => item.id !== technologyId);
        setSelectedTechs(selectedTechsRef.current);
        toast.success(`${name} removed from the project.`);
      }
    } catch (err) {
      if (wizardMounted.current && activeProjectRef.current === projectAtRemove) toast.error(err.message || 'Failed to remove technology');
    } finally {
      pendingRemovalKeys.current.delete(key);
      if (wizardMounted.current) setRemovingTechKeys([...pendingRemovalKeys.current]);
    }
  };

  const sendMemberInvites = async () => {
    if (!currentId || !canInvite) return { sent: 0, failed: 0 };

    const results = new Map();
    const next = [...membersRef.current];
    let sent = 0;
    let failed = 0;

    for (let index = 0; index < next.length; index += 1) {
      const member = next[index];
      if (!canInviteTeammate(member)) continue;

      const key = member.student_id;
      if (results.has(key)) {
        next[index] = { ...member, ...results.get(key) };
        continue;
      }

      let result = { status: 'sent', inviteError: '' };
      try {
        await api.inviteMember(currentId, { invitee_id: member.student_id });
        sent += 1;
      } catch (err) {
        const alreadyAdded = ['ALREADY_MEMBER', 'INVITATION_EXISTS'].includes(err?.code);
        if (!alreadyAdded) {
          const inviteError = err?.status >= 500
            ? 'The server could not send this invitation. Please retry.'
            : err?.message || 'Could not send this invitation. Please retry.';
          result = { status: 'failed', inviteError };
          failed += 1;
        }
      }

      results.set(key, result);
      next[index] = { ...member, ...result };
    }

    setMembers((previous) =>
      previous.map((member) =>
        member.student_id && results.has(member.student_id)
          ? { ...member, ...results.get(member.student_id) }
          : member,
      ),
    );
    await loadInvitations();

    return { sent, failed };
  };

  const handleSendInvites = async () => {
    if (!canInvite) return;
    if (!currentId) {
      toast.error('Save the project draft before inviting teammates.');
      return;
    }

    const filled = members.filter((member) => canInviteTeammate(member));

    if (!filled.length) {
      toast.message('No matched students to invite. Manual details can still be saved.');
      return;
    }

    setInviting(true);

    try {
      if (!(await saveDraft(false))) return;
      const { sent, failed } = await sendMemberInvites();

      if (sent > 0) {
        toast.success(`${sent} invitation${sent === 1 ? '' : 's'} sent.`);
      }
      if (failed) {
        toast.error('Check the invitation errors beside the registration numbers.');
      } else if (!sent) {
        toast.message('These students have already been invited or added.');
      }
    } finally {
      setInviting(false);
    }
  };

  const handleComplete = async () => {
    if (pendingTechnologyKeys.current.size || pendingRemovalKeys.current.size) {
      toast.message('Wait for technology changes to finish.');
      return;
    }
    if (!currentId) {
      toast.error('Save the project draft first.');
      return;
    }

    if (!validateStep1()) {
      setStep(1);
      return;
    }

    const payload = projectPayload();
    const submitToFaculty = payload.visibility === 'faculty';
    if (!canEditExisting) { toast.error('Only the project leader can edit this project.'); return; }
    if (submitToFaculty && !facultyReady) { setStep(5); return; }
    if (canInvite && membersRef.current.some(member=>hasMemberInput(member) && !isCreatorMember(member) && !hasMemberIdentifiers(member) && !member.student_id)) {
      toast.error('Enter a registration or roll number for each added teammate.');
      setStep(5); return;
    }
    setSaving(true);

    try {
      await api.updateProject(currentId, payload);
      await persistEditedRoster(currentId);

      if (canInvite && membersRef.current.some((member) => canInviteTeammate(member))) {
        const { failed } = await sendMemberInvites();
        if (failed) {
          setStep(5);
          toast.error('Correct the team invitation errors and retry.');
          return;
        }
      }

      const priorStatus = String(savedProject?.status || '').toLowerCase().replace(/[\s-]+/g, '_');
      const needsResubmit = editingFinalized && ['rejected', 'changes_requested'].includes(priorStatus);

      const resolveFacultyIds = () => {
        const fromSelected = selectedFaculty.map((p) => p.id).filter(Boolean);
        if (fromSelected.length) return fromSelected;
        if (savedFacultyIds.length) return [...savedFacultyIds];
        return [];
      };

      if (editingFinalized) {
        if (needsResubmit) {
          const facultyIds = resolveFacultyIds();
          if (isFacultyProject && facultyIds.length === 0) {
            toast.error('No faculty assigned. Open the Team step and select faculty manually, then resubmit.');
            setStep(5);
            setFacultyMode('manual');
            setSaving(false);
            return;
          }

          // Backend rules:
          // - changes_requested → POST /reviews/:id/resubmit
          // - rejected → cannot use /submit (INVALID_STATE); use resubmit if backend allows,
          //   otherwise keep assignment and call the dedicated helper which picks the right path.
          if (typeof api.resubmitProjectForReview === 'function') {
            await api.resubmitProjectForReview(currentId, {
              status: priorStatus,
              facultyIds,
            });
          } else if (priorStatus === 'changes_requested') {
            await api.resubmitProject(currentId);
          } else if (priorStatus === 'rejected') {
            // Rejected is not "submittable" and may not be "changes_requested".
            // Prefer reviews/resubmit; if backend rejects, surface a clear message.
            try {
              await api.resubmitProject(currentId);
            } catch (resubErr) {
              if (resubErr?.code === 'INVALID_STATE') {
                const err = new Error(
                  'This project was rejected. Faculty must allow resubmission (or set status to changes_requested) before you can resubmit. Your edits were saved.',
                );
                err.code = 'INVALID_STATE';
                throw err;
              }
              throw resubErr;
            }
          } else {
            await api.submitProject(currentId, facultyIds);
          }
        }
      } else if (submitToFaculty) {
        const facultyIds = resolveFacultyIds();
        if (isFacultyProject && facultyMode === 'manual' && facultyIds.length === 0) {
          toast.error('Select at least one faculty member before submitting.');
          setStep(5);
          setSaving(false);
          return;
        }
        await api.submitProject(currentId, facultyMode === 'manual' || facultyIds.length ? facultyIds : []);
      } else {
        await api.finalizeProject(currentId);
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['projects'] }),
        queryClient.invalidateQueries({ queryKey: ['project', currentId] }),
        queryClient.invalidateQueries({ queryKey: ['reviews', currentId] }),
        queryClient.invalidateQueries({ queryKey: ['review-queue'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      ]);

      toast.success(
        needsResubmit
          ? 'Changes saved and project resubmitted for faculty review.'
          : editingFinalized
            ? 'Project changes saved.'
            : submitToFaculty
              ? 'Project submitted to faculty.'
              : payload.visibility === 'private'
                ? 'Project finalized as Personal.'
                : 'Team project finalized.',
      );
      navigate(`/app/projects/${currentId}`);
    } catch (err) {
      const code = err?.code || err?.response?.data?.code;
      const msg = err?.message || 'Could not complete the project.';
      if (code === 'NO_MATCHING_FACULTY' || /no matching faculty/i.test(msg)) {
        toast.error('No matching faculty found. Select faculty manually on the Team step, then resubmit.');
        setStep(5);
        setFacultyMode('manual');
      } else {
        toast.error(msg);
      }
      if (err.fieldErrors) setErrors(err.fieldErrors);
    } finally {
      setSaving(false);
    }
  };

  if (loadingProject && currentId) {
    return <ProjectWizardSkeleton pageRef={pageRef} projectId={currentId} />;
  }

  if (currentId && (projectFailed || !savedProject || !canEditExisting)) {
    return (
      <div className={cn(card, 'mx-auto w-full p-6 text-center sm:p-10')}>
        <Lock size={28} className="mx-auto mb-3 text-zinc-500" />
        <h2 className="text-lg font-semibold">{projectFailed ? 'Unable to load project' : 'Project editing unavailable'}</h2>
        <p className={cn('mt-2 text-sm', muted)}>{projectFailed ? projectError?.message : 'Only the project owner or team leader can edit this project.'}</p>
        <button type="button" className={cn(secondaryButton, 'mt-5')} onClick={() => navigate('/app/projects')}>Back to projects</button>
      </div>
    );
  }

  const CurrentStepIcon = STEPS[step - 1].icon;
  const pendingInvites = invitations.filter((item) => item.status === 'pending');
  const acceptedInvites = invitations.filter((item) => item.status === 'accepted');
  const selfEntries = members.filter(isCreatorMember);
  // Always include the stored project creator exactly once, even when no form was added.
  const reviewOwner = mergeReviewOwner(creatorUser,creatorProfile,selfEntries);
  const ownerIsLeader = Boolean(creatorId && leaderId && String(creatorId) === String(leaderId));
  const ownerIsCurrentUser = Boolean(creatorId && user?.id && String(creatorId) === String(user.id));
  const filledMembers = members.filter(member=>hasMemberInput(member) && !isCreatorMember(member));
  const reviewTeamCount = filledMembers.length + 1;
  const filledLinks = links.filter((link) => link.url.trim());
  const filledModules = modules.filter((m) => m.title.trim() || m.description.trim());
  const cleanObjectives = form.objectives.filter((objective) => objective.trim());

  const basicsDone =
    form.title.trim().length > 0 &&
    form.short_description.trim().length >= 30 &&
    form.problem_statement.trim().length >= 50 &&
    cleanObjectives.length > 0;

  const checklist = [
    { key: 'basics', label: 'Basics', icon: FileText, tone: 'sky', done: basicsDone, value: basicsDone ? 'Complete' : 'Incomplete', go: 1 },
    { key: 'tech', label: 'Technologies', icon: Code2, tone: 'violet', done: selectedTechs.length > 0, value: `${selectedTechs.length}`, go: 2 },
    {
      key: 'team',
      label: participantStep.label,
      icon: participantStep.icon,
      tone: participantStep.tone,
      done: isFacultyProject ? facultyReady : isSoloProject || reviewTeamCount > 0,
      value: isFacultyProject ? (alreadySubmitted ? String(savedFacultyIds.length) : facultyMode === 'auto' ? 'Automatic' : String(selectedFaculty.length)) : isSoloProject ? 'Solo' : String(reviewTeamCount),
      go: 5,
    },
    { key: 'modules', label: 'Modules', icon: ClipboardList, tone: 'amber', done: filledModules.length > 0, value: `${filledModules.length}`, go: 3 },
    { key: 'links', label: 'Links', icon: Link2, tone: 'pink', done: filledLinks.length > 0, value: `${filledLinks.length}`, go: 4 },
  ].sort((a, b) => a.go - b.go);
  const readyCount = checklist.filter((item) => item.done).length;
  const completionPercent = Math.round((readyCount / checklist.length) * 100);
  const progressPercent = Math.round(((step - 1) / (STEPS.length - 1)) * 100);

  const durationLabel =
    DURATION_PRESETS.find((d) => d.value === form.duration_preset)?.label ||
    `${form.duration_min_months}–${form.duration_max_months} months`;
  const typeLabel = PROJECT_TYPES.find((t) => t.value === form.project_type)?.label || form.project_type;
  const stageLabel = STAGES.find((s) => s.value === form.stage)?.label || form.stage;
  const visibilityMeta = VISIBILITY_OPTIONS.find((o) => o.value === form.visibility) || VISIBILITY_OPTIONS[1];

  const busy = saving || savingDraft || inviting || refreshing || refreshingInvitations || pendingTechKeys.length > 0 || removingTechKeys.length > 0;
  const catalogSource = techCatalog?.technologies || [];
  const technologyCategories = [...new Set([
    ...DEFAULT_TECH_CATEGORIES,
    ...catalogSource.map((item) => item.category).filter(Boolean),
  ])];

  const summaryProps = {
    form,
    typeLabel,
    visibilityMeta,
    checklist,
    step,
    onGo: (next) => { if (!busy) setStep(next); },
    acceptedInvites,
    pendingInvites,
  };

  const handleRefresh = async () => {
    if (busy || refreshLock.current) return;
    refreshLock.current = true;
    setRefreshing(true);
    const options = { throwOnError: true, cancelRefetch: false };

    try {
      const results = await Promise.allSettled([
        reloadDepartments(options),
        ...(step === 2 ? [reloadTechnologies(options)] : []),
        ...(currentId ? [reloadProject(options)] : []),
        ...(currentId && (step === 5 || step === 6) ? [loadInvitations(true)] : []),
      ]);

      if (results.some((result) => result.status === 'rejected')) {
        toast.error('Some project data could not be refreshed.');
      } else {
        toast.success('Project data refreshed.');
      }
    } finally {
      refreshLock.current = false;
      setRefreshing(false);
    }
  };

  const refreshInvitationsManually = async () => {
    if (loadingInvitations || refreshingInvitations) return;
    setRefreshingInvitations(true);
    try { await loadInvitations(true); toast.success('Invitations refreshed'); }
    catch (error) { toast.error(error?.message || 'Unable to refresh invitations'); }
    finally { setRefreshingInvitations(false); }
  };

  return (
    <div ref={pageRef} className="project-wizard min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb
          items={[
            { label: 'Projects', to: '/app/projects', icon: FolderOpen },
            {
              label: currentId ? 'Continue setup' : 'New project',
              icon: currentId ? FileText : FilePlus2,
            },
          ]}
        />
      </div>

      <section className={cn(card, 'wizard-page-head px-4 py-3 sm:px-5 sm:py-3.5')}>
        <div className="pw-header-layout" data-has-code={projectCode?'true':'false'}>
          <div className="pw-header-identity">
            <span className={cn(iconBox, 'h-10 w-10 shrink-0 sm:h-11 sm:w-11', ICON.sky)}>
              {currentId ? (
                <FileText aria-hidden="true" size={20} />
              ) : (
                <FilePlus2 aria-hidden="true" size={20} />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="pw-header-title-row">
                <h1 className="pw-header-title font-semibold tracking-tight text-zinc-950 dark:text-white">
                  {currentId ? 'Continue project setup' : 'Create a new project'}
                </h1>
                <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold', TONES.neutral)}>
                  <Pencil aria-hidden="true" size={11} /> {editingFinalized ? 'Editing project' : 'Project draft'}
                </span>
              </div>
              <p className={cn('pw-header-description text-xs leading-5 sm:text-sm', muted)}>
                Define your project, add your team and review the details before submitting.
              </p>
            </div>
          </div>

          <div className="pw-header-actions">
            {projectCode && (
              <button
                type="button"
                onClick={copyProjectId}
                disabled={copyStatus === 'Copying…'} aria-busy={copyStatus === 'Copying…'}
                data-copied={copyStatus === 'Copied'}
                className="pw-copy rounded-full border border-zinc-200 bg-white text-sm font-medium text-zinc-600 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                title={copyStatus || 'Copy project ID: ' + projectCode}
                aria-label={'Copy project ID ' + projectCode}
              >
                <span className="pw-copy-code font-mono tabular-nums">{projectCode}</span>
                <span className="pw-copy-icon">
                  {copyStatus === 'Copying…' ? <WizardRabbit size={23}/> : copyStatus === 'Copied' ? <CheckCircle2 aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={15} className={ICON.sky} />}
                </span>
                <span className="sr-only" role="status">{copyStatus}</span>
              </button>
            )}
            <RabbitRefreshButton
              onClick={handleRefresh}
              refreshing={refreshing}
              disabled={busy || loadingProject}
              aria-label="Refresh project"
              busyLabel="Refreshing project…"
              className={cn(secondaryButton, 'pw-refresh whitespace-nowrap font-semibold')}
              size={30}
              eyeColor="var(--pw-rabbit-eye, #3d5875)"
            />
          </div>
        </div>
      </section>

      <dl aria-label="Project overview" className="project-overview min-w-0 border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900">
        {[
          { label: 'Current step', value: STEPS[step - 1].label, icon: CurrentStepIcon, tone: STEPS[step - 1].tone, filled: true },
          { label: 'Technologies', value: selectedTechs.length, icon: Code2, tone: 'violet', filled: selectedTechs.length > 0 },
          {
            label: isFacultyProject ? 'Faculty' : isSoloProject ? 'Ownership' : 'Team members',
            value: isFacultyProject ? checklist.find((item) => item.key === 'team')?.value : isSoloProject ? 'Solo' : reviewTeamCount,
            icon: participantStep.icon,
            tone: participantStep.tone,
            filled: isFacultyProject ? facultyReady : isSoloProject || reviewTeamCount > 0,
          },
          { label: 'Project links', value: filledLinks.length, icon: Link2, tone: 'sky', filled: filledLinks.length > 0 },
        ].map(({ label, value, icon: Icon, tone, filled }) => (
          <div key={label} className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 py-2.5 xl:px-5">
            <dt className={cn('flex min-w-0 items-center gap-2 text-sm font-medium', filled ? 'text-zinc-800 dark:text-zinc-200' : muted)}>
              <Icon aria-hidden="true" size={17} className={cn('shrink-0', filled ? ICON[tone] : EMPTY_ICON)} />
              <span>{label}</span>
            </dt>
            <dd className={cn('min-w-0 break-words text-right text-sm font-semibold tabular-nums', filled ? 'text-zinc-950 dark:text-white' : muted)}>{value}</dd>
          </div>
        ))}
      </dl>

      <section className={cn(card, 'p-3 sm:p-5')} aria-label="Setup progress">
        <div className="mb-2 flex items-center justify-between gap-3 sm:mb-4">
          <h2
            ref={stepStatusRef}
            tabIndex={-1}
            className="pw-surface-heading flex min-w-0 scroll-mt-6 items-center gap-2 rounded-lg text-sm font-semibold text-zinc-900 focus:outline focus:outline-2 focus:outline-zinc-500 dark:text-zinc-100"
            aria-label={`Setup steps, step ${step} of ${STEPS.length}: ${STEPS[step - 1].label}`}
          >
            <span className={cn(iconBox, 'h-8 w-8 rounded-lg', ICON[STEPS[step - 1].tone])}>
              <CurrentStepIcon aria-hidden="true" size={15} />
            </span>
            <span className="min-w-0 truncate">
              {STEPS[step - 1].label}
              <span className={cn('ml-2 hidden text-xs font-normal md:inline', muted)}>{STEPS[step - 1].hint}</span>
            </span>
          </h2>

          <span className="pw-progress-compact shrink-0 whitespace-nowrap text-xs font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
            Step {step}/{STEPS.length}
          </span>
          <span className="pw-progress-wide shrink-0 items-center gap-2 whitespace-nowrap text-xs font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
              <span
                role="progressbar"
                aria-label="Project setup progress"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="block h-full rounded-full bg-zinc-600 transition-[width] duration-300 motion-reduce:transition-none dark:bg-zinc-400"
                style={{ width: `${progressPercent}%` }}
              />
            </span>
            {progressPercent}% complete
          </span>
        </div>

        <div className="pw-stepper-compact">
          <div className="pw-progress-track mb-3 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div className="h-full rounded-full bg-[#3D5875] dark:bg-[#6885A5]" style={{ width: `${progressPercent}%` }} />
          </div>
          <ol className="gap-2" aria-label="Project setup steps">
            {STEPS.map((item) => {
              const done = step > item.id;
              const active = step === item.id;
              return (
                <li key={item.id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setStep(item.id)}
                    disabled={busy || (!done && !active)}
                    aria-current={active ? 'step' : undefined}
                    aria-label={`Step ${item.id}: ${item.label}`}
                    className={cn(
                      'flex min-h-11 w-full min-w-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-left text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:cursor-not-allowed',
                      active ? 'bg-[#3D5875] text-white dark:bg-[#4B6582] dark:text-white'
                        : done ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400',
                    )}
                  >
                    <span className="inline-flex shrink-0 items-center justify-center">
                      {done ? <Check size={14} aria-hidden="true" /> : <item.icon size={15} aria-hidden="true" />}
                    </span>
                    <span className="min-w-0 break-words leading-4">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="pw-stepper-full">
          <ol className="flex items-start">
            {STEPS.map((item, index) => {
              const Icon = item.icon;
              const done = step > item.id;
              const active = step === item.id;
              const connectorFilled = step > STEPS[Math.max(index - 1, 0)].id;

              return (
                <li key={item.id} className="relative flex min-w-0 flex-1 flex-col items-center text-center">
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute left-[-50%] top-5 h-0.5 w-full -translate-y-1/2 rounded-full transition-colors',
                        connectorFilled ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-zinc-200 dark:bg-zinc-700',
                      )}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (done || active) setStep(item.id);
                    }}
                    disabled={busy || (!done && !active)}
                    aria-current={active ? 'step' : undefined}
                    className="group relative z-10 flex w-full min-w-0 flex-col items-center gap-2 wizard-option px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:cursor-not-allowed"
                  >
                    <span
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white transition dark:bg-zinc-950',
                        active
                          ? 'border-[#3D5875] text-[#3D5875] dark:border-[#6885A5] dark:text-[#A8C0D8]'
                          : done
                            ? 'border-emerald-500 bg-emerald-500 text-white dark:border-emerald-400 dark:bg-emerald-500'
                            : 'border-zinc-200 text-zinc-400 dark:border-zinc-700 dark:text-zinc-500',
                      )}
                    >
                      {done ? <Check aria-hidden="true" size={18} strokeWidth={2.6} /> : <Icon aria-hidden="true" size={17} />}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={cn(
                          'block text-sm font-semibold leading-5',
                          active ? 'text-zinc-950 dark:text-white' : done ? 'text-zinc-800 dark:text-zinc-200' : 'text-zinc-500 dark:text-zinc-500',
                        )}
                      >
                        {item.label}
                      </span>
                      <span className={cn('pw-step-hint mx-auto mt-0.5 max-w-[10rem] text-xs leading-4', muted)}>{item.hint}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <div className="project-wizard-body items-start gap-3 sm:gap-6">
        <details className={cn(card, 'pw-summary-mobile group')}>
          <summary className="pw-summary-toggle wizard-card flex cursor-pointer list-none items-center gap-3 p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-500 sm:p-4">
            <ProgressRing percent={completionPercent} size={40} stroke={4} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">Project summary</p>
              <p className={cn('text-xs', muted)}>
                {readyCount} of {checklist.length} sections ready
              </p>
            </div>
            <ChevronDown aria-hidden="true" size={18} className="shrink-0 text-zinc-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-zinc-100 p-3 dark:border-white/[0.06] sm:p-4">
            <SummaryContent {...summaryProps} />
          </div>
        </details>

        <div className="project-wizard-form min-w-0">
          {step === 1 && (
            <div className="pw-stage-content space-y-3 sm:space-y-4">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={FileText}
                  tone="sky"
                  title="Project basics"
                  description="Define the title, scope and key details of your project."
                  filled={basicsDone}
                />

                <div className="project-basics-grid grid gap-3 sm:gap-4">
                  <Field
                    className="project-basics-title"
                    label="Project title"
                    required
                    error={errors.title}
                    icon={FileText}
                    tone="sky"
                    filled={Boolean(form.title?.trim() && form.title.trim() !== 'Untitled project')}
                  >
                    <input
                      value={form.title}
                      onChange={(event) => updateField('title', event.target.value)}
                      className={inputClass}
                      placeholder="e.g. Smart Campus Navigation System"
                    />
                  </Field>

                  <Field
                    label="Short description"
                    required
                    error={errors.short_description}
                    hint="30 to 500 characters"
                    counter={`${form.short_description.length}/500`}
                    icon={BookOpen}
                    tone="sky"
                    filled={form.short_description.trim().length >= 30}
                  >
                    <textarea
                      rows={4}
                      value={form.short_description}
                      onChange={(event) => updateField('short_description', event.target.value)}
                      className={cn(inputClass, 'resize-y')}
                      placeholder="Summarise the project in a few lines"
                    />
                  </Field>

                  <Field
                    label="Problem statement"
                    required
                    error={errors.problem_statement}
                    hint="Minimum 50 characters"
                    counter={`${form.problem_statement.length} characters`}
                    icon={Target}
                    tone="amber"
                    filled={form.problem_statement.trim().length >= 50}
                  >
                    <textarea
                      rows={5}
                      value={form.problem_statement}
                      onChange={(event) => updateField('problem_statement', event.target.value)}
                      className={cn(inputClass, 'resize-y')}
                      placeholder="Describe the problem this project addresses"
                    />
                  </Field>
                </div>
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Target}
                  tone="emerald"
                  title="Objectives"
                  description="List the concrete goals this project aims to achieve."
                  filled={cleanObjectives.length > 0}
                />

                <Field required error={errors.objectives}>
                  <ol className="space-y-2">
                    {form.objectives.map((objective, index) => {
                      const hasObj = Boolean(objective.trim());
                      return (
                        <li key={index} className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums',
                              hasObj
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500',
                            )}
                          >
                            {index + 1}
                          </span>
                          <input
                            value={objective}
                            onChange={(event) => {
                              const next = [...form.objectives];
                              next[index] = event.target.value;
                              updateField('objectives', next);
                            }}
                            className={inputClass}
                            placeholder={`Objective ${index + 1}`}
                            aria-label={`Objective ${index + 1}`}
                          />
                          {form.objectives.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                updateField('objectives', form.objectives.filter((_, i) => i !== index));
                                toast.success('Objective removed from draft');
                              }}
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                              aria-label={`Remove objective ${index + 1}`}
                            >
                              <X size={15} />
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ol>

                  <button
                    type="button"
                    onClick={() => { updateField('objectives', [...form.objectives, '']); toast.success('Objective field added'); }}
                    className={cn(ghostButton, 'mt-3 text-zinc-700 dark:text-zinc-300')}
                  >
                    <Plus size={14} /> Add objective
                  </button>
                </Field>
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Layers}
                  tone="violet"
                  title="Classification"
                  description="Help reviewers understand your project type and ownership."
                  filled={Boolean(form.project_type || form.stage)}
                />

                <div className="project-fields-two grid gap-3 sm:gap-4">
                  <Field label="Project type" icon={Flag} tone="violet" filled={Boolean(form.project_type)}>
                    <select
                      className={inputClass}
                      value={form.project_type}
                      onChange={(event) => updateField('project_type', event.target.value)}
                    >
                      {PROJECT_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Lifecycle stage" icon={StageIcon} tone="sky" filled={Boolean(form.stage)}>
                    <select
                      className={inputClass}
                      value={form.stage}
                      onChange={(event) => updateField('stage', event.target.value)}
                    >
                      {STAGES.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <fieldset className="mt-4 min-w-0 sm:mt-5">
                  <legend className={labelClass}>Ownership</legend>
                  <div className="project-fields-two grid gap-2.5 sm:gap-3">
                    {[
                      { value: 'solo', label: 'Solo project', description: 'Work on your own', icon: User, tone: 'violet' },
                      { value: 'team', label: 'Team project', description: 'Collaborate with teammates', icon: Users, tone: 'amber' },
                    ].map(({ value, label, description, icon: Icon, tone }) => {
                      const selected = form.ownership_mode === value;

                      return (
                        <label key={value} className="relative min-w-0 cursor-pointer">
                          <input
                            type="radio"
                            name={ownershipGroupId}
                            value={value}
                            checked={selected}
                            disabled={editingFinalized}
                            className="peer sr-only"
                            onChange={() => {
                              basicsEdited.current = true;
                              setForm((previous) => ({
                                ...previous,
                                ownership_mode: value,
                                visibility:
                                  value === 'solo'
                                    ? 'private'
                                    : previous.visibility === 'private'
                                      ? 'team'
                                      : previous.visibility,
                              }));
                            }}
                          />
                          <span
                            className={cn(
                              'wizard-ownership-choice flex h-full min-w-0 items-center gap-3 border px-4 py-3.5 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-zinc-400/40 sm:px-5 sm:py-4',
                              selected
                                ? (value === 'solo'
                                  ? 'border-violet-300 bg-violet-50/60 dark:border-violet-500/50 dark:bg-violet-500/10'
                                  : 'border-amber-300 bg-amber-50/60 dark:border-amber-500/50 dark:bg-amber-500/10')
                                : 'border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800/60',
                            )}
                          >
                            <span className={cn(iconBox, 'h-9 w-9 sm:h-10 sm:w-10', selected ? ICON[tone] : EMPTY_ICON)}>
                              <Icon aria-hidden="true" size={17} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-zinc-950 dark:text-white">{label}</span>
                              <span className={cn('mt-0.5 block text-xs leading-5', muted)}>{description}</span>
                            </span>
                            {selected ? (
                              <CheckCircle2 aria-hidden="true" size={20} className={cn('shrink-0', ICON.emerald)} />
                            ) : (
                              <Circle aria-hidden="true" size={20} className="shrink-0 text-zinc-300 dark:text-zinc-600" />
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="mt-4 sm:mt-5">
                  <span className={labelClass}>
                    Visibility<span aria-hidden="true" className="ml-1 text-zinc-600 dark:text-zinc-400">*</span>
                  </span>
                  <p className={cn('mb-2.5 text-xs sm:mb-3', muted)}>
                    Faculty projects include supervisor selection after Links.
                  </p>

                  <div className="project-fields-three grid gap-2.5 sm:gap-3">
                    {VISIBILITY_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      const selected = form.visibility === option.value;
                      const disabled = editingFinalized || (form.ownership_mode === 'solo' && option.value !== 'private');

                      return (
                        <button
                          key={option.value}
                          type="button"
                          disabled={disabled}
                          onClick={() => updateField('visibility', option.value)}
                          aria-pressed={selected}
                          className={cn(
                            'wizard-visibility-choice flex h-full min-w-0 flex-col items-stretch justify-start border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/40 disabled:cursor-not-allowed disabled:opacity-50 sm:p-5',
                            selected
                              ? cn('text-zinc-950 dark:text-white', option.value === 'team'
                                ? 'border-amber-300 bg-amber-50/60 dark:border-amber-500/50 dark:bg-amber-500/10'
                                : 'border-violet-300 bg-violet-50/60 dark:border-violet-500/50 dark:bg-violet-500/10')
                              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/60',
                          )}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={cn(
                                iconBox,
                                'h-9 w-9',
                                selected ? ICON[option.tone] : EMPTY_ICON,
                              )}
                            >
                              <Icon aria-hidden="true" size={16} />
                            </span>
                            <span className="text-sm font-semibold">{option.label}</span>
                            {selected && (
                              <CheckCircle2 aria-hidden="true" size={17} className={cn('ml-auto shrink-0', ICON.emerald)} />
                            )}
                          </div>
                          <p className={cn('mt-1.5 text-xs leading-5 sm:mt-2', selected ? 'text-zinc-800 dark:text-zinc-200' : muted)}>
                            {option.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={CalendarDays}
                  tone="amber"
                  title="Timeline"
                  description="Set an expected duration and target dates."
                  filled={Boolean(form.start_date || form.target_end_date)}
                />

                <div className="mb-3 sm:mb-4">
                  <span className={labelClass}>Expected duration</span>
                  <div className="flex flex-wrap gap-2">
                    {DURATION_PRESETS.map((duration) => {
                      const active = form.duration_preset === duration.value;
                      return (
                        <button
                          key={duration.value}
                          type="button"
                          onClick={() => handleDurationPreset(duration.value)}
                          aria-pressed={active}
                          className={cn(
                            'inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/25 sm:px-3.5',
                            active
                              ? 'border-zinc-500 bg-zinc-50 text-zinc-800 dark:border-zinc-400/60 dark:bg-zinc-500/15 dark:text-zinc-200'
                              : 'border-zinc-300 bg-white text-zinc-600 dark:border-white/15 dark:bg-transparent dark:text-zinc-300',
                          )}
                        >
                          {active ? <Check aria-hidden="true" size={14} /> : <Clock3 aria-hidden="true" size={13} className="opacity-60" />}
                          {duration.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="project-fields-two grid gap-3 sm:gap-4">
                  <Field label="Start date" icon={CalendarDays} tone="amber" filled={Boolean(form.start_date)}>
                    <input
                      type="date"
                      value={form.start_date || ''}
                      onChange={(event) => updateField('start_date', event.target.value)}
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Expected completion" icon={DeadlineIcon} tone="emerald" filled={Boolean(form.target_end_date)} error={errors.target_end_date}>
                    <input
                      type="date"
                      value={form.target_end_date || ''}
                      onChange={(event) => updateField('target_end_date', event.target.value)}
                      className={inputClass}
                    />
                  </Field>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="pw-stage-content space-y-3 sm:space-y-4">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Code2}
                  tone="violet"
                  title="Technologies"
                  description="Select the tools, frameworks and platforms you plan to use."
                  filled={selectedTechs.length > 0 || Boolean(techSearch.trim())}
                />

                <div className="relative">
                  <Search aria-hidden="true" className={cn('pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2', techSearch.trim() ? ICON.violet : EMPTY_ICON)} />
                  <input
                    className={cn(inputClass, 'pl-10 pr-10')}
                    style={{ paddingInlineStart: 44, paddingInlineEnd: 44 }}
                    placeholder="Search, e.g. React, PostgreSQL"
                    aria-label="Search technologies"
                    value={techSearch}
                    onChange={(event) => setTechSearch(event.target.value)}
                  />
                  {techSearch && (
                    <button
                      type="button"
                      onClick={() => setTechSearch('')}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400"
                      aria-label="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className={cn('text-xs', muted)}>Can't find a tool in the catalog?</p>
                  <button
                    type="button"
                    className={cn(secondaryButton, 'min-h-9 rounded-full text-xs')}
                    aria-expanded={customTechOpen}
                    disabled={customTechBusy}
                    onClick={() => {
                      setCustomTechError('');
                      if (!customTechOpen) setCustomTechName(cleanTechnologyName(techSearch).slice(0, 80));
                      setCustomTechOpen((open) => !open);
                    }}
                  >
                    <Plus aria-hidden="true" size={14} />
                    Add custom technology
                  </button>
                </div>

                {customTechOpen && (
                  <div className={cn(mutedPanel, 'mt-3 space-y-3 p-3 sm:p-4')}>
                    <div className="pw-adaptive-pair grid gap-3">
                      <label>
                        <span className={labelClass}>Technology name</span>
                        <input
                          aria-label="Technology name"
                          className={inputClass}
                          placeholder="e.g. Hugging Face"
                          maxLength={80}
                          value={customTechName}
                          disabled={customTechBusy}
                          onChange={(event) => { setCustomTechName(event.target.value); setCustomTechError(''); }}
                        />
                      </label>
                      <div className="min-w-0">
                        <span className={labelClass}>Technology category</span>
                        <WizardSelect
                          aria-label="Technology category"
                          className={inputClass}
                          value={customTechCategory}
                          disabled={customTechBusy}
                          onChange={(event) => setCustomTechCategory(event.target.value)}
                        >
                          {technologyCategories.map((category) => (
                            <option key={category} value={category}>{category}</option>
                          ))}
                        </WizardSelect>
                      </div>
                    </div>
                    {customTechError && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{customTechError}</p>}
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button type="button" className={secondaryButton} disabled={customTechBusy} onClick={() => setCustomTechOpen(false)}>Cancel</button>
                      <button
                        type="button"
                        className={primaryButton}
                        aria-label="Add custom technology to project"
                        disabled={customTechBusy || saving || savingDraft || refreshing || !customTechName.trim()} aria-busy={customTechBusy}
                        onClick={addCustomTech}
                      >
                        {customTechBusy ? <WizardRabbit size={23}/> : <Plus size={14} aria-hidden="true" />}
                        {customTechBusy ? 'Adding…' : 'Add to project'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <div className="mb-3 flex items-center gap-2.5">
                  <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', selectedTechs.length > 0 ? ICON.emerald : EMPTY_ICON)}>
                    <CheckCircle2 aria-hidden="true" size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white">Selected technologies</p>
                    <p aria-live="polite" className={cn('flex flex-wrap items-center gap-1 text-xs', muted)}>
                      {(pendingTechKeys.length>0||removingTechKeys.length>0)&&<WizardRabbit size={22}/>}
                      {selectedTechs.length} selected{pendingTechKeys.length > 0 ? ` · ${pendingTechKeys.length} adding` : ''}{removingTechKeys.length > 0 ? ` · ${removingTechKeys.length} removing` : ''}
                    </p>
                  </div>
                </div>

                {selectedTechs.length === 0 ? (
                  <div className={cn(mutedPanel, 'flex items-center gap-3 border-dashed p-3 text-xs sm:p-4 sm:text-sm', muted)}>
                    <Inbox aria-hidden="true" size={18} className={cn('shrink-0', EMPTY_ICON)} />
                    Nothing selected yet. Pick from the catalog below.
                  </div>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {selectedTechs.map((technology) => {
                      const Icon = techIcon(technology.category);
                      const removing = removingTechKeys.includes(removalKey(currentId, technology.id));
                      return (
                        <li
                          key={technology.id}
                          aria-busy={removing}
                          className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 py-1 pl-2.5 pr-1.5 text-xs font-medium text-zinc-900 dark:border-zinc-400/20 dark:bg-zinc-500/10 dark:text-zinc-100"
                        >
                          <Icon aria-hidden="true" size={12} className={ICON.violet} />
                          <span className="min-w-0 truncate">{technology.name}</span>
                          <button
                            type="button"
                            onClick={() => removeTech(technology.id)}
                            disabled={removing || saving || savingDraft || refreshing}
                            className="inline-flex min-h-7 shrink-0 items-center justify-center gap-1 rounded-full px-1.5 text-zinc-500 disabled:cursor-wait"
                            aria-label={removing ? `Removing ${technology.name}` : `Remove ${technology.name}`}
                          >
                            {removing ? <><WizardRabbit size={21}/><span className="text-xs font-medium">Removing…</span></> : <X size={13}/>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className={cn(innerCard, 'overflow-hidden')}>
                <div className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50/70 px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.03] sm:px-5 sm:py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white">Technology catalog</p>
                    <p className={cn('hidden text-xs sm:block', muted)}>Click Add to include a technology once in your project</p>
                  </div>
                  <span className={cn('shrink-0 text-xs tabular-nums', muted)}>{fetchingTechnologies ? <span className="inline-flex items-center gap-1.5" role="status"><WizardRabbit size={21}/> Searching…</span> : `${catalogSource.length} available`}</span>
                </div>

                <div className="max-h-80 overflow-y-auto overscroll-contain sm:max-h-96">
                  {loadingTechnologies ? (
                    <div className="flex items-center justify-center gap-2 p-8 text-sm text-zinc-500">
                      <WizardRabbit size={25}/> Loading technologies…
                    </div>
                  ) : catalogSource.length === 0 ? (
                    <div className={cn('flex flex-col items-center gap-2 p-8 text-center text-sm', muted)}>
                      <Search aria-hidden="true" size={20} className={EMPTY_ICON} />
                      {debouncedTechSearch ? `No technologies match “${debouncedTechSearch}”.` : 'No technologies available.'}
                    </div>
                  ) : (
                    catalogSource.slice(0, 40).map((technology) => {
                      const Icon = techIcon(technology.category);
                      const isProcessing = pendingTechKeys.includes(JSON.stringify([currentId, technologyKey(technology.name)]));
                      const matchingTech = selectedTechs.find((item) => item.id === technology.id || technologyKey(item.name) === technologyKey(technology.name));
                      const isAlreadyAdded = Boolean(matchingTech);
                      const isRemoving = Boolean(matchingTech && removingTechKeys.includes(removalKey(currentId, matchingTech.id)));

                      return (
                        <div
                          key={technology.id}
                          className="flex min-h-14 w-full items-center justify-between gap-3 border-b border-zinc-100 px-3 py-2.5 text-left text-sm transition-colors last:border-b-0 dark:border-white/[0.06] sm:px-5 sm:py-3"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className={cn(iconBox, 'h-9 w-9', isAlreadyAdded ? ICON.violet : EMPTY_ICON)}>
                              <Icon aria-hidden="true" size={15} />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium text-zinc-900 dark:text-zinc-100">{technology.name}</span>
                              {technology.category && (
                                <span className={cn('block truncate text-xs', muted)}>{technology.category}</span>
                              )}
                            </span>
                          </span>

                          <button
                            type="button"
                            disabled={isProcessing || isAlreadyAdded || saving || savingDraft || refreshing}
                            onClick={() => addTech(technology)}
                            aria-busy={isProcessing || isRemoving}
                            className={cn(
                              'inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 disabled:cursor-not-allowed',
                              isAlreadyAdded
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 opacity-75 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : isProcessing
                                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300'
                                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-white/15 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
                            )}
                          >
                            {isRemoving ? (<><WizardRabbit size={21}/><span>Removing…</span></>) : isProcessing ? (
                              <>
                                <WizardRabbit size={21}/>
                                <span>Adding…</span>
                              </>
                            ) : isAlreadyAdded ? (
                              <span>Added</span>
                            ) : (
                              <>
                                <Plus aria-hidden="true" size={12} />
                                <span>Add</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="pw-stage-content space-y-3 sm:space-y-4">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={ClipboardList}
                  tone="amber"
                  title="Project planning"
                  description="Define high-level modules. You can add detailed tasks later."
                  filled={filledModules.length > 0}
                />
              </div>

              <div className="space-y-3 sm:space-y-4">
                {modules.map((module, index) => {
                  const hasTitle = Boolean(module.title.trim());
                  const hasDesc = Boolean(module.description.trim());
                  const hasModuleData = hasTitle || hasDesc;

                  return (
                    <div key={index} className={cn(innerCard, 'p-3 sm:p-5')}>
                      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
                        <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-white">
                          <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', hasModuleData ? ICON.amber : EMPTY_ICON)}>
                            <ClipboardList aria-hidden="true" size={15} />
                          </span>
                          Module {index + 1}
                        </h3>

                        {modules.length > 1 && (
                          <button
                            type="button"
                            onClick={() => { setModules((previous) => previous.filter((_, i) => i !== index)); toast.success('Module removed from draft'); }}
                            className={cn(ghostButton, dangerGhost, 'pw-delete-action h-9 !rounded-full p-0 shrink-0')}
                            aria-label={`Remove module ${index + 1}`}
                          >
                            <Trash2 aria-hidden="true" size={13} /> <span className="hidden sm:inline">Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-3">
                        <Field label="Title" icon={Layers} tone="amber" filled={hasTitle}>
                          <input
                            value={module.title}
                            onChange={(event) =>
                              setModules((previous) =>
                                previous.map((item, i) => (i === index ? { ...item, title: event.target.value } : item)),
                              )
                            }
                            className={inputClass}
                            placeholder="e.g. Authentication module"
                          />
                        </Field>

                        <Field label="Description" icon={FileText} tone="sky" filled={hasDesc}>
                          <textarea
                            rows={2}
                            value={module.description}
                            onChange={(event) =>
                              setModules((previous) =>
                                previous.map((item, i) => (i === index ? { ...item, description: event.target.value } : item)),
                              )
                            }
                            className={cn(inputClass, 'resize-y')}
                            placeholder="What will this module do?"
                          />
                        </Field>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => { setModules((previous) => [...previous, { title: '', description: '' }]); toast.success('Module field added'); }}
                className={cn(secondaryButton, 'w-full sm:w-auto')}
              >
                <Plus size={15} /> Add module
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="pw-stage-content space-y-3 sm:space-y-4">
              <div className={cn(innerCard, 'p-3 sm:p-5')}>
                <SectionHeading
                  icon={Link2}
                  tone="pink"
                  title="Project links"
                  description="Add GitHub, demo, documentation or design links."
                  filled={filledLinks.length > 0}
                />

                <InfoNote tone="pink" filled={filledLinks.length > 0}>
                  Add repository, live demo, documentation or design links. Link type is detected automatically from the URL — you can change it anytime.
                </InfoNote>
              </div>

              <div className="space-y-3 sm:space-y-4">
                {links.map((link, index) => {
                  const meta = LINK_TYPE_META[link.link_type] || LINK_TYPE_META.other;
                  const TypeIcon = meta.icon;
                  const hasUrl = Boolean(link.url.trim());
                  const hasLabel = Boolean(link.label.trim());

                  const patch = (key, value) =>
                    setLinks((previous) =>
                      previous.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
                    );

                  return (
                    <div key={index} className={cn(innerCard, 'p-3 sm:p-5')}>
                      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
                        <h3 className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-white sm:gap-2.5">
                          <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', hasUrl ? ICON[meta.tone] : EMPTY_ICON)}>
                            <TypeIcon aria-hidden="true" size={15} />
                          </span>
                          Link {index + 1}
                          <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', hasUrl ? TONES[meta.tone] : TONES.neutral)}>{meta.label}</span>
                        </h3>

                        {links.length > 1 && (
                          <button
                            type="button"
                            onClick={() => { setLinks((previous) => previous.filter((_, i) => i !== index)); toast.success('Link removed from draft'); }}
                            className={cn(ghostButton, dangerGhost, 'pw-delete-action h-9 !rounded-full p-0 shrink-0')}
                            aria-label={`Remove link ${index + 1}`}
                          >
                            <Trash2 aria-hidden="true" size={13} /> <span className="hidden sm:inline">Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="project-fields-three grid gap-3">
                        <Field label="Label" icon={Pencil} tone="sky" filled={hasLabel}>
                          <input
                            value={link.label}
                            onChange={(event) => patch('label', event.target.value)}
                            className={inputClass}
                            placeholder="GitHub repo"
                          />
                        </Field>

                        <Field label="URL" icon={Link2} tone="pink" filled={hasUrl}>
                          <input
                            type="url"
                            inputMode="url"
                            autoCapitalize="none"
                            value={link.url}
                            onChange={(event) => {
                              const url = event.target.value;
                              const detected = detectLinkType(url);
                              setLinks((previous) =>
                                previous.map((item, i) =>
                                  i === index ? { ...item, url, link_type: detected || item.link_type } : item,
                                ),
                              );
                            }}
                            className={inputClass}
                            placeholder="https://…"
                          />
                        </Field>

                        <Field label="Type" icon={Globe} tone="indigo" filled={hasUrl}>
                          <select
                            className={inputClass}
                            value={link.link_type}
                            onChange={(event) => patch('link_type', event.target.value)}
                          >
                            {Object.entries(LINK_TYPE_META).map(([value, item]) => (
                              <option key={value} value={value}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                        </Field>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => { setLinks((previous) => [...previous, { label: '', url: '', link_type: 'github' }]); toast.success('Link field added'); }}
                className={cn(secondaryButton, 'w-full sm:w-auto')}
              >
                <Plus size={15} /> Add link
              </button>
            </div>
          )}

          {step === 5 && (
            <div className="pw-stage-content space-y-3 sm:space-y-4">
              {isSoloProject && (
                <div className="space-y-4 sm:space-y-5">
                  <section className={cn(card, 'w-full min-w-0 p-4 sm:p-6')}>
                    <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-100 text-zinc-500 ring-4 ring-zinc-50 dark:bg-zinc-800 dark:ring-zinc-800 sm:h-24 sm:w-24">
                        {profile?.avatar_url ? (
                          <img src={profile.avatar_url} alt="" loading="lazy" className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                        ) : (
                          <User size={34} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="break-words text-xl font-bold text-zinc-950 dark:text-white sm:text-2xl">{profile?.full_name || 'Student'}</h3>
                          <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', TONES.emerald)}>Project owner</span>
                        </div>
                        {profile?.bio && <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-zinc-700 dark:text-zinc-300">{profile.bio}</p>}
                      </div>
                    </div>
                  </section>
                  <AcademicInformation person={profile} />
                </div>
              )}

              {isFacultyProject && alreadySubmitted && (
                <div className={cn(innerCard, 'p-4 sm:p-6')}>
                  <SectionHeading icon={FacultyIcon} tone="violet" title="Faculty assignment" description="Existing faculty assignment will be preserved when saving changes." filled={savedFacultyIds.length > 0} />
                  <p className="mt-3 text-sm font-medium">{savedFacultyIds.length} assigned faculty member{savedFacultyIds.length === 1 ? '' : 's'}</p>
                </div>
              )}

              {isFacultyProject && isResubmitEdit && (
                <div className={cn(innerCard, 'space-y-3 p-4 sm:p-6')}>
                  <SectionHeading
                    icon={GraduationCap}
                    tone="violet"
                    title="Faculty for resubmission"
                    description="Previously assigned faculty will be reused. You can keep them or select different faculty before resubmitting."
                    filled={selectedFaculty.length > 0 || savedFacultyIds.length > 0}
                  />
                  {(selectedFaculty.length > 0 || savedFacultyIds.length > 0) && (
                    <div className="flex flex-wrap gap-2">
                      {(selectedFaculty.length ? selectedFaculty : savedFacultyIds.map((id) => ({ id, full_name: 'Assigned faculty' }))).map((person) => (
                        <span key={person.id} className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', TONES.violet)}>
                          <GraduationCap size={12} />
                          {person.full_name || person.id}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className={cn('text-xs leading-5', muted)}>
                    {savedFacultyIds.length
                      ? `${savedFacultyIds.length} faculty already assigned. Use manual search below only if you need to change them.`
                      : 'No faculty is assigned yet. Switch to manual and select faculty before resubmitting.'}
                  </p>
                </div>
              )}

              {isFacultyProject && !alreadySubmitted && (
                <div className={cn(innerCard, 'space-y-4 p-4 sm:p-6')}>
                  <SectionHeading icon={FacultyIcon} tone="violet" title="Who do you want to share this project with?" description="Assign one or more faculty members to review your project." filled={facultyReady} />
                  <div className="pw-adaptive-pair grid gap-2">
                    {[['auto', 'Automatic assignment'], ['manual', 'Select faculty manually']].map(([value, label]) => (
                      <button key={value} type="button" aria-pressed={facultyMode === value} onClick={() => setFacultyMode(value)} className={cn(secondaryButton, 'justify-start py-3', facultyMode === value && 'ring-2 ring-[#3D5875]/50')}>
                        {facultyMode === value ? <CheckCircle2 size={16} /> : <Circle size={16} />} {label}
                      </button>
                    ))}
                  </div>
                  {facultyMode === 'auto' ? (
                    <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-700">
                      <p className="text-sm font-semibold">Matching faculty</p>
                      <p className={cn('mt-1 text-xs', muted)}>{[profile?.branch, profile?.semester, profile?.session_year, profile?.academic_year].filter(Boolean).join(' · ') || 'Complete your academic profile first.'}</p>
                      {defaultFacultyQuery.isFetching ? (
                        <p role="status" className="mt-3 flex items-center gap-2 text-sm"><WizardRabbit size={25}/> Finding faculty…</p>
                      ) : defaultFacultyQuery.isError ? (
                        <p role="alert" className="mt-3 text-sm text-rose-600">{defaultFacultyQuery.error?.message || 'Unable to load faculty.'} <button type="button" className="underline" onClick={() => defaultFacultyQuery.refetch()}>Retry</button></p>
                      ) : defaultFaculty ? (
                        <p className="mt-3 text-sm font-medium">{defaultFaculty.full_name} · {defaultFaculty.branch} <span className="text-emerald-600">Eligible</span></p>
                      ) : (
                        <p className="mt-3 text-sm text-amber-600">No exact match. Select a faculty member manually.</p>
                      )}
                      <p className={cn('mt-2 text-xs', muted)}>One matching faculty is assigned at submission.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        <input aria-label="Search faculty" className={cn(inputClass, 'min-w-0 flex-1')} placeholder="Name, Faculty ID or Staff ID" value={facultySearch} maxLength={100} onChange={(e) => setFacultySearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); searchFaculty(); } }} />
                        <button type="button" className={primaryButton} disabled={facultySearch.trim().length < 2 || facultySearchQuery.isFetching} onClick={searchFaculty} aria-busy={facultySearchQuery.isFetching}>{facultySearchQuery.isFetching ? <><WizardRabbit size={25}/> Searching…</> : <><Search size={15}/> Search</>}</button>
                      </div>
                      
                      {facultySearchQuery.isError && <p role="alert" className="text-sm text-rose-600">{facultySearchQuery.error?.message}</p>}
                      {facultyTerm && facultySearchQuery.isSuccess && !facultySearchQuery.data?.faculty?.length && <EmptyLine>No faculty found. Try another name or ID.</EmptyLine>}
                      <div className="space-y-2">
                        {(facultySearchQuery.data?.faculty || []).map((person) => (
                          <label key={person.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-700">
                            <input type="checkbox" className="h-4 w-4 accent-[#3D5875]" checked={selectedFaculty.some((p) => p.id === person.id)} onChange={() => toggleFaculty(person)} />
                            <span className="min-w-0 flex-1">
                              <span className="block font-medium">{person.full_name}</span>
                              <span className={cn('block break-words text-xs', muted)}>{person.branch || 'Branch not specified'} · Faculty ID: {person.registration_number || '—'} · Staff ID: {person.roll_number || '—'}</span>
                            </span>
                          </label>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedFaculty.map((person) => (
                          <button type="button" key={person.id} onClick={() => toggleFaculty(person)} className={secondaryButton} aria-label={'Remove ' + person.full_name}>{person.full_name} ×</button>
                        ))}
                      </div>
                      <p className={cn('text-xs', muted)}>{selectedFaculty.length} selected · only assigned faculty can review.</p>
                    </div>
                  )}
                </div>
              )}

              {canInvite && (
                <>
                  <div className={cn(innerCard, 'p-3 sm:p-5')}>
                    <div className="pw-action-heading">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className={cn(iconBox,'h-11 w-11 shrink-0 rounded-full',ICON.emerald)}><Users size={18}/></span>
                        <div className="min-w-0">
                          <h3 className="text-base font-semibold text-zinc-950 dark:text-white">Team members <span className={cn('ml-1 text-sm font-medium tabular-nums',muted)}>({reviewTeamCount})</span></h3>
                          <p className={cn('mt-1 text-xs leading-5 sm:text-sm',muted)}>Add teammates by registration or roll number. The project owner is included automatically.</p>
                        </div>
                      </div>
                      <button type="button" onClick={addMember} disabled={busy} className={cn(primaryButton,'shrink-0 rounded-full whitespace-nowrap')}>
                        <Plus size={16}/> Add member
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 sm:space-y-4">
                    {!members.length && <div className={cn(innerCard,'border-dashed px-4 py-5 text-center sm:py-7')}>
                      <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800"><Users size={20}/></span>
                      <h4 className="text-sm font-semibold">No additional teammates</h4>
                      <p className={cn('mt-1 text-xs',muted)}>Add a teammate or continue with the project owner.</p>
                    </div>}
                    {members.map((member, index) => {
                      const initials = member.full_name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase();
                      const ownEntry = isCreatorMember(member);

                      return (
                        <div key={member.slotId} className={cn(innerCard, 'p-3 sm:p-5')}>
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4 sm:gap-3">
                            <h3 className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-white">
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold sm:h-14 sm:w-14',
                                  initials ? 'bg-[#3D5875] text-white dark:bg-[#4B6582]' : TONES.neutral,
                                )}
                              >
                                <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full">
                                  {initials || <UserPlus size={16} className={EMPTY_ICON} />}
                                  {member.avatar_url && (
                                    <img src={member.avatar_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                                  )}
                                </span>
                              </span>
                              <span className="min-w-0">
                                <span className="block break-words text-sm font-bold sm:text-base">{member.full_name || `Member ${index + 1}`}</span>
                                {member.role && <span className={cn('mt-0.5 block text-xs font-normal', muted)}>{member.role}</span>}
                              </span>
                            </h3>

                            <div className="flex items-center gap-2">
                              <MemberLookupIndicator member={member} />
                              {ownEntry && <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold',TONES.emerald)}>Owner{ownerIsCurrentUser ? ' · You' : ''}</span>}
                              {member.status === 'sent' && <StatusBadge status="sent" />}

                              <button
                                  type="button"
                                  onClick={() => clearMember(member.slotId)}
                                  disabled={busy}
                                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                                  aria-label={`Remove member ${index + 1}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                            </div>
                          </div>

                          {member.lookupStatus === 'loading' && <p role="status" className={cn('mb-3 flex items-center gap-2 text-xs', muted)}><WizardRabbit size={23}/> Finding student profile…</p>}
                          {ownEntry && <p className={cn('mb-3 text-xs leading-5',muted)}>The owner appears once in Review, with these details. No duplicate invitation is sent.</p>}
                          {member.status === 'failed' && (
                            <p role="alert" className="mb-3 text-sm text-amber-700 dark:text-amber-300">
                              {member.inviteError}
                            </p>
                          )}

                          <div className="project-fields-two grid gap-3 sm:gap-4">
                            <Field label="Registration number" icon={Hash} tone="sky" filled={Boolean(member.registration_number.trim())}>
                              <input
                                value={member.registration_number}
                                onChange={(event) => updateMember(member.slotId, 'registration_number', event.target.value)}
                                className={inputClass}
                                maxLength={50}
                                placeholder="Enter registration number"
                                inputMode="numeric"
                                autoCapitalize="characters"
                                disabled={inviting}
                              />
                            </Field>

                            <Field label="Roll number" icon={CheckCircle2} tone="emerald" filled={Boolean(member.roll_number.trim())}>
                              <input
                                value={member.roll_number}
                                onChange={(event) => updateMember(member.slotId, 'roll_number', event.target.value)}
                                className={inputClass}
                                maxLength={50}
                                placeholder="Enter roll number"
                                disabled={inviting}
                              />
                            </Field>

                            <Field label="Branch" icon={GraduationCap} tone="violet" filled={Boolean(member.branch.trim())} processing={departmentsLoading&&!departments.length} processingLabel="Loading branches…">
                              <select
                                aria-label={`Branch for member ${index + 1}`}
                                value={member.branch}
                                onChange={(event) => updateMember(member.slotId, 'branch', event.target.value)}
                                className={cn(inputClass, 'rounded-full')}
                                disabled={inviting || (member.lookupStatus === 'found' && Boolean(member.branch))}
                              >
                                <option value="">{departmentsLoading && !departments.length ? 'Loading branches…' : 'Not specified'}</option>
                                {member.branch && !departments.some(({ code }) => code === member.branch) && (
                                  <option value={member.branch}>{member.branch}</option>
                                )}
                                {departments.map(({ code, name }) => (
                                  <option key={code} value={code}>{name} ({code})</option>
                                ))}
                              </select>
                            </Field>

                            <Field label="Role in project" icon={User} tone="amber" filled={Boolean(member.role.trim())}>
                              <select
                                value={member.role}
                                onChange={(event) => updateMember(member.slotId, 'role', event.target.value)}
                                className={inputClass}
                                disabled={inviting}
                              >
                                <option value="">Not defined</option>
                                {MEMBER_ROLES.map((role) => (
                                  <option key={role} value={role}>
                                    {role}
                                  </option>
                                ))}
                              </select>
                            </Field>
                          </div>

                          {hasMemberIdentifiers(member) && member.lookupStatus !== 'found' && !ownEntry && (
                            <div className="project-fields-two mt-3 grid gap-3 sm:gap-4">
                              <Field label="Full name (optional)" icon={User} tone="violet" filled={Boolean(member.full_name.trim())}>
                                <input value={member.full_name} onChange={event=>updateMember(member.slotId,'full_name',event.target.value)} className={inputClass} placeholder="Enter full name" maxLength={120} disabled={inviting}/>
                              </Field>
                              <Field label="Semester" icon={GraduationCap} tone="emerald" filled={Boolean(member.semester.trim())}>
                                <input value={member.semester} onChange={event=>updateMember(member.slotId,'semester',event.target.value)} className={inputClass} placeholder="Enter semester" maxLength={20} disabled={inviting}/>
                              </Field>
                              <Field label="Academic year" icon={Layers} tone="violet" filled={Boolean(member.academic_year.trim())}>
                                <input value={member.academic_year} onChange={event=>updateMember(member.slotId,'academic_year',event.target.value)} className={inputClass} placeholder="Enter academic year" maxLength={30} disabled={inviting}/>
                              </Field>
                            </div>
                          )}
                          <div className="mt-4">
                            <AcademicInformation compact person={ownEntry ? reviewOwner : member} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className={cn(mutedPanel, 'flex flex-wrap items-center justify-between gap-3 p-3 sm:p-5')}>
                    <p className={cn('min-w-0 text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
                      {filledMembers.length ? `${filledMembers.length} additional member${filledMembers.length === 1 ? '' : 's'} added. Matched teammates can be invited.` : 'The owner is included automatically. Blank cards will not be submitted.'}
                    </p>

                    <button
                      type="button"
                      onClick={handleSendInvites}
                      aria-busy={inviting}
                      disabled={busy || !members.some((member) => canInviteTeammate(member))}
                      className={cn(primaryButton, 'w-full max-w-full whitespace-nowrap sm:w-auto')}
                    >
                      {inviting ? <WizardRabbit size={25}/> : <Send size={15} />}
                      {inviting ? 'Sending…' : 'Send invitations'}
                    </button>
                  </div>

                  <div className={cn(innerCard, 'pw-invite-metrics')}>
                    <MiniStat label="Pending" value={pendingInvites.length} tone="amber" icon={Clock3} filled={pendingInvites.length > 0} />
                    <MiniStat label="Accepted" value={acceptedInvites.length} tone="emerald" icon={CheckCircle2} filled={acceptedInvites.length > 0} />
                    <MiniStat label="Total" value={invitations.length} tone="sky" icon={InvitationIcon} filled={invitations.length > 0} />
                  </div>

                  <div className={cn(innerCard, 'p-3 sm:p-5')}>
                    <div className="pw-invite-history-head mb-3 flex items-center justify-between gap-3 sm:mb-4">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className={cn(iconBox, 'h-8 w-8 sm:h-9 sm:w-9', invitations.length > 0 ? ICON.violet : EMPTY_ICON)}>
                          <InvitationIcon aria-hidden="true" size={16} />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">Invitation history</h3>
                          <p className={cn('hidden text-xs sm:block', muted)}>Track who has been invited</p>
                        </div>
                      </div>
                      <RabbitRefreshButton
                        onClick={refreshInvitationsManually}
                        disabled={busy}
                        refreshing={refreshingInvitations || loadingInvitations}
                        aria-label="Refresh invitations"
                        busyLabel={loadingInvitations ? 'Loading invitations…' : 'Refreshing invitations…'}
                        refreshingLabel={loadingInvitations ? 'Loading…' : 'Refreshing…'}
                        className={cn(ghostButton, 'pw-rabbit-refresh shrink-0 whitespace-nowrap')}
                        size={26}
                      />
                    </div>

                    {loadingInvitations && invitations.length === 0 ? (
                      <div className="flex items-center justify-center gap-2 wizard-option border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-white/10 dark:bg-transparent">
                        <WizardRabbit size={25}/> Loading invitations…
                      </div>
                    ) : invitations.length === 0 ? (
                      <div className={cn('flex flex-col items-center gap-2 wizard-option border border-dashed border-zinc-300 bg-zinc-50/50 p-5 text-center text-sm dark:border-white/10 dark:bg-transparent', muted)}>
                        <Inbox aria-hidden="true" size={20} className={EMPTY_ICON} />
                        No invitations sent yet.
                      </div>
                    ) : (
                      <ul className="space-y-2">
                        {invitations.map((invitation) => {
                          const name = invitation.invitee?.full_name || 'Registered student';
                          return (
                            <li
                              key={invitation.id}
                              className="flex items-center justify-between gap-3 wizard-option border border-zinc-200 bg-white p-3 dark:border-white/10 dark:bg-transparent"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  aria-hidden="true"
                                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-600 text-xs font-semibold text-white dark:bg-zinc-500 sm:h-10 sm:w-10"
                                >
                                  {name.trim().slice(0, 1).toUpperCase()}
                                </span>
                                <div className="min-w-0">
                                  <p className="break-words text-sm font-medium text-zinc-950 dark:text-white">{name}</p>
                                  <p className={cn('mt-0.5 break-words text-xs leading-5', muted)}>
                                    {invitation.invitee?.registration_number || 'Not defined'}
                                    {invitation.created_at && (
                                      <span className="hidden sm:inline">
                                        {` · Sent ${new Date(invitation.created_at).toLocaleDateString()}`}
                                      </span>
                                    )}
                                  </p>
                                </div>
                              </div>

                              <StatusBadge status={invitation.status} />
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {step === 6 && (
            <div className="pw-stage-content space-y-3 sm:space-y-4">
              <div className={cn(innerCard, 'pw-review-card space-y-3 p-4 sm:p-5')}>
                <div className="flex min-w-0 items-start gap-3">
                  <span className={cn(iconBox, 'h-11 w-11', basicsDone ? ICON.indigo : EMPTY_ICON)}><ReviewIcon size={20}/></span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold leading-tight tracking-tight text-zinc-950 dark:text-white">Project preview</h3>
                    <p className={cn('mt-1 text-[13px] leading-5 sm:text-sm', muted)}>Review the information below. Edit any section before completing your project.</p>
                  </div>
                </div>
                <div className={cn(mutedPanel, 'flex min-w-0 items-center gap-3 p-3')}>
                  <ProgressRing percent={completionPercent} size={46} stroke={4}/>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white">{readyCount} of {checklist.length} sections ready</p>
                    <p className={cn('mt-0.5 text-xs leading-5', muted)}>Optional sections may be left empty.</p>
                  </div>
                </div>

                {!basicsDone && (
                  <InfoNote icon={AlertTriangle} tone="amber" title="Basics are incomplete">
                    Add a description of at least 30 characters, a problem statement of at least 50 characters and one
                    objective before submitting.
                  </InfoNote>
                )}
              </div>

              <ReviewSection
                icon={FileText}
                tone="sky"
                title="Project details"
                onEdit={() => setStep(1)}
                filled={Boolean(form.title?.trim() || form.short_description?.trim() || form.problem_statement?.trim())}
              >
                <p className="text-lg font-semibold leading-snug tracking-tight text-zinc-950 dark:text-white">{form.title || 'Not defined'}</p>
                <div className="mt-3 space-y-3">
                  <div>
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Description</p>
                    {form.short_description ? (
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-zinc-700 dark:text-zinc-200">{form.short_description}</p>
                    ) : (
                      <EmptyLine>Not defined</EmptyLine>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Problem statement</p>
                    {form.problem_statement ? (
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-zinc-700 dark:text-zinc-200">{form.problem_statement}</p>
                    ) : (
                      <EmptyLine>Not defined</EmptyLine>
                    )}
                  </div>
                </div>
              </ReviewSection>

              <ReviewSection icon={Target} tone="emerald" title="Objectives" onEdit={() => setStep(1)} filled={cleanObjectives.length > 0}>
                {cleanObjectives.length ? (
                  <ol className="space-y-2">
                    {cleanObjectives.map((objective, index) => (
                      <li key={index} className="flex items-start gap-2.5 text-sm leading-6">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold tabular-nums text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
                          {index + 1}
                        </span>
                        <span className="min-w-0 text-zinc-800 dark:text-zinc-200">{objective}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <EmptyLine>Not defined</EmptyLine>
                )}
              </ReviewSection>

              <ReviewSection icon={Layers} tone="sky" title="Classification & timeline" onEdit={() => setStep(1)} filled={Boolean(form.project_type || form.stage || form.start_date)}>
                <dl className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {[
                    { label: 'Type', value: typeLabel, icon: Flag, tone: 'violet', filled: Boolean(form.project_type) },
                    { label: 'Stage', value: stageLabel, icon: Layers, tone: 'sky', filled: Boolean(form.stage) },
                    {
                      label: 'Ownership',
                      value: form.ownership_mode === 'solo' ? 'Solo project' : 'Team project',
                      icon: form.ownership_mode === 'solo' ? User : Users,
                      tone: form.ownership_mode === 'solo' ? 'violet' : 'amber',
                      filled: Boolean(form.ownership_mode),
                    },
                    {
                      label: 'Visibility',
                      value: visibilityMeta.label,
                      icon: visibilityMeta.icon || Eye,
                      tone: visibilityMeta.tone,
                      filled: Boolean(form.visibility),
                    },
                    { label: 'Duration', value: durationLabel, icon: Clock3, tone: 'amber', filled: Boolean(form.duration_preset) },
                    {
                      label: 'Timeline',
                      value: `${formatDate(form.start_date)} → ${formatDate(form.target_end_date)}`,
                      icon: CalendarDays,
                      tone: 'amber',
                      filled: Boolean(form.start_date || form.target_end_date),
                    },
                  ].map((row) => {
                    const Icon = row.icon;
                    return (
                      <div key={row.label} className="pw-review-row py-2.5 first:pt-0 last:pb-0">
                        <dt className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                          <span className={cn(iconBox, 'h-9 w-9', row.filled ? (ICON[row.tone] || ICON.neutral) : EMPTY_ICON)}>
                            <Icon aria-hidden="true" size={16} />
                          </span>
                          <span className="min-w-0">{row.label}</span>
                        </dt>
                        <dd className="text-sm font-semibold leading-5 capitalize text-zinc-950 dark:text-white">
                          {row.value}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </ReviewSection>

              <ReviewSection icon={Code2} tone="violet" title={`Technology stack (${selectedTechs.length})`} onEdit={() => setStep(2)} filled={selectedTechs.length > 0}>
                {selectedTechs.length ? (
                  <ul className="flex flex-wrap gap-2">
                    {selectedTechs.map((technology) => {
                      const Icon = techIcon(technology.category);
                      return (
                        <li
                          key={technology.id}
                          className={cn('inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', TONES.violet)}
                        >
                          <Icon aria-hidden="true" size={12} />
                          {technology.name}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <EmptyLine>Not defined</EmptyLine>
                )}
              </ReviewSection>

              <ReviewSection icon={ClipboardList} tone="amber" title={`Planning modules (${filledModules.length})`} onEdit={() => setStep(3)} filled={filledModules.length > 0}>
                {filledModules.length ? (
                  <ul className="space-y-2">
                    {filledModules.map((module, index) => (
                      <li key={index} className={cn(mutedPanel, 'p-3')}>
                        <div className="flex items-center gap-2">
                          <Layers size={14} className={module.title.trim() ? ICON.amber : EMPTY_ICON} />
                          <p className="text-sm font-medium text-zinc-950 dark:text-white">{module.title.trim() || 'Not defined'}</p>
                        </div>
                        <div className="mt-1 flex items-start gap-2">
                          <FileText size={13} className={cn('mt-0.5 shrink-0', module.description.trim() ? ICON.sky : EMPTY_ICON)} />
                          <p className={cn('text-xs leading-5', muted)}>{module.description.trim() || 'Not defined'}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyLine>Not defined</EmptyLine>
                )}
              </ReviewSection>

              <ReviewSection icon={Link2} tone="pink" title={`Project links (${filledLinks.length})`} onEdit={() => setStep(4)} filled={filledLinks.length > 0}>
                {filledLinks.length ? (
                  <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {filledLinks.map((link, index) => {
                      const meta = LINK_TYPE_META[link.link_type] || LINK_TYPE_META.other;
                      const Icon = meta.icon;
                      return (
                        <li key={index} className="pw-review-link py-3 first:pt-0 last:pb-0">
                          <span className={cn(iconBox, 'h-9 w-9', ICON[meta.tone])}>
                            <Icon aria-hidden="true" size={15} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold leading-5 text-zinc-800 dark:text-zinc-200">{link.label || meta.label}</p>
                            <p className={cn('mt-0.5 text-xs leading-5 [overflow-wrap:anywhere]', muted)}>{link.url.replace(/^https?:\/\//, '')}</p>
                          </div>
                            <a
                              href={link.url.startsWith('http') ? link.url : `https://${link.url}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                              aria-label={`Open ${meta.label}`}
                            >
                              <ExternalLink size={13} />
                            </a>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <EmptyLine>Not defined</EmptyLine>
                )}
              </ReviewSection>

              <ReviewTeam count={isSoloProject ? 1 : reviewTeamCount} solo={isSoloProject} onEdit={()=>setStep(5)} summary={!isSoloProject ? `${acceptedInvites.length} accepted · ${pendingInvites.length} pending` : ''}>
                <ReviewPersonCard key="creator" person={reviewOwner} owner leader={ownerIsLeader} you={ownerIsCurrentUser}/>
                {!isSoloProject && filledMembers.map((member,index)=><ReviewPersonCard key={member.slotId} person={member} index={index} leader={isSelfMember(member,leaderId,null)} you={isSelfMember(member,user?.id,profile)}/>)}
              </ReviewTeam>

              {isFacultyProject && (
                <ReviewSection icon={FacultyIcon} tone="violet" title="Faculty assignment" onEdit={() => setStep(5)} filled={facultyReady}>
                  <p className="text-sm">{alreadySubmitted ? savedFacultyIds.length + ' assigned faculty (unchanged)' : facultyMode === 'auto' ? (defaultFaculty?.full_name || 'No matching faculty') + ' (automatic)' : selectedFaculty.map((p) => p.full_name).join(', ') || 'No faculty selected'}</p>
                </ReviewSection>
              )}
              <InfoNote icon={Eye} tone="emerald" title="Project visibility">
                {editingFinalized && ['rejected', 'changes_requested'].includes(String(savedProject?.status || '').toLowerCase().replace(/[\s-]+/g, '_'))
                  ? 'Save & resubmit updates your project details and sends it back to faculty for review.'
                  : editingFinalized
                    ? 'Saving updates the existing project without changing its visibility, faculty assignment or review status.'
                    : form.visibility === 'faculty'
                      ? 'Submit sends this project only to assigned faculty for review.'
                      : form.visibility === 'private'
                        ? 'Finalize saves this as a Personal project visible only to you.'
                        : 'Finalize saves this as a Team project. Invited teammates get access after accepting.'}
              </InfoNote>
            </div>
          )}

          <div className="wizard-footer sticky bottom-0 z-10 border-t border-zinc-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:border-white/10 dark:bg-zinc-900 sm:p-4">
            {step < 6 ? (
              <div data-three={step > 1} className={cn('pw-step-actions ml-auto grid w-full gap-1.5 sm:max-w-md sm:gap-2', step > 1 ? 'grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1.15fr)]' : 'grid-cols-2')}>
                {step > 1 && (
                  <button type="button" onClick={goBack} disabled={busy} className={cn(secondaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')} aria-label="Back">
                    <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Back</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => saveDraft(true, true)}
                  disabled={busy} aria-busy={savingDraft}
                  className={cn(secondaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')}
                  aria-label="Save draft and exit"
                >
                  {savingDraft ? <WizardRabbit size={25}/> : <Save className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  <span>{savingDraft ? 'Saving…' : editingFinalized ? 'Save changes' : 'Save draft'}</span>
                </button>
                <button type="button" onClick={goNext} disabled={busy} aria-busy={saving} className={cn(primaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')}>
                  {saving && <WizardRabbit size={25}/>}
                  <span>{saving ? 'Saving…' : 'Continue'}</span>
                  {!saving && <ChevronRight className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />}
                </button>
              </div>
            ) : (
              <div className="ml-auto grid w-full grid-cols-2 gap-1.5 sm:max-w-lg sm:gap-2">
                <button
                  type="button"
                  onClick={() => saveDraft(true, true)}
                  disabled={busy} aria-busy={savingDraft}
                  className={cn(secondaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')}
                  aria-label="Save draft and exit"
                >
                  {savingDraft ? <WizardRabbit size={25}/> : <Save className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  <span>{savingDraft ? 'Saving…' : editingFinalized ? 'Save changes' : 'Save draft'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleComplete}
                  disabled={busy} aria-busy={saving}
                  className={cn(primaryButton, 'min-w-0 px-1.5 text-xs sm:text-sm')}
                >
                  {saving ? (
                    <WizardRabbit size={25}/>
                  ) : form.visibility === 'faculty' ? (
                    <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{
                    saving ? (editingFinalized ? 'Saving…' : form.visibility === 'faculty' ? 'Submitting…' : 'Finalizing…') : editingFinalized && ['rejected', 'changes_requested'].includes(String(savedProject?.status || '').toLowerCase().replace(/[\s-]+/g, '_'))
                      ? 'Save & resubmit'
                      : editingFinalized
                        ? 'Save changes'
                        : form.visibility === 'faculty'
                          ? 'Submit project'
                          : 'Finalize'
                  }</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <aside className={cn(card, 'project-wizard-summary pw-summary-desktop p-4 sm:p-5')} aria-label="Project summary">
          <div className="mb-4 flex items-center gap-3">
            <ProgressRing percent={completionPercent} />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Project summary</h2>
              <p className={cn('mt-0.5 text-xs leading-5', muted)}>
                {readyCount} of {checklist.length} sections ready
              </p>
            </div>
          </div>
          <SummaryContent {...summaryProps} />
        </aside>
      </div>
    </div>
  );
}