
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useCarrito } from '../carrito/CarritoStore.js'
import TiendaCabecera from '../productos/TiendaCabecera.jsx'

import {
  generarFactura,
  simularCorreoConfirmacion
} from '../facturacion/FacturaStore.js'

import {
  calcularTotales,
  METODOS,
  ESTADOS,
  procesarPago
} from './PagoStore.js'

import '../styles/Tienda.css'
import './Pago.css'

const moneda = monto =>
  monto.toLocaleString('es-CR', {
    style: 'currency',
    currency: 'CRC'
  })

export default function PagoPage({
  onVolver,
  onVerFactura
}) {
  const { usuario, registrarActividad } = useAuth()
  const resumen = useCarrito(usuario.id)

  const [metodo, setMetodo] = useState('Tarjeta')
  const [estado, setEstado] = useState('Exitoso')
  const [resultado, setResultado] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [factura, setFactura] = useState(null)

  const totales = calcularTotales(resumen.subtotal)

  function confirmarPago(evento) {
    evento.preventDefault()

    setMensaje('')
    setFactura(null)

    const respuesta = procesarPago(
      usuario,
      metodo,
      estado
    )

    if (!respuesta.ok) {
      setMensaje(respuesta.mensaje)
      return
    }

    setResultado(respuesta.pago)

    if (respuesta.mensaje) {
      setMensaje(respuesta.mensaje)
    }

    if (respuesta.pago.estado === 'Exitoso') {
      try {
        const facturaGenerada = generarFactura(
          respuesta.pago
        )

        if (facturaGenerada) {
          setFactura(facturaGenerada)

          const correo = simularCorreoConfirmacion(
            facturaGenerada.id
          )

          if (correo.ok) {
            setFactura(correo.factura)
          } else {
            setMensaje(
              correo.mensaje ||
              'La factura fue generada, pero no se pudo simular el correo.'
            )
          }
        } else {
          setMensaje(
            'El pago fue exitoso, pero no se pudo generar la factura.'
          )
        }
      } catch {
        setMensaje(
          'La compra fue registrada, pero ocurrió un problema con la facturación. No repitás el pago.'
        )
      }

      if (typeof registrarActividad === 'function') {
        registrarActividad({
          actor: usuario,
          tipo: 'compras',
          accion: 'Compra confirmada',
          detalle: respuesta.pago.id
        })
      }
    }
  }

  function reintentarPago() {
    setResultado(null)
    setFactura(null)
    setMensaje('')
  }

  return (
    <main className="bb-tienda">
      <TiendaCabecera
        onVolver={onVolver}
        textoVolver="Volver al carrito"
      />

      <section className="p3-pago">
        <div className="p3-pago-encabezado">
          <h1>Finalizar compra</h1>

          <p>
            Seleccioná tu método de pago preferido.
          </p>
        </div>

        {resultado ? (
          <div className="p3-pago-resultado">
            <div
              className={`p3-estado ${resultado.estado.toLowerCase()}`}
            >
              {resultado.estado === 'Exitoso'
                ? '¡Compra exitosa!'
                : `Pago ${resultado.estado.toLowerCase()}`}
            </div>

            <h2>Detalle de la transacción</h2>

            <p>
              <strong>Referencia:</strong> {resultado.id}
            </p>

            <p>
              <strong>Método de pago:</strong>{' '}
              {resultado.metodo}
            </p>

            <p>
              <strong>Fecha:</strong>{' '}
              {new Date(resultado.fecha).toLocaleString(
                'es-CR',
                {
                  timeZone: 'America/Costa_Rica'
                }
              )}
            </p>

            <p>
              <strong>Subtotal:</strong>{' '}
              {moneda(resultado.subtotal)}
            </p>

            <p>
              <strong>IVA (13%):</strong>{' '}
              {moneda(resultado.impuesto)}
            </p>

            <p>
              <strong>Total:</strong>{' '}
              {moneda(resultado.total)}
            </p>

            {resultado.estado === 'Exitoso' ? (
              <>
                <p>
                  Tu compra fue registrada correctamente.
                  Gracias por comprar en Bellas Boutique.
                </p>

                {factura && (
                  <div className="p3-pago-factura">
                    <h3>Factura digital generada</h3>

                    <p>
                      Número de factura:{' '}
                      <strong>{factura.numero}</strong>
                    </p>

                    <p>
                      Correo de confirmación:{' '}
                      {factura.correoConfirmacion?.estado ===
                      'Simulado'
                        ? 'Envío simulado correctamente'
                        : 'Pendiente'}
                    </p>

                    <button
                      type="button"
                      className="p3-btn-primario"
                      disabled={!onVerFactura}
                      onClick={() =>
                        onVerFactura(resultado.id)
                      }
                    >
                      Ver factura digital
                    </button>
                  </div>
                )}
              </>
            ) : resultado.estado === 'Fallido' ? (
              <>
                <p>
                  No se pudo completar el pago.
                  Los productos permanecen en tu carrito.
                </p>

                <button
                  type="button"
                  className="p3-btn-primario"
                  onClick={reintentarPago}
                >
                  Intentar nuevamente
                </button>
              </>
            ) : (
              <p>
                Tu pago está pendiente de confirmación.
                La factura se generará cuando el pago
                sea exitoso.
              </p>
            )}

            <button
              type="button"
              className="p3-btn-secundario"
              onClick={onVolver}
            >
              Volver al carrito
            </button>
          </div>
        ) : (
          <form
            className="p3-pago-contenido"
            onSubmit={confirmarPago}
          >
            <div className="p3-pago-metodos">
              <h2>Métodos de pago</h2>

              <fieldset className="p3-metodos-lista">
                <legend>Seleccioná una opción</legend>

                {METODOS.map(opcion => (
                  <label
                    key={opcion}
                    className={`p3-metodo ${
                      metodo === opcion
                        ? 'seleccionado'
                        : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="metodo"
                      value={opcion}
                      checked={metodo === opcion}
                      onChange={() => setMetodo(opcion)}
                    />

                    <span>{opcion}</span>
                  </label>
                ))}
              </fieldset>

              <div className="p3-metodo-detalle">
                {metodo === 'Tarjeta' && (
                  <p>
                    Realizá tu compra mediante una tarjeta
                    de crédito o débito.
                  </p>
                )}

                {metodo === 'SINPE' && (
                  <p>
                    Realizá tu pago mediante SINPE Móvil.
                  </p>
                )}

                {metodo === 'Transferencia' && (
                  <p>
                    Realizá tu pago mediante transferencia
                    bancaria.
                  </p>
                )}
              </div>

              <div className="p3-simulacion">
                <label htmlFor="estadoPago">
                  Resultado de simulación
                </label>

                <select
                  id="estadoPago"
                  value={estado}
                  onChange={evento =>
                    setEstado(evento.target.value)
                  }
                >
                  {ESTADOS.map(opcion => (
                    <option
                      key={opcion}
                      value={opcion}
                    >
                      {opcion}
                    </option>
                  ))}
                </select>

                <small>
                  Pago simulado. No se realizarán
                  cargos reales.
                </small>
              </div>
            </div>

            <div className="p3-pago-resumen">
              <h2>Resumen del pedido</h2>

              <div className="p3-pago-productos">
                {resumen.lineas.map(linea => (
                  <div
                    className="p3-pago-producto"
                    key={linea.productoId}
                  >
                    <div>
                      <strong>
                        {linea.producto?.nombre ||
                          'Producto no disponible'}
                      </strong>

                      <p>
                        Cantidad: {linea.cantidad}
                      </p>
                    </div>

                    <span>
                      {moneda(linea.subtotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p3-pago-totales">
                <div className="p3-total-fila">
                  <span>Subtotal</span>

                  <span>
                    {moneda(totales.subtotal)}
                  </span>
                </div>

                <div className="p3-total-fila">
                  <span>IVA (13%)</span>

                  <span>
                    {moneda(totales.impuesto)}
                  </span>
                </div>

                <div className="p3-total-fila p3-total-final">
                  <strong>Total</strong>

                  <strong>
                    {moneda(totales.total)}
                  </strong>
                </div>
              </div>

              <button
                type="submit"
                className="p3-btn-primario"
                disabled={!resumen.puedePagar}
              >
                Confirmar pago
              </button>

              <button
                type="button"
                className="p3-btn-secundario"
                onClick={onVolver}
              >
                Volver al carrito
              </button>

              {!resumen.puedePagar && (
                <p
                  className="p3-pago-error"
                  role="alert"
                >
                  Revisá los productos de tu carrito
                  antes de continuar.
                </p>
              )}
            </div>
          </form>
        )}

        {mensaje && (
          <p
            className="p3-pago-mensaje"
            role="alert"
          >
            {mensaje}
          </p>
        )}
      </section>
    </main>
  )
}
