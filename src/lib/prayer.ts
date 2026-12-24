import rows from "../data/kazan-prayer.json";
import { addDaysIso, todayIso } from "./format";
import type { PrayerName } from "./types";

export type DaySchedule = {
  fajr: string;
  fajrMosque: string;
  sunrise: string;
  zenith: string;
  zuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
};

const schedule = new Map<string, DaySchedule>();
for (const row of rows as string[][]) {
  const [date, fajr, fajrMosque, sunrise, zenith, zuhr, asr, maghrib, isha] = row;
  schedule.set(date, { fajr, fajrMosque, sunrise, zenith, zuhr, asr, maghrib, isha });
}

export const PRAYER_LABEL: Record<PrayerName, string> = {
  fajr: "Фаджр",
  zuhr: "Зухр",
  asr: "Аср",
  maghrib: "Магриб",
  isha: "Иша",
};

export function getSchedule(date: string): DaySchedule | null {
  return schedule.get(date) ?? null;
}

function atLocal(date: string, time: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

export function nextKazanPrayer(now = new Date()): { prayer: PrayerName; date: string; time: string; when: Date } | null {
  const today = todayIso(now);
  const day = getSchedule(today);
  const order: PrayerName[] = ["fajr", "zuhr", "asr", "maghrib", "isha"];
  if (day) {
    for (const prayer of order) {
      const when = atLocal(today, day[prayer]);
      if (when.getTime() > now.getTime()) {
        return { prayer, date: today, time: day[prayer], when };
      }
    }
  }
  const tomorrow = addDaysIso(today, 1);
  const next = getSchedule(tomorrow);
  if (!next) return null;
  return { prayer: "fajr", date: tomorrow, time: next.fajr, when: atLocal(tomorrow, next.fajr) };
}
