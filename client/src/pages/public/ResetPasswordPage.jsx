import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { KeyRound, Loader2 } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import Input from '../../components/ui/Input';
import ResearchFlowAuthFrame, { AuthHeading, authAction } from './ResearchFlowAuthFrame';

const schema = z.object({
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export default function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = async ({ password }) => {
    setLoading(true);
    try {
      const { error } = await updatePassword(password);
      if (error) {
        toast.error(error.message || 'Failed to update password');
        return;
      }
      toast.success('Password updated successfully');
      navigate('/login');
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ResearchFlowAuthFrame>
      <AuthHeading icon={KeyRound} title="Set a new password">
        Use at least 8 characters, including an uppercase letter and a number.
      </AuthHeading>
      <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={loading} className="space-y-4">
        <Input className="rounded-full" label="New password" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" error={errors.password?.message} {...register('password')} />
        <Input className="rounded-full" label="Confirm new password" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        <label className="inline-flex min-h-9 items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input type="checkbox" checked={showPasswords} onChange={(event) => setShowPasswords(event.target.checked)} className="h-4 w-4 accent-indigo-600" />
          Show passwords
        </label>
        <button type="submit" disabled={loading} className={`w-full ${authAction}`}>
          {loading && <Loader2 size={16} aria-hidden="true" className="motion-safe:animate-spin" />}
          {loading ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </ResearchFlowAuthFrame>
  );
}
