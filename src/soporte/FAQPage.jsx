
import { useState } from 'react'
import TiendaCabecera from '../productos/TiendaCabecera.jsx'

import {
  obtenerCategoriasFAQ,
  buscarPreguntas
} from './SoporteStore.js'

import '../styles/Tienda.css'
import './Soporte.css'

export default function FAQPage({
  onVolver,
  onAbrirChat
}) {
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('Todas')
  const [preguntaAbierta, setPreguntaAbierta] = useState(null)

  const categorias = obtenerCategoriasFAQ()

  const preguntas = buscarPreguntas(
    busqueda,
    categoria
  )

  function alternarPregunta(id) {
    setPreguntaAbierta(anterior =>
      anterior === id ? null : id
    )
  }

  function cambiarCategoria(valor) {
    setCategoria(valor)
    setPreguntaAbierta(null)
  }

  function limpiarFiltros() {
    setBusqueda('')
    setCategoria('Todas')
    setPreguntaAbierta(null)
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
            Centro de ayuda
          </span>

          <h1>Preguntas frecuentes</h1>

          <p>
            Encontrá respuestas a las consultas más comunes
            sobre tu experiencia en Bellas Boutique.
          </p>

          <div className="p3-faq-buscador">
            <label htmlFor="faq-busqueda">
              ¿En qué podemos ayudarte?
            </label>

            <input
              id="faq-busqueda"
              type="search"
              placeholder="Buscá una pregunta..."
              value={busqueda}
              onChange={evento => {
                setBusqueda(evento.target.value)
                setPreguntaAbierta(null)
              }}
            />
          </div>
        </header>

        <section className="p3-faq-contenido">
          <div className="p3-faq-categorias">
            {categorias.map(item => (
              <button
                type="button"
                key={item}
                className={`p3-faq-categoria ${
                  categoria === item ? 'activo' : ''
                }`}
                aria-pressed={categoria === item}
                onClick={() => cambiarCategoria(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="p3-faq-resultados">
            <h2>Consultas frecuentes</h2>

            <span role="status">
              {preguntas.length}{' '}
              {preguntas.length === 1
                ? 'pregunta encontrada'
                : 'preguntas encontradas'}
            </span>
          </div>

          {preguntas.length === 0 ? (
            <div className="p3-soporte-vacio">
              <h3>No encontramos resultados</h3>

              <p>
                Intentá utilizar otras palabras o
                seleccionar una categoría diferente.
              </p>

              <button
                type="button"
                className="p3-soporte-btn-secundario"
                onClick={limpiarFiltros}
              >
                Limpiar búsqueda
              </button>
            </div>
          ) : (
            <div className="p3-faq-lista">
              {preguntas.map(pregunta => {
                const abierta =
                  preguntaAbierta === pregunta.id

                return (
                  <article
                    key={pregunta.id}
                    className={`p3-faq-item ${
                      abierta ? 'abierto' : ''
                    }`}
                  >
                    <h3>
                      <button
                        id={`faq-pregunta-${pregunta.id}`}
                        type="button"
                        className="p3-faq-pregunta"
                        aria-expanded={abierta}
                        aria-controls={`faq-respuesta-${pregunta.id}`}
                        onClick={() =>
                          alternarPregunta(pregunta.id)
                        }
                      >
                        <span className="p3-faq-pregunta-texto">
                          <small>
                            {pregunta.categoria}
                          </small>

                          <strong>
                            {pregunta.pregunta}
                          </strong>
                        </span>

                        <span
                          className="p3-faq-icono"
                          aria-hidden="true"
                        >
                          {abierta ? '−' : '+'}
                        </span>
                      </button>
                    </h3>

                    <div
                      id={`faq-respuesta-${pregunta.id}`}
                      className="p3-faq-respuesta"
                      role="region"
                      aria-labelledby={`faq-pregunta-${pregunta.id}`}
                      hidden={!abierta}
                    >
                      <p>{pregunta.respuesta}</p>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <section className="p3-soporte-contacto">
          <div>
            <h2>¿Necesitás más ayuda?</h2>

            <p>
              Si no encontraste la respuesta que buscabas,
              podés consultar nuestro chat de soporte virtual.
            </p>
          </div>

          <button
            type="button"
            className="p3-soporte-btn"
            onClick={onAbrirChat}
            disabled={!onAbrirChat}
          >
            Iniciar chat
          </button>
        </section>
      </section>
    </main>
  )
}
