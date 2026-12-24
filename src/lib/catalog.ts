import eventsJson from "../data/events.json";
import imamsJson from "../data/imams.json";
import mosquesJson from "../data/mosques.json";
import type { CityFilter, CityId, EventKind, Imam, MahallahEvent, Mosque } from "./types";

export const CITIES: { value: CityFilter; label: string }[] = [
  { value: "all", label: "Все города" },
  { value: "kazan", label: "Казань" },
  { value: "makhachkala", label: "Махачкала" },
  { value: "ufa", label: "Уфа" },
  { value: "grozny", label: "Грозный" },
  { value: "moscow", label: "Москва" },
  { value: "spb", label: "Санкт-Петербург" },
  { value: "khabarovsk", label: "Хабаровск" },
];

export const CITY_LABEL: Record<CityId, string> = {
  kazan: "Казань",
  makhachkala: "Махачкала",
  ufa: "Уфа",
  grozny: "Грозный",
  moscow: "Москва",
  spb: "Санкт-Петербург",
  khabarovsk: "Хабаровск",
};

export const CITY_GENITIVE: Record<CityId, string> = {
  kazan: "Казани",
  makhachkala: "Махачкалы",
  ufa: "Уфы",
  grozny: "Грозного",
  moscow: "Москвы",
  spb: "Санкт-Петербурга",
  khabarovsk: "Хабаровска",
};

export const KIND_LABEL: Record<EventKind, string> = {
  juma: "Джума",
  lessons: "Уроки",
  sport: "Спорт и конкурсы",
  meet: "Община и акции",
};

export const mosques = mosquesJson as Mosque[];
export const events = eventsJson as MahallahEvent[];
export const imams = imamsJson as Imam[];

export const mosqueById = new Map(mosques.map((mosque) => [mosque.id, mosque]));
export const eventById = new Map(events.map((event) => [event.id, event]));

export function isDemoEvent(event: MahallahEvent): boolean {
  return event.demo !== false;
}

export function yandexMapsUrl(query: string): string {
  return `https://yandex.ru/maps/?text=${encodeURIComponent(query)}`;
}

export function eventShareUrl(eventId: string): string {
  return `${window.location.origin}/?event=${encodeURIComponent(eventId)}`;
}
