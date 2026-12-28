import { Navigate, useLocation } from 'react-router-dom';

// Keep a single login/register implementation and never mount a competing
// authentication form. Existing legacy /login URLs retain route state.
export default function LoginPage() {
  const { state, search } = useLocation();
  const tab = new URLSearchParams(search).get('tab');
  const selected = ['faculty-login','staff-login','admin-login'].includes(tab) ? 'faculty-login' : tab === 'student-register' ? 'student-register' : 'student-login';
  return <Navigate to={'/auth?tab=' + selected} replace state={state}/>;
}
