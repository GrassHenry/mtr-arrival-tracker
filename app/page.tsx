"use client";

import { useEffect, useState } from "react";

const TEST_LINE = "TWL";
const TEST_STATION = "CEN";

export default function Home() {
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSchedule() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `/api/mtr?line=${TEST_LINE}&station=${TEST_STATION}`,
          { signal: controller.signal },
        );

        const body = await res.json().catch(() => null);

        if (!res.ok) {
          const message =
            body && typeof body === "object" && "error" in body
              ? String((body as { error: unknown }).error)
              : `Request failed with status ${res.status}`;
          throw new Error(message);
        }

        setData(body);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError(
          err instanceof Error ? err.message : "Failed to load MTR schedule.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadSchedule();

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-6 font-sans">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          MTR Arrival Tracker
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Raw arrival schedule for Tsuen Wan Line ({TEST_LINE}) &mdash; Central
          ({TEST_STATION}) via <code>/api/mtr?line={TEST_LINE}&amp;station={TEST_STATION}</code>
        </p>
      </header>

      {loading && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Loading real-time MTR schedule...
        </p>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
        >
          Error: {error}
        </div>
      )}

      {!loading && !error && data !== null && (
        <pre className="overflow-x-auto rounded-md border border-zinc-200 bg-zinc-50 p-4 text-xs leading-relaxed text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </main>
  );
}
