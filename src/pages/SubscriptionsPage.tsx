import { CITY_LABEL, events, mosqueById } from "../lib/catalog";
import type { MahallahEvent } from "../lib/types";

type Props = {
  subIds: string[];
  goingIds: string[];
  onToggleSub: (id: string) => void;
  onOpenMosques: () => void;
  onOpenMosque: (id: string) => void;
  onOpenEvent: (id: string) => void;
};

export function SubscriptionsPage({ subIds, goingIds, onToggleSub, onOpenMosques, onOpenMosque, onOpenEvent }: Props) {
  const subscribed = subIds.map((id) => mosqueById.get(id)).filter((mosque) => mosque != null);
  const related: MahallahEvent[] = events.filter((event) => subIds.includes(event.orgId) || goingIds.includes(event.id));

  return (
    <div className="mh-page">
      <header className="mh-plain-head">
        <p className="eyebrow">Подписки</p>
        <h1>Мои мечети</h1>
        <p className="lead">Подписки хранятся на этом устройстве. Живые уведомления появятся после подключения мечетей.</p>
      </header>

      {subscribed.length === 0 ? (
        <section className="panel mh-empty">
          <p>Пока нет подписанных мечетей.</p>
          <button type="button" className="solid" onClick={onOpenMosques}>
            Открыть каталог
          </button>
        </section>
      ) : (
        <div className="mh-sub-mosque-list">
          {subscribed.map((mosque) => (
            <article key={mosque.id} className="card mh-sub-mosque">
              <button type="button" className="mh-card-open" onClick={() => onOpenMosque(mosque.id)}>
                <h3>{mosque.name}</h3>
                <p className="hint">{CITY_LABEL[mosque.city]}</p>
              </button>
              <button type="button" className="ghost mh-btn-subbed" onClick={() => onToggleSub(mosque.id)}>
                Вы подписаны
              </button>
            </article>
          ))}
        </div>
      )}

      {related.length > 0 ? (
        <section className="mh-event-group">
          <div className="mh-section-head">
            <h2>События рядом с подписками</h2>
          </div>
          <ul className="mh-mini-events">
            {related.map((event) => (
              <li key={event.id}>
                <button type="button" className="mh-mini-event-btn" onClick={() => onOpenEvent(event.id)}>
                  <strong>{event.title}</strong>
                  <span>
                    {event.org} · {event.when}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
