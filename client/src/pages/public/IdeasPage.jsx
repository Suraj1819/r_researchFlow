import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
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

const ArrowRight = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M3 10.5h12L10 5.5l2-2L21 12l-9 8.5-2-2 5-5H3Z" />
  </Icon>
);

const ArrowLeft = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M21 10.5H9l5-5-2-2L3 12l9 8.5 2-2-5-5h12Z" />
  </Icon>
);

const BookOpen = (p) => (
  <Icon {...p}><path d="M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z" /></Icon>
);

const Code2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M7.4 5 1 12l6.4 7 2-2L5 12l4.4-5zm9.2 0-2 2 4.4 5-4.4 5 2 2 6.4-7zM12 4h2.5L12 20H9.5z" />
  </Icon>
);

const Filter = (p) => (
  <Icon {...p}><path d="M3.25 5.5A1.25 1.25 0 0 1 4.5 4.25h15a1.25 1.25 0 0 1 .96 2.05l-5.71 6.85v4.88c0 .48-.27.92-.7 1.13l-2.75 1.38a1.25 1.25 0 0 1-1.8-1.12v-6.27L3.54 6.3a1.25 1.25 0 0 1-.29-.8Z" /></Icon>
);

const FolderKanban = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z" /></Icon>
);

const Layers = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2 2 7l10 5 10-5-10-5ZM3 10l9 4.5 9-4.5 1 2-10 5-10-5Zm0 5 9 4.5 9-4.5 1 2-10 5-10-5Z" />
  </Icon>
);

const Lightbulb = (props) => (
  <Icon {...props}><path d="M12 2a7 7 0 0 1 5 12c-1 1-1.5 2-1.5 3h-7c0-1-.5-2-1.5-3a7 7 0 0 1 5-12ZM9 19h6v2H9Z" /></Icon>
);

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const Plus = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z" />
  </Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" /></Icon>
);

const Search = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M10.75 3a7.75 7.75 0 1 0 4.82 13.82l3.87 3.87a1.3 1.3 0 0 0 1.84-1.84l-3.87-3.87A7.75 7.75 0 0 0 10.75 3ZM5.6 10.75a5.15 5.15 0 1 1 10.3 0 5.15 5.15 0 0 1-10.3 0Z" /></Icon>
);

const Sparkles = (props) => (
  <Icon {...props}><path d="M12 2l2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7ZM20 2l.7 2.3L23 5l-2.3.7L20 8l-.7-2.3L17 5l2.3-.7Z" /></Icon>
);

const Target = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
  </Icon>
);

const X = (p) => (
  <Icon {...p}><path d="M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z" /></Icon>
);

/* -------------------------------------------------------
   Styles (neutral cards, coloured icons)
------------------------------------------------------- */

const layoutStyles = `
  .ideas-page {
    box-sizing: border-box;
    container: ideas-page / inline-size;
    overflow-wrap: anywhere;
  }

  .dashboard-panel { border-radius: 24px; }

  .ideas-grid, .ideas-stats, .ideas-filters { grid-template-columns: minmax(0, 1fr); }
  @container ideas-page (min-width: 25rem) {
    .ideas-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container ideas-page (min-width: 44rem) {
    .ideas-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ideas-filters { grid-template-columns: minmax(0, 1fr) minmax(0, 0.6fr) minmax(0, 0.6fr); }
  }
  @container ideas-page (min-width: 64rem) {
    .ideas-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .ideas-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
`;

const card =
  'min-w-0 rounded-[18px] border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-800 sm:rounded-[22px]';

const insetSurface = 'border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800';

const muted = 'text-zinc-600 dark:text-zinc-400';

const iconBox = 'flex shrink-0 items-center justify-center rounded-full';

const TONES = {
  sky: 'bg-zinc-100 text-sky-700 dark:bg-zinc-700 dark:text-sky-300',
  emerald: 'bg-zinc-100 text-emerald-700 dark:bg-zinc-700 dark:text-emerald-300',
  amber: 'bg-zinc-100 text-amber-700 dark:bg-zinc-700 dark:text-amber-300',
  violet: 'bg-zinc-50 text-zinc-700 dark:bg-zinc-500/15 dark:text-zinc-200',
  red: 'bg-zinc-100 text-red-700 dark:bg-zinc-700 dark:text-red-300',
  neutral: 'bg-zinc-100 text-zinc-600 dark:bg-white/[0.07] dark:text-zinc-300',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  violet: 'text-violet-600 dark:text-violet-300',
};

