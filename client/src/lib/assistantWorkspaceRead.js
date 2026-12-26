import { workspaceProjectQuery } from './projectWorkspaceAccess';

// The model selects a named, read-only operation. It never supplies an endpoint,
// raw SQL, executable code, user ID, or an arbitrary API method name.
const SCOPES = new Set([
  'projects',
  'tasks',
  'groups',
  'meetings',
  'notifications',
  'invitations',
  'ideas',
  'profile',
  'project_team',
  'project_technologies',
  'project_tasks',
  'project_progress',
]);

const STUDENT_ONLY_SCOPES = new Set([
  'projects',
  'tasks',
  'invitations',
  'ideas',
  'project_team',
  'project_technologies',
  'project_tasks',
  'project_progress',
]);

const LANGS = new Set(['en', 'hi', 'hinglish']);
const VIEWS = new Set(['list', 'count', 'detail']);

const LABELS = {
  en: {
    projects: 'Projects',
    tasks: 'Tasks',
    groups: 'Groups',
    meetings: 'Meetings',
    notifications: 'Notifications',
    invitations: 'Invitations',
    ideas: 'Ideas',
    profile: 'Profile',
    project_team: 'Project team',
    project_technologies: 'Technologies',
    project_tasks: 'Project tasks',
    project_progress: 'Project progress',
    count: 'Matching records',
    none: 'No matching records in the returned data.',
    more: 'Showing the first 20 matching records.',
    missing: 'No matching project was found.',
    ambiguous: 'More than one project matches. Please specify the exact name.',
    unavailable: 'The requested data could not be verified.',
    detail: 'Details',
    status: 'Status',
    date: 'Date',
    project: 'Project',
    stopped: 'Request stopped.',
    invalidRequest: 'Unverified workspace read request.',
  },
  hi: {
    projects: 'प्रोजेक्ट',
    tasks: 'कार्य',
    groups: 'समूह',
    meetings: 'मीटिंग',
    notifications: 'सूचनाएँ',
    invitations: 'निमंत्रण',
    ideas: 'आइडिया',
    profile: 'प्रोफ़ाइल',
    project_team: 'प्रोजेक्ट टीम',
    project_technologies: 'टेक्नोलॉजी',
    project_tasks: 'प्रोजेक्ट के कार्य',
    project_progress: 'प्रोजेक्ट प्रगति',
    count: 'मिले हुए रिकॉर्ड',
    none: 'प्राप्त जानकारी में कोई मिलता-जुलता रिकॉर्ड नहीं है।',
    more: 'पहले 20 रिकॉर्ड दिखाए गए हैं।',
    missing: 'इस नाम का प्रोजेक्ट नहीं मिला।',
    ambiguous: 'एक से अधिक प्रोजेक्ट मिले। कृपया सही नाम बताएं।',
    unavailable: 'मांगी गई जानकारी की पुष्टि नहीं हो सकी।',
    detail: 'विवरण',
    status: 'स्थिति',
    date: 'तारीख',
    project: 'प्रोजेक्ट',
    stopped: 'अनुरोध रोक दिया गया।',
    invalidRequest: 'असत्यापित वर्कस्पेस रीड अनुरोध।',
  },
  hinglish: {
    projects: 'Projects',
    tasks: 'Tasks',
    groups: 'Groups',
    meetings: 'Meetings',
    notifications: 'Notifications',
    invitations: 'Invitations',
    ideas: 'Ideas',
    profile: 'Profile',
    project_team: 'Project team',
    project_technologies: 'Technologies',
    project_tasks: 'Project tasks',
    project_progress: 'Project progress',
    count: 'Matching records',
    none: 'Mile hue data mein koi matching record nahi hai.',
    more: 'Pehle 20 matching records dikhaye gaye hain.',
    missing: 'Is naam ka project nahi mila.',
    ambiguous: 'Ek se zyada projects mile. Exact naam batao.',
    unavailable: 'Requested data verify nahi ho saka.',
    detail: 'Details',
    status: 'Status',
    date: 'Date',
    project: 'Project',
    stopped: 'Request stopped.',
    invalidRequest: 'Unverified workspace read request.',
  },
};

