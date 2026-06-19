import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  getStoredSession,
  loginUser,
  registerUser,
  requestUsernameSuggestions,
  storeSession,
  clearStoredSession
} from "./services/api.js";
import "./styles.css";

const emptyRegisterForm = {
  username: "",
  email: "",
  password: "",
  address: "",
  interests: ""
};

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

function App() {
  const [view, setView] = useState("login");
  const [session, setSession] = useState(null);

  useEffect(() => {
    setSession(getStoredSession());
  }, []);

  const handleLoginSuccess = (nextSession) => {
    storeSession(nextSession);
    setSession(nextSession);
    setView("dashboard");
  };

  const handleLogout = () => {
    clearStoredSession();
    setSession(null);
    setView("login");
  };

  const activeView = session && view === "dashboard" ? "dashboard" : view;

  return (
    <main className="app-shell">
      <section className="auth-panel">
        <header className="app-header">
          <div>
            <p className="eyebrow">NagaEd Hurdle Task</p>
            <h1>User Registration</h1>
          </div>
          <nav className="tabs" aria-label="Authentication views">
            {!session && (
              <>
                <button className={activeView === "login" ? "active" : ""} onClick={() => setView("login")}>
                  Login
                </button>
                <button className={activeView === "register" ? "active" : ""} onClick={() => setView("register")}>
                  Register
                </button>
              </>
            )}
            {session && (
              <button className={activeView === "dashboard" ? "active" : ""} onClick={() => setView("dashboard")}>
                Dashboard
              </button>
            )}
          </nav>
        </header>

        {activeView === "register" && <RegisterForm onRegistered={() => setView("login")} />}
        {activeView === "login" && <LoginForm onLogin={handleLoginSuccess} />}
        {activeView === "dashboard" && session && <Dashboard session={session} onLogout={handleLogout} />}
      </section>
    </main>
  );
}

function RegisterForm({ onRegistered }) {
  const [form, setForm] = useState(emptyRegisterForm);
  const [status, setStatus] = useState({ loading: false, error: "", message: "" });
  const [suggesting, setSuggesting] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  const interests = useMemo(
    () =>
      form.interests
        .split(",")
        .map((interest) => interest.trim())
        .filter(Boolean),
    [form.interests]
  );

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setStatus({ loading: true, error: "", message: "" });

    try {
      await registerUser({
        username: form.username,
        email: form.email,
        password: form.password,
        address: form.address
      });
      setStatus({ loading: false, error: "", message: "Registration successful. You can log in now." });
      setForm(emptyRegisterForm);
      setSuggestions([]);
      onRegistered();
    } catch (error) {
      setStatus({ loading: false, error: getErrorMessage(error), message: "" });
    }
  };

  const suggestUsernames = async () => {
    setSuggesting(true);
    setStatus((current) => ({ ...current, error: "" }));

    try {
      const result = await requestUsernameSuggestions(interests);
      setSuggestions(result.suggestions);
    } catch (error) {
      setStatus((current) => ({ ...current, error: getErrorMessage(error) }));
    } finally {
      setSuggesting(false);
    }
  };

  return (
    <form className="form-stack" onSubmit={submit}>
      <label>
        Username
        <input name="username" value={form.username} onChange={updateField} minLength="3" maxLength="50" required />
      </label>

      <label>
        Email
        <input name="email" type="email" value={form.email} onChange={updateField} required />
      </label>

      <label>
        Password
        <input name="password" type="password" value={form.password} onChange={updateField} minLength="8" required />
      </label>

      <label>
        Address
        <input name="address" value={form.address} onChange={updateField} minLength="5" maxLength="255" required />
      </label>

      <label>
        Interests for AI username ideas
        <div className="inline-control">
          <input
            name="interests"
            value={form.interests}
            onChange={updateField}
            placeholder="music, science, teaching"
          />
          <button type="button" onClick={suggestUsernames} disabled={suggesting || interests.length === 0}>
            {suggesting ? "Suggesting..." : "Suggest"}
          </button>
        </div>
      </label>

      {suggestions.length > 0 && (
        <div className="suggestions" aria-label="Username suggestions">
          {suggestions.map((suggestion) => (
            <button
              type="button"
              key={suggestion}
              onClick={() => setForm((current) => ({ ...current, username: suggestion }))}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <FormStatus status={status} />
      <button className="primary-action" type="submit" disabled={status.loading}>
        {status.loading ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}

function LoginForm({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [status, setStatus] = useState({ loading: false, error: "", message: "" });

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setStatus({ loading: true, error: "", message: "" });

    try {
      const session = await loginUser(form);
      setStatus({ loading: false, error: "", message: "" });
      onLogin(session);
    } catch (error) {
      setStatus({ loading: false, error: getErrorMessage(error), message: "" });
    }
  };

  return (
    <form className="form-stack" onSubmit={submit}>
      <label>
        Email
        <input name="email" type="email" value={form.email} onChange={updateField} required />
      </label>

      <label>
        Password
        <input name="password" type="password" value={form.password} onChange={updateField} required />
      </label>

      <FormStatus status={status} />
      <button className="primary-action" type="submit" disabled={status.loading}>
        {status.loading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}

function Dashboard({ session, onLogout }) {
  return (
    <div className="dashboard">
      <div>
        <p className="eyebrow">Logged in</p>
        <h2>{session.user.username}</h2>
        <p>{session.user.email}</p>
        <p>{session.user.address}</p>
      </div>
      <button className="secondary-action" onClick={onLogout}>
        Log out
      </button>
    </div>
  );
}

function FormStatus({ status }) {
  if (status.error) {
    return <p className="status error">{status.error}</p>;
  }

  if (status.message) {
    return <p className="status success">{status.message}</p>;
  }

  return null;
}

createRoot(document.getElementById("root")).render(<App />);
