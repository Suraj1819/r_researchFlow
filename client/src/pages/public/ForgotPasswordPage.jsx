import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuth } from '../../features/auth/AuthContext';
import { cn } from '../../lib/utils';
import ResearchFlowAuthFrame from './ResearchFlowAuthFrame';

function solidIcon(glyph) {
  return function AuthIcon({ size = 16, className }) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
        {glyph}
      </svg>
    );
  };
}

const ArrowLeft = solidIcon(<>
  <g transform="translate(24 0) scale(-1 1)"><path d="M13.22 5.47a1.1 1.1 0 0 1 1.56 0l5.5 5.5a1.1 1.1 0 0 1 0 1.56l-5.5 5.5a1.1 1.1 0 1 1-1.56-1.56l3.62-3.62H4.5a1.1 1.1 0 1 1 0-2.2h12.34l-3.62-3.62a1.1 1.1 0 0 1 0-1.56Z" /></g>
</>);
const ArrowRight = solidIcon(<>
  <path d="M13.22 5.47a1.1 1.1 0 0 1 1.56 0l5.5 5.5a1.1 1.1 0 0 1 0 1.56l-5.5 5.5a1.1 1.1 0 1 1-1.56-1.56l3.62-3.62H4.5a1.1 1.1 0 1 1 0-2.2h12.34l-3.62-3.62a1.1 1.1 0 0 1 0-1.56Z" />
</>);
const Info = solidIcon(<>
  <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25ZM12 7.2a1.1 1.1 0 0 1 1.1 1.1v4.4a1.1 1.1 0 1 1-2.2 0V8.3A1.1 1.1 0 0 1 12 7.2Zm0 9.65a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" />
</>);
const LifeBuoy = solidIcon(<>
  <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM5 6.5l3 3 1.5-1.5-3-3L5 6.5Zm13.9 0-1.5-1.5-3 3 1.5 1.5 3-3ZM5 17.5 6.5 19l3-3L8 14.5l-3 3Zm13.9 0-3-3-1.5 1.5 3 3 1.5-1.5Z" />
</>);
const Loader2 = solidIcon(<>
  <path d="M12 3.25a8.75 8.75 0 0 1 6.72 3.15V4.5a1.1 1.1 0 1 1 2.2 0v4.65c0 .61-.49 1.1-1.1 1.1h-4.65a1.1 1.1 0 1 1 0-2.2h1.94A6.55 6.55 0 1 0 18.4 13.4a1.1 1.1 0 1 1 2.15.46A8.75 8.75 0 1 1 12 3.25Z" />
</>);
const Mail = solidIcon(<>
  <path fillRule="evenodd" d="M4 4h16a2.5 2.5 0 0 1 2.5 2.5v11A2.5 2.5 0 0 1 20 20H4a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 4 4Zm.5 3.5L12 13l7.5-5.5-1-1.5-6.5 4.8L5.5 6l-1 1.5Z" />
</>);
const ShieldCheck = solidIcon(<>
  <path fillRule="evenodd" clipRule="evenodd" d="M11.46 2.38a1.3 1.3 0 0 1 1.08 0l7.25 3.16c.48.21.79.68.79 1.2v4.92c0 5.14-3.3 9.45-8.17 10.97a1.3 1.3 0 0 1-.82 0C6.72 21.11 3.42 16.8 3.42 11.66V6.74c0-.52.31-.99.79-1.2l7.25-3.16Zm4.32 7.4a1 1 0 0 0-1.42-1.4l-3.26 3.3-1.36-1.36a1 1 0 1 0-1.42 1.42l2.07 2.07a1 1 0 0 0 1.42 0l3.97-4.03Z" />
</>);
const LockKeyhole = solidIcon(<>
  <path fillRule="evenodd" clipRule="evenodd" d="M8.5 7.5a3.5 3.5 0 1 1 7 0V9h.75A2.75 2.75 0 0 1 19 11.75v6.5A2.75 2.75 0 0 1 16.25 21h-8.5A2.75 2.75 0 0 1 5 18.25v-6.5A2.75 2.75 0 0 1 7.75 9H8.5V7.5Zm2 1.5h3V7.5a1.5 1.5 0 0 0-3 0V9Zm1.5 4.25a1.25 1.25 0 0 1 .75 2.25v1.25a.75.75 0 0 1-1.5 0V15.5a1.25 1.25 0 0 1 .75-2.25Z" />
</>);
const Check = solidIcon(<>
  <path fillRule="evenodd" clipRule="evenodd" d="M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z" />
</>);

const messageSurface =
  'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200';

const actionButton =
  'inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-full border border-[#3D5875] bg-[#3D5875] px-5 text-sm font-semibold text-white transition-colors enabled:hover:bg-[#304861] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#6885A5] dark:bg-[#4B6582] dark:enabled:hover:bg-[#405976]';

const labelClass = 'text-sm font-medium text-neutral-800 dark:text-neutral-200';

function inputClasses(hasError) {
  return cn(
    'min-h-12 w-full rounded-[20px] border bg-zinc-50 px-4 py-2.5 text-base sm:text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500',
    hasError
      ? 'border-zinc-600 focus:border-zinc-700 focus:ring-2 focus:ring-zinc-500/20 dark:border-zinc-400 dark:focus:border-zinc-300'
      : cn(
          'border-zinc-200 hover:border-zinc-300 dark:border-zinc-600 dark:hover:border-zinc-500',
          'focus:border-zinc-500 focus:ring-2 focus:ring-zinc-500/20 dark:focus:border-zinc-400',
        ),
  );
}

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

const RESEND_SECONDS = 60;

