import React, { useState } from 'react';
import AuthPage from './AuthPage';
import UserDashboard from './UserDashboard';
import AdminDashboard from './AdminDashboard';
import AdminCreatePage from './AdminCreatePage';

function getSavedUser() {
  try {
    const token = localStorage.getItem('token');
    const user  = localStorage.getItem('user');
    if (token && user) return JSON.parse(user);
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
  return null;
}

export default function App() {
  const [user, setUser] = useState(getSavedUser);

  const isAdminCreate = window.location.pathname === '/admin-create';

  const handleAuth = (u) => {
    localStorage.setItem('user', JSON.stringify(u));
    setUser(u);
    window.history.pushState({}, '', '/');
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (isAdminCreate) {
    if (user) {
      window.history.replaceState({}, '', '/');
      return user.role === 'admin'
        ? <AdminDashboard user={user} onLogout={logout} />
        : <UserDashboard user={user} onLogout={logout} />;
    }
    return <AdminCreatePage onAuth={handleAuth} />;
  }

  if (!user) return <AuthPage onAuth={handleAuth} />;

  if (user.role === 'admin') return <AdminDashboard user={user} onLogout={logout} />;

  return <UserDashboard user={user} onLogout={logout} />;
}
