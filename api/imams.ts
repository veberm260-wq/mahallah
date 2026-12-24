import { json, readData } from "./_lib";

type Imam = { city: string };

export default function handler(request: Request) {
  const imams = readData<Imam[]>("imams.json");
  const city = new URL(request.url).searchParams.get("city");
  const filtered = city && city !== "all" ? imams.filter((item) => item.city === city) : imams;
  return json({ total: imams.length, filteredTotal: filtered.length, pendingImamIds: [], imams: filtered });
}
