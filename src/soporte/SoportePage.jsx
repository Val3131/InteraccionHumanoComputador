
import { useAuth } from '../context/AuthContext'
import TiendaCabecera from '../productos/TiendaCabecera.jsx'

import {
  obtenerSugerenciasUsuario,
  obtenerEncuestasUsuario,
  obtenerHistorialChat
} from './SoporteStore.js'

import '../styles/Tienda.css'
import './Soporte.css'

function IconoSoporte({ tipo }) {
  const propiedades = {
    width: 32,
    height: 32,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true
  }

  if (tipo === 'faq') {
    return (
      <svg {...propiedades}>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4" />
        <path d="M12 17h.01" />
      </svg>
    )
  }

  if (tipo === 'sugerencias') {
    return (
      <svg {...propiedades}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z" />
        <path d="m14 6 3 3" />
      </svg>
    )
  }

  if (tipo === 'encuesta') {
    return (
      <svg {...propiedades}>
        <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z" />
      </svg>
    )
  }

  if (tipo === 'chat') {
    return (
      <svg {...propiedades}>
        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8Z" />
        <path d="M8 12h.01M12 12h.01M16 12h.01" />
      </svg>
    )
  }

  return null
}

export default function SoportePage({
  onVolver,
  onAbrirFAQ,
  onAbrirSugerencias,
  onAbrirEncuesta,
  onAbrirChat
}) {
  const { usuario } = useAuth()

  if (usuario?.rol !== 'cliente') {
    return (
      <main className="p3-soporte-page">
        <section className="p3-soporte">
          <div className="p3-soporte-vacio">
            <h1>Acceso restringido</h1>

            <p>
              Debés iniciar sesión como cliente
              para acceder al centro de ayuda.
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

  const sugerencias = obtenerSugerenciasUsuario(
    usuario.id
  )

  const encuestas = obtenerEncuestasUsuario(
    usuario.id
  )

  const mensajes = obtenerHistorialChat(
    usuario.id
  )

  const consultasRealizadas = mensajes.filter(
    mensaje => mensaje.emisor === 'cliente'
  ).length

  const opciones = [
    {
      id: 'faq',
      titulo: 'Preguntas frecuentes',
      descripcion:
        'Encontrá respuestas a las consultas más comunes sobre compras, pagos, productos y facturación.',
      boton: 'Consultar preguntas',
      accion: onAbrirFAQ
    },
    {
      id: 'sugerencias',
      titulo: 'Buzón de sugerencias',
      descripcion:
        'Compartí tus ideas, recomendaciones y comentarios para ayudarnos a mejorar nuestros servicios.',
      boton: 'Enviar sugerencia',
      accion: onAbrirSugerencias
    },
    {
      id: 'encuesta',
      titulo: 'Encuesta de satisfacción',
      descripcion:
        'Calificá tu experiencia de compra del 1 al 5 y contanos cómo podemos mejorar.',
      boton: 'Completar encuesta',
      accion: onAbrirEncuesta
    },
    {
      id: 'chat',
      titulo: 'Chat de soporte',
      descripcion:
        'Conversá con nuestro asistente virtual simulado y recibí respuestas automáticas a tus consultas.',
      boton: 'Iniciar chat',
      accion: onAbrirChat
    }
  ]

  return (
    <main className="p3-soporte-page">
      <TiendaCabecera
        onVolver={onVolver}
        textoVolver="Volver a la tienda"
      />

      <section className="p3-soporte">
        <header className="p3-soporte-hero">
          <span className="p3-soporte-etiqueta">
            Atención al cliente
          </span>

          <h1>Centro de ayuda</h1>

          <p>
            Hola, {usuario.nombre || 'cliente'}.
            Estamos para ayudarte a disfrutar
            de una mejor experiencia en Bellas Boutique.
          </p>
        </header>

        <section className="p3-soporte-servicios">
          <div className="p3-soporte-seccion-header">
            <h2>¿Cómo podemos ayudarte?</h2>

            <p>
              Seleccioná el servicio que necesitás.
            </p>
          </div>

          <div className="p3-soporte-opciones">
            {opciones.map(opcion => (
              <article
                key={opcion.id}
                className="p3-soporte-opcion"
              >
                <div className="p3-soporte-opcion-icono">
                  <IconoSoporte tipo={opcion.id} />
                </div>

                <h3>{opcion.titulo}</h3>

                <p>{opcion.descripcion}</p>

                <button
                  type="button"
                  className="p3-soporte-btn"
                  onClick={opcion.accion}
                  disabled={!opcion.accion}
                >
                  {opcion.boton}

                  <span aria-hidden="true">
                    →
                  </span>
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="p3-soporte-panel">
          <h2>Mi actividad de soporte</h2>

          <p className="p3-soporte-descripcion">
            Consultá un resumen de tus interacciones
            con nuestro centro de ayuda.
          </p>

          <div className="p3-soporte-estadisticas">
            <article className="p3-soporte-estadistica">
              <div className="p3-soporte-estadistica-icono">
                <IconoSoporte tipo="sugerencias" />
              </div>

              <strong>{sugerencias.length}</strong>

              <span>Sugerencias enviadas</span>

              <button
                type="button"
                className="p3-soporte-enlace"
                onClick={onAbrirSugerencias}
                disabled={!onAbrirSugerencias}
              >
                Ver sugerencias
              </button>
            </article>

            <article className="p3-soporte-estadistica">
              <div className="p3-soporte-estadistica-icono">
                <IconoSoporte tipo="encuesta" />
              </div>

              <strong>{encuestas.length}</strong>

              <span>Encuestas completadas</span>

              <button
                type="button"
                className="p3-soporte-enlace"
                onClick={onAbrirEncuesta}
                disabled={!onAbrirEncuesta}
              >
                Ver evaluaciones
              </button>
            </article>

            <article className="p3-soporte-estadistica">
              <div className="p3-soporte-estadistica-icono">
                <IconoSoporte tipo="chat" />
              </div>

              <strong>{consultasRealizadas}</strong>

              <span>Consultas en el historial</span>

              <button
                type="button"
                className="p3-soporte-enlace"
                onClick={onAbrirChat}
                disabled={!onAbrirChat}
              >
                Ver conversación
              </button>
            </article>
          </div>
        </section>

        <section className="p3-soporte-contacto">
          <div>
            <h2>Tu experiencia es nuestra prioridad</h2>

            <p>
              Trabajamos para ofrecerte una experiencia
              de compra sencilla, accesible y agradable.
              Gracias por formar parte de Bellas Boutique.
            </p>
          </div>

          <button
            type="button"
            className="p3-soporte-btn-secundario"
            onClick={onVolver}
          >
            Continuar comprando
          </button>
        </section>
      </section>
    </main>
  )
}
