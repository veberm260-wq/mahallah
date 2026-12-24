import { useMemo, useState } from "react";
import { CITIES, CITY_LABEL, imams } from "../lib/catalog";
import { normalizeSearch, withCount } from "../lib/format";
import type { CityFilter } from "../lib/types";

type Props = {
  city: CityFilter;
  subIds: string[];
  onCity: (city: CityFilter) => void;
  onToggleSub: (mosqueId: string) => void;
  onOpenMosque: (mosqueId: string) => void;
};

export function ImamsPage({ city, subIds, onCity, onToggleSub, onOpenMosque }: Props) {
  const [query, setQuery] = useState("");

  const cityCounts = useMemo(() => {
    const counts: Record<string, number> = { all: imams.length };
    for (const imam of imams) counts[imam.city] = (counts[imam.city] ?? 0) + 1;
    return counts;
  }, []);

  const cityFilters = CITIES.filter((item) => item.value === "all" || (cityCounts[item.value] ?? 0) > 0);

  const filtered = useMemo(() => {
    const needle = normalizeSearch(query);
    return imams.filter((imam) => {
      if (city !== "all" && imam.city !== city) return false;
      if (!needle) return true;
      return normalizeSearch(`${imam.name} ${imam.role} ${imam.mosqueName} ${CITY_LABEL[imam.city]}`).includes(needle);
    });
  }, [city, query]);

  return (
    <div className="mh-page">
      <header className="mh-plain-head">
        <p className="eyebrow">Имамы</p>
        <h1>Имамы и муфтии</h1>
        <p className="lead">{withCount(imams.length, "публичный аккаунт", "публичных аккаунта", "публичных аккаунтов")} из каталога. Все карточки пока не активированы.</p>
        <p className="mh-stats-line tabular">
          {withCount(filtered.length, "аккаунт", "аккаунта", "аккаунтов")} · все со статусом «Не активирован»
        </p>
      </header>

      <section className="mh-filters" aria-label="Поиск и фильтры имамов">
        <label className="mh-search-wrap">
          <span className="sr">Поиск имамов</span>
          <input className="mh-search" type="search" placeholder="Имя, должность, мечеть или город" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <div className="mh-chips mh-chips--scroll" role="group" aria-label="Город">
          {cityFilters.map((item) => (
            <button key={item.value} type="button" className="mh-chip" aria-pressed={city === item.value} onClick={() => onCity(item.value)}>
              {item.label} <span className="mh-chip-count">{cityCounts[item.value] ?? 0}</span>
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="panel mh-empty">
          <p>По выбранным фильтрам имамов пока нет.</p>
          <button
            type="button"
            className="ghost"
            onClick={() => {
              onCity("all");
              setQuery("");
            }}
          >
            Сбросить фильтры
          </button>
        </section>
      ) : (
        <div className="mh-imam-grid">
          {filtered.map((imam) => {
            const subscribed = subIds.includes(imam.mosqueId);
            return (
              <article key={imam.id} className="card mh-imam-card">
                <div className="mh-mosque-top">
                  <span className="mh-status-badge mh-status-badge--gray">Не активирован</span>
                  <span className="hint">{CITY_LABEL[imam.city]}</span>
                </div>
                <h3 className="mh-mosque-name">{imam.name}</h3>
                <p className="hint">{imam.role}</p>
                <button type="button" className="mh-imam-mosque" onClick={() => onOpenMosque(imam.mosqueId)}>
                  {imam.mosqueName}
                </button>
                <div className="mh-mosque-links">
                  {imam.links.map((link) => (
                    <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                      {link.label}
                    </a>
                  ))}
                </div>
                <div className="mh-mosque-actions">
                  <button type="button" className={subscribed ? "ghost mh-btn-subbed" : "ghost"} aria-pressed={subscribed} onClick={() => onToggleSub(imam.mosqueId)}>
                    {subscribed ? "Вы подписаны" : "Подписаться на имама"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
