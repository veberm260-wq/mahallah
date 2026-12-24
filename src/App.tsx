import { useEffect, useMemo, useState } from "react";
import { CITIES, eventById } from "./lib/catalog";
import { readStringList, STORAGE, writeJson } from "./lib/storage";
import type { CityFilter, RouteState } from "./lib/types";
import { EventDetail } from "./pages/EventDetail";
import { EventsPage } from "./pages/EventsPage";
import { ImamsPage } from "./pages/ImamsPage";
import { MosquesPage } from "./pages/MosquesPage";
import { SubscriptionsPage } from "./pages/SubscriptionsPage";
import { TrackerPage } from "./pages/TrackerPage";

const NAV = [
  { key: "events", path: "/", label: "События", shortLabel: "События" },
  { key: "mosques", path: "/mosques", label: "Мечети", shortLabel: "Мечети" },
  { key: "imams", path: "/imams", label: "Имамы", shortLabel: "Имамы" },
  { key: "subscriptions", path: "/subscriptions", label: "Мои мечети", shortLabel: "Мои" },
  { key: "tracker", path: "/tracker", label: "Трекер намазов", shortLabel: "Трекер" },
] as const;

function readCity(): CityFilter {
  try {
    const value = window.localStorage.getItem(STORAGE.city);
    if (value && CITIES.some((city) => city.value === value)) return value as CityFilter;
  } catch {
    // ignore
  }
  return "all";
}

function parseRoute(pathname: string, search: string): RouteState {
  const params = new URLSearchParams(search);
  const eventFromQuery = params.get("event") ?? undefined;
  const mosqueFromQuery = params.get("mosque") ?? undefined;
  const eventPath = pathname.match(/^\/events\/([^/]+)\/?$/);
  if (eventPath) return { key: "events", eventId: decodeURIComponent(eventPath[1]) };
  if (pathname.startsWith("/mosques")) return { key: "mosques", mosqueId: mosqueFromQuery };
  if (pathname.startsWith("/imams")) return { key: "imams" };
  if (pathname.startsWith("/subscriptions")) return { key: "subscriptions" };
  if (pathname.startsWith("/tracker")) return { key: "tracker" };
  return { key: "events", eventId: eventFromQuery };
}

function currentUrl(): string {
  return `${window.location.pathname}${window.location.search}`;
}

