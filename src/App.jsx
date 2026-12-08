import React, { useState } from 'react';
import AuthPage from './AuthPage';
import NotesTab from './NotesTab';
import PostsTab from './PostsTab';
import AdminTab from './AdminTab';

export default function App() {
  const [user, setUser] = useState(null);
  const [tab, setTab]   = useState('notes');

  const handleAuth = (u) => { setUser(u); setTab('notes'); };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (!user) return <AuthPage onAuth={handleAuth} />;

  return (
    <div className="app">
      <nav>
        <h1>📝 NoteApp</h1>
        <div className="nav-links">
          <span style={{ fontSize: '0.85rem', color: '#d1d5db', marginRight: 8 }}>
            {user.name} · <span style={{ color: '#fbbf24' }}>{user.role}</span>
          </span>
          <button className="btn-ghost" style={{ color: '#fff', borderColor: '#6b7280' }} onClick={logout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="container">
        <div className="tabs">
          <button className={`tab ${tab === 'notes' ? 'active' : ''}`} onClick={() => setTab('notes')}>Notes</button>
          <button className={`tab ${tab === 'posts' ? 'active' : ''}`} onClick={() => setTab('posts')}>Posts</button>
          {user.role === 'admin' && (
            <button className={`tab ${tab === 'admin' ? 'active' : ''}`} onClick={() => setTab('admin')}>
              Admin
            </button>
          )}
        </div>

        {tab === 'notes' && <NotesTab user={user} />}
        {tab === 'posts' && <PostsTab user={user} />}
        {tab === 'admin' && user.role === 'admin' && <AdminTab />}
      </div>
    </div>
  );
}
