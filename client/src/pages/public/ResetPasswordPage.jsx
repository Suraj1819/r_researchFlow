import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowRight, Check, KeyRound, LockKeyhole } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import RecoveryModal, { RecoveryBack, RecoveryField, RecoverySubmit, loginDestination, recoveryLink } from './RecoveryModal';
import { useAuthFeedback } from './AuthFeedback';

const schema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/[A-Z]/, 'Include at least one uppercase letter').regex(/[0-9]/, 'Include at least one number'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

export default function ResetPasswordPage() {
  const { updatePassword, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const returnTo = loginDestination(null, role);
  const feedback = useAuthFeedback();
  const loading = feedback.busy;
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { password: '', confirmPassword: '' } });
  const password = watch('password') || '';
  const rules = [{ ok: password.length >= 8, label: '8+ characters' }, { ok: /[A-Z]/.test(password), label: 'Uppercase' }, { ok: /[0-9]/.test(password), label: 'Number' }];

  function onSubmit({ password }) {
    if (feedback.running.current || authLoading) return;
    return feedback.run(async () => {
      const { error } = await updatePassword(password);
      if (error) throw error;
    }, {
      navigateOnSuccess: true,
      onSuccess: () => {
        toast.success('Password updated successfully');
        navigate(returnTo, { replace: true });
      },
    });
  }
  return (
    <RecoveryModal title="Set a new password" subtitle="Choose a secure password for your Research Flow Workspace." icon={KeyRound} busy={loading} phase={feedback.phase} onClose={() => navigate(returnTo, { replace: true })}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={loading || Boolean(authLoading)} className="space-y-4">
        <RecoveryField id="new-password" label="New password" icon={LockKeyhole} registration={register('password')} placeholder="Enter a new password" autoComplete="new-password" error={errors.password?.message} showToggle visible={showPassword} onToggle={() => setShowPassword(v => !v)} disabled={loading}/>
        <ul aria-label="Password requirements" className="flex flex-wrap gap-x-3 gap-y-2 text-xs text-zinc-600 dark:text-zinc-400">
          {rules.map(rule => <li key={rule.label} className="flex items-center gap-1.5"><span className={'grid h-4 w-4 shrink-0 place-items-center rounded-full ' + (rule.ok ? 'bg-emerald-500 text-white' : 'border border-zinc-300 dark:border-zinc-600')}>{rule.ok && <Check size={10}/>}</span><span>{rule.label}<span className="sr-only">{rule.ok ? ': met' : ': required'}</span></span></li>)}
        </ul>
        <RecoveryField id="confirm-password" label="Confirm password" icon={LockKeyhole} registration={register('confirmPassword')} placeholder="Confirm your new password" autoComplete="new-password" error={errors.confirmPassword?.message} showToggle visible={showConfirm} onToggle={() => setShowConfirm(v => !v)} disabled={loading}/>
        <RecoverySubmit busy={loading} disabled={Boolean(authLoading)} waiting="Updating password…" icon={ArrowRight}>{authLoading ? 'Preparing recovery…' : 'Update password'}</RecoverySubmit>
      </form>
      <div className="mt-3 text-center"><Link className={recoveryLink} to="/forgot-password" state={{authTab: returnTo.includes('faculty') ? 'faculty-login' : 'student-login'}}>Request a new reset link</Link></div>
      <RecoveryBack to={returnTo} busy={loading}/>
    </RecoveryModal>
  );
}
