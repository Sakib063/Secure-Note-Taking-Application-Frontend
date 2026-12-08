import React, { useState } from 'react';
import AuthPage from './AuthPage';
import UserDashboard from './UserDashboard';
import AdminDashboard from './AdminDashboard';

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

  const handleAuth = (u) => {
    localStorage.setItem('user', JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) return <AuthPage onAuth={handleAuth} />;

  if (user.role === 'admin') return <AdminDashboard user={user} onLogout={logout} />;

  return <UserDashboard user={user} onLogout={logout} />;
}
