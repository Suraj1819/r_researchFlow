import { Navigate, useLocation } from 'react-router-dom';

// Optional legacy route component; registration is managed by AuthPage.
export default function RegisterPage() {
  const { state } = useLocation();
  return <Navigate to="/auth?tab=student-register" replace state={state}/>;
}
