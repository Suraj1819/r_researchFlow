import { useState, useEffect, useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  User,
  Camera,
  Loader2,
  GraduationCap,
  Link2,
  UserRound,
  Save,
  ChevronRight,
  Home,
  RefreshCw,
  Edit3,
  X,
  Mail,
  BookOpen,
  Building2,
  CalendarDays,
  ExternalLink,
  Github,
  Linkedin,
  Globe,
  Eye,
  Trash2,
  Pen,
  CalendarArrowDown,
  CalendarCheck2Icon,
} from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { supabase } from '../../lib/supabase';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';

const layoutStyles = `
  :where(main, [role="main"]):has(.workspace-page),
  :where(main, [role="main"]) :where(div, section, article):has(.workspace-page),
  :where(div, section, article):has(> .workspace-page) {
    min-inline-size: 0;
    max-inline-size: none !important;
  }

  :where(main, [role="main"]) :where(div, section, article):has(.workspace-page),
  :where(div, section, article):has(> .workspace-page) {
    padding-block-start: 0 !important;
  }

  .workspace-page {
    padding-block-start: 0.5rem;
    box-sizing: border-box;
    container: workspace-page / inline-size;
    padding-inline: clamp(0.5rem, 1.5%, 1.5rem);
    overflow-wrap: anywhere;
  }

  .dashboard-panel { border-radius: 24px; }

  @container workspace-page (max-width: 24rem) {
    .workspace-metric-grid { grid-template-columns: minmax(0, 1fr); }
  }
`;

const BRAND = {
  name: 'ProjectHub',
  tagline: 'Student project workspace',
};

