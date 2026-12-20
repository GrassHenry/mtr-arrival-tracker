"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RoutePlannerTab } from "@/components/RoutePlannerTab";
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/SearchableSelect";

const MtrMap = dynamic(() => import("@/components/MtrMap"), {
  ssr: false,
});
import { MESSAGES, type Language } from "@/lib/i18n";
import {
  MTR_LINES,
  getLinesForStation,
  getStationsForLine,
  resolveStationName,
} from "@/lib/mtr-data";
import {
  getHongKongMinutes,
  getServiceHours,
  isApproachingLastTrain,
  isBeforeFirstTrain,
  type ServiceHours,
} from "@/lib/mtr-service-hours";

const DEFAULT_LINE = "TWL";
const DEFAULT_STATION = "CEN";
const DEFAULT_LANG: Language = "en";
const POLL_INTERVAL_MS = 15_000;
const MAX_ROWS_PER_DIRECTION = 4;
const LANG_STORAGE_KEY = "mtr-lang";
const SELECTION_STORAGE_KEY = "mtr-selection";
const SHOW_ALL_STORAGE_KEY = "mtr-show-all";
const TAB_STORAGE_KEY = "mtr-tab";

type ActiveTab = "board" | "planner";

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

interface StationFanoutLine {
  line: string;
  data: MtrApiResponse | null;
  error?: string;
}

interface StationFanoutResponse {
  station: string;
  lines: StationFanoutLine[];
  error?: string;
}

interface StoredSelection {
  line: string;
  station: string;
}

function readStorage(key: string): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

function loadStoredLanguage(): Language {
  const saved = readStorage(LANG_STORAGE_KEY);
  return saved === "zhHant" || saved === "en" ? saved : DEFAULT_LANG;
}

function loadStoredShowAll(): boolean {
  return readStorage(SHOW_ALL_STORAGE_KEY) === "true";
}

function loadStoredTab(): ActiveTab {
  return readStorage(TAB_STORAGE_KEY) === "planner" ? "planner" : "board";
}

function loadStoredSelection(): StoredSelection {
  const raw = readStorage(SELECTION_STORAGE_KEY);
  if (!raw) {
    return { line: DEFAULT_LINE, station: DEFAULT_STATION };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<StoredSelection>;
    if (typeof parsed.line !== "string" || typeof parsed.station !== "string") {
      return { line: DEFAULT_LINE, station: DEFAULT_STATION };
    }
    const lineExists = MTR_LINES.some((line) => line.code === parsed.line);
    if (!lineExists) {
      return { line: DEFAULT_LINE, station: DEFAULT_STATION };
    }
    const lineStations = getStationsForLine(parsed.line);
    const stationExists = lineStations.some(
      (station) => station.code === parsed.station,
    );
    if (!stationExists) {
      return { line: DEFAULT_LINE, station: DEFAULT_STATION };
    }
    return { line: parsed.line, station: parsed.station };
  } catch {
    return { line: DEFAULT_LINE, station: DEFAULT_STATION };
  }
}

