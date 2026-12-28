import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowRight, KeyRound, Mail, MailCheck, RefreshCw, LogIn } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { BrandMark } from './ResearchFlowAuthFrame';
import RecoveryModal, {
  RecoveryBack,
  RecoveryGlyph,
  RecoveryField,
  RecoverySubmit,
  loginDestination,
  recoveryLink,
  recoveryAction,
} from './RecoveryModal';
import { authModalLink, navigateAuthModal, useAuthFeedback } from './AuthFeedback';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});
const RESEND_SECONDS = 60;

export default function ForgotPasswordPage() {
  const { resetPassword, role } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const returnTo = loginDestination(state?.authTab, role);
  const feedback = useAuthFeedback();
  const [sentTo, setSentTo] = useState('');
  const [resendAt, setResendAt] = useState(0);
  const [clock, setClock] = useState(Date.now);
  const cooldown = Math.max(0, Math.ceil((resendAt - clock) / 1000));

  const { register, handleSubmit, reset, getValues, formState: { errors } } =
    useForm({
      resolver: zodResolver(schema),
      defaultValues: { email: state?.email || '' },
    });

  useEffect(() => {
    if (!resendAt) return;
    const tick = () => setClock(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [resendAt]);

  function sendLink(email) {
    if (feedback.running.current || Date.now() < resendAt) return;
    return feedback.run(async () => {
      const { error } = await resetPassword(email);
      if (error) throw error;
      return email;
    }, {
      errorMessage: 'Unable to send the reset link. Try again.',
      onSuccess: address => {
        setSentTo(address);
        const now = Date.now();
        setClock(now);
        setResendAt(now + RESEND_SECONDS * 1000);
        toast.success('Check your email for the reset link');
      },
    });
  }

  const sent = Boolean(sentTo);
  const loading = feedback.busy;

  function closeRecovery() {
    if (feedback.running.current || loading) return;
    navigateAuthModal(navigate, returnTo, { replace: true }, 'auth');
  }

  return (
    <RecoveryModal
      title={sent ? 'Check your email' : 'Forgot password?'}
      subtitle={sent
        ? 'Follow the reset link to set a new password.'
        : 'Receive a secure link to reset your password.'}
      icon={sent ? MailCheck : KeyRound}
      tone={sent ? 'emerald' : 'sky'}
      busy={loading}
      phase={feedback.phase}
      onClose={closeRecovery}
    >
      <style>{`
        /* Scope layout refinements to this route; shared recovery and auth
           animations retain their existing frozen dimensions and styles. */
        .rf-recovery-dialog:has(.rf-forgot-content) {
          max-width: 480px;
        }
        .rf-recovery-dialog:has(.rf-forgot-content) .rf-recovery-card {
          padding: 24px 26px 19px;
        }
        .rf-recovery-dialog:has(.rf-forgot-content) .rf-recovery-heading {
          margin-bottom: 20px;
        }
        .rf-recovery-dialog:has(.rf-forgot-content) .rf-recovery-heading h1 {
          font-size: clamp(1.4rem, 5vw, 1.75rem);
        }
        .rf-forgot-back > div {
          margin-top: 0;
          padding-top: 6px;
        }
        /* The success screen uses the same logo-to-mail connection as
           VerifyEmailPage, with a finite, decorative animation. */
        @keyframes rfResetTravel {
          0% { left: 0%; opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { left: 100%; opacity: 0; }
        }
        .rf-reset-dot {
          position: absolute;
          top: 50%;
          left: 0;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          background: #3159d4;
          opacity: 0;
          animation: rfResetTravel 1600ms linear 3 both;
        }
        .rf-reset-dot--two { animation-delay: 280ms; background: #8199ed; }
        .dark .rf-reset-dot--one { background: #93b4ff; }
        .rf-reset-dot--three { animation-delay: 560ms; background: #10b981; }
        @media (prefers-reduced-motion: reduce) {
          .rf-reset-dot { animation: none; opacity: 1; }
          .rf-reset-dot--one { left: 25%; }
          .rf-reset-dot--two { left: 50%; }
          .rf-reset-dot--three { left: 75%; }
        }

        /* Make resend a compact secondary action without interfering
           with the shared button-to-orb loading animation. */
        .rf-recovery-dialog[data-phase="idle"] .rf-forgot-resend .rf-submit-morph {
          width: 140px;
          max-width: 100%;
          min-height: 40px;
          padding-inline: 12px;
          border-color: #e4e4e7;
          background: transparent;
          color: #52525b;
          font-size: 13px;
        }
        .rf-recovery-dialog[data-phase="idle"] .rf-forgot-resend .rf-submit-morph:enabled:hover {
          background: #f4f4f5;
          color: #18181b;
        }
        .dark .rf-recovery-dialog[data-phase="idle"] .rf-forgot-resend .rf-submit-morph {
          border-color: #3f3f46;
          color: #d4d4d8;
        }
        .dark .rf-recovery-dialog[data-phase="idle"] .rf-forgot-resend .rf-submit-morph:enabled:hover {
          background: #27272a;
          color: #fafafa;
        }
        @media (max-width: 540px) {
          .rf-recovery-dialog:has(.rf-forgot-content) .rf-recovery-card {
            padding: 21px 18px 16px;
          }
          .rf-recovery-dialog:has(.rf-forgot-content) .rf-recovery-heading {
            margin-bottom: 17px;
          }
        }
      `}</style>
      <div className="rf-forgot-content min-w-0 space-y-3">
        {sent ? (
          <div className="space-y-3">
            <div role="status" className="min-w-0 px-2 py-2 text-center">
              <div key={resendAt} aria-hidden="true" className="mx-auto flex max-w-[148px] items-center justify-center gap-2">
                <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-blue-100 bg-white dark:border-zinc-700 dark:bg-zinc-900">
                  <BrandMark size={27} />
                </div>
                <div className="relative h-5 min-w-0 flex-1 overflow-hidden">
                  <span className="absolute inset-x-1 top-1/2 border-t-2 border-dotted border-blue-200 dark:border-blue-400/40" />
                  <span className="rf-reset-dot rf-reset-dot--one" />
                  <span className="rf-reset-dot rf-reset-dot--two" />
                  <span className="rf-reset-dot rf-reset-dot--three" />
                </div>
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-emerald-100 bg-emerald-50 text-emerald-600 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <RecoveryGlyph icon={MailCheck} size={19} />
                </div>
              </div>

              <p className="mt-2.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Reset link requested for
              </p>
              <p className="mt-1 min-w-0 break-words text-sm font-semibold leading-5 text-zinc-900 [overflow-wrap:anywhere] dark:text-zinc-100">
                {sentTo}
              </p>
            </div>

            <Link
              to={returnTo}
              aria-disabled={loading || undefined}
              tabIndex={loading ? -1 : undefined}
              onClick={event => {
                if (loading || feedback.running.current) {
                  event.preventDefault();
                  return;
                }
                authModalLink(event, navigate, returnTo, {}, 'auth');
              }}
              className={recoveryAction + ' group relative'}
            >
              <RecoveryGlyph icon={LogIn} size={16} />
              Back to sign in
              <RecoveryGlyph icon={ArrowRight} size={16} className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </Link>

            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <form
                className="rf-forgot-resend"
                onSubmit={event => {
                  event.preventDefault();
                  if (!cooldown) sendLink(sentTo);
                }}
              >
                <RecoverySubmit
                  busy={loading}
                  disabled={cooldown > 0}
                  waiting="Sending…"
                  icon={RefreshCw}
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend link'}
                </RecoverySubmit>
              </form>
              <button
                type="button"
                className={recoveryLink + ' !text-xs sm:!text-[13px]'}
                disabled={loading}
                onClick={() => {
                  setSentTo('');
                  setResendAt(0);
                  reset({ email: '' });
                }}
              >
                Use a different email
              </button>
            </div>

            <p className="px-1 text-center text-xs leading-5 text-zinc-500 dark:text-zinc-400">
              If an account exists, check your inbox or spam folder for the reset link.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(({ email }) => sendLink(email.trim()))}
            noValidate
            aria-busy={loading}
            className="space-y-3"
          >
            <RecoveryField
              id="recovery-email"
              label="Email address"
              icon={Mail}
              registration={register('email')}
              defaultValue={getValues('email')}
              type="email"
              autoComplete="email"
              placeholder="Enter your email address"
              error={errors.email?.message}
              disabled={loading}
            />
            <RecoverySubmit
              busy={loading}
              disabled={cooldown > 0}
              waiting="Sending reset link…"
              icon={ArrowRight}
            >
              {cooldown > 0 ? `Try again in ${cooldown}s` : 'Send reset link'}
            </RecoverySubmit>
          </form>
        )}
        {!sent && (
          <div className="rf-forgot-back">
            <RecoveryBack to={returnTo} busy={loading} />
          </div>
        )}
      </div>
    </RecoveryModal>
  );
}
