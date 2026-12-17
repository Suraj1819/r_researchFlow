import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Maximize2,
  Mic,
  Minimize2,
  RefreshCw,
  Smile,
  Sparkles,
  Square,
  SquarePen,
  Volume2,
  X,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';
import { publishPrefill } from '../../lib/assistantPrefill';

const workspaceRoutes = {
  student: {
    dashboard: '/app/dashboard',
    groups: '/app/groups',
    projects: '/app/projects',
    meetings: '/app/meetings',
    tasks: '/app/tasks',
  },
  faculty: {
    dashboard: '/faculty/dashboard',
    groups: '/faculty/groups',
    meetings: '/faculty/meetings',
    'student-lookup': '/faculty/student-lookup',
  },
};

const formRoutes = {
  student: { profile: '/app/profile', project: '/app/projects/new' },
  faculty: { profile: '/faculty/profile' },
};

const requiredGroupFields = {
  title: 'Group title',
  academic_year: 'Academic year',
  session_year: 'Session',
  semester: 'Semester',
  branch: 'Branch',
};

/* ── Expanded suggestion pools ─────────────────────────────────────────── */
const suggestions = {
  student: {
    dashboard: [
      { title: 'My Projects', detail: 'Open and manage active workspaces', prompt: 'Open my projects' },
      { title: 'Pending Tasks', detail: 'Check due items across projects', prompt: 'Do I have any pending tasks?' },
      { title: 'Meeting Room', detail: 'View upcoming reviews & invites', prompt: 'Open Meeting Room' },
      { title: 'Project Ideas', detail: 'Browse curated research topics', prompt: 'Where can I find project ideas?' },
      { title: 'My Groups', detail: 'Check group deadlines and forms', prompt: 'Open My Groups' },
      { title: 'Join a Project', detail: 'Accept invites or join a team', prompt: 'How do I join a project?' },
    ],
    groups: [
      { title: 'Project Submission', detail: 'Step-by-step faculty submission guide', prompt: 'How do I submit my project?' },
      { title: 'My Groups', detail: 'Open assigned academic groups', prompt: 'Open My Groups' },
      { title: 'Pending Tasks', detail: 'Review remaining deliverables', prompt: 'Show my pending tasks' },
      { title: 'Submission Status', detail: 'Track approval and faculty feedback', prompt: 'Where can I see my submission status?' },
      { title: 'Edit Permission', detail: 'Request re-approval to update details', prompt: 'How do I request permission to edit a submission?' },
      { title: 'Save Draft', detail: 'Save current group form progress', prompt: 'Save my group submission draft' },
    ],
    projects: [
      { title: 'Create Project', detail: 'Start and configure a new workspace', prompt: 'How do I start a project?' },
      { title: 'Project Directory', detail: 'Jump directly to your projects', prompt: 'Open my projects' },
      { title: 'Pending Tasks', detail: 'Check assigned tasks & deadlines', prompt: 'Show my pending tasks' },
      { title: 'Project Ideas', detail: 'Browse research problem statements', prompt: 'Where can I find project ideas?' },
      { title: 'Join a Project', detail: 'Accept invites or join a team', prompt: 'How do I join a project?' },
      { title: 'Import from Group', detail: 'Link a submission group to a project', prompt: 'How do I import a group into a project?' },
      { title: 'Team Roster', detail: 'See members across my projects', prompt: 'Show team members of my projects' },
      { title: 'Delete Project', detail: 'Remove an unused workspace safely', prompt: 'How do I delete a project?' },
    ],
    meetings: [
      { title: 'Meeting Invites', detail: 'Accept or review scheduled sessions', prompt: 'How do I accept an invitation?' },
      { title: 'Meeting Room', detail: 'Open your workspace calendar', prompt: 'Open Meeting Room' },
      { title: 'Pending Tasks', detail: 'Check action items before reviews', prompt: 'Show my pending tasks' },
      { title: 'Check Invitations', detail: 'See pending meeting requests', prompt: 'How do I check my meeting invitations?' },
      { title: 'Schedule Help', detail: 'Understand review meeting flow', prompt: 'How do faculty schedule review meetings?' },
    ],
    tasks: [
      { title: 'Pending Tasks', detail: 'Filter incomplete workspace tasks', prompt: 'Show my pending tasks' },
      { title: 'My Projects', detail: 'Switch to project boards', prompt: 'Open my projects' },
      { title: 'Meeting Room', detail: 'Check upcoming review sessions', prompt: 'Open Meeting Room' },
      { title: 'Project Breakdown', detail: 'Inspect tasks inside a specific project', prompt: 'How can I check tasks in a project?' },
      { title: 'Mark Complete', detail: 'Update task status after finishing work', prompt: 'How do I mark a task as complete?' },
    ],
    project: [
      { title: 'Team Roster', detail: 'View members and assigned roles', prompt: 'Show this project’s team members' },
      { title: 'Project Tasks', detail: 'Open the active task board', prompt: 'Open the Tasks tab' },
      { title: 'Resource Links', detail: 'Inspect repositories and references', prompt: 'Show this project’s links' },
      { title: 'Project Overview', detail: 'View summary, abstract & metadata', prompt: 'Open the Overview tab' },
      { title: 'Project Files', detail: 'Browse uploaded reports & documents', prompt: 'Show files for this project' },
      { title: 'Team Management', detail: 'Open the team collaboration tab', prompt: 'Open the Team tab' },
      { title: 'Tech Stack', detail: 'See technologies used in this project', prompt: 'Open the Tech tab' },
      { title: 'Activity Log', detail: 'Review recent project activity', prompt: 'Show project activity' },
      { title: 'Add Task', detail: 'Create a new task in this project', prompt: 'How do I add a task to this project?' },
      { title: 'Invite Member', detail: 'Add a teammate to this project', prompt: 'How do I invite someone to this project?' },
    ],
  },
  faculty: {
    dashboard: [
      { title: 'Faculty Groups', detail: 'Manage student submission cohorts', prompt: 'Open Faculty Groups' },
      { title: 'New Submission Group', detail: 'Create and configure a cohort', prompt: 'How do I create a submission group?' },
      { title: 'Student Lookup', detail: 'Search student records & status', prompt: 'Open student lookup' },
      { title: 'Faculty Meetings', detail: 'Manage upcoming evaluation slots', prompt: 'Open Faculty Meetings' },
      { title: 'Review Submissions', detail: 'Evaluate and approve group work', prompt: 'How do I review a group submission?' },
    ],
    groups: [
      { title: 'Create Group', detail: 'Set up academic year & branch rules', prompt: 'How do I create a submission group?' },
      { title: 'All Groups', detail: 'Review active submission cohorts', prompt: 'Open Faculty Groups' },
      { title: 'Faculty Meetings', detail: 'Coordinate project evaluations', prompt: 'Open Faculty Meetings' },
      { title: 'Submission Review', detail: 'Approve or request revisions', prompt: 'How do I review a submission?' },
      { title: 'Student Lookup', detail: 'Verify student enrollment & groups', prompt: 'Open student lookup' },
    ],
    meetings: [
      { title: 'Faculty Meetings', detail: 'View scheduled review sessions', prompt: 'Open Faculty Meetings' },
      { title: 'Schedule Review', detail: 'Set up a group evaluation slot', prompt: 'How do I schedule a meeting?' },
      { title: 'Faculty Groups', detail: 'Inspect group submission progress', prompt: 'Open Faculty Groups' },
      { title: 'Meeting Invites', detail: 'Check responses and pending slots', prompt: 'How do I check meeting invitations?' },
      { title: 'Student Lookup', detail: 'Look up student contact & team info', prompt: 'Open student lookup' },
    ],
  },
};

