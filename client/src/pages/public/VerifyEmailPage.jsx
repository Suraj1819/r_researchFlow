import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, MailCheck } from 'lucide-react';
import ResearchFlowAuthFrame, { AuthHeading, authAction } from './ResearchFlowAuthFrame';

export default function VerifyEmailPage() {
  const { state } = useLocation();
  const email = state?.email;

  return (
    <ResearchFlowAuthFrame>
      <AuthHeading icon={MailCheck} title="Check your email">
        Open the verification link {email ? <>sent to <strong>{email}</strong></> : 'in your inbox'} to activate your account.
      </AuthHeading>
      <p className="mb-5 rounded-2xl bg-slate-50 p-3.5 text-sm leading-6 text-slate-600 dark:bg-white/5 dark:text-slate-300">
        If the email is missing, check your spam or junk folder.
      </p>
      <Link to="/login" className={`${authAction} w-full hover:bg-indigo-700`}>
        Back to sign in <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </ResearchFlowAuthFrame>
  );
}
