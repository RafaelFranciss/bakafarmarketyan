import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const ProtectedRoute = ({ user, allowedRoles, children }) => {
  useEffect(() => {
    if (!user) {
      Swal.fire('Unauthorized', 'You must be logged in to access this page.', 'warning');
    } else if (allowedRoles && !allowedRoles.includes(user.role)) {
      Swal.fire('Forbidden', "You don't have permission to access this page.", 'error');
    }
  }, [user, allowedRoles]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
