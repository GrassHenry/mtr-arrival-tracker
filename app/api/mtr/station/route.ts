import { NextRequest, NextResponse } from "next/server";
import { getLinesForStation } from "@/lib/mtr-data";
import { fetchMtrSchedule } from "@/lib/mtr-schedule";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const station = (searchParams.get("station") ?? searchParams.get("sta"))
    ?.trim()
    .toUpperCase();

  if (!station) {
    return NextResponse.json(
      {
        error: "Missing required query parameter: 'station' (or 'sta').",
      },
      { status: 400 },
    );
  }

  const lineCodes = getLinesForStation(station);
  if (lineCodes.length === 0) {
    return NextResponse.json(
      {
        error: `Unknown station code: '${station}'.`,
      },
      { status: 404 },
    );
  }

  const results = await Promise.all(
    lineCodes.map(async (line) => {
      const result = await fetchMtrSchedule(line, station);
      return {
        line,
        cacheHit: result.cacheHit,
        data: result.ok ? result.data : null,
        ...(result.ok
          ? {}
          : {
              error:
                result.error ??
                "Failed to fetch schedule from upstream MTR API.",
            }),
      };
    }),
  );

  const allCacheHits = results.every((item) => item.cacheHit);

  return NextResponse.json(
    {
      station,
      lines: results.map(({ line, data, error }) => ({
        line,
        data,
        ...(error ? { error } : {}),
      })),
    },
    {
      status: 200,
      headers: {
        "X-Cache": allCacheHits ? "HIT" : "MISS",
      },
    },
  );
}
