"use client";

export default function MessagesError({ retry }) {
  return (
    <section className="ops-card" role="alert">
      <p className="ops-eyebrow">Communication / inbox</p>
      <h1>Messages couldn’t be loaded</h1>
      <p>Try loading the inbox again. If the problem continues, contact your administrator.</p>
      <button className="ops-btn ops-primary" onClick={() => retry()} type="button">
        Try again
      </button>
    </section>
  );
}
