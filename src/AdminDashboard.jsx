import React, { useState } from 'react';
import NotesTab from './NotesTab';
import PostsTab from './PostsTab';
import AdminTab from './AdminTab';

const NAV = [
  { key: 'notes',  label: '📄 Notes' },
  { key: 'posts',  label: '📰 Posts' },
  { key: 'users',  label: '👥 Users' },
];

export default function AdminDashboard({ user, onLogout }) {
  const [section, setSection] = useState('notes');

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">📝 NoteApp</div>
        <div className="sidebar-role">Admin Panel</div>
        <nav className="sidebar-nav">
          {NAV.map((n) => (
            <button
              key={n.key}
              className={`sidebar-link ${section === n.key ? 'active' : ''}`}
              onClick={() => setSection(n.key)}
            >
              {n.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <p className="sidebar-user">{user.name}</p>
          <p className="sidebar-email">{user.email}</p>
          <button className="btn-ghost btn-sm" style={{ marginTop: 8, width: '100%' }} onClick={onLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-header">
          <h2 className="admin-title">
            {section === 'notes' && 'All Notes'}
            {section === 'posts' && 'All Posts'}
            {section === 'users' && 'User Management'}
          </h2>
          <span className="badge badge-admin">admin</span>
        </div>

        {section === 'notes' && <NotesTab user={user} />}
        {section === 'posts' && <PostsTab user={user} />}
        {section === 'users' && <AdminTab />}
      </main>
    </div>
  );
}
