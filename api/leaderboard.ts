import { json } from "./_lib";

export default function handler(request: Request) {
  const url = new URL(request.url);
  return json({
    sort: url.searchParams.get("sort") ?? "streak",
    limit: Number(url.searchParams.get("limit") ?? 10),
    cityOnTimeToday: 0,
    inLeaderboard: true,
    rows: [],
    you: null,
  });
}
