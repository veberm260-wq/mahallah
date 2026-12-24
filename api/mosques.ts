import { json, readData } from "./_lib";

type Mosque = { city: string; verified: boolean };

export default function handler(request: Request) {
  const mosques = readData<Mosque[]>("mosques.json");
  const city = new URL(request.url).searchParams.get("city");
  const filtered = city && city !== "all" ? mosques.filter((item) => item.city === city) : mosques;
  return json({
    total: mosques.length,
    filteredTotal: filtered.length,
    verifiedCount: mosques.filter((item) => item.verified).length,
    cities: [
      { value: "all", label: "Все города" },
      { value: "kazan", label: "Казань" },
      { value: "makhachkala", label: "Махачкала" },
      { value: "ufa", label: "Уфа" },
      { value: "grozny", label: "Грозный" },
      { value: "moscow", label: "Москва" },
      { value: "spb", label: "Санкт-Петербург" },
      { value: "khabarovsk", label: "Хабаровск" },
    ],
    pendingMosqueIds: [],
    mosques: filtered,
  });
}
