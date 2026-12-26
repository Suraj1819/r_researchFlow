import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowRight, KeyRound, Mail, MailCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import RecoveryModal, { RecoveryBack, RecoveryField, RecoverySubmit, loginDestination, recoveryLink } from './RecoveryModal';

const schema = z.object({ email: z.string().trim().email('Enter a valid email address') });
const RESEND_SECONDS = 60;

export default function ForgotPasswordPage() {
  const { resetPassword, role } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const returnTo = loginDestination(state?.authTab, role);
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [requestError, setRequestError] = useState('');
  const busyRef = useRef(false);
  const { register, handleSubmit, reset, getValues, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { email: state?.email || '' } });

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown(n => Math.max(0, n - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function sendLink(email) {
    if (busyRef.current) return;
    busyRef.current = true;
    setLoading(true);
    setRequestError('');
    try {
      const { error } = await resetPassword(email);
      if (error) throw error;
      setSentTo(email);
      setCooldown(RESEND_SECONDS);
      toast.success('Check your email for the reset link');
    } catch (error) {
      const message = error?.message || 'Unable to send the reset link. Try again.';
      setRequestError(message);
      toast.error(message);
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }

  const sent = Boolean(sentTo);
  return (
    <RecoveryModal title={sent ? 'Check your email' : 'Forgot password?'} subtitle={sent ? 'Follow the reset link to set a new password.' : 'Enter your email to receive a secure reset link.'} icon={sent ? MailCheck : KeyRound} tone={sent ? 'emerald' : 'sky'} busy={loading} onClose={() => navigate(returnTo, { replace: true })}>
      {sent ? <div className="space-y-4">
        <div role="status" className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 text-sm leading-6 text-zinc-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-zinc-300">
          <MailCheck size={20} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-300"/>
          <p className="min-w-0 break-words [overflow-wrap:anywhere]">If an account exists for <strong className="text-zinc-900 dark:text-white">{sentTo}</strong>, a reset link has been sent. Check spam if needed.</p>
        </div>
        {requestError && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{requestError}</p>}
        <form onSubmit={e => { e.preventDefault(); if (cooldown === 0) sendLink(sentTo); }}>
          <RecoverySubmit busy={loading} disabled={cooldown > 0} waiting="Sending…" icon={RefreshCw}>{cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend link'}</RecoverySubmit>
        </form>
        <div className="flex justify-center"><button type="button" className={recoveryLink} disabled={loading} onClick={() => { setSentTo(''); setRequestError(''); reset({ email: '' }); }}>Use a different email</button></div>
      </div> : <form onSubmit={handleSubmit(({ email }) => sendLink(email.trim()))} noValidate aria-busy={loading} className="space-y-4">
        <RecoveryField id="recovery-email" label="Email address" icon={Mail} registration={register('email')} defaultValue={getValues('email')} type="email" autoComplete="email" placeholder="Enter your email address" error={errors.email?.message} disabled={loading}/>
        {requestError && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{requestError}</p>}
        <RecoverySubmit busy={loading} waiting="Sending reset link…" icon={ArrowRight}>Send reset link</RecoverySubmit>
      </form>}
      <RecoveryBack to={returnTo} busy={loading}/>
    </RecoveryModal>
  );
}
