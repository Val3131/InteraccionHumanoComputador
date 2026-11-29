
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import TiendaCabecera from '../productos/TiendaCabecera.jsx'

import {
  registrarEncuesta,
  obtenerEncuestasUsuario
} from './SoporteStore.js'

import '../styles/Tienda.css'
import './Soporte.css'

const CALIFICACIONES = [
  { valor: 1, texto: 'Muy insatisfecho' },
  { valor: 2, texto: 'Insatisfecho' },
  { valor: 3, texto: 'Neutral' },
  { valor: 4, texto: 'Satisfecho' },
  { valor: 5, texto: 'Muy satisfecho' }
]

export default function EncuestaPage({ onVolver }) {
  const { usuario, registrarActividad } = useAuth()

  const [calificacion, setCalificacion] = useState(0)
  const [calificacionTemporal, setCalificacionTemporal] = useState(0)
  const [comentario, setComentario] = useState('')
  const [error, setError] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [mostrarHistorial, setMostrarHistorial] = useState(false)

  const [historial, setHistorial] = useState(() =>
    usuario?.id
      ? obtenerEncuestasUsuario(usuario.id)
      : []
  )

  const calificacionVisible =
    calificacionTemporal || calificacion

  const descripcion = CALIFICACIONES.find(
    item => item.valor === calificacionVisible
  )?.texto || 'Seleccioná una calificación'

  function seleccionarCalificacion(valor) {
    setCalificacion(valor)
    setError('')
    setConfirmacion('')
  }

  function limpiarFormulario() {
    setCalificacion(0)
    setCalificacionTemporal(0)
    setComentario('')
    setError('')
    setConfirmacion('')
  }

  function enviarEncuesta(evento) {
    evento.preventDefault()

    setError('')
    setConfirmacion('')

    const resultado = registrarEncuesta(
      usuario,
      calificacion,
      comentario
    )

    if (!resultado.ok) {
      setError(resultado.mensaje)
      return
    }

    setHistorial(
      obtenerEncuestasUsuario(usuario.id)
    )

    setCalificacion(0)
    setCalificacionTemporal(0)
    setComentario('')
    setConfirmacion(resultado.mensaje)

    if (typeof registrarActividad === 'function') {
      registrarActividad({
        actor: usuario,
        tipo: 'soporte',
        accion: 'Encuesta de satisfacción registrada',
        detalle: `${resultado.encuesta.id} - Calificación: ${resultado.encuesta.calificacion}/5`
      })
    }
  }

  function formatearFecha(fecha) {
    return new Date(fecha).toLocaleString('es-CR', {
      timeZone: 'America/Costa_Rica',
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  const promedioPersonal = historial.length
    ? (
        historial.reduce(
          (total, encuesta) =>
            total + encuesta.calificacion,
          0
        ) / historial.length
      ).toFixed(1)
    : '0.0'

  if (usuario?.rol !== 'cliente') {
    return (
      <main className="p3-soporte-page">
        <section className="p3-soporte">
          <div className="p3-soporte-vacio">
            <h1>Acceso restringido</h1>

            <p>
              Debés iniciar sesión como cliente
              para completar la encuesta.
            </p>

            <button
              type="button"
              className="p3-soporte-btn"
              onClick={onVolver}
            >
              Volver
            </button>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="p3-soporte-page">
      <TiendaCabecera
        onVolver={onVolver}
        textoVolver="Volver a soporte"
      />

      <section className="p3-soporte">
        <header className="p3-soporte-hero">
          <span className="p3-soporte-etiqueta">
            Queremos escucharte
          </span>

          <h1>Encuesta de satisfacción</h1>

          <p>
            Compartí tu experiencia con Bellas Boutique
            y ayudanos a mejorar nuestros servicios.
          </p>
        </header>

        <div className="p3-encuesta-grid">
          <section className="p3-soporte-panel">
            <h2>¿Cómo fue tu experiencia?</h2>

            <p className="p3-soporte-descripcion">
              Seleccioná una calificación del 1 al 5
              según tu nivel de satisfacción.
            </p>

            <form
              className="p3-soporte-formulario"
              onSubmit={enviarEncuesta}
            >
              <fieldset className="p3-encuesta-calificacion">
                <legend>
                  Calificación general *
                </legend>

                <div
                  className="p3-encuesta-estrellas"
                  onMouseLeave={() =>
                    setCalificacionTemporal(0)
                  }
                >
                  {CALIFICACIONES.map(item => (
                    <label
                      key={item.valor}
                      className={`p3-encuesta-estrella ${
                        item.valor <= calificacionVisible
                          ? 'activa'
                          : ''
                      }`}
                      onMouseEnter={() =>
                        setCalificacionTemporal(item.valor)
                      }
                      title={item.texto}
                    >
                      <input
                        type="radio"
                        name="calificacion"
                        value={item.valor}
                        checked={
                          calificacion === item.valor
                        }
                        onChange={() =>
                          seleccionarCalificacion(item.valor)
                        }
                        aria-label={`${item.valor} de 5: ${item.texto}`}
                        required
                      />

                      <span aria-hidden="true">
                        ★
                      </span>
                    </label>
                  ))}
                </div>

                <div className="p3-encuesta-escala">
                  <span>Muy insatisfecho</span>
                  <span>Muy satisfecho</span>
                </div>

                <div
                  className="p3-encuesta-descripcion"
                  aria-live="polite"
                >
                  {calificacionVisible > 0 && (
                    <strong>
                      {calificacionVisible}/5
                    </strong>
                  )}

                  <span>{descripcion}</span>
                </div>
              </fieldset>

              <div className="p3-soporte-campo">
                <label htmlFor="encuesta-comentario">
                  Comentario adicional (opcional)
                </label>

                <textarea
                  id="encuesta-comentario"
                  placeholder="Contanos qué te gustó o qué podríamos mejorar..."
                  rows={6}
                  maxLength={500}
                  value={comentario}
                  aria-describedby="encuesta-contador"
                  onChange={evento => {
                    setComentario(evento.target.value)
                    setError('')
                    setConfirmacion('')
                  }}
                />

                <small
                  id="encuesta-contador"
                  className="p3-soporte-contador"
                >
                  {comentario.length}/500 caracteres
                </small>
              </div>

              <p className="p3-soporte-obligatorios">
                * Campos obligatorios
              </p>

              {error && (
                <div
                  className="p3-soporte-error"
                  role="alert"
                >
                  {error}
                </div>
              )}

              {confirmacion && (
                <div
                  className="p3-soporte-exito"
                  role="status"
                >
                  <strong>Encuesta registrada</strong>

                  <p>{confirmacion}</p>
                </div>
              )}

              <div className="p3-soporte-acciones">
                <button
                  type="button"
                  className="p3-soporte-btn-secundario"
                  onClick={limpiarFormulario}
                >
                  Limpiar
                </button>

                <button
                  type="submit"
                  className="p3-soporte-btn"
                  disabled={calificacion === 0}
                >
                  Enviar encuesta
                </button>
              </div>
            </form>
          </section>

          <aside className="p3-encuesta-lateral">
            <section className="p3-soporte-panel">
              <h2>Tu opinión hace la diferencia</h2>

              <p className="p3-soporte-descripcion">
                Tus respuestas nos ayudan a identificar
                oportunidades de mejora en nuestra tienda.
              </p>

              <ul className="p3-encuesta-beneficios">
                <li>Calidad de nuestros productos</li>
                <li>Facilidad de navegación</li>
                <li>Experiencia de compra</li>
                <li>Proceso de pago</li>
                <li>Atención y soporte al cliente</li>
              </ul>
            </section>

            <section className="p3-soporte-panel">
              <h2>Mis evaluaciones</h2>

              <div className="p3-encuesta-estadisticas">
                <article>
                  <strong>{historial.length}</strong>
                  <span>Encuestas completadas</span>
                </article>

                <article>
                  <strong>
                    {historial.length
                      ? `${promedioPersonal}/5`
                      : 'Sin datos'}
                  </strong>

                  <span>Mi calificación promedio</span>
                </article>
              </div>

              <button
                type="button"
                className="p3-soporte-btn-secundario"
                aria-expanded={mostrarHistorial}
                aria-controls="encuesta-historial"
                onClick={() =>
                  setMostrarHistorial(anterior => !anterior)
                }
              >
                {mostrarHistorial
                  ? 'Ocultar historial'
                  : 'Consultar historial'}
              </button>
            </section>
          </aside>
        </div>

        <section
          id="encuesta-historial"
          className="p3-soporte-panel"
          hidden={!mostrarHistorial}
        >
          <h2>Historial de evaluaciones</h2>

          {historial.length === 0 ? (
            <div className="p3-soporte-vacio">
              <h3>Todavía no tenés evaluaciones</h3>

              <p>
                Las encuestas que completés aparecerán
                en esta sección.
              </p>
            </div>
          ) : (
            <div className="p3-encuesta-historial">
              {historial.map(encuesta => (
                <article
                  key={encuesta.id}
                  className="p3-encuesta-registro"
                >
                  <div className="p3-encuesta-registro-header">
                    <div>
                      <div
                        className="p3-encuesta-estrellas-historial"
                        role="img"
                        aria-label={`${encuesta.calificacion} de 5 estrellas`}
                      >
                        {[1, 2, 3, 4, 5].map(valor => (
                          <span
                            key={valor}
                            className={
                              valor <= encuesta.calificacion
                                ? 'activa'
                                : ''
                            }
                            aria-hidden="true"
                          >
                            ★
                          </span>
                        ))}
                      </div>

                      <strong>
                        {CALIFICACIONES.find(
                          item =>
                            item.valor === encuesta.calificacion
                        )?.texto}
                      </strong>
                    </div>

                    <small>
                      {formatearFecha(encuesta.fecha)}
                    </small>
                  </div>

                  <p>
                    {encuesta.comentario ||
                      'Sin comentario adicional.'}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  )
}
