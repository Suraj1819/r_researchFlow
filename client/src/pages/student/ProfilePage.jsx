import { mergePrefill, useAssistantPrefill } from '../../lib/assistantPrefill';
import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Controller, useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  GraduationCap,
  Link2,
  Edit3,
  Building2,
  Github,
  Linkedin,
  Globe,
  Pen,
  CalendarArrowDown,
  CalendarCheck2Icon,
} from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { supabase } from '../../lib/supabase';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';
import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';

function Icon({ children, size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const User = (p) => (
  <Icon {...p}><path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" /></Icon>
);

const Camera = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M8 4h8l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2Zm4 5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" /></Icon>
);

const Loader2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7Z" />
  </Icon>
);

const UserRound = (p) => (
  <Icon {...p}><path d="M12 2.75a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM4.25 19.25c0-3.35 3.32-6 7.75-6s7.75 2.65 7.75 6v.35c0 .91-.74 1.65-1.65 1.65H5.9c-.91 0-1.65-.74-1.65-1.65v-.35Z" /></Icon>
);

const Save = (props) => (
  <Icon {...props}><path fillRule="evenodd" d="M5 2h12l5 5v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a3 3 0 0 1 3-3Zm1 2v6h11V4Zm0 10v6h12v-6Z" /></Icon>
);

const RefreshCw = (p) => (
  <Icon {...p}><path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" /></Icon>
);

const X = (p) => (
  <Icon {...p}><path d="M6.22 6.22a1.3 1.3 0 0 1 1.84 0L12 10.16l3.94-3.94a1.3 1.3 0 1 1 1.84 1.84L13.84 12l3.94 3.94a1.3 1.3 0 1 1-1.84 1.84L12 13.84l-3.94 3.94a1.3 1.3 0 1 1-1.84-1.84L10.16 12 6.22 8.06a1.3 1.3 0 0 1 0-1.84Z" /></Icon>
);

const Mail = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 3v2l8 5 8-5V7l-8 5Z" />
  </Icon>
);

const BookOpen = (p) => (
  <Icon {...p}><path d="M3.75 4.25A1.75 1.75 0 0 0 2 6v11.5c0 .97.78 1.75 1.75 1.75h5.72c.77 0 1.5.31 2.03.86V6.45A3.95 3.95 0 0 0 8.5 5.1H3.75v-.85Zm16.5 0v.85H15.5c-1.15 0-2.23.49-3 1.35v13.66c.53-.55 1.26-.86 2.03-.86h5.72c.97 0 1.75-.78 1.75-1.75V6c0-.97-.78-1.75-1.75-1.75Z" /></Icon>
);

const CalendarDays = (p) => (
  <Icon {...p}><path fillRule="evenodd" clipRule="evenodd" d="M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z" /></Icon>
);

const ExternalLink = (p) => (
  <Icon {...p}><path d="M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z" /></Icon>
);

const Eye = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M12 4c4.2 0 8 3 10 8-2 5-5.8 8-10 8S4 17 2 12c2-5 5.8-8 10-8Zm0 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 1 1 0-6Z" />
  </Icon>
);

const Trash2 = (props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M9 2h6l1 2h5v2H3V4h5Zm-4 6h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z" />
  </Icon>
);

const layoutStyles = `
  .profile-page {
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: none;
    padding-block-start: 0.35rem;
    padding-inline: clamp(0.4rem, 1.2%, 1.25rem);
    overflow-wrap: anywhere;
  }
`;

const card =
  'min-w-0 rounded-[18px] border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900 sm:rounded-[22px]';

const muted = 'text-zinc-600 dark:text-zinc-400';

const iconBox = 'inline-flex shrink-0 items-center justify-center rounded-full';

