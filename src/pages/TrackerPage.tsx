import { useEffect, useMemo, useState } from "react";
import { addDaysIso, todayIso, withCount } from "../lib/format";
import { getSchedule, PRAYER_LABEL } from "../lib/prayer";
import { readJson, STORAGE, writeJson } from "../lib/storage";
import type { PrayerLog, PrayerName, PrayerStatus } from "../lib/types";

const PRAYERS: PrayerName[] = ["fajr", "zuhr", "asr", "maghrib", "isha"];
const MIN_LEADERBOARD = 20;

type Leaderboard = {
  rows: { rank: number; streak: number; onTimePercent: number | null; you: boolean }[];
};

export function TrackerPage() {
  const [tab, setTab] = useState<"tracker" | "board">("tracker");
  const [date, setDate] = useState(() => todayIso());
  const [logs, setLogs] = useState<PrayerLog[]>(() => readJson<PrayerLog[]>(STORAGE.tracker, []));
  const [board, setBoard] = useState<Leaderboard | null>(null);
  const [boardError, setBoardError] = useState<string | null>(null);

  useEffect(() => {
    writeJson(STORAGE.tracker, logs);
  }, [logs]);

  useEffect(() => {
    if (tab !== "board") return;
    let alive = true;
    fetch("/api/leaderboard?sort=streak&limit=100")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("Не удалось загрузить рейтинг"))))
      .then((data: Leaderboard) => {
        if (alive) setBoard(data);
      })
      .catch((error: unknown) => {
        if (alive) setBoardError(error instanceof Error ? error.message : "Не удалось загрузить рейтинг");
      });
    return () => {
      alive = false;
    };
  }, [tab]);

  const dayLogs = useMemo(() => {
    const map = new Map<PrayerName, PrayerLog>();
    for (const log of logs) {
      if (log.date === date && PRAYERS.includes(log.prayer as PrayerName)) map.set(log.prayer as PrayerName, log);
    }
    return map;
  }, [date, logs]);

  const schedule = getSchedule(date);
  const streak = useMemo(() => computeStreak(logs), [logs]);
  const participants = board?.rows.length ?? 0;
  const showBoard = participants >= MIN_LEADERBOARD;

  function mark(prayer: PrayerName, status: PrayerStatus) {
    setLogs((current) => {
      const next = current.filter((item) => !(item.date === date && item.prayer === prayer));
      next.push({ date, prayer, status });
      return next;
    });
  }

  return (
    <div className="mh-page">
      <div className="tracker-subtabs-wrap">
        <div className="segment tracker-subtabs" role="tablist" aria-label="Разделы трекера">
          <button type="button" role="tab" aria-selected={tab === "tracker"} aria-pressed={tab === "tracker"} onClick={() => setTab("tracker")}>
            Трекер намазов
          </button>
          <button type="button" role="tab" aria-selected={tab === "board"} aria-pressed={tab === "board"} onClick={() => setTab("board")}>
            Топ
          </button>
        </div>
      </div>

      {tab === "tracker" ? (
        <>
          <header className="mh-plain-head">
            <p className="eyebrow">Казань</p>
            <h1>Трекер намазов</h1>
            <p className="lead">Отметки хранятся только на этом устройстве. Серия сейчас: {withCount(streak, "день", "дня", "дней")}.</p>
          </header>
          <div className="day-nav">
            <button type="button" onClick={() => setDate(addDaysIso(date, -1))}>
              Назад
            </button>
            <button type="button" className="today" onClick={() => setDate(todayIso())}>
              Сегодня
            </button>
            <button type="button" onClick={() => setDate(addDaysIso(date, 1))} disabled={date >= todayIso()}>
              Вперёд
            </button>
          </div>
          <p className="hint tabular">{date}</p>
          <div className="cards">
            {PRAYERS.map((prayer) => {
              const current = dayLogs.get(prayer);
              return (
                <article key={prayer} className="card">
                  <div className="card-head">
                    <h2>{PRAYER_LABEL[prayer]}</h2>
                    <span className="hint tabular">{schedule?.[prayer] ?? "—"}</span>
                  </div>
                  <div className="statuses statuses-3">
                    <button type="button" className="status on_time" aria-pressed={current?.status === "on_time"} onClick={() => mark(prayer, "on_time")}>
                      Вовремя
                    </button>
                    <button type="button" className="status qada" aria-pressed={current?.status === "qada"} onClick={() => mark(prayer, "qada")}>
                      Не вовремя
                    </button>
                    <button type="button" className="status missed" aria-pressed={current?.status === "missed"} onClick={() => mark(prayer, "missed")}>
                      Пропустил
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <header className="mh-plain-head">
            <p className="eyebrow">Сообщество</p>
            <h1>Анонимный топ</h1>
            <p className="lead">Имена не показываются. Рейтинг появится, когда наберётся достаточно участников с отметками.</p>
          </header>
          {boardError ? <p className="alert">{boardError}</p> : null}
          {!board && !boardError ? <p className="hint">Считаем места…</p> : null}
          {board && !showBoard ? (
            <p className="empty-board">Рейтинг пока скрыт: реальных участников с отметками меньше {MIN_LEADERBOARD}.</p>
          ) : null}
          {board && showBoard ? (
            <ol className="ranks">
              {board.rows.map((row) => (
                <li key={row.rank} className={row.you ? "you" : ""}>
                  <span className="rank">#{row.rank}</span>
                  <span className="who">{row.you ? "Вы" : "Участник"}</span>
                  <span className="score">
                    {row.streak} {row.streak === 1 ? "день" : "дней"} · {row.onTimePercent == null ? "— вовремя" : `${row.onTimePercent}% вовремя`}
                  </span>
                </li>
              ))}
            </ol>
          ) : null}
        </>
      )}
    </div>
  );
}

function computeStreak(logs: PrayerLog[]): number {
  const byDate = new Map<string, Set<string>>();
  for (const log of logs) {
    if (!PRAYERS.includes(log.prayer as PrayerName)) continue;
    if (log.status !== "on_time" && log.status !== "qada") continue;
    const set = byDate.get(log.date) ?? new Set<string>();
    set.add(log.prayer);
    byDate.set(log.date, set);
  }
  let streak = 0;
  let cursor = todayIso();
  while ((byDate.get(cursor)?.size ?? 0) === PRAYERS.length) {
    streak += 1;
    cursor = addDaysIso(cursor, -1);
  }
  return streak;
}
