import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../contexts/AuthContext";
import Header from "../components/Header";
import Modal from "../components/Modal";
import RoomMonthGrid from "../components/RoomMonthGrid";
import { getRooms } from "../services/firestore";
import {
  SHIFTS,
  getWeekDates,
  getWeekMonday,
  getScheduleEntryInfo,
  normalizeSchedule,
  getMonthView,
} from "../utils/schedule";

export default function Rooms() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [weekOffset, setWeekOffset] = useState(0);
  const [monthRoomId, setMonthRoomId] = useState(null);
  const [monthOffset, setMonthOffset] = useState(0);

  useEffect(() => {
    loadRooms();
  }, []);

  const weekStart = useMemo(() => {
    const start = new Date(getWeekMonday());
    start.setDate(start.getDate() + weekOffset * 7);
    return start;
  }, [weekOffset]);

  const weekDays = getWeekDates(weekStart);

  const roomsWithSchedule = useMemo(
    () =>
      rooms.map((room) => ({
        room,
        byDay: normalizeSchedule(room.schedule, weekStart),
      })),
    [rooms, weekStart],
  );

  const month = useMemo(() => getMonthView(monthOffset), [monthOffset]);
  const monthRoom = rooms.find((room) => room.id === monthRoomId) || null;

  function openMonth(roomId) {
    setMonthOffset(0);
    setMonthRoomId(roomId);
  }

  async function loadRooms() {
    try {
      const data = await getRooms();
      setRooms(data);
    } catch {
      setError("Erro ao carregar as salas.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      {user && <Header />}

      <main className="page-main rooms-page-main">
        <div className="rooms-panel">
          <div className="rooms-panel-head">
            <div className="rooms-panel-titles">
              <h2>Salas</h2>
              <p className="rooms-panel-subtitle">
                Consulta pública das salas de aula e seus horários de
                disponibilidade.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading-inline">
            <div className="spinner"></div>
            <span>Carregando...</span>
          </div>
        ) : error ? (
          <div className="error">{error}</div>
        ) : rooms.length === 0 ? (
          <p className="empty-message">Nenhuma sala cadastrada ainda.</p>
        ) : (
          <>
            <div className="rooms-weekbar">
              <div className="rooms-weekbar-label">
                {`Semana de ${weekDays[0].full} a ${weekDays[4].full}`}
              </div>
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
            </div>

            <div className="rooms-table-wrap">
              <table className="rooms-table">
                <thead>
                  <tr>
                    <th className="rooms-corner" colSpan={2} scope="col">
                      Dia / Período
                    </th>
                    {roomsWithSchedule.map(({ room }) => (
                      <th
                        key={room.id}
                        className="rooms-room-col"
                        scope="col"
                      >
                        <button
                          type="button"
                          className="rooms-room-name rooms-room-open"
                          title={`Ver o mês inteiro de ${room.name}`}
                          onClick={() => openMonth(room.id)}
                        >
                          {room.name}
                        </button>
                        {room.location && (
                          <span
                            className="rooms-room-location"
                            title={room.location}
                          >
                            {room.location}
                          </span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {weekDays.map((day) =>
                    SHIFTS.map((shift, shiftIndex) => (
                      <tr key={`${day.dateKey}-${shift}`}>
                        {shiftIndex === 0 && (
                          <th
                            className="rooms-day-col"
                            rowSpan={2}
                            scope="rowgroup"
                          >
                            <span className="rooms-day-name">
                              {day.dayShort}
                            </span>
                            <span className="rooms-day-date">{day.short}</span>
                          </th>
                        )}
                        <th className="rooms-shift-col" scope="row">
                          {shift}
                        </th>
                        {roomsWithSchedule.map(({ room, byDay }) => {
                          const info = getScheduleEntryInfo(
                            byDay[day.dateKey]?.[shift]
                          );
                          return (
                            <td
                              key={room.id}
                              className={`rooms-cell ${info.className}`}
                              title={info.title}
                            >
                              {info.hasEntry ? (
                                <span className="rooms-cell-content">
                                  <span>{info.label}</span>
                                  {info.notes && (
                                    <span className="rooms-cell-note">
                                      {info.notes}
                                    </span>
                                  )}
                                </span>
                              ) : (
                                info.label
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {monthRoom && (
          <Modal
            title={monthRoom.name}
            size="wide"
            onClose={() => setMonthRoomId(null)}
          >
            {monthRoom.location && (
              <p className="rooms-month-location">{monthRoom.location}</p>
            )}
            <div className="rooms-month-nav">
              <span className="rooms-weekbar-label">{month.label}</span>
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
            </div>
            <RoomMonthGrid weeks={month.weeks} schedule={monthRoom.schedule} />
          </Modal>
        )}
      </main>
    </div>
  );
}