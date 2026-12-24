import { json, readData } from "./_lib";

export default function handler() {
  const mosques = readData<unknown[]>("mosques.json");
  return json({ ok: true, platform: "Махалля", mosques: mosques.length, cities: 7 });
}
