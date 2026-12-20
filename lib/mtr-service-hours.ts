import rawServiceHours from "@/data/mtr-service-hours.json";

export interface ServiceHours {
  first: string;
  last: string;
}

export type Direction = "UP" | "DOWN";

type StationServiceHours = Partial<Record<Direction, ServiceHours>>;
const SERVICE_HOURS: Record<string, StationServiceHours> = rawServiceHours;

export function getServiceHours(
  line: string,
  station: string,
  direction: Direction,
): ServiceHours | null {
  const key = `${line.toUpperCase()}-${station.toUpperCase()}`;
  return SERVICE_HOURS[key]?.[direction] ?? null;
}

export function parseTimeToMinutes(hhmm: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) {
    return null;
  }
  return hours * 60 + minutes;
}

export function getHongKongMinutes(date: Date = new Date()): number {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Hong_Kong",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return (hour % 24) * 60 + minute;
}

/**
 * Normalizes a time into an MTR operating-day timeline (04:00 = 0 .. 03:59 = 1439)
 * so post-midnight last trains like 00:54 compare cleanly after 23:30.
 */
function toServiceDayMinutes(minutes: number): number {
  const DAY_START = 4 * 60; // 04:00
  return minutes >= DAY_START ? minutes - DAY_START : minutes + 1440 - DAY_START;
}

export function isBeforeFirstTrain(
  currentHkMinutes: number,
  hours: ServiceHours | null,
): boolean {
  if (!hours) {
    return false;
  }
  const first = parseTimeToMinutes(hours.first);
  if (first === null) {
    return false;
  }
  return toServiceDayMinutes(currentHkMinutes) < toServiceDayMinutes(first);
}

export function isApproachingLastTrain(
  currentHkMinutes: number,
  hours: ServiceHours | null,
  windowMinutes = 30,
): boolean {
  if (!hours) {
    return false;
  }
  const last = parseTimeToMinutes(hours.last);
  if (last === null) {
    return false;
  }
  const now = toServiceDayMinutes(currentHkMinutes);
  const lastDay = toServiceDayMinutes(last);
  return now >= lastDay - windowMinutes && now <= lastDay;
}
