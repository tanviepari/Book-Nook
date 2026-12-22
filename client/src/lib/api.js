const SESSION_KEY = "booknook_user_v2";
const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

async function request(path, options = {}) {
  const user = getStoredUser();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (user?.id) {
    headers["x-user-id"] = user.id;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Request failed");
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const authApi = {
  register: (username, password) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  login: (username, password) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  me: () => request("/api/auth/me"),
};

export const booksApi = {
  list: () => request("/api/books"),
  create: (payload) =>
    request("/api/books", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateNotes: (id, notes) =>
    request(`/api/books/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ notes }),
    }),
  remove: (id) =>
    request(`/api/books/${id}`, {
      method: "DELETE",
    }),
  lookup: (query) => request(`/api/books/lookup?q=${encodeURIComponent(query)}`),
};

export const aiApi = {
  recommend: (messages, shelfBooks = []) =>
    request("/api/ai/recommend", {
      method: "POST",
      body: JSON.stringify({ messages, shelfBooks }),
    }),
};
