
import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import TiendaCabecera from '../productos/TiendaCabecera.jsx'

import {
  obtenerHistorialChat,
  enviarMensajeChat,
  limpiarHistorialChat
} from './SoporteStore.js'

import '../styles/Tienda.css'
import './Soporte.css'

const CONSULTAS_RAPIDAS = [
  '¿Cuáles métodos de pago aceptan?',
  '¿Cómo puedo obtener mi factura?',
  '¿Qué sucede si mi pago falla?',
  '¿Cómo modifico mi carrito?',
  '¿Cómo puedo enviar una sugerencia?'
]

export default function ChatPage({
  onVolver,
  onAbrirFAQ
}) {
  const { usuario, registrarActividad } = useAuth()

  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [confirmarLimpieza, setConfirmarLimpieza] = useState(false)
  const [mensajes, setMensajes] = useState([])

  const contenedorChat = useRef(null)
  const campoMensaje = useRef(null)

  useEffect(() => {
    setMensajes(
      usuario?.id
        ? obtenerHistorialChat(usuario.id)
        : []
    )

    setMensaje('')
    setError('')
    setConfirmacion('')
    setConfirmarLimpieza(false)
  }, [usuario?.id])

  useEffect(() => {
    if (contenedorChat.current) {
      contenedorChat.current.scrollTop =
        contenedorChat.current.scrollHeight
    }
  }, [mensajes])

  function procesarMensaje(texto) {
    setError('')
    setConfirmacion('')

    const resultado = enviarMensajeChat(
      usuario,
      texto
    )

    if (!resultado.ok) {
      setError(resultado.mensaje)
      return
    }

    setMensajes(resultado.mensajes)
    setMensaje('')

    if (typeof registrarActividad === 'function') {
      registrarActividad({
        actor: usuario,
        tipo: 'soporte',
        accion: 'Consulta realizada en chat',
        detalle: 'Mensaje enviado al soporte virtual'
      })
    }

    campoMensaje.current?.focus()
  }

  function enviarFormulario(evento) {
    evento.preventDefault()

    if (!mensaje.trim()) {
      return
    }

    procesarMensaje(mensaje)
  }

  function eliminarConversacion() {
    setError('')
    setConfirmacion('')

    const resultado = limpiarHistorialChat(usuario)

    if (!resultado.ok) {
      setError(resultado.mensaje)
      setConfirmarLimpieza(false)
      return
    }

    setMensajes([])
    setMensaje('')
    setConfirmarLimpieza(false)
    setConfirmacion(resultado.mensaje)

    if (typeof registrarActividad === 'function') {
      registrarActividad({
        actor: usuario,
        tipo: 'soporte',
        accion: 'Historial de chat eliminado',
        detalle: 'El cliente eliminó su conversación'
      })
    }

    campoMensaje.current?.focus()
  }

  function formatearHora(fecha) {
    return new Date(fecha).toLocaleTimeString('es-CR', {
      timeZone: 'America/Costa_Rica',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  function formatearFecha(fecha) {
    return new Date(fecha).toLocaleDateString('es-CR', {
      timeZone: 'America/Costa_Rica',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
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
              para utilizar el chat de soporte.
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
            Estamos para ayudarte
          </span>

          <h1>Chat de soporte</h1>

          <p>
            Consultá tus dudas sobre compras, pagos,
            facturación y servicios de Bellas Boutique.
          </p>
        </header>

        <div className="p3-chat-grid">
          <section
            className="p3-chat-panel"
            aria-label="Chat de soporte virtual"
          >
            <header className="p3-chat-header">
              <div className="p3-chat-avatar">
                BB
              </div>

              <div className="p3-chat-identidad">
                <h2>Soporte Bellas Boutique</h2>

                <div className="p3-chat-disponibilidad">
                  <span
                    className="p3-chat-punto"
                    aria-hidden="true"
                  />

                  <span>Asistente virtual disponible</span>
                </div>
              </div>

              <button
                type="button"
                className="p3-chat-limpiar"
                disabled={mensajes.length === 0}
                onClick={() => {
                  setConfirmarLimpieza(true)
                  setConfirmacion('')
                }}
              >
                Limpiar chat
              </button>
            </header>

            <div className="p3-chat-aviso">
              Este chat utiliza respuestas automáticas
              simuladas. No estás conversando con un
              agente humano.
            </div>

            {confirmarLimpieza && (
              <section className="p3-chat-confirmacion">
                <strong>¿Eliminar la conversación?</strong>

                <p>
                  Se eliminará todo tu historial de
                  mensajes. Esta acción no se puede deshacer.
                </p>

                <div className="p3-soporte-acciones">
                  <button
                    type="button"
                    className="p3-soporte-btn-secundario"
                    onClick={() =>
                      setConfirmarLimpieza(false)
                    }
                  >
                    Cancelar
                  </button>

                  <button
                    type="button"
                    className="p3-chat-btn-eliminar"
                    onClick={eliminarConversacion}
                  >
                    Eliminar historial
                  </button>
                </div>
              </section>
            )}

            <div
              className="p3-chat-mensajes"
              ref={contenedorChat}
              role="log"
              aria-label="Conversación"
              aria-live="polite"
              aria-relevant="additions"
            >
              <div className="p3-chat-bienvenida">
                <div className="p3-chat-bienvenida-avatar">
                  BB
                </div>

                <h3>¡Hola, {usuario.nombre || 'cliente'}!</h3>

                <p>
                  Bienvenido al soporte virtual de
                  Bellas Boutique.
                </p>

                <span>¿En qué podemos ayudarte hoy?</span>
              </div>

              {mensajes.map((item, indice) => {
                const esCliente =
                  item.emisor === 'cliente'

                const fechaActual =
                  formatearFecha(item.fecha)

                const fechaAnterior = indice > 0
                  ? formatearFecha(
                      mensajes[indice - 1].fecha
                    )
                  : ''

                const mostrarFecha =
                  fechaActual !== fechaAnterior

                return (
                  <div
                    key={item.id}
                    className="p3-chat-grupo"
                  >
                    {mostrarFecha && (
                      <div className="p3-chat-fecha">
                        <span>{fechaActual}</span>
                      </div>
                    )}

                    <article
                      className={`p3-chat-mensaje ${
                        esCliente
                          ? 'cliente'
                          : 'soporte'
                      }`}
                    >
                      {!esCliente && (
                        <div
                          className="p3-chat-mensaje-avatar"
                          aria-hidden="true"
                        >
                          BB
                        </div>
                      )}

                      <div className="p3-chat-burbuja">
                        <strong>
                          {esCliente
                            ? 'Vos'
                            : 'Soporte Bellas Boutique'}
                        </strong>

                        <p>{item.contenido}</p>

                        <time dateTime={item.fecha}>
                          {formatearHora(item.fecha)}
                        </time>
                      </div>
                    </article>
                  </div>
                )
              })}
            </div>

            {error && (
              <div
                className="p3-soporte-error p3-chat-notificacion"
                role="alert"
              >
                {error}
              </div>
            )}

            {confirmacion && (
              <div
                className="p3-soporte-exito p3-chat-notificacion"
                role="status"
              >
                {confirmacion}
              </div>
            )}

            <form
              className="p3-chat-formulario"
              onSubmit={enviarFormulario}
            >
              <label htmlFor="chat-mensaje">
                Escribí tu mensaje
              </label>

              <div className="p3-chat-entrada">
                <input
                  id="chat-mensaje"
                  ref={campoMensaje}
                  type="text"
                  placeholder="¿En qué podemos ayudarte?"
                  value={mensaje}
                  maxLength={500}
                  autoComplete="off"
                  required
                  aria-describedby="chat-contador"
                  onChange={evento => {
                    setMensaje(evento.target.value)
                    setError('')
                    setConfirmacion('')
                  }}
                />

                <button
                  type="submit"
                  className="p3-soporte-btn"
                  disabled={!mensaje.trim()}
                >
                  Enviar
                </button>
              </div>

              <small
                id="chat-contador"
                className="p3-soporte-contador"
              >
                {mensaje.length}/500 caracteres
              </small>
            </form>
          </section>

          <aside className="p3-chat-lateral">
            <section className="p3-soporte-panel">
              <h2>Consultas rápidas</h2>

              <p className="p3-soporte-descripcion">
                Seleccioná una pregunta para recibir
                una respuesta automática.
              </p>

              <div className="p3-chat-consultas">
                {CONSULTAS_RAPIDAS.map(consulta => (
                  <button
                    type="button"
                    key={consulta}
                    className="p3-chat-consulta"
                    onClick={() =>
                      procesarMensaje(consulta)
                    }
                  >
                    <span>{consulta}</span>

                    <span aria-hidden="true">
                      →
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="p3-soporte-panel">
              <h2>Preguntas frecuentes</h2>

              <p className="p3-soporte-descripcion">
                También podés consultar nuestro centro
                de ayuda para encontrar información
                sobre la tienda.
              </p>

              <button
                type="button"
                className="p3-soporte-btn-secundario"
                onClick={onAbrirFAQ}
                disabled={!onAbrirFAQ}
              >
                Consultar preguntas frecuentes
              </button>
            </section>

            <section className="p3-soporte-panel">
              <h2>Privacidad</h2>

              <p className="p3-soporte-descripcion">
                Tu conversación se guarda localmente
                en este navegador. Evitá compartir
                contraseñas, números de tarjetas o
                información bancaria.
              </p>
            </section>
          </aside>
        </div>
      </section>
    </main>
  )
}