const nextSteps = [
  'Open the email we just sent you',
  'Click the reset link inside it',
  'Choose a new password and sign in',
];

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();

  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const [cooldown, setCooldown] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  const sent = Boolean(sentTo);

  // Resend countdown
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const sendLink = async (email, { isResend = false } = {}) => {
    setLoading(true);
    try {
      const { error } = await resetPassword(email);
      if (error) {
        toast(error.message || 'Failed to send reset email');
        return false;
      }
      setSentTo(email);
      setCooldown(RESEND_SECONDS);
      toast(
        isResend
          ? 'Reset link sent again'
          : 'Check your email for the reset link',
      );
      return true;
    } catch {
      toast('Something went wrong. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (values) => sendLink(values.email.trim());

  const useDifferentEmail = () => {
    setSentTo('');
    setCooldown(0);
    reset({ email: '' });
  };

  const HeadingIcon = sent ? Check : LockKeyhole;

  return (
    <ResearchFlowAuthFrame>
      {/* Heading */}
      <div className="mb-4 flex items-center gap-3.5 border-b border-zinc-200 pb-4 dark:border-zinc-700">
        <span
          className={cn(
            'inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300',
          )}
        >
          <HeadingIcon size={20} />
        </span>

        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight sm:text-3xl">
            {sent ? 'Check your email' : 'Reset your password'}
          </h1>
          <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400 [@media(max-height:640px)]:hidden">
            {sent
              ? 'Follow the link in your email to choose a new password.'
              : 'Enter your email and we will send you a reset link.'}
          </p>
        </div>
      </div>

      {sent ? (
        /* ------------------ Success state ------------------ */
        <div className="space-y-3">
          <div
            className={cn(
              'flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5',
              messageSurface,
            )}
          >
            <Info size={16} className="mt-0.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
            <p className="min-w-0 break-words text-xs leading-5 text-neutral-600 dark:text-neutral-400">
              If an account exists for{' '}
              <span className="font-semibold text-neutral-900 dark:text-white">
                {sentTo}
              </span>
              , a reset link has been sent. Check your spam folder if you do not
              see it.
            </p>
          </div>

          <ol className="space-y-2 rounded-2xl border border-neutral-200 bg-neutral-50 px-3.5 py-3 dark:border-neutral-800 dark:bg-neutral-950 [@media(max-height:700px)]:hidden">
            {nextSteps.map((step, index) => (
              <li
                key={step}
                className="flex items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-[10px] font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>

          <button
            type="button"
            onClick={() => sendLink(sentTo, { isResend: true })}
            disabled={loading || cooldown > 0}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-900/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900 [@media(max-height:700px)]:py-2.5"
          >
            {loading ? (
              <Loader2 size={16} className="motion-safe:animate-spin" />
            ) : (
              <Loader2 size={16} />
            )}
            {loading ? 'Resending link…' : cooldown > 0 ? `Resend email in ${cooldown}s` : 'Resend email'}
          </button>

          <Link
            to="/auth?tab=student-login"
            className={cn(actionButton, 'group w-full')}
          >
            Back to sign in
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>

          <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
            Wrong email?{' '}
            <button
              type="button"
              onClick={useDifferentEmail}
              disabled={loading}
              className="font-semibold text-neutral-900 underline-offset-4 hover:underline dark:text-white"
            >
              Use a different email
            </button>
          </p>
        </div>
      ) : (
        /* ------------------ Request state ------------------ */
        <>
          <div
            className={cn(
              'mb-4 flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 [@media(max-height:800px)]:hidden',
              messageSurface,
            )}
          >
            <Info size={16} className="mt-0.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
            <p className="text-xs leading-5 text-neutral-600 dark:text-neutral-400">
              <span className="font-semibold text-neutral-900 dark:text-white">
                Forgot your password?
              </span>{' '}
              Use the email you registered with. Faculty members can reset
              their password here too.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-3"
            aria-busy={loading}
            noValidate
          >
            <div className="min-w-0">
              <label htmlFor="email" className={labelClass}>
                Email address
              </label>

              <div className="relative mt-1.5">
                <Mail
                  size={16}
                  className={cn(
                    'pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2',
                    'text-zinc-500 dark:text-zinc-400',
                  )}
                />
                <input
                  id="email"
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  autoFocus
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "forgot-email-error" : undefined}
                  className={cn(
                    inputClasses(Boolean(errors.email)),
                    'pl-10',
                  )}
                />
              </div>

              {errors.email && (
                <p
                  id="forgot-email-error"
                  role="alert"
                  className="mt-1 text-xs font-medium text-zinc-700 dark:text-zinc-200"
                >
                  {errors.email.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className={cn(actionButton, 'group w-full')}
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="motion-safe:animate-spin" />
                  Sending reset link…
                </>
              ) : (
                <>
                  Send reset link
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          <div className="mt-3 border-t border-neutral-200 pt-3 dark:border-neutral-800">
            <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
              Remember your password?{' '}
              <Link
                to="/auth?tab=student-login"
                className="inline-flex items-center gap-1 font-semibold text-neutral-900 underline-offset-4 hover:underline dark:text-white"
              >
                <ArrowLeft size={14} />
                Back to sign in
              </Link>
            </p>

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-neutral-500 dark:text-neutral-400 [@media(max-height:720px)]:hidden">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  size={14}
                  className="text-zinc-500 dark:text-zinc-400"
                />
                Secure authentication
              </span>
              <span className="inline-flex items-center gap-1.5">
                <LifeBuoy
                  size={14}
                  className="text-zinc-500 dark:text-zinc-400"
                />
                Need help? Contact your coordinator
              </span>
            </div>
          </div>
        </>
      )}
    </ResearchFlowAuthFrame>
  );
}