import { NextRequest, NextResponse } from "next/server";

const MTR_SCHEDULE_URL =
  "https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php";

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

      return NextResponse.json(
        {
          error: `Upstream MTR API returned HTTP ${response.status} ${response.statusText}`,
          status: response.status,
          details: errorBody,
        },
        { status: response.status },
      );
    }

    if (!isJson) {
      const rawText = await response.text().catch(() => "");
      return NextResponse.json(
        {
          error: "Upstream MTR API returned a non-JSON response.",
          details: rawText.slice(0, 500),
        },
        { status: 502 },
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown fetch error";
    return NextResponse.json(
      {
        error: "Failed to fetch schedule from upstream MTR API.",
        details: message,
      },
      { status: 502 },
    );
  }
}
