import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = dirname(fileURLToPath(import.meta.url));

function jsonApi(): Plugin {
  const mosques = JSON.parse(readFileSync(resolve(rootDir, "src/data/mosques.json"), "utf8"));
  const events = JSON.parse(readFileSync(resolve(rootDir, "src/data/events.json"), "utf8"));
  const imams = JSON.parse(readFileSync(resolve(rootDir, "src/data/imams.json"), "utf8"));

  const send = (res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (b: string) => void }, status: number, body: unknown) => {
    res.statusCode = status;
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.setHeader("cache-control", "no-store");
    res.end(JSON.stringify(body));
  };

  const handler = (req: { url?: string; method?: string }, res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (b: string) => void }, next: () => void) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (!url.pathname.startsWith("/api/")) return next();
    if (req.method && req.method !== "GET" && req.method !== "POST") {
      send(res, 405, { error: "Метод не поддерживается" });
      return;
    }

    if (url.pathname === "/api/health") {
      send(res, 200, { ok: true, platform: "Махалля", mosques: mosques.length, cities: 7 });
      return;
    }
    if (url.pathname === "/api/events") {
      send(res, 200, { total: events.length, events });
      return;
    }
    if (url.pathname === "/api/mosques") {
      const city = url.searchParams.get("city");
      const filtered = city && city !== "all" ? mosques.filter((item: { city: string }) => item.city === city) : mosques;
      send(res, 200, {
        total: mosques.length,
        filteredTotal: filtered.length,
        verifiedCount: mosques.filter((item: { verified: boolean }) => item.verified).length,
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
      return;
    }
    if (url.pathname === "/api/imams") {
      const city = url.searchParams.get("city");
      const filtered = city && city !== "all" ? imams.filter((item: { city: string }) => item.city === city) : imams;
      send(res, 200, { total: imams.length, filteredTotal: filtered.length, pendingImamIds: [], imams: filtered });
      return;
    }
    if (url.pathname === "/api/leaderboard") {
      send(res, 200, {
        sort: url.searchParams.get("sort") ?? "streak",
        limit: Number(url.searchParams.get("limit") ?? 10),
        cityOnTimeToday: 0,
        inLeaderboard: true,
        rows: [],
        you: null,
      });
      return;
    }
    if (url.pathname === "/api/events/propose" || url.pathname === "/api/mosques/claim" || url.pathname === "/api/imams/claim") {
      send(res, 200, { ok: true, id: "local-preview" });
      return;
    }
    send(res, 404, { error: "Не найдено" });
  };

  return {
    name: "mahallah-json-api",
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}

export default defineConfig({
  plugins: [react(), jsonApi()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(rootDir, "index.html"),
        admin: resolve(rootDir, "admin.html"),
      },
    },
  },
});
