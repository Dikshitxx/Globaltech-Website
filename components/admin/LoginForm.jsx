"use client";

import { useState } from "react";
import { request } from "./client";

export default function LoginForm({ destination }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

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
