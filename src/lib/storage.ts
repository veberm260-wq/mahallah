export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota / private mode
  }
}

export function readStringList(key: string, fallback: string[] = []): string[] {
  const value = readJson<unknown>(key, fallback);
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : fallback;
}

export const STORAGE = {
  city: "mahallah_city_v1",
  going: "mahallah_going_v1",
  subs: "mahallah_subs_v1",
  claimedMosques: "mahallah_claimed_mosques_v1",
  claimedImams: "mahallah_claimed_imams_v1",
  tracker: "mahallah_tracker_v1",
} as const;
