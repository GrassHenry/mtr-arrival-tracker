export interface RouteLeg {
  line: string;
  fromStation: string;
  toStation: string;
  stations: string[];
  minutes: number;
  waitMinutes?: number;
}

export interface RoutePlan {
  legs: RouteLeg[];
  totalMinutes: number;
  transfers: number;
}

/**
 * No public machine-readable MTR interchange walking-time table exists on
 * data.gov.hk or mtr.com.hk, so transfer walking time defaults to 0 minutes.
 */
export const INTERCHANGE_WALK_MINUTES = 0;

export const FALLBACK_SEGMENT_MINUTES = 2;

export const AVERAGE_HEADWAY: Readonly<Record<string, number>> = {
  TWL: 3,
  ISL: 3,
  KTL: 3,
  TKL: 3,
  EAL: 3,
  SIL: 3,
  TML: 4,
  DRL: 4,
  TCL: 5,
  AEL: 10,
};

interface ScheduleTrainLike {
  seq?: string;
  dest?: string;
  time?: string;
  ttnt?: string;
}

interface StationScheduleLike {
  UP?: ScheduleTrainLike[];
  DOWN?: ScheduleTrainLike[];
}

export interface ScheduleResponseLike {
  data?: Record<string, StationScheduleLike>;
}

const SEGMENT_CACHE_TTL_MS = 30_000;
const segmentCache = new Map<
  string,
  { map: Record<string, number>; expiresAt: number }
>();

/**
 * Derives segment travel times (`FROM->TO` -> minutes) from `ttnt` differences
 * between consecutive stations in a schedule response when multiple stations
 * are present for the same line and direction.
 */
export function parseSegmentTimes(
  line: string,
  direction: "UP" | "DOWN",
  scheduleResponse: ScheduleResponseLike | null | undefined,
  orderedStations?: readonly string[],
): Record<string, number> {
  const result: Record<string, number> = {};
  if (!scheduleResponse?.data) {
    return result;
  }

  const lineUpper = line.toUpperCase();
  const cacheKey = `${lineUpper}-${direction}`;

  const stationTtntBySeq = new Map<string, Map<string, number>>();
  for (const [key, stationSchedule] of Object.entries(scheduleResponse.data)) {
    const [entryLine, entryStation] = key.split("-");
    if (entryLine?.toUpperCase() !== lineUpper || !entryStation) {
      continue;
    }
    const trains = stationSchedule?.[direction] ?? [];
    const seqMap = new Map<string, number>();
    for (const train of trains) {
      const ttnt = Number(train.ttnt);
      if (train.seq && Number.isFinite(ttnt)) {
        seqMap.set(train.seq, ttnt);
      }
    }
    if (seqMap.size > 0) {
      stationTtntBySeq.set(entryStation.toUpperCase(), seqMap);
    }
  }

  const stationOrder =
    orderedStations && orderedStations.length > 1
      ? orderedStations
      : Array.from(stationTtntBySeq.keys());

  for (let i = 0; i < stationOrder.length - 1; i++) {
    const fromSta = stationOrder[i].toUpperCase();
    const toSta = stationOrder[i + 1].toUpperCase();
    const fromMap = stationTtntBySeq.get(fromSta);
    const toMap = stationTtntBySeq.get(toSta);
    if (!fromMap || !toMap) {
      continue;
    }

    const diffs: number[] = [];
    for (const [seq, fromTtnt] of fromMap.entries()) {
      const toTtnt = toMap.get(seq);
      if (toTtnt !== undefined) {
        const diff = toTtnt - fromTtnt;
        if (diff > 0 && diff <= 15) {
          diffs.push(diff);
        }
      }
    }

    if (diffs.length > 0) {
      const avg = Math.round(
        diffs.reduce((sum, v) => sum + v, 0) / diffs.length,
      );
      if (avg > 0) {
        result[`${fromSta}->${toSta}`] = avg;
      }
    }
  }

  if (Object.keys(result).length > 0) {
    segmentCache.set(cacheKey, {
      map: { ...result },
      expiresAt: Date.now() + SEGMENT_CACHE_TTL_MS,
    });
  }

  return result;
}

export function getCachedSegmentTimes(
  line: string,
  direction: "UP" | "DOWN",
): Record<string, number> | null {
  const key = `${line.toUpperCase()}-${direction}`;
  const entry = segmentCache.get(key);
  if (!entry || entry.expiresAt <= Date.now()) {
    return null;
  }
  return entry.map;
}