const alternateSuggestions = {
  student: {
    dashboard: [
      { title: 'My Groups', detail: 'Check group deadlines and forms', prompt: 'Open My Groups' },
      { title: 'Project Ideas', detail: 'Explore curated research topics', prompt: 'Where can I find project ideas?' },
      { title: 'Project Tasks', detail: 'Review deliverables by project', prompt: 'Show my project tasks' },
      { title: 'Create Project', detail: 'Start a new research workspace', prompt: 'How do I create a new project?' },
      { title: 'Join Project', detail: 'Accept team invitations', prompt: 'How do I join a project?' },
      { title: 'Submission Help', detail: 'Understand faculty submission flow', prompt: 'How do I submit my project to faculty?' },
    ],
    groups: [
      { title: 'Submission Status', detail: 'Track approval and faculty feedback', prompt: 'Where can I see my submission status?' },
      { title: 'Edit Permission', detail: 'Request re-approval to update details', prompt: 'How do I request permission to edit a submission?' },
      { title: 'My Projects', detail: 'Return to project workspaces', prompt: 'Open my projects' },
      { title: 'Prepare Submission', detail: 'Fill and review group form', prompt: 'Prepare my group submission' },
      { title: 'Group Deadlines', detail: 'See important submission dates', prompt: 'What are the deadlines for my groups?' },
    ],
    projects: [
      { title: 'Project Ideas', detail: 'Browse research problem statements', prompt: 'Where can I find project ideas?' },
      { title: 'Join a Project', detail: 'Accept invites or join a team', prompt: 'How do I join a project?' },
      { title: 'My Groups', detail: 'Check submission group requirements', prompt: 'Open My Groups' },
      { title: 'Create Project', detail: 'Configure title, abstract & team', prompt: 'How do I start a project?' },
      { title: 'Pending Deliverables', detail: 'List incomplete tasks across projects', prompt: 'Show my pending tasks' },
      { title: 'Link Repository', detail: 'Add GitHub or external links', prompt: 'How do I add links to a project?' },
      { title: 'Upload Files', detail: 'Attach reports and documents', prompt: 'How do I upload project files?' },
      { title: 'Switch Project', detail: 'Open a different workspace', prompt: 'Open my projects' },
    ],
    meetings: [
      { title: 'Check Invitations', detail: 'See pending meeting requests', prompt: 'How do I check my meeting invitations?' },
      { title: 'My Projects', detail: 'Open project overview & files', prompt: 'Open my projects' },
      { title: 'My Groups', detail: 'Review submission timelines', prompt: 'Open My Groups' },
      { title: 'Accept Invite', detail: 'Confirm attendance for a review', prompt: 'How do I accept a meeting invitation?' },
      { title: 'Upcoming Reviews', detail: 'List next evaluation sessions', prompt: 'Show my upcoming meetings' },
    ],
    tasks: [
      { title: 'Project Breakdown', detail: 'Inspect tasks inside a specific project', prompt: 'How can I check tasks in a project?' },
      { title: 'My Groups', detail: 'Check group submission deadlines', prompt: 'Open My Groups' },
      { title: 'Project Ideas', detail: 'Discover new research topics', prompt: 'Where can I find project ideas?' },
      { title: 'Filter Incomplete', detail: 'Show only unfinished tasks', prompt: 'Show my pending tasks' },
      { title: 'Task Deadlines', detail: 'See what is due soon', prompt: 'Which tasks are due this week?' },
    ],
    project: [
      { title: 'Project Overview', detail: 'View summary, abstract & metadata', prompt: 'Open the Overview tab' },
      { title: 'Project Files', detail: 'Browse uploaded reports & documents', prompt: 'Show files for this project' },
      { title: 'Team Management', detail: 'Open the team collaboration tab', prompt: 'Open the Team tab' },
      { title: 'Add Link', detail: 'Attach repo or reference URL', prompt: 'How do I add a link to this project?' },
      { title: 'Upload Document', detail: 'Attach a report or presentation', prompt: 'How do I upload files to this project?' },
      { title: 'Change Status', detail: 'Update project progress status', prompt: 'How do I update project status?' },
      { title: 'Leave Project', detail: 'Remove yourself from this team', prompt: 'How do I leave this project?' },
      { title: 'Export Summary', detail: 'Get a quick project summary', prompt: 'Summarize this project for me' },
    ],
  },
  faculty: {
    dashboard: [
      { title: 'Faculty Meetings', detail: 'Manage upcoming evaluation slots', prompt: 'Open Faculty Meetings' },
      { title: 'Review Submissions', detail: 'Evaluate and approve group work', prompt: 'How do I review a group submission?' },
      { title: 'Student Directory', detail: 'Locate student profiles & teams', prompt: 'Where can I find student details?' },
      { title: 'Create Group', detail: 'Start a new submission cohort', prompt: 'How do I create a submission group?' },
      { title: 'Schedule Review', detail: 'Book a viva or demo slot', prompt: 'How do I schedule a review meeting?' },
    ],
    groups: [
      { title: 'Submission Review', detail: 'Approve or request revisions', prompt: 'How do I review a submission?' },
      { title: 'Student Lookup', detail: 'Verify student enrollment & groups', prompt: 'Open student lookup' },
      { title: 'Review Meeting', detail: 'Schedule a viva or demo session', prompt: 'How do I schedule a review meeting?' },
      { title: 'Group Progress', detail: 'See which groups have submitted', prompt: 'Show groups that still need review' },
      { title: 'Edit Group Rules', detail: 'Update year, branch or semester', prompt: 'How do I edit a submission group?' },
    ],
    meetings: [
      { title: 'Meeting Invites', detail: 'Check responses and pending slots', prompt: 'How do I check meeting invitations?' },
      { title: 'Student Lookup', detail: 'Look up student contact & team info', prompt: 'Open student lookup' },
      { title: 'Group Submissions', detail: 'Jump to submission review queue', prompt: 'Where do I review group submissions?' },
      { title: 'Reschedule', detail: 'Change an existing review slot', prompt: 'How do I reschedule a meeting?' },
      { title: 'Cancel Meeting', detail: 'Remove a scheduled evaluation', prompt: 'How do I cancel a faculty meeting?' },
    ],
  },
};

/* Keyword → related prompt pools (context-aware follow-ups) */
const relatedByKeyword = [
  {
    keys: ['idea', 'ideas', 'topic', 'topics', 'research topic', 'problem statement', 'project idea', 'आइडिया', 'टॉपिक', 'प्रोजेक्ट आइडिया'],
    items: [
      { title: 'Project Ideas', detail: 'Browse curated research topics', prompt: 'Where can I find project ideas?' },
      { title: 'Create from Idea', detail: 'Turn an idea into a workspace', prompt: 'How do I start a project from an idea?' },
      { title: 'Popular Domains', detail: 'See common research areas', prompt: 'What are popular project domains?' },
      { title: 'My Projects', detail: 'Open existing workspaces', prompt: 'Open my projects' },
    ],
  },
  {
    keys: ['join', 'invite', 'invitation', 'team', 'member', 'जॉइन', 'इनवाइट', 'टीम', 'मेंबर'],
    items: [
      { title: 'Join a Project', detail: 'Accept invites or join a team', prompt: 'How do I join a project?' },
      { title: 'Pending Invites', detail: 'See open team invitations', prompt: 'Do I have any project invites?' },
      { title: 'Invite Teammate', detail: 'Add someone to a project', prompt: 'How do I invite someone to a project?' },
      { title: 'Team Roster', detail: 'View members and roles', prompt: 'Show this project’s team members' },
    ],
  },
  {
    keys: ['task', 'tasks', 'pending', 'deadline', 'due', 'deliverable', 'टास्क', 'पेन्डिंग', 'डेडलाइन'],
    items: [
      { title: 'Pending Tasks', detail: 'Filter incomplete workspace tasks', prompt: 'Show my pending tasks' },
      { title: 'Project Tasks', detail: 'Open the active task board', prompt: 'Open the Tasks tab' },
      { title: 'Add Task', detail: 'Create a new task', prompt: 'How do I add a task to this project?' },
      { title: 'Mark Complete', detail: 'Update task status', prompt: 'How do I mark a task as complete?' },
      { title: 'Due This Week', detail: 'See near-term deadlines', prompt: 'Which tasks are due this week?' },
    ],
  },
  {
    keys: ['submit', 'submission', 'faculty', 'group form', 'draft', 'सबमिट', 'सबमिशन', 'ड्राफ्ट', 'फैकल्टी'],
    items: [
      { title: 'Project Submission', detail: 'Step-by-step submission guide', prompt: 'How do I submit my project?' },
      { title: 'Submission Status', detail: 'Track approval and feedback', prompt: 'Where can I see my submission status?' },
      { title: 'Save Draft', detail: 'Save current form progress', prompt: 'Save my group submission draft' },
      { title: 'Prepare Form', detail: 'Fill and review before send', prompt: 'Prepare my group submission' },
      { title: 'Edit Permission', detail: 'Request re-approval to edit', prompt: 'How do I request permission to edit a submission?' },
    ],
  },
  {
    keys: ['meeting', 'review', 'viva', 'demo', 'invite', 'calendar', 'मीटिंग', 'रिव्यू', 'वाइवा'],
    items: [
      { title: 'Meeting Room', detail: 'Open workspace calendar', prompt: 'Open Meeting Room' },
      { title: 'Meeting Invites', detail: 'Accept or review sessions', prompt: 'How do I accept an invitation?' },
      { title: 'Check Invitations', detail: 'See pending requests', prompt: 'How do I check my meeting invitations?' },
      { title: 'Upcoming Reviews', detail: 'List next evaluation sessions', prompt: 'Show my upcoming meetings' },
    ],
  },
  {
    keys: ['file', 'files', 'upload', 'document', 'report', 'pdf', 'फाइल', 'अपलोड', 'डॉक्यूमेंट'],
    items: [
      { title: 'Project Files', detail: 'Browse uploaded documents', prompt: 'Show files for this project' },
      { title: 'Upload Document', detail: 'Attach reports or presentations', prompt: 'How do I upload files to this project?' },
      { title: 'Resource Links', detail: 'Inspect repositories and refs', prompt: 'Show this project’s links' },
    ],
  },
  {
    keys: ['link', 'links', 'github', 'repo', 'repository', 'url', 'लिंक', 'गिटहब', 'रिपो'],
    items: [
      { title: 'Resource Links', detail: 'Inspect repositories and refs', prompt: 'Show this project’s links' },
      { title: 'Add Link', detail: 'Attach repo or reference URL', prompt: 'How do I add a link to this project?' },
      { title: 'Project Files', detail: 'Browse uploaded documents', prompt: 'Show files for this project' },
    ],
  },
  {
    keys: ['delete', 'remove', 'डिलीट', 'हटाओ', 'रिमूव'],
    items: [
      { title: 'Delete Project', detail: 'Remove an unused workspace', prompt: 'How do I delete a project?' },
      { title: 'Leave Project', detail: 'Remove yourself from a team', prompt: 'How do I leave this project?' },
      { title: 'My Projects', detail: 'Open project directory', prompt: 'Open my projects' },
    ],
  },
  {
    keys: ['create', 'new project', 'start project', 'बनाओ', 'नया प्रोजेक्ट', 'स्टार्ट'],
    items: [
      { title: 'Create Project', detail: 'Start and configure a workspace', prompt: 'How do I start a project?' },
      { title: 'Project Ideas', detail: 'Browse research topics first', prompt: 'Where can I find project ideas?' },
      { title: 'Import from Group', detail: 'Link a submission group', prompt: 'How do I import a group into a project?' },
      { title: 'My Projects', detail: 'See existing workspaces', prompt: 'Open my projects' },
    ],
  },
  {
    keys: ['group', 'cohort', 'academic year', 'branch', 'semester', 'ग्रुप', 'सेमेस्टर', 'ब्रांच'],
    items: [
      { title: 'My Groups', detail: 'Open assigned academic groups', prompt: 'Open My Groups' },
      { title: 'Submission Status', detail: 'Track approval status', prompt: 'Where can I see my submission status?' },
      { title: 'Project Submission', detail: 'Submit work to faculty', prompt: 'How do I submit my project?' },
      { title: 'Group Deadlines', detail: 'See important dates', prompt: 'What are the deadlines for my groups?' },
    ],
  },
  {
    keys: ['overview', 'summary', 'abstract', 'status', 'ओवरव्यू', 'सारांश'],
    items: [
      { title: 'Project Overview', detail: 'View summary & metadata', prompt: 'Open the Overview tab' },
      { title: 'Summarize', detail: 'Get a quick project summary', prompt: 'Summarize this project for me' },
      { title: 'Activity Log', detail: 'Review recent activity', prompt: 'Show project activity' },
      { title: 'Change Status', detail: 'Update project progress', prompt: 'How do I update project status?' },
    ],
  },
];

