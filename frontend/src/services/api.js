const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";
const AI_BASE_URL = import.meta.env.VITE_AI_BASE_URL || "/ai";
const SESSION_KEY = "nagaed_auth_session";

const parseError = async (response) => {
  const fallback = `Request failed with status ${response.status}`;

  try {
    const body = await response.json();
    return body?.error?.message || fallback;
  } catch {
    return fallback;
  }
};

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json();
};

export const registerUser = (payload) =>
  request(`${API_BASE_URL}/register`, {
    method: "POST",
    body: JSON.stringify(payload)
  });

export const loginUser = (payload) =>
  request(`${API_BASE_URL}/login`, {
    method: "POST",
    body: JSON.stringify(payload)
  });

export const fetchUser = (id, token) =>
  request(`${API_BASE_URL}/users/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

export const requestUsernameSuggestions = (interests) =>
  request(`${AI_BASE_URL}/suggest-username`, {
    method: "POST",
    body: JSON.stringify({ interests })
  });

export const storeSession = (session) => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

export const getStoredSession = () => {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
};

export const clearStoredSession = () => {
  localStorage.removeItem(SESSION_KEY);
};
