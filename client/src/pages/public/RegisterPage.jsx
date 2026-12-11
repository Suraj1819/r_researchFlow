import { Navigate, useLocation } from 'react-router-dom';

export default function RegisterPage() {
  const { search, state } = useLocation();
  const params = new URLSearchParams(search);
  params.set('tab', 'student-register');
  return <Navigate to={`/auth?${params.toString()}`} state={state} replace />;
}
