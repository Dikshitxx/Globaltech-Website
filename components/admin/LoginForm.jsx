"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { remember, THEME_COOKIE } from "@/lib/admin/preferences";
import { request } from "./client";

export default function LoginForm({ destination, initialTheme }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [theme, setTheme] = useState(initialTheme);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.querySelector(".ops-login")?.setAttribute("data-theme", next);
    remember(THEME_COOKIE, next);
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await request("auth/login", "POST", { email, password });
      window.location.replace(destination);
    } catch (cause) {
      setError(cause.message || "Unable to sign in.");
      setBusy(false);
    }
  }

  return (
    <form className="ops-login-form" onSubmit={submit}>
      <button
        type="button"
        className="ops-iconbtn ops-login-theme"
        onClick={toggleTheme}
        aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        title={theme === "dark" ? "Light theme" : "Dark theme"}
      >
        {theme === "dark" ? <Sun size={19} aria-hidden /> : <Moon size={19} aria-hidden />}
      </button>
      <label>
        <span>Email address</span>
        <input
          type="email"
          name="email"
          value={email}
          autoComplete="username"
          required
          maxLength={254}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <label>
        <span>Password</span>
        <input
          type="password"
          name="password"
          value={password}
          autoComplete="current-password"
          required
          maxLength={72}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      {error && <p className="ops-login-error" role="alert">{error}</p>}
      <button className="ops-btn ops-primary" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
