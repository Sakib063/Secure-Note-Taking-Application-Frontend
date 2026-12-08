import React, { useState } from 'react';
import NotesTab from './NotesTab';
import PostsTab from './PostsTab';

export default function UserDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('notes');

  return (
    <div className="app">
      <nav>
        <h1>NoteApp</h1>
        <div className="nav-links">
          <span style={{ fontSize: '0.85rem', color: '#d1d5db', marginRight: 8 }}>{user.name}</span>
          <button className="btn-ghost" style={{ color: '#fff', borderColor: '#6b7280' }} onClick={onLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="container">
        <div className="profile-card">
          <div className="profile-avatar">{user.name.charAt(0).toUpperCase()}</div>
          <div className="profile-info">
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            {user.interests && user.interests.length > 0 && (
              <div className="interests">
                {user.interests.map((i) => (
                  <span key={i} className="interest-tag">{i}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="tabs">
          <button className={`tab ${tab === 'notes' ? 'active' : ''}`} onClick={() => setTab('notes')}>My Notes</button>
          <button className={`tab ${tab === 'posts' ? 'active' : ''}`} onClick={() => setTab('posts')}>Posts</button>
        </div>

        {tab === 'notes' && <NotesTab user={user} />}
        {tab === 'posts' && <PostsTab user={user} />}
      </div>
    </div>
  );
}
