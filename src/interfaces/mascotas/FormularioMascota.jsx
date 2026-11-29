import { useState } from "react";
import { ArrowUp, X } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { mascotas } from "../../data/demoData.js";
import { DemoNotice } from "../../components/InterfazUI.jsx";
import "./mascotas.css";
import MisMascotas from "./MisMascotas.jsx";

export default function FormularioMascota() {
  const { id } = useParams();
  const pet = mascotas.find((item) => item.id === id);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <>
      <MisMascotas />
      <div className="pet-modal-backdrop">
        <section
          aria-labelledby="pet-modal-title"
          aria-modal="true"
          className="pet-modal"
          role="dialog"
        >
          <header className="pet-modal-heading">
            <div>
              <h1 id="pet-modal-title">Registrar o editar mascota</h1>
              <p>Completa los datos de tu mascota.</p>
            </div>
            <Link aria-label="Cerrar formulario" className="pet-modal-close" to="/cliente/mascotas">
              <X size={17} />
            </Link>
          </header>

          <form className="pet-modal-form" onSubmit={handleSubmit}>
            <label className="pet-photo-upload">
              <span className="pet-photo-upload-icon"><ArrowUp size={18} /></span>
              <strong>Subir fotografía</strong>
              <small>JPG o PNG · máx. 5 MB</small>
              <input accept="image/*" aria-label="Subir fotografía de la mascota" type="file" />
            </label>

            <label className="pet-modal-field pet-modal-name">
              <span>Nombre</span>
              <input defaultValue={pet?.nombre} placeholder="Nombre de la mascota" required />
            </label>
            <label className="pet-modal-field pet-modal-species">
              <span>Especie</span>
              <select defaultValue={pet?.especie ?? ""} required>
                <option disabled value="">Selecciona especie</option>
                <option>Perro</option>
                <option>Gato</option>
                <option>Otra</option>
              </select>
            </label>
            <label className="pet-modal-field pet-modal-breed">
              <span>Raza</span>
              <input defaultValue={pet?.raza} placeholder="Raza o mestizo" />
            </label>
            <label className="pet-modal-field pet-modal-birth">
              <span>Fecha de nacimiento</span>
              <input type="date" />
            </label>
            <label className="pet-modal-field pet-modal-sex">
              <span>Sexo</span>
              <select defaultValue={pet?.sexo ?? ""}>
                <option value="">Selecciona</option>
                <option>Hembra</option>
                <option>Macho</option>
              </select>
            </label>
            <label className="pet-modal-field pet-modal-weight">
              <span>Peso actual (kg)</span>
              <input defaultValue={pet?.peso.replace(" kg", "")} min="0" placeholder="0.0" step="0.1" type="number" />
            </label>

            <fieldset className="pet-modal-sterilization">
              <legend>Estado de esterilización</legend>
              <label>
                <input defaultChecked={pet?.esterilizacion !== "No esterilizada"} name="esterilizacion" type="radio" />
                <span>Esterilizada</span>
              </label>
              <label>
                <input defaultChecked={pet?.esterilizacion === "No esterilizada"} name="esterilizacion" type="radio" />
                <span>No esterilizada</span>
              </label>
            </fieldset>

            <label className="pet-modal-active">
              <input defaultChecked type="checkbox" />
              <span aria-hidden="true" />
              Perfil activo
            </label>

            <div className="pet-modal-actions">
              <Link className="secondary-button" to="/cliente/mascotas">Cancelar</Link>
              <button className="primary-button" type="submit">{pet ? "Guardar cambios" : "Guardar mascota"}</button>
            </div>
          </form>

          {submitted && <DemoNotice>Formulario validado. Para guardar los cambios, conecta la API de mascotas.</DemoNotice>}
        </section>
      </div>
    </>
  );
}
