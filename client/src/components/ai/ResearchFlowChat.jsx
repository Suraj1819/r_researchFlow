import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowUp,
  ArrowUpRight,
  RefreshCw,
  FolderKanban,
  Users,
  Lightbulb,
  ListTodo,
  CalendarDays,
  Plus,
  FileText,
  Check,
  Copy,
  Maximize2,
  Mic,
  Minimize2,
  Smile,
  Sparkles,
  Square,
  SquarePen,
  Volume2,
  X,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { runWorkspaceRead } from '../../lib/assistantWorkspaceRead';
import { classifyProjectWorkspace, workspaceProjectQuery } from '../../lib/projectWorkspaceAccess';
import { useAuth } from '../../features/auth/AuthContext';
import { publishPrefill } from '../../lib/assistantPrefill';
import MarkdownText from '../MarkdownText';
import RunningRabbit from '../ui/RunningRabbit';
import {
  captureWorkspaceUi,
  describeUiPlan,
  executeUiPlan,
  canAutoApply,
  isTerminalClick,
  uiStructure,
  uiFormState,
  hasVisibleValidation,
  waitForUiChange,
} from '../../lib/uiAgent';

const MemoMarkdownText = memo(MarkdownText);

const CHATBOT_LOGO_SRC = '/chatBot.png';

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

const NAV_ACTION_VERBS =
  /\b(open|go\s+to|take\s+me\s+to|navigate(?:\s+to)?|visit|kholo|khol\s+do|khol|chalo|le\s+chalo|pe\s+jao|par\s+jao|jao)\b|खोलो|खोल\s+दो|खोल|चलो|ले\s+चलो|पर\s+जाओ|पे\s+जाओ/iu;

const NAV_EXCLUSIONS =
  /\b(how|kaise|how\s+to|where|kaha|list|count|kitne|kitna|pending|unread|progress|status|team|members?|technologies|tech|summary|overview|details?|delete|submit|save\s+draft|fill)\b|कैसे|कहाँ|कितने|कितना|पेंडिंग|स्टेटस/iu;

const NAV_RULES = {
  student: [
    {
      route: '/app/projects/new',
      label: 'New Project',
      match: /\b(new\s+project|create\s+project|start\s+(?:a\s+)?project|project\s+create)\b|नया\s+प्रोजेक्ट/iu,
    },
    {
      route: '/app/ideas',
      label: 'Project Ideas',
      match: /\b(ideas?|project\s+ideas?|research\s+topics?)\b|आइडिया/iu,
    },
    {
      route: '/app/profile',
      label: 'Profile',
      match: /\b(profile|my\s+profile|account|settings?)\b|प्रोफ़ाइल|प्रोफाइल/iu,
    },
    {
      route: '/app/meetings',
      label: 'Meeting Room',
      match: /\b(meetings?|meeting\s+room|calendar)\b|मीटिंग/iu,
    },
    {
      route: '/app/groups',
      label: 'My Groups',
      match: /\b(groups?|my\s+groups?|submissions?)\b|ग्रुप|समूह/iu,
    },
    {
      route: '/app/tasks',
      label: 'Tasks',
      match: /\b(tasks?|my\s+tasks?|todo)\b|टास्क|कार्य/iu,
    },
    {
      route: '/app/projects',
      label: 'Projects',
      match: /\b(projects?|my\s+projects?|workspace)\b|प्रोजेक्ट/iu,
    },
    {
      route: '/app/dashboard',
      label: 'Dashboard',
      match: /\b(dashboard|home|main\s+page)\b|डैशबोर्ड|होम/iu,
    },
  ],
  faculty: [
    {
      route: '/faculty/groups/new',
      label: 'New Submission Group',
      match: /\b(new\s+group|create\s+group|submission\s+group)\b|नया\s+ग्रुप/iu,
    },
    {
      route: '/faculty/student-lookup',
      label: 'Student Lookup',
      match: /\b(student\s+lookup|lookup|students?|directory)\b|स्टूडेंट/iu,
    },
    {
      route: '/faculty/profile',
      label: 'Profile',
      match: /\b(profile|my\s+profile|account|settings?)\b|प्रोफ़ाइल|प्रोफाइल/iu,
    },
    {
      route: '/faculty/meetings',
      label: 'Faculty Meetings',
      match: /\b(meetings?|meeting\s+room|reviews?)\b|मीटिंग/iu,
    },
    {
      route: '/faculty/groups',
      label: 'Faculty Groups',
      match: /\b(groups?|faculty\s+groups?|cohorts?|submissions?)\b|ग्रुप|समूह/iu,
    },
    {
      route: '/faculty/dashboard',
      label: 'Dashboard',
      match: /\b(dashboard|home|main\s+page)\b|डैशबोर्ड|होम/iu,
    },
  ],
};

function resolveNavigationIntent(message, workspace) {
  const text = String(message ?? '').trim();
  if (!text) return null;
  if (!NAV_ACTION_VERBS.test(text) || NAV_EXCLUSIONS.test(text)) return null;
  const rules = NAV_RULES[workspace] || [];
  return rules.find((rule) => rule.match.test(text)) || null;
}

const requiredGroupFields = {
  title: 'Group title',
  academic_year: 'Academic year',
  session_year: 'Session',
  semester: 'Semester',
  branch: 'Branch',
};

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

const WORKSPACE_ICON_BASE = '/researchFlowIcons';

function WorkspaceGlyph({ file, size = 20, className, children }) {
  const [ready, setReady] = useState(false);
  const src = `${WORKSPACE_ICON_BASE}/${file}`;
  return (
    <span
      aria-hidden="true"
      data-ready={ready ? 'true' : 'false'}
      data-icon={file}
      className={`rf-chat-glyph inline-grid shrink-0 align-middle ${className || ''}`}
      style={{ width: size, height: size, '--rf-workspace-icon-url': `url("${src}")` }}
    >
      <img
        alt="" src={src} width={size} height={size} decoding="async"
        draggable={false} className="rf-chat-glyph-source"
        onLoad={() => setReady(true)} onError={() => setReady(false)}
      />
      {ready ? (
        <span className="rf-chat-glyph-mask" />
      ) : (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor"
          focusable="false" className="rf-chat-glyph-fallback">
          {children}
        </svg>
      )}
    </span>
  );
}

function SolidProjectsIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-projects.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" />
    </WorkspaceGlyph>
  );
}
function SolidProjectNewIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-project-new.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm7 6.25a1 1 0 0 1 1 1v1.75h1.75a1 1 0 1 1 0 2H13v1.75a1 1 0 1 1-2 0V14.5H9.25a1 1 0 1 1 0-2H11v-1.75a1 1 0 0 1 1-1Z" />
    </WorkspaceGlyph>
  );
}
function SolidGroupsIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-users.png" size={size} className={className}>
      <path d="M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z" />
    </WorkspaceGlyph>
  );
}
function SolidKeyIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-key.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M14.75 2.75a6.5 6.5 0 0 0-6.1 8.74l-5.54 5.54a1.3 1.3 0 0 0-.36.91V20c0 .72.58 1.3 1.3 1.3h2.45a1.3 1.3 0 0 0 1.3-1.3v-1.2h1.2a1.3 1.3 0 0 0 1.3-1.3v-1.2h1.16c.34 0 .67-.14.91-.38l.54-.54a6.5 6.5 0 1 0 1.84-12.63Zm1.65 4.4a1.65 1.65 0 1 0 0 3.3 1.65 1.65 0 0 0 0-3.3Z" />
    </WorkspaceGlyph>
  );
}
function SolidIdeasIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-project-ideas.png" size={size} className={className}>
      <path d="M12 2a7 7 0 0 0-4.38 12.46c.64.52 1.11 1.21 1.28 2.04h6.2c.17-.83.64-1.52 1.28-2.04A7 7 0 0 0 12 2ZM9 18h6a1.05 1.05 0 0 1 0 2.1H9A1.05 1.05 0 1 1 9 18Zm1.4 3.1h3.2a.8.8 0 0 1 0 1.6h-3.2a.8.8 0 0 1 0-1.6Z" />
    </WorkspaceGlyph>
  );
}
function SolidTasksIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-tasks.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" />
    </WorkspaceGlyph>
  );
}
function SolidVideoIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-video.png" size={size} className={className}>
      <path d="M2.25 7.25A2.75 2.75 0 0 1 5 4.5h9a2.75 2.75 0 0 1 2.75 2.75v9.5A2.75 2.75 0 0 1 14 19.5H5a2.75 2.75 0 0 1-2.75-2.75v-9.5Zm15.75 2.2 2.75-1.83A1.3 1.3 0 0 1 22.75 8.7v6.6a1.3 1.3 0 0 1-2 1.08L18 14.55v-5.1Z" />
    </WorkspaceGlyph>
  );
}
function SolidInvitationIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-invitation.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M4.5 4.5h15A2.5 2.5 0 0 1 22 7v2c-3.8 0-3.8 6 0 6v2A2.5 2.5 0 0 1 19.5 19.5h-15A2.5 2.5 0 0 1 2 17v-2c3.8 0 3.8-6 0-6V7a2.5 2.5 0 0 1 2.5-2.5Zm5 3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Zm0 5.6c-2.1 0-3.8 1.35-3.8 3.05v.35h7.6v-.35c0-1.7-1.7-3.05-3.8-3.05ZM16.2 9.9a.75.75 0 0 0-.75.75v1.15H14.3a.75.75 0 0 0 0 1.5h1.15v1.15a.75.75 0 0 0 1.5 0V13.3h1.15a.75.75 0 0 0 0-1.5h-1.15v-1.15a.75.75 0 0 0-.75-.75Z" />
    </WorkspaceGlyph>
  );
}
function SolidBellIcon({ size = 21, className }) {
  return (
    <WorkspaceGlyph file="rf-bell.png" size={size} className={className}>
      <path d="M12 2a1.1 1.1 0 0 1 1.1 1.1v.58a6.85 6.85 0 0 1 5.75 6.75v3.52l1.34 2.02A1.35 1.35 0 0 1 19.06 18H4.94a1.35 1.35 0 0 1-1.13-2.03l1.34-2.02v-3.52a6.85 6.85 0 0 1 5.75-6.75V3.1A1.1 1.1 0 0 1 12 2ZM9.1 19.45a2.95 2.95 0 0 0 5.8 0H9.1Z" />
    </WorkspaceGlyph>
  );
}
function SolidProfileIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-user.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 6.75a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Zm-5.4 10.6a7.72 7.72 0 0 0 10.8 0 6.2 6.2 0 0 0-10.8 0Z" />
    </WorkspaceGlyph>
  );
}
function SolidSettingsIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-settings.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M10.25 2.4a1.85 1.85 0 0 1 3.5 0l.37 1.14c.28.1.55.21.81.34l1.08-.55a1.85 1.85 0 0 1 2.46.8l.88 1.52a1.85 1.85 0 0 1-.54 2.54l-.98.7c.03.29.05.59.05.89s-.02.6-.05.89l.98.7a1.85 1.85 0 0 1 .54 2.54l-.88 1.52a1.85 1.85 0 0 1-2.46.8l-1.08-.55c-.26.13-.53.24-.81.34l-.37 1.14a1.85 1.85 0 0 1-3.5 0l-.37-1.14a7.3 7.3 0 0 1-.81-.34l-1.08.55a1.85 1.85 0 0 1-2.46-.8l-.88-1.52a1.85 1.85 0 0 1 .54-2.54l.98-.7A7.2 7.2 0 0 1 6.12 12c0-.3.02-.6.05-.89l-.98-.7a1.85 1.85 0 0 1-.54-2.54l.88-1.52a1.85 1.85 0 0 1 2.46-.8l1.08.55c.26-.13.53-.24.81-.34l.37-1.14ZM12 8.75a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Z" />
    </WorkspaceGlyph>
  );
}
function SolidSearchIcon({ size = 19, className }) {
  return (
    <WorkspaceGlyph file="rf-search.png" size={size} className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" />
    </WorkspaceGlyph>
  );
}
function SolidOverviewIcon({ size = 20, className }) {
  return (
    <WorkspaceGlyph file="rf-dashboard.png" size={size} className={className}>
      <path d="M4.5 3A2.5 2.5 0 0 0 2 5.5v4A2.5 2.5 0 0 0 4.5 12h5A2.5 2.5 0 0 0 12 9.5v-4A2.5 2.5 0 0 0 9.5 3h-5Zm10 0A2.5 2.5 0 0 0 12 5.5v1A2.5 2.5 0 0 0 14.5 9h5A2.5 2.5 0 0 0 22 6.5v-1A2.5 2.5 0 0 0 19.5 3h-5Zm0 8A2.5 2.5 0 0 0 12 13.5v5A2.5 2.5 0 0 0 14.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-5a2.5 2.5 0 0 0-2.5-2.5h-5Zm-10 3A2.5 2.5 0 0 0 2 16.5v2A2.5 2.5 0 0 0 4.5 21h5a2.5 2.5 0 0 0 2.5-2.5v-2A2.5 2.5 0 0 0 9.5 14h-5Z" />
    </WorkspaceGlyph>
  );
}
function SolidCloseIcon({ size = 19, className }) {
  return (
    <WorkspaceGlyph file="rf-close.png" size={size} className={className}>
      <path d="M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z" />
    </WorkspaceGlyph>
  );
}

function starterTone(title) {
  const text = title.toLowerCase();
  if (/join|invite/.test(text)) return 'bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300';
  if (/task|deadline|deliverable/.test(text)) return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300';
  if (/meeting|schedule/.test(text)) return 'bg-sky-50 text-sky-600 dark:bg-sky-400/10 dark:text-sky-300';
  if (/idea|topic/.test(text)) return 'bg-orange-50 text-orange-600 dark:bg-orange-400/10 dark:text-orange-300';
  if (/group|team|member/.test(text)) return 'bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300';
  return 'bg-violet-50 text-violet-600 dark:bg-violet-400/10 dark:text-violet-300';
}

function StarterIcon({ title, size = 20 }) {
  const text = title.toLowerCase();
  const Icon = /join/.test(text) ? SolidKeyIcon : /invite|invitation/.test(text) ? SolidInvitationIcon : /task|deadline|deliverable|complete/.test(text) ? SolidTasksIcon : /meeting|schedule/.test(text) ? SolidVideoIcon : /idea|topic/.test(text) ? SolidIdeasIcon : /lookup|search/.test(text) ? SolidSearchIcon : /create|new/.test(text) && /project|workspace/.test(text) ? SolidProjectNewIcon : /group|team|member|student/.test(text) ? SolidGroupsIcon : /notification|activity/.test(text) ? SolidBellIcon : /profile/.test(text) ? SolidProfileIcon : /permission|settings/.test(text) ? SolidSettingsIcon : /overview/.test(text) ? SolidOverviewIcon : /project|workspace|submission|draft|review/.test(text) ? SolidProjectsIcon : FileText;
  return <Icon size={size} />;
}

