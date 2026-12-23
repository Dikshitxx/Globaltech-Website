"use client";

const apiUrl = (path) => (path.startsWith("/") ? path : `/api/v1/${path}`);

export async function request(path, method = "GET", body) {
  const response = await fetch(apiUrl(path), {
    method,
    cache: "no-store",
    credentials: "same-origin",
    ...(body === undefined
      ? {}
      : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`The server returned an invalid response (${response.status}).`);
    }
  }
  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status}).`);
    error.errors = data.errors || {};
    throw error;
  }
  return data;
}

export async function renewSession() {
  const response = await fetch("/api/v1/auth/refresh", {
    method: "POST",
    cache: "no-store",
    credentials: "same-origin",
  });
  return response.ok;
}

export async function refreshAhead(interval) {
  const key = "globaltech_admin_last_refresh";
  const last = Number(window.localStorage.getItem(key)) || 0;
  if (Date.now() - last < interval) return false;
  const renewed = await renewSession();
  if (renewed) window.localStorage.setItem(key, String(Date.now()));
  return renewed;
}
