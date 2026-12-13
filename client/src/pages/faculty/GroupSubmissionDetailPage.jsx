import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Loader2,
  MessageSquare,
  Phone,
  ShieldCheck,
  Users,
  UserRound,
  X,
  XCircle,
  CalendarDays,
  Layers,
  Target,
  BookOpen,
  Lightbulb,
  ListChecks,
  Hash,
  Mail,
  Building2,
  RefreshCw,
} from 'lucide-react';
import { api } from '../../lib/api';
import { formatDate, cn } from '../../lib/utils';

/* -------------------------------------------------------
   Design system — same as other pages
------------------------------------------------------- */

function BrandMark({ size = 40, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <rect width="48" height="48" rx="14" fill="#4f46e5" />
      {/* stacked layers = modules of a project */}
      <path d="M24 11 37 17.5 24 24 11 17.5 24 11Z" fill="#fff" />
      <path d="m11 24 13 6.5L37 24" fill="none" stroke="#c7d2fe" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m11 30.5 13 6.5 13-6.5" fill="none" stroke="#a5b4fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const fullWidthStyles = `
  :where(main, [role="main"]):has(.faculty-submission-detail),
  :where(main, [role="main"]) :where(div, section, article):has(.faculty-submission-detail),
  :where(div, section, article):has(> .faculty-submission-detail) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.faculty-submission-detail),
  :where(div, section, article):has(> .faculty-submission-detail) {
    padding-block-start: 0 !important;
  }

  .faculty-submission-detail {
    padding-block-start: 0.5rem;
    container: faculty-submission / inline-size;
    padding-inline: clamp(0.75rem, 1.5%, 1.5rem);
  }

  .faculty-submission-detail :is(a, button, textarea):focus-visible {
    outline: 2px solid #6366f1;
    outline-offset: 3px;
  }

  .faculty-submission-metrics { grid-template-columns: minmax(0, 1fr); }
  @container faculty-submission (min-width: 28rem) {
    .faculty-submission-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container faculty-submission (min-width: 60rem) {
    .faculty-submission-metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }

  .faculty-submission-grid { grid-template-columns: minmax(0, 1fr); }

  @container faculty-submission (min-width: 58rem) {
    .faculty-submission-grid { grid-template-columns: minmax(0, 2fr) minmax(19rem, 1fr); }
  }
`;

const card =
  'min-w-0 rounded-[28px] border border-slate-200 bg-white shadow-sm sm:rounded-[32px] dark:border-white/10 dark:bg-neutral-900';

const muted = 'text-slate-600 dark:text-slate-400';
const tints = {
  sky: 'border-sky-100 bg-sky-50 dark:border-sky-400/20 dark:bg-sky-950/45',
  violet: 'border-indigo-100 bg-indigo-50 dark:border-indigo-400/20 dark:bg-indigo-950/45',
  emerald: 'border-emerald-100 bg-emerald-50 dark:border-emerald-400/20 dark:bg-emerald-950/45',
  amber: 'border-amber-100 bg-amber-50 dark:border-amber-400/20 dark:bg-amber-950/45',
  orange: 'border-orange-100 bg-orange-50 dark:border-orange-400/20 dark:bg-orange-950/45',
  red: 'border-red-100 bg-red-50 dark:border-red-400/20 dark:bg-red-950/45',
  neutral: 'border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-slate-900',
};

const cardHover =
  'hover:shadow-lg hover:shadow-slate-900/10 dark:hover:shadow-black/40 motion-safe:transition-all motion-safe:duration-200 motion-safe:hover:-translate-y-1';

const reviewToneByStatus = new Map([
  ['submitted', 'sky'],
  ['under_review', 'violet'],
  ['in_review', 'violet'],
  ['pending', 'amber'],
  ['changes_requested', 'orange'],
  ['approved', 'emerald'],
  ['accepted', 'emerald'],
  ['rejected', 'red'],
]);

const iconBox = 'flex shrink-0 items-center justify-center rounded-xl';

const TONES = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  violet: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
  neutral: 'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  violet: 'text-violet-600 dark:text-violet-300',
  orange: 'text-orange-600 dark:text-orange-300',
  red: 'text-red-600 dark:text-red-300',
  neutral: 'text-neutral-500 dark:text-neutral-400',
};

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 border border-neutral-200 bg-white px-3.5 py-2 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-100 dark:hover:bg-white/[0.08]';

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors enabled:hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-600 dark:enabled:hover:bg-indigo-500';

const statusStyles = {
  submitted:
    'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300',
  under_review:
    'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300',
  in_review:
    'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300',
  changes_requested:
    'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-500/20 dark:bg-orange-500/10 dark:text-orange-300',
  approved:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300',
  accepted:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300',
  pending:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300',
  rejected:
    'border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300',
  draft:
    'border-neutral-200 bg-neutral-100 text-neutral-700 dark:border-white/10 dark:bg-white/[0.08] dark:text-neutral-300',
};

function normalizeStatus(value) {
  return String(value || 'submitted')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function formatStatus(value) {
  return normalizeStatus(value)
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function StatusBadge({ status }) {
  const normalized = normalizeStatus(status);
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold',
        statusStyles[normalized] || statusStyles.draft,
      )}
    >
      {normalized === 'approved' || normalized === 'accepted' ? (
        <CheckCircle2 size={13} />
      ) : normalized === 'rejected' ? (
        <XCircle size={13} />
      ) : normalized === 'pending' || normalized === 'under_review' || normalized === 'in_review' ? (
        <Clock size={13} />
      ) : normalized === 'submitted' ? (
        <FileText size={13} />
      ) : null}
      {formatStatus(normalized)}
    </span>
  );
}

function SectionHeading({ icon: Icon, title, description, tone = 'neutral' }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className={cn(iconBox, 'h-10 w-10', TONES[tone])}>
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold text-neutral-900 dark:text-white">
            {title}
          </h2>
        </div>
        {description ? (
          <p className={cn('mt-1 text-sm leading-6', muted)}>{description}</p>
        ) : null}
      </div>
    </div>
  );
}

function InfoItem({ icon: Icon, label, value, tone = 'neutral' }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div className={cn('flex min-w-0 items-start gap-3 rounded-2xl border p-3', tints[tone])}>
      <div className={cn(iconBox, 'h-9 w-9', TONES[tone])}>
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <p className={cn('text-xs', muted)}>{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-neutral-800 dark:text-neutral-200">
          {value}
        </p>
      </div>
    </div>
  );
}

function DetailBlock({ label, value, icon: Icon, tone = 'neutral' }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div className={cn('min-w-0 rounded-2xl border p-4', tints[tone])}>
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
        {Icon ? (
          <span className={cn(iconBox, 'h-5 w-5 rounded-md', TONES[tone])}>
            <Icon size={11} />
          </span>
        ) : null}
        {label}
      </div>
      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-neutral-800 dark:text-neutral-200">
        {value}
      </p>
    </div>
  );
}

function ResourceLink({ href, label, icon: Icon = ExternalLink, tone = 'sky' }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn('group inline-flex min-h-11 max-w-full items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm hover:ring-1 hover:ring-indigo-500/40 dark:text-slate-100', tints[tone], cardHover)}
    >
      <span className={cn(iconBox, 'h-7 w-7 rounded-lg', TONES[tone])}>
        <Icon size={14} />
      </span>
      <span className="truncate">{label}</span>
      <ArrowUpRight aria-hidden="true" size={13} className="shrink-0 text-slate-500 group-hover:text-indigo-700 dark:text-slate-300 dark:group-hover:text-indigo-200" />
    </a>
  );
}

function getStudent(submission) {
  return submission?.student || submission?.profiles || {};
}

function getStudentName(submission) {
  const s = getStudent(submission);
  return s.full_name || submission?.student_name || 'Unknown student';
}

function getProjectTitle(submission) {
  return (
    submission?.project_title ||
    submission?.title ||
    submission?.project?.title ||
    'Untitled project'
  );
}

function getMembers(submission) {
  if (Array.isArray(submission?.members) && submission.members.length) {
    return submission.members;
  }
  if (Array.isArray(submission?.team_members) && submission.team_members.length) {
    return submission.team_members;
  }
  if (Array.isArray(submission?.member_names)) {
    return submission.member_names.map((name) =>
      typeof name === 'string' ? { name } : name,
    );
  }
  if (
    typeof submission?.member_names === 'string' &&
    submission.member_names.trim()
  ) {
    return submission.member_names
      .split(',')
      .map((n) => n.trim())
      .filter(Boolean)
      .map((name) => ({ name }));
  }
  return [];
}

function getSummary(submission) {
  return (
    submission?.project_summary ||
    submission?.summary ||
    submission?.description ||
    submission?.project?.description ||
    ''
  );
}

function parseSummarySections(raw) {
  if (!raw || typeof raw !== 'string') return {};
  const sections = {};
  const patterns = [
    ['problem_statement', /Problem statement:\s*([\s\S]*?)(?=\n\n[A-Z]|\n\nTeam member|$)/i],
    ['objectives', /Objectives:\s*([\s\S]*?)(?=\n\n[A-Z]|\n\nTeam member|$)/i],
    ['methodology', /Methodology:\s*([\s\S]*?)(?=\n\n[A-Z]|\n\nTeam member|$)/i],
    ['expected_outcome', /Expected outcome:\s*([\s\S]*?)(?=\n\n[A-Z]|\n\nTeam member|$)/i],
    ['project_domain', /Domain:\s*([^\n]+)/i],
    ['project_type', /Project type:\s*([^\n]+)/i],
    ['technologies', /Technology stack:\s*([^\n]+)/i],
    ['faculty_name', /Faculty supervisor:\s*([^\n]+)/i],
    ['department', /Department:\s*([^\n]+)/i],
    ['start_date', /Project start date:\s*([^\n]+)/i],
  ];
  for (const [key, re] of patterns) {
    const m = raw.match(re);
    if (m?.[1]?.trim()) sections[key] = m[1].trim();
  }
  const firstLabel = raw.search(
    /\n\n(?:Problem statement|Objectives|Methodology|Expected outcome|Domain|Project type|Technology stack|Faculty supervisor|Department|Project start date|Team member)/i,
  );
  if (firstLabel > 0) {
    sections.project_summary = raw.slice(0, firstLabel).trim();
  } else if (!Object.keys(sections).length) {
    sections.project_summary = raw.trim();
  }
  return sections;
}

function getField(submission, key, parsed) {
  return submission?.[key] || submission?.project?.[key] || parsed?.[key] || '';
}

function getPresentation(submission) {
  if (!submission) return { name: '', url: '' };
  const nameCandidates = [
    submission.ppt_name,
    submission.pptName,
    submission.presentation_name,
    submission.presentationName,
    submission.file_name,
    submission.fileName,
    submission.presentation?.name,
    submission.ppt?.name,
    submission.attachment?.name,
  ];
  const urlCandidates = [
    submission.ppt_url,
    submission.pptUrl,
    submission.presentation_url,
    submission.presentationUrl,
    submission.file_url,
    submission.fileUrl,
    submission.download_url,
    submission.downloadUrl,
    submission.attachment_url,
    submission.attachmentUrl,
    submission.presentation?.url,
    submission.ppt?.url,
    submission.attachment?.url,
    submission.files?.ppt,
    submission.files?.presentation,
  ];
  let name = nameCandidates.find((v) => typeof v === 'string' && v.trim()) || '';
  let url = urlCandidates.find((v) => typeof v === 'string' && v.trim()) || '';
  if (!url) {
    const pathCandidates = [
      submission.ppt_path,
      submission.pptPath,
      submission.presentation_path,
      submission.file_path,
      submission.filePath,
    ];
    const p = pathCandidates.find((v) => typeof v === 'string' && v.trim());
    if (p) {
      if (/^https?:\/\//i.test(p)) url = p;
      else name = name || p.split('/').pop() || p;
    }
  }
  if (url && !/^https?:\/\//i.test(url) && !url.startsWith('/')) {
    name = name || url;
    url = '';
  }
  if (!name && url) {
    try {
      name = decodeURIComponent(url.split('?')[0].split('/').pop() || 'Presentation');
    } catch {
      name = 'Presentation';
    }
  }
  return { name: name || '', url: url || '' };
}

function ResubmissionPanel({ submission, groupId }) {
  const [feedback, setFeedback] = useState('');
  const [decision, setDecision] = useState('');
  const queryClient = useQueryClient();
  const resubmissionStatus = normalizeStatus(
    submission.resubmission_status || 'none',
  );

  const reviewMutation = useMutation({
    mutationFn: (payload) =>
      api.reviewGroupResubmission(groupId, submission.id, payload),
    onSuccess: async (_, variables) => {
      toast.success(
        variables.decision === 'approved'
          ? 'Resubmission request approved.'
          : 'Resubmission request rejected.',
      );
      setDecision('');
      setFeedback('');
      await queryClient.invalidateQueries({
        queryKey: ['faculty-group', groupId],
      });
      await queryClient.invalidateQueries({ queryKey: ['group', groupId] });
    },
    onError: (error) => {
      toast.error(error.message || 'Unable to review request.');
    },
  });

  if (!['pending', 'approved', 'rejected'].includes(resubmissionStatus)) {
    return null;
  }

  const isPending = resubmissionStatus === 'pending';
  const isApproved = resubmissionStatus === 'approved';

  const handleReview = (event) => {
    event.preventDefault();
    if (!decision) return;
    if (decision === 'rejected' && feedback.trim().length < 1) {
      toast.error('Please provide feedback before rejecting.');
      return;
    }
    reviewMutation.mutate({ decision, feedback: feedback.trim() });
  };

  return (
    <div
      className={cn(
        'rounded-2xl border p-4',
        isPending
          ? 'border-amber-200 bg-amber-50/70 dark:border-amber-500/20 dark:bg-amber-500/5'
          : isApproved
            ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/20 dark:bg-emerald-500/5'
            : 'border-red-200 bg-red-50/60 dark:border-red-500/20 dark:bg-red-500/5',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              iconBox,
              'h-8 w-8',
              isPending ? TONES.amber : isApproved ? TONES.emerald : TONES.red,
            )}
          >
            <MessageSquare size={15} />
          </span>
          <h4 className="text-sm font-semibold text-neutral-900 dark:text-white">
            Resubmission Request
          </h4>
        </div>
        <StatusBadge status={resubmissionStatus} />
      </div>

      {submission.resubmission_requested_at ? (
        <p className={cn('mt-2 text-xs', muted)}>
          Requested {formatDate(submission.resubmission_requested_at)}
        </p>
      ) : null}

      {submission.resubmission_reason ? (
        <div className="mt-3">
          <p className={cn('text-xs font-medium', muted)}>Student&apos;s reason</p>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-neutral-800 dark:text-neutral-200">
            {submission.resubmission_reason}
          </p>
        </div>
      ) : (
        <p className={cn('mt-3 text-sm', muted)}>No reason was provided.</p>
      )}

      {submission.resubmission_feedback ? (
        <div className="mt-3 rounded-lg border border-neutral-200/80 bg-white/70 p-3 dark:border-white/10 dark:bg-black/10">
          <p className={cn('text-xs font-medium', muted)}>Faculty feedback</p>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm text-neutral-800 dark:text-neutral-200">
            {submission.resubmission_feedback}
          </p>
        </div>
      ) : null}

      {isPending ? (
        <div className="mt-4 border-t border-amber-200/80 pt-4 dark:border-amber-500/20">
          {!decision ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDecision('approved')}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                <CheckCircle2 size={15} />
                Approve
              </button>
              <button
                type="button"
                onClick={() => setDecision('rejected')}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-500/20 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-500/10"
              >
                <XCircle size={15} />
                Reject
              </button>
            </div>
          ) : (
            <form onSubmit={handleReview} className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                  {decision === 'approved'
                    ? 'Approve this request?'
                    : 'Reject this request'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDecision('');
                    setFeedback('');
                  }}
                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label="Cancel"
                >
                  <X size={16} />
                </button>
              </div>
              {decision === 'rejected' ? (
                <div>
                  <label
                    htmlFor={`feedback-${submission.id}`}
                    className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
                  >
                    Feedback for student <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id={`feedback-${submission.id}`}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    maxLength={2000}
                    rows={3}
                    required
                    placeholder="Explain what needs to be corrected..."
                    className="w-full resize-y rounded-2xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-neutral-400 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
                  />
                </div>
              ) : (
                <p className={cn('text-sm', muted)}>
                  The student will be allowed to resubmit after approval.
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={
                    reviewMutation.isPending ||
                    (decision === 'rejected' && !feedback.trim())
                  }
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-white disabled:opacity-60',
                    decision === 'approved'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-red-600 hover:bg-red-700',
                  )}
                >
                  {reviewMutation.isPending ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : decision === 'approved' ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    <XCircle size={15} />
                  )}
                  Confirm {decision === 'approved' ? 'Approval' : 'Rejection'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDecision('');
                    setFeedback('');
                  }}
                  disabled={reviewMutation.isPending}
                  className="rounded-lg border border-neutral-200 px-3.5 py-2 text-sm font-medium dark:border-white/10"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      ) : null}

      {isApproved ? (
        <p className="mt-3 text-sm text-emerald-800 dark:text-emerald-300">
          The student can resubmit the submission.
        </p>
      ) : null}
    </div>
  );
}

export default function GroupSubmissionDetailPage() {
  const { groupId, submissionId } = useParams();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['faculty-group', groupId],
    queryFn: () => api.getGroup(groupId),
    enabled: Boolean(groupId),
  });

  const payload = data?.data || data || {};
  const group = payload.group || payload;
  const submissions = Array.isArray(payload.submissions)
    ? payload.submissions
    : Array.isArray(group.submissions)
      ? group.submissions
      : [];

  const submission = useMemo(() => {
    if (!submissionId) return null;
    return (
      submissions.find(
        (s) =>
          String(s.id) === String(submissionId) ||
          String(s.submission_id) === String(submissionId),
      ) || null
    );
  }, [submissions, submissionId]);

  const groupName =
    group?.name || group?.group_name || group?.title || 'Group';

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div role="status" className={cn('flex items-center gap-3 text-sm', muted)}>
          <Loader2 size={20} className="animate-spin" />
          Loading submission...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Link
          to={`/faculty/groups/${groupId}`}
          className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-300"
        >
          <ArrowLeft size={16} />
          Back to group
        </Link>
        <div className={cn(card, 'mt-6 p-6')}>
          <div className={cn(iconBox, 'mx-auto h-12 w-12', TONES.red)}>
            <XCircle size={22} />
          </div>
          <h2 className="mt-4 text-center font-semibold text-neutral-900 dark:text-white">
            Unable to load submission
          </h2>
          <p className={cn('mt-1 text-center text-sm', muted)}>
            {error?.message || 'Something went wrong.'}
          </p>
          <div className="mt-4 flex justify-center">
            <button type="button" onClick={() => refetch()} className={primaryButton}>
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Link
          to={`/faculty/groups/${groupId}`}
          className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-300"
        >
          <ArrowLeft size={16} />
          Back to group
        </Link>
        <div className={cn(card, 'mt-6 p-8 text-center')}>
          <div className={cn(iconBox, 'mx-auto h-12 w-12', TONES.neutral)}>
            <FileText size={22} />
          </div>
          <h2 className="mt-4 font-semibold text-neutral-900 dark:text-white">
            Submission not found
          </h2>
          <p className={cn('mt-2 text-sm', muted)}>
            This submission may have been removed or the link is invalid.
          </p>
          <Link
            to={`/faculty/groups/${groupId}`}
            className={cn(primaryButton, 'mt-5 inline-flex')}
          >
            Back to group
          </Link>
        </div>
      </div>
    );
  }

  const student = getStudent(submission);
  const members = getMembers(submission);
  const rawSummary = getSummary(submission);
  const parsed = parseSummarySections(rawSummary);
  const projectTitle = getProjectTitle(submission);
  const presentation = getPresentation(submission);
  const status = submission.status || 'submitted';
  const projectId = submission.project_id || submission.project?.id;

  const domain = getField(submission, 'project_domain', parsed);
  const projectType = getField(submission, 'project_type', parsed);
  const technologies = getField(submission, 'technologies', parsed);
  const facultyName = getField(submission, 'faculty_name', parsed);
  const department = getField(submission, 'department', parsed);
  const startDate = getField(submission, 'start_date', parsed);
  const problem = getField(submission, 'problem_statement', parsed);
  const objectives = getField(submission, 'objectives', parsed);
  const methodology = getField(submission, 'methodology', parsed);
  const expected = getField(submission, 'expected_outcome', parsed);
  const summaryText =
    getField(submission, 'project_summary', parsed) ||
    (!problem && !objectives ? rawSummary : '');

  const github = submission.github_url || submission.github_link;
  const demo = submission.demo_url || submission.live_url;
  const linkedin = submission.linkedin_url;
  const docs = submission.documentation_url || submission.docs_url;

  const documentationFields = [
    ['Summary', summaryText],
    ['Problem statement', problem],
    ['Objectives', objectives],
    ['Methodology', methodology],
    ['Expected outcome', expected],
  ].map(([label, value]) => ({ label, provided: Boolean(String(value ?? '').trim()) }));
  const documentedFields = documentationFields.filter(({ provided }) => provided).length;
  const documentationPercent = Math.round((documentedFields / documentationFields.length) * 100);
  const reviewTone = reviewToneByStatus.get(normalizeStatus(status)) || 'neutral';

  const studentEmail = student.email || submission.email || '';
  const studentReg =
    student.registration_number ||
    student.registration_no ||
    submission.registration_number ||
    '';
  const studentBranch = student.branch || submission.branch || '';
  const studentSemester = student.semester || submission.semester || '';

  return (
    <div className="faculty-submission-detail w-full min-w-0 space-y-5 pb-8">
      <style>{fullWidthStyles}</style>
      <header className={cn(card, 'flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:px-4')}>
        <Link to="/faculty" className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
          <BrandMark size={36} />
          <span>
            <span className="block text-sm font-semibold leading-tight text-slate-950 dark:text-white">ProjectHub</span>
            <span className={cn('block text-xs', muted)}>Faculty workspace</span>
          </span>
        </Link>
        <span aria-hidden="true" className="hidden h-8 w-px bg-slate-200 dark:bg-white/10 lg:block" />
        <nav aria-label="Breadcrumb" className="order-last min-w-0 basis-full lg:order-none lg:flex-1 lg:basis-auto">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">
            <li>
              <Link to="/faculty/groups" className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-1.5 hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:text-indigo-300">
                <FolderKanban size={15} aria-hidden="true" /> Submission groups
              </Link>
            </li>
            <li className="flex min-w-0 items-center gap-1.5">
              <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-slate-400" />
              <Link to={`/faculty/groups/${groupId}`} title={groupName} className="max-w-[9rem] truncate rounded-lg px-1.5 py-1 hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:text-indigo-300 sm:max-w-[14rem]">
                {groupName}
              </Link>
            </li>
            <li className="flex items-center gap-1.5">
              <ChevronRight size={14} aria-hidden="true" className="text-slate-400" />
              <span aria-current="page" className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-2.5 py-2 font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200">
                <FileText size={15} aria-hidden="true" /> Submission
              </span>
            </li>
          </ol>
        </nav>
        <button
          type="button"
          disabled={refreshing}
          onClick={handleRefresh}
          aria-busy={refreshing}
          className={cn(secondaryButton, 'ml-auto shrink-0 px-4 sm:min-h-12 sm:px-5')}
        >
          <RefreshCw size={17} aria-hidden="true" className={refreshing ? 'motion-safe:animate-spin' : ''} />
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </header>

      <div>
        <Link
          to={`/faculty/groups/${groupId}`}
          className={cn(
            secondaryButton,
          )}
        >
          <ArrowLeft size={16} />
          Back to group
        </Link>
      </div>

      {/* Header */}
      <section className="min-w-0 rounded-[28px] border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-sky-50 shadow-sm dark:border-indigo-400/20 dark:from-indigo-950/60 dark:via-slate-900 dark:to-sky-950/45">
        <div className="border-b border-indigo-100/80 p-5 dark:border-white/10 sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex min-w-0 items-start gap-3">
              <div className={cn(iconBox, 'h-12 w-12 rounded-2xl', TONES.violet)}>
                <FolderKanban size={22} />
              </div>
              <div className="min-w-0">
                <p className={cn('mb-1 text-xs font-medium uppercase tracking-wide', muted)}>
                  Student submission
                </p>
                <h1 className="break-words text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
                  {projectTitle}
                </h1>
                <p className={cn('mt-2 text-sm', muted)}>
                  {getStudentName(submission)}
                  {studentReg ? ` · ${studentReg}` : ''}
                  {submission.team_name ? ` · ${submission.team_name}` : ''}
                </p>
              </div>
            </div>
            <StatusBadge status={status} />
          </div>
        </div>

        {/* Meta strip */}
        <div className="faculty-submission-metrics grid gap-3 p-4 sm:p-5">
          {[
            {
              icon: Clock,
              label: 'Submitted',
              value: submission.submitted_at
                ? formatDate(submission.submitted_at)
                : '—',
              tone: 'amber',
            },
            {
              icon: Users,
              label: 'Team size',
              value:
                members.length > 0
                  ? `${members.length} member${members.length !== 1 ? 's' : ''}`
                  : '—',
              tone: 'emerald',
            },
            {
              icon: Phone,
              label: 'Contact',
              value: submission.phone || student.phone || '—',
              tone: 'sky',
            },
            {
              icon: Layers,
              label: domain ? 'Domain' : 'Project type',
              value: domain || projectType || '—',
              tone: 'violet',
            },
          ].map((item) => (
            <div key={item.label} className={cn('min-w-0 rounded-[22px] border p-4', tints[item.tone], cardHover)}>
              <div className={cn('flex items-center gap-2 text-xs font-medium uppercase tracking-wide', muted)}>
                <span className={cn(iconBox, 'h-6 w-6 rounded-md', TONES[item.tone])}>
                  <item.icon size={12} />
                </span>
                {item.label}
              </div>
              <p className="mt-2 break-words text-sm font-semibold text-neutral-900 dark:text-white">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <nav aria-label="On this submission" className={cn(card, 'flex flex-wrap gap-2 p-3')}>
        {[
          { id: 'submission-student', label: 'Student', icon: UserRound, tone: 'sky' },
          { id: 'submission-team', label: 'Team', icon: Users, tone: 'emerald' },
          { id: 'submission-project', label: 'Project details', icon: FolderKanban, tone: 'violet' },
          ...((presentation.name || presentation.url) ? [{ id: 'submission-presentation', label: 'Presentation', icon: FileText, tone: 'amber' }] : []),
          { id: 'submission-documentation', label: 'Documentation', icon: ListChecks, tone: 'sky' },
          { id: 'submission-status', label: 'Review status', icon: ShieldCheck, tone: 'violet' },
        ].map(({ id, label, icon: Icon, tone }) => (
          <a key={id} href={`#${id}`} className={cn(secondaryButton, 'min-h-10 pl-2.5 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-800 dark:hover:bg-indigo-500/15')}>
            <span className={cn(iconBox, 'h-6 w-6', TONES[tone])}><Icon size={14} aria-hidden="true" /></span>
            {label}
          </a>
        ))}
      </nav>

      <section id="submission-documentation" className={cn('scroll-mt-28 rounded-[28px] border p-5 shadow-sm sm:p-6', tints.sky)}>
        <SectionHeading icon={ListChecks} title="Project documentation" tone="sky" />
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className={muted}>{documentedFields} of {documentationFields.length} sections provided</span>
          <span className="font-semibold tabular-nums text-slate-950 dark:text-white">{documentationPercent}%</span>
        </div>
        <div role="progressbar" aria-label="Project documentation provided" aria-valuemin={0} aria-valuemax={100} aria-valuenow={documentationPercent} className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 dark:to-indigo-400" style={{ width: `${documentationPercent}%` }} />
        </div>
        <ul className="mt-4 flex flex-wrap gap-2">
          {documentationFields.map(({ label, provided }) => {
            const Icon = provided ? CheckCircle2 : FileText;
            return (
              <li key={label} className={cn('inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium', provided ? TONES.emerald : TONES.neutral)}>
                <Icon size={13} aria-hidden="true" />
                {label}<span className={provided ? 'sr-only' : 'font-normal'}>{provided ? ' provided' : ' · Missing'}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Resubmission */}
      {submission.resubmission_status &&
      normalizeStatus(submission.resubmission_status) !== 'none' ? (
        <section className={cn(card, 'p-5 sm:p-6')}>
          <ResubmissionPanel submission={submission} groupId={groupId} />
        </section>
      ) : null}

      {/* 01 Student profile card */}
      <div className="faculty-submission-grid grid items-start gap-5">
        <div className="min-w-0 space-y-5">
          <section id="submission-student" className={cn(card, 'scroll-mt-28 p-5 sm:p-6')}>
            <SectionHeading
              icon={UserRound}
              title="Submitted by"
              description="Primary student who submitted this project."
              tone="sky"
            />
            <div className={cn('rounded-2xl border p-4', tints.sky)}>
              <div className="flex items-start gap-3">
                <div className={cn(iconBox, 'h-12 w-12 rounded-2xl', TONES.sky)}>
                  <UserRound size={22} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                    {getStudentName(submission)}
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {studentReg ? (
                      <div className="flex items-center gap-2 text-sm">
                        <Hash size={14} className={ICON.neutral} />
                        <span className={muted}>Reg</span>
                        <span className="font-medium text-neutral-800 dark:text-neutral-200">
                          {studentReg}
                        </span>
                      </div>
                    ) : null}
                    {studentEmail ? (
                      <div className="flex min-w-0 items-center gap-2 text-sm">
                        <Mail size={14} className={ICON.sky} />
                        <span className="truncate font-medium text-neutral-800 dark:text-neutral-200">
                          {studentEmail}
                        </span>
                      </div>
                    ) : null}
                    {(submission.phone || student.phone) ? (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone size={14} className={ICON.emerald} />
                        <span className="font-medium text-neutral-800 dark:text-neutral-200">
                          {submission.phone || student.phone}
                        </span>
                      </div>
                    ) : null}
                    {studentBranch ? (
                      <div className="flex items-center gap-2 text-sm">
                        <Building2 size={14} className={ICON.violet} />
                        <span className="font-medium text-neutral-800 dark:text-neutral-200">
                          {studentBranch}
                        </span>
                      </div>
                    ) : null}
                    {studentSemester ? (
                      <div className="flex items-center gap-2 text-sm">
                        <GraduationCap size={14} className={ICON.amber} />
                        <span className="font-medium text-neutral-800 dark:text-neutral-200">
                          Semester {studentSemester}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 02 Team */}
          <section id="submission-team" className={cn(card, 'scroll-mt-28 p-5 sm:p-6')}>
            <SectionHeading
              icon={Users}
              title="Team information"
              description="Team name and member details from the submission form."
              tone="emerald"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoItem
                icon={Users}
                label="Team name"
                value={submission.team_name || '—'}
                tone="emerald"
              />
              <InfoItem
                icon={UserRound}
                label="Submitted by"
                value={getStudentName(submission)}
                tone="sky"
              />
            </div>

            {members.length > 0 ? (
              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-2 dark:border-white/[0.06]">
                  <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                    Team members
                  </h3>
                  <span
                    className={cn(
                      'inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-bold',
                      TONES.emerald,
                    )}
                  >
                    {members.length}
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {members.map((member, index) => {
                    const name =
                      typeof member === 'string'
                        ? member
                        : member.full_name ||
                          member.name ||
                          `Member ${index + 1}`;
                    const reg =
                      typeof member === 'object'
                        ? member.registration_no || member.registration_number || ''
                        : '';
                    const roll =
                      typeof member === 'object'
                        ? member.roll_no || member.roll_number || ''
                        : '';
                    const email = typeof member === 'object' ? member.email || '' : '';
                    const phone = typeof member === 'object' ? member.phone || '' : '';
                    const branch =
                      typeof member === 'object' ? member.branch || '' : '';
                    const semester =
                      typeof member === 'object' ? member.semester || '' : '';
                    const role = typeof member === 'object' ? member.role || '' : '';

                    return (
                      <div
                        key={member.id || member.student_id || `${name}-${index}`}
                        className={cn('min-w-0 rounded-2xl border p-4', tints.emerald)}
                      >
                        <div className="mb-3 flex items-center gap-3">
                          <div className={cn(iconBox, 'h-9 w-9', TONES.emerald)}>
                            <UserRound size={16} />
                          </div>
                          <div className="min-w-0">
                            <h4 className="break-words text-sm font-semibold text-neutral-900 dark:text-white">
                              {name}
                            </h4>
                            <p className={cn('text-xs', muted)}>
                              {role || `Member ${index + 1}`}
                            </p>
                          </div>
                        </div>
                        <div className="grid gap-2 text-sm sm:grid-cols-2">
                          {reg ? (
                            <div>
                              <p className={cn('text-xs', muted)}>Registration</p>
                              <p className="mt-0.5 font-medium text-neutral-800 dark:text-neutral-200">
                                {reg}
                              </p>
                            </div>
                          ) : null}
                          {roll ? (
                            <div>
                              <p className={cn('text-xs', muted)}>Roll</p>
                              <p className="mt-0.5 font-medium text-neutral-800 dark:text-neutral-200">
                                {roll}
                              </p>
                            </div>
                          ) : null}
                          {email ? (
                            <div className="sm:col-span-2">
                              <p className={cn('text-xs', muted)}>Email</p>
                              <p className="mt-0.5 break-all font-medium text-neutral-800 dark:text-neutral-200">
                                {email}
                              </p>
                            </div>
                          ) : null}
                          {phone ? (
                            <div>
                              <p className={cn('text-xs', muted)}>Phone</p>
                              <p className="mt-0.5 font-medium text-neutral-800 dark:text-neutral-200">
                                {phone}
                              </p>
                            </div>
                          ) : null}
                          {branch ? (
                            <div>
                              <p className={cn('text-xs', muted)}>Branch</p>
                              <p className="mt-0.5 font-medium text-neutral-800 dark:text-neutral-200">
                                {branch}
                              </p>
                            </div>
                          ) : null}
                          {semester ? (
                            <div>
                              <p className={cn('text-xs', muted)}>Semester</p>
                              <p className="mt-0.5 font-medium text-neutral-800 dark:text-neutral-200">
                                {semester}
                              </p>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-neutral-200 p-6 text-center dark:border-white/10">
                <div className={cn(iconBox, 'mx-auto h-10 w-10', TONES.neutral)}>
                  <Users size={18} />
                </div>
                <p className={cn('mt-2 text-sm', muted)}>
                  No team member details were included in this submission.
                </p>
              </div>
            )}
          </section>

          {/* 03 Project overview */}
          <section id="submission-project" className={cn(card, 'scroll-mt-28 p-5 sm:p-6')}>
            <SectionHeading
              icon={FolderKanban}
              title="Project overview"
              description="Title, domain, problem, objectives and approach."
              tone="violet"
            />
            <div className="space-y-4">
              <DetailBlock
                label="Project title"
                value={projectTitle}
                icon={FolderKanban}
                tone="violet"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <DetailBlock label="Project domain" value={domain} icon={Layers} tone="sky" />
                <DetailBlock label="Project type" value={projectType} icon={ListChecks} tone="emerald" />
                <DetailBlock label="Start date" value={startDate} icon={CalendarDays} tone="amber" />
                <DetailBlock label="Technology stack" value={technologies} icon={BookOpen} tone="violet" />
              </div>
              <DetailBlock label="Project summary" value={summaryText} icon={FileText} tone="neutral" />
              <DetailBlock label="Problem statement" value={problem} icon={Target} tone="orange" />
              <DetailBlock label="Objectives" value={objectives} icon={Lightbulb} tone="amber" />
              <DetailBlock label="Methodology" value={methodology} icon={ListChecks} tone="sky" />
              <DetailBlock label="Expected outcome" value={expected} icon={CheckCircle2} tone="emerald" />
            </div>
          </section>

        </div>
        <aside aria-label="Submission resources and review" className="faculty-submission-sidebar min-w-0 space-y-5">
          <section id="submission-status" className={cn('scroll-mt-28 rounded-[28px] border p-5 shadow-sm sm:p-6', tints[reviewTone])}>
            <SectionHeading
              icon={ShieldCheck}
              title="Submission status"
              tone={reviewTone}
            />
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={status} />
              {submission.updated_at ? (
                <span className={cn('text-sm', muted)}>
                  Updated {formatDate(submission.updated_at)}
                </span>
              ) : null}
            </div>
            {projectId ? (
              <div className="mt-4">
                <Link
                  to={`/faculty/reviews/${projectId}`}
                  className={cn(primaryButton, 'inline-flex')}
                >
                  Open project review
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            ) : null}
          </section>
          {(facultyName || department) && (
            <section className={cn(card, 'p-5 sm:p-6')}>
              <SectionHeading
                icon={GraduationCap}
                title="Faculty and department"
                tone="amber"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <DetailBlock
                  label="Faculty supervisor"
                  value={facultyName}
                  icon={GraduationCap}
                  tone="amber"
                />
                <DetailBlock
                  label="Department"
                  value={department}
                  icon={Building2}
                  tone="violet"
                />
              </div>
            </section>
          )}

          {(github || demo || linkedin || docs) && (
            <section className={cn(card, 'p-5 sm:p-6')}>
              <SectionHeading icon={Globe} title="Project links" tone="sky" />
              <div className="flex flex-wrap gap-2">
                <ResourceLink href={github} label="GitHub" icon={Github} tone="neutral" />
                <ResourceLink href={demo} label="Live demo" icon={Globe} tone="sky" />
                <ResourceLink href={linkedin} label="LinkedIn" icon={Linkedin} tone="sky" />
                <ResourceLink href={docs} label="Documentation" icon={FileText} tone="violet" />
              </div>
            </section>
          )}

          {(presentation.name || presentation.url) && (
            <section id="submission-presentation" className={cn(card, 'scroll-mt-28 p-5 sm:p-6')}>
              <SectionHeading
                icon={FileText}
                title="Project presentation"
                description="File uploaded by the student."
                tone="orange"
              />
              <div className={cn('rounded-2xl border p-4', tints.amber)}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className={cn(iconBox, 'h-11 w-11', TONES.orange)}>
                      <FileText size={20} />
                    </div>
                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold text-neutral-900 dark:text-white">
                        {presentation.name || 'Presentation file'}
                      </p>
                      <p className={cn('mt-1 text-xs', muted)}>PDF, PPT or PPTX</p>
                      <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={13} />
                        Available
                      </p>
                    </div>
                  </div>
                  {presentation.url ? (
                    <a
                      href={presentation.url}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(secondaryButton, 'shrink-0')}
                    >
                      <Download size={15} />
                      Open / Download
                    </a>
                  ) : (
                    <span className={cn('text-xs', muted)}>
                      Download URL not returned by API
                    </span>
                  )}
                </div>
              </div>
            </section>
          )}

        </aside>
      </div>
    </div>
  );
}
