import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getSession } from '../lib/auth';

/** Only renders child routes for signed-in users. */
export const RequireAuth = () => {
  const location = useLocation();
  if (!getSession()) {
    return <Navigate to='/login' replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
};

/** Only renders child routes for signed-out users. */
export const GuestOnly = () => {
  if (getSession()) return <Navigate to='/feed' replace />;
  return <Outlet />;
};
