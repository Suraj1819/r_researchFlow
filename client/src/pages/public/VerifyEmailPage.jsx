import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, MailCheck, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '../../lib/supabase';
import { authModalLink, navigateAuthModal, useAuthFeedback } from './AuthFeedback';
import { BrandMark } from './ResearchFlowAuthFrame';
import RecoveryModal, {
  RecoveryGlyph,
  RecoverySubmit,
  loginDestination,
  recoveryAction,
} from './RecoveryModal';

function VerificationCard({ email }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-[24px] border border-zinc-200/90 bg-zinc-50/70 px-3.5 py-3 dark:border-zinc-700/70 dark:bg-zinc-800/40">
      {/* ResearchFlow → email */}
      <div
        className="mx-auto flex max-w-[148px] items-center justify-center gap-2"
        aria-hidden="true"
      >
        <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-blue-100 bg-white dark:border-zinc-700 dark:bg-zinc-900">
          <BrandMark size={27} />
        </div>

        <div className="relative h-5 min-w-0 flex-1 overflow-hidden">
          <span className="absolute inset-x-1 top-1/2 border-t-2 border-dotted border-blue-200 dark:border-blue-400/25" />
          <span className="rf-verify-dot rf-verify-dot--one" />
          <span className="rf-verify-dot rf-verify-dot--two" />
          <span className="rf-verify-dot rf-verify-dot--three" />
        </div>

        <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-emerald-100 bg-emerald-50 text-emerald-600 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300">
          <RecoveryGlyph icon={MailCheck} size={19} />
        </div>
      </div>

      <div className="mt-2.5 min-w-0 text-center">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {email ? 'Email address' : 'Your email address'}
        </p>
        <p className="mt-0.5 break-words text-sm font-semibold leading-5 text-zinc-900 [overflow-wrap:anywhere] dark:text-zinc-100">
          {email || 'Continue to sign in'}
        </p>
      </div>


    </div>
  );
}

export default function VerifyEmailPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const email = typeof state?.email === 'string' ? state.email.trim() : '';
  const returnTo = loginDestination(state?.authTab, null);
  const feedback = useAuthFeedback();
  const [clock, setClock] = useState(Date.now);
  const [resendAt, setResendAt] = useState(() => {
    const requested = Number(state?.verificationRequestAt);
    return Number.isFinite(requested) && requested > 0
      ? Math.min(requested, Date.now()) + 60_000
      : 0;
  });
  const cooldown = Math.max(0, Math.ceil((resendAt - clock) / 1000));

  useEffect(() => {
    if (!resendAt) return;
    const tick = () => setClock(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [resendAt]);

  function startCooldown() {
    const now = Date.now();
    setClock(now);
    setResendAt(now + 60_000);
  }

  function resendVerification(event) {
    event.preventDefault();
    if (!email || feedback.running.current || Date.now() < resendAt) return;

    // This action requests a link for an existing pending signup. The response
    // must not imply that an account exists or that an email was delivered.
    startCooldown();
    return feedback.run(async () => {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: `${window.location.origin}/verify-email` },
      });
      if (error && !['user_not_found', 'user_already_exists', 'email_exists', 'email_already_confirmed'].includes(error.code)) {
        if (['over_email_send_rate_limit', 'over_request_rate_limit'].includes(error.code)) {
          throw new Error('Please wait before requesting another verification link.');
        }
        throw new Error('Unable to request a verification link. Please try again.');
      }
    }, {
      onSuccess: () => {
        toast.success('If email verification is pending, check your inbox for a link.');
      },
    });
  }

  return (
    <RecoveryModal
      title="Check your email"
      subtitle="If verification is pending, use the link in your inbox."
      icon={MailCheck}
      tone="emerald"
      busy={feedback.busy}
      phase={feedback.phase}
      onClose={() => {
        if (!feedback.running.current) navigateAuthModal(navigate, returnTo, { replace: true }, 'auth');
      }}
    >
      <style>{`
        .rf-recovery-dialog[data-phase="idle"] .rf-verify-resend .rf-submit-morph {
          width: fit-content; min-height: 40px; border: 1px solid #e4e4e7;
          background: transparent; color: #52525b; font-size: 13px;
        }
        .rf-recovery-dialog[data-phase="idle"] .rf-verify-resend .rf-submit-morph:enabled:hover {
          background: #f4f4f5; color: #18181b;
        }
        .dark .rf-recovery-dialog[data-phase="idle"] .rf-verify-resend .rf-submit-morph {
          border-color: #3f3f46; color: #d4d4d8;
        }
        .dark .rf-recovery-dialog[data-phase="idle"] .rf-verify-resend .rf-submit-morph:enabled:hover {
          background: #27272a; color: #fafafa;
        }
        @keyframes rfVerifyTravel {
          0% { left: 0%; opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { left: 100%; opacity: 0; }
        }
        .rf-verify-dot {
          position: absolute;
          top: 50%;
          left: 0;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          background: #3159d4;
          opacity: 0;
          animation: rfVerifyTravel 1600ms linear 3 both;
        }
        .rf-verify-dot--two {
          animation-delay: 280ms;
          background: #8199ed;
        }
        .rf-verify-dot--three {
          animation-delay: 560ms;
          background: #10b981;
        }
        @media (prefers-reduced-motion: reduce) {
          .rf-verify-dot { animation: none; opacity: 1; }
          .rf-verify-dot--one { left: 25%; }
          .rf-verify-dot--two { left: 50%; }
          .rf-verify-dot--three { left: 75%; }
        }
      `}</style>

      <div className="min-w-0 space-y-4">
        <VerificationCard email={email} />

        <div className="space-y-2.5">
          <Link to={returnTo}
            aria-disabled={feedback.busy || undefined}
            tabIndex={feedback.busy ? -1 : undefined}
            onClick={event => {
              if (feedback.busy || feedback.running.current) { event.preventDefault(); return; }
              authModalLink(event, navigate, returnTo, {}, 'auth');
            }}
            className={recoveryAction + ' group relative'}>
            Back to sign in
            <RecoveryGlyph icon={ArrowRight} size={16}
              className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </Link>
          {email && (
            <form onSubmit={resendVerification} className="rf-verify-resend">
              <RecoverySubmit busy={feedback.busy} disabled={cooldown > 0}
                waiting="Requesting link…" icon={RefreshCw}>
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend verification link'}
              </RecoverySubmit>
            </form>
          )}
          <p className="px-2 text-center text-xs leading-5 text-zinc-500 dark:text-zinc-400">
            Check your spam or junk folder. Already verified? Sign in to your account.
          </p>
        </div>
      </div>
    </RecoveryModal>
  );
}
