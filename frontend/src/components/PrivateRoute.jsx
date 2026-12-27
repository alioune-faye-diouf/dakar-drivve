import { Navigate } from 'react-router-dom';
import { isTokenValid } from '../services/adminApi';

const PrivateRoute = ({ children }) => {
  return isTokenValid() ? children : <Navigate to="/admin/login" replace />;
};

export default PrivateRoute;
