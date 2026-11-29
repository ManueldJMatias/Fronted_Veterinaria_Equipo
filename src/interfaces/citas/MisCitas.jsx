import { useMemo, useState } from "react";
import { CalendarDays, List, Plus, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { citas, mascotas } from "../../data/demoData.js";
import { PageHeader, StatusBadge } from "../../components/InterfazUI.jsx";
import "./citas.css";

export default function MisCitas() {
  const [tab, setTab] = useState("TODAS");
  const [view, setView] = useState("lista");
  const [petFilter, setPetFilter] = useState("TODAS");
  const [statusFilter, setStatusFilter] = useState("TODOS");
  const [search, setSearch] = useState("");
  const [monthFilter, setMonthFilter] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const monthOptions = [...new Set([currentMonth, monthFilter, ...citas.map((appointment) => appointment.fecha.slice(0, 7))])]
    .filter((month) => month !== "TODOS")
    .sort();

  const filtered = useMemo(() => citas
    .filter((appointment) => {
      const historical = ["COMPLETADA", "CANCELADA"].includes(appointment.estado);
      const matchesTab = tab === "TODAS" || (tab === "PROXIMAS" ? !historical : historical);
      const matchesPet = petFilter === "TODAS" || appointment.mascotaId === petFilter;
      const matchesStatus = statusFilter === "TODOS" || appointment.estado === statusFilter;
      const matchesMonth = monthFilter === "TODOS" || appointment.fecha.startsWith(monthFilter);
      const query = search.trim().toLocaleLowerCase("es-MX");
      const matchesSearch = !query || [
        appointment.id,
        appointment.servicio,
        appointment.mascota,
        appointment.veterinario,
        appointment.consultorio,
      ].join(" ").toLocaleLowerCase("es-MX").includes(query);
      return matchesTab && matchesPet && matchesStatus && matchesMonth && matchesSearch;
    })
    .sort((a, b) => {
      const aHistory = ["COMPLETADA", "CANCELADA"].includes(a.estado);
      const bHistory = ["COMPLETADA", "CANCELADA"].includes(b.estado);
      if (aHistory !== bHistory) return Number(aHistory) - Number(bHistory);
      return a.fecha.localeCompare(b.fecha);
    }), [monthFilter, petFilter, search, statusFilter, tab]);

  const calendarMonth = monthFilter === "TODOS" ? currentMonth : monthFilter;
  const [calendarYear, calendarMonthNumber] = calendarMonth.split("-").map(Number);
  const firstDayOffset = (new Date(calendarYear, calendarMonthNumber - 1, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(calendarYear, calendarMonthNumber, 0).getDate();
  const calendarCellCount = Math.ceil((firstDayOffset + daysInMonth) / 7) * 7;
  const calendarTitle = new Date(calendarYear, calendarMonthNumber - 1, 1)
    .toLocaleDateString("es-MX", { month: "long", year: "numeric" });

  function changeCalendarMonth(offset) {
    const nextMonth = new Date(calendarYear, calendarMonthNumber - 1 + offset, 1);
    setMonthFilter(`${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, "0")}`);
  }

  return (
    <div className="interface-page appointments-list-page">
      <PageHeader
        title="Mis citas"
        description="Consulta tus próximas visitas e historial clínico."
        action={<Link className="primary-button" to="/cliente/citas/nueva"><Plus size={16} /> Nueva cita</Link>}
      />
      <div className="appointments-toolbar">
        <div className="segmented-control appointment-view-switch" aria-label="Tipo de vista">
          <button className={view === "lista" ? "selected" : ""} type="button" onClick={() => setView("lista")}><List size={14} /> Vista Lista</button>
          <button className={view === "calendario" ? "selected" : ""} type="button" onClick={() => setView("calendario")}><CalendarDays size={14} /> Vista Calendario</button>
        </div>
        <label className="appointment-search"><Search size={15} /><input aria-label="Buscar citas" onChange={(event) => setSearch(event.target.value)} placeholder="Buscar citas..." value={search} /></label>
        <label className="appointment-filter-select"><span className="sr-only">Filtrar por mascota</span><select aria-label="Filtrar por mascota" onChange={(event) => setPetFilter(event.target.value)} value={petFilter}><option value="TODAS">Todas las mascotas</option>{mascotas.map((pet) => <option key={pet.id} value={pet.id}>{pet.nombre}</option>)}</select></label>
        <label className="appointment-filter-select"><span className="sr-only">Filtrar por estado</span><select aria-label="Filtrar por estado" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
          <option value="TODOS">Todos los estados</option><option value="CONFIRMADA">Confirmada</option><option value="PENDIENTE">Pendiente</option><option value="EN_SALA_ESPERA">En sala de espera</option><option value="EN_ATENCION">En atención</option><option value="COMPLETADA">Completada</option><option value="CANCELADA">Cancelada</option>
        </select></label>
        <label className="appointment-filter-select appointment-month-select"><span className="sr-only">Mes de las citas</span><select aria-label="Mes de las citas" onChange={(event) => setMonthFilter(event.target.value)} value={monthFilter}>
          <option value="TODOS">Todos los meses</option>{monthOptions.map((month) => <option key={month} value={month}>{new Date(`${month}-01T12:00:00`).toLocaleDateString("es-MX", { month: "long", year: "numeric" })}</option>)}
        </select></label>
      </div>
      <nav className="appointment-status-tabs" aria-label="Filtrar citas por periodo">
        {[
          ["TODAS", "Todas"],
          ["PROXIMAS", "Próximas"],
          ["HISTORIAL", "Historial"],
        ].map(([value, label]) => (
          <button aria-pressed={tab === value} className={tab === value ? "active" : ""} key={value} onClick={() => setTab(value)} type="button">{label}</button>
        ))}
      </nav>
      {view === "lista" ? (
        <div className="appointment-list">
          {filtered.map((appointment) => (
            <article className={`appointment-list-card status-row-${appointment.estado.toLowerCase()}`} key={appointment.id}>
              <div className="appointment-date-block">
                <span>{new Date(`${appointment.fecha}T12:00:00`).toLocaleDateString("es-MX", { month: "short" }).replace(".", "").toUpperCase()}</span>
                <strong>{new Date(`${appointment.fecha}T12:00:00`).getDate()}</strong>
              </div>
              <div className="appointment-summary">
                <h2>{appointment.servicio} · {appointmentDuration(appointment.servicio)} min</h2>
                <p>{appointment.mascota} ({mascotas.find((pet) => pet.id === appointment.mascotaId)?.especie}) · {appointment.veterinario} · {appointment.consultorio}</p>
              </div>
              <div className="appointment-list-time">
                <strong>{appointmentTimeRange(appointment.hora, appointment.servicio)}</strong>
                <span>Costo est. {appointment.costo}</span>
              </div>
              <div className="appointment-list-actions">
                <StatusBadge status={appointment.estado} />
                <Link className="text-link" to={`/cliente/citas/${appointment.id}`}>Ver detalle <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          ))}
          {filtered.length === 0 && <div className="empty-state">No hay citas que coincidan con los filtros seleccionados.</div>}
        </div>
      ) : (
        <section className="calendar-panel">
          <div className="calendar-heading"><button type="button" aria-label="Mes anterior" onClick={() => changeCalendarMonth(-1)}>‹</button><strong>{calendarTitle}</strong><button type="button" aria-label="Mes siguiente" onClick={() => changeCalendarMonth(1)}>›</button></div>
          <div className="calendar-grid calendar-weekdays">{["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((day) => <span key={day}>{day}</span>)}</div>
          <div className="calendar-grid">{Array.from({ length: calendarCellCount }, (_, i) => {
            const day = i - firstDayOffset + 1;
            const date = new Date(calendarYear, calendarMonthNumber - 1, day);
            const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
            const appointment = filtered.find((item) => item.fecha === dateKey);
            return <div className={`calendar-cell ${date.getMonth() !== calendarMonthNumber - 1 ? "muted-day" : ""}`} key={dateKey}><span>{date.getDate()}</span>{appointment && <Link to={`/cliente/citas/${appointment.id}`}>{appointment.mascota} · {appointment.hora}</Link>}</div>;
          })}</div>
        </section>
      )}
    </div>
  );
}

function appointmentDuration(service) {
  if (service.toLocaleLowerCase("es-MX").includes("vacun")) return 20;
  if (service.toLocaleLowerCase("es-MX").includes("estét")) return 60;
  return 30;
}

function appointmentTimeRange(time, service) {
  const match = time.match(/(\d{1,2}):(\d{2})\s*(a\. m\.|p\. m\.)/i);
  if (!match) return time;
  let totalMinutes = Number(match[1]) % 12 * 60 + Number(match[2]);
  if (match[3].toLocaleLowerCase("es-MX").startsWith("p")) totalMinutes += 12 * 60;
  totalMinutes += appointmentDuration(service);
  const format = (minutes) => {
    const hour24 = Math.floor(minutes / 60) % 24;
    const hour12 = hour24 % 12 || 12;
    const minute = String(minutes % 60).padStart(2, "0");
    const period = hour24 < 12 ? "a. m." : "p. m.";
    return `${hour12}:${minute} ${period}`;
  };
  return `${format(totalMinutes - appointmentDuration(service))} – ${format(totalMinutes)}`;
}