function Mark({ size = 40, className = '' }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-white shadow-xs ring-1 ring-zinc-200 dark:bg-zinc-100 dark:ring-white/25 ${className}`}
    >
      <img
        src={CHATBOT_LOGO_SRC}
        alt=""
        draggable={false}
        className="h-full w-full select-none object-contain p-[3px]"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
          e.currentTarget.parentElement.style.background =
            'linear-gradient(135deg, #7c3aed, #4c1d95)';
        }}
      />
    </span>
  );
}

function IconButton({ className = '', ...props }) {
  return (
    <button
      type="button"
      className={`grid h-8 w-8 place-items-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 sm:h-9 sm:w-9 dark:text-zinc-300 dark:hover:bg-[#2d2d33] dark:hover:text-white dark:focus-visible:outline-violet-400 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}

const composerReset = `
.rf-chat-glyph { grid-template:100% / 100%; pointer-events:none; }
.rf-chat-glyph-source,.rf-chat-glyph-mask,.rf-chat-glyph-fallback { grid-area:1 / 1; width:100%; height:100%; pointer-events:none; }
.rf-chat-glyph-source { opacity:0; object-fit:contain; }
.rf-chat-glyph-mask { background:currentColor; -webkit-mask:var(--rf-workspace-icon-url) center / contain no-repeat; mask:var(--rf-workspace-icon-url) center / contain no-repeat; }
@supports not ((mask-image: url("x")) or (-webkit-mask-image: url("x"))) { .rf-chat-glyph-mask {display:none;} .rf-chat-glyph[data-ready="true"] > .rf-chat-glyph-source {opacity:1;} .dark .rf-chat-glyph[data-ready="true"] > .rf-chat-glyph-source {filter:grayscale(1) brightness(2.1);} }

  .rf-ai-panel {
    transition: opacity 220ms ease, transform 280ms cubic-bezier(.22,1,.36,1), visibility 280ms;
    transform: translate3d(0, 14px, 0) scale(.985);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
  }
  .rf-ai-panel[data-open="true"] {
    transform: translate3d(0, 0, 0) scale(1);
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transition: opacity 220ms ease, transform 280ms cubic-bezier(.22,1,.36,1), visibility 0s;
  }
  @media (min-width: 1024px) {
    .rf-ai-panel { transform: translate3d(0, 8px, 0) scale(.97); }
    .rf-ai-panel[data-open="true"] { transform: translate3d(0,0,0) scale(1); }
  }
  @media (prefers-reduced-motion: reduce) {
    .rf-ai-panel, .rf-ai-panel[data-open="true"] { transition: none; transform: none; }
  }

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

function WorkingRing({ active, compact = false }) {
  if (!active) return null;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 44 44"
      className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 overflow-visible"
      style={{ width: compact ? '100%' : 'calc(100% + 8px)', height: compact ? '100%' : 'calc(100% + 8px)' }}
    >
      <circle cx="22" cy="22" r="20" fill="none" strokeWidth="2" className="stroke-violet-200 dark:stroke-violet-900" />
      <circle
        cx="22"
        cy="22"
        r="20"
        fill="none"
        strokeWidth="2.6"
        strokeDasharray="31 95"
        strokeLinecap="round"
        className="origin-center animate-spin stroke-violet-600 motion-reduce:animate-none dark:stroke-violet-400"
      />
    </svg>
  );
}

function UnreadDot({ active, review, compact = false }) {
  if (!active) return null;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className={`pointer-events-none absolute right-0 top-0 z-20 ${review ? 'text-amber-500' : 'text-violet-500'}`}
      style={{ width: compact ? 10 : 14, height: compact ? 10 : 14 }}
    >
      <circle cx="6" cy="6" r="5" fill="currentColor" stroke="white" strokeWidth="1.5" className="dark:stroke-zinc-900" />
    </svg>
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
      className="absolute right-full top-1/2 z-10 mr-3 flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-zinc-200/90 bg-white px-3.5 py-2 text-[12px] font-medium leading-none text-zinc-700 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.16)] dark:border-zinc-700 dark:bg-[#242429] dark:text-zinc-100"
    >
      <Smile size={13} strokeWidth={1.9} className="text-violet-600 dark:text-violet-400" />
      <span>{text}</span>
      <span className="h-2 w-px animate-pulse bg-zinc-400 motion-reduce:animate-none" />
    </span>
  );
}

function CompletionBubble({ title, status = 'ready', mobile = false }) {
  if (!title) return null;
  const position = mobile
    ? 'bottom-[calc(100%_+_10px)] right-0'
    : 'right-full top-1/2 mr-3 -translate-y-1/2';
  const dot = status === 'review' ? 'text-amber-500' : status === 'working' ? 'text-violet-500' : 'text-emerald-500';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 flex max-w-[min(240px,80vw)] items-center gap-2 whitespace-nowrap rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium leading-none text-zinc-800 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 ${position}`}
    >
      <svg
        viewBox="0 0 12 12"
        className={`h-3 w-3 shrink-0 ${dot} ${status === 'working' ? 'animate-pulse motion-reduce:animate-none' : ''}`}
      >
        <circle cx="6" cy="6" r="4" fill="currentColor" />
      </svg>
      {title}
    </div>
  );
}

function groupChoiceNumber(message) {
  const text = message.toLowerCase().trim().replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966));
  const number = text.match(/^(?:(?:please|open|join|import|option|number|group|kro|karo|kholo|select|ओपन|जॉइन|करो|खोलो|नंबर|ऑप्शन|ग्रुप)\s+)*([0-9]+)(?:\s+(?:open|kro|karo|kholo|करो|खोलो|ओपन|वाला))*[.!?।]?$/u);
  if (number) return Number(number[1]);
  const word = text.match(/^(?:(?:open|option|number|ओपन|नंबर|ऑप्शन)\s+)?(one|two|three|four|five|six|seven|eight|एक|दो|तीन|चार|पाँच|छह|सात|आठ)(?:\s+(?:खोलो|करो))?[.!?।]?$/u);
  const labels = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ'];
  return word ? labels.indexOf(word[1]) % 8 + 1 : null;
}

function requestGroupForm(groupId, operation, snapshot) {
  let response;
  window.dispatchEvent(
    new CustomEvent('researchflow:group-submit', {
      detail: { groupId, operation, snapshot, respond: (value) => { response = value; } },
    }),
  );
  return response || { error: 'Open the editable Group Submit page and try again.' };
}

