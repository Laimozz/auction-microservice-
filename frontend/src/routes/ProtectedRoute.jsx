import { Navigate } from 'react-router-dom';
import ROUTES from '../constants/routes';
import { getAccessToken, getStoredUser } from '../utils/authStorage';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = getAccessToken();
  const user = getStoredUser();

  if (!token) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to={ROUTES.ROOT} replace />;
  }

  return children;
};

export default ProtectedRoute;