function formatTtnt(ttnt: string, lang: Language): string {
  const t = MESSAGES[lang];
  const trimmed = ttnt.trim();
  if (trimmed === "0") {
    return t.due;
  }
  return `${trimmed} ${t.min}`;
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
  lang,
  accentColor,
  serviceHours,
}: {
  title: string;
  trains: MtrTrainEntry[];
  lang: Language;
  accentColor?: string;
  serviceHours: ServiceHours | null;
}) {
  const t = MESSAGES[lang];
  const visibleTrains = trains.slice(0, MAX_ROWS_PER_DIRECTION);
  const currentHkMinutes = getHongKongMinutes();
  const showFirstTrain =
    visibleTrains.length === 0 &&
    serviceHours !== null &&
    isBeforeFirstTrain(currentHkMinutes, serviceHours);
  const showLastTrain =
    visibleTrains.length < MAX_ROWS_PER_DIRECTION &&
    serviceHours !== null &&
    isApproachingLastTrain(currentHkMinutes, serviceHours, 30);

  return (
    <section
      className="rounded-lg border border-zinc-200 border-t-4 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      style={accentColor ? { borderTopColor: accentColor } : undefined}
    >
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-700 dark:text-zinc-300">
        {title}
      </h2>

      {visibleTrains.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {showFirstTrain
            ? t.firstTrainAt.replace("{time}", serviceHours.first)
            : t.noTrains}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs font-medium uppercase text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="pb-2 pr-4">{t.destination}</th>
                <th className="pb-2 pr-4">{t.platform}</th>
                <th className="pb-2 text-right">{t.eta}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {visibleTrains.map((train, idx) => (
                <tr key={`${train.seq ?? idx}-${train.dest}-${train.plat}`}>
                  <td className="py-2.5 pr-4 font-medium text-zinc-900 dark:text-zinc-100">
                    {resolveStationName(train.dest, lang)}
                  </td>
                  <td className="py-2.5 pr-4 text-zinc-600 dark:text-zinc-400">
                    {train.plat}
                  </td>
                  <td className="py-2.5 text-right font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {formatTtnt(train.ttnt, lang)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showLastTrain && (
        <p className="mt-3 border-t border-zinc-100 pt-2 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          {t.lastTrainAt.replace("{time}", serviceHours.last)}
        </p>
      )}
    </section>
  );
}

export default function Home() {
  const [lang, setLang] = useState<Language>(DEFAULT_LANG);
  const [selectedLine, setSelectedLine] = useState(DEFAULT_LINE);
  const [selectedStation, setSelectedStation] = useState(DEFAULT_STATION);
  const [showAllLines, setShowAllLines] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("board");
  const [hydrated, setHydrated] = useState(false);
  const [schedule, setSchedule] = useState<MtrStationSchedule | null>(null);
  const [allLinesData, setAllLinesData] = useState<StationFanoutLine[] | null>(
    null,
  );
  const [isDelayed, setIsDelayed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const t = MESSAGES[lang];

  const stations = useMemo(
    () => getStationsForLine(selectedLine),
    [selectedLine],
  );

  const stationLines = useMemo(
    () => getLinesForStation(selectedStation),
    [selectedStation],
  );

  const isInterchange = stationLines.length > 1;
  const effectiveShowAll = showAllLines && isInterchange;

  const activeLine = useMemo(
    () => MTR_LINES.find((line) => line.code === selectedLine),
    [selectedLine],
  );

  const lineOptions = useMemo<SearchableSelectOption[]>(
    () =>
      MTR_LINES.map((line) => ({
        value: line.code,
        label: `${lang === "zhHant" ? line.nameZh : line.nameEn} (${line.code})`,
        searchTerms: [line.nameEn, line.nameZh, line.code],
        color: line.color,
      })),
    [lang],
  );

  const stationOptions = useMemo<SearchableSelectOption[]>(
    () =>
      stations.map((station) => ({
        value: station.code,
        label: lang === "zhHant" ? station.nameZh : station.nameEn,
        sublabel: station.code,
        searchTerms: [station.nameEn, station.nameZh, station.code],
      })),
    [stations, lang],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedLang = loadStoredLanguage();
      const savedSelection = loadStoredSelection();
      const savedShowAll = loadStoredShowAll();
      const savedTab = loadStoredTab();
      setLang(savedLang);
      setSelectedLine(savedSelection.line);
      setSelectedStation(savedSelection.station);
      setShowAllLines(savedShowAll);
      setActiveTab(savedTab);
      setHydrated(true);
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  const fetchSchedule = useCallback(
    async (
      line: string,
      station: string,
      allLines: boolean,
      setLoadingFirst = false,
    ) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (setLoadingFirst) {
        setLoading(true);
        setError(null);
      }

      try {
        if (allLines) {
          const res = await fetch(
            `/api/mtr/station?station=${encodeURIComponent(station)}`,
            { signal: controller.signal },
          );
          const body = (await res
            .json()
            .catch(() => null)) as StationFanoutResponse | null;

          if (!res.ok) {
            const message =
              body && typeof body.error === "string"
                ? body.error
                : `Request failed with status ${res.status}`;
            throw new Error(message);
          }

          const lines = body?.lines ?? [];
          setAllLinesData(lines);
          setSchedule(null);
          setIsDelayed(lines.some((entry) => entry.data?.isdelay === "Y"));
          setLastUpdated(formatTimestamp(new Date()));
          return;
        }

        const res = await fetch(
          `/api/mtr?line=${encodeURIComponent(line)}&station=${encodeURIComponent(station)}`,
          { signal: controller.signal },
        );

        const body = (await res
          .json()
          .catch(() => null)) as MtrApiResponse | null;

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
            detail ?? body?.message ?? MESSAGES[lang].noScheduleFallback;
          setSchedule(null);
          setAllLinesData(null);
          setIsDelayed(false);
          setError(message);
          setLastUpdated(formatTimestamp(new Date()));
          return;
        }

        const key = `${line}-${station}`;
        const stationData = body.data?.[key] ?? null;

        if (!stationData) {
          setSchedule(null);
          setAllLinesData(null);
          setIsDelayed(false);
          setError(`No arrival data found for ${line} / ${station}.`);
          setLastUpdated(formatTimestamp(new Date()));
          return;
        }

        setIsDelayed(body.isdelay === "Y");
        setAllLinesData(null);
        setSchedule(stationData);
        setLastUpdated(formatTimestamp(new Date()));
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setSchedule(null);
        setAllLinesData(null);
        setIsDelayed(false);
        setError(
          err instanceof Error ? err.message : "Failed to load MTR schedule.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    [lang],
  );

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    const initialTimer = window.setTimeout(() => {
      fetchSchedule(selectedLine, selectedStation, effectiveShowAll, false);
    }, 0);

    const intervalId = window.setInterval(() => {
      fetchSchedule(selectedLine, selectedStation, effectiveShowAll, true);
    }, POLL_INTERVAL_MS);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
      abortControllerRef.current?.abort();
    };
  }, [
    hydrated,
    selectedLine,
    selectedStation,
    effectiveShowAll,
    fetchSchedule,
  ]);

  function handleLanguageToggle() {
    const nextLang: Language = lang === "en" ? "zhHant" : "en";
    setLang(nextLang);
    writeStorage(LANG_STORAGE_KEY, nextLang);
  }

  function handleShowAllToggle() {
    const next = !showAllLines;
    setShowAllLines(next);
    writeStorage(SHOW_ALL_STORAGE_KEY, String(next));
    setLoading(true);
    setError(null);
  }

  function handleTabChange(nextTab: ActiveTab) {
    setActiveTab(nextTab);
    writeStorage(TAB_STORAGE_KEY, nextTab);
  }

  function handleLineChange(nextLine: string) {
    setSelectedLine(nextLine);
    const nextStations = getStationsForLine(nextLine);
    const keepsCurrentStation = nextStations.some(
      (station) => station.code === selectedStation,
    );
    const nextStation = keepsCurrentStation
      ? selectedStation
      : nextStations.length > 0
        ? nextStations[0].code
        : DEFAULT_STATION;
    setSelectedStation(nextStation);
    writeStorage(
      SELECTION_STORAGE_KEY,
      JSON.stringify({ line: nextLine, station: nextStation }),
    );
    setLoading(true);
    setError(null);
  }

  function handleStationChange(nextStation: string) {
    setSelectedStation(nextStation);
    writeStorage(
      SELECTION_STORAGE_KEY,
      JSON.stringify({ line: selectedLine, station: nextStation }),
    );
    setLoading(true);
    setError(null);
  }

  function handleMapStationClick(stationCode: string) {
    const lines = getLinesForStation(stationCode);
    if (lines.length === 0) {
      return;
    }

    if (lines.length === 1) {
      const nextLine = lines[0];
      setSelectedLine(nextLine);
      setSelectedStation(stationCode);
      setShowAllLines(false);
      writeStorage(SHOW_ALL_STORAGE_KEY, "false");
      writeStorage(
        SELECTION_STORAGE_KEY,
        JSON.stringify({ line: nextLine, station: stationCode }),
      );
      setLoading(true);
      setError(null);
      return;
    }

    // Interchange station (lines.length > 1)
    if (stationCode !== selectedStation) {
      const nextLine = lines.includes(selectedLine) ? selectedLine : lines[0];
      setSelectedLine(nextLine);
      setSelectedStation(stationCode);
      setShowAllLines(true);
      writeStorage(SHOW_ALL_STORAGE_KEY, "true");
      writeStorage(
        SELECTION_STORAGE_KEY,
        JSON.stringify({ line: nextLine, station: stationCode }),
      );
      setLoading(true);
      setError(null);
      return;
    }

    // Repeat click on the same interchange station
    if (showAllLines) {
      const nextLine = lines[0];
      setSelectedLine(nextLine);
      setShowAllLines(false);
      writeStorage(SHOW_ALL_STORAGE_KEY, "false");
      writeStorage(
        SELECTION_STORAGE_KEY,
        JSON.stringify({ line: nextLine, station: stationCode }),
      );
    } else {
      const currentIdx = lines.indexOf(selectedLine);
      const nextLine = lines[(currentIdx + 1) % lines.length];
      setSelectedLine(nextLine);
      writeStorage(
        SELECTION_STORAGE_KEY,
        JSON.stringify({ line: nextLine, station: stationCode }),
      );
    }
    setLoading(true);
    setError(null);
  }

  function handleManualRefresh() {
    fetchSchedule(selectedLine, selectedStation, effectiveShowAll, true);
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
                className="inline-block h-3.5 w-3.5 shrink-0 rounded-full"
                style={{ backgroundColor: activeLine.color }}
                aria-hidden="true"
              />
            )}
            <h1 className="text-2xl font-semibold tracking-tight">
              {t.appTitle}
            </h1>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {t.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
              {t.lastUpdated}: {lastUpdated}
            </span>
          )}
          <button
            type="button"
            onClick={handleLanguageToggle}
            className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
          >
            {lang === "en" ? "繁中" : "EN"}
          </button>
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={loading}
            className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
          >
            {loading ? t.refreshing : t.refresh}
          </button>
        </div>
      </header>

      <nav
        aria-label="Primary tabs"
        className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800"
      >
        <button
          type="button"
          onClick={() => handleTabChange("board")}
          aria-current={activeTab === "board" ? "page" : undefined}
          className={`border-b-2 px-3 py-2 text-sm font-medium transition ${
            activeTab === "board"
              ? "border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
              : "border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          }`}
        >
          {t.tabBoard}
        </button>
        <button
          type="button"
          onClick={() => handleTabChange("planner")}
          aria-current={activeTab === "planner" ? "page" : undefined}
          className={`border-b-2 px-3 py-2 text-sm font-medium transition ${
            activeTab === "planner"
              ? "border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
              : "border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          }`}
        >
          {t.tabPlanner}
        </button>
      </nav>

      {activeTab === "planner" ? (
        <RoutePlannerTab lang={lang} defaultFrom={selectedStation} />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {t.lineLabel}
          </span>
          <SearchableSelect
            options={lineOptions}
            value={selectedLine}
            onChange={handleLineChange}
            placeholder={t.searchLinePlaceholder}
            ariaLabel={t.lineLabel}
            emptyText={t.noResults}
          />
        </div>

        <div className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {t.stationLabel}
          </span>
          <SearchableSelect
            options={stationOptions}
            value={selectedStation}
            onChange={handleStationChange}
            placeholder={t.searchStationPlaceholder}
            ariaLabel={t.stationLabel}
            emptyText={t.noResults}
          />
        </div>
      </section>

      <section aria-label={t.mapTitle} className="space-y-2">
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {t.mapTitle}
        </h2>
        <MtrMap
          selectedLine={selectedLine}
          selectedStation={selectedStation}
          showAllLines={effectiveShowAll}
          lang={lang}
          ariaLabel={t.mapTitle}
          onStationClick={handleMapStationClick}
        />
      </section>

      {isInterchange && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleShowAllToggle}
            aria-pressed={showAllLines}
            className={`rounded-md border px-3 py-1.5 text-sm font-medium shadow-sm transition ${
              showAllLines
                ? "border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-800 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                : "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            }`}
          >
            {showAllLines ? t.hideAllLines : t.showAllLines}
          </button>
        </div>
      )}

      {isDelayed && (
        <div
          role="status"
          className="rounded-md border border-amber-300 bg-amber-50 p-3.5 text-sm font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
        >
          {t.delayBanner}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
        >
          {error}
        </div>
      )}

      {!error && loading && !schedule && !allLinesData && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t.loadingSchedule}
        </p>
      )}

      {!error && !effectiveShowAll && schedule && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <DirectionCard
            title={t.upDirection}
            trains={upTrains}
            lang={lang}
            accentColor={activeLine?.color}
            serviceHours={getServiceHours(selectedLine, selectedStation, "UP")}
          />
          <DirectionCard
            title={t.downDirection}
            trains={downTrains}
            lang={lang}
            accentColor={activeLine?.color}
            serviceHours={getServiceHours(
              selectedLine,
              selectedStation,
              "DOWN",
            )}
          />
        </div>
      )}

      {!error && effectiveShowAll && allLinesData && (
        <div className="flex flex-col gap-6">
          {allLinesData.map((entry) => {
            const lineMeta = MTR_LINES.find((l) => l.code === entry.line);
            const lineName = lineMeta
              ? `${lang === "zhHant" ? lineMeta.nameZh : lineMeta.nameEn} (${entry.line})`
              : entry.line;
            const key = `${entry.line}-${selectedStation}`;
            const lineSchedule = entry.data?.data?.[key] ?? null;
            const lineError =
              entry.error ??
              (entry.data?.status === 0
                ? entry.data.error && typeof entry.data.error === "object"
                  ? (entry.data.error.errorMsg ?? entry.data.error.errorCode)
                  : (entry.data.message ?? t.noScheduleFallback)
                : undefined);

            return (
              <div key={entry.line} className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  {lineMeta && (
                    <span
                      className="inline-block h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: lineMeta.color }}
                      aria-hidden="true"
                    />
                  )}
                  <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    {lineName}
                  </h2>
                </div>

                {lineError ? (
                  <div
                    role="alert"
                    className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
                  >
                    {lineError}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <DirectionCard
                      title={t.upDirection}
                      trains={lineSchedule?.UP ?? []}
                      lang={lang}
                      accentColor={lineMeta?.color}
                      serviceHours={getServiceHours(
                        entry.line,
                        selectedStation,
                        "UP",
                      )}
                    />
                    <DirectionCard
                      title={t.downDirection}
                      trains={lineSchedule?.DOWN ?? []}
                      lang={lang}
                      accentColor={lineMeta?.color}
                      serviceHours={getServiceHours(
                        entry.line,
                        selectedStation,
                        "DOWN",
                      )}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
        </>
      )}
    </main>
  );
}
