import { mosqueById } from "./catalog";
import { parseEventWhen, todayIso } from "./format";
import type { MahallahEvent } from "./types";

function stamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function localStamp(iso: string, time: string): string {
  return `${iso.replaceAll("-", "")}T${time.replace(":", "")}00`;
}

function escapeIcs(value: string): string {
  return value.replaceAll("\\", "\\\\").replaceAll("\n", "\\n").replaceAll(",", "\\,").replaceAll(";", "\\;");
}

function plusHour(iso: string, time: string): { iso: string; time: string } {
  const [year, month, day] = iso.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const next = new Date(year, month - 1, day, hour + 1, minute);
  return {
    iso: todayIso(next),
    time: `${String(next.getHours()).padStart(2, "0")}:${String(next.getMinutes()).padStart(2, "0")}`,
  };
}

export function buildEventIcs(event: MahallahEvent, now = new Date()): string {
  const parsed = parseEventWhen(event.when, todayIso(now));
  if (!parsed) throw new Error("Не удалось определить дату и время события");
  const end = plusHour(parsed.iso, parsed.time);
  const mosque = mosqueById.get(event.orgId);
  const location = mosque?.address?.trim() || event.place || event.org;
  return `${[
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Mahallah//Event//RU",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${escapeIcs(event.id)}@mahallah.ru`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${localStamp(parsed.iso, parsed.time)}`,
    `DTEND:${localStamp(end.iso, end.time)}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `LOCATION:${escapeIcs(location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")}\r\n`;
}

export function downloadEventIcs(event: MahallahEvent): void {
  const blob = new Blob([buildEventIcs(event)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${event.id}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}
