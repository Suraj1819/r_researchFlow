import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

function WorkspaceLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[9999] grid min-h-[100dvh] place-items-center bg-white px-5 dark:bg-[#09090b]"
    >
      <div className="relative grid h-24 w-24 place-items-center rounded-full">
        <span aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-zinc-200/80 dark:border-zinc-800" />
        <span aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#3159d4] border-r-blue-400 motion-safe:animate-spin dark:border-t-blue-400 dark:border-r-blue-300" />
        <div className="flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full bg-white">
          <img src="/researchFlow3.png" alt="" className="h-full w-full rounded-full object-contain" draggable={false} />
        </div>
      </div>
      <span className="sr-only">Loading Research Flow Workspace...</span>
    </div>
  );
}

function ProfileRecovery({ message, retryProfile, signOut }) {
  const [isBusy, setIsBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  async function run(action) {
    if (isBusy) return;
    setIsBusy(true);
    setActionError('');
    try {
      const result = await action();
      if (result?.error) setActionError(result.error.message || 'Please try again.');
    } catch (error) {
      setActionError(error?.message || 'Please try again.');
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <main className="grid min-h-[100dvh] place-items-center bg-zinc-50 px-4 py-8 dark:bg-[#09090b]">
      <section className="w-full max-w-md rounded-[30px] border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full border border-zinc-200 bg-white dark:border-zinc-800">
          <img src="/researchFlow3.png" alt="" className="h-12 w-12 rounded-full object-contain" draggable={false} />
        </div>
        <h1 className="text-lg font-bold tracking-tight text-zinc-950 dark:text-white">Account unavailable</h1>
        <p role="alert" className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          {message || 'Unable to load your account profile. Please try again or sign in again.'}
        </p>
        {actionError && <p role="alert" className="mt-3 rounded-2xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{actionError}</p>}
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => run(retryProfile)}
            disabled={isBusy || typeof retryProfile !== 'function'}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#3159d4] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2749b9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-50 dark:bg-[#4567d8]"
          >
            {isBusy ? 'Please wait…' : 'Try again'}
          </button>
          <button
            type="button"
            onClick={() => run(signOut)}
            disabled={isBusy || typeof signOut !== 'function'}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            Sign in again
          </button>
        </div>
      </section>
    </main>
  );
}

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, loading, role, profileError, retryProfile, signOut } = useAuth();
  const location = useLocation();

  if (loading) return <WorkspaceLoading />;

  // Failed profile verification is different from having no session.
  // Never render privileged children until authentication AND role are verified.
  if (profileError || (isAuthenticated && !role)) {
    return <ProfileRecovery message={profileError} retryProfile={retryProfile} signOut={signOut} />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === 'faculty' || role === 'reviewer') {
      return <Navigate to="/faculty/dashboard" replace />;
    }
    if (role === 'admin' || role === 'coordinator') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/app/dashboard" replace />;
  }

  return children;
}
