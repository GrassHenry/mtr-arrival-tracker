"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MTR_LINES,
  getStationsForLine,
  resolveStationName,
} from "@/lib/mtr-data";

const DEFAULT_LINE = "TWL";
const DEFAULT_STATION = "CEN";
const POLL_INTERVAL_MS = 15_000;
const MAX_ROWS_PER_DIRECTION = 4;

interface MtrTrainEntry {
  seq?: string;
  dest: string;
  plat: string;
  time?: string;
  ttnt: string;
  valid?: string;
  source?: string;
}

interface MtrStationSchedule {
  curr_time?: string;
  sys_time?: string;
  UP?: MtrTrainEntry[];
  DOWN?: MtrTrainEntry[];
}

interface MtrApiErrorDetail {
  errorCode?: string;
  errorMsg?: string;
}

interface MtrApiResponse {
  status?: number;
  message?: string;
  isdelay?: string;
  curr_time?: string;
  sys_time?: string;
  data?: Record<string, MtrStationSchedule>;
  error?: string | MtrApiErrorDetail;
}

function formatTtnt(ttnt: string): string {
  const trimmed = ttnt.trim();
  if (trimmed === "0") {
    return "Due";
  }
  return `${trimmed} min`;
}

function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString("en-GB", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function DirectionCard({
  title,
  trains,
}: {
  title: string;
  trains: MtrTrainEntry[];
}) {
  const visibleTrains = trains.slice(0, MAX_ROWS_PER_DIRECTION);

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-700 dark:text-zinc-300">
        {title}
      </h2>

      {visibleTrains.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          No upcoming trains in this direction.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs font-medium uppercase text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="pb-2 pr-4">Destination</th>
                <th className="pb-2 pr-4">Platform</th>
                <th className="pb-2 text-right">ETA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {visibleTrains.map((train, idx) => (
                <tr key={`${train.seq ?? idx}-${train.dest}-${train.plat}`}>
                  <td className="py-2.5 pr-4 font-medium text-zinc-900 dark:text-zinc-100">
                    {resolveStationName(train.dest)}
                  </td>
                  <td className="py-2.5 pr-4 text-zinc-600 dark:text-zinc-400">
                    {train.plat}
                  </td>
                  <td className="py-2.5 text-right font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {formatTtnt(train.ttnt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function Home() {
  const [selectedLine, setSelectedLine] = useState(DEFAULT_LINE);
  const [selectedStation, setSelectedStation] = useState(DEFAULT_STATION);
  const [schedule, setSchedule] = useState<MtrStationSchedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const stations = useMemo(
    () => getStationsForLine(selectedLine),
    [selectedLine],
  );

  const activeLine = useMemo(
    () => MTR_LINES.find((line) => line.code === selectedLine),
    [selectedLine],
  );

  const fetchSchedule = useCallback(
    async (line: string, station: string, setLoadingFirst = false) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (setLoadingFirst) {
        setLoading(true);
        setError(null);
      }

      try {
      const res = await fetch(
        `/api/mtr?line=${encodeURIComponent(line)}&station=${encodeURIComponent(station)}`,
        { signal: controller.signal },
      );

      const body = (await res.json().catch(() => null)) as MtrApiResponse | null;

      if (!res.ok) {
        const message =
          body && typeof body.error === "string"
            ? body.error
            : `Request failed with status ${res.status}`;
        throw new Error(message);
      }

      if (!body || body.status === 0) {
        const detail =
          body?.error && typeof body.error === "object"
            ? body.error.errorMsg ?? body.error.errorCode
            : undefined;
        const message =
          detail ??
          body?.message ??
          "No schedule available for this line and station combination.";
        setSchedule(null);
        setError(message);
        setLastUpdated(formatTimestamp(new Date()));
        return;
      }

      const key = `${line}-${station}`;
      const stationData = body.data?.[key] ?? null;

      if (!stationData) {
        setSchedule(null);
        setError(`No arrival data found for ${line} / ${station}.`);
        setLastUpdated(formatTimestamp(new Date()));
        return;
      }

      setSchedule(stationData);
      setLastUpdated(formatTimestamp(new Date()));
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setSchedule(null);
      setError(
        err instanceof Error ? err.message : "Failed to load MTR schedule.",
      );
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
    },
    [],
  );

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      fetchSchedule(selectedLine, selectedStation, false);
    }, 0);

    const intervalId = window.setInterval(() => {
      fetchSchedule(selectedLine, selectedStation, true);
    }, POLL_INTERVAL_MS);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
      abortControllerRef.current?.abort();
    };
  }, [selectedLine, selectedStation, fetchSchedule]);

  function handleLineChange(nextLine: string) {
    setSelectedLine(nextLine);
    const nextStations = getStationsForLine(nextLine);
    if (nextStations.length > 0) {
      setSelectedStation(nextStations[0].code);
    }
    setLoading(true);
    setError(null);
  }

  function handleStationChange(nextStation: string) {
    setSelectedStation(nextStation);
    setLoading(true);
    setError(null);
  }

  function handleManualRefresh() {
    fetchSchedule(selectedLine, selectedStation, true);
  }

  const upTrains = schedule?.UP ?? [];
  const downTrains = schedule?.DOWN ?? [];

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6 font-sans">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            {activeLine && (
              <span
                className="inline-block h-3.5 w-3.5 rounded-full"
                style={{ backgroundColor: activeLine.color }}
                aria-hidden="true"
              />
            )}
            <h1 className="text-2xl font-semibold tracking-tight">
              MTR Arrival Tracker
            </h1>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Real-time next-train arrivals &bull; Auto-refreshes every 15s
          </p>
        </div>

        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
              Last updated: {lastUpdated}
            </span>
          )}
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={loading}
            className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900/50">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            Line
          </span>
          <select
            aria-label="Select MTR line"
            value={selectedLine}
            onChange={(e) => handleLineChange(e.target.value)}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {MTR_LINES.map((line) => (
              <option key={line.code} value={line.code}>
                {line.nameEn} ({line.code})
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            Station
          </span>
          <select
            aria-label="Select MTR station"
            value={selectedStation}
            onChange={(e) => handleStationChange(e.target.value)}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {stations.map((station) => (
              <option key={station.code} value={station.code}>
                {station.nameEn} ({station.code})
              </option>
            ))}
          </select>
        </label>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
        >
          {error}
        </div>
      )}

      {!error && loading && !schedule && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Loading real-time MTR schedule...
        </p>
      )}

      {!error && schedule && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <DirectionCard title="UP Direction" trains={upTrains} />
          <DirectionCard title="DOWN Direction" trains={downTrains} />
        </div>
      )}
    </main>
  );
}