const IDEAS_PER_PAGE = 12;

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#3D5875] bg-[#3D5875] px-4 text-sm font-semibold text-white shadow-sm transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#6885A5] dark:bg-[#4B6582] sm:px-5';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-700 shadow-sm transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-zinc-200 sm:px-4';

const fieldClass =
  'rounded-full min-h-11 w-full min-w-0 border border-zinc-200 bg-white py-2.5 text-base text-zinc-950 shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-4 focus:ring-zinc-500/15 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/15 dark:border-white/15 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20 sm:text-sm';

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

const DIFFICULTY = {
  easy: { label: 'Easy', tone: 'emerald', order: 0 },
  medium: { label: 'Intermediate', tone: 'sky', order: 1 },
  hard: { label: 'Hard', tone: 'amber', order: 2 },
  advanced: { label: 'Advanced', tone: 'violet', order: 3 },
};

function normalizeDifficulty(value) {
  const difficulty = String(value || 'medium').toLowerCase().trim();

  if (difficulty.includes('beginner') || difficulty === 'easy') return 'easy';
  if (difficulty.includes('intermediate') || difficulty === 'medium') return 'medium';
  if (difficulty.includes('advanced')) return 'advanced';
  if (difficulty.includes('hard') || difficulty.includes('expert')) return 'hard';

  return DIFFICULTY[difficulty] ? difficulty : 'medium';
}

function getDifficulty(idea) {
  return normalizeDifficulty(idea.difficulty || idea.level || idea.difficulty_level);
}

function getCategory(idea) {
  const value = typeof idea.category === 'object' ? idea.category?.name : idea.category;
  return value || idea.category_name || '';
}

function getTechnologies(idea) {
  if (Array.isArray(idea.technologies)) return idea.technologies;
  if (Array.isArray(idea.tech_stack)) return idea.tech_stack;
  return [];
}

function techName(technology) {
  return typeof technology === 'string'
    ? technology
    : technology?.name || technology?.title || 'Technology';
}

function getIdeas(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.ideas)) return response.ideas;
  if (Array.isArray(response?.data?.ideas)) return response.data.ideas;
  if (Array.isArray(response?.data)) return response.data;
  return [];
}

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

function SummaryCard({ label, value, hint, icon: Icon, tone }) {
  return (
    <div className={cn(card, 'flex min-w-0 items-start justify-between gap-3 p-4 sm:p-5')}>
      <div className="min-w-0">
        <p className={cn('text-sm', muted)}>{label}</p>
        <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          {value}
        </p>
        <p className={cn('mt-1 text-xs', muted)}>{hint}</p>
      </div>

      <span className={cn(iconBox, 'h-11 w-11', TONES[tone])}>
        <Icon size={19} />
      </span>
    </div>
  );
}

function IdeaSkeleton() {
  return (
    <div className="space-y-6">
      <div className="ideas-stats hidden gap-4 md:grid">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className={cn(card, 'h-32 animate-pulse bg-zinc-50 dark:bg-white/[0.02]')} />
        ))}
      </div>

      <div className={cn(card, 'h-36 animate-pulse bg-zinc-50 dark:bg-white/[0.02]')} />

      <div className="ideas-grid grid gap-4">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className={cn(card, 'h-64 animate-pulse bg-zinc-50 dark:bg-white/[0.02]')} />
        ))}
      </div>
    </div>
  );
}

function EmptyState({ filtered, onClear }) {
  return (
    <div className={cn(card, 'border-dashed px-5 py-14 text-center')}>
      <div className={cn(iconBox, 'mx-auto h-14 w-14 rounded-2xl', filtered ? TONES.sky : TONES.violet)}>
        {filtered ? <Search size={24} /> : <Lightbulb size={24} />}
      </div>

      <h3 className="mt-4 font-semibold text-zinc-900 dark:text-white">
        {filtered ? 'No matching ideas' : 'No project ideas available'}
      </h3>

      <p className={cn('mx-auto mt-2 max-w-md text-sm leading-6', muted)}>
        {filtered
          ? 'Try a different search term, category or difficulty level.'
          : 'Project ideas will appear here when they are available.'}
      </p>

      {filtered && (
        <button type="button" onClick={onClear} className={cn(secondaryButton, 'mt-5')}>
          <X size={15} />
          Clear filters
        </button>
      )}
    </div>
  );
}

