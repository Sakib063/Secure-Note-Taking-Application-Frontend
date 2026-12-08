import React, { useState } from 'react';
import { login, register } from './api';

export default function AuthPage({ onAuth }) {
  const [mode, setMode]       = useState('login');
  const [form, setForm]       = useState({ name: '', email: '', password: '', interests: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        email: form.email,
        password: form.password,
        ...(mode === 'register' && {
          name: form.name,
          interests: form.interests.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      };
      const data = mode === 'login' ? await login(payload) : await register(payload);
      localStorage.setItem('token', data.token);
      onAuth(data.user);
    } catch (err) {
      console.error(`[AuthPage] ${mode} failed:`, err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-box">
        <h2>{mode === 'login' ? 'Sign In' : 'Create Account'}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={submit}>
          {mode === 'register' && (
            <div className="form-group">
              <label>Name</label>
              <input value={form.name} onChange={set('name')} required />
            </div>
          )}
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={set('email')} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={set('password')} required />
          </div>
          {mode === 'register' && (
            <div className="form-group">
              <label>Interests (comma-separated)</label>
              <input value={form.interests} onChange={set('interests')} placeholder="chess, reading, coding" />
            </div>
          )}
          <button className="btn-primary" style={{ width: '100%', padding: '10px' }} disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Register'}
          </button>
        </form>
        <p className="auth-toggle">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <span onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Register' : 'Sign In'}
          </span>
        </p>
      </div>
    </div>
  );
}
