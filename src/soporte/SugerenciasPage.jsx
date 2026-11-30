
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import TiendaCabecera from '../productos/TiendaCabecera.jsx'

import {
  registrarSugerencia,
  obtenerSugerenciasUsuario
} from './SoporteStore.js'

import '../styles/Tienda.css'
import './Soporte.css'

export default function SugerenciasPage({ onVolver }) {
  const { usuario, registrarActividad } = useAuth()

  const [asunto, setAsunto] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [mostrarHistorial, setMostrarHistorial] = useState(false)

  const [historial, setHistorial] = useState(() =>
    usuario?.id
      ? obtenerSugerenciasUsuario(usuario.id)
      : []
  )

  function enviarSugerencia(evento) {
    evento.preventDefault()

    setError('')
    setConfirmacion('')

    const resultado = registrarSugerencia(
      usuario,
      asunto,
      mensaje
    )

    if (!resultado.ok) {
      setError(resultado.mensaje)
      return
    }

    setConfirmacion(resultado.mensaje)
    setAsunto('')
    setMensaje('')

    setHistorial(
      obtenerSugerenciasUsuario(usuario.id)
    )

    if (typeof registrarActividad === 'function') {
      registrarActividad({
        actor: usuario,
        tipo: 'soporte',
        accion: 'Sugerencia registrada',
        detalle: resultado.sugerencia.id
      })
    }
  }

  function limpiarFormulario() {
    setAsunto('')
    setMensaje('')
    setError('')
    setConfirmacion('')
  }

  function formatearFecha(fecha) {
    return new Date(fecha).toLocaleString('es-CR', {
      timeZone: 'America/Costa_Rica',
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  if (usuario?.rol !== 'cliente') {
    return (
      <main className="p3-soporte-page">
        <section className="p3-soporte">
          <div className="p3-soporte-vacio">
            <h1>Acceso restringido</h1>

            <p>
              Debés iniciar sesión como cliente
              para enviar sugerencias.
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
            Tu opinión nos importa
          </span>

          <h1>Enviá tus sugerencias</h1>

          <p>
            Queremos conocer tu opinión para mejorar
            continuamente tu experiencia de compra
            en Bellas Boutique.
          </p>
        </header>

        <div className="p3-sugerencias-grid">
          <section className="p3-soporte-panel">
            <h2>Nueva sugerencia</h2>

            <p className="p3-soporte-descripcion">
              Completá los siguientes campos para
              compartir tus ideas o recomendaciones.
            </p>

            <form
              className="p3-soporte-formulario"
              onSubmit={enviarSugerencia}
            >
              <div className="p3-soporte-campo">
                <label htmlFor="sugerencia-nombre">
                  Nombre del cliente
                </label>

                <input
                  id="sugerencia-nombre"
                  type="text"
                  value={usuario.nombre || ''}
                  readOnly
                />
              </div>

              <div className="p3-soporte-campo">
                <label htmlFor="sugerencia-correo">
                  Correo electrónico
                </label>

                <input
                  id="sugerencia-correo"
                  type="email"
                  value={usuario.correo || ''}
                  readOnly
                />
              </div>

              <div className="p3-soporte-campo">
                <label htmlFor="sugerencia-asunto">
                  Asunto *
                </label>

                <input
                  id="sugerencia-asunto"
                  type="text"
                  placeholder="Ejemplo: Mejoras en el catálogo"
                  value={asunto}
                  minLength={3}
                  maxLength={100}
                  required
                  aria-describedby="sugerencia-asunto-contador"
                  onChange={evento => {
                    setAsunto(evento.target.value)
                    setError('')
                    setConfirmacion('')
                  }}
                />

                <small
                  id="sugerencia-asunto-contador"
                  className="p3-soporte-contador"
                >
                  {asunto.length}/100 caracteres
                </small>
              </div>

              <div className="p3-soporte-campo">
                <label htmlFor="sugerencia-mensaje">
                  Tu sugerencia *
                </label>

                <textarea
                  id="sugerencia-mensaje"
                  placeholder="Contanos cómo podemos mejorar..."
                  value={mensaje}
                  rows={6}
                  minLength={10}
                  maxLength={1000}
                  required
                  aria-describedby="sugerencia-mensaje-contador"
                  onChange={evento => {
                    setMensaje(evento.target.value)
                    setError('')
                    setConfirmacion('')
                  }}
                />

                <small
                  id="sugerencia-mensaje-contador"
                  className="p3-soporte-contador"
                >
                  {mensaje.length}/1000 caracteres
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
                  <strong>Sugerencia enviada</strong>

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
                  disabled={
                    asunto.trim().length < 3 ||
                    mensaje.trim().length < 10
                  }
                >
                  Enviar sugerencia
                </button>
              </div>
            </form>
          </section>

          <aside className="p3-sugerencias-lateral">
            <section className="p3-soporte-panel">
              <h2>¿Qué podés sugerir?</h2>

              <p className="p3-soporte-descripcion">
                Todas tus recomendaciones son importantes
                para mejorar nuestros servicios.
              </p>

              <ul className="p3-sugerencias-temas">
                <li>Variedad de productos</li>
                <li>Diseño y navegación de la tienda</li>
                <li>Proceso de compra y pago</li>
                <li>Atención al cliente</li>
                <li>Accesibilidad de la plataforma</li>
                <li>Mejoras generales</li>
              </ul>
            </section>

            <section className="p3-soporte-panel">
              <h2>Mis sugerencias</h2>

              <div className="p3-sugerencias-indicador">
                <strong>{historial.length}</strong>

                <span>Sugerencias registradas</span>
              </div>

              <button
                type="button"
                className="p3-soporte-btn-secundario"
                aria-expanded={mostrarHistorial}
                aria-controls="sugerencias-historial"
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
          id="sugerencias-historial"
          className="p3-soporte-panel"
          hidden={!mostrarHistorial}
        >
          <h2>Historial de sugerencias</h2>

          {historial.length === 0 ? (
            <div className="p3-soporte-vacio">
              <h3>Todavía no tenés sugerencias</h3>

              <p>
                Las sugerencias que enviés aparecerán
                en esta sección.
              </p>
            </div>
          ) : (
            <div className="p3-sugerencias-historial">
              {historial.map(sugerencia => (
                <article
                  key={sugerencia.id}
                  className="p3-sugerencias-registro"
                >
                  <div className="p3-sugerencias-registro-header">
                    <div>
                      <h3>{sugerencia.asunto}</h3>

                      <small>
                        {formatearFecha(sugerencia.fecha)}
                      </small>
                    </div>

                    <span className="p3-sugerencias-estado">
                      {sugerencia.estado}
                    </span>
                  </div>

                  <p>{sugerencia.mensaje}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  )
}
