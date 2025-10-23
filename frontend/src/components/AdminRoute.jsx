import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminRoute = () => {
  const { auth, loading } = useAuth(); // ✅ Get the loading state from context

  // 1. Wait until the context has finished its initial check
  if (loading) {
    return <div>Loading...</div>; // Or a professional spinner component
  }

  // 2. After loading, check if the user is an admin
  return auth?.token && auth.user?.role === 'admin' ? (
    <Outlet /> // If yes, show the admin pages
  ) : (
    <Navigate to="/login" replace /> // If no, redirect to login
  );
};

export default AdminRoute;