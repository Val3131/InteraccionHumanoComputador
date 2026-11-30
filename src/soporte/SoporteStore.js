
const CLAVE_SUGERENCIAS = 'bb_sugerencias_persona3'
const CLAVE_ENCUESTAS = 'bb_encuestas_persona3'
const CLAVE_CHAT = 'bb_chat_persona3'

export const PREGUNTAS_FRECUENTES = [
  {
    id: 1,
    categoria: 'Compras',
    pregunta: '¿Cómo puedo realizar una compra?',
    respuesta:
      'Ingresá al catálogo, seleccioná los productos que deseás comprar, agregalos al carrito y continuá con el proceso de pago.'
  },
  {
    id: 2,
    categoria: 'Pagos',
    pregunta: '¿Cuáles métodos de pago están disponibles?',
    respuesta:
      'Podés realizar pagos mediante tarjeta, SINPE o transferencia bancaria. Los pagos de esta plataforma son simulados.'
  },
  {
    id: 3,
    categoria: 'Pagos',
    pregunta: '¿Qué sucede si mi pago falla?',
    respuesta:
      'Si el pago falla, podés intentarlo nuevamente o seleccionar otro método de pago. Los productos permanecerán en tu carrito.'
  },
  {
    id: 4,
    categoria: 'Pagos',
    pregunta: '¿Qué significa que mi pago está pendiente?',
    respuesta:
      'Significa que el pago todavía no ha sido confirmado. No se generará una factura hasta que exista un pago exitoso.'
  },
  {
    id: 5,
    categoria: 'Facturación',
    pregunta: '¿Cómo puedo obtener mi factura?',
    respuesta:
      'Después de completar un pago exitoso, podrás consultar tu factura digital, imprimirla o guardarla como PDF.'
  },
  {
    id: 6,
    categoria: 'Productos',
    pregunta: '¿Cómo sé si un producto está disponible?',
    respuesta:
      'En el catálogo podrás consultar la disponibilidad de los productos. El sistema verifica las existencias antes de confirmar una compra.'
  },
  {
    id: 7,
    categoria: 'Carrito',
    pregunta: '¿Puedo modificar los productos de mi carrito?',
    respuesta:
      'Sí. Podés cambiar las cantidades, eliminar productos o vaciar el carrito antes de realizar el pago.'
  },
  {
    id: 8,
    categoria: 'Soporte',
    pregunta: '¿Cómo puedo enviar una sugerencia?',
    respuesta:
      'Ingresá a la sección de soporte y completá el formulario de sugerencias. Tu mensaje quedará registrado en el sistema.'
  },
  {
    id: 9,
    categoria: 'Soporte',
    pregunta: '¿Cómo puedo contactar con soporte?',
    respuesta:
      'Podés utilizar el chat de soporte simulado para consultar información sobre compras, pagos, productos y facturación.'
  },
  {
    id: 10,
    categoria: 'Facturación',
    pregunta: '¿Recibiré una confirmación de mi compra?',
    respuesta:
      'El sistema permite simular el envío de una confirmación de compra al correo registrado en tu cuenta.'
  }
]

function leerRegistros(clave) {
  try {
    const registros = JSON.parse(
      localStorage.getItem(clave) || '[]'
    )

    return Array.isArray(registros) ? registros : []
  } catch {
    return []
  }
}

function guardarRegistros(clave, registros) {
  try {
    localStorage.setItem(
      clave,
      JSON.stringify(registros)
    )

    return true
  } catch {
    return false
  }
}

