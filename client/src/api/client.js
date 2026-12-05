async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (response.status === 204) return null;
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Something went wrong');
  return body;
}

export const authApi = {
  register: (values) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(values) }),
  login: (values) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(values) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),
};

export const eventsApi = {
  list: () => request('/api/events'),
  get: (id) => request(`/api/events/${id}`),
  join: (id) => request(`/api/events/${id}/join`, { method: 'POST' }),
  leave: (id) => request(`/api/events/${id}/join`, { method: 'DELETE' }),
  mine: () => request('/api/me/events'),
};