export function getEarliestWaitMinutes(
  line: string,
  station: string,
  direction: "UP" | "DOWN",
  scheduleResponse: ScheduleResponseLike | null | undefined,
): number {
  const key = `${line.toUpperCase()}-${station.toUpperCase()}`;
  const trains = scheduleResponse?.data?.[key]?.[direction] ?? [];
  const validTtnts = trains
    .map((t) => Number(t.ttnt))
    .filter((n) => Number.isFinite(n) && n >= 0);

  if (validTtnts.length > 0) {
    return Math.min(...validTtnts);
  }
  return AVERAGE_HEADWAY[line.toUpperCase()] ?? 3;
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid];
  }
  return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function parseArrivalEpochMinutes(train: ScheduleTrainLike): number | null {
  const ttnt = Number(train.ttnt);
  if (!Number.isFinite(ttnt) || !train.time) {
    return null;
  }
  const normalized = train.time.includes("T")
    ? train.time
    : train.time.replace(" ", "T");
  const parsed = Date.parse(normalized);
  if (!Number.isFinite(parsed)) {
    return null;
  }
  return parsed / 60_000 + ttnt;
}

/**
 * Matches trains across two single-station schedule responses for the same
 * line and direction. Tries `seq` matching first, then falls back to matching
 * by absolute arrival time (`time + ttnt`) within ±1 minute.
 * Returns the median positive `ttnt_to - ttnt_from` difference, or `null`.
 */
export function computeLegMinutes(
  line: string,
  fromStation: string,
  toStation: string,
  direction: "UP" | "DOWN",
  scheduleFrom: ScheduleResponseLike | null | undefined,
  scheduleTo: ScheduleResponseLike | null | undefined,
  hopCount: number,
): number | null {
  if (hopCount < 1) {
    return null;
  }

  const lineUpper = line.toUpperCase();
  const fromTrains =
    scheduleFrom?.data?.[`${lineUpper}-${fromStation.toUpperCase()}`]?.[
      direction
    ] ?? [];
  const toTrains =
    scheduleTo?.data?.[`${lineUpper}-${toStation.toUpperCase()}`]?.[
      direction
    ] ?? [];

  if (fromTrains.length === 0 || toTrains.length === 0) {
    return null;
  }

  // 1. Try matching by `seq`
  const toBySeq = new Map<string, number>();
  for (const train of toTrains) {
    const ttnt = Number(train.ttnt);
    if (train.seq && Number.isFinite(ttnt)) {
      toBySeq.set(train.seq, ttnt);
    }
  }

  const seqDiffs: number[] = [];
  for (const train of fromTrains) {
    const fromTtnt = Number(train.ttnt);
    if (!train.seq || !Number.isFinite(fromTtnt)) {
      continue;
    }
    const toTtnt = toBySeq.get(train.seq);
    if (toTtnt !== undefined) {
      const diff = toTtnt - fromTtnt;
      if (diff > 0) {
        seqDiffs.push(diff);
      }
    }
  }

  if (seqDiffs.length > 0) {
    return median(seqDiffs);
  }

  // 2. Fallback: match by absolute arrival time (`time + ttnt`) within ±1 min
  const toWithEpoch = toTrains
    .map((train) => ({
      ttnt: Number(train.ttnt),
      epochMin: parseArrivalEpochMinutes(train),
    }))
    .filter(
      (item): item is { ttnt: number; epochMin: number } =>
        Number.isFinite(item.ttnt) && item.epochMin !== null,
    );

  const timeDiffs: number[] = [];
  for (const train of fromTrains) {
    const fromTtnt = Number(train.ttnt);
    const fromEpoch = parseArrivalEpochMinutes(train);
    if (!Number.isFinite(fromTtnt) || fromEpoch === null) {
      continue;
    }
    for (const candidate of toWithEpoch) {
      if (Math.abs(candidate.epochMin - fromEpoch) <= 1) {
        const diff = candidate.ttnt - fromTtnt;
        if (diff > 0) {
          timeDiffs.push(diff);
          break;
        }
      }
    }
  }

  if (timeDiffs.length > 0) {
    return median(timeDiffs);
  }

  return null;
}
