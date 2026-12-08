import React, { useState } from 'react';
import { request } from './api';

const createFirstAdmin = (body) =>
  request('/auth/admin-create', { method: 'POST', body: JSON.stringify(body) });

export default function AdminCreatePage({ onAuth }) {
  const [form, setForm]       = useState({ name: '', email: '', password: '', interests: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone]       = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        interests: form.interests.split(',').map((s) => s.trim()).filter(Boolean),
      };
      const data = await createFirstAdmin(payload);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setDone(true);
      setTimeout(() => onAuth(data.user), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="auth-wrap">
        <div className="auth-box" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '2rem', marginBottom: 12 }}>✅</p>
          <h2 style={{ marginBottom: 8 }}>Admin created!</h2>
          <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>Redirecting to dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-wrap">
      <div className="auth-box">
        <h2>Create Admin</h2>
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
            <label>Password</label>
            <input type="password" value={form.password} onChange={set('password')} minLength={8} required />
          </div>
          <div className="form-group">
            <label>Interests (comma-separated)</label>
            <input value={form.interests} onChange={set('interests')} placeholder="chess, reading" />
          </div>
          <button className="btn-primary" style={{ width: '100%', padding: '10px' }} disabled={loading}>
            {loading ? 'Creating…' : 'Create Admin Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
