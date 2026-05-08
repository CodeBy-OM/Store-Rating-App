import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminStores from './pages/admin/Stores';
import AdminAddUser from './pages/admin/AddUser';
import AdminAddStore from './pages/admin/AddStore';
import UserStores from './pages/user/Stores';
import UserPassword from './pages/user/Password';
import OwnerDashboard from './pages/owner/Dashboard';
import OwnerPassword from './pages/owner/Password';
import Layout from './components/Layout';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const RoleRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'user') return <Navigate to="/stores" replace />;
  if (user.role === 'owner') return <Navigate to="/owner/dashboard" replace />;
  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RoleRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin routes */}
          <Route path="/admin" element={
            <ProtectedRoute roles={['admin']}><Layout /></ProtectedRoute>
          }>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="users/add" element={<AdminAddUser />} />
            <Route path="stores" element={<AdminStores />} />
            <Route path="stores/add" element={<AdminAddStore />} />
          </Route>

          {/* User routes */}
          <Route path="/stores" element={
            <ProtectedRoute roles={['user']}><Layout /></ProtectedRoute>
          }>
            <Route index element={<UserStores />} />
          </Route>
          <Route path="/password" element={
            <ProtectedRoute roles={['user', 'owner']}><Layout /></ProtectedRoute>
          }>
            <Route index element={<UserPassword />} />
          </Route>

          {/* Owner routes */}
          <Route path="/owner" element={
            <ProtectedRoute roles={['owner']}><Layout /></ProtectedRoute>
          }>
            <Route path="dashboard" element={<OwnerDashboard />} />
            <Route path="password" element={<OwnerPassword />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
