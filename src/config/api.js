/**
 * Central API client for Sarthi AI.
 * All backend communication goes through this module.
 */

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// ── Token Management ──────────────────────────────────────────────────────────

export const getToken = () => localStorage.getItem("sarthi_token");
export const setToken = (token) => localStorage.setItem("sarthi_token", token);
export const removeToken = () => localStorage.removeItem("sarthi_token");

// ── Core Fetch Wrapper ────────────────────────────────────────────────────────

const request = async (path, options = {}) => {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }

  return data;
};

// ── Auth API ──────────────────────────────────────────────────────────────────

export const authAPI = {
  register: (payload) =>
    request("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }),

  login: (payload) =>
    request("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),

  verify: () =>
    request("/api/auth/verify"),
};

// ── Trips API ─────────────────────────────────────────────────────────────────

export const tripsAPI = {
  getAll: () => request("/api/trips"),

  getById: (id) => request(`/api/trips/${id}`),

  getWeather: (id) => request(`/api/trips/${id}/weather`),

  getDashboardStats: () => request("/api/trips/dashboard"),

  create: (payload) =>
    request("/api/trips/generate", { method: "POST", body: JSON.stringify(payload) }),

  update: (id, payload) =>
    request(`/api/trips/${id}`, { method: "PUT", body: JSON.stringify(payload) }),

  regenerateDay: (id, dayNumber) =>
    request(`/api/trips/${id}/day`, { method: "PATCH", body: JSON.stringify({ dayNumber }) }),

  chat: (payload) =>
    request("/api/trips/chat", { method: "POST", body: JSON.stringify(payload) }),

  delete: (id) =>
    request(`/api/trips/${id}`, { method: "DELETE" }),

  explore: (query) =>
    request(`/api/trips/explore?q=${encodeURIComponent(query)}`),
};

// ── User API ──────────────────────────────────────────────────────────────────

export const userAPI = {
  getProfile: () => request("/api/user/profile"),

  updateProfile: (payload) =>
    request("/api/user/profile", { method: "PUT", body: JSON.stringify(payload) }),

  changePassword: (payload) =>
    request("/api/user/password", { method: "PATCH", body: JSON.stringify(payload) }),

  addToBucketList: (destination) =>
    request("/api/user/bucket-list", { method: "POST", body: JSON.stringify({ destination }) }),

  removeFromBucketList: (destination) =>
    request("/api/user/bucket-list", { method: "DELETE", body: JSON.stringify({ destination }) }),
};
