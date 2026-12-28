import { Link, useLocation } from 'react-router-dom';
import { MailCheck, ArrowRight } from 'lucide-react';
import ResearchFlowAuthFrame, { authAction, BrandMark } from './ResearchFlowAuthFrame';
import { loginDestination } from './RecoveryModal';

export default function VerifyEmailPage() {
  const { state } = useLocation();
  const email = typeof state?.email === 'string' ? state.email : '';
  const returnTo = loginDestination(state?.authTab, null);
  return (
    <ResearchFlowAuthFrame title="Check your email" subtitle="Open the verification link to activate your account." icon={MailCheck} tone="emerald">
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/60">
          <BrandMark size={40}/>
          <div className="min-w-0"><p className="text-sm font-semibold text-zinc-900 dark:text-white">ResearchFlow Workspace</p><p className="mt-1 break-words [overflow-wrap:anywhere] text-sm text-zinc-600 dark:text-zinc-400">{email || 'Your registered email address'}</p></div>
        </div>
        <p className="rounded-2xl bg-zinc-50 p-3.5 text-sm leading-6 text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-300">If the email is missing, check your spam or junk folder. Sign in after verifying your email.</p>
        <Link to={returnTo} className={authAction}>Back to sign in <ArrowRight size={16} aria-hidden="true"/></Link>
      </div>
    </ResearchFlowAuthFrame>
  );
}
