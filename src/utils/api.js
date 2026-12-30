const TOKEN_KEY = 'ef_token';

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
};

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let res;
  try {
    res = await fetch(path, { ...options, headers });
  } catch {
    throw new Error('Cannot reach Node.js server. Start it with "npm run server" or "npm run dev:all".');
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 500 && !data) {
      throw new Error('Node.js server is not running on port 5050. Run "npm run dev:all" in your terminal.');
    }
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data ?? {};
}