export function App() {
  const [route, setRoute] = useState<RouteState>(() => parseRoute(window.location.pathname, window.location.search));
  const [goingIds, setGoingIds] = useState<string[]>(() => readStringList(STORAGE.going));
  const [subIds, setSubIds] = useState<string[]>(() => readStringList(STORAGE.subs, ["k15"]));
  const [city, setCity] = useState<CityFilter>(() => readCity());
  const [proposeOpen, setProposeOpen] = useState(false);

  useEffect(() => {
    const sync = () => setRoute(parseRoute(window.location.pathname, window.location.search));
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const selectedEvent = route.key === "events" && route.eventId ? eventById.get(route.eventId) ?? null : null;
  const eventOpen = route.key === "events" && Boolean(route.eventId);

  function navigate(path: string, next: RouteState) {
    if (currentUrl() !== path) window.history.pushState(null, "", path);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openSection(key: (typeof NAV)[number]["key"]) {
    const item = NAV.find((entry) => entry.key === key);
    if (!item) return;
    navigate(item.path, key === "mosques" ? { key: "mosques" } : { key });
  }

  function openEvent(eventId: string) {
    navigate(`/?event=${encodeURIComponent(eventId)}`, { key: "events", eventId });
  }

  function closeEvent() {
    navigate("/", { key: "events" });
  }

  function openMosque(mosqueId: string) {
    navigate(`/mosques?mosque=${encodeURIComponent(mosqueId)}`, { key: "mosques", mosqueId });
  }

  function closeMosque() {
    navigate("/mosques", { key: "mosques" });
  }

  function changeCity(next: CityFilter) {
    setCity(next);
    try {
      window.localStorage.setItem(STORAGE.city, next);
    } catch {
      // ignore
    }
  }

  function toggleGoing(id: string) {
    setGoingIds((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      writeJson(STORAGE.going, next);
      return next;
    });
  }

  function toggleSub(id: string) {
    setSubIds((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      writeJson(STORAGE.subs, next);
      return next;
    });
  }

  const activeNav = route.key === "events" ? "events" : route.key;
  const mosqueId = route.key === "mosques" ? route.mosqueId : undefined;

  const page = useMemo(() => {
    if (route.key === "mosques") {
      return (
        <MosquesPage
          city={city}
          mosqueId={mosqueId}
          subIds={subIds}
          onToggleSub={toggleSub}
          onOpenMosque={openMosque}
          onCloseMosque={closeMosque}
          onOpenEvent={openEvent}
        />
      );
    }
    if (route.key === "imams") {
      return <ImamsPage city={city} subIds={subIds} onCity={changeCity} onToggleSub={toggleSub} onOpenMosque={openMosque} />;
    }
    if (route.key === "subscriptions") {
      return (
        <SubscriptionsPage
          subIds={subIds}
          goingIds={goingIds}
          onToggleSub={toggleSub}
          onOpenMosques={() => openSection("mosques")}
          onOpenMosque={openMosque}
          onOpenEvent={openEvent}
        />
      );
    }
    if (route.key === "tracker") return <TrackerPage />;
    return (
      <EventsPage city={city} goingIds={goingIds} subIds={subIds} onToggleGoing={toggleGoing} onToggleSub={toggleSub} onOpenEvent={openEvent} />
    );
  }, [route, city, mosqueId, subIds, goingIds]);

  return (
    <div className="mh-shell">
      <header className="mh-topbar">
        <div className="mh-topbar-inner">
          <button type="button" className="mh-brand-btn" onClick={() => openSection("events")}>
            <strong>Махалля</strong>
          </button>
          <nav className="mh-desktop-nav" aria-label="Основная навигация">
            {NAV.map((item) => (
              <button
                key={item.key}
                type="button"
                className="mh-nav-link"
                aria-current={activeNav === item.key ? "page" : undefined}
                onClick={() => openSection(item.key)}
              >
                {item.label}
                {item.key === "subscriptions" && subIds.length > 0 ? <span className="mh-nav-pill tabular">{subIds.length}</span> : null}
              </button>
            ))}
          </nav>
          <div className="mh-topbar-actions">
            <label className="mh-city-pick">
              <span className="sr">Город</span>
              <select value={city} onChange={(event) => changeCity(event.target.value as CityFilter)} aria-label="Выбор города">
                {CITIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="solid mh-add-event" onClick={() => setProposeOpen(true)}>
              <span className="mh-add-event-full">Добавить событие</span>
              <span className="mh-add-event-short">Добавить</span>
            </button>
          </div>
        </div>
      </header>

      <div className={route.key === "tracker" ? "mh-tracker-wrap" : "mh-content"}>
        {page}
        <footer className="credit">
          <p>
            Расписание Казани — официальные табели{" "}
            <a href="https://dumrt.ru" target="_blank" rel="noreferrer">
              ДУМ РТ
            </a>
            .
          </p>
        </footer>
      </div>

      <nav className="tabbar mh-mobile-tabbar" aria-label="Разделы">
        {NAV.map((item) => (
          <button key={item.key} type="button" aria-current={activeNav === item.key ? "page" : undefined} aria-label={item.label} onClick={() => openSection(item.key)}>
            {item.shortLabel}
          </button>
        ))}
      </nav>

      {eventOpen ? (
        <EventDetail
          event={selectedEvent}
          going={selectedEvent ? goingIds.includes(selectedEvent.id) : false}
          onToggleGoing={() => selectedEvent && toggleGoing(selectedEvent.id)}
          onClose={closeEvent}
          onOpenMosque={openMosque}
        />
      ) : null}

      {proposeOpen ? <ProposeDialog city={city} onClose={() => setProposeOpen(false)} /> : null}
    </div>
  );
}

function ProposeDialog({ city, onClose }: { city: CityFilter; onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [place, setPlace] = useState<Exclude<CityFilter, "all">>(city === "all" ? "kazan" : city);
  const [mosque, setMosque] = useState("");
  const [when, setWhen] = useState("");
  const [contact, setContact] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="overlay" role="presentation" onMouseDown={onClose}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="propose-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="dialog-head">
          <h2 id="propose-title">Добавить событие</h2>
          <button type="button" className="textish" onClick={onClose}>
            Закрыть
          </button>
        </div>
        {done ? (
          <div className="stack">
            <p>Предложение отправлено. После проверки событие появится в ленте.</p>
            <button type="button" className="solid" onClick={onClose}>
              Готово
            </button>
          </div>
        ) : (
          <form
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              setError(null);
              fetch("/api/events/propose", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ title, city: place, mosque, when, contact }),
              })
                .then((response) => (response.ok ? setDone(true) : Promise.reject(new Error("Не удалось отправить предложение"))))
                .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Не удалось отправить предложение"));
            }}
          >
            <label>
              Название
              <input type="text" required minLength={3} maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} />
            </label>
            <label>
              Город
              <select className="mh-select" value={place} onChange={(event) => setPlace(event.target.value as Exclude<CityFilter, "all">)}>
                {CITIES.filter((item) => item.value !== "all").map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Мечеть
              <input type="text" required minLength={2} maxLength={120} value={mosque} onChange={(event) => setMosque(event.target.value)} />
            </label>
            <label>
              Когда
              <input type="text" required minLength={3} maxLength={80} placeholder="Например, Пт, 25 дек · 12:30" value={when} onChange={(event) => setWhen(event.target.value)} />
            </label>
            <label>
              Телефон или Telegram
              <input type="text" required minLength={4} maxLength={100} value={contact} onChange={(event) => setContact(event.target.value)} />
            </label>
            {error ? <p className="alert">{error}</p> : null}
            <button type="submit" className="solid">
              Отправить на проверку
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
