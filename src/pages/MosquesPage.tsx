import { useMemo, useState } from "react";
import { Overlay } from "../components/Overlay";
import { CITY_LABEL, events, mosqueById, mosques, yandexMapsUrl } from "../lib/catalog";
import { normalizeSearch, withCount } from "../lib/format";
import type { CityFilter, Mosque } from "../lib/types";

type Props = {
  city: CityFilter;
  mosqueId?: string;
  subIds: string[];
  onToggleSub: (id: string) => void;
  onOpenMosque: (id: string) => void;
  onCloseMosque: () => void;
  onOpenEvent: (id: string) => void;
};

export function MosquesPage({ city, mosqueId, subIds, onToggleSub, onOpenMosque, onCloseMosque, onOpenEvent }: Props) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "verified" | "plain">("all");

  const filtered = useMemo(() => {
    const needle = normalizeSearch(query);
    return mosques.filter((mosque) => {
      if (city !== "all" && mosque.city !== city) return false;
      if (status === "verified" && !mosque.verified) return false;
      if (status === "plain" && mosque.verified) return false;
      if (!needle) return true;
      return normalizeSearch(`${mosque.name} ${mosque.address ?? ""} ${CITY_LABEL[mosque.city]}`).includes(needle);
    });
  }, [city, query, status]);

  const verified = filtered.filter((mosque) => mosque.verified);
  const rest = filtered.filter((mosque) => !mosque.verified);
  const selected = mosqueId ? mosqueById.get(mosqueId) ?? null : null;

  return (
    <div className="mh-page">
      <header className="mh-plain-head">
        <p className="eyebrow">Мечети</p>
        <h1>Каталог мечетей</h1>
        <p className="lead">
          {withCount(mosques.length, "мечеть", "мечети", "мечетей")} в {withCount(7, "городе", "городах", "городах")}. Верифицированные карточки уже подтверждены, остальные ждут заявки.
        </p>
      </header>

      <section className="mh-filters" aria-label="Поиск и фильтры мечетей">
        <label className="mh-search-wrap">
          <span className="sr">Поиск мечетей</span>
          <input className="mh-search" type="search" placeholder="Название, адрес или город" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <div className="mh-chips" role="group" aria-label="Статус мечети">
          <button type="button" className="mh-chip" aria-pressed={status === "all"} onClick={() => setStatus("all")}>
            Все
          </button>
          <button type="button" className="mh-chip" aria-pressed={status === "verified"} onClick={() => setStatus("verified")}>
            Верифицированные
          </button>
          <button type="button" className="mh-chip" aria-pressed={status === "plain"} onClick={() => setStatus("plain")}>
            Не активированные
          </button>
        </div>
      </section>

      {verified.length > 0 ? (
        <section className="mh-event-group">
          <div className="mh-section-head">
            <h2>Верифицированные</h2>
            <span className="hint tabular">{verified.length}</span>
          </div>
          <div className="mh-verified-grid">
            {verified.map((mosque) => (
              <MosqueCard key={mosque.id} mosque={mosque} subscribed={subIds.includes(mosque.id)} onOpen={() => onOpenMosque(mosque.id)} onToggleSub={() => onToggleSub(mosque.id)} />
            ))}
          </div>
        </section>
      ) : null}

      {rest.length > 0 ? (
        <section className="mh-event-group">
          <div className="mh-section-head">
            <h2>Каталог</h2>
            <span className="hint tabular">{rest.length}</span>
          </div>
          <div className="mh-gray-list">
            {rest.map((mosque) => (
              <article key={mosque.id} className="mh-gray-row">
                <button type="button" className="mh-gray-main" onClick={() => onOpenMosque(mosque.id)}>
                  <div className="mh-gray-title">
                    <strong>{mosque.name}</strong>
                    <span>{CITY_LABEL[mosque.city]}</span>
                  </div>
                  <span>{mosque.underConstruction ? "Строится" : "Не активирована"}</span>
                </button>
                <button type="button" className={subIds.includes(mosque.id) ? "ghost mh-btn-subbed" : "ghost"} onClick={() => onToggleSub(mosque.id)}>
                  {subIds.includes(mosque.id) ? "Вы подписаны" : "Подписаться на мечеть"}
                </button>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {mosqueId ? (
        <MosqueDetail mosque={selected} subscribed={selected ? subIds.includes(selected.id) : false} onToggleSub={onToggleSub} onClose={onCloseMosque} onOpenEvent={onOpenEvent} />
      ) : null}
    </div>
  );
}

function MosqueCard({
  mosque,
  subscribed,
  onOpen,
  onToggleSub,
}: {
  mosque: Mosque;
  subscribed: boolean;
  onOpen: () => void;
  onToggleSub: () => void;
}) {
  return (
    <article className="card mh-verified-card">
      <button type="button" className="mh-card-open" onClick={onOpen}>
        <div className="mh-mosque-top">
          <span className="mh-status-badge mh-status-badge--verified">✓ Верифицирована</span>
          <span className="hint">{CITY_LABEL[mosque.city]}</span>
        </div>
        <h3 className="mh-mosque-name">{mosque.name}</h3>
        {mosque.address ? <p className="mh-mosque-address">{mosque.address}</p> : null}
      </button>
      <div className="mh-mosque-actions">
        <button type="button" className={subscribed ? "ghost mh-btn-subbed" : "ghost"} onClick={onToggleSub}>
          {subscribed ? "Вы подписаны" : "Подписаться на мечеть"}
        </button>
        <button type="button" className="solid" onClick={onOpen}>
          Открыть
        </button>
      </div>
    </article>
  );
}

function MosqueDetail({
  mosque,
  subscribed,
  onToggleSub,
  onClose,
  onOpenEvent,
}: {
  mosque: Mosque | null;
  subscribed: boolean;
  onToggleSub: (id: string) => void;
  onClose: () => void;
  onOpenEvent: (id: string) => void;
}) {
  const related = mosque ? events.filter((event) => event.orgId === mosque.id) : [];

  return (
    <Overlay labelledBy="mosque-detail-title" onClose={onClose} className="dialog mh-detail-dialog">
      {!mosque ? (
        <>
          <div className="dialog-head">
            <h2 id="mosque-detail-title">Мечеть не найдена</h2>
            <button type="button" className="textish" onClick={onClose}>
              Закрыть
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="dialog-head">
            <div>
              <p className="eyebrow">{CITY_LABEL[mosque.city]}</p>
              <h2 id="mosque-detail-title">{mosque.name}</h2>
            </div>
            <button type="button" className="textish" onClick={onClose}>
              Закрыть
            </button>
          </div>
          <p className={mosque.verified ? "mh-status-badge mh-status-badge--verified" : "mh-status-badge mh-status-badge--gray"}>
            {mosque.verified ? "✓ Верифицирована" : mosque.underConstruction ? "Строится" : "Не активирована"}
          </p>
          {mosque.address ? <p>{mosque.address}</p> : <p className="hint">Адрес пока не указан.</p>}
          {mosque.note ? <p className="hint">{mosque.note}</p> : null}
          {mosque.links?.length ? (
            <div className="mh-mosque-links">
              {mosque.links.map((link) => (
                <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                  {link.label}
                </a>
              ))}
            </div>
          ) : null}
          {related.length > 0 ? (
            <div className="mh-detail-events">
              <h3>События</h3>
              {related.map((event) => (
                <button key={event.id} type="button" className="mh-mini-event-btn" onClick={() => onOpenEvent(event.id)}>
                  <strong>{event.title}</strong>
                  <span className="hint">{event.when}</span>
                </button>
              ))}
            </div>
          ) : null}
          <div className="mh-detail-actions">
            <button type="button" className={subscribed ? "ghost mh-btn-subbed" : "solid"} onClick={() => onToggleSub(mosque.id)}>
              {subscribed ? "Вы подписаны" : "Подписаться на мечеть"}
            </button>
            <a className="mh-maps-link" href={yandexMapsUrl(mosque.address || `${mosque.name}, ${CITY_LABEL[mosque.city]}`)} target="_blank" rel="noreferrer">
              Открыть в Яндекс.Картах
            </a>
          </div>
        </>
      )}
    </Overlay>
  );
}