function chooseStarters(workspace, page, cycle) {
  const sets = cycle % 2 === 0 ? suggestions : alternateSuggestions;
  const workspaceSet = sets[workspace] || sets.student;
  return workspaceSet[page] || workspaceSet.dashboard;
}

/** Pick follow-ups that match the last user question; fall back to page starters. */
function chooseRelatedStarters(workspace, page, cycle, lastUserText) {
  const base = chooseStarters(workspace, page, cycle);
  if (!lastUserText || !lastUserText.trim()) return base;

  const text = lastUserText.toLowerCase();
  const matched = [];
  const seen = new Set();

  for (const group of relatedByKeyword) {
    if (group.keys.some((k) => text.includes(k.toLowerCase()))) {
      for (const item of group.items) {
        if (!seen.has(item.prompt)) {
          seen.add(item.prompt);
          matched.push(item);
        }
      }
    }
  }

  if (matched.length === 0) return base;

  // Prefer related items, then fill with page starters that are not duplicates
  const combined = [...matched];
  for (const item of base) {
    if (!seen.has(item.prompt) && combined.length < 8) {
      seen.add(item.prompt);
      combined.push(item);
    }
  }
  return combined.slice(0, 8);
}

const DEVANAGARI = /[\u0900-\u097f]/u;

function Mark({ size = 40, className = '' }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`grid shrink-0 place-items-center rounded-full bg-neutral-900 text-white shadow-xs dark:bg-neutral-100 dark:text-neutral-900 ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        width={size * 0.56}
        height={size * 0.56}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="5.5" cy="17.5" r="1.9" fill="currentColor" stroke="none" />
        <path d="M7.4 17.5h3.6a3 3 0 0 0 3-3v-1.8a3 3 0 0 1 3-3h1.2" />
        <path d="M19 4.6v3.8M17.1 6.5h3.8" className="text-neutral-400 dark:text-neutral-500" />
      </svg>
    </span>
  );
}

function IconButton({ className = '', ...props }) {
  return (
    <button
      type="button"
      className={`grid h-8 w-8 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:h-9 sm:w-9 dark:text-neutral-400 dark:hover:bg-[#2a2a2e] dark:hover:text-neutral-100 dark:focus-visible:outline-neutral-200 ${className}`}
      {...props}
    />
  );
}

const composerReset = `
  .rf-ai-composer textarea,
  .rf-ai-composer textarea:focus,
  .rf-ai-composer textarea:focus-visible {
    appearance: none !important;
    border: 0 !important;
    border-radius: 0 !important;
    outline: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
  }
`;

function WorkingRing({ active }) {
  if (!active) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -inset-0.5 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-900 motion-reduce:animate-none dark:border-neutral-700 dark:border-t-neutral-100"
    />
  );
}

const launcherHints = {
  student: ['Open meetings', 'Show my tasks', 'Project ideas', 'Join a project'],
  faculty: ['Open faculty groups', 'Open meetings', 'Find a student', 'Review submissions'],
};

function isMobileViewport() {
  return typeof window !== 'undefined' && !window.matchMedia('(min-width: 1024px)').matches;
}

function LauncherHint({ text }) {
  if (!text) return null;

  return (
    <span
      aria-hidden="true"
      className="absolute right-full top-1/2 z-10 mr-2.5 flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-medium leading-none text-neutral-700 shadow-md sm:mr-3 sm:px-3.5 sm:py-2 sm:text-[12px] dark:border-[#323236] dark:bg-[#222225] dark:text-neutral-200"
    >
      <Smile size={13} strokeWidth={1.8} />
      <span>{text}</span>
      <span className="h-2 w-px animate-pulse bg-neutral-400 motion-reduce:animate-none" />
    </span>
  );
}

function CompletionBubble({ title }) {
  if (!title) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute right-full top-1/2 z-10 mr-2.5 flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-medium leading-none text-neutral-800 shadow-md sm:mr-3 sm:px-3.5 sm:py-2 sm:text-[12px] dark:border-[#323236] dark:bg-[#222225] dark:text-neutral-100"
    >
      <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
      {title}
    </span>
  );
}

function groupChoiceNumber(message) {
  const text = message.toLowerCase().trim().replace(/[०-९]/g,
    (digit) => String(digit.charCodeAt(0) - 0x0966));
  const number = text.match(/^(?:(?:please|open|join|import|option|number|group|kro|karo|kholo|select|ओपन|जॉइन|करो|खोलो|नंबर|ऑप्शन|ग्रुप)\s+)*([0-9]+)(?:\s+(?:open|kro|karo|kholo|करो|खोलो|ओपन|वाला))*[.!?।]?$/u);
  if (number) return Number(number[1]);
  const word = text.match(/^(?:(?:open|option|number|ओपन|नंबर|ऑप्शन)\s+)?(one|two|three|four|five|six|seven|eight|एक|दो|तीन|चार|पाँच|छह|सात|आठ)(?:\s+(?:खोलो|करो))?[.!?।]?$/u);
  const labels = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ'];
  return word ? labels.indexOf(word[1]) % 8 + 1 : null;
}

function requestGroupForm(groupId, operation, snapshot) {
  let response;
  window.dispatchEvent(new CustomEvent('researchflow:group-submit', {
    detail: { groupId, operation, snapshot, respond: (value) => { response = value; } },
  }));
  return response || { error: 'Open the editable Group Submit page and try again.' };
}