function IdeaCard({ idea, onUse, isPending }) {
  const difficulty = getDifficulty(idea);
  const meta = DIFFICULTY[difficulty];
  const technologies = getTechnologies(idea);
  const category = getCategory(idea);

  const title = idea.title || idea.name || 'Untitled idea';
  const description =
    idea.problem_statement ||
    idea.description ||
    idea.short_description ||
    'Explore this idea and develop it into a project.';

  return (
    <article className={cn(card, 'group flex h-full min-w-0 flex-col p-4 focus-within:ring-2 focus-within:ring-zinc-500/25 sm:p-5')}>
      <div className={cn('flex flex-wrap items-center justify-between gap-2 rounded-[20px] border p-3', insetSurface)}>
        <span className={cn(iconBox, 'h-11 w-11', TONES[meta.tone])}>
          <Lightbulb size={21} />
        </span>

        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', TONES[meta.tone])}>
          <Target size={12} className={ICON[meta.tone]} />
          {meta.label}
        </span>
      </div>

      <div className="mt-4 min-w-0 flex-1">
        <h3 className="break-words text-base font-semibold text-zinc-900 dark:text-white">
          {title}
        </h3>

        <p className={cn('mt-2 line-clamp-3 break-words text-sm leading-6', muted)}>
          {description}
        </p>

        {category && (
          <div className="mt-3 flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
            <Layers size={15} className={cn('shrink-0', ICON.amber)} />
            <span className="break-words">{category}</span>
          </div>
        )}

        {technologies.length > 0 && (
          <div className="mt-4">
            <div className={cn('mb-2 flex items-center gap-1.5 text-xs font-medium', muted)}>
              <Code2 size={13} className={ICON.violet} />
              Suggested technologies
            </div>

            <div className="flex flex-wrap gap-1.5">
              {technologies.slice(0, 5).map((technology, index) => (
                <span
                  key={`${techName(technology)}-${index}`}
                  className="max-w-full truncate rounded-full border border-zinc-100 bg-zinc-50/60 px-2.5 py-1 text-xs text-zinc-800 dark:border-zinc-400/20 dark:bg-zinc-500/10 dark:text-zinc-200"
                >
                  {techName(technology)}
                </span>
              ))}

              {technologies.length > 5 && (
                <span className={cn('rounded-lg border border-zinc-200 px-2.5 py-1 text-xs dark:border-white/10', muted)}>
                  +{technologies.length - 5}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-zinc-100 pt-4 dark:border-white/[0.06]">
        <button
          type="button"
          onClick={() => onUse(idea)}
          disabled={isPending}
          className={cn(primaryButton, 'w-full')}
        >
          {isPending ? <Loader2 size={15} className="animate-spin" /> : <Plus size={16} />}
          Use this idea
          {!isPending && <ArrowRight size={15} aria-hidden="true" className="motion-safe:transition-transform " />}
        </button>
      </div>
    </article>
  );
}

/* -------------------------------------------------------
   Page
------------------------------------------------------- */

const DIFFICULTY_FILTERS = [
  { value: 'all', label: 'All levels' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Intermediate' },
  { value: 'hard', label: 'Hard' },
  { value: 'advanced', label: 'Advanced' },
];

export default function IdeasPage() {
  const pageRef = useRef(null);
  const ideasHeadingRef = useRef(null);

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

  const navigate = useNavigate();
  const auth = useAuth();
  const isAuthenticated = auth?.isAuthenticated ?? true;

  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sort, setSort] = useState('default');
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ['ideas'],
    queryFn: () => api.listIdeas(),
    enabled: isAuthenticated,
  });

  const ideas = useMemo(() => getIdeas(data), [data]);

  const categories = useMemo(
    () => [...new Set(ideas.map(getCategory).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [ideas],
  );

  const stats = useMemo(
    () => ({
      total: ideas.length,
      easy: ideas.filter((idea) => getDifficulty(idea) === 'easy').length,
      medium: ideas.filter((idea) => getDifficulty(idea) === 'medium').length,
      advanced: ideas.filter((idea) => ['hard', 'advanced'].includes(getDifficulty(idea))).length,
      categories: categories.length,
    }),
    [ideas, categories],
  );

  const filteredIdeas = useMemo(() => {
    const term = search.trim().toLowerCase();

    const list = ideas.filter((idea) => {
      if (difficultyFilter !== 'all' && getDifficulty(idea) !== difficultyFilter) return false;
      if (categoryFilter !== 'all' && getCategory(idea) !== categoryFilter) return false;
      if (!term) return true;

      const searchable = [
        idea.title,
        idea.name,
        idea.problem_statement,
        idea.description,
        idea.short_description,
        getCategory(idea),
        ...getTechnologies(idea).map(techName),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchable.includes(term);
    });

    if (sort === 'az') {
      return [...list].sort((a, b) =>
        String(a.title || a.name || '').localeCompare(String(b.title || b.name || '')),
      );
    }

    if (sort === 'easiest') {
      return [...list].sort((a, b) => DIFFICULTY[getDifficulty(a)].order - DIFFICULTY[getDifficulty(b)].order);
    }

    if (sort === 'hardest') {
      return [...list].sort((a, b) => DIFFICULTY[getDifficulty(b)].order - DIFFICULTY[getDifficulty(a)].order);
    }

    return list;
  }, [ideas, search, difficultyFilter, categoryFilter, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredIdeas.length / IDEAS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const startIndex = (currentPage - 1) * IDEAS_PER_PAGE;
  const visibleIdeas = filteredIdeas.slice(startIndex, startIndex + IDEAS_PER_PAGE);

  function changePage(nextPage) {
    setPage(nextPage);
    ideasHeadingRef.current?.focus({ preventScroll: true });
    ideasHeadingRef.current?.scrollIntoView({ block: 'start' });
  }

  const useIdeaMutation = useMutation({
    mutationFn: (ideaId) => api.useIdea(ideaId),
    onSuccess: (response) => {
      toast.success('Project created from idea');

      if (response?.project?.id) {
        navigate(`/app/projects/${response.project.id}/setup`);
      } else {
        navigate('/app/projects');
      }
    },
    onError: (mutationError) => {
      toast.error(mutationError?.message || 'Could not use this idea');
    },
  });

  const hasFilters =
    Boolean(search.trim()) || difficultyFilter !== 'all' || categoryFilter !== 'all';

  function clearFilters() {
    setPage(1);
    setSearch('');
    setDifficultyFilter('all');
    setCategoryFilter('all');
  }

  async function handleRefresh() {
    const result = await refetch();
    if (result.isError) toast.error('Could not refresh project ideas');
  }

  const dash = isLoading || isError;

  return (
    <div ref={pageRef} className="ideas-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Project ideas', icon: Lightbulb }]} />
      </div>
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-500/20 dark:text-zinc-200 dark:ring-zinc-400/25 sm:h-14 sm:w-14">
              <FolderKanban size={23} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
                Project ideas
              </h1>
              <p className={cn('mt-1 max-w-2xl text-sm leading-5 sm:leading-6', muted)}>
                Discover project topics, explore technologies and turn a promising idea into your next project.
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:flex sm:w-auto sm:flex-wrap">
            <button type="button" onClick={handleRefresh} disabled={isFetching} className={secondaryButton}>
              <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
              Refresh
            </button>

            <Link to="/app/projects/new" className={primaryButton}>
              <Plus size={16} />
              New project
            </Link>
          </div>
        </div>
      </section>

      {/* Summary */}
      <section className="ideas-stats hidden gap-4 md:grid" aria-label="Idea summary">
        <SummaryCard label="Total ideas" value={dash ? '—' : stats.total} hint="Available project topics" icon={Lightbulb} tone="violet" />
        <SummaryCard label="Easy ideas" value={dash ? '—' : stats.easy} hint="A good starting point" icon={Sparkles} tone="emerald" />
        <SummaryCard label="Intermediate" value={dash ? '—' : stats.medium} hint="Build practical skills" icon={Code2} tone="sky" />
        <SummaryCard
          label="Categories"
          value={dash ? '—' : stats.categories}
          hint={`${dash ? '—' : stats.advanced} hard or advanced`}
          icon={FolderKanban}
          tone="amber"
        />
      </section>

      {/* Error */}
      {isError && (
        <div className={cn(card, 'flex items-start gap-3 p-4 text-sm')}>
          <span className={cn(iconBox, 'h-9 w-9', TONES.red)}>
            <AlertCircle size={17} />
          </span>

          <div className="min-w-0 flex-1">
            <p className="font-semibold text-zinc-900 dark:text-white">Unable to load project ideas</p>
            <p className={cn('mt-1 break-words', muted)}>
              {error?.message || 'Something went wrong while loading ideas.'}
            </p>
            <button type="button" onClick={handleRefresh} disabled={isFetching} className={cn(secondaryButton, 'mt-3 min-h-9 px-3 text-xs')}>
              <RefreshCw size={13} className={isFetching ? 'animate-spin' : ''} />
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <section className={cn(card, 'space-y-4 p-4 sm:p-5')}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className={cn(iconBox, 'h-9 w-9', TONES.sky)}>
              <Filter size={16} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Find an idea</h2>
              <p className={cn('text-sm', muted)}>Search topics or filter by category and difficulty.</p>
            </div>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className={cn(secondaryButton, 'min-h-11')}
            >
              <X size={14} />
              Clear all
            </button>
          )}
        </div>

        <div className="ideas-filters grid gap-3">
          <label className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-full border border-zinc-300 bg-white px-4 text-zinc-700 focus-within:border-zinc-500 focus-within:ring-2 focus-within:ring-zinc-500/20 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200">
            <Search size={16} className="pointer-events-none shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search project ideas…"
              aria-label="Search project ideas"
              className="min-h-10 min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-base outline-none placeholder:text-zinc-500 focus:ring-0 dark:placeholder:text-zinc-400 sm:text-sm"
            />
          </label>

          <select
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value);
              setPage(1);
            }}
            className={cn(fieldClass, 'px-3.5')}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
            className={cn(fieldClass, 'px-3.5')}
            aria-label="Sort ideas"
          >
            <option value="default">Default order</option>
            <option value="az">Title A to Z</option>
            <option value="easiest">Easiest first</option>
            <option value="hardest">Hardest first</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className={cn('mr-1 inline-flex items-center gap-1.5 text-xs font-medium', muted)}>
            <Target size={14} className={ICON.amber} />
            Difficulty
          </span>

          {DIFFICULTY_FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setDifficultyFilter(item.value);
                setPage(1);
              }}
              aria-pressed={difficultyFilter === item.value}
              className={cn(
                'min-h-11 rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400',
                difficultyFilter === item.value
                  ? 'bg-zinc-50 font-semibold text-zinc-800 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-500/15 dark:text-zinc-200 dark:ring-zinc-400/30'
                  : 'border border-zinc-200 text-zinc-600 dark:border-white/10 dark:text-zinc-300 ',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Ideas */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className={cn(iconBox, 'h-9 w-9', TONES.emerald)}>
            <BookOpen size={17} />
          </span>
          <div>
            <h2 ref={ideasHeadingRef} tabIndex={-1} className="scroll-mt-20 text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
              Explore ideas
            </h2>
            <p className={cn('text-sm', muted)}>
              {isLoading ? 'Loading project ideas...' : `${filteredIdeas.length} of ${ideas.length} ideas`}
            </p>
          </div>
        </div>

        {isLoading ? (
          <IdeaSkeleton />
        ) : isError ? null : filteredIdeas.length === 0 ? (
          <EmptyState filtered={hasFilters} onClear={clearFilters} />
        ) : (
          <>
            <div className="ideas-grid grid min-w-0 gap-4">
              {visibleIdeas.map((idea, index) => (
                <IdeaCard
                  key={idea.id ?? idea.slug ?? `${idea.title || idea.name}-${startIndex + index}`}
                  idea={idea}
                  onUse={(item) => {
                    if (!item.id) {
                      toast.error('This idea does not have a valid ID');
                      return;
                    }

                    useIdeaMutation.mutate(item.id);
                  }}
                  isPending={useIdeaMutation.isPending && useIdeaMutation.variables === idea.id}
                />
              ))}
            </div>
            {pageCount > 1 && (
              <nav aria-label="Ideas pagination" className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-between">
                <button type="button" onClick={() => changePage(currentPage - 1)} disabled={currentPage === 1} className={secondaryButton}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  Previous
                </button>
                <p aria-live="polite" className={cn('col-span-2 row-start-1 text-center text-sm sm:order-none', muted)}>
                  Page {currentPage} of {pageCount}
                </p>
                <button type="button" onClick={() => changePage(currentPage + 1)} disabled={currentPage === pageCount} className={secondaryButton}>
                  Next
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}