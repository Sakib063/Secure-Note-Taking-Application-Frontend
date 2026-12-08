import React, { useState, useEffect } from 'react';
import { getPosts, createPost, getUserPosts } from './api';

export default function PostsTab({ user }) {
  const [posts, setPosts]               = useState([]);
  const [total, setTotal]               = useState(0);
  const [page, setPage]                 = useState(1);
  const [form, setForm]                 = useState({ title: '', content: '' });
  const [lookupId, setLookupId]         = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [error, setError]               = useState('');
  const [loading, setLoading]           = useState(false);

  const limit = 10;

  const load = async (p = page) => {
    try {
      const data = await getPosts(p);
      setPosts(data.posts);
      setTotal(data.total);
    } catch (err) {
      console.error('[PostsTab] Failed to load posts:', err.message);
      setError('Failed to load posts: ' + err.message);
    }
  };

  useEffect(() => { load(page); }, [page]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await createPost(form);
      setForm({ title: '', content: '' });
      load(page);
    } catch (err) {
      console.error('[PostsTab] Create post failed:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const lookup = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await getUserPosts(lookupId.trim());
      setLookupResult(data);
    } catch (err) {
      console.error('[PostsTab] getUserPosts lookup failed — userId:', lookupId, err.message);
      setError(err.message);
      setLookupResult(null);
    }
  };

  const pages = Math.ceil(total / limit);

  return (
    <div>
      <div className="card">
        <h2>New Post</h2>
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
          <button className="btn-primary" disabled={loading}>Publish</button>
        </form>
      </div>

      <div className="card">
        <h2>Lookup Posts by User ID <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 400 }}>(aggregation $lookup)</span></h2>
        <form onSubmit={lookup} style={{ display: 'flex', gap: 8 }}>
          <input
            style={{ flex: 1, padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 6 }}
            placeholder="Paste a User ID…"
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
            required
          />
          <button className="btn-ghost">Fetch</button>
        </form>
        {lookupResult && (
          <div style={{ marginTop: 16 }}>
            <p style={{ marginBottom: 8, fontSize: '0.85rem', color: '#555' }}>
              Posts by <strong>{lookupResult.name}</strong> ({lookupResult.email}):
            </p>
            {lookupResult.posts.length === 0
              ? <p className="empty">No posts.</p>
              : lookupResult.posts.map((p) => (
                <div className="list-item" key={p._id}>
                  <div className="info">
                    <h3>{p.title}</h3>
                    <p>{p.content}</p>
                  </div>
                </div>
              ))
            }
          </div>
        )}
      </div>

      <div className="card">
        <h2>All Posts — {total} total</h2>
        {posts.length === 0
          ? <p className="empty">No posts yet.</p>
          : posts.map((p) => (
            <div className="list-item" key={p._id}>
              <div className="info">
                <h3>{p.title}</h3>
                <p>{p.content}</p>
                <p style={{ marginTop: 4, color: '#9ca3af', fontSize: '0.75rem' }}>By: {p.userId}</p>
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
