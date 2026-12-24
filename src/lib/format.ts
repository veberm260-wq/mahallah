const MONTHS: Record<string, number> = {
  янв: 1,
  фев: 2,
  мар: 3,
  апр: 4,
  май: 5,
  мая: 5,
  июн: 6,
  июл: 7,
  авг: 8,
  сен: 9,
  окт: 10,
  ноя: 11,
  дек: 12,
};

const plural = new Intl.PluralRules("ru-RU");

export function ruPlural(count: number, one: string, few: string, many: string): string {
  const form = plural.select(count);
  if (form === "one") return one;
  if (form === "few") return few;
  return many;
}

export function withCount(count: number, one: string, few: string, many: string): string {
  return `${count} ${ruPlural(count, one, few, many)}`;
}

export function normalizeSearch(value: string): string {
  return value.trim().toLocaleLowerCase("ru-RU");
}

export function todayIso(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysIso(iso: string, days: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day + days);
  return todayIso(date);
}

export function parseEventWhen(when: string, today: string): { iso: string; time: string } | null {
  const match = when.match(/(\d{1,2})\s+([а-я]+)\s+·\s+(\d{2}:\d{2})/i);
  if (!match) return null;
  const day = Number(match[1]);
  const month = MONTHS[match[2].toLowerCase()];
  if (!month) return null;
  const year = Number(today.slice(0, 4));
  const currentMonth = Number(today.slice(5, 7));
  const isoYear = month < currentMonth ? year + 1 : year;
  return {
    iso: `${isoYear}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    time: match[3],
  };
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (hours <= 0) return `${minutes} мин`;
  return `${hours} ч ${String(minutes).padStart(2, "0")} мин`;
}
