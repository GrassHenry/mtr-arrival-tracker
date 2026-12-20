const MTR_SCHEDULE_URL =
  "https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php";
const CACHE_TTL_MS = 8_000;

interface CacheEntry {
  data: unknown;
  expiresAt: number;
}

const scheduleCache = new Map<string, CacheEntry>();

export interface FetchMtrScheduleResult {
  ok: boolean;
  status: number;
  data?: unknown;
  error?: string;
  details?: unknown;
  cacheHit: boolean;
}

export async function fetchMtrSchedule(
  line: string,
  station: string,
): Promise<FetchMtrScheduleResult> {
  const cacheKey = `${line}-${station}`;
  const now = Date.now();
  const cached = scheduleCache.get(cacheKey);

  if (cached && cached.expiresAt > now) {
    return {
      ok: true,
      status: 200,
      data: cached.data,
      cacheHit: true,
    };
  }

  const upstreamUrl = new URL(MTR_SCHEDULE_URL);
  upstreamUrl.searchParams.set("line", line);
  upstreamUrl.searchParams.set("sta", station);

  try {
    const response = await fetch(upstreamUrl.toString(), {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    const contentType = response.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");

    if (!response.ok) {
      const errorBody = isJson
        ? await response.json().catch(() => null)
        : await response.text().catch(() => null);

      return {
        ok: false,
        status: response.status,
        error: `Upstream MTR API returned HTTP ${response.status} ${response.statusText}`,
        details: errorBody,
        cacheHit: false,
      };
    }

    if (!isJson) {
      const rawText = await response.text().catch(() => "");
      return {
        ok: false,
        status: 502,
        error: "Upstream MTR API returned a non-JSON response.",
        details: rawText.slice(0, 500),
        cacheHit: false,
      };
    }

    const data: unknown = await response.json();
    scheduleCache.set(cacheKey, {
      data,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return {
      ok: true,
      status: 200,
      data,
      cacheHit: false,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown fetch error";
    return {
      ok: false,
      status: 502,
      error: "Failed to fetch schedule from upstream MTR API.",
      details: message,
      cacheHit: false,
    };
  }
}
