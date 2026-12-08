import React, { useState, useEffect } from 'react';
import { getUsers, createUser, updateUser, deleteUser, getGroupedByInterests } from './api';

export default function AdminTab() {
  const [users, setUsers]             = useState([]);
  const [total, setTotal]             = useState(0);
  const [page, setPage]               = useState(1);
  const [editing, setEditing]         = useState(null);
  const [form, setForm]               = useState({ name: '', email: '', password: '', role: 'user', interests: '' });
  const [grouped, setGrouped]         = useState(null);
  const [showGrouped, setShowGrouped] = useState(false);
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);

  const limit = 10;

  const load = async (p = page) => {
    try {
      const data = await getUsers(p);
      setUsers(data.users);
      setTotal(data.total);
    } catch (err) {
      console.error('[AdminTab] Failed to load users:', err.message);
      setError('Failed to load users: ' + err.message);
    }
  };

  useEffect(() => { load(page); }, [page]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const startEdit = (u) => {
    setEditing(u);
    setForm({ name: u.name, email: u.email, password: '', role: u.role, interests: (u.interests || []).join(', ') });
  };
  const cancelEdit = () => {
    setEditing(null);
    setForm({ name: '', email: '', password: '', role: 'user', interests: '' });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        role: form.role,
        interests: form.interests.split(',').map((s) => s.trim()).filter(Boolean),
        ...(form.password && { password: form.password }),
      };
      if (editing) {
        await updateUser(editing._id, payload);
      } else {
        await createUser(payload);
      }
      cancelEdit();
      load(page);
    } catch (err) {
      console.error(`[AdminTab] ${editing ? 'Update' : 'Create'} user failed:`, err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await deleteUser(id);
      load(page);
    } catch (err) {
      console.error('[AdminTab] Delete user failed — id:', id, err.message);
      setError('Delete failed: ' + err.message);
    }
  };

  const toggleGrouped = async () => {
    if (!showGrouped) {
      try {
        const data = await getGroupedByInterests();
        setGrouped(data);
        setShowGrouped(true);
      } catch (err) {
        console.error('[AdminTab] groupedByInterests failed:', err.message);
        setError('Aggregation failed: ' + err.message);
      }
    } else {
      setShowGrouped(false);
    }
  };

  const pages = Math.ceil(total / limit);

  return (
    <div>
      <div className="card">
        <h2>{editing ? 'Edit User' : 'Add User'}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Name</label>
            <input value={form.name} onChange={set('name')} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={set('email')} required />
          </div>
          <div className="form-group">
            <label>Password {editing && <span style={{ color: '#9ca3af' }}>(leave blank to keep)</span>}</label>
            <input type="password" value={form.password} onChange={set('password')} minLength={editing ? 0 : 8} required={!editing} />
          </div>
          <div className="form-group">
            <label>Role</label>
            <select value={form.role} onChange={set('role')}>
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
          </div>
          <div className="form-group">
            <label>Interests (comma-separated)</label>
            <input value={form.interests} onChange={set('interests')} placeholder="chess, reading" />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-primary" disabled={loading}>{editing ? 'Update' : 'Create'}</button>
            {editing && <button type="button" className="btn-ghost" onClick={cancelEdit}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2>All Users — {total} total</h2>
          <button className="btn-ghost btn-sm" onClick={toggleGrouped}>
            {showGrouped ? 'Hide' : 'Group by Interests'}
          </button>
        </div>

        {showGrouped && grouped && (
          <div style={{ marginBottom: 20, background: '#f9fafb', borderRadius: 6, padding: 16 }}>
            <p style={{ marginBottom: 10, fontWeight: 600, fontSize: '0.85rem' }}>Users grouped by interest (aggregation $unwind → $group):</p>
            {grouped.map((g) => (
              <div key={g._id} style={{ marginBottom: 8 }}>
                <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{g._id}</span>
                <span style={{ color: '#6b7280', fontSize: '0.8rem', marginLeft: 8 }}>({g.count} user{g.count !== 1 ? 's' : ''})</span>
                <span style={{ color: '#9ca3af', fontSize: '0.78rem', marginLeft: 8 }}>{g.users.map((u) => u.name).join(', ')}</span>
              </div>
            ))}
          </div>
        )}

        {users.length === 0
          ? <p className="empty">No users.</p>
          : users.map((u) => (
            <div className="list-item" key={u._id}>
              <div className="info">
                <h3>
                  {u.name}
                  <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-user'}`} style={{ marginLeft: 8 }}>
                    {u.role}
                  </span>
                </h3>
                <p>{u.email}</p>
                {u.interests?.length > 0 && <p style={{ marginTop: 4 }}>{u.interests.join(', ')}</p>}
              </div>
              <div className="actions">
                <button className="btn-ghost btn-sm" onClick={() => startEdit(u)}>Edit</button>
                <button className="btn-danger btn-sm" onClick={() => remove(u._id)}>Delete</button>
              </div>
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