export default function ResearchFlowChat({ workspace, mobileNav = false, dockOnDesktop = false }) {
  const panelId = useId();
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
  const copyTimeout = useRef(null);
  const [suggestionCycle, setSuggestionCycle] = useState(-1);
  const [refreshingStarters, setRefreshingStarters] = useState(false);
  const starterRefreshTimer = useRef(null);
  useEffect(() => () => window.clearTimeout(starterRefreshTimer.current), []);
  const refreshStarters = useCallback(() => {
    if (starterRefreshTimer.current !== null) return;
    setRefreshingStarters(true);
    starterRefreshTimer.current = window.setTimeout(() => {
      starterRefreshTimer.current = null;
      setSuggestionCycle((cycle) => Math.max(0, cycle) + 1);
      setRefreshingStarters(false);
    }, 420);
  }, []);
  const openRef = useRef(false);
  const [completion, setCompletion] = useState('');
  const [hasUnreadResult, setHasUnreadResult] = useState(false);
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
  const [uiPlan, setUiPlan] = useState(null);
  const [applyingUiPlan, setApplyingUiPlan] = useState(false);
  const uiPlanInFlight = useRef(false);
  const workflowRef = useRef(null);
  const [workflowMode, setWorkflowMode] = useState(() => {
    try { return sessionStorage.getItem('rf.uiWorkflow') === 'on'; } catch { return false; }
  });
  const [shareDraftValues, setShareDraftValues] = useState(false);
  useEffect(() => {
    try { sessionStorage.setItem('rf.uiWorkflow', workflowMode ? 'on' : 'off'); } catch { /* storage unavailable */ }
  }, [workflowMode]);
  const [workflowStatus, setWorkflowStatus] = useState('');
  const stopWorkflow = useCallback((announce = true) => {
    const job = workflowRef.current;
    if (!job) return;
    workflowRef.current = null;
    job.controller.abort();
    uiPlanInFlight.current = false;
    setUiPlan(null);
    setApplyingUiPlan(false);
    setWorkflowStatus('');
    if (announce) {
      setMessages((previous) => [...previous, {
        role: 'assistant',
        content: 'Workflow stopped. Previously applied changes have not been undone.',
      }]);
      if (!openRef.current) {
        setCompletion('Workflow stopped');
        setHasUnreadResult(true);
      }
    }
  }, []);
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
    workflowRef.current?.controller.abort();
    workflowRef.current = null;
    if (copyTimeout.current) window.clearTimeout(copyTimeout.current);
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
    const timer = window.setTimeout(() => composer.current?.focus({ preventScroll: true }), 290);
    return () => window.clearTimeout(timer);
  }, [open, expanded]);

  useEffect(() => {
    if (!open || !isMobileViewport()) return undefined;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !window.visualViewport) return undefined;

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
  }, [open]);

  useLayoutEffect(() => {
    const node = transcript.current;
    if (!node || !open) return;
    if (!messages.length) { node.scrollTop = 0; return; }
    const last = node.querySelector('[data-rf-last-message="true"]');
    const lastIsAssistant = messages[messages.length - 1]?.role === 'assistant';

    if (!busy && lastIsAssistant && last && last.offsetHeight > node.clientHeight - 32) {
      const top = last.getBoundingClientRect().top - node.getBoundingClientRect().top + node.scrollTop;
      node.scrollTop = Math.max(0, top - 12);
      return;
    }
    node.scrollTop = node.scrollHeight;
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

  // Auto-close chat on ANY route/page change in mobile view (< 1024px)
  useLayoutEffect(() => {
    const previous = latestLocation.current;
    latestLocation.current = { key: locationKey, pathname, search };
    if (previous.key === locationKey && previous.pathname === pathname && previous.search === search) return;

    assistantDestination.current = null;
    if (previous.pathname === pathname && previous.search === search) return;

    setSubmitReview(null);
    setUiPlan(null);
    if (workflowRef.current && !uiPlanInFlight.current) stopWorkflow();

    if (openRef.current && isMobileViewport()) {
      close({ restoreFocus: false });
    }
  }, [close, locationKey, pathname, search, stopWorkflow]);

  // Also listen for explicit close-mobile-chat events dispatched by AppLayout
  useEffect(() => {
    const onCloseMobileChat = () => {
      if (openRef.current && isMobileViewport()) {
        close({ restoreFocus: false });
      }
    };
    window.addEventListener('rf:close-mobile-chat', onCloseMobileChat);
    return () => window.removeEventListener('rf:close-mobile-chat', onCloseMobileChat);
  }, [close]);

  // Close on mobile dock/link/button navigation clicks
  useEffect(() => {
    if (!open || !isMobileViewport()) return undefined;

    function handleDockClick(event) {
      if (
        !event.isTrusted ||
        !(event.target instanceof Element) ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      ) return;

      const control = event.target.closest('a[href], button, [role="button"], [data-rf-chat-dismiss]');
      if (!control || control === mobileLauncher.current || control === launcher.current || control.matches(':disabled, [aria-disabled="true"]')) return;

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
  }, [close, open]);

  useEffect(() => {
    function handleManualInteraction(event) {
      if (!workflowRef.current || !event.isTrusted || !(event.target instanceof Element)) return;
      if (event.target.closest('[data-rf-chat-ui]')) return;
      if (
        event.type === 'input' ||
        event.target.closest(
          'a[href], button, input, select, textarea, [contenteditable="true"], [role="button"], [role="link"], [role="option"], [role="checkbox"], [role="radio"], [role="tab"]',
        )
      ) stopWorkflow();
    }
    function handleBack() { if (workflowRef.current) stopWorkflow(); }
    document.addEventListener('pointerdown', handleManualInteraction, true);
    document.addEventListener('input', handleManualInteraction, true);
    document.addEventListener('click', handleManualInteraction, true);
    window.addEventListener('popstate', handleBack);
    return () => {
      document.removeEventListener('pointerdown', handleManualInteraction, true);
      document.removeEventListener('input', handleManualInteraction, true);
      document.removeEventListener('click', handleManualInteraction, true);
      window.removeEventListener('popstate', handleBack);
    };
  }, [stopWorkflow]);

  function navigateFromChat(to, options) {
    const target = new URL(to, window.location.origin);
    const current = latestLocation.current;
    assistantDestination.current = target.pathname !== current.pathname || target.search !== current.search
      ? target
      : null;
    if (openRef.current && isMobileViewport() && (target.pathname !== current.pathname || target.search !== current.search)) {
      close({ restoreFocus: false });
    }
    navigate(to, options);
  }

  function announceCompletion(title) {
    if (!openRef.current) {
      setCompletion(title);
      setHasUnreadResult(true);
    }
  }

  async function copyMessage(text, index) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(String(text ?? ''));
      setCopiedIndex(index);
      if (copyTimeout.current) window.clearTimeout(copyTimeout.current);
      copyTimeout.current = window.setTimeout(() => {
        setCopiedIndex((current) => (current === index ? null : current));
      }, 1800);
    } catch {
      setError('Could not copy to clipboard. You can select and copy the message manually.');
    }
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
    if (groupSubmitInFlight.current || deleteInFlight.current || uiPlanInFlight.current) return;
    stopWorkflow(false);
    setUiPlan(null);
    if (copyTimeout.current) window.clearTimeout(copyTimeout.current);
    setCopiedIndex(null);
    setChoiceAllowsJoin(false);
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
    setHasUnreadResult(false);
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
        role: 'assistant',
        content: `Deleted “${deleteTarget.title}”.`,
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
      if (!openRef.current) {
        setCompletion('Response ready');
        setHasUnreadResult(true);
      }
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
        role: 'assistant',
        content: 'The submission could not be confirmed. Check its status before retrying.',
      }]);
    } finally {
      groupSubmitInFlight.current = false;
      setSubmittingGroup(false);
    }
  }

  const WORKFLOW_BATCH_LIMIT = 4;

  function finishWorkflow(job, message, { localOnly = false } = {}) {
    if (workflowRef.current !== job) return;
    workflowRef.current = null;
    job.controller.abort();
    uiPlanInFlight.current = false;
    setApplyingUiPlan(false);
    setUiPlan(null);
    setWorkflowStatus('');
    const summary = job.completed.length
      ? `\n\nVerified field changes: ${job.completed.filter((step) => step.result === 'field_verified').length}. Clicks dispatched: ${job.completed.filter((step) => step.result === 'click_dispatched').length}. Review the page for any server-side result.`
      : '';
    setMessages((previous) => [...previous, { role: 'assistant', content: message + summary, localOnly }]);
    announceCompletion('Workflow result ready');
  }

  async function nextWorkflowBatch(job, context = null) {
    if (workflowRef.current !== job || job.controller.signal.aborted) return;
    if (job.batches >= WORKFLOW_BATCH_LIMIT) {
      finishWorkflow(job, 'Workflow reached its four-batch limit. Check the page and ask me to continue the remaining steps.');
      return;
    }
    uiPlanInFlight.current = true;
    setApplyingUiPlan(true);
    setWorkflowStatus(`Planning batch ${job.batches + 1} of ${WORKFLOW_BATCH_LIMIT}…`);
    try {
      const current = context || captureWorkspaceUi({ shareDraftValues: job.shareDraftValues });
      if (!current?.snapshot.controls.length) throw new Error('No verified controls are available on this page.');
      job.batches++;
      const route = current.snapshot.path.split('/')[2] || 'workspace';
      const result = await api.askWorkspaceAssistant({
        page: ['dashboard', 'groups', 'projects', 'meetings', 'tasks', 'notifications'].includes(route) ? route : 'workspace',
        locale: DEVANAGARI.test(job.goal) ? 'hi' : 'en',
        messages: [{ role: 'user', content: job.goal }],
        uiContext: current.snapshot,
        uiWorkflow: { goal: job.goal, completed: job.completed },
      }, job.controller.signal);
      if (workflowRef.current !== job || job.controller.signal.aborted) return;
      setMode(result.mode);
      if (!result.action) {
        finishWorkflow(job, result.reply || 'No further verified actions were available.');
        return;
      }
      if (result.action.type === 'workspace_read') {
        setWorkflowStatus('Reading workspace data…');
        const text = await runWorkspaceRead(result.action, {
          api,
          queryClient,
          workspace,
          currentProjectId: routeProjectId || lastProjectId.current,
          signal: job.controller.signal,
        });
        if (workflowRef.current === job && !job.controller.signal.aborted) finishWorkflow(job, text, { localOnly: true });
        return;
      }
      if (result.action.type !== 'ui_action') throw new Error('The server returned an unsupported workflow action. Update the server files.');
      if (uiFormState(current) !== uiFormState(captureWorkspaceUi({ shareDraftValues: job.shareDraftValues }))) throw new Error('The page changed while planning. Ask again.');
      const action = result.action;
      const preview = describeUiPlan(current, action);
      const signature = JSON.stringify([uiFormState(current), preview.map(({ kind, label, value }) => [kind, label, value])]);
      if (job.seen.has(signature)) throw new Error('Repeated action detected. I stopped instead of retrying.');
      const plan = { context: current, action, preview, job, signature };
      if (canAutoApply(current, action) && job.approvedOnce && !job.forceReview) {
        await applyWorkflowBatch(plan);
      } else {
        uiPlanInFlight.current = false;
        setApplyingUiPlan(false);
        job.forceReview = false;
        setUiPlan(plan);
        setWorkflowStatus(`Batch ${job.batches} of ${WORKFLOW_BATCH_LIMIT} · Review required`);
      }
    } catch (error) {
      if (workflowRef.current === job) finishWorkflow(job, error.message || 'The workflow could not continue safely.');
    }
  }

  async function applyWorkflowBatch(plan) {
    const { job, context, action, preview, signature } = plan;
    if (workflowRef.current !== job || job.controller.signal.aborted) return;
    uiPlanInFlight.current = true;
    setApplyingUiPlan(true);
    setUiPlan(null);
    setWorkflowStatus(`Applying batch ${job.batches}…`);
    job.seen.add(signature);
    try {
      const terminal = isTerminalClick(context, action);
      let clickBaseline = null;
      const result = await executeUiPlan(context, action, {
        signal: job.controller.signal,
        beforeClick: () => { clickBaseline = captureWorkspaceUi({ shareDraftValues: job.shareDraftValues }); },
      });
      if (workflowRef.current !== job) return;
      job.completed.push(...preview.slice(0, result.completed).map((step) => ({
        kind: step.kind,
        label: step.label,
        path: context.snapshot.path,
        result: step.kind === 'click' ? 'click_dispatched' : 'field_verified',
      })));
      if (result.error) {
        finishWorkflow(job, `Stopped after ${result.completed} of ${result.total} actions in this batch: ${result.error}`);
        return;
      }
      if (terminal) {
        finishWorkflow(job, 'The approved sensitive or submit button was clicked. Check the page and complete any native confirmation manually.');
        return;
      }
      let updated = null;
      if (result.clicked) {
        setWorkflowStatus('Checking navigation and form validation…');
        const baseline = clickBaseline || context;
        updated = await waitForUiChange(baseline, job.controller.signal, {
          shareDraftValues: job.shareDraftValues,
          includeFormState: true,
        });
        if (workflowRef.current !== job) return;
        const latest = updated || captureWorkspaceUi({ shareDraftValues: job.shareDraftValues });
        const changedPage = uiStructure(baseline) !== uiStructure(latest);
        const blocked = !changedPage && hasVisibleValidation(latest);
        if (blocked) {
          const recoveryKey = uiFormState(latest);
          if (job.recovered.has(recoveryKey)) {
            finishWorkflow(job, 'Validation is still blocking this form. Please review the remaining errors.');
            return;
          }
          job.recovered.add(recoveryKey);
          job.forceReview = true;
          setWorkflowStatus('Form validation blocked the action. Planning a correction…');
          await nextWorkflowBatch(job, latest);
          return;
        }
        if (!updated || !changedPage) {
          finishWorkflow(job, 'The button was clicked, but a new page or step could not be verified. Check the page before continuing.');
          return;
        }
      }
      if (!action.continue) {
        finishWorkflow(job, result.clicked ? 'The page or controls changed after the approved click. Review the new page.' : 'The planned page actions are applied. Review the result before saving or submitting.');
        return;
      }
      await nextWorkflowBatch(job, updated);
    } catch (error) {
      if (workflowRef.current === job) finishWorkflow(job, error.message || 'The workflow stopped safely.');
    }
  }

  function startWorkflow(goal) {
    stopWorkflow(false);
    stopReply();
    setReadyAction(null);
    setSubmitReview(null);
    setDeleteTarget(null);
    setGroupChoices([]);
    setProjectChoiceGroup(null);
    setError('');
    setVoiceError('');
    setInput('');
    setMessages((previous) => [...previous, { role: 'user', content: goal }]);
    const job = {
      goal,
      completed: [],
      batches: 0,
      seen: new Set(),
      recovered: new Set(),
      controller: new AbortController(),
      approvedOnce: false,
      shareDraftValues,
    };
    workflowRef.current = job;
    void nextWorkflowBatch(job);
  }

  async function applyCurrentUiPlan() {
    if (!uiPlan || uiPlanInFlight.current || pending.current || groupSubmitInFlight.current || deleteInFlight.current) return;

    const current = uiPlan;
    if (current.job) {
      current.job.approvedOnce = true;
      await applyWorkflowBatch(current);
      return;
    }
    setUiPlan(null);
    uiPlanInFlight.current = true;
    setApplyingUiPlan(true);
    setError('');

    try {
      const result = await executeUiPlan(current.context, current.action);
      const content = result.error
        ? `Stopped after ${result.completed} of ${result.total} actions: ${result.error}`
        : result.clicked
          ? `Applied ${result.completed} approved UI action(s). The button was clicked; check the page for its result or any confirmation dialog. I have not assumed that a save or deletion succeeded.`
          : `Applied ${result.completed} approved field change(s). Review the form before saving.`;
      setMessages((previous) => [...previous, { role: 'assistant', content }]);
      announceCompletion(result.error ? 'Page action stopped' : 'Page action completed');
    } catch (error) {
      setMessages((previous) => [...previous, {
        role: 'assistant',
        content: error.message || 'The page changed. Ask again.',
      }]);
      announceCompletion('Page action stopped');
    } finally {
      uiPlanInFlight.current = false;
      setApplyingUiPlan(false);
    }
  }

  async function send(question) {
    const content = question.trim();
    if (!content || uiPlanInFlight.current || groupSubmitInFlight.current || deleteInFlight.current || pending.current || voiceSession.current || recorder.current || transcribing) return;
    if (workflowMode) {
      startWorkflow(content);
      return;
    }
    stopWorkflow(false);
    setUiPlan(null);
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
    setHasUnreadResult(false);
    setReadyAction(null);

    function navigateFromReply(to, options, label = 'Open result') {
      if (latestLocation.current.key !== requestLocationKey) {
        setReadyAction({ to, options, label });
        return false;
      }

      navigateFromChat(to, options);
      return true;
    }

    const history = [...messages.slice(-8), { role: 'user', content }];

    // Handle explicit page-navigation requests reliably across English, Hinglish, and Hindi
    const explicitNav = !selected && !projectChoiceGroup
      ? resolveNavigationIntent(content, workspace)
      : null;
    if (explicitNav) {
      setError('');
      setInput('');
      setGroupChoices([]);
      setProjectChoiceGroup(null);
      setMessages([
        ...history,
        {
          role: 'assistant',
          content: DEVANAGARI.test(content)
            ? `${explicitNav.label} पेज खोला जा रहा है…`
            : `Opening ${explicitNav.label}…`,
        },
      ]);
      navigateFromChat(explicitNav.route);
      announceCompletion(`Opened ${explicitNav.label}`);
      return;
    }

    const controller = new AbortController();
    pending.current = controller;
    let uiContext = null;
    try { uiContext = captureWorkspaceUi(); } catch { /* Keep ordinary chat available. */ }
    setBusy(true);
    setError('');
    setInput('');
    setMessages(history);

    try {
      const result = await api.askWorkspaceAssistant({
        page,
        locale: DEVANAGARI.test(content) ? 'hi' : 'en',
        messages: history.map((message) => ({
          role: message.role,
          content: message.localOnly
            ? 'Workspace records were displayed locally; request the required data again if needed.'
            : String(message.content).slice(0, 2000),
        })),
        uiContext: uiContext?.snapshot,
        currentGroupId: workspace === 'student'
          ? (selected && projectChoiceGroup ? projectChoiceGroup : currentGroupId)
          : undefined,
        selectedGroupId: projectChoiceGroup ? undefined : selected?.id,
        selectedSubmissionProjectId: projectChoiceGroup ? selected?.id : undefined,
        currentProjectId: workspace === 'student' ? routeProjectId || lastProjectId.current || undefined : undefined,
      }, controller.signal);
      if (controller.signal.aborted) return;
      setMode(result.mode);
      let reply = result.reply;

      const action = result.action;
      if (action?.type === 'workspace_read') {
        try {
          const text = await runWorkspaceRead(action, {
            api,
            queryClient,
            workspace,
            currentProjectId: routeProjectId || lastProjectId.current,
            signal: controller.signal,
          });
          if (!controller.signal.aborted) {
            setMessages([...history, { role: 'assistant', content: text, localOnly: true }]);
            announceCompletion('Response ready');
          }
        } catch (readError) {
          if (!controller.signal.aborted) {
            setMessages([...history, { role: 'assistant', content: readError.message || 'Could not confirm workspace data.' }]);
            announceCompletion('Could not complete');
          }
        }
        return;
      }
      if (action?.type === 'ui_action') {
        if (latestLocation.current.key !== requestLocationKey) {
          reply = 'The page changed while I was preparing your request. Ask again on the current page.';
        } else {
          try {
            const preview = describeUiPlan(uiContext, action);
            setUiPlan({ context: uiContext, action, preview });
            reply = 'I prepared the following page actions. Review them before applying.';
          } catch (planError) {
            reply = planError.message || 'The requested controls are no longer available.';
          }
        }
      }
      if (action?.type === 'student_group_choices' || action?.type === 'student_submission_project_choices') {
        setGroupChoices(Array.isArray(action.options) ? action.options : []);
        setChoiceAllowsJoin(Boolean(action.allowJoin));
        setProjectChoiceGroup(action.type === 'student_submission_project_choices' ? action.groupId : null);
      } else {
        setGroupChoices([]);
        setChoiceAllowsJoin(false);
        setProjectChoiceGroup(null);
      }
      if (
        action?.type === 'student_group_result' &&
        workspace === 'student' &&
        /^[a-f\d-]{36}$/i.test(action.groupId)
      ) {
        const to = `/app/groups/${encodeURIComponent(action.groupId)}`;
        if (action.refreshGroup) {
          void queryClient.invalidateQueries({ queryKey: ['group', action.groupId] });
          void queryClient.invalidateQueries({ queryKey: ['student-groups'] });
        }

        const sameGroup = currentGroupId === action.groupId && latestLocation.current.key === requestLocationKey;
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
          navigateFromReply(
            target,
            action.draft
              ? { state: { assistantSubmissionDraft: action.draft, assistantPrepareAfterDraft: action.prepareAfterDraft } }
              : undefined,
          );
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
            try {
              const response = await queryClient.fetchQuery(workspaceProjectQuery(api, projectId));
              if (controller.signal.aborted) return;
              const access = classifyProjectWorkspace(response?.project);
              if (access === 'draft') {
                reply = 'This is a draft project. Complete setup and finalize or submit it before opening its workspace.';
              } else if (access !== 'available') {
                reply = 'I could not verify that this project is finalized. Its workspace was not opened.';
              } else if (target !== pathname + search) {
                navigateFromReply(target);
              }
            } catch {
              if (controller.signal.aborted) return;
              reply = 'I could not verify the project status. Its workspace was not opened.';
            }
          }
        }
      }
      if (action?.type === 'navigate') {
        const routes = workspaceRoutes[workspace];
        if (routes && Object.hasOwn(routes, action.destination)) navigateFromReply(routes[action.destination]);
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
      if (pending.current === controller) {
        pending.current = null;
      }
      if (!controller.signal.aborted) {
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

  const desktopSizeClasses = expanded
    ? 'lg:h-[min(46rem,calc(100dvh_-_7rem))] lg:w-[40rem]'
    : 'lg:h-[min(40rem,calc(100dvh_-_7rem))] lg:w-[32rem]';

  const panelPosition = `fixed inset-x-3 bottom-[var(--rf-chat-bottom)] max-h-[calc(100dvh_-_var(--rf-chat-bottom)_-_1rem)] h-[min(80dvh,38rem,calc(100dvh_-_var(--rf-chat-bottom)_-_1rem))] w-auto origin-bottom sm:inset-x-auto sm:right-5 sm:w-[min(30rem,calc(100vw_-_2rem))] lg:absolute lg:bottom-[4.5rem] lg:right-0 lg:max-h-none lg:origin-bottom-right ${desktopSizeClasses}`;

  function toggleOpen() {
    if (open) {
      close();
      return;
    }

    setCompletion('');
    setHasUnreadResult(false);
    openRef.current = true;
    setOpen(true);
  }

  const working = busy || transcribing || deletingProject || submittingGroup || applyingUiPlan;
  const reviewPending = Boolean(uiPlan || submitReview || deleteTarget);
  const visibleCompletion = !open ? (
    working ? 'Working in background…'
      : reviewPending ? 'Review required'
        : completion
  ) : '';
  const noticeStatus = working ? 'working' : reviewPending ? 'review' : 'ready';
  const showUnread = !open && !working && (hasUnreadResult || reviewPending);
  const launcherLabel = `${open ? 'Minimize' : 'Open'} ResearchFlow AI${visibleCompletion ? `, ${visibleCompletion}` : showUnread ? ', unread response' : ''}`;

  const hints = launcherHints[workspace] || launcherHints.student;
  const showHint = !open && !working && !visibleCompletion && !showUnread;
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
      data-rf-chat-ui
      type="button"
      aria-label={launcherLabel}
      aria-expanded={open}
      aria-controls={panelId}
      onClick={toggleOpen}
      className={`group relative flex min-h-[3.5rem] min-w-[3.5rem] shrink-0 touch-manipulation flex-col items-center justify-center gap-1 rounded-full px-2 pb-1.5 pt-1 text-[11px] font-medium leading-none transition-[background-color,color,box-shadow] duration-200 ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 ${dockOnDesktop ? '' : 'lg:hidden'} ${
        open
          ? 'bg-zinc-100 text-zinc-950 dark:bg-[#2a2a30] dark:text-white'
          : 'text-zinc-600 dark:text-zinc-200'
      }`}
    >
      <div className="pointer-events-none absolute inset-0 overflow-visible">
        <CompletionBubble title={visibleCompletion} status={noticeStatus} mobile />
      </div>
      <div className="relative grid shrink-0 place-items-center rounded-full border border-zinc-200 bg-white dark:border-white/25" style={{ width: 38, height: 38, overflow: 'visible' }}>
        <img
          src={CHATBOT_LOGO_SRC}
          alt=""
          draggable={false}
          className="h-full w-full select-none rounded-full object-contain p-[2px]"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            e.currentTarget.parentElement.style.background =
              'linear-gradient(135deg, #7c3aed, #4c1d95)';
          }}
        />
        <WorkingRing active={working} compact />
        <UnreadDot active={showUnread} review={reviewPending} compact />
      </div>
      <span className="leading-none">AI</span>
    </button>
  );

  const panel = createPortal(
    <div
      data-rf-chat-ui
      className={mobileNav
        ? 'z-[60] lg:fixed lg:bottom-6 lg:right-5'
        : 'fixed bottom-[calc(4.35rem+env(safe-area-inset-bottom))] right-3 z-[60] sm:right-5 lg:bottom-6'}
      style={{
        '--rf-chat-bottom': keyboardInset
          ? `calc(${keyboardInset}px + 0.5rem)`
          : mobileNav
            ? 'calc(5.25rem + env(safe-area-inset-bottom))'
            : 'calc(4.35rem + env(safe-area-inset-bottom))',
      }}
    >
      <span role="status" aria-live="polite" className="sr-only">
        {visibleCompletion}
      </span>
      <style>{composerReset}</style>

      <div
        aria-hidden="true"
        onClick={() => close()}
        className={`fixed inset-0 z-[55] bg-black/45 transition-opacity duration-200 lg:hidden ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <section
        id={panelId}
        role="dialog"
        aria-label="ResearchFlow AI"
        aria-hidden={!open}
        data-open={open}
        onKeyDown={(event) => { if (event.key === 'Escape') close(); }}
        className={`${panelPosition} z-[60] isolate flex flex-col overflow-hidden rounded-[28px] border border-zinc-200/90 bg-white text-zinc-900 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.28)] rf-ai-panel sm:rounded-[30px] dark:border-[#34343c] dark:bg-[#19191d] dark:text-zinc-100 dark:shadow-[0_28px_70px_-14px_rgba(0,0,0,0.75)]`}
      >
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-zinc-200/80 bg-white px-3.5 py-2.5 sm:gap-3 sm:px-4 sm:py-3.5 dark:border-zinc-800 dark:bg-[#19191d]">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Mark size={34} className="sm:h-[38px] sm:w-[38px]" />
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <h2 className="truncate text-[14px] font-semibold leading-5 tracking-[-0.01em] text-zinc-900 sm:text-[15px] dark:text-white">
                  ResearchFlow AI
                </h2>
                <span className="hidden shrink-0 items-center rounded-full border border-zinc-200/80 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 sm:inline-flex dark:border-zinc-700/80 dark:bg-[#25252b] dark:text-zinc-200">
                  {contextLabel}
                </span>
              </div>
              <p className="flex items-center gap-1.5 truncate text-[11px] font-medium text-zinc-500 sm:text-[12px] dark:text-zinc-300">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${working ? 'animate-pulse bg-amber-500' : 'bg-emerald-500'}`}
                />
                {working ? 'Processing request…' : reviewPending ? 'Waiting for your approval' : subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            {messages.length > 0 && (
              <IconButton
                aria-label="Start new chat"
                title="New conversation"
                onClick={resetChat}
                disabled={submittingGroup || deletingProject || applyingUiPlan}
              >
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
            <IconButton aria-label="Minimize assistant" title="Minimize (keeps AI running)" onClick={() => close()}>
              <SolidCloseIcon size={16} className="sm:h-[17px] sm:w-[17px]" />
            </IconButton>
          </div>
        </header>

        <div
          ref={transcript}
          role="log"
          aria-label="Chat messages"
          aria-live="polite"
          aria-relevant="additions text"
          className="min-h-0 flex-1 space-y-3.5 overflow-x-hidden overflow-y-auto overscroll-contain px-3.5 py-3.5 [scrollbar-width:thin] sm:space-y-4 sm:px-4 sm:py-4 dark:bg-[#19191d]"
        >
          {messages.length === 0 && (
            <div className="flex flex-col gap-3 px-0.5 py-0 sm:gap-5 sm:py-2">
              <div className="flex flex-col items-center gap-0 bg-transparent px-2 py-3 text-center sm:py-3">
                <Mark size={38} />
                <div className="min-w-0"><h2 className="mt-2 text-base sm:mt-3 sm:text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">How can I help?</h2>
                <p className="mx-auto mt-1 max-w-[260px] text-xs leading-5 text-zinc-500 dark:text-zinc-400">Manage your research, projects and tasks.</p></div>
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Quick actions</h3>
                  <button
                    type="button"
                    onClick={refreshStarters}
                    disabled={refreshingStarters}
                    aria-label="Refresh suggested actions"
                    aria-busy={refreshingStarters}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 text-zinc-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 dark:text-zinc-400"
                  >
                    <RunningRabbit size={26} running={refreshingStarters} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {starters.map((item) => (
                    <button key={item.prompt} type="button" onClick={() => send(item.prompt)} disabled={busy || listening || transcribing || submittingGroup || deletingProject || applyingUiPlan} className="relative flex min-w-0 items-center gap-2 rounded-[22px] sm:flex-col sm:items-start sm:gap-1.5 !border-0 !shadow-none bg-zinc-50 p-2.5 sm:p-3 text-left touch-manipulation focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 disabled:opacity-50 dark:bg-[#222228] sm:rounded-[34px]">
                      <span className={`grid h-8 w-8 sm:h-9 sm:w-9 shrink-0 place-items-center rounded-full ${starterTone(item.title)}`}><StarterIcon title={item.title} size={20} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-xs font-semibold leading-4 text-zinc-900 dark:text-zinc-100">{item.title}</p>
                        <p className="mt-0.5 hidden sm:block break-words text-[11px] leading-4 text-zinc-500 dark:text-zinc-400">{item.detail}</p>
                      </div>
                      <ArrowUpRight size={13} className="hidden sm:block absolute right-3 top-3 shrink-0 text-zinc-400" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {messages.map(({ role, content }, index) => {
            const isUser = role === 'user';
            const copied = copiedIndex === index;
            const copyLabel = copied ? 'Copied' : isUser ? 'Copy your message' : 'Copy response';
            const copyButton = (
              <button
                type="button"
                onClick={() => copyMessage(content, index)}
                aria-label={copyLabel}
                title={copyLabel}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 active:scale-95 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={13.5} />}
              </button>
            );

            return (
              <article
                key={index}
                data-rf-last-message={index === messages.length - 1 ? 'true' : undefined}
                aria-label={isUser ? 'You' : 'ResearchFlow AI'}
                className={`group flex min-w-0 flex-col ${isUser ? 'items-end' : 'w-full items-start'}`}
              >
                {isUser ? (
                  <div className="flex max-w-[90%] min-w-0 flex-row-reverse items-end gap-1.5">
                    <p className="min-w-0 whitespace-pre-wrap break-words rounded-[22px] rounded-br-md bg-zinc-900 px-4 py-2.5 text-[13px] leading-6 text-white shadow-xs dark:bg-[#32323a] dark:text-white">
                      {content}
                    </p>
                    <div className="transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                      {copyButton}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mb-1.5 flex w-full min-w-0 items-center justify-between gap-2 px-0.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <Mark size={24} />
                        <span className="truncate text-[12px] font-semibold text-zinc-700 dark:text-zinc-200">
                          ResearchFlow AI
                        </span>
                      </div>
                      {copyButton}
                    </div>
                    <div className="w-full min-w-0 rounded-[22px] rounded-tl-md border border-zinc-200/80 bg-zinc-50/80 px-4 py-3 dark:border-zinc-800 dark:bg-[#222228]">
                      <MemoMarkdownText className="text-[13px] leading-6 text-zinc-800 dark:text-zinc-100">
                        {content}
                      </MemoMarkdownText>
                    </div>
                  </>
                )}
              </article>
            );
          })}

          {busy && (
            <div role="status" aria-live="polite" aria-label="Generating response" className="flex items-center gap-2 px-1 py-2">
              <div aria-hidden="true" className="grid h-9 w-11 shrink-0 place-items-center">
                <RunningRabbit size={34} running={true} />
              </div>
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Thinking…
              </span>
            </div>
          )}
        </div>

        {messages.length > 0 && !busy && (
          <section
            aria-label="Suggested follow-ups"
            className="shrink-0 border-t border-zinc-100 bg-zinc-50/60 px-3 py-1.5 dark:border-zinc-800 dark:bg-[#19191d]"
          >
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {starters.map((item) => (
                <button
                  key={item.prompt}
                  type="button"
                  onClick={() => send(item.prompt)}
                  disabled={listening || transcribing || deletingProject || submittingGroup || applyingUiPlan}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-zinc-200/90 bg-white px-3 py-1.5 text-[11.5px] font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-[#24242a] dark:text-zinc-200 dark:hover:bg-[#2e2e36]"
                >
                  <StarterIcon title={item.title} size={14} />
                  <span>{item.title}</span>
                  <ArrowUpRight size={11.5} className="text-zinc-400" />
                </button>
              ))}
            </div>
          </section>
        )}

        {uiPlan && !busy && (
          <section
            aria-label="Review proposed page actions"
            className="mx-3 mb-2 max-h-40 shrink-0 overflow-y-auto rounded-3xl border border-violet-200 bg-violet-50/70 p-3 dark:border-violet-800/60 dark:bg-violet-950/30 sm:mx-4"
          >
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Review page actions</p>
            <ol className="my-2 space-y-1.5 text-xs text-zinc-700 dark:text-zinc-200">
              {uiPlan.preview.map((step, index) => (
                <li key={step.id} className="flex items-start gap-2 break-words">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-violet-100 text-[10px] font-semibold text-violet-700 dark:bg-violet-900/60 dark:text-violet-200">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="font-medium">
                      {step.kind === 'click' ? 'Click' : step.kind === 'fill' ? 'Fill' : step.kind === 'select' ? 'Select' : 'Set'} {step.label}
                    </span>
                    {step.value !== undefined && (
                      <span className="block whitespace-pre-wrap break-words text-zinc-600 dark:text-zinc-300">
                        {step.value}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={applyCurrentUiPlan}
                disabled={applyingUiPlan || deletingProject || submittingGroup}
                className="rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-900"
              >
                {uiPlan.job ? 'Apply & continue' : 'Apply actions'}
              </button>
              <button
                type="button"
                onClick={() => (uiPlan.job ? stopWorkflow() : setUiPlan(null))}
                className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
              >
                Cancel
              </button>
            </div>
          </section>
        )}

        {readyAction && !busy && (
          <div className="mx-3 mb-2 sm:mx-4">
            <button
              type="button"
              onClick={openReadyAction}
              className="flex w-full items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#24242a] dark:text-white"
            >
              <span>{readyAction.label}</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        )}

        {groupChoices.length > 0 && (
          <section
            aria-label="Matching groups"
            className="mx-3 mb-2 max-h-36 shrink-0 space-y-1 overflow-y-auto rounded-3xl border border-zinc-200 bg-zinc-50/90 p-2 sm:mx-4 dark:border-zinc-800 dark:bg-[#222228]"
          >
            {groupChoices.map((group, index) => (
              <button
                key={group.id}
                type="button"
                disabled={busy || submittingGroup || deletingProject || applyingUiPlan}
                onClick={() => send(`${projectChoiceGroup ? 'Import' : choiceAllowsJoin ? 'Join' : 'Open'} ${index + 1}`)}
                className="flex w-full items-start gap-2.5 rounded-2xl px-3 py-2 text-left text-xs hover:bg-white disabled:opacity-50 dark:hover:bg-[#2c2c34]"
              >
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-zinc-200 text-[10.5px] font-semibold text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block break-words font-medium text-zinc-900 dark:text-white">
                    {projectChoiceGroup ? 'Import · ' : choiceAllowsJoin ? 'Join · ' : ''}{group.title}
                  </span>
                  {group.details && <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">{group.details}</span>}
                </span>
              </button>
            ))}
          </section>
        )}

        {submitReview && (
          <section
            aria-label="Confirm group submission"
            className="mx-3 mb-2 rounded-3xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs sm:mx-4 dark:border-zinc-800 dark:bg-[#222228]"
          >
            <p className="font-semibold text-zinc-900 dark:text-white">Submit to faculty?</p>
            <p className="mt-0.5 break-words text-zinc-600 dark:text-zinc-300">{submitReview.title}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={confirmGroupSubmission}
                disabled={submittingGroup}
                className="rounded-full bg-zinc-900 px-4 py-1.5 font-medium text-white dark:bg-white dark:text-zinc-900"
              >
                Yes, submit
              </button>
              <button
                type="button"
                onClick={() => setSubmitReview(null)}
                className="rounded-full border border-zinc-200 bg-white px-4 py-1.5 font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
              >
                No, keep editing
              </button>
            </div>
          </section>
        )}

        {deleteTarget && (
          <div className="mx-3 mb-2 rounded-3xl border border-red-200 bg-red-50/70 p-3.5 text-xs sm:mx-4 dark:border-red-900/60 dark:bg-red-950/30">
            <p className="font-medium text-red-950 dark:text-red-200">Delete “{deleteTarget.title}” permanently?</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={confirmProjectDelete}
                disabled={deletingProject}
                className="rounded-full bg-red-700 px-4 py-1.5 font-medium text-white disabled:opacity-50"
              >
                {deletingProject ? 'Deleting…' : 'Delete project'}
              </button>
              <button
                type="button"
                disabled={deletingProject}
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-zinc-200 bg-white px-4 py-1.5 font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <form
          className="shrink-0 space-y-1.5 border-t border-zinc-100 bg-white px-3 pb-2.5 pt-2 sm:px-4 sm:pb-4 sm:pt-3 dark:border-zinc-800 dark:bg-[#19191d]"
          onSubmit={(event) => { event.preventDefault(); send(input); }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={workflowMode}
              disabled={Boolean(workflowStatus) || busy || applyingUiPlan || uiPlan !== null}
              onClick={() => { if (workflowMode) setShareDraftValues(false); setWorkflowMode((value) => !value); }}
              className={`inline-flex min-h-8 items-center gap-2 rounded-full border-0 px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 disabled:opacity-50 ${
                workflowMode
                  ? 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
              }`}
            >
              <Sparkles size={13} /> Workflow <span aria-hidden="true" className={`relative inline-block h-5 w-9 shrink-0 rounded-full transition-colors ${workflowMode ? 'bg-violet-600' : 'bg-zinc-300 dark:bg-zinc-600'}`}><span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform duration-200 motion-reduce:transition-none ${workflowMode ? 'translate-x-4' : 'translate-x-0'}`} /></span>
            </button>
            {workflowStatus && (
              <button
                type="button"
                onClick={() => stopWorkflow()}
                className="flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-[11px] font-medium text-red-600 dark:border-red-900 dark:text-red-400"
              >
                <Square size={11} /> Stop
              </button>
            )}
          </div>
          {workflowMode && (
            <label className="flex items-center gap-2 px-1 text-[11px] text-zinc-500 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={shareDraftValues}
                disabled={Boolean(workflowStatus) || busy || applyingUiPlan}
                onChange={(event) => setShareDraftValues(event.target.checked)}
                className="h-3.5 w-3.5 rounded accent-violet-600"
              />
              <span>Share draft text with AI (Gemini)</span>
            </label>
          )}
          {workflowStatus && <p role="status" className="text-xs font-medium text-violet-700 dark:text-violet-300">{workflowStatus}</p>}
          {applyingUiPlan && !workflowStatus && <p role="status" className="text-xs text-zinc-500 dark:text-zinc-300">Applying approved page actions…</p>}
          {error && <p role="alert" className="break-words text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
          {voiceError && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{voiceError}</p>}
          {transcribing && <p role="status" className="text-xs font-medium text-zinc-500 dark:text-zinc-300">Converting your voice to text…</p>}
          {listening && (
            <p role="status" className="flex items-center gap-2 text-xs font-medium text-zinc-900 dark:text-zinc-200">
              <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-red-500 motion-reduce:animate-none" />
              {serverVoice || !SpeechRecognition ? 'Recording… Tap stop when finished.' : 'Listening… Tap stop when finished.'}
            </p>
          )}

          <div className="rf-ai-composer overflow-hidden rounded-[20px] border border-zinc-200 bg-white transition-[background-color,border-color,box-shadow] duration-150 focus-within:border-violet-400/70 focus-within:bg-white focus-within:ring-2 focus-within:ring-violet-500/10 dark:border-zinc-700/80 dark:bg-[#24242a] dark:focus-within:border-violet-400/60 dark:focus-within:bg-[#282830]">
            <textarea
              ref={composer}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={2000}
              rows={1}
              aria-label="Your message"
              placeholder="Ask anything…"
              disabled={busy || submittingGroup || deletingProject || applyingUiPlan}
              readOnly={listening || transcribing}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send(input);
                }
              }}
              className="block max-h-[148px] min-h-[2.25rem] w-full resize-none whitespace-pre-wrap px-4 pb-1 pt-3 text-[15px] leading-5 text-zinc-900 placeholder:text-zinc-400 sm:min-h-[2.85rem] sm:text-[13.5px] sm:leading-6 dark:text-white dark:placeholder:text-zinc-400"
            />
            <div className="flex items-center justify-between gap-2 px-2.5 pb-1.5 pt-1">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleDictation}
                  disabled={busy || transcribing || submittingGroup || deletingProject || applyingUiPlan || !voiceSupported}
                  aria-label={listening ? 'Stop voice input' : 'Start voice input'}
                  aria-pressed={listening}
                  title={voiceSupported ? 'Voice input' : 'Voice input is unavailable in this browser'}
                  className={`grid h-8 w-8 place-items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 disabled:opacity-35 sm:h-9 sm:w-9 ${
                    listening
                      ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400'
                      : 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-[#32323a] dark:hover:text-white'
                  }`}
                >
                  {listening ? <Square size={14} /> : <Mic size={16} />}
                </button>
                {voiceSupported && (
                  <select
                    aria-label="Voice input language"
                    value={voiceLanguage}
                    onChange={(event) => setVoiceLanguage(event.target.value)}
                    disabled={listening || busy || transcribing}
                    className="rounded-full bg-transparent px-2 py-1 text-[11.5px] font-medium text-zinc-500 outline-none hover:bg-zinc-200/50 hover:text-zinc-800 sm:text-[12px] dark:text-zinc-300 dark:hover:bg-[#32323a] dark:hover:text-white dark:[color-scheme:dark]"
                  >
                    <option value="hi-IN">Hindi</option>
                    <option value="en-IN">English</option>
                  </select>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden text-[11px] font-medium text-zinc-400 lg:inline dark:text-zinc-400">
                  Enter ↵
                </span>
                <button
                  type="submit"
                  aria-label="Send message"
                  disabled={busy || listening || transcribing || submittingGroup || deletingProject || applyingUiPlan || !input.trim()}
                  className="grid h-8 w-8 place-items-center rounded-full bg-zinc-900 text-white transition-[opacity,transform,background-color] hover:bg-zinc-800 active:scale-95 disabled:opacity-30 sm:h-9 sm:w-9 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
                >
                  <ArrowUp size={16} strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </div>
        </form>
      </section>

      <button
        ref={launcher}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={launcherLabel}
        onClick={toggleOpen}
        className={`relative ${mobileNav ? (dockOnDesktop ? 'hidden' : 'hidden lg:grid') : 'grid'} place-items-center rounded-full border border-zinc-200 bg-white text-zinc-900 shadow-[0_14px_34px_-8px_rgba(0,0,0,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-8px_rgba(0,0,0,0.32)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 active:scale-95 motion-reduce:transition-none dark:border-white/25 dark:bg-zinc-100 dark:text-zinc-900`}
        style={{ width: '3.75rem', height: '3.75rem' }}
      >
        <CompletionBubble title={visibleCompletion} status={noticeStatus} />
        <UnreadDot active={showUnread} review={reviewPending} />
        <span className="hidden lg:contents">
          <LauncherHint text={hint} />
        </span>
        <WorkingRing active={working} />
        <span
          className={`absolute inset-0 grid place-items-center overflow-hidden rounded-full transition-[opacity,transform] duration-200 motion-reduce:transition-none ${
            open ? 'rotate-90 scale-75 opacity-0' : 'rotate-0 scale-100 opacity-100'
          }`}
        >
          <img
            src={CHATBOT_LOGO_SRC}
            alt=""
            draggable={false}
            className="h-full w-full select-none object-contain p-1"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement.style.background =
                'linear-gradient(135deg, #7c3aed, #4c1d95)';
            }}
          />
        </span>
        <span
          className={`absolute inset-0 grid place-items-center transition-[opacity,transform] duration-200 motion-reduce:transition-none ${
            open ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-75 opacity-0'
          }`}
        >
          <X size={22} aria-hidden="true" />
        </span>
      </button>
    </div>,
    document.body,
  );

  return <>{mobileButton}{panel}</>;
}