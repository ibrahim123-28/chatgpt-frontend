// src/layouts/ProtectedLayout.jsx
import { useAuth } from "../context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedLayout() {
  const { user, token, isGuest, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>; // Wait until we know user status
  }

  // If not a guest AND not logged in, redirect to login
  if (!isGuest && !token) {
    return <Navigate to="/login" />;
  }
  
  // If (user is logged in) OR (user is a guest), show the page
  return <Outlet />;
}