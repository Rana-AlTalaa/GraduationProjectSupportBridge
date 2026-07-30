import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getSession } from '../../lib/auth';

const ProtectedRoute = ({ allowedRoles = [], redirectTo = '/login' }) => {
  const location = useLocation();
  const { token, user } = getSession();

  if (!token || !user) {
    return <Navigate to={redirectTo} replace state={{ from: location }} />;
  }

  if (user.must_change_password && location.pathname !== '/login/change-initial-password') {
    return <Navigate to="/login/change-initial-password" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/access-denied" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
