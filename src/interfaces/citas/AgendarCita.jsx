import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  Clock3,
  Info,
  MapPin,
  PawPrint,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { fechaDemoISO, mascotas, servicios, veterinarios } from "../../data/demoData.js";
import { DemoNotice, PetAvatar, StatusBadge } from "../../components/InterfazUI.jsx";
import "./citas.css";

const appointmentSteps = ["Configurar cita", "Confirmar y notas"];
const availableTimes = ["10:30 a. m.", "11:30 a. m.", "1:00 p. m.", "3:30 p. m."];

export default function AgendarCita() {
  const [step, setStep] = useState(2);
  const [petId, setPetId] = useState(mascotas[0].id);
  const [serviceId, setServiceId] = useState(servicios[0].id);
  const [vetId, setVetId] = useState(veterinarios.find((item) => item.id === "andrea")?.id ?? veterinarios[0].id);
  const [date, setDate] = useState(() => fechaDemoISO(7));
  const [time, setTime] = useState(availableTimes[0]);
  const [notes, setNotes] = useState("Luna ha tenido menos apetito los últimos dos días. Es tranquila pero se estresa un poco en la transportadora.");
  const [submitted, setSubmitted] = useState(false);
  const pet = mascotas.find((item) => item.id === petId) ?? mascotas[0];
  const service = servicios.find((item) => item.id === serviceId) ?? servicios[0];
  const vet = veterinarios.find((item) => item.id === vetId) ?? veterinarios[0];
  const appointmentDate = new Date(`${date}T12:00:00`);
  const weekday = appointmentDate.toLocaleDateString("es-MX", { weekday: "short" }).replace(".", "");
  const dateLabel = `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${appointmentDate.getDate()} de ${appointmentDate.toLocaleDateString("es-MX", { month: "long" })}, ${appointmentDate.getFullYear()}`;
  const endTime = {
    "10:30 a. m.": "11:00 a. m.",
    "11:30 a. m.": "12:00 p. m.",
    "1:00 p. m.": "1:30 p. m.",
    "3:30 p. m.": "4:00 p. m.",
  }[time];

  if (submitted) {
    return (
      <div className="interface-page appointment-create-page">
        <section className="ui-panel wizard-confirmation">
          <span><Check size={25} /></span>
          <h2>Solicitud preparada</h2>
          <p>La vista está en modo demostración. La solicitud no se envió porque todavía no hay una API conectada.</p>
          <Link className="primary-button" to="/cliente/citas">Volver a mis citas</Link>
          <DemoNotice>Conecta el backend de citas para guardar y confirmar solicitudes.</DemoNotice>
        </section>
      </div>
    );
  }

  return (
    <div className="interface-page appointment-create-page">
      <Link className="appointment-back-link" to="/cliente/citas"><ArrowLeft size={14} /> Volver a Mis citas</Link>
      <div className="appointment-page-heading">
        <h1>Agendar nueva cita</h1>
        <p>Revisa los detalles de tu visita y agrega notas opcionales antes de confirmar.</p>
      </div>

      <ol className="appointment-progress" aria-label="Progreso de la cita">
        {appointmentSteps.map((label, index) => {
          const number = index + 1;
          const complete = number < step;
          return (
            <li className={number <= step ? "active" : ""} key={label}>
              <span>{complete ? <Check size={14} /> : number}</span>
              <strong>{number}. {label}</strong>
              {index === 0 && <i aria-hidden="true" />}
            </li>
          );
        })}
      </ol>

      {step === 1 ? (
        <div className="appointment-config-layout">
          <section className="ui-panel appointment-config-panel">
            <div className="appointment-section-heading">
              <h2>Configura tu cita</h2>
              <span>Paso 1 de 2</span>
            </div>
            <label className="appointment-config-field">
              <span>Mascota</span>
              <select value={petId} onChange={(event) => setPetId(event.target.value)}>
                {mascotas.map((item) => <option key={item.id} value={item.id}>{item.nombre} · {item.especie} · {item.edad}</option>)}
              </select>
            </label>
            <label className="appointment-config-field">
              <span>Servicio</span>
              <select value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
                {servicios.map((item) => <option key={item.id} value={item.id}>{item.nombre} · {item.duracion} · {item.precio}</option>)}
              </select>
            </label>
            <label className="appointment-config-field">
              <span>Veterinario</span>
              <select value={vetId} onChange={(event) => setVetId(event.target.value)}>
                {veterinarios.map((item) => <option key={item.id} value={item.id}>{item.nombre} · {item.especialidad}</option>)}
              </select>
            </label>
            <label className="appointment-config-field">
              <span>Fecha</span>
              <input min={fechaDemoISO()} onChange={(event) => setDate(event.target.value)} required type="date" value={date} />
            </label>
            <fieldset className="appointment-time-picker">
              <legend>Horario disponible</legend>
              <div>{availableTimes.map((slot) => (
                <button className={time === slot ? "selected" : ""} key={slot} onClick={() => setTime(slot)} type="button">{slot}</button>
              ))}</div>
            </fieldset>
            <button className="primary-button appointment-config-continue" onClick={() => setStep(2)} type="button">
              Revisar cita <ArrowRight size={15} />
            </button>
          </section>
          <aside className="ui-panel appointment-config-summary">
            <span className="section-kicker">RESUMEN</span>
            <PetAvatar pet={pet} />
            <h2>{pet.nombre}</h2>
            <p>{service.nombre} · {service.duracion}</p>
            <strong>{service.precio}</strong>
            <span>{vet.nombre}</span>
          </aside>
        </div>
      ) : (
        <div className="appointment-review-layout">
          <div className="appointment-review-main">
            <section className="ui-panel appointment-review-card">
              <div className="appointment-section-heading">
                <h2>Resumen de la cita</h2>
                <button className="appointment-edit-button" onClick={() => setStep(1)} type="button">Editar selección</button>
              </div>
              <div className="appointment-details-grid">
                <div className="appointment-detail">
                  <h3><PawPrint size={16} /> Mascota</h3>
                  <div className="appointment-detail-value">
                    <PetAvatar pet={pet} size="small" />
                    <span><strong>{pet.nombre}</strong><small>{pet.especie} · {pet.peso}</small></span>
                  </div>
                </div>
                <div className="appointment-detail">
                  <h3><Clock3 size={16} /> Servicio</h3>
                  <div className="appointment-detail-value appointment-detail-copy">
                    <span><strong>{service.nombre}</strong><small>{service.categoria === "consulta" ? "Consulta General" : service.detalle} · {service.duracion}</small></span>
                  </div>
                </div>
                <div className="appointment-detail">
                  <h3><UserRound size={16} /> Veterinario</h3>
                  <div className="appointment-detail-value">
                    <span className="appointment-vet-avatar">{vet.iniciales}</span>
                    <span><strong>{vet.nombre}</strong><small>{vet.especialidad}</small></span>
                  </div>
                </div>
                <div className="appointment-detail">
                  <h3><CalendarDays size={16} /> Fecha y horario</h3>
                  <div className="appointment-detail-value appointment-detail-copy">
                    <span><strong>{dateLabel} · {time} - {endTime}</strong></span>
                  </div>
                </div>
                <div className="appointment-detail">
                  <h3><MapPin size={16} /> Consultorio</h3>
                  <div className="appointment-detail-value appointment-detail-copy">
                    <span><em>Por asignar en recepción</em></span>
                  </div>
                </div>
                <div className="appointment-detail">
                  <h3><Info size={16} /> Estado inicial</h3>
                  <StatusBadge status="PENDIENTE" />
                </div>
              </div>
            </section>

            <section className="ui-panel appointment-notes-card">
              <h2>Notas para el veterinario <span>(opcional)</span></h2>
              <textarea
                maxLength={500}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Agrega información importante que el veterinario deba conocer..."
                value={notes}
              />
              <div className="appointment-notes-footer">
                <span>Esta información se guardará en tu cita para que el médico la revise antes de atenderte.</span>
                <small>{notes.length} / 500</small>
              </div>
            </section>
          </div>

          <aside className="ui-panel appointment-confirm-card">
            <h2>Confirmación y costo estimado</h2>
            <div className="appointment-cost-service">
              <strong>{service.nombre} ({service.duracion})</strong>
              <b>{service.precio}</b>
              <small>Tarifa aplicada: {pet.especie} · {pet.peso}</small>
            </div>
            <div className="appointment-cost-total"><span>Costo estimado</span><strong>{service.precio}</strong></div>
            <div className="appointment-payment-note">
              <Info size={16} />
              <p>El cobro se realiza en recepción al finalizar la consulta. El monto final puede ajustarse si se requieren insumos o medicamentos adicionales.</p>
            </div>
            <div className="appointment-reminder-note">
              <Bell size={16} />
              <p>Recibirás confirmación y un recordatorio automático 24 horas antes de tu cita.</p>
            </div>
            <div className="appointment-review-actions">
              <button className="secondary-button" onClick={() => setStep(1)} type="button"><ArrowLeft size={14} /> Anterior</button>
              <button className="primary-button" onClick={() => setSubmitted(true)} type="button">Confirmar cita</button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
