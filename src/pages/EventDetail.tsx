import { useState } from "react";
import { Overlay } from "../components/Overlay";
import { downloadEventIcs } from "../lib/calendar";
import { CITY_LABEL, KIND_LABEL, eventShareUrl, isDemoEvent, mosqueById, yandexMapsUrl } from "../lib/catalog";
import type { MahallahEvent } from "../lib/types";

type Props = {
  event: MahallahEvent | null;
  going: boolean;
  onToggleGoing: () => void;
  onClose: () => void;
  onOpenMosque: (mosqueId: string) => void;
};

export function EventDetail({ event, going, onToggleGoing, onClose, onOpenMosque }: Props) {
  const [shareNote, setShareNote] = useState<string | null>(null);
  const mosque = event ? mosqueById.get(event.orgId) : undefined;
  const demo = event ? isDemoEvent(event) : false;
  const mapsQuery = mosque?.address || event?.place || event?.org || "";

  async function share() {
    if (!event) return;
    const url = eventShareUrl(event.id);
    try {
      await navigator.clipboard.writeText(url);
      setShareNote("Ссылка скопирована");
    } catch {
      setShareNote("Не удалось поделиться");
    }
  }

  return (
    <Overlay labelledBy="event-detail-title" onClose={onClose} className="dialog mh-detail-dialog mh-event-modal">
      {!event ? (
        <>
          <div className="dialog-head">
            <h2 id="event-detail-title">Событие не найдено</h2>
            <button type="button" className="textish" onClick={onClose}>
              Закрыть
            </button>
          </div>
          <p className="lead">Такой записи нет в каталоге.</p>
        </>
      ) : (
        <>
          <div className="dialog-head">
            <div>
              <p className="eyebrow">
                {KIND_LABEL[event.kind]} · {CITY_LABEL[event.city]}
              </p>
              <h2 id="event-detail-title">{event.title}</h2>
            </div>
            <button type="button" className="textish" onClick={onClose}>
              Закрыть
            </button>
          </div>
          <div className="mh-event-top-left">
            {demo ? <span className="mh-example-badge">Пример</span> : null}
            <span className="hint tabular">{event.when}</span>
          </div>
          <p className="mh-event-desc">{event.description ?? "Краткое описание появится после публикации живого анонса мечети."}</p>
          <div className="mh-modal-info">
            <button type="button" className="mh-linkish" onClick={() => onOpenMosque(event.orgId)}>
              {event.org}
              {mosque?.verified ? " ✓" : ""}
            </button>
            <p>{mosque?.address || event.place}</p>
          </div>
          <div className="mh-event-page-actions">
            <button type="button" className="solid" aria-pressed={going} onClick={onToggleGoing}>
              {going ? "Пойду ✓" : "Пойду"}
            </button>
            <button type="button" className="ghost" onClick={() => void share()}>
              Поделиться ссылкой
            </button>
            <button type="button" className="ghost" onClick={() => downloadEventIcs(event)}>
              Добавить в календарь
            </button>
            <a className="mh-maps-link" href={yandexMapsUrl(mapsQuery)} target="_blank" rel="noreferrer">
              Открыть в Яндекс.Картах
            </a>
          </div>
          {shareNote ? <p className="hint">{shareNote}</p> : null}
        </>
      )}
    </Overlay>
  );
}
