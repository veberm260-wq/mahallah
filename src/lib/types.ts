export type CityId = "kazan" | "makhachkala" | "ufa" | "grozny" | "moscow" | "spb" | "khabarovsk";
export type CityFilter = "all" | CityId;
export type EventKind = "juma" | "lessons" | "sport" | "meet";

export type MosqueLink = {
  kind: string;
  label: string;
  url: string;
};

export type Mosque = {
  id: string;
  name: string;
  city: CityId;
  verified: boolean;
  address?: string;
  links?: MosqueLink[];
  underConstruction?: boolean;
  note?: string;
};

export type Imam = {
  id: string;
  name: string;
  role: string;
  city: CityId;
  mosqueId: string;
  mosqueName: string;
  verified: boolean;
  links: MosqueLink[];
};

export type MahallahEvent = {
  id: string;
  title: string;
  org: string;
  orgId: string;
  city: CityId;
  kind: EventKind;
  when: string;
  place: string;
  going: number;
  demo?: boolean;
  description?: string;
};

export type PrayerName = "fajr" | "zuhr" | "asr" | "maghrib" | "isha";
export type ExtraPrayer = "witr" | "tauba" | "tahajjud";
export type TrackerPrayer = PrayerName | ExtraPrayer;
export type PrayerStatus = "on_time" | "qada" | "missed" | "exempt";

export type PrayerLog = {
  date: string;
  prayer: TrackerPrayer;
  status: PrayerStatus;
  inMosque?: boolean;
  note?: string;
};

export type RouteState =
  | { key: "events"; eventId?: string }
  | { key: "mosques"; mosqueId?: string }
  | { key: "imams" }
  | { key: "subscriptions" }
  | { key: "tracker" };
