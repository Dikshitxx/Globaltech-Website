"use client";

export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <main style={{ fontFamily: "system-ui, sans-serif", margin: "10vh auto", maxWidth: 640, padding: 24, textAlign: "center" }}>
          <h1>We couldn’t load this page.</h1>
          <p>Please try again. If the problem continues, return later.</p>
          <button onClick={retry} type="button">Try again</button>
        </main>
      </body>
    </html>
  );
}
