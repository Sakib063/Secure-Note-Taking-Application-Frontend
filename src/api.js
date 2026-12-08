const BASE = `${import.meta.env.VITE_API_URL || ''}/api`;

function getToken() {
  return localStorage.getItem('token');
}

export async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    console.error(`[API] ${options.method || 'GET'} ${path} → ${res.status}:`, data.message);
    throw err;
  }
  return data;
}

export const register = (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) });
export const login    = (body) => request('/auth/login',    { method: 'POST', body: JSON.stringify(body) });

export const getNotes   = (page = 1) => request(`/notes?page=${page}`);
export const createNote = (body)     => request('/notes',      { method: 'POST',   body: JSON.stringify(body) });
export const updateNote = (id, body) => request(`/notes/${id}`, { method: 'PUT',   body: JSON.stringify(body) });
export const deleteNote = (id)       => request(`/notes/${id}`, { method: 'DELETE' });

export const getUsers   = (page = 1) => request(`/users?page=${page}`);
export const createUser = (body)     => request('/users',       { method: 'POST',   body: JSON.stringify(body) });
export const updateUser = (id, body) => request(`/users/${id}`, { method: 'PUT',    body: JSON.stringify(body) });
export const deleteUser = (id)       => request(`/users/${id}`, { method: 'DELETE' });

export const getGroupedByInterests = ()    => request('/users/grouped-by-interests');
export const getUserPosts          = (uid) => request(`/posts/user/${uid}`);

export const getPosts   = (page = 1) => request(`/posts?page=${page}`);
export const createPost = (body)     => request('/posts', { method: 'POST', body: JSON.stringify(body) });
