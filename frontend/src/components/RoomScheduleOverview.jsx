import { useEffect, useMemo, useState } from "react";
import {
  SHIFTS,
  getWeekDates,
  getWeekMonday,
  getScheduleEntryInfo,
  normalizeSchedule,
  decodeSchedule,
  getMonthView,
} from "../utils/schedule";
import { updateRoom, updateRoomScheduleEntries } from "../services/firestore";
import RoomMonthGrid from "./RoomMonthGrid";

const UNDO_TIMEOUT_MS = 8000;

function applyChanges(schedule, changes) {
  const next = decodeSchedule(schedule);
  changes.forEach(({ day, shift, entry }) => {
    const dayShifts = { ...(next[day] || {}) };
    if (entry) {
      dayShifts[shift] = entry;
    } else {
      delete dayShifts[shift];
    }
    next[day] = dayShifts;
  });
  return next;
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function isClearable(entry) {
  return Boolean(entry && entry.situation && entry.situation !== "available");
}

function ClearIcon({ size = 12 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export default function RoomScheduleOverview({ room, onScheduleChange }) {
  const [mode, setMode] = useState("week");
  const [weekOffset, setWeekOffset] = useState(0);
  const [monthOffset, setMonthOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [lastCleared, setLastCleared] = useState(null);
  const [error, setError] = useState("");
  const schedule = room ? room.schedule : null;

  const weekStart = useMemo(() => {
    const start = new Date(getWeekMonday());
    start.setDate(start.getDate() + weekOffset * 7);
    return start;
  }, [weekOffset]);

  const weekDays = useMemo(() => getWeekDates(weekStart), [weekStart]);

  const byDay = useMemo(
    () => normalizeSchedule(schedule, weekStart),
    [schedule, weekStart]
  );

  const stored = useMemo(() => decodeSchedule(schedule), [schedule]);

  const month = useMemo(() => getMonthView(monthOffset), [monthOffset]);

  useEffect(() => {
    if (!lastCleared) return undefined;
    const timer = setTimeout(() => setLastCleared(null), UNDO_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [lastCleared]);

  if (!room) {
    return (
      <p className="room-schedule-hint">
        Selecione uma sala para visualizar a agenda.
      </p>
    );
  }

  // Agendas antigas em formato de lista não têm caminho por data/turno:
  // nesse caso a agenda inteira é regravada no formato atual.
  async function saveChanges(changes) {
    const next = applyChanges(schedule, changes);
    if (Array.isArray(schedule)) {
      await updateRoom(room.id, { schedule: next });
    } else {
      await updateRoomScheduleEntries(room.id, changes);
    }
    if (onScheduleChange) onScheduleChange(room.id, next);
  }

  function slotsToClear(days) {
    const slots = [];
    days.forEach((day) => {
      SHIFTS.forEach((shift) => {
        const entry = stored[day.dateKey]?.[shift];
        if (isClearable(entry)) {
          slots.push({ day: day.dateKey, shift, entry: { ...entry } });
        }
      });
    });
    return slots;
  }

  async function clearSlots(slots, message) {
    if (busy || slots.length === 0) return;
    setBusy(true);
    try {
      await saveChanges(slots.map(({ day, shift }) => ({ day, shift, entry: null })));
      setError("");
      setLastCleared({ slots, message });
    } catch (err) {
      setError(err.message || "Erro ao liberar o turno.");
    } finally {
      setBusy(false);
    }
  }

  function clearOne(day, shift) {
    const entry = stored[day.dateKey]?.[shift];
    if (!isClearable(entry)) return;
    const dayLabel = `${day.dayName.toLowerCase()}, ${day.short}`;
    clearSlots(
      [{ day: day.dateKey, shift, entry: { ...entry } }],
      `${capitalize(dayLabel)} · ${shift} agora está livre.`
    );
  }

  function clearWeek(days) {
    const slots = slotsToClear(days);
    const range = `${days[0].short} a ${days[days.length - 1].short}`;
    clearSlots(
      slots,
      `Semana de ${range} liberada (${slots.length} ${
        slots.length === 1 ? "turno" : "turnos"
      }).`
    );
  }

  async function handleUndo() {
    const target = lastCleared;
    setLastCleared(null);
    setBusy(true);
    try {
      await saveChanges(target.slots);
      setError("");
    } catch (err) {
      setError(err.message || "Erro ao desfazer a liberação.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="room-schedule-overview">
      <div className="rooms-overview-toolbar">
        <div className="rooms-weekbar-label">
          {mode === "week"
            ? `Semana de ${weekDays[0].full} a ${weekDays[4].full}`
            : month.label}
        </div>
        <div
          className="rooms-view-toggle"
          role="group"
          aria-label="Modo de visualização"
        >
          <button
            type="button"
            className={mode === "week" ? "active" : ""}
            aria-pressed={mode === "week"}
            onClick={() => setMode("week")}
          >
            Semana
          </button>
          <button
            type="button"
            className={mode === "month" ? "active" : ""}
            aria-pressed={mode === "month"}
            onClick={() => setMode("month")}
          >
            Mês
          </button>
        </div>
      </div>

      <div className="rooms-weekbar">
        {mode === "week" ? (
          <div className="rooms-weekbar-controls">
            <button
              type="button"
              className="rooms-week-btn"
              onClick={() => setWeekOffset((o) => o - 1)}
            >
              ‹ Semana anterior
            </button>
            <button
              type="button"
              className="rooms-week-btn rooms-week-btn-current"
              onClick={() => setWeekOffset(0)}
            >
              Semana atual
            </button>
            <button
              type="button"
              className="rooms-week-btn"
              onClick={() => setWeekOffset((o) => o + 1)}
            >
              Próxima semana ›
            </button>
          </div>
        ) : (
          <div className="rooms-weekbar-controls">
            <button
              type="button"
              className="rooms-week-btn"
              onClick={() => setMonthOffset((o) => o - 1)}
            >
              ‹ {month.prev}
            </button>
            <button
              type="button"
              className="rooms-week-btn rooms-week-btn-current"
              onClick={() => setMonthOffset(0)}
            >
              Mês atual
            </button>
            <button
              type="button"
              className="rooms-week-btn"
              onClick={() => setMonthOffset((o) => o + 1)}
            >
              {month.next} ›
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}

      {mode === "week" ? (
        <div className="rooms-table-wrap">
          <table className="rooms-table">
            <caption className="rooms-overview-caption">
              Programação de {room.name}. Clique no × de um turno para deixá-lo
              livre.
            </caption>
            <thead>
              <tr>
                <th className="rooms-corner rooms-overview-corner" scope="col">
                  Turno
                </th>
                {weekDays.map((day) => (
                  <th key={day.dateKey} className="rooms-day-head" scope="col">
                    <span className="rooms-day-name">{day.dayShort}</span>
                    <span className="rooms-day-date">{day.short}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SHIFTS.map((shift) => (
                <tr key={shift}>
                  <th className="rooms-shift-col" scope="row">
                    {shift}
                  </th>
                  {weekDays.map((day) => {
                    const info = getScheduleEntryInfo(
                      byDay[day.dateKey]?.[shift]
                    );
                    const clearable = isClearable(stored[day.dateKey]?.[shift]);

                    return (
                      <td
                        key={day.dateKey}
                        className={`rooms-cell ${info.className}${
                          clearable ? " rooms-cell-clearable" : ""
                        }`}
                        title={info.title}
                      >
                        {info.hasEntry ? (
                          <span className="rooms-cell-content">
                            <span>{info.label}</span>
                            {info.notes && (
                              <span className="rooms-cell-note">{info.notes}</span>
                            )}
                          </span>
                        ) : (
                          info.label
                        )}
                        {clearable && (
                          <button
                            type="button"
                            className="rooms-cell-clear"
                            aria-label={`Liberar ${day.dayName.toLowerCase()}, ${day.short}, ${shift}`}
                            title="Liberar este turno"
                            disabled={busy}
                            onClick={() => clearOne(day, shift)}
                          >
                            <ClearIcon />
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <RoomMonthGrid
          weeks={month.weeks}
          schedule={schedule}
          caption={`Programação de ${room.name}. Use o × de um turno para liberá-lo, ou o × no fim da linha para liberar a semana inteira.`}
          busy={busy}
          onClearSlot={clearOne}
          onClearWeek={clearWeek}
        />
      )}

      {lastCleared && (
        <div className="undo-toast" role="status">
          <span>{lastCleared.message}</span>
          <button
            type="button"
            className="undo-toast-btn"
            onClick={handleUndo}
            disabled={busy}
          >
            Desfazer
          </button>
        </div>
      )}
    </div>
  );
}
