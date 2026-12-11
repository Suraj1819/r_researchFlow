import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowRight, Eye, EyeOff, Loader2, LockKeyhole } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import Input from '../../components/ui/Input';
import ResearchFlowAuthFrame, { AuthHeading, authAction, authLink } from './ResearchFlowAuthFrame';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function LoginPage() {
  const { signIn, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const from = location.state?.from?.pathname || '/app/dashboard';
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true });
  }, [isAuthenticated, navigate, from]);

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      const { error } = await signIn({ email: values.email.trim(), password: values.password });
      if (error) {
        toast.error(error.message || 'Failed to sign in');
        return;
      }
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) return null;

  return (
    <ResearchFlowAuthFrame>
      <AuthHeading icon={LockKeyhole} title="Welcome back">
        Sign in to manage your academic projects.
      </AuthHeading>
      <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={loading} className="space-y-4">
        <Input className="rounded-full" label="Email address" type="email" autoComplete="email" placeholder="you@college.edu" error={errors.email?.message} {...register('email')} />
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="login-password" className="text-sm font-medium">Password</label>
            <Link to="/forgot-password" className={`text-sm ${authLink}`}>Forgot password?</Link>
          </div>
          <div className="relative">
            <Input
              id="login-password"
              className="rounded-full pr-14"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              error={errors.password?.message}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-controls="login-password"
              className="absolute right-1 top-0.5 grid h-11 w-11 place-items-center rounded-full text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-300 dark:hover:bg-indigo-500/15"
            >
              {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={loading} className={`w-full ${authAction}`}>
          {loading ? <Loader2 size={16} aria-hidden="true" className="motion-safe:animate-spin" /> : <ArrowRight size={16} aria-hidden="true" />}
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="mt-5 border-t border-slate-100 pt-4 text-center text-sm text-slate-600 dark:border-white/10 dark:text-slate-300">
        New to ResearchFlow? <Link to="/register" className={authLink}>Create an account</Link>
      </p>
    </ResearchFlowAuthFrame>
  );
}
