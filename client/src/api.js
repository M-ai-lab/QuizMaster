export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('qm_token');
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status}). If this keeps happening, restart the server so it runs the latest code.`);
    err.status = res.status;
    throw err;
  }
  return data;
}
