import { json, readData } from "./_lib";

export default function handler() {
  const events = readData<unknown[]>("events.json");
  return json({ total: events.length, events });
}
