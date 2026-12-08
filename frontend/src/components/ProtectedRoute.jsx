import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, allowedRoles }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const fallbackPath = role === 'agent' ? '/agent' : '/my-parcels';
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}

export default ProtectedRoute;