function BrandMark({ size = 40, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={`${BRAND.name} logo`}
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

const card =
  'min-w-0 rounded-[28px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04]';

const muted = 'text-slate-600 dark:text-neutral-400';

const iconBox = 'inline-flex shrink-0 items-center justify-center rounded-[14px]';

const TONES = {
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  emerald:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber:
    'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  violet:
    'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200',
  orange:
    'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  neutral:
    'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300',
};

const ICON = {
  sky: 'text-sky-600 dark:text-sky-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  amber: 'text-amber-600 dark:text-amber-300',
  violet: 'text-violet-600 dark:text-violet-300',
  orange: 'text-orange-600 dark:text-orange-300',
  neutral: 'text-neutral-500 dark:text-neutral-400',
};

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[16px] bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600 sm:px-5';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[16px] border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-neutral-200 dark:hover:bg-white/[0.05] sm:px-4';

const inputClass =
  'rounded-[20px] min-h-11 w-full min-w-0 border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-950 shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 enabled:hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/15 dark:border-white/15 dark:bg-neutral-950/60 dark:text-white dark:placeholder:text-neutral-500 dark:enabled:hover:border-white/30 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20 sm:px-3.5 sm:text-sm';

const labelClass =
  'mb-1.5 block text-xs font-medium text-neutral-700 dark:text-neutral-300';

const readOnlyClass =
  'rounded-xl border border-transparent bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-800 dark:bg-white/[0.04] dark:text-neutral-200';

const professionalLinks = [
  {
    key: 'github_url',
    label: 'GitHub',
    icon: Github,
    tone: 'neutral',
    placeholder: 'https://github.com/username',
  },
  {
    key: 'linkedin_url',
    label: 'LinkedIn',
    icon: Linkedin,
    tone: 'sky',
    placeholder: 'https://linkedin.com/in/username',
  },
  {
    key: 'portfolio_url',
    label: 'Portfolio',
    icon: Globe,
    tone: 'violet',
    placeholder: 'https://your-portfolio.com',
  },
];

const ACADEMIC_YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year', 'Other'];
const SEMESTER_OPTIONS = ['1', '2', '3', '4', '5', '6', '7', '8'];

const getFormValues = (profile) => ({
  full_name: profile?.full_name || '',
  bio: profile?.bio || '',
  registration_number: profile?.registration_number || '',
  roll_number: profile?.roll_number || '',
  academic_year: profile?.academic_year || '',
  semester: profile?.semester || '',
  session_year: profile?.session_year || '',
  branch: profile?.branch || '',
  github_url: profile?.github_url || '',
  linkedin_url: profile?.linkedin_url || '',
  portfolio_url: profile?.portfolio_url || '',
});

function PageBreadcrumb() {
  return (
    <header className={cn(card, 'dashboard-panel flex items-center gap-2.5 px-2.5 py-2 shadow-sm sm:gap-3 sm:px-4 sm:py-2.5')}>
      <BrandMark size={32} className="sm:h-9 sm:w-9" />
      <div className="hidden min-w-0 md:block">
        <p className="text-sm font-semibold leading-4 tracking-tight text-slate-950 dark:text-white">{BRAND.name}</p>
        <p className={cn('mt-0.5 text-xs leading-4', muted)}>{BRAND.tagline}</p>
      </div>

      <span aria-hidden="true" className="mx-1 hidden h-7 w-px bg-slate-200 dark:bg-white/10 md:block" />

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-xs font-medium text-slate-600 dark:text-neutral-300 sm:text-sm">
          <li className="hidden items-center gap-1.5 px-1.5 sm:inline-flex">
            <Home aria-hidden="true" size={14} className="text-slate-400" />
            <span>Workspace</span>
          </li>
          <li className="inline-flex min-w-0 items-center gap-1">
            <ChevronRight aria-hidden="true" size={14} className="hidden shrink-0 text-slate-400 sm:block" />
            <span
              aria-current="page"
              className="inline-flex min-h-8 min-w-0 items-center gap-1.5 rounded-lg bg-indigo-50 px-1.5 font-medium text-indigo-700 ring-1 ring-inset ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/20"
            >
              <UserRound aria-hidden="true" size={14} className="shrink-0" />
              <span>Profile</span>
            </span>
          </li>
        </ol>
      </nav>
    </header>
  );
}

async function loadAcademicDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

export default function ProfilePage() {
  const { profile, user, refreshProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const {
    data: departments = [],
    isFetching: departmentsLoading,
    isError: departmentsFailed,
    refetch: reloadDepartments,
  } = useQuery({
    queryKey: ['researchflow-academic-departments'],
    queryFn: loadAcademicDepartments,
    enabled: isEditing || Boolean(profile?.branch),
    staleTime: 60_000,
    retry: false,
  });
  const branchCode = profile?.branch?.trim();
  const departmentName = departments.find(({ code }) =>
    code?.trim().toUpperCase() === branchCode?.toUpperCase()
  )?.name;
  const branchLabel = departmentName
    ? `${departmentName} (${branchCode})`
    : branchCode || '—';
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const [viewPhotoOpen, setViewPhotoOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletingPhoto, setDeletingPhoto] = useState(false);

  const fileRef = useRef(null);
  const photoMenuRef = useRef(null);

  const { control, register, handleSubmit, reset } = useForm({
    defaultValues: getFormValues(null),
  });

  useEffect(() => {
    if (!isEditing) reset(getFormValues(profile));
  }, [isEditing, profile, reset]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        photoMenuRef.current &&
        !photoMenuRef.current.contains(event.target)
      ) {
        setPhotoMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape' && !deletingPhoto) {
        setPhotoMenuOpen(false);
        setViewPhotoOpen(false);
        setConfirmDeleteOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [deletingPhoto]);

  const onSave = async (values) => {
    if (!values.full_name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        full_name: values.full_name.trim(),
        bio: values.bio.trim() || null,
        registration_number: values.registration_number.trim() || null,
        roll_number: values.roll_number.trim() || null,
        academic_year: values.academic_year.trim() || null,
        semester: values.semester.trim() || null,
        session_year: String(values.session_year ?? '').trim() || null,
        branch: values.branch.trim() || null,
        github_url: values.github_url.trim() || null,
        linkedin_url: values.linkedin_url.trim() || null,
        portfolio_url: values.portfolio_url.trim() || null,
      };

      await api.updateProfile(payload);
      await refreshProfile?.();

      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const onAvatar = async (event) => {
    const file = event.target.files?.[0];

    if (!file || !user) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Choose a JPG, PNG, or WebP image');
      event.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2 MB');
      event.target.value = '';
      return;
    }

    setUploading(true);

    try {
      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const path = `${user.id}/avatar.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, {
          upsert: true,
          contentType: file.type,
        });

      let avatarUrl;

      if (uploadError) {
        const reader = new FileReader();

        const dataUrl = await new Promise((resolve, reject) => {
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error('Could not read image'));
          reader.readAsDataURL(file);
        });

        if (String(dataUrl).length > 500_000) {
          throw new Error(
            'Storage upload failed. Please use an image under 300 KB or configure the avatars bucket.'
          );
        }

        avatarUrl = dataUrl;
      } else {
        const { data } = supabase.storage
          .from('avatars')
          .getPublicUrl(path);

        avatarUrl = `${data.publicUrl}?t=${Date.now()}`;
      }

      await api.updateProfile({ avatar_url: avatarUrl });
      await refreshProfile?.();

      setPhotoMenuOpen(false);
      setViewPhotoOpen(false);
      toast.success('Profile photo updated');
    } catch (error) {
      console.error('Profile photo upload failed:', error);
      toast.error(error?.message || 'Photo upload failed');
    } finally {
      setUploading(false);

      if (fileRef.current) {
        fileRef.current.value = '';
      }
    }
  };

  const onDeleteAvatar = async () => {
    if (!user || !profile?.avatar_url || deletingPhoto) return;

    setDeletingPhoto(true);

    try {
      const avatarUrl = profile.avatar_url;

      const isAvatarStorageUrl =
        avatarUrl.includes('/storage/v1/object/public/avatars/') ||
        avatarUrl.includes('/storage/v1/object/sign/avatars/');

      if (isAvatarStorageUrl) {
        const url = new URL(avatarUrl);
        const marker = '/avatars/';
        const markerIndex = url.pathname.indexOf(marker);

        if (markerIndex !== -1) {
          const storagePath = decodeURIComponent(
            url.pathname.slice(markerIndex + marker.length)
          );

          if (storagePath) {
            const { error } = await supabase.storage
              .from('avatars')
              .remove([storagePath]);

            if (error) throw error;
          }
        }
      }

      await api.updateProfile({ avatar_url: null });
      await refreshProfile?.();

      setPhotoMenuOpen(false);
      setViewPhotoOpen(false);
      setConfirmDeleteOpen(false);

      toast.success('Profile photo deleted');
    } catch (error) {
      console.error('Profile photo deletion failed:', error);
      toast.error(error?.message || 'Could not delete profile photo');
    } finally {
      setDeletingPhoto(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await refreshProfile?.();
      toast.success('Profile refreshed');
    } catch {
      toast.error('Could not refresh profile');
    } finally {
      setRefreshing(false);
    }
  };

  const cancelEdit = () => {
    reset(getFormValues(profile));
    setIsEditing(false);
  };

  const openDeleteConfirmation = () => {
    setPhotoMenuOpen(false);
    setViewPhotoOpen(false);
    setConfirmDeleteOpen(true);
  };

  return (
    <div className="workspace-page w-full min-w-0 space-y-3 pb-6 sm:space-y-5 sm:pb-8">
      <style>{layoutStyles}</style>
      <PageBreadcrumb />
      <section className={cn(card, 'p-4 sm:p-6')}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
              My Profile
            </h1>
            <p className={cn('mt-2 max-w-2xl text-sm leading-6', muted)}>
              View and edit your personal information, academic details and
              professional links.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className={secondaryButton}
            >
              <RefreshCw
                size={15}
                className={refreshing ? 'animate-spin' : ''}
              />
              Refresh
            </button>

            {!isEditing ? (
              <button
                type="button"
                onClick={() => {
                  reset(getFormValues(profile));
                  setIsEditing(true);
                }}
                className={primaryButton}
              >
                <Edit3 size={15} />
                Edit profile
              </button>
            ) : (
              <button
                type="button"
                onClick={cancelEdit}
                className={secondaryButton}
              >
                <X size={15} />
                Cancel
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Profile header and photo actions */}
      <section className={cn(card, 'overflow-hidden')}>
        <div className="h-28 bg-gradient-to-r from-violet-500/15 via-sky-500/15 to-emerald-500/15 dark:from-violet-500/10 dark:via-sky-500/10 dark:to-emerald-500/10 sm:h-36" />

        <div className="relative px-5 pb-6 sm:px-8 sm:pb-8">
          <div
            ref={photoMenuRef}
            className="absolute -top-14 left-5 sm:-top-16 sm:left-8"
          >
            <div className="relative">
              <button
                type="button"
                onClick={() => setPhotoMenuOpen((open) => !open)}
                className="block h-28 w-28 overflow-hidden rounded-full border-4 border-white shadow-xl ring-1 ring-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-neutral-900 dark:ring-white/10 sm:h-32 sm:w-32"
                aria-label="Open profile photo options"
                aria-expanded={photoMenuOpen}
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile?.full_name || 'Profile'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-neutral-100 text-neutral-400 dark:bg-white/10 dark:text-neutral-500">
                    <User size={48} />
                  </div>
                )}
              </button>

              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 shadow-md transition hover:bg-neutral-50 disabled:opacity-60 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300"
                title="Upload photo"
                aria-label="Upload profile photo"
              >
                {uploading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Camera size={15} />
                )}
              </button>

              {photoMenuOpen && (
                <div className="absolute left-1/2 top-full z-30 mt-3 w-48 -translate-x-1/2 overflow-hidden rounded-xl border border-neutral-200 bg-white p-1 shadow-xl dark:border-white/10 dark:bg-neutral-900">
                  {profile?.avatar_url && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoMenuOpen(false);
                        setViewPhotoOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-neutral-700 transition hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-white/[0.06]"
                    >
                      <Eye size={16} className={ICON.sky} />
                      See profile
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => {
                      setPhotoMenuOpen(false);
                      fileRef.current?.click();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50 dark:text-neutral-200 dark:hover:bg-white/[0.06]"
                  >
                    <Camera size={16} className={ICON.violet} />
                    Upload photo
                  </button>

                  {profile?.avatar_url && (
                    <button
                      type="button"
                      disabled={deletingPhoto}
                      onClick={openDeleteConfirmation}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-500/10"
                    >
                      <Trash2 size={16} />
                      Delete photo
                    </button>
                  )}
                </div>
              )}

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={onAvatar}
              />
            </div>
          </div>

          <div className="pt-16 sm:pt-20">
            {isEditing ? (
              <div className="max-w-md">
                <label className={labelClass}>Full name</label>
                <input
                  className={inputClass}
                  placeholder="Your full name"
                  {...register('full_name')}
                />
              </div>
            ) : (
              <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
                {profile?.full_name || 'Your Name'}
              </h2>
            )}

            <div
              className={cn(
                'mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm',
                muted
              )}
            >
              <span className="capitalize">
                {profile?.role || 'Student'}
              </span>

              {user?.email && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Mail size={13} className={ICON.sky} />
                    <span className="break-all">{user.email}</span>
                  </span>
                </>
              )}
            </div>

            <div className="mt-4 max-w-2xl">
              {isEditing ? (
                <div>
                  <label className={labelClass}>Bio</label>
                  <textarea
                    className={cn(inputClass, 'min-h-24 resize-y')}
                    maxLength={500}
                    placeholder="Write a short introduction about yourself..."
                    {...register('bio')}
                  />
                </div>
              ) : (
                <p className="text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                  {profile?.bio ||
                    'No bio added yet. Click “Edit profile” to add one.'}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Academic stats */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className={cn(card, 'flex items-center gap-4 p-5')}>
          <div className={cn(iconBox, 'h-11 w-11', TONES.sky)}>
            <BookOpen size={20} />
          </div>
          <div className="min-w-0">
            <p className={cn('text-sm', muted)}>Registration No.</p>
            <p className="mt-0.5 truncate font-semibold text-neutral-900 dark:text-white">
              {profile?.registration_number || '—'}
            </p>
          </div>
        </div>

        <div className={cn(card, 'flex items-center gap-4 p-5')}>
          <div className={cn(iconBox, 'h-11 w-11', TONES.violet)}>
            <Pen size={20} />
          </div>
          <div className="min-w-0">
            <p className={cn('text-sm', muted)}>Roll Number</p>
            <p className="mt-0.5 truncate font-semibold text-neutral-900 dark:text-white">
              {profile?.roll_number || '—'}
            </p>
          </div>
        </div>

        <div className={cn(card, 'flex items-center gap-4 p-5')}>
          <div className={cn(iconBox, 'h-11 w-11', TONES.emerald)}>
            <CalendarDays size={20} />
          </div>
          <div className="min-w-0">
            <p className={cn('text-sm', muted)}>Academic Year</p>
            <p className="mt-0.5 truncate font-semibold text-neutral-900 dark:text-white">
              {profile?.academic_year || '—'}
            </p>
          </div>
        </div>

        <div className={cn(card, 'flex items-center gap-4 p-5')}>
          <div className={cn(iconBox, 'h-11 w-11', TONES.amber)}>
            <CalendarCheck2Icon size={20} />
          </div>
          <div className="min-w-0">
            <p className={cn('text-sm', muted)}>Semester</p>
            <p className="mt-0.5 truncate font-semibold text-neutral-900 dark:text-white">
              {profile?.semester || '—'}
            </p>
          </div>
        </div>
        <div className={cn(card, 'flex items-center gap-4 p-5')}>
          <div className={cn(iconBox, 'h-11 w-11', TONES.sky)}>
            <CalendarDays size={20} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className={cn('text-sm', muted)}>Session</p>
            <p className="mt-0.5 break-words font-semibold text-neutral-900 dark:text-white">
              {profile?.session_year || '—'}
            </p>
          </div>
        </div>

        <div className={cn(card, 'flex items-center gap-4 p-5')}>
          <div className={cn(iconBox, 'h-11 w-11', TONES.violet)}>
            <Building2 size={20} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className={cn('text-sm', muted)}>Branch</p>
            <p className="mt-0.5 break-words font-semibold text-neutral-900 dark:text-white">
              {branchLabel}
            </p>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit(onSave)} className="space-y-6">
        {/* Academic information */}
        <section className={cn(card, 'p-5 sm:p-6')}>
          <div className="mb-5 flex items-center gap-3">
            <div className={cn(iconBox, 'h-10 w-10', TONES.violet)}>
              <GraduationCap size={18} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                Academic Information
              </h3>
              <p className={cn('text-xs', muted)}>
                Your college identifiers and current study details
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-registration_number" className={labelClass}>Registration number</label>
              {isEditing ? (
                <input
                  className={inputClass}
                  id="profile-registration_number"
                  placeholder="Registration number"
                  {...register('registration_number')}
                />
              ) : (
                <p className={readOnlyClass}>
                  {profile?.registration_number || '—'}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-roll_number" className={labelClass}>Roll number</label>
              {isEditing ? (
                <input
                  className={inputClass}
                  id="profile-roll_number"
                  placeholder="Roll number"
                  {...register('roll_number')}
                />
              ) : (
                <p className={readOnlyClass}>
                  {profile?.roll_number || '—'}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-academic_year" className={labelClass}>Academic year</label>
              {isEditing ? (
                <select id="profile-academic_year" className={inputClass} {...register('academic_year')}>
                  <option value="">Select academic year</option>
                  {profile?.academic_year && !ACADEMIC_YEAR_OPTIONS.includes(String(profile.academic_year)) && (
                    <option value={profile.academic_year}>{profile.academic_year}</option>
                  )}
                  {ACADEMIC_YEAR_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              ) : (
                <p className={readOnlyClass}>
                  {profile?.academic_year || '—'}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-semester" className={labelClass}>Semester</label>
              {isEditing ? (
                <select id="profile-semester" className={inputClass} {...register('semester')}>
                  <option value="">Select semester</option>
                  {profile?.semester && !SEMESTER_OPTIONS.includes(String(profile.semester)) && (
                    <option value={profile.semester}>{profile.semester}</option>
                  )}
                  {SEMESTER_OPTIONS.map((option) => (
                    <option key={option} value={option}>{`Semester ${option}`}</option>
                  ))}
                </select>
              ) : (
                <p className={readOnlyClass}>
                  {profile?.semester || '—'}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-session-year" className={labelClass}>Session</label>
              {isEditing ? (
                <input
                  id="profile-session-year"
                  className={inputClass}
                  placeholder="e.g. 2026-27"
                  {...register('session_year')}
                />
              ) : (
                <p className={readOnlyClass}>{profile?.session_year || '—'}</p>
              )}
            </div>

            <div>
              <label htmlFor="profile-branch" className={labelClass}>Branch</label>
              {isEditing ? (
                <>
                  <Controller
                    name="branch"
                    control={control}
                    render={({ field }) => (
                      <select id="profile-branch" className={cn(inputClass, 'rounded-full')} {...field}>
                        <option value="">{departmentsLoading && !departments.length ? 'Loading branches…' : 'Select branch'}</option>
                        {field.value && !departments.some(({ code }) => code === field.value) && (
                          <option value={field.value}>{field.value} (saved)</option>
                        )}
                        {departments.map(({ code, name }) => (
                          <option key={code} value={code}>{name} ({code})</option>
                        ))}
                      </select>
                    )}
                  />
                  {!departmentsLoading && !departments.length && (
                    <p role="status" className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                      {departmentsFailed ? 'Could not load branches.' : 'No active branches are available.'}{' '}
                      <button type="button" onClick={() => reloadDepartments()} className="rounded font-semibold text-indigo-700 underline dark:text-indigo-300">
                        Retry
                      </button>
                    </p>
                  )}
                </>
              ) : (
                <p className={readOnlyClass}>{branchLabel}</p>
              )}
            </div>
          </div>
        </section>

        {/* Professional links */}
        <section className={cn(card, 'p-5 sm:p-6')}>
          <div className="mb-5 flex items-center gap-3">
            <div className={cn(iconBox, 'h-10 w-10', TONES.emerald)}>
              <Link2 size={18} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                Professional Links
              </h3>
              <p className={cn('text-xs', muted)}>
                Share your work and profiles with teammates
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {professionalLinks.map((item) => {
              const Icon = item.icon;
              const value = profile?.[item.key];

              return (
                <div
                  key={item.key}
                  className="rounded-xl border border-neutral-100 bg-neutral-50/80 p-4 dark:border-white/[0.06] dark:bg-white/[0.03]"
                >
                  <div className="mb-3 flex items-center gap-2.5">
                    <span
                      className={cn(iconBox, 'h-9 w-9', TONES[item.tone])}
                    >
                      <Icon size={16} />
                    </span>
                    <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                      {item.label}
                    </span>
                  </div>

                  {isEditing ? (
                    <input
                      className={inputClass}
                      type="url"
                      placeholder={item.placeholder}
                      {...register(item.key, {
                        validate: (value) => {
                          if (!value?.trim()) return true;

                          try {
                            const url = new URL(value.trim());

                            return (
                              ['http:', 'https:'].includes(url.protocol) ||
                              'Use a valid HTTP or HTTPS URL'
                            );
                          } catch {
                            return 'Enter a valid URL including https://';
                          }
                        },
                      })}
                    />
                  ) : value ? (
                    <div className="space-y-3">
                      <p className="truncate text-sm text-neutral-600 dark:text-neutral-300">
                        {value.replace(/^https?:\/\//, '')}
                      </p>
                      <a
                        href={value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          secondaryButton,
                          'min-h-9 w-full text-xs'
                        )}
                      >
                        Open
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  ) : (
                    <p className={cn('text-sm', muted)}>Not provided</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {isEditing && (
          <div className="sticky bottom-4 z-10 flex justify-end gap-2">
            <button
              type="button"
              onClick={cancelEdit}
              disabled={saving}
              className={secondaryButton}
            >
              <X size={15} />
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className={cn(primaryButton, 'min-h-11 px-6 shadow-lg')}
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save changes
                </>
              )}
            </button>
          </div>
        )}
      </form>

      {/* Full-screen profile photo preview */}
      {viewPhotoOpen && profile?.avatar_url && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setViewPhotoOpen(false)}
          role="presentation"
        >
          <button
            type="button"
            onClick={() => setViewPhotoOpen(false)}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Close profile photo"
          >
            <X size={20} />
          </button>

          <div
            className="w-full max-w-lg text-center"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Profile photo preview"
          >
            <img
              src={profile.avatar_url}
              alt={profile.full_name || 'Profile photo'}
              className="mx-auto max-h-[75vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />

            <p className="mt-4 text-base font-medium text-white">
              {profile.full_name || 'Your Name'}
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  setViewPhotoOpen(false);
                  fileRef.current?.click();
                }}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-medium text-neutral-900 transition hover:bg-neutral-200 disabled:opacity-50"
              >
                <Camera size={16} />
                Change photo
              </button>

              <button
                type="button"
                onClick={openDeleteConfirmation}
                disabled={deletingPhoto}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                <Trash2 size={16} />
                Delete photo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-app delete confirmation modal: no browser confirm popup */}
      {confirmDeleteOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deletingPhoto) {
              setConfirmDeleteOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-photo-title"
            className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
              <Trash2 size={22} />
            </div>

            <h3
              id="delete-photo-title"
              className="mt-4 text-center text-lg font-semibold text-neutral-900 dark:text-white"
            >
              Delete profile photo?
            </h3>

            <p className="mt-2 text-center text-sm leading-6 text-neutral-500 dark:text-neutral-400">
              Your current profile photo will be removed. You can upload
              another one anytime.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={deletingPhoto}
                onClick={() => setConfirmDeleteOpen(false)}
                className={secondaryButton}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deletingPhoto}
                onClick={onDeleteAvatar}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingPhoto ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={15} />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
