import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowRight, Check, KeyRound, LockKeyhole } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import RecoveryModal, { RecoveryBack, RecoveryField, RecoverySubmit, loginDestination } from './RecoveryModal';

const schema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/[A-Z]/, 'Include at least one uppercase letter').regex(/[0-9]/, 'Include at least one number'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

export default function ResetPasswordPage() {
  const { updatePassword, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const returnTo = loginDestination(null, role);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [requestError, setRequestError] = useState('');
  const busyRef = useRef(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { password: '', confirmPassword: '' } });
  const password = watch('password') || '';
  const rules = [{ ok: password.length >= 8, label: '8+ characters' }, { ok: /[A-Z]/.test(password), label: 'Uppercase' }, { ok: /[0-9]/.test(password), label: 'Number' }];

  async function onSubmit({ password }) {
    if (busyRef.current || authLoading) return;
    busyRef.current = true;
    setLoading(true);
    setRequestError('');
    try {
      const { error } = await updatePassword(password);
      if (error) throw error;
      toast.success('Password updated successfully');
      navigate(returnTo, { replace: true });
    } catch (error) {
      const message = error?.message || 'Something went wrong. Please try again.';
      setRequestError(message);
      toast.error(message);
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }

  return (
    <RecoveryModal title="Set a new password" subtitle="Choose a secure password for your Research Flow Workspace." icon={KeyRound} busy={loading} onClose={() => navigate(returnTo, { replace: true })}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={loading || Boolean(authLoading)} className="space-y-4">
        <RecoveryField id="new-password" label="New password" icon={LockKeyhole} registration={register('password')} placeholder="Enter a new password" autoComplete="new-password" error={errors.password?.message} showToggle visible={showPassword} onToggle={() => setShowPassword(v => !v)} disabled={loading}/>
        <ul aria-label="Password requirements" className="flex flex-wrap gap-x-3 gap-y-2 text-xs text-zinc-600 dark:text-zinc-400">
          {rules.map(rule => <li key={rule.label} className="flex items-center gap-1.5"><span className={'grid h-4 w-4 shrink-0 place-items-center rounded-full ' + (rule.ok ? 'bg-emerald-500 text-white' : 'border border-zinc-300 dark:border-zinc-600')}>{rule.ok && <Check size={10}/>}</span><span>{rule.label}<span className="sr-only">{rule.ok ? ': met' : ': required'}</span></span></li>)}
        </ul>
        <RecoveryField id="confirm-password" label="Confirm password" icon={LockKeyhole} registration={register('confirmPassword')} placeholder="Confirm your new password" autoComplete="new-password" error={errors.confirmPassword?.message} showToggle visible={showConfirm} onToggle={() => setShowConfirm(v => !v)} disabled={loading}/>
        {requestError && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs leading-5 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"><p>{requestError}</p><Link className="mt-1 inline-block font-semibold underline underline-offset-2" to="/forgot-password">Request a new reset link</Link></div>}
        <RecoverySubmit busy={loading || Boolean(authLoading)} waiting={loading ? 'Updating password…' : 'Preparing recovery…'} icon={ArrowRight}>Update password</RecoverySubmit>
      </form>
      <RecoveryBack to={returnTo} busy={loading}/>
    </RecoveryModal>
  );
}
