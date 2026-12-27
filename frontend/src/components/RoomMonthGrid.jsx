import {
  SHIFTS,
  dateKey,
  decodeSchedule,
  getScheduleEntryInfo,
  isClearableEntry,
} from "../utils/schedule";

const SHIFT_CODES = { Manhã: "M", Tarde: "T" };

const FREE_INFO = { label: "Livre", className: "available", notes: "", title: "Livre" };

// Dias que já passaram podem ter sido limpos da agenda (getRooms remove datas
// antigas), então a falta de registro neles não significa "Livre".
const PAST_INFO = { label: "—", className: "past", notes: "", title: "Data passada" };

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

// Grade do mês (segunda a sexta, uma linha por semana, turnos M e T).
// Sem `onClearSlot` / `onClearWeek` ela é só leitura (painel público).
export default function RoomMonthGrid({
  weeks,
  schedule,
  caption,
  onClearSlot,
  onClearWeek,
  busy = false,
}) {
  const stored = decodeSchedule(schedule);
  const editable = Boolean(onClearSlot || onClearWeek);
  const todayKey = dateKey(new Date());

  return (
    <div className={`rooms-month${editable ? "" : " rooms-month-readonly"}`}>
      {caption && <p className="rooms-overview-caption">{caption}</p>}
      <div className="rooms-month-row rooms-month-head" aria-hidden="true">
        <span>Seg</span>
        <span>Ter</span>
        <span>Qua</span>
        <span>Qui</span>
        <span>Sex</span>
        {onClearWeek && <span />}
      </div>

      {weeks.map((days) => {
        const range = `${days[0].short} a ${days[4].short}`;
        const weekHasBookings = days.some((day) =>
          SHIFTS.some((shift) => isClearableEntry(stored[day.dateKey]?.[shift]))
        );

        return (
          <div key={days[0].dateKey} className="rooms-month-row">
            {days.map((day) => {
              const isPast = day.dateKey < todayKey;
              return (
                <div
                  key={day.dateKey}
                  className={`rooms-month-day${day.inMonth ? "" : " is-other-month"}${
                    day.dateKey === todayKey ? " is-today" : ""
                  }`}
                >
                  <span className="rooms-month-date">{day.short}</span>
                  {SHIFTS.map((shift) => {
                    const entry = stored[day.dateKey]?.[shift];
                    const info = entry
                      ? getScheduleEntryInfo(entry)
                      : isPast
                        ? PAST_INFO
                        : FREE_INFO;
                    const clearable = Boolean(onClearSlot) && isClearableEntry(entry);
                    return (
                      <div
                        key={shift}
                        className={`rooms-month-slot ${info.className}${
                          clearable ? " rooms-month-slot-clearable" : ""
                        }`}
                        title={`${day.dayName}, ${day.short} · ${shift}: ${info.title}`}
                      >
                        <span className="rooms-month-shift">
                          {SHIFT_CODES[shift] || shift}
                        </span>
                        <span className="rooms-month-label">
                          {info.label}
                          {info.notes && ` · ${info.notes}`}
                        </span>
                        {clearable && (
                          <button
                            type="button"
                            className="rooms-cell-clear rooms-month-clear"
                            aria-label={`Liberar ${day.dayName.toLowerCase()}, ${day.short}, ${shift}`}
                            title="Liberar este turno"
                            disabled={busy}
                            onClick={() => onClearSlot(day, shift)}
                          >
                            <ClearIcon size={9} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
            {onClearWeek && (
              <button
                type="button"
                className="rooms-month-week-clear"
                aria-label={`Liberar a semana de ${range}`}
                title={
                  weekHasBookings
                    ? `Liberar a semana de ${range}`
                    : "Nenhum agendamento nesta semana"
                }
                disabled={busy || !weekHasBookings}
                onClick={() => onClearWeek(days)}
              >
                <ClearIcon />
              </button>
            )}
          </div>
        );
      })}

      <div className="rooms-month-legend">
        <span>
          <strong>M</strong> Manhã · <strong>T</strong> Tarde
        </span>
        <span className="rooms-legend-item">
          <span className="rooms-legend-swatch available" />
          Livre
        </span>
        <span className="rooms-legend-item">
          <span className="rooms-legend-swatch occupied" />
          Ocupado
        </span>
        <span className="rooms-legend-item">
          <span className="rooms-legend-swatch maintenance" />
          Manutenção
        </span>
      </div>
    </div>
  );
}