export default function ResearchFlowChat({ workspace, mobileNav = false, dockOnDesktop = false }) {
  const { pathname, search, key: locationKey } = useLocation();
  const latestLocation = useRef({ key: locationKey, pathname, search });
  const assistantDestination = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const lastProjectId = useRef(null);
  const [deletingProject, setDeletingProject] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const deleteInFlight = useRef(false);
  const routeProjectId = pathname.match(/^\/app\/projects\/([a-f\d-]{36})(?:\/|$)/i)?.[1];
  const currentGroupId = pathname.match(/^\/app\/groups\/([a-f\d-]{36})\/?$/i)?.[1];
  const section = pathname.split('/')[2] || 'dashboard';
  const page = ['dashboard', 'groups', 'projects', 'meetings', 'tasks'].includes(section) ? section : 'workspace';

  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [suggestionCycle, setSuggestionCycle] = useState(-1);
  const openRef = useRef(false);
  const [completion, setCompletion] = useState('');
  const [hintIndex, setHintIndex] = useState(0);
  const [keyboardInset, setKeyboardInset] = useState(0);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [mode, setMode] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [submitReview, setSubmitReview] = useState(null);
  const [groupChoices, setGroupChoices] = useState([]);
  const [choiceAllowsJoin, setChoiceAllowsJoin] = useState(false);
  const [projectChoiceGroup, setProjectChoiceGroup] = useState(null);
  const [submittingGroup, setSubmittingGroup] = useState(false);
  const groupSubmitInFlight = useRef(false);
  const [readyAction, setReadyAction] = useState(null);
  const [voiceLanguage, setVoiceLanguage] = useState('hi-IN');
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [serverVoice, setServerVoice] = useState(false);

  const recorder = useRef(null);
  const voiceSession = useRef(null);
  const speechReply = useRef(null);
  const SpeechRecognition = typeof window === 'undefined' ? undefined
    : window.SpeechRecognition || window.webkitSpeechRecognition;
  const canRecord = typeof window !== 'undefined'
    && Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder)
    && (typeof api.transcribeAudio === 'function' || typeof api.transcribeWorkspaceAudio === 'function');
  const voiceSupported = Boolean(SpeechRecognition) || canRecord;
  const launcher = useRef(null);
  const mobileLauncher = useRef(null);
  const composer = useRef(null);
  const transcript = useRef(null);
  const pending = useRef(null);
  const groupDraft = useRef(null);

  const suggestionPage = routeProjectId ? 'project' : page;

  const lastUserMessage = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'user') return messages[i].content;
    }
    return '';
  }, [messages]);

  const starters = useMemo(
    () => (messages.length === 0
      ? chooseStarters(workspace, suggestionPage, Math.max(0, suggestionCycle))
      : chooseRelatedStarters(workspace, suggestionPage, Math.max(0, suggestionCycle), lastUserMessage)),
    [workspace, suggestionPage, suggestionCycle, messages.length, lastUserMessage],
  );

  useEffect(() => {
    if (!completion) return undefined;
    const timeout = window.setTimeout(() => setCompletion(''), 4200);
    return () => window.clearTimeout(timeout);
  }, [completion]);

  useEffect(() => () => {
    pending.current?.abort();
    const recognition = voiceSession.current;
    voiceSession.current = null;
    recognition?.abort();

    const rec = recorder.current;
    recorder.current = null;
    if (rec && rec.state !== 'inactive') rec.stop();

    if (speechReply.current) {
      speechReply.current = null;
      window.speechSynthesis?.cancel();
    }
  }, []);

  useEffect(() => {
    if (!open || !window.matchMedia('(min-width: 1024px)').matches) return undefined;
    const frame = requestAnimationFrame(() => composer.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open, expanded]);

  useEffect(() => {
    if (!open || !mobileNav || !window.visualViewport) return undefined;

    const viewport = window.visualViewport;
    const update = () => {
      if (window.matchMedia('(min-width: 1024px)').matches) {
        setKeyboardInset(0);
        return;
      }
      const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      setKeyboardInset(inset > 100 ? Math.round(inset) : 0);
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [mobileNav, open]);

  useEffect(() => {
    const node = transcript.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, busy, open]);

  useEffect(() => {
    const node = composer.current;
    if (!node) return;
    node.style.height = 'auto';
    node.style.height = `${Math.min(node.scrollHeight, 148)}px`;
  }, [input, open, expanded]);

  const cancelDictation = useCallback(() => {
    const recognition = voiceSession.current;
    voiceSession.current = null;
    recognition?.abort();

    const rec = recorder.current;
    recorder.current = null;
    if (rec && rec.state !== 'inactive') rec.stop();

    setListening(false);
  }, []);

  const stopReply = useCallback(() => {
    if (!speechReply.current) return;
    speechReply.current = null;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const close = useCallback(({ restoreFocus = true } = {}) => {
    cancelDictation();
    stopReply();
    openRef.current = false;
    setOpen(false);
    setKeyboardInset(0);
    if (!restoreFocus) return;
    const button = mobileNav && (dockOnDesktop || isMobileViewport())
      ? mobileLauncher.current
      : launcher.current;
    button?.focus({ preventScroll: true });
  }, [cancelDictation, dockOnDesktop, mobileNav, stopReply]);

  useLayoutEffect(() => {
    const previous = latestLocation.current;
    latestLocation.current = { key: locationKey, pathname, search };
    if (previous.key === locationKey && previous.pathname === pathname && previous.search === search) return;

    const destination = assistantDestination.current;
    assistantDestination.current = null;
    if (previous.pathname === pathname && previous.search === search) return;

    setSubmitReview(null);
    if (destination?.pathname === pathname && destination.search === search
      && openRef.current && isMobileViewport()) {
      close({ restoreFocus: false });
    }
  }, [close, locationKey, pathname, search]);

  useEffect(() => {
    if (!open || !mobileNav) return undefined;

    function handleDockClick(event) {
      if (!(event.target instanceof Element) || event.button !== 0
        || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      const control = event.target.closest('a[href], button, [role="button"], [data-rf-chat-dismiss]');
      if (!control || control === mobileLauncher.current || control.matches(':disabled, [aria-disabled="true"]')) return;

      const dock = mobileLauncher.current?.closest('nav, [role="navigation"], [data-rf-chat-dock]');
      const isDockControl = dock?.contains(control);
      const link = control instanceof HTMLAnchorElement && control.origin === window.location.origin
        ? control.pathname
        : '';
      const isDockPage = /^\/(?:app|faculty)\/(?:dashboard|overview|projects|tasks|profile)\/?$/.test(link);
      const isProfileButton = /^(?:(?:open|view) )?(?:(?:my|your) )?profile(?: menu)?$/i.test(
        (control.getAttribute('aria-label') || control.getAttribute('title') || control.textContent).trim(),
      );

      if (control.hasAttribute('data-rf-chat-dismiss') || (isDockControl && (isDockPage || isProfileButton))) {
        close({ restoreFocus: false });
      }
    }

    document.addEventListener('click', handleDockClick, true);
    return () => document.removeEventListener('click', handleDockClick, true);
  }, [close, mobileNav, open]);

  function navigateFromChat(to, options) {
    const target = new URL(to, window.location.origin);
    const current = latestLocation.current;
    assistantDestination.current = target.pathname !== current.pathname || target.search !== current.search
      ? target
      : null;
    navigate(to, options);
  }

  function announceCompletion(title) {
    if (!openRef.current) setCompletion(title);
  }

  function copyMessage(text, index) {
    if (!navigator.clipboard) return;
    void navigator.clipboard.writeText(text).then(() => {
      setCopiedIndex(index);
      window.setTimeout(() => {
        setCopiedIndex((current) => (current === index ? null : current));
      }, 1800);
    });
  }

  function openReadyAction() {
    if (!readyAction) return;

    if (readyAction.prefill) {
      const { form, draft } = readyAction.prefill;
      const prefill = publishPrefill(form, draft, user?.id);
      void prefill.result.then((outcome) => {
        setMessages((previous) => [...previous, {
          role: 'assistant',
          content: outcome.status === 'applied' && outcome.count > 0
            ? `Filled ${outcome.count} field(s). Review the form and select Save.`
            : outcome.status === 'applied'
              ? 'The form is open. No fields needed updating.'
              : 'The form did not accept the draft.',
        }]);
      });
    }

    setReadyAction(null);
    navigateFromChat(readyAction.to, readyAction.options);
  }

  function resetChat() {
    setSuggestionCycle((cycle) => cycle + 1);
    pending.current?.abort();
    pending.current = null;
    cancelDictation();
    stopReply();
    groupDraft.current = null;
    setMessages([]);
    setGroupChoices([]);
    setProjectChoiceGroup(null);
    setCompletion('');
    setReadyAction(null);
    setSubmitReview(null);
    lastProjectId.current = null;
    setDeleteTarget(null);
    setMode(null);
    setInput('');
    setError('');
    setVoiceError('');
    setBusy(false);
    composer.current?.focus();
  }

  async function startRecording() {
    if (!canRecord) return;
    stopReply();
    setVoiceError('');

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setVoiceError('Allow microphone access in your browser to use voice input.');
      return;
    }

    const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
      .find((type) => window.MediaRecorder.isTypeSupported?.(type));
    const rec = new window.MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks = [];
    const limit = setTimeout(() => { if (rec.state === 'recording') rec.stop(); }, 60000);
    recorder.current = rec;

    rec.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
    rec.onstop = async () => {
      clearTimeout(limit);
      stream.getTracks().forEach((track) => track.stop());
      if (recorder.current !== rec) return;
      recorder.current = null;
      setListening(false);

      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
      if (!blob.size) return;

      setTranscribing(true);
      try {
        const { text } = typeof api.transcribeAudio === 'function'
          ? await api.transcribeAudio(blob, voiceLanguage)
          : await api.transcribeWorkspaceAudio(blob, voiceLanguage === 'hi-IN' ? 'hi' : 'en');
        if (text?.trim()) {
          setInput((previous) => [previous.trimEnd(), text.trim()].filter(Boolean).join(' ').slice(0, 2000));
        } else {
          setVoiceError('No speech was detected. Tap the microphone and try again.');
        }
      } catch (requestError) {
        setVoiceError(requestError.message || 'Could not convert your voice to text. You can still type your message.');
      } finally {
        setTranscribing(false);
      }
    };

    try {
      rec.start();
      setListening(true);
    } catch {
      recorder.current = null;
      stream.getTracks().forEach((track) => track.stop());
      setVoiceError('The microphone could not start. Try again or type your message.');
    }
  }

  function toggleDictation() {
    if (recorder.current) {
      recorder.current.stop();
      return;
    }

    if (voiceSession.current) {
      voiceSession.current.stop();
      return;
    }

    if (serverVoice || !SpeechRecognition) {
      startRecording();
      return;
    }

    stopReply();
    setVoiceError('');

    const recognition = new SpeechRecognition();
    const existingText = input.trimEnd();
    recognition.lang = voiceLanguage;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    voiceSession.current = recognition;

    recognition.onresult = (event) => {
      if (voiceSession.current !== recognition) return;

      const text = Array.from(event.results, (result) => result[0].transcript)
        .join(' ')
        .trim();

      setInput([existingText, text].filter(Boolean).join(' ').slice(0, 2000));
    };

    recognition.onerror = (event) => {
      if (voiceSession.current !== recognition) return;

      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceError('Allow microphone access in your browser to use voice input.');
      } else if (event.error === 'no-speech') {
        setVoiceError('No speech was detected. Tap the microphone and try again.');
      } else if (event.error === 'network') {
        voiceSession.current = null;
        setListening(false);
        if (canRecord) {
          setServerVoice(true);
          startRecording();
        } else {
          setVoiceError('Your browser cannot reach its speech service. Check your connection or VPN, try Chrome, or type your message.');
        }
      } else if (event.error !== 'aborted') {
        setVoiceError('Voice input is unavailable right now. You can still type your message.');
      }
    };

    recognition.onend = () => {
      if (voiceSession.current !== recognition) return;
      voiceSession.current = null;
      setListening(false);
    };

    try {
      recognition.start();
      setListening(true);
    } catch {
      voiceSession.current = null;
      setVoiceError('The microphone could not start. Try again or type your message.');
    }
  }

  function toggleReply() {
    if (speechReply.current) {
      stopReply();
      return;
    }

    const latestReply = messages.findLast(({ role }) => role === 'assistant');
    if (!latestReply || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;

    cancelDictation();
    setVoiceError('');
    const utterance = new window.SpeechSynthesisUtterance(latestReply.content);
    utterance.lang = DEVANAGARI.test(latestReply.content) ? 'hi-IN' : 'en-IN';
    speechReply.current = utterance;

    const finish = () => {
      if (speechReply.current !== utterance) return;
      speechReply.current = null;
      setSpeaking(false);
    };

    utterance.onend = finish;
    utterance.onerror = () => {
      if (speechReply.current !== utterance) return;
      finish();
      setVoiceError('The browser could not read this reply aloud.');
    };

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  async function confirmProjectDelete() {
    if (!deleteTarget || deleteInFlight.current) return;
    deleteInFlight.current = true;
    setDeletingProject(true);
    setError('');
    try {
      await api.deleteProject(deleteTarget.projectId);
      setMessages((previous) => [...previous, {
        role: 'assistant', content: `Deleted “${deleteTarget.title}”.`,
      }]);
      if (lastProjectId.current === deleteTarget.projectId) lastProjectId.current = null;
      if (latestLocation.current.pathname === `/app/projects/${deleteTarget.projectId}`) {
        navigateFromChat('/app/projects');
      }
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
      announceCompletion('Response generated');
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete the project.');
      announceCompletion('Could not complete');
    } finally {
      deleteInFlight.current = false;
      setDeletingProject(false);
    }
  }

  useEffect(() => {
    function onDraftApplied(event) {
      const detail = event.detail;
      if (!detail?.groupId || latestLocation.current.pathname.replace(/\/$/, '') !== `/app/groups/${detail.groupId}`) return;
      if (detail.review) setSubmitReview({ ...detail.review, groupId: detail.groupId });
      setMessages((previous) => [...previous, {
        role: 'assistant',
        content: detail.error || (detail.review
          ? 'Draft filled. Review the details and confirm before sending to faculty.'
          : detail.count ? `Applied ${detail.count} saved or drafted field(s).` : 'The draft had no new values to apply.'),
      }]);
      if (!openRef.current) setCompletion('Response generated');
    }
    window.addEventListener('researchflow:group-draft-applied', onDraftApplied);
    return () => window.removeEventListener('researchflow:group-draft-applied', onDraftApplied);
  }, []);

  async function confirmGroupSubmission() {
    if (!submitReview || groupSubmitInFlight.current) return;
    groupSubmitInFlight.current = true;
    setSubmittingGroup(true);
    setSubmitReview(null);

    try {
      const result = await requestGroupForm(submitReview.groupId, 'submit', submitReview.snapshot);
      setMessages((previous) => [...previous, {
        role: 'assistant',
        content: result.success ? 'Submitted to faculty.' : result.error || 'The submission could not be confirmed.',
      }]);
      announceCompletion(result.success ? 'Response generated' : 'Could not complete');
    } catch {
      setMessages((previous) => [...previous, {
        role: 'assistant', content: 'The submission could not be confirmed. Check its status before retrying.',
      }]);
    } finally {
      groupSubmitInFlight.current = false;
      setSubmittingGroup(false);
    }
  }

  async function send(question) {
    const content = question.trim();
    if (!content || groupSubmitInFlight.current || deleteInFlight.current || pending.current || voiceSession.current || recorder.current || transcribing) return;
    const option = groupChoices.length ? groupChoiceNumber(content) : null;
    const selected = option === null ? null : groupChoices[option - 1];
    if (option !== null && !selected) {
      setError(`Choose a number from 1 to ${groupChoices.length}.`);
      return;
    }

    stopReply();
    setVoiceError('');

    const requestLocationKey = locationKey;
    setSubmitReview(null);
    setCompletion('');
    setReadyAction(null);

    function navigateFromReply(to, options, label = 'Open result') {
      if (latestLocation.current.key !== requestLocationKey) {
        setReadyAction({ to, options, label });
        return false;
      }

      navigateFromChat(to, options);
      return true;
    }

    const controller = new AbortController();
    pending.current = controller;
    const history = [...messages.slice(-8), { role: 'user', content }];
    setBusy(true);
    setError('');
    setInput('');
    setMessages(history);

    try {
      const result = await api.askWorkspaceAssistant({
        page,
        locale: DEVANAGARI.test(content) ? 'hi' : 'en',
        messages: history,
        currentGroupId: workspace === 'student'
          ? (selected && projectChoiceGroup ? projectChoiceGroup : currentGroupId) : undefined,
        selectedGroupId: projectChoiceGroup ? undefined : selected?.id,
        selectedSubmissionProjectId: projectChoiceGroup ? selected?.id : undefined,
        currentProjectId: workspace === 'student' ? routeProjectId || lastProjectId.current || undefined : undefined,
      }, controller.signal);
      if (controller.signal.aborted) return;
      setMode(result.mode);
      let reply = result.reply;

      const action = result.action;
      if (action?.type === 'student_group_choices' || action?.type === 'student_submission_project_choices') {
        setGroupChoices(Array.isArray(action.options) ? action.options : []);
        setChoiceAllowsJoin(Boolean(action.allowJoin));
        setProjectChoiceGroup(action.type === 'student_submission_project_choices' ? action.groupId : null);
      } else {
        setGroupChoices([]);
        setChoiceAllowsJoin(false);
        setProjectChoiceGroup(null);
      }
      if (action?.type === 'student_group_result' && workspace === 'student' &&
          /^[a-f\d-]{36}$/i.test(action.groupId)) {
        const to = `/app/groups/${encodeURIComponent(action.groupId)}`;
        if (action.refreshGroup) {
          void queryClient.invalidateQueries({ queryKey: ['group', action.groupId] });
          void queryClient.invalidateQueries({ queryKey: ['student-groups'] });
        }

        const sameGroup = currentGroupId === action.groupId &&
          latestLocation.current.key === requestLocationKey;
        if (action.prepare && sameGroup) {
          const review = requestGroupForm(action.groupId, 'prepare');
          if (review.error) reply = review.error;
          else {
            setSubmitReview({ ...review, groupId: action.groupId });
            reply = 'Please review and confirm the submission below.';
          }
        } else if (action.saveDraft && sameGroup) {
          const draftResult = await requestGroupForm(action.groupId, 'save_draft');
          reply = draftResult.success ? 'Draft saved successfully.' : draftResult.error || 'Draft save could not be confirmed.';
        } else if (action.draft || action.anchor || action.groupId !== currentGroupId) {
          const target = action.anchor ? `${to}#${action.anchor}` : to;
          navigateFromReply(target, action.draft
            ? { state: { assistantSubmissionDraft: action.draft, assistantPrepareAfterDraft: action.prepareAfterDraft } } : undefined);
          if (action.prepare) reply = 'Open this group’s form, then ask me to submit it.';
          if (action.saveDraft) reply = 'Open this group’s form, then ask me to save the draft.';
        } else if (action.saveDraft) {
          reply = 'Return to the group form to save its current draft.';
        }
      }
      if (action?.type === 'project_delete_confirmation' && workspace === 'student') {
        if (/^[a-f\d-]{36}$/i.test(action.projectId)) setDeleteTarget(action);
      }
      if (action?.type === 'project_result' && workspace === 'student') {
        const { projectId } = action;
        if (/^[a-f\d-]{36}$/i.test(projectId)) {
          lastProjectId.current = projectId;
          if (action.refreshTasks) {
            void queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
            void queryClient.invalidateQueries({ queryKey: ['progress', projectId] });
            void queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
            void queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
          }
          if (action.refreshLinks) void queryClient.invalidateQueries({ queryKey: ['links', projectId] });
          if (action.refreshProject) {
            void queryClient.invalidateQueries({ queryKey: ['project', projectId] });
            void queryClient.invalidateQueries({ queryKey: ['projects'] });
          }
          if (action.open) {
            const params = new URLSearchParams(routeProjectId === projectId ? search : '');
            if (['overview', 'tasks', 'team', 'tech', 'files', 'links', 'activity'].includes(action.tab)) {
              if (action.tab === 'overview') params.delete('tab');
              else params.set('tab', action.tab);
            }
            const suffix = params.toString();
            const target = `/app/projects/${encodeURIComponent(projectId)}${suffix ? `?${suffix}` : ''}`;
            if (target !== pathname + search) navigateFromReply(target);
          }
        }
      }
      if (action?.type === 'navigate') {
        const routes = workspaceRoutes[workspace];
        if (Object.hasOwn(routes, action.destination)) navigateFromReply(routes[action.destination]);
      }
      if (action?.type === 'fill_form') {
        const route = formRoutes[workspace]?.[action.form];
        if (route && user?.id) {
          const draft = { fields: action.fields || {}, overwrite: Boolean(action.overwrite) };

          if (latestLocation.current.key !== requestLocationKey) {
            setReadyAction({ to: route, label: 'Open and fill form', prefill: { form: action.form, draft } });
            reply = 'Your draft is ready. Open the form from this chat to apply it.';
          } else {
            const prefill = publishPrefill(action.form, draft, user.id);
            if (!prefill.appliesImmediately) navigateFromReply(route);

            const outcome = await prefill.result;
            if (controller.signal.aborted) return;

            if (outcome.status === 'applied' && outcome.count > 0) {
              reply = DEVANAGARI.test(content)
                ? `${outcome.count} field(s) भर गईं। Review करके Save दबाएँ।`
                : `Filled ${outcome.count} field(s). Review the form and select Save.`;
            } else if (outcome.status === 'applied') {
              reply = 'The form is open. No fields needed updating.';
            } else {
              reply = 'The form did not accept the draft. Open the form and try again.';
            }
            if (Array.isArray(action.missing) && action.missing.length) {
              reply += `\nSaved profile data unavailable: ${action.missing.join(', ')}.`;
            }
          }
        } else {
          reply = 'Autofill is not available for this form in your workspace.';
        }
      }
      if (action?.type === 'group_draft' && workspace === 'faculty') {
        const supplied = Object.fromEntries(
          Object.entries(action.draft).filter(([, value]) => typeof value === 'string' && value.trim()),
        );
        const draft = { ...groupDraft.current, ...supplied };
        const missing = Object.entries(requiredGroupFields)
          .filter(([key]) => !draft[key])
          .map(([, label]) => label);

        if (missing.length) {
          groupDraft.current = draft;
          reply = DEVANAGARI.test(content)
            ? `Group बनाने के लिए ये details बताओ:\n${missing.join('\n')}`
            : `Please provide these details to create the group:\n${missing.join('\n')}`;
        } else {
          groupDraft.current = null;
          const redirected = navigateFromReply(
            '/faculty/groups/new',
            { state: { assistantGroupDraft: draft } },
            'Open and submit group',
          );
          reply = redirected
            ? 'Required details received. Opening the form and submitting it after validation.'
            : 'The group draft is ready. Select “Open and submit group” to continue.';
        }
      } else {
        groupDraft.current = null;
      }

      setMessages([...history, { role: 'assistant', content: reply }]);
      announceCompletion('Response generated');
    } catch (requestError) {
      if (controller.signal.aborted) return;
      setError(requestError.message || 'Could not send your message.');
      announceCompletion('Could not complete');
      setMessages(history.slice(0, -1));
      setInput(content);
    } finally {
      if (!controller.signal.aborted) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  const canReadReply =
    typeof window !== 'undefined' &&
    Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance) &&
    messages.some(({ role }) => role === 'assistant');

  const subtitle = mode === 'guide'
    ? 'Built-in guide'
    : workspace === 'faculty' ? 'Faculty workspace' : 'Student workspace';

  const contextLabel = routeProjectId
    ? 'Project'
    : page.charAt(0).toUpperCase() + page.slice(1);

  /* Desktop panel sizes — expand stays moderate, not huge */
  const desktopSizeClasses = expanded
    ? 'lg:h-[min(44rem,calc(100dvh_-_5.5rem))] lg:w-[34rem]'
    : 'lg:h-[min(38rem,calc(100dvh_-_6rem))] lg:w-[30rem]';

  /* Larger mobile panel — more height, still respects bottom nav + keyboard */
  const panelPosition = mobileNav
    ? `fixed inset-x-3 bottom-[var(--rf-chat-bottom)] h-[min(32rem,calc(100dvh_-_var(--rf-chat-bottom)_-_3.5rem))] w-auto origin-bottom sm:inset-x-auto sm:right-4 sm:w-[min(28rem,calc(100vw-2rem))] lg:absolute lg:bottom-[4.5rem] lg:right-0 lg:origin-bottom-right ${desktopSizeClasses}`
    : `fixed inset-x-3 bottom-[calc(4.35rem+env(safe-area-inset-bottom))] h-[min(32rem,calc(100dvh_-_7.5rem_-_env(safe-area-inset-bottom)))] w-auto origin-bottom sm:inset-x-auto sm:right-5 sm:w-[min(28rem,calc(100vw-2rem))] lg:absolute lg:bottom-[4.5rem] lg:right-0 lg:origin-bottom-right ${desktopSizeClasses}`;

  function toggleOpen() {
    if (open) {
      close();
      return;
    }

    setCompletion('');
    setSuggestionCycle((cycle) => cycle + 1);
    openRef.current = true;
    setOpen(true);
  }

  const working = busy || transcribing || deletingProject || submittingGroup;
  const visibleCompletion = !open && !working ? completion : '';
  const launcherLabel = `${open ? 'Close' : 'Open'} ResearchFlow AI${working ? ', working in background' : ''}${visibleCompletion ? `, ${visibleCompletion}` : ''}`;

  const hints = launcherHints[workspace] || launcherHints.student;
  const showHint = !open && !working && !visibleCompletion;
  const hint = showHint ? hints[hintIndex % hints.length] : '';
  const hintCount = hints.length;

  useEffect(() => {
    if (!showHint || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setHintIndex((index) => (index + 1) % hintCount);
    }, 4800);

    return () => window.clearInterval(timer);
  }, [hintCount, showHint]);

  const mobileButton = mobileNav && (
    <button
      ref={mobileLauncher}
      type="button"
      aria-label={launcherLabel}
      aria-expanded={open}
      aria-controls="researchflow-chat-panel"
      onClick={toggleOpen}
      className={`group relative flex min-h-[3.5rem] w-full touch-manipulation flex-col items-center justify-center gap-1 rounded-full px-0.5 pb-1.5 pt-1 text-[11px] font-medium leading-none transition-[background-color,color,box-shadow] duration-200 ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-500 ${dockOnDesktop ? '' : 'lg:hidden'} ${open ? 'bg-neutral-100 text-neutral-950 dark:bg-[#262629] dark:text-neutral-50' : 'text-neutral-600 dark:text-neutral-300'}`}
    >
      {/* External floating hints hidden on mobile dock — suggestions live inside chat panel */}
      <CompletionBubble title={visibleCompletion} />
      <span className="grid h-9 w-10 place-items-center transition-transform group-active:scale-90 motion-reduce:transition-none">
        <span className="relative grid h-8 w-8 place-items-center rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900">
          <Mark size={26} />
          <WorkingRing active={working} />
        </span>
      </span>
      <span className="leading-none">AI</span>
    </button>
  );

  const panel = createPortal(
    <div
      className={mobileNav
        ? 'z-[45] lg:fixed lg:bottom-6 lg:right-5'
        : 'fixed bottom-[calc(4.35rem+env(safe-area-inset-bottom))] right-3 z-[45] sm:right-5 lg:bottom-6'}
      style={mobileNav ? {
        '--rf-chat-bottom': keyboardInset
          ? `calc(${keyboardInset}px + 0.5rem)`
          : 'calc(5.15rem + env(safe-area-inset-bottom))',
      } : undefined}
    >
      <span role="status" aria-live="polite" className="sr-only">
        {visibleCompletion}
      </span>
      <style>{composerReset}</style>

      {/* Main Panel — larger, matte dark + light friendly */}
      <section
        id="researchflow-chat-panel"
        aria-label="ResearchFlow AI"
        aria-hidden={!open}
        onKeyDown={(event) => { if (event.key === 'Escape') close(); }}
        className={`${panelPosition} z-[45] isolate flex flex-col overflow-hidden rounded-[26px] border border-neutral-200/90 bg-white text-neutral-900 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.22),0_4px_16px_-4px_rgba(0,0,0,0.06)] transition-[opacity,transform,visibility,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity] motion-reduce:transition-none sm:rounded-[28px] dark:border-[#2c2c30] dark:bg-[#1a1a1d] dark:text-neutral-100 dark:shadow-[0_28px_70px_-14px_rgba(0,0,0,0.65)] ${
          open
            ? 'pointer-events-auto visible translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none invisible translate-y-4 scale-[0.96] opacity-0'
        }`}
      >
        {/* Header */}
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-neutral-100 bg-white px-3.5 py-3 sm:gap-2.5 sm:px-4 sm:py-3.5 dark:border-[#28282c] dark:bg-[#1a1a1d]">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Mark size={30} className="sm:h-[36px] sm:w-[36px]" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h2 className="truncate text-[13.5px] font-semibold leading-4 tracking-tight text-neutral-900 sm:text-[15px] sm:leading-5 dark:text-neutral-100">
                  ResearchFlow AI
                </h2>
                <span className="inline-flex items-center rounded-full border border-neutral-200/80 bg-neutral-100/80 px-2 py-0.5 text-[10px] font-medium text-neutral-600 sm:px-2.5 sm:text-[11px] dark:border-[#323236] dark:bg-[#242428] dark:text-neutral-300">
                  {contextLabel}
                </span>
              </div>
              <p className="flex items-center gap-1.5 truncate text-[11px] text-neutral-500 sm:text-[12px] dark:text-neutral-400">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${working ? 'animate-pulse bg-amber-500' : 'bg-emerald-500'}`}
                />
                {working ? 'Processing request…' : subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            {messages.length > 0 && (
              <IconButton aria-label="Start new chat" title="New conversation" onClick={resetChat}>
                <SquarePen size={15} className="sm:h-4 sm:w-4" />
              </IconButton>
            )}
            {canReadReply && (
              <IconButton
                aria-label={speaking ? 'Stop reading' : 'Read latest reply'}
                aria-pressed={speaking}
                title={speaking ? 'Stop reading' : 'Read latest reply'}
                onClick={toggleReply}
              >
                {speaking ? <Square size={14} /> : <Volume2 size={15} className="sm:h-4 sm:w-4" />}
              </IconButton>
            )}
            <IconButton
              aria-label={expanded ? 'Compact panel size' : 'Expand panel size'}
              title={expanded ? 'Compact view' : 'Expand view'}
              onClick={() => setExpanded((prev) => !prev)}
              className="hidden lg:grid"
            >
              {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </IconButton>
            <IconButton aria-label="Close assistant" title="Close (Esc)" onClick={() => close()}>
              <X size={16} className="sm:h-[17px] sm:w-[17px]" />
            </IconButton>
          </div>
        </header>

        {/* Transcript / Empty State */}
        <div
          ref={transcript}
          role="log"
          aria-label="Chat messages"
          aria-live="polite"
          className="min-h-0 flex-1 space-y-3.5 overflow-x-hidden overflow-y-auto overscroll-contain scroll-smooth px-3.5 py-3 [scrollbar-width:thin] sm:space-y-4 sm:px-4 sm:py-4 dark:bg-[#1a1a1d] motion-reduce:scroll-auto"
        >
          {messages.length === 0 && (
            <div className="flex h-full flex-col gap-2.5 py-0.5 sm:gap-4">
              {/* Overview Card — desktop only; hidden on mobile so suggestions fill from top */}
              <div className="hidden space-y-1.5 rounded-2xl border border-neutral-200/70 bg-neutral-50/90 p-3 sm:space-y-2 sm:p-3.5 lg:block dark:border-[#2e2e32] dark:bg-[#222226]">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-neutral-900 sm:text-xs dark:text-neutral-100">
                  <Sparkles size={13} className="text-neutral-500 sm:h-[14px] sm:w-[14px] dark:text-neutral-400" />
                  <span>Workspace Copilot</span>
                </div>
                <p className="text-[11.5px] leading-4.5 text-neutral-600 sm:text-xs sm:leading-5 dark:text-neutral-400">
                  Navigate pages, check pending deliverables, explore project ideas, join teams, or auto-fill submission forms in English or Hindi.
                </p>
              </div>

              {/* Suggestion Cards — full list from top on mobile */}
              <div className="min-h-0 flex-1 space-y-1.5 lg:space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-neutral-400 sm:text-[11.5px] dark:text-neutral-500">
                    Suggested Actions
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSuggestionCycle((c) => c + 1)}
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 sm:text-[11.5px] dark:text-neutral-400 dark:hover:bg-[#26262a] dark:hover:text-neutral-200"
                  >
                    <RefreshCw size={11} />
                    <span>Refresh</span>
                  </button>
                </div>

                <div className="grid gap-1 lg:gap-2">
                  {starters.map((item) => (
                    <button
                      key={item.prompt}
                      type="button"
                      onClick={() => send(item.prompt)}
                      disabled={busy || listening || transcribing}
                      className="group flex w-full items-center justify-between gap-2 rounded-xl border border-neutral-200/80 bg-white px-2.5 py-1.5 text-left transition-all hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-500 disabled:opacity-50 lg:gap-3 lg:rounded-2xl lg:px-3.5 lg:py-3 dark:border-[#2e2e32] dark:bg-[#222226] dark:hover:border-[#3d3d42] dark:hover:bg-[#28282d]"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium leading-4 text-neutral-900 lg:text-[13.5px] dark:text-neutral-100">
                          {item.title}
                        </p>
                        <p className="truncate text-[10px] leading-4 text-neutral-500 lg:text-xs dark:text-neutral-400">
                          {item.detail}
                        </p>
                      </div>
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-neutral-100 text-neutral-500 transition-colors group-hover:bg-neutral-200/80 group-hover:text-neutral-900 lg:h-8 lg:w-8 dark:bg-[#2b2b30] dark:text-neutral-400 dark:group-hover:bg-[#35353b] dark:group-hover:text-neutral-100">
                        <ArrowUpRight aria-hidden="true" size={14} className="sm:h-3.5 sm:w-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {messages.map(({ role, content }, index) => (
            <div
              key={index}
              className={`group flex min-w-0 flex-col ${role === 'user' ? 'items-end' : 'items-start'}`}
            >
              {role === 'assistant' && (
                <div className="mb-1 flex items-center gap-1.5 px-1 sm:mb-1.5">
                  <Mark size={15} className="sm:h-[17px] sm:w-[17px]" />
                  <span className="text-[10.5px] font-medium text-neutral-500 sm:text-[11.5px] dark:text-neutral-400">
                    ResearchFlow AI
                  </span>
                </div>
              )}

              <div className={`relative flex max-w-[92%] items-end gap-1.5 ${role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <p
                  aria-label={role === 'user' ? 'You' : 'Assistant'}
                  className={`min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] px-3.5 py-2.5 text-[13px] leading-[1.5] sm:px-4 sm:py-3 sm:text-[14px] sm:leading-6 ${
                    role === 'user'
                      ? 'rounded-[18px] rounded-br-sm bg-neutral-900 text-white shadow-xs sm:rounded-[20px] dark:bg-[#323237] dark:text-neutral-50'
                      : 'rounded-[18px] rounded-tl-sm border border-neutral-200/80 bg-neutral-50 text-neutral-900 sm:rounded-[20px] dark:border-[#2e2e32] dark:bg-[#222226] dark:text-neutral-100'
                  }`}
                >
                  {content}
                </p>

                {/* Copy always reachable on touch / mobile; visible on hover on desktop */}
                <button
                  type="button"
                  onClick={() => copyMessage(content, index)}
                  aria-label={role === 'user' ? 'Copy your message' : 'Copy response'}
                  title={role === 'user' ? 'Copy your message' : 'Copy response'}
                  className="mb-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-neutral-500 opacity-100 transition-colors hover:bg-neutral-100 hover:text-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-500 active:scale-95 sm:h-7 sm:w-7 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 dark:text-neutral-400 dark:hover:bg-[#2a2a2e] dark:hover:text-neutral-100"
                >
                  {copiedIndex === index ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                </button>
              </div>
            </div>
          ))}

          {busy && (
            <div role="status" className="flex flex-col items-start">
              <div className="mb-1 flex items-center gap-1.5 px-1 sm:mb-1.5">
                <Mark size={15} className="sm:h-[17px] sm:w-[17px]" />
                <span className="text-[10.5px] font-medium text-neutral-500 sm:text-[11.5px] dark:text-neutral-400">
                  Thinking…
                </span>
              </div>
              <span aria-hidden="true" className="flex items-center gap-1.5 rounded-[18px] rounded-tl-sm border border-neutral-200/80 bg-neutral-50 px-3.5 py-3 sm:rounded-[20px] sm:px-4 sm:py-3.5 dark:border-[#2e2e32] dark:bg-[#222226]">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    style={{ animationDelay: `${delay}ms` }}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 motion-reduce:animate-none dark:bg-neutral-500"
                  />
                ))}
              </span>
            </div>
          )}
        </div>

        {/* Active Chat Pill Suggestions — normal full labels, horizontal scroll if needed */}
        {messages.length > 0 && !busy && (
          <section aria-label="Suggested follow-ups" className="shrink-0 border-t border-neutral-100 bg-neutral-50/50 px-2.5 py-1 lg:px-3.5 lg:py-2.5 dark:border-[#26262a] dark:bg-[#1a1a1d]">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden">
              {starters.map((item) => (
                <button
                  key={item.prompt}
                  type="button"
                  onClick={() => send(item.prompt)}
                  disabled={listening || transcribing || deletingProject}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neutral-200/90 bg-white px-2 py-1 text-[11px] font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-500 disabled:opacity-50 lg:px-3 lg:py-1.5 lg:text-xs dark:border-[#303035] dark:bg-[#232327] dark:text-neutral-300 dark:hover:border-[#3e3e44] dark:hover:bg-[#2a2a2f]"
                >
                  <span>{item.title}</span>
                  <ArrowUpRight size={11} className="text-neutral-400 sm:h-3 sm:w-3" />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Contextual Action Banners */}
        {readyAction && !busy && (
          <div className="mx-3 mb-2 sm:mx-3.5">
            <button
              type="button"
              onClick={openReadyAction}
              className="flex w-full items-center justify-between rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-[11.5px] font-medium text-neutral-900 transition-colors hover:bg-neutral-100 sm:px-3.5 sm:py-2.5 sm:text-xs dark:border-[#303035] dark:bg-[#232327] dark:text-neutral-100 dark:hover:bg-[#2b2b30]"
            >
              <span>{readyAction.label}</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        )}

        {groupChoices.length > 0 && (
          <section aria-label="Matching groups" className="mx-3 mb-2 max-h-32 shrink-0 space-y-1 overflow-y-auto rounded-2xl border border-neutral-200 bg-neutral-50/80 p-1.5 sm:mx-3.5 sm:max-h-40 dark:border-[#303035] dark:bg-[#222226]">
            {groupChoices.map((group, index) => (
              <button
                key={group.id}
                type="button"
                disabled={busy}
                onClick={() => send(`${projectChoiceGroup ? 'Import' : choiceAllowsJoin ? 'Join' : 'Open'} ${index + 1}`)}
                className="flex w-full items-start gap-2 rounded-xl px-2.5 py-2 text-left text-[11.5px] transition-colors hover:bg-white disabled:opacity-50 sm:gap-2.5 sm:text-xs dark:hover:bg-[#2b2b30]"
              >
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-neutral-200/80 text-[10.5px] font-semibold text-neutral-800 dark:bg-[#323237] dark:text-neutral-200">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block break-words font-medium text-neutral-900 dark:text-neutral-100">
                    {projectChoiceGroup ? 'Import · ' : choiceAllowsJoin ? 'Join · ' : ''}{group.title}
                  </span>
                  {group.details && <span className="block text-[10.5px] text-neutral-500 sm:text-[11.5px]">{group.details}</span>}
                </span>
              </button>
            ))}
          </section>
        )}

        {submitReview && (
          <section aria-label="Confirm group submission" className="mx-3 mb-2 rounded-2xl border border-neutral-200 bg-neutral-50/90 p-3 text-[11.5px] sm:mx-3.5 sm:p-3.5 sm:text-xs dark:border-[#303035] dark:bg-[#222226]">
            <p className="font-semibold text-neutral-900 dark:text-neutral-100">Submit to faculty?</p>
            <p className="mt-0.5 break-words text-neutral-600 dark:text-neutral-400">{submitReview.title}</p>
            {submitReview.groupTitle && <p className="break-words text-[10.5px] text-neutral-500 sm:text-[11.5px]">{submitReview.groupTitle}</p>}
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={confirmGroupSubmission}
                disabled={submittingGroup}
                className="rounded-full bg-neutral-900 px-3.5 py-1.5 font-medium text-white transition-colors hover:bg-neutral-800 sm:px-4 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
              >
                Yes, submit
              </button>
              <button
                type="button"
                onClick={() => setSubmitReview(null)}
                className="rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 font-medium text-neutral-700 transition-colors hover:bg-neutral-50 sm:px-4 dark:border-[#343439] dark:bg-[#2a2a2f] dark:text-neutral-300 dark:hover:bg-[#323238]"
              >
                No, keep editing
              </button>
            </div>
          </section>
        )}

        {deleteTarget && (
          <div className="mx-3 mb-2 rounded-2xl border border-red-200 bg-red-50/60 p-3 text-[11.5px] sm:mx-3.5 sm:p-3.5 sm:text-xs dark:border-red-900/60 dark:bg-red-950/25">
            <p className="font-medium text-red-950 dark:text-red-200">Delete “{deleteTarget.title}” permanently?</p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={confirmProjectDelete}
                disabled={deletingProject}
                className="rounded-full bg-red-700 px-3.5 py-1.5 font-medium text-white transition-colors hover:bg-red-800 disabled:opacity-50 sm:px-4"
              >
                {deletingProject ? 'Deleting…' : 'Delete project'}
              </button>
              <button
                type="button"
                disabled={deletingProject}
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 font-medium text-neutral-700 sm:px-4 dark:border-[#343439] dark:bg-[#2a2a2f] dark:text-neutral-300"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Composer Footer */}
        <form
          className="shrink-0 space-y-1.5 border-t border-neutral-100 bg-white px-3 pb-3 pt-2.5 sm:space-y-2 sm:px-3.5 sm:pb-4 sm:pt-3 dark:border-[#26262a] dark:bg-[#1a1a1d]"
          onSubmit={(event) => { event.preventDefault(); send(input); }}
        >
          {error && <p role="alert" className="break-words text-[11.5px] font-medium text-red-600 sm:text-xs dark:text-red-400">{error}</p>}
          {voiceError && <p role="alert" className="text-[11.5px] text-red-600 sm:text-xs dark:text-red-400">{voiceError}</p>}
          {transcribing && <p role="status" className="text-[11.5px] font-medium text-neutral-500 sm:text-xs dark:text-neutral-400">Converting your voice to text…</p>}
          {listening && (
            <p role="status" className="flex items-center gap-2 text-[11.5px] font-medium text-neutral-900 sm:text-xs dark:text-neutral-300">
              <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-red-500 motion-reduce:animate-none" />
              {serverVoice || !SpeechRecognition ? 'Recording… Tap stop when finished.' : 'Listening… Tap stop when finished.'}
            </p>
          )}

          <div className="rf-ai-composer overflow-hidden rounded-[22px] border border-neutral-200 bg-neutral-50/90 transition-[background-color,border-color,box-shadow] duration-150 focus-within:border-neutral-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-neutral-900/5 sm:rounded-[24px] dark:border-[#303035] dark:bg-[#232327] dark:focus-within:border-[#45454c] dark:focus-within:bg-[#26262b] dark:focus-within:ring-white/5">
            <textarea
              ref={composer}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={2000}
              rows={1}
              aria-label="Your message"
              placeholder="Ask ResearchFlow anything…"
              disabled={busy}
              readOnly={listening || transcribing}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send(input);
                }
              }}
              className="block max-h-[148px] min-h-[2.5rem] w-full resize-none whitespace-pre-wrap px-3.5 pb-1 pt-2.5 text-[13px] leading-5 text-neutral-900 placeholder:text-neutral-400 sm:min-h-[2.85rem] sm:px-4 sm:pb-1.5 sm:pt-3 sm:text-[14px] sm:leading-6 dark:text-neutral-100 dark:placeholder:text-neutral-500"
            />
            <div className="flex items-center justify-between gap-2 px-2 pb-2 pt-0.5 sm:px-2.5 sm:pb-2.5 sm:pt-1">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleDictation}
                  disabled={busy || transcribing || !voiceSupported}
                  aria-label={listening ? 'Stop voice input' : 'Start voice input'}
                  aria-pressed={listening}
                  title={voiceSupported ? 'Voice input' : 'Voice input is unavailable in this browser'}
                  className={`grid h-8 w-8 place-items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-900 disabled:opacity-35 sm:h-9 sm:w-9 dark:focus-visible:outline-neutral-200 ${listening ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400' : 'text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-[#303036] dark:hover:text-neutral-100'}`}
                >
                  {listening ? <Square size={14} /> : <Mic size={16} />}
                </button>
                {voiceSupported && (
                  <select
                    aria-label="Voice input language"
                    value={voiceLanguage}
                    onChange={(event) => setVoiceLanguage(event.target.value)}
                    disabled={listening || busy || transcribing}
                    className="rounded-full bg-transparent px-1.5 py-1 text-[11px] font-medium text-neutral-500 outline-none transition-colors hover:bg-neutral-200/50 hover:text-neutral-800 focus-visible:ring-2 focus-visible:ring-neutral-900 sm:px-2 sm:text-[12px] dark:text-neutral-400 dark:hover:bg-[#303036] dark:hover:text-neutral-200 dark:[color-scheme:dark] dark:focus-visible:ring-neutral-200"
                  >
                    <option value="hi-IN">Hindi</option>
                    <option value="en-IN">English</option>
                  </select>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden text-[11px] text-neutral-400 lg:inline dark:text-neutral-500">
                  Enter ↵
                </span>
                <button
                  type="submit"
                  aria-label="Send message"
                  disabled={busy || listening || transcribing || !input.trim()}
                  className="grid h-8 w-8 place-items-center rounded-full bg-neutral-900 text-white transition-[opacity,transform,background-color] hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 active:scale-95 disabled:opacity-30 motion-reduce:transition-none sm:h-9 sm:w-9 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white dark:focus-visible:outline-neutral-200"
                >
                  <ArrowUp size={16} />
                </button>
              </div>
            </div>
          </div>
        </form>
      </section>

      {/* Desktop Floating Launcher — slightly larger */}
      <button
        ref={launcher}
        type="button"
        aria-expanded={open}
        aria-controls="researchflow-chat-panel"
        aria-label={launcherLabel}
        onClick={toggleOpen}
        className={`relative ${mobileNav ? (dockOnDesktop ? 'hidden' : 'hidden lg:grid') : 'grid'} h-15 w-15 place-items-center rounded-full bg-neutral-900 text-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.35)] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 active:scale-95 motion-reduce:transition-none dark:border dark:border-[#343439] dark:bg-[#222226] dark:text-neutral-100 dark:focus-visible:outline-neutral-200`}
        style={{ width: '3.75rem', height: '3.75rem' }}
      >
        <CompletionBubble title={visibleCompletion} />
        {/* Desktop / tablet: hint appears to the LEFT of the floating chat button */}
        <span className="hidden lg:contents">
          <LauncherHint text={hint} />
        </span>
        <WorkingRing active={working} />
        <span className={`absolute inset-0 grid place-items-center transition-[opacity,transform] duration-200 motion-reduce:transition-none ${open ? 'rotate-90 scale-75 opacity-0' : 'rotate-0 scale-100 opacity-100'}`}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="26"
            height="26"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="5.5" cy="17.5" r="1.9" fill="currentColor" stroke="none" />
            <path d="M7.4 17.5h3.6a3 3 0 0 0 3-3v-1.8a3 3 0 0 1 3-3h1.2" />
            <path d="M19 4.6v3.8M17.1 6.5h3.8" className="text-neutral-400 dark:text-neutral-500" />
          </svg>
        </span>
        <span className={`absolute inset-0 grid place-items-center transition-[opacity,transform] duration-200 motion-reduce:transition-none ${open ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-75 opacity-0'}`}>
          <X size={23} aria-hidden="true" />
        </span>
      </button>
    </div>,
    document.body,
  );

  return <>{mobileButton}{panel}</>;
}
