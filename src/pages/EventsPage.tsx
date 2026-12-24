import { useEffect, useMemo, useState } from "react";
import { CITY_GENITIVE, CITY_LABEL, KIND_LABEL, events, isDemoEvent, mosqueById } from "../lib/catalog";
import { addDaysIso, formatCountdown, normalizeSearch, parseEventWhen, todayIso } from "../lib/format";
import { nextKazanPrayer, PRAYER_LABEL } from "../lib/prayer";
import type { CityFilter, EventKind, MahallahEvent } from "../lib/types";

type Props = {
  city: CityFilter;
  goingIds: string[];
  subIds: string[];
  onToggleGoing: (id: string) => void;
  onToggleSub: (id: string) => void;
  onOpenEvent: (id: string) => void;
};

export function EventsPage({ city, goingIds, subIds, onToggleGoing, onToggleSub, onOpenEvent }: Props) {
  const [kind, setKind] = useState<"all" | EventKind>("all");
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const filtered = useMemo(() => {
    const needle = normalizeSearch(query);
    return events.filter((event) => {
      if (city !== "all" && event.city !== city) return false;
      if (kind !== "all" && event.kind !== kind) return false;
      if (!needle) return true;
      return normalizeSearch(`${event.title} ${event.org} ${event.place} ${CITY_LABEL[event.city]}`).includes(needle);
    });
  }, [city, kind, query]);

  const groups = useMemo(() => {
    const today = todayIso(now);
    const tomorrow = addDaysIso(today, 1);
    const buckets = { today: [] as MahallahEvent[], tomorrow: [] as MahallahEvent[], later: [] as MahallahEvent[] };
    for (const event of filtered) {
      const parsed = parseEventWhen(event.when, today);
      if (parsed?.iso === today) buckets.today.push(event);
      else if (parsed?.iso === tomorrow) buckets.tomorrow.push(event);
      else buckets.later.push(event);
    }
    return buckets;
  }, [filtered, now]);

  const prayerCity = city === "all" ? "kazan" : city;
  const nextPrayer = prayerCity === "kazan" ? nextKazanPrayer(now) : null;
  const verifiedCount = 8;
  const showingDemo = filtered.some(isDemoEvent);

  return (
    <div className="mh-page mh-events">
      <header className="mh-plain-head">
        <p className="eyebrow">Махалля</p>
        <h1>События</h1>
        <p className="lead">Ближайший намаз и что происходит в мечетях выбранного города.</p>
      </header>

      <section className="mh-prayer" aria-labelledby="prayer-title">
        {prayerCity !== "kazan" ? (
          <>
            <p className="eyebrow">Следующий намаз · {CITY_LABEL[prayerCity]}</p>
            <h2 id="prayer-title">Расписание пока не подключено</h2>
            <p className="hint">Для {CITY_GENITIVE[prayerCity]} официальное расписание намазов пока не подключено. Время намаза не подставляем.</p>
          </>
        ) : nextPrayer ? (
          <>
            <div className="mh-prayer-main">
              <p className="eyebrow">Следующий намаз · Казань</p>
              <h2 id="prayer-title">
                {PRAYER_LABEL[nextPrayer.prayer]} <span className="tabular">{nextPrayer.time}</span>
              </h2>
              <p className="hint">
                {nextPrayer.date === todayIso(now) ? "сегодня" : "завтра"} · через{" "}
                <span className="tabular">{formatCountdown(nextPrayer.when.getTime() - now.getTime())}</span>
              </p>
            </div>
            <p className="mh-prayer-source">
              Источник:{" "}
              <a href="https://dumrt.ru" rel="noopener noreferrer">
                ДУМ РТ
              </a>
              {city === "all" ? ". Для остальных городов расписание ещё не подключено." : "."}
            </p>
          </>
        ) : (
          <>
            <p className="eyebrow">Следующий намаз · Казань</p>
            <h2 id="prayer-title">Нет данных на эту дату</h2>
          </>
        )}
      </section>

      <p className="mh-stats-line tabular">
        150 мечетей · 7 городов · {verifiedCount} верифицированных мечетей · {events.length} событий
      </p>

      {showingDemo ? (
        <p className="mh-demo-note">Сейчас показаны примеры событий — живые анонсы появятся по мере подключения мечетей.</p>
      ) : null}

      <section className="mh-filters" aria-label="Поиск и фильтры событий">
        <label className="mh-search-wrap">
          <span className="sr">Поиск событий</span>
          <input
            className="mh-search"
            type="search"
            placeholder="Название, мечеть или место"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="mh-chips" role="group" aria-label="Категория">
          <button type="button" className="mh-chip" aria-pressed={kind === "all"} onClick={() => setKind("all")}>
            Все события
          </button>
          {(Object.keys(KIND_LABEL) as EventKind[]).map((item) => (
            <button key={item} type="button" className="mh-chip" aria-pressed={kind === item} onClick={() => setKind(item)}>
              {KIND_LABEL[item]}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="panel mh-empty">
          <p>По выбранным фильтрам событий пока нет.</p>
        </section>
      ) : (
        <>
          <EventGroup title="Сегодня" items={groups.today} goingIds={goingIds} subIds={subIds} onOpenEvent={onOpenEvent} onToggleGoing={onToggleGoing} onToggleSub={onToggleSub} />
          <EventGroup title="Завтра" items={groups.tomorrow} goingIds={goingIds} subIds={subIds} onOpenEvent={onOpenEvent} onToggleGoing={onToggleGoing} onToggleSub={onToggleSub} />
          <EventGroup title="Позже" items={groups.later} goingIds={goingIds} subIds={subIds} onOpenEvent={onOpenEvent} onToggleGoing={onToggleGoing} onToggleSub={onToggleSub} />
        </>
      )}
    </div>
  );
}

function EventGroup({
  title,
  items,
  goingIds,
  subIds,
  onOpenEvent,
  onToggleGoing,
  onToggleSub,
}: {
  title: string;
  items: MahallahEvent[];
  goingIds: string[];
  subIds: string[];
  onOpenEvent: (id: string) => void;
  onToggleGoing: (id: string) => void;
  onToggleSub: (id: string) => void;
}) {
  if (items.length === 0) return null;
  return (
    <section className="mh-event-group">
      <div className="mh-section-head">
        <h2>{title}</h2>
        <span className="hint tabular">{items.length}</span>
      </div>
      <div className="mh-event-grid">
        {items.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            going={goingIds.includes(event.id)}
            subscribed={subIds.includes(event.orgId)}
            onOpen={() => onOpenEvent(event.id)}
            onToggleGoing={() => onToggleGoing(event.id)}
            onToggleSub={() => onToggleSub(event.orgId)}
          />
        ))}
      </div>
    </section>
  );
}

