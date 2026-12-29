"use client";

import { type FormEvent, useState } from "react";

export function UnlockForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function unlock(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get("password");
    setBusy(true);
    setError("");
    const status = await fetch("/api/auth/film/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }).then(
      (res) => res.status,
      () => 0,
    );
    if (status === 200) {
      // A full load, so nothing the router cached while locked is reused.
      if (window.location.pathname === "/what-is-the-point") window.location.reload();
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      else window.location.assign("/what-is-the-point");
      return;
    }
    setBusy(false);
    setError(
      status === 401
        ? "That isn’t the password."
        : status === 429
          ? "Too many tries. Wait a minute, then try again."
          : "Something went wrong. Please try again.",
    );
  }

  return (
    <form method="post" onSubmit={unlock} className="mt-10 max-w-md">
      <label htmlFor="film-password" className="text-sm font-semibold">
        Password
      </label>
      <div className="mt-2 flex flex-wrap gap-3">
        <input
          id="film-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          aria-invalid={error ? true : undefined}
          aria-describedby="film-password-error"
          className="min-w-0 flex-1 rounded-full border border-white/30 bg-white/8 px-5 py-3 text-mint-wash"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-iris px-6 py-3 text-sm font-semibold tracking-wide text-ink-deep transition duration-300 ease-soft hover:bg-iris-soft disabled:opacity-50"
        >
          {busy ? "Opening…" : "Watch the film"}
        </button>
      </div>
      <p id="film-password-error" role="alert" className="mt-3 min-h-6 text-sm text-iris-soft">
        {error}
      </p>
    </form>
  );
}
