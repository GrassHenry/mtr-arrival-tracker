import { NextRequest, NextResponse } from "next/server";
import { fetchMtrSchedule } from "@/lib/mtr-schedule";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const line = searchParams.get("line")?.trim().toUpperCase();
  const station = (searchParams.get("station") ?? searchParams.get("sta"))
    ?.trim()
    .toUpperCase();

  if (!line || !station) {
    return NextResponse.json(
      {
        error:
          "Missing required query parameters: 'line' and 'station' (or 'sta').",
      },
      { status: 400 },
    );
  }

  const result = await fetchMtrSchedule(line, station);
  const headers = {
    "X-Cache": result.cacheHit ? "HIT" : "MISS",
  };

  if (!result.ok) {
    return NextResponse.json(
      {
        error: result.error ?? "Failed to fetch schedule from upstream MTR API.",
        status: result.status,
        details: result.details,
      },
      { status: result.status, headers },
    );
  }

  return NextResponse.json(result.data, { status: 200, headers });
}