function EventCard({
  event,
  going,
  subscribed,
  onOpen,
  onToggleGoing,
  onToggleSub,
}: {
  event: MahallahEvent;
  going: boolean;
  subscribed: boolean;
  onOpen: () => void;
  onToggleGoing: () => void;
  onToggleSub: () => void;
}) {
  const mosque = mosqueById.get(event.orgId);
  const demo = isDemoEvent(event);
  return (
    <article
      className="card mh-event-card mh-event-card--link"
      role="link"
      tabIndex={0}
      aria-label={event.title}
      onClick={onOpen}
      onKeyDown={(keyboard) => {
        if (keyboard.key === "Enter" || keyboard.key === " ") {
          keyboard.preventDefault();
          onOpen();
        }
      }}
    >
      <div className="mh-event-top">
        <div className="mh-event-top-left">
          <span className="mh-kind">{KIND_LABEL[event.kind]}</span>
          {demo ? <span className="mh-example-badge">Пример</span> : null}
        </div>
        <time className="mh-event-when tabular">{event.when}</time>
      </div>
      <h3 className="mh-event-title">{event.title}</h3>
      <p className="mh-event-org">
        <span>{event.org}</span>
        {mosque?.verified ? <span aria-label="Верифицированная мечеть">✓</span> : null}
      </p>
      <p className="hint">{event.place}</p>
      <div className="mh-event-footer">
        {demo ? (
          <span className="hint">Демонстрационная карточка</span>
        ) : (
          <span className="mh-going-count tabular">
            {(event.going + (going ? 1 : 0)).toLocaleString("ru-RU")} {going || event.going !== 1 ? "идут" : "идёт"}
          </span>
        )}
        <div className="mh-event-actions">
          <button
            type="button"
            className={subscribed ? "ghost mh-btn-subbed" : "ghost"}
            aria-pressed={subscribed}
            onClick={(click) => {
              click.stopPropagation();
              onToggleSub();
            }}
          >
            {subscribed ? "Вы подписаны" : "Подписаться на мечеть"}
          </button>
          <button
            type="button"
            className="solid"
            aria-pressed={going}
            onClick={(click) => {
              click.stopPropagation();
              onToggleGoing();
            }}
          >
            {going ? "Пойду ✓" : "Пойду"}
          </button>
        </div>
      </div>
    </article>
  );
}
