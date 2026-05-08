import React from 'react';
import { Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const adminNav = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: '⬛' },
  { path: '/admin/users', label: 'Users', icon: '👥' },
  { path: '/admin/users/add', label: 'Add User', icon: '➕' },
  { path: '/admin/stores', label: 'Stores', icon: '🏪' },
  { path: '/admin/stores/add', label: 'Add Store', icon: '🏬' },
];

const userNav = [
  { path: '/stores', label: 'Browse Stores', icon: '🏪' },
  { path: '/password', label: 'Change Password', icon: '🔑' },
];

const ownerNav = [
  { path: '/owner/dashboard', label: 'My Store', icon: '⬛' },
  { path: '/owner/password', label: 'Change Password', icon: '🔑' },
];

const roleLabels = { admin: 'System Administrator', user: 'Normal User', owner: 'Store Owner' };

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = user?.role === 'admin' ? adminNav
    : user?.role === 'owner' ? ownerNav
    : userNav;

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>★ StoreRate</h2>
          <p>{roleLabels[user?.role] || 'User'}</p>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item${location.pathname === item.path ? ' active' : ''}`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ padding: '0 2px 12px', fontSize: '0.8rem', color: 'var(--text-3)' }}>
            <div style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 2 }}>{user?.name}</div>
            <div>{user?.email}</div>
          </div>
          <button className="nav-item danger" onClick={handleLogout}>
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
