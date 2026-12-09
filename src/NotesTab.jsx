import React, { useState, useEffect } from 'react';
import { getNotes, createNote, updateNote, deleteNote } from './api';

export default function NotesTab({ user }) {
  const [notes, setNotes]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState({ title: '', content: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const limit = 10;

  const load = async (p = page) => {
    try {
      const data = await getNotes(p);
      setNotes(data.notes);
      setTotal(data.total);
    } catch (err) {
      console.error('[NotesTab] Failed to load notes:', err.message);
      setError('Failed to load notes: ' + err.message);
    }
  };

  useEffect(() => { load(page); }, [page]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const startEdit = (note) => { setEditing(note); setForm({ title: note.title, content: note.content }); };
  const cancelEdit = ()    => { setEditing(null);  setForm({ title: '', content: '' }); };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (editing) {
        await updateNote(editing._id, form);
      } else {
        await createNote(form);
      }
      cancelEdit();
      load(page);
    } catch (err) {
      console.error(`[NotesTab] ${editing ? 'Update' : 'Create'} note failed:`, err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this note?')) return;
    try {
      await deleteNote(id);
      load(page);
    } catch (err) {
      console.error('[NotesTab] Delete note failed — id:', id, err.message);
      setError('Delete failed: ' + err.message);
    }
  };

  const pages = Math.ceil(total / limit);

  return (
    <div>
      <div className="card">
        <h2>{editing ? 'Edit Note' : 'New Note'}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Title</label>
            <input value={form.title} onChange={set('title')} required />
          </div>
          <div className="form-group">
            <label>Content</label>
            <textarea value={form.content} onChange={set('content')} required />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-primary" disabled={loading}>{editing ? 'Update' : 'Create'}</button>
            {editing && <button type="button" className="btn-ghost" onClick={cancelEdit}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <h2>Notes {user.role === 'admin' ? '(All Users)' : '(Mine)'} — {total} total</h2>
        {notes.length === 0
          ? <p className="empty">No notes yet.</p>
          : notes.map((n) => (
            <div className="list-item" key={n._id}>
              <div className="info">
                <h3>{n.title}</h3>
                <p>{n.content}</p>
                {user.role === 'admin' && <p style={{ marginTop: 4, color: '#9ca3af', fontSize: '0.75rem' }}>By: {n.userId?.name || n.userId}</p>}
              </div>
              {(user.role === 'admin' || (n.userId?._id || n.userId) === user.id) && (
                <div className="actions">
                  <button className="btn-ghost btn-sm" onClick={() => startEdit(n)}>Edit</button>
                  <button className="btn-danger btn-sm" onClick={() => remove(n._id)}>Delete</button>
                </div>
              )}
            </div>
          ))
        }
        {pages > 1 && (
          <div className="pagination">
            <button className="btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Prev</button>
            <span style={{ lineHeight: '32px', fontSize: '0.85rem' }}>{page} / {pages}</span>
            <button className="btn-ghost btn-sm" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