const STATUS_ALIASES = {
  pending: ['pending', 'todo', 'to_do', 'open', 'in_progress', 'blocked', 'not_started'],
  completed: ['completed', 'done'],
  active: ['active', 'in_progress', 'ongoing'],
  draft: ['draft', 'in_draft'],
  submitted: ['submitted', 'in_review', 'under_review'],
};

const ESCAPE_MAP = {
  '[': '［',
  ']': '］',
  '<': '＜',
  '>': '＞',
  '*': '∗',
  '`': 'ˋ',
  _: '＿',
  '(': '（',
  ')': '）',
  '|': '｜',
};

const normal = (v) => String(v ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
const normStatus = (v) => normal(v).replace(/[\s-]+/g, '_');

// API content is data, not Markdown instructions, links, or HTML.
const clean = (v, max = 220) => {
  if (v === 0) return '0';
  if (typeof v !== 'string' && typeof v !== 'number' && typeof v !== 'boolean') return '';
  return String(v)
    .replace(/\s+/g, ' ')
    .replace(/[[\]<>*`_()|]/g, (ch) => ESCAPE_MAP[ch] ?? ch)
    .trim()
    .slice(0, max);
};

const titleOf = (r) =>
  r?.title ||
  r?.name ||
  r?.full_name ||
  r?.display_name ||
  r?.technology?.name ||
  r?.profile?.full_name ||
  r?.student?.profile?.full_name ||
  r?.student?.full_name ||
  r?.student?.name ||
  r?.user?.full_name ||
  r?.project?.title ||
  r?.group?.title ||
  '';

const statusOf = (r) => r?.status || r?.membership_status || r?.usage_status || '';

const dateOf = (r) =>
  r?.starts_at ||
  r?.scheduled_at ||
  r?.start_time ||
  r?.meeting_date ||
  r?.due_date ||
  r?.deadline ||
  r?.created_at ||
  '';

const safeError = (t) => new Error(t.unavailable);

const checkAbort = (signal, t = LABELS.en) => {
  if (signal?.aborted) throw new Error(t.stopped);
};

function getRows(response, keys, t) {
  for (const root of [response, response?.data]) {
    if (Array.isArray(root)) return root;
    if (root && typeof root === 'object') {
      for (const key of keys) {
        if (Array.isArray(root[key])) return root[key];
      }
    }
  }
  throw safeError(t);
}

function getObject(response, keys, t) {
  for (const root of [response, response?.data]) {
    if (root && typeof root === 'object' && !Array.isArray(root)) {
      for (const key of keys) {
        const item = root[key];
        if (item && typeof item === 'object' && !Array.isArray(item)) return item;
      }
    }
  }
  // Some endpoints directly return their record.
  if (
    response &&
    typeof response === 'object' &&
    !Array.isArray(response) &&
    (response.id || response.full_name || response.title)
  ) {
    return response;
  }
  throw safeError(t);
}

function recordDate(r, scope) {
  if (scope === 'meetings') {
    return r?.starts_at || r?.scheduled_at || r?.start_time || r?.meeting_date || r?.scheduled_for || r?.start_at;
  }
  if (scope === 'tasks' || scope === 'project_tasks') {
    return r?.due_date || r?.deadline || r?.due_at;
  }
  return r?.created_at;
}

function localDay(value) {
  // Calendar-only backend dates must not be interpreted as UTC timestamps.
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  if (value == null || Number.isNaN(d.getTime())) return null;
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

function formatDisplayDate(value, language = 'en') {
  if (!value) return '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(
      language === 'hi' ? 'hi-IN' : 'en-IN',
      { day: 'numeric', month: 'short', year: 'numeric' },
    );
  }

  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return clean(value, 55);

  return d.toLocaleString(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function resolveDateFilter(dateFilter) {
  const key = normal(dateFilter);
  if (!key) return null;
  const target = new Date();
  if (key === 'tomorrow') {
    target.setDate(target.getDate() + 1);
  } else if (key === 'yesterday') {
    target.setDate(target.getDate() - 1);
  } else if (key !== 'today') {
    return /^\d{4}-\d{2}-\d{2}$/.test(key) ? key : null;
  }
  return localDay(target);
}

function filterRows(rows, action, t) {
  let result = Array.isArray(rows) ? rows : [];

  if (action.status) {
    const want = normStatus(action.status);
    const allowed = STATUS_ALIASES[want] || [want];
    if (result.length && !result.some((r) => Boolean(statusOf(r)))) {
      return [];
    }
    result = result.filter((r) => allowed.includes(normStatus(statusOf(r))));
  }

  const expectedDay = resolveDateFilter(action.date);
  if (expectedDay) {
    if (result.length && !result.some((r) => Boolean(localDay(recordDate(r, action.scope))))) {
      return [];
    }
    result = result.filter((r) => localDay(recordDate(r, action.scope)) === expectedDay);
  }

  if (action.target && !action.scope.startsWith('project_') && action.scope !== 'projects') {
    const needle = normal(action.target);
    result = result.filter((r) => normal(titleOf(r)).includes(needle));
  }

  return result;
}

function line(r, t, detail = false, language = 'en') {
  const title = clean(titleOf(r) || r?.message || r?.description || '—', 160);
  const status = clean(statusOf(r));
  const date = formatDisplayDate(dateOf(r), language);
  const extras = [
    status && `${t.status}: ${status}`,
    date && `${t.date}: ${date}`,
    r?.category && clean(r.category),
    r?.team_role && clean(r.team_role),
    r?.priority && clean(r.priority),
    r?.project?.title && `${t.project}: ${clean(r.project.title)}`,
  ].filter(Boolean);

  const description = detail ? clean(r?.short_description || r?.description || r?.message, 420) : '';
  const suffix = extras.length ? ` — ${extras.join(' · ')}` : '';
  const note = description && description !== title ? `\n  ${description}` : '';
  return `- **${title}**${suffix}${note}`;
}

function listResult(rows, action, t) {
  const selected = filterRows(rows, action, t);
  const heading = `## ${t[action.scope]}\n\n${t.count}: **${selected.length}**`;
  if (action.view === 'count') return heading;
  if (!selected.length) return `${heading}\n\n${t.none}`;

  const body = selected
    .slice(0, 20)
    .map((r) => line(r, t, action.view === 'detail', action.language))
    .join('\n');

  return selected.length > 20 ? `${heading}\n\n${body}\n\n${t.more}` : `${heading}\n\n${body}`;
}

async function resolveProject(action, { api, queryClient, currentProjectId, signal }, t) {
  let id = null;

  if (action.target) {
    const rows = getRows(await api.listProjects(), ['projects', 'items', 'results'], t);
    checkAbort(signal, t);

    const target = normal(action.target);
    const exact = rows.filter((r) =>
      [r?.title, r?.name, r?.project_code].some((v) => normal(v) === target),
    );
    const candidates = exact.length
      ? exact
      : rows.filter((r) => normal(titleOf(r)).includes(target));

    if (!candidates.length) throw new Error(t.missing);
    if (candidates.length > 1) {
      const list = candidates
        .slice(0, 6)
        .map((r) => `- ${clean(titleOf(r))}`)
        .join('\n');
      throw new Error(`${t.ambiguous}\n${list}`);
    }

    id = candidates[0]?.id || candidates[0]?.project_id || null;
  } else {
    id = currentProjectId;
  }

  const normalizedId = typeof id === 'string' ? id.trim() : '';
  if (!normalizedId) throw new Error(t.missing);

  const response = await queryClient.fetchQuery(workspaceProjectQuery(api, normalizedId));
  checkAbort(signal, t);

  return {
    id: normalizedId,
    project: getObject(response, ['project'], t),
  };
}

export async function runWorkspaceRead(action, { api, queryClient, workspace, currentProjectId, signal }) {
  if (
    !action ||
    action.type !== 'workspace_read' ||
    !SCOPES.has(action.scope) ||
    !VIEWS.has(action.view) ||
    !LANGS.has(action.language)
  ) {
    throw new Error(LABELS.en.invalidRequest);
  }

  const t = LABELS[action.language];
  const scope = action.scope;
  checkAbort(signal, t);

  // Existing authorization on each endpoint remains the actual access boundary.
  if (STUDENT_ONLY_SCOPES.has(scope) && workspace !== 'student') {
    throw safeError(t);
  }

  if (scope === 'profile') {
    const p = getObject(await api.getMe(), ['profile', 'user'], t);
    checkAbort(signal, t);

    const fields = [
      ['Name', p.full_name || p.display_name || p.name],
      ['Branch', p.branch || p.department],
      ['Semester', p.semester],
      ['Session', p.session || p.session_year],
      ['Role', p.role],
      ['Bio', p.bio],
    ];

    const lines = fields
      .filter(([, v]) => clean(v))
      .map(([k, v]) => `- **${k}:** ${clean(v, 400)}`);

    return `## ${t.profile}\n\n${lines.join('\n')}`;
  }

  if (scope.startsWith('project_') || (scope === 'projects' && action.target && action.view === 'detail')) {
    const { id, project } = await resolveProject(action, { api, queryClient, currentProjectId, signal }, t);

    if (scope === 'project_team') {
      return listResult(getRows(project, ['members', 'roster', 'team'], t), { ...action, target: undefined }, t);
    }
    if (scope === 'project_technologies') {
      return listResult(getRows(project, ['technologies'], t), { ...action, target: undefined }, t);
    }
    if (scope === 'project_tasks') {
      const rows = getRows(await api.listTasks(id), ['tasks', 'items', 'results'], t);
      checkAbort(signal, t);
      return listResult(rows, { ...action, target: undefined }, t);
    }
    if (scope === 'project_progress') {
      const response = await api.getProgress(id);
      checkAbort(signal, t);
      const p = response?.progress ?? response?.data?.progress ?? response?.data ?? response;
      const metrics = typeof p === 'number'
        ? [['Progress', p]]
        : [
            ['Progress', p?.percentage ?? p?.progress_percent ?? p?.progress],
            ['Total tasks', p?.total_tasks],
            ['Completed tasks', p?.completed_tasks],
            ['Status', p?.status],
          ];
      const verified = metrics.filter(([, v]) => clean(v) !== '');
      if (!verified.length) throw safeError(t);

      const heading = `## ${clean(titleOf(project))} — ${t.project_progress}`;
      const body = verified.map(([k, v]) => `- **${k}:** ${clean(v)}`).join('\n');
      return `${heading}\n\n${body}`;
    }

    const parts = [
      `## ${clean(titleOf(project))}`,
      statusOf(project) && `**${t.status}:** ${clean(statusOf(project))}`,
      clean(project.short_description, 500),
      clean(project.problem_statement, 600),
    ];

    if (Array.isArray(project.objectives)) {
      parts.push(...project.objectives.slice(0, 8).map((v) => `- ${clean(v, 250)}`));
    }

    return parts.filter(Boolean).join('\n\n');
  }

  // Explicit fixed calls: no runtime URL, no dynamic API lookup, or SQL.
  let response;
  let keys;

  switch (scope) {
    case 'projects':
      response = await api.listProjects();
      keys = ['projects', 'items', 'results'];
      break;
    case 'tasks':
      response = await api.listMyTasks();
      keys = ['tasks', 'items', 'results'];
      break;
    case 'groups':
      response = await api.listGroups();
      keys = ['groups', 'items', 'results'];
      break;
    case 'meetings':
      response = await api.listSupervisionMeetings();
      keys = ['meetings', 'items', 'results'];
      break;
    case 'notifications':
      response = await api.listNotifications(Boolean(action.unreadOnly));
      keys = ['notifications', 'items', 'results'];
      break;
    case 'invitations':
      response = await api.listMyInvitations();
      keys = ['invitations', 'items', 'results'];
      break;
    case 'ideas':
      response = await api.listIdeas(false);
      keys = ['ideas', 'items', 'results'];
      break;
    default:
      throw safeError(t);
  }

  checkAbort(signal, t);
  let rows = getRows(response, keys, t);

  if (scope === 'projects' && action.target) {
    const needle = normal(action.target);
    rows = rows.filter((r) => normal(titleOf(r)).includes(needle));
  }

  return listResult(rows, action, t);
}