function normalizarTexto(texto = '') {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function clienteValido(usuario) {
  return Boolean(
    usuario?.id && usuario.rol === 'cliente'
  )
}

export function obtenerCategoriasFAQ() {
  return [
    'Todas',
    ...new Set(
      PREGUNTAS_FRECUENTES.map(
        pregunta => pregunta.categoria
      )
    )
  ]
}

export function buscarPreguntas(
  busqueda = '',
  categoria = 'Todas'
) {
  const texto = normalizarTexto(busqueda)

  return PREGUNTAS_FRECUENTES.filter(pregunta => {
    const coincideCategoria =
      categoria === 'Todas' ||
      pregunta.categoria === categoria

    const coincideBusqueda = [
      pregunta.pregunta,
      pregunta.respuesta,
      pregunta.categoria
    ].some(valor =>
      normalizarTexto(valor).includes(texto)
    )

    return coincideCategoria && coincideBusqueda
  })
}

export function obtenerSugerencias() {
  return leerRegistros(CLAVE_SUGERENCIAS)
    .sort(
      (a, b) => new Date(b.fecha) - new Date(a.fecha)
    )
}

export function obtenerSugerenciasUsuario(usuarioId) {
  return obtenerSugerencias().filter(
    sugerencia => sugerencia.usuarioId === usuarioId
  )
}

export function registrarSugerencia(
  usuario,
  asunto,
  mensaje
) {
  if (!clienteValido(usuario)) {
    return {
      ok: false,
      mensaje: 'Debés iniciar sesión como cliente.'
    }
  }

  const asuntoLimpio = String(asunto || '').trim()
  const mensajeLimpio = String(mensaje || '').trim()

  if (
    asuntoLimpio.length < 3 ||
    asuntoLimpio.length > 100
  ) {
    return {
      ok: false,
      mensaje: 'El asunto debe contener entre 3 y 100 caracteres.'
    }
  }

  if (
    mensajeLimpio.length < 10 ||
    mensajeLimpio.length > 1000
  ) {
    return {
      ok: false,
      mensaje: 'La sugerencia debe contener entre 10 y 1000 caracteres.'
    }
  }

  const sugerencia = {
    id: crypto.randomUUID(),
    usuarioId: usuario.id,
    cliente: usuario.nombre,
    correo: usuario.correo,
    asunto: asuntoLimpio,
    mensaje: mensajeLimpio,
    fecha: new Date().toISOString(),
    estado: 'Recibida'
  }

  const sugerencias = obtenerSugerencias()

  const guardado = guardarRegistros(
    CLAVE_SUGERENCIAS,
    [...sugerencias, sugerencia]
  )

  if (!guardado) {
    return {
      ok: false,
      mensaje: 'No se pudo guardar la sugerencia.'
    }
  }

  return {
    ok: true,
    mensaje: 'Tu sugerencia fue registrada correctamente.',
    sugerencia
  }
}

export function obtenerEncuestas() {
  return leerRegistros(CLAVE_ENCUESTAS)
    .sort(
      (a, b) => new Date(b.fecha) - new Date(a.fecha)
    )
}

export function obtenerEncuestasUsuario(usuarioId) {
  return obtenerEncuestas().filter(
    encuesta => encuesta.usuarioId === usuarioId
  )
}

export function registrarEncuesta(
  usuario,
  calificacion,
  comentario = ''
) {
  if (!clienteValido(usuario)) {
    return {
      ok: false,
      mensaje: 'Debés iniciar sesión como cliente.'
    }
  }

  const puntuacion = Number(calificacion)
  const comentarioLimpio = String(comentario).trim()

  if (
    !Number.isInteger(puntuacion) ||
    puntuacion < 1 ||
    puntuacion > 5
  ) {
    return {
      ok: false,
      mensaje: 'Seleccioná una calificación del 1 al 5.'
    }
  }

  if (comentarioLimpio.length > 500) {
    return {
      ok: false,
      mensaje: 'El comentario no puede superar los 500 caracteres.'
    }
  }

  const encuesta = {
    id: crypto.randomUUID(),
    usuarioId: usuario.id,
    cliente: usuario.nombre,
    calificacion: puntuacion,
    comentario: comentarioLimpio,
    fecha: new Date().toISOString()
  }

  const encuestas = obtenerEncuestas()

  const guardado = guardarRegistros(
    CLAVE_ENCUESTAS,
    [...encuestas, encuesta]
  )

  if (!guardado) {
    return {
      ok: false,
      mensaje: 'No se pudo guardar la encuesta.'
    }
  }

  return {
    ok: true,
    mensaje: 'Gracias por compartir tu experiencia.',
    encuesta
  }
}

export function obtenerResumenSatisfaccion() {
  const encuestas = obtenerEncuestas()

  const suma = encuestas.reduce(
    (total, encuesta) =>
      total + encuesta.calificacion,
    0
  )

  const promedio = encuestas.length
    ? Math.round(suma / encuestas.length * 100) / 100
    : 0

  const distribucion = [1, 2, 3, 4, 5].map(
    calificacion => ({
      calificacion,
      cantidad: encuestas.filter(
        encuesta =>
          encuesta.calificacion === calificacion
      ).length
    })
  )

  return {
    totalEncuestas: encuestas.length,
    promedio,
    distribucion
  }
}

export function obtenerHistorialChat(usuarioId) {
  return leerRegistros(CLAVE_CHAT)
    .filter(
      mensaje => mensaje.usuarioId === usuarioId
    )
    .sort(
      (a, b) => new Date(a.fecha) - new Date(b.fecha)
    )
}

function generarRespuestaChat(mensaje) {
  const texto = normalizarTexto(mensaje)

  if (/\b(hola|buenas|saludos)\b/.test(texto)) {
    return '¡Hola! Bienvenido al soporte virtual de Bellas Boutique. ¿En qué podemos ayudarte?'
  }

  if (
    /factura|facturacion|pdf|comprobante/.test(texto)
  ) {
    return 'Podés consultar tu factura digital después de realizar un pago exitoso. También podés imprimirla o guardarla como PDF.'
  }

  if (
    /fallido|rechazado|fallo|error de pago/.test(texto)
  ) {
    return 'Si tu pago fue rechazado, revisá el carrito e intentá nuevamente con el mismo método u otro disponible.'
  }

  if (/pendiente/.test(texto)) {
    return 'Un pago pendiente todavía no ha sido confirmado. La factura se genera únicamente cuando el pago es exitoso.'
  }

  if (
    /pago|tarjeta|sinpe|transferencia/.test(texto)
  ) {
    return 'Aceptamos pagos simulados mediante tarjeta, SINPE y transferencia bancaria.'
  }

  if (
    /stock|existencia|disponible|agotado/.test(texto)
  ) {
    return 'Podés consultar la disponibilidad de los productos en nuestro catálogo. Las existencias se verifican antes de confirmar la compra.'
  }

  if (/carrito|cantidad|eliminar/.test(texto)) {
    return 'Desde tu carrito podés modificar cantidades, eliminar productos o continuar con el pago.'
  }

  if (/correo|confirmacion|email/.test(texto)) {
    return 'La confirmación de compra puede simularse utilizando el correo electrónico registrado en tu cuenta.'
  }

  if (/envio|entrega|direccion/.test(texto)) {
    return 'La dirección de entrega registrada en tu cuenta se incluye en la factura digital de tu compra.'
  }

  if (/sugerencia|queja|reclamo/.test(texto)) {
    return 'Podés utilizar nuestro formulario de sugerencias para registrar tus comentarios o inquietudes.'
  }

  if (/encuesta|calificacion|satisfaccion/.test(texto)) {
    return 'En la encuesta de satisfacción podés calificar tu experiencia del 1 al 5 y agregar un comentario opcional.'
  }

  if (/gracias/.test(texto)) {
    return 'Gracias por comunicarte con Bellas Boutique. Estamos para ayudarte.'
  }

  if (/adios|hasta luego/.test(texto)) {
    return 'Gracias por visitarnos. Esperamos atenderte nuevamente.'
  }

  return 'No pude identificar tu consulta. Podés preguntarme sobre pagos, facturas, productos, carrito o sugerencias. También podés consultar las preguntas frecuentes.'
}

export function enviarMensajeChat(usuario, mensaje) {
  if (!clienteValido(usuario)) {
    return {
      ok: false,
      mensaje: 'Debés iniciar sesión como cliente.'
    }
  }

  const texto = String(mensaje || '').trim()

  if (!texto || texto.length > 500) {
    return {
      ok: false,
      mensaje: 'El mensaje debe contener entre 1 y 500 caracteres.'
    }
  }

  const fecha = new Date().toISOString()

  const mensajeCliente = {
    id: crypto.randomUUID(),
    usuarioId: usuario.id,
    emisor: 'cliente',
    contenido: texto,
    fecha
  }

  const mensajeSoporte = {
    id: crypto.randomUUID(),
    usuarioId: usuario.id,
    emisor: 'soporte',
    contenido: generarRespuestaChat(texto),
    fecha
  }

  const historial = leerRegistros(CLAVE_CHAT)

  const guardado = guardarRegistros(
    CLAVE_CHAT,
    [
      ...historial,
      mensajeCliente,
      mensajeSoporte
    ]
  )

  if (!guardado) {
    return {
      ok: false,
      mensaje: 'No se pudo guardar la conversación.'
    }
  }

  return {
    ok: true,
    mensajes: obtenerHistorialChat(usuario.id)
  }
}

export function limpiarHistorialChat(usuario) {
  if (!clienteValido(usuario)) {
    return {
      ok: false,
      mensaje: 'Debés iniciar sesión como cliente.'
    }
  }

  const historial = leerRegistros(CLAVE_CHAT)

  const registrosRestantes = historial.filter(
    mensaje => mensaje.usuarioId !== usuario.id
  )

  const guardado = guardarRegistros(
    CLAVE_CHAT,
    registrosRestantes
  )

  return {
    ok: guardado,
    mensaje: guardado
      ? 'Conversación eliminada correctamente.'
      : 'No se pudo eliminar la conversación.'
  }
}