const TONES = {
  sky: 'bg-zinc-50 text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-300',
  emerald:
    'bg-zinc-50 text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-300',
  amber:
    'bg-zinc-50 text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-300',
  violet:
    'bg-zinc-50 text-zinc-700 dark:bg-zinc-500/15 dark:text-zinc-200',
  orange:
    'bg-zinc-50 text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-300',
  neutral:
    'bg-zinc-100 text-zinc-600 dark:bg-white/[0.07] dark:text-zinc-300',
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
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-zinc-900 px-4 text-sm font-semibold text-white shadow-sm transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 sm:px-5';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-700 shadow-sm transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-400/25 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-transparent dark:text-zinc-200 sm:px-4';

const inputClass =
  'rounded-[20px] min-h-11 w-full min-w-0 border border-zinc-300 bg-white px-3 py-2.5 text-base text-zinc-950 shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-4 focus:ring-zinc-500/15 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-60 aria-[invalid=true]:border-zinc-500 aria-[invalid=true]:focus:ring-zinc-500/15 dark:border-white/15 dark:bg-zinc-950/60 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20 sm:px-3.5 sm:text-sm';

const labelClass =
  'mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300';

const readOnlyClass =
  'rounded-xl border border-transparent bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-800 dark:bg-white/[0.04] dark:text-zinc-200';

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

async function loadAcademicDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

export default function ProfilePage() {
  const pageRef = useRef(null);
  const { profile, user, refreshProfile } = useAuth();
  const [refreshFeedback, setRefreshFeedback] = useState(null);

  useLayoutEffect(() => {
    function resetScroll() {
      window.scrollTo({ top: 0, behavior: 'instant' });

      // The app shell can scroll independently of the browser window.
      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop !== 0) parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, []);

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

  useEffect(() => {
    if (!viewPhotoOpen && !confirmDeleteOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [viewPhotoOpen, confirmDeleteOpen]);

  const fileRef = useRef(null);
  const photoMenuRef = useRef(null);

  const { control, register, handleSubmit, reset, getValues, setValue } = useForm({
    defaultValues: getFormValues(null),
  });

  useEffect(() => {
    if (!isEditing) reset(getFormValues(profile));
  }, [isEditing, profile, reset]);

  useAssistantPrefill(profile ? 'profile' : null, (draft) => {
    const saved = getFormValues(profile);
    const current = isEditing ? { ...saved, ...getValues() } : saved;
    const next = mergePrefill(current, draft);
    const fields = Object.keys(saved).filter((key) => next[key] !== current[key]);

    if (fields.length) {
      setIsEditing(true);
      for (const key of fields) {
        setValue(key, next[key], { shouldDirty: true, shouldValidate: true });
      }
    }

    return fields.filter((key) => getValues(key) === next[key]);
  }, user?.id);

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
    if (refreshing || saving || uploading || deletingPhoto) return;
    setRefreshing(true);
    setRefreshFeedback(null);

    try {
      const [profileResult, departmentResult] = await Promise.allSettled([
        refreshProfile(),
        ...(isEditing || branchCode ? [reloadDepartments({ throwOnError: true, cancelRefetch: false })] : []),
      ]);

      if (profileResult.status === 'rejected' || !profileResult.value) {
        setRefreshFeedback({ error: true, message: 'Could not refresh your profile. Please try again.' });
      } else if (departmentResult?.status === 'rejected') {
        setRefreshFeedback({ error: true, message: 'Profile refreshed. Department information could not be updated.' });
      } else {
        setRefreshFeedback({
          error: false,
          message: isEditing ? 'Profile refreshed. Your unsaved edits were kept.' : 'Profile refreshed.',
        });
      }
    } finally {
      setRefreshing(false);
    }
  };

  const startEditing = () => {
    if (saving || uploading || deletingPhoto) return;
    reset(getFormValues(profile));
    setIsEditing(true);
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
    <div ref={pageRef} className="profile-page w-full min-w-0 space-y-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:space-y-5 md:pb-8">
      <style>{layoutStyles}</style>
      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={[{ label: 'Profile', icon: UserRound }]} />
      </div>
      <section className={cn(card, 'border-zinc-100 bg-zinc-50/70 p-3.5 dark:border-white/10 dark:bg-zinc-900 sm:p-6')}>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className={cn(iconBox, 'h-11 w-11 rounded-full sm:h-14 sm:w-14', ICON.violet)}>
              <UserRound size={23} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
                My Profile
              </h1>
              <p className={cn('mt-1 max-w-2xl text-sm leading-5 sm:leading-6', muted)}>
                View and edit your personal information, academic details and professional links.
              </p>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || saving || uploading || deletingPhoto}
              aria-busy={refreshing}
              className={cn(secondaryButton, 'flex-1 sm:flex-none')}
            >
              <RefreshCw
                size={15}
                aria-hidden="true"
                className={refreshing ? 'motion-safe:animate-spin' : ''}
              />
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>

            {!isEditing ? (
              <button
                type="button"
                onClick={startEditing}
                disabled={saving || uploading || deletingPhoto}
                className={cn(primaryButton, 'hidden md:inline-flex')}
              >
                <Edit3 size={15} />
                Edit profile
              </button>
            ) : (
              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className={cn(secondaryButton, 'hidden md:inline-flex')}
              >
                <X size={15} />
                Cancel
              </button>
            )}
          </div>
        </div>
        {refreshFeedback && (
          <p
            role={refreshFeedback.error ? 'alert' : 'status'}
            className={cn('mt-3 rounded-xl px-3 py-2 text-sm', TONES[refreshFeedback.error ? 'amber' : 'emerald'])}
          >
            {refreshFeedback.message}
          </p>
        )}
      </section>

      {/* Profile header and photo actions */}
      <section className={cn(card, 'overflow-hidden')}>
        <div className="h-20 border-b border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 sm:h-28" />

        <div className="relative px-5 pb-6 sm:px-8 sm:pb-8">
          <div
            ref={photoMenuRef}
            className="absolute -top-14 left-5 sm:-top-16 sm:left-8"
          >
            <div className="relative">
              <button
                type="button"
                onClick={() => setPhotoMenuOpen((open) => !open)}
                className="block h-28 w-28 overflow-hidden rounded-full border-4 border-white shadow-xl ring-1 ring-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:border-zinc-900 dark:ring-white/10 sm:h-32 sm:w-32"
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
                  <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-zinc-400 dark:bg-white/10 dark:text-zinc-500">
                    <User size={48} />
                  </div>
                )}
              </button>

              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-md transition disabled:opacity-60 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300"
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
                <div className="absolute left-1/2 top-full z-30 mt-3 w-48 -translate-x-1/2 overflow-hidden rounded-xl border border-zinc-200 bg-white p-1 shadow-xl dark:border-white/10 dark:bg-zinc-900">
                  {profile?.avatar_url && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoMenuOpen(false);
                        setViewPhotoOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-zinc-700 transition dark:text-zinc-200 "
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
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-zinc-700 transition disabled:opacity-50 dark:text-zinc-200 "
                  >
                    <Camera size={16} className={ICON.violet} />
                    Upload photo
                  </button>

                  {profile?.avatar_url && (
                    <button
                      type="button"
                      disabled={deletingPhoto}
                      onClick={openDeleteConfirmation}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-zinc-600 transition disabled:opacity-50 dark:text-zinc-400 "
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
              <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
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
                <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-300">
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
        <div className={cn(card, 'flex items-center gap-3 p-3.5 sm:p-4')}>
          <div className={cn(iconBox, 'h-11 w-11', ICON.sky)}>
            <BookOpen size={20} />
          </div>
          <div className="min-w-0">
            <p className={cn('text-sm', muted)}>Registration No.</p>
            <p className="mt-0.5 break-words font-semibold text-zinc-900 dark:text-white">
              {profile?.registration_number || '—'}
            </p>
          </div>
        </div>

        <div className={cn(card, 'flex items-center gap-3 p-3.5 sm:p-4')}>
          <div className={cn(iconBox, 'h-11 w-11', ICON.violet)}>
            <Pen size={20} />
          </div>
          <div className="min-w-0">
            <p className={cn('text-sm', muted)}>Roll Number</p>
            <p className="mt-0.5 break-words font-semibold text-zinc-900 dark:text-white">
              {profile?.roll_number || '—'}
            </p>
          </div>
        </div>

        <div className={cn(card, 'flex items-center gap-3 p-3.5 sm:p-4')}>
          <div className={cn(iconBox, 'h-11 w-11', ICON.emerald)}>
            <CalendarDays size={20} />
          </div>
          <div className="min-w-0">
            <p className={cn('text-sm', muted)}>Academic Year</p>
            <p className="mt-0.5 break-words font-semibold text-zinc-900 dark:text-white">
              {profile?.academic_year || '—'}
            </p>
          </div>
        </div>

        <div className={cn(card, 'flex items-center gap-3 p-3.5 sm:p-4')}>
          <div className={cn(iconBox, 'h-11 w-11', ICON.amber)}>
            <CalendarCheck2Icon size={20} />
          </div>
          <div className="min-w-0">
            <p className={cn('text-sm', muted)}>Semester</p>
            <p className="mt-0.5 break-words font-semibold text-zinc-900 dark:text-white">
              {profile?.semester || '—'}
            </p>
          </div>
        </div>
        <div className={cn(card, 'flex items-center gap-3 p-3.5 sm:p-4')}>
          <div className={cn(iconBox, 'h-11 w-11', ICON.sky)}>
            <CalendarDays size={20} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className={cn('text-sm', muted)}>Session</p>
            <p className="mt-0.5 break-words font-semibold text-zinc-900 dark:text-white">
              {profile?.session_year || '—'}
            </p>
          </div>
        </div>

        <div className={cn(card, 'flex items-center gap-3 p-3.5 sm:p-4')}>
          <div className={cn(iconBox, 'h-11 w-11', ICON.violet)}>
            <Building2 size={20} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className={cn('text-sm', muted)}>Branch</p>
            <p className="mt-0.5 break-words font-semibold text-zinc-900 dark:text-white">
              {branchLabel}
            </p>
          </div>
        </div>
      </section>

      <form id="profile-edit-form" onSubmit={handleSubmit(onSave)} className="space-y-6">
        {/* Academic information */}
        <section className={cn(card, 'p-5 sm:p-6')}>
          <div className="mb-5 flex items-center gap-3">
            <div className={cn(iconBox, 'h-10 w-10', ICON.violet)}>
              <GraduationCap size={18} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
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
                    <p role="status" className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
                      {departmentsFailed ? 'Could not load branches.' : 'No active branches are available.'}{' '}
                      <button type="button" onClick={() => reloadDepartments()} className="rounded-full px-1.5 font-semibold text-zinc-700 underline dark:text-zinc-300">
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
        <section className={cn(card, 'p-3.5 sm:p-5')}>
          <div className="mb-3.5 flex items-center gap-3">
            <div className={cn(iconBox, 'h-10 w-10', ICON.emerald)}>
              <Link2 size={18} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Professional Links
              </h3>
              <p className={cn('text-xs', muted)}>
                Share your work and profiles with teammates
              </p>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {professionalLinks.map((item) => {
              const Icon = item.icon;
              const value = profile?.[item.key];

              return (
                <div
                  key={item.key}
                  className={cn(
                    'group min-w-0 rounded-[18px] border border-zinc-200 bg-white p-3.5 sm:rounded-[24px] dark:border-white/10 dark:bg-white/[0.03]',
                  )}
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      className={cn(iconBox, 'h-8 w-8', ICON[item.tone])}
                    >
                      <Icon size={16} />
                    </span>
                    <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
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
                    <div className="space-y-1.5">
                      <p className="truncate text-xs text-zinc-600 dark:text-zinc-300">
                        {value.replace(/^https?:\/\//, '')}
                      </p>
                      <a
                        href={value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          secondaryButton,
                          'min-h-8 px-2.5 text-xs '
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
          <div className="sticky bottom-4 z-10 hidden justify-end gap-2 md:flex">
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

      {createPortal(
        <div
          role="group"
          aria-label="Profile editing actions"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200 bg-white px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-zinc-900 md:hidden"
        >
          <div className={cn('mx-auto grid w-full max-w-md gap-2', isEditing ? 'grid-cols-2' : 'grid-cols-1')}>
            {isEditing ? (
              <>
                <button type="button" onClick={cancelEdit} disabled={saving} className={secondaryButton}>
                  <X size={15} aria-hidden="true" />
                  Cancel
                </button>
                <button type="submit" form="profile-edit-form" disabled={saving} className={primaryButton}>
                  {saving ? <Loader2 size={15} aria-hidden="true" className="motion-safe:animate-spin" /> : <Save size={15} aria-hidden="true" />}
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={startEditing}
                disabled={saving || uploading || deletingPhoto}
                className={primaryButton}
              >
                <Edit3 size={16} aria-hidden="true" />
                Edit profile
              </button>
            )}
          </div>
        </div>,
        document.body,
      )}

      {/* Full-screen profile photo preview */}
      {viewPhotoOpen && profile?.avatar_url && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setViewPhotoOpen(false)}
          role="presentation"
        >
          <button
            type="button"
            onClick={() => setViewPhotoOpen(false)}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition "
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
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition disabled:opacity-50"
              >
                <Camera size={16} />
                Change photo
              </button>

              <button
                type="button"
                onClick={openDeleteConfirmation}
                disabled={deletingPhoto}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-zinc-500 px-4 py-2 text-sm font-medium text-white transition disabled:opacity-50"
              >
                <Trash2 size={16} />
                Delete photo
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* In-app delete confirmation modal: no browser confirm popup */}
      {confirmDeleteOpen && createPortal(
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
            className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-zinc-900"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-50 text-zinc-600 dark:bg-zinc-500/10 dark:text-zinc-400">
              <Trash2 size={22} />
            </div>

            <h3
              id="delete-photo-title"
              className="mt-4 text-center text-lg font-semibold text-zinc-900 dark:text-white"
            >
              Delete profile photo?
            </h3>

            <p className="mt-2 text-center text-sm leading-6 text-zinc-500 dark:text-zinc-400">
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
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-zinc-600 px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-60"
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
        </div>,
        document.body
      )}
    </div>
  );
}
