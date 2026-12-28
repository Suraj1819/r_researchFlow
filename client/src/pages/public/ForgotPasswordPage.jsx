import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowRight, KeyRound, Mail, MailCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import RecoveryModal, { RecoveryBack, RecoveryField, RecoverySubmit, loginDestination, recoveryLink } from './RecoveryModal';
import { useAuthFeedback } from './AuthFeedback';

const schema = z.object({ email: z.string().trim().email('Enter a valid email address') });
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
  const { register, handleSubmit, reset, getValues, formState: { errors } } = useForm({
    resolver: zodResolver(schema), defaultValues: { email: state?.email || '' },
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
  return (
    <RecoveryModal title={sent ? 'Check your email' : 'Forgot password?'} subtitle={sent ? 'Follow the reset link to set a new password.' : 'Enter your email to receive a secure reset link.'} icon={sent ? MailCheck : KeyRound} tone={sent ? 'emerald' : 'sky'} busy={loading} phase={feedback.phase} onClose={() => navigate(returnTo, { replace: true })}>
      {sent ? <div className="space-y-4">
        <div role="status" className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 text-sm leading-6 text-zinc-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-zinc-300">
          <MailCheck size={20} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-300"/>
          <p className="min-w-0 break-words [overflow-wrap:anywhere]">If an account exists for <strong className="text-zinc-900 dark:text-white">{sentTo}</strong>, a reset link has been sent. Check spam if needed.</p>
        </div>
        <form onSubmit={e => { e.preventDefault(); if (!cooldown) sendLink(sentTo); }}>
          <RecoverySubmit busy={loading} disabled={cooldown > 0} waiting="Sending…" icon={RefreshCw}>{cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend link'}</RecoverySubmit>
        </form>
        <div className="flex justify-center"><button type="button" className={recoveryLink} disabled={loading} onClick={() => { setSentTo(''); setResendAt(0); reset({ email: '' }); }}>Use a different email</button></div>
      </div> : <form onSubmit={handleSubmit(({ email }) => sendLink(email.trim()))} noValidate aria-busy={loading} className="space-y-4">
        <RecoveryField id="recovery-email" label="Email address" icon={Mail} registration={register('email')} defaultValue={getValues('email')} type="email" autoComplete="email" placeholder="Enter your email address" error={errors.email?.message} disabled={loading}/>
        <RecoverySubmit busy={loading} disabled={cooldown > 0} waiting="Sending reset link…" icon={ArrowRight}>{cooldown > 0 ? `Try again in ${cooldown}s` : 'Send reset link'}</RecoverySubmit>
      </form>}
      <RecoveryBack to={returnTo} busy={loading}/>
    </RecoveryModal>
  );
}
