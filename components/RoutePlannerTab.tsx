"use client";

import { useEffect, useMemo, useState } from "react";
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/SearchableSelect";
import { MESSAGES, type Language } from "@/lib/i18n";
import {
  MTR_LINES,
  MTR_STATIONS,
  getStationsForLine,
  resolveStationName,
} from "@/lib/mtr-data";
import { getLegDirection, planRoute } from "@/lib/route-planner";
import {
  FALLBACK_SEGMENT_MINUTES,
  INTERCHANGE_WALK_MINUTES,
  computeLegMinutes,
  getCachedSegmentTimes,
  getEarliestWaitMinutes,
  parseSegmentTimes,
  type RouteLeg,
  type RoutePlan,
  type ScheduleResponseLike,
} from "@/lib/travel-time";

export interface RoutePlannerTabProps {
  lang: Language;
  defaultFrom: string;
  defaultTo?: string;
}

export function RoutePlannerTab({
  lang,
  defaultFrom,
  defaultTo = "TSW",
}: RoutePlannerTabProps) {
  const t = MESSAGES[lang];
  const [fromStation, setFromStation] = useState(defaultFrom);
  const [toStation, setToStation] = useState(defaultTo);
  const [plan, setPlan] = useState<RoutePlan | null>(null);
  const [loading, setLoading] = useState(false);

  const allStationOptions = useMemo<SearchableSelectOption[]>(
    () =>
      Object.values(MTR_STATIONS).map((station) => ({
        value: station.code,
        label: lang === "zhHant" ? station.nameZh : station.nameEn,
        sublabel: station.code,
        searchTerms: [station.nameEn, station.nameZh, station.code],
      })),
    [lang],
  );

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      const basePlan = planRoute(fromStation, toStation);
      if (!basePlan || basePlan.legs.length === 0) {
        if (!cancelled) {
          setPlan(basePlan);
          setLoading(false);
        }
        return;
      }

      if (!cancelled) {
        setLoading(true);
      }

      const enrichedLegs: RouteLeg[] = [];
      for (let legIdx = 0; legIdx < basePlan.legs.length; legIdx++) {
        if (cancelled) {
          return;
        }
        if (legIdx > 0) {
          await new Promise((resolve) => window.setTimeout(resolve, 200));
          if (cancelled) {
            return;
          }
        }

        const leg = basePlan.legs[legIdx];
        const direction = getLegDirection(
          leg.line,
          leg.fromStation,
          leg.toStation,
        );

        const fetchOne = async (
          lineCode: string,
          stationCode: string,
        ): Promise<ScheduleResponseLike | null> => {
          try {
            const res = await fetch(
              `/api/mtr?line=${encodeURIComponent(lineCode)}&station=${encodeURIComponent(stationCode)}`,
              { signal: controller.signal },
            );
            if (res.ok) {
              return (await res.json()) as ScheduleResponseLike;
            }
          } catch {
            // Fall back to headway / cached segment times below.
          }
          return null;
        };

        // Fetch both endpoints in parallel (reusing fromStation response for wait time)
        const [scheduleFrom, scheduleTo] = await Promise.all([
          fetchOne(leg.line, leg.fromStation),
          fetchOne(leg.line, leg.toStation),
        ]);

        const waitMinutes = getEarliestWaitMinutes(
          leg.line,
          leg.fromStation,
          direction,
          scheduleFrom,
        );

        const hopCount = leg.stations.length - 1;
        const computedMinutes = computeLegMinutes(
          leg.line,
          leg.fromStation,
          leg.toStation,
          direction,
          scheduleFrom,
          scheduleTo,
          hopCount,
        );

        let rideMinutes: number;
        if (computedMinutes !== null) {
          rideMinutes = computedMinutes;
        } else {
          const orderedLineStations = getStationsForLine(leg.line).map(
            (s) => s.code,
          );
          const freshSegments = parseSegmentTimes(
            leg.line,
            direction,
            scheduleFrom,
            orderedLineStations,
          );
          const cachedSegments =
            Object.keys(freshSegments).length > 0
              ? freshSegments
              : (getCachedSegmentTimes(leg.line, direction) ?? {});

          rideMinutes = 0;
          for (let i = 0; i < hopCount; i++) {
            const segKey = `${leg.stations[i]}->${leg.stations[i + 1]}`;
            rideMinutes += cachedSegments[segKey] ?? FALLBACK_SEGMENT_MINUTES;
          }
        }

        enrichedLegs.push({
          ...leg,
          minutes: rideMinutes,
          waitMinutes,
        });
      }

      if (cancelled) {
        return;
      }

      const totalMinutes = enrichedLegs.reduce(
        (sum, leg, idx) =>
          sum +
          leg.minutes +
          (leg.waitMinutes ?? 0) +
          (idx > 0 ? INTERCHANGE_WALK_MINUTES : 0),
        0,
      );

      setPlan({
        legs: enrichedLegs,
        totalMinutes,
        transfers: basePlan.transfers,
      });
      setLoading(false);
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [fromStation, toStation]);

  return (
    <div className="flex flex-col gap-6">
      <section className="grid grid-cols-1 gap-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {t.fromStation}
          </span>
          <SearchableSelect
            options={allStationOptions}
            value={fromStation}
            onChange={setFromStation}
            placeholder={t.searchStationPlaceholder}
            ariaLabel={t.fromStation}
            emptyText={t.noResults}
          />
        </div>

        <div className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {t.toStation}
          </span>
          <SearchableSelect
            options={allStationOptions}
            value={toStation}
            onChange={setToStation}
            placeholder={t.searchStationPlaceholder}
            ariaLabel={t.toStation}
            emptyText={t.noResults}
          />
        </div>
      </section>

      {loading && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t.loadingSchedule}
        </p>
      )}

      {!loading && fromStation === toStation && (
        <p className="rounded-md border border-zinc-200 bg-white p-4 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          {t.sameStationNote}
        </p>
      )}

      {!loading && fromStation !== toStation && plan === null && (
        <p
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
        >
          {t.noRouteFound}
        </p>
      )}

      {!loading && plan && plan.legs.length > 0 && (
        <div className="flex flex-col gap-3">
          {plan.legs.map((leg, idx) => {
            const lineMeta = MTR_LINES.find((l) => l.code === leg.line);
            const lineName = lineMeta
              ? `${lang === "zhHant" ? lineMeta.nameZh : lineMeta.nameEn} (${leg.line})`
              : leg.line;
            const intermediateStops = leg.stations.slice(1, -1);

            return (
              <div key={`${leg.line}-${leg.fromStation}-${idx}`} className="flex flex-col gap-3">
                {idx > 0 && (
                  <p className="px-2 text-xs font-medium text-amber-800 dark:text-amber-300">
                    {t.transferAt
                      .replace(
                        "{station}",
                        resolveStationName(leg.fromStation, lang),
                      )
                      .replace("{walk}", String(INTERCHANGE_WALK_MINUTES))
                      .replace("{wait}", String(leg.waitMinutes ?? 0))}
                  </p>
                )}

                <section
                  className="rounded-lg border border-zinc-200 border-t-4 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                  style={
                    lineMeta ? { borderTopColor: lineMeta.color } : undefined
                  }
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {lineMeta && (
                        <span
                          className="inline-block h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: lineMeta.color }}
                          aria-hidden="true"
                        />
                      )}
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {lineName}
                      </h3>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
                      {leg.minutes} {t.min} (
                      {t.stopsLabel.replace(
                        "{count}",
                        String(leg.stations.length - 1),
                      )}
                      )
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {resolveStationName(leg.fromStation, lang)} ({leg.fromStation})
                    {" → "}
                    {resolveStationName(leg.toStation, lang)} ({leg.toStation})
                  </p>

                  {idx === 0 && leg.waitMinutes !== undefined && (
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {t.firstWaitLabel.replace(
                        "{minutes}",
                        String(leg.waitMinutes),
                      )}
                    </p>
                  )}

                  {intermediateStops.length > 0 && (
                    <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                      {intermediateStops
                        .map((code) => resolveStationName(code, lang))
                        .join(" → ")}
                    </p>
                  )}
                </section>
              </div>
            );
          })}

          <footer className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {t.estimatedTotal.replace(
                "{minutes}",
                String(plan.totalMinutes),
              )}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {t.estimateDisclaimer}
            </p>
          </footer>
        </div>
      )}
    </div>
  );
}
