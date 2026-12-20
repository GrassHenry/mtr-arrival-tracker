# MTR Arrival Tracker

A local Next.js (App Router) web application that tracks real-time Hong Kong MTR next-train arrivals. It includes a server-side API proxy route (`app/api/mtr/route.ts`) that forwards requests to the official Hong Kong MTR open data schedule endpoint (`https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php`) to avoid browser CORS issues, and a minimal frontend page (`app/page.tsx`) that fetches and displays the raw arrival JSON for a hardcoded test case (Tsuen Wan Line, Central station: `TWL` / `CEN`).

## Running Locally

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.
