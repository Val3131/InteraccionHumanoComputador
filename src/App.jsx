
import { useState } from "react";

import {
  AuthProvider,
  useAuth,
} from "./context/AuthContext";

import Login from "./pages/auth/Login";
import Registro from "./pages/auth/Registro";
import Recuperacion from "./pages/auth/Recuperacion";

import InicioCliente from "./pages/cliente/InicioCliente";
import InicioVendedor from "./pages/vendedor/InicioVendedor";
import InicioAdmin from "./pages/admin/InicioAdmin";

import GestionUsuarios from "./usuarios/GestionUsuarios";
import MiPerfil from "./perfil/MiPerfil";

import SessionTimeout from "./security/SessionTimeout";
import IntentosLogin from "./security/IntentosLogin";
import BitacoraActividades from "./security/BitacoraActividades";

import CatalogoPage from "./productos/CatalogoPage.jsx";
import ProductoDetallePage from "./productos/ProductoDatallePage.jsx";
import TiendaCabecera from "./productos/TiendaCabecera.jsx";
import GestionProductos from "./productos/GestionProductos.jsx";

import CarritoPage from "./carrito/CarritoPage.jsx";
import PagoPage from "./pagos/PagoPage.jsx";

import FacturaPage from "./facturacion/FacturaPage.jsx";
import {
  obtenerFacturasUsuario,
} from "./facturacion/FacturaStore.js";

import VentasPage from "./ventas/VentasPage.jsx";
import ReportesPage from "./reportes/ReportesPage.jsx";

import SoportePage from "./soporte/SoportePage.jsx";
import FAQPage from "./soporte/FAQPage.jsx";
import SugerenciasPage from "./soporte/SugerenciasPage.jsx";
import EncuestaPage from "./soporte/EncuestaPage.jsx";
import ChatPage from "./soporte/ChatPage.jsx";
import AtencionVendedor from "./soporte/AtencionVendedor.jsx";

import "./styles/Tienda.css";
import "./productos/Producto.css";

function MisCompras({
  usuario,
  onVolver,
  onVerFactura,
  onIrCatalogo,
}) {
  const facturas = obtenerFacturasUsuario(usuario.id);

  const moneda = (monto) =>
    Number(monto).toLocaleString("es-CR", {
      style: "currency",
      currency: "CRC",
    });

  return (
    <main className="bb-tienda">
      <TiendaCabecera
        onVolver={onVolver}
        textoVolver="Volver al inicio"
      />

      <section className="tienda-contenido">
        <header className="encabezado-pagina">
          <span className="etiqueta">
            Historial de compras
          </span>
          <h1>Mis compras</h1>
          <p>
            Consultá tus compras realizadas y
            descargá tus facturas digitales.
          </p>
        </header>

        {facturas.length === 0 ? (
          <div className="vacio card">
            <p>
              Todavía no tenés compras registradas.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onIrCatalogo}
            >
              Explorar catálogo
            </button>
          </div>
        ) : (
          <section className="p3-soporte">
            {facturas.map((factura) => (
              <article
                key={factura.id}
                className="p3-soporte-panel"
              >
                <h2>{factura.numero}</h2>

                <p className="p3-soporte-descripcion">
                  {new Date(
                    factura.fecha
                  ).toLocaleString("es-CR", {
                    timeZone: "America/Costa_Rica",
                  })}
                </p>

                <p>
                  <strong>Método de pago:</strong>{" "}
                  {factura.metodoPago}
                </p>

                <p>
                  <strong>Estado:</strong>{" "}
                  {factura.estadoPago}
                </p>

                <p>
                  <strong>Productos:</strong>{" "}
                  {factura.productos.reduce(
                    (total, producto) =>
                      total + Number(producto.cantidad),
                    0
                  )}
                </p>

                <p>
                  <strong>Total:</strong>{" "}
                  {moneda(factura.total)}
                </p>

                <div className="p3-soporte-acciones">
                  <button
                    type="button"
                    className="p3-soporte-btn"
                    onClick={() =>
                      onVerFactura(factura.pagoId)
                    }
                  >
                    Ver factura digital
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </section>
    </main>
  );
}

function ContenidoApp() {
  const [pantalla, setPantalla] = useState("login");
  const { usuario, iniciarDemo } = useAuth();

  if (usuario) {
    return (
      <ContenidoPrivado
        key={`${usuario.id}-${usuario.rol}`}
        usuario={usuario}
      />
    );
  }

  if (pantalla === "registro") {
    return (
      <Registro
        onVolverLogin={() => setPantalla("login")}
      />
    );
  }

  if (pantalla === "recuperacion") {
    return (
      <Recuperacion
        onVolverLogin={() => setPantalla("login")}
      />
    );
  }

  return (
    <Login
      onIrRegistro={() => setPantalla("registro")}
      onIrRecuperacion={() =>
        setPantalla("recuperacion")
      }
      onIniciarDemo={(rol) => {
        const correcto = iniciarDemo(rol);

        if (correcto) {
          setPantalla("login");
        }
      }}
    />
  );
}

function ContenidoPrivado({ usuario }) {
  const [vistaPrivada, setVistaPrivada] =
    useState("inicio");

  const [productoSeleccionado, setProductoSeleccionado] =
    useState(null);

  const [pagoSeleccionado, setPagoSeleccionado] =
    useState(null);

  const [origenFactura, setOrigenFactura] =
    useState("compras");

  function irInicio() {
    setVistaPrivada("inicio");
  }

  function irCatalogo() {
    setVistaPrivada("catalogo");
  }

  function irCarrito() {
    setVistaPrivada("carrito");
  }

  function irSoporte() {
    setVistaPrivada("soporte");
  }

  function verDetalle(productoId) {
    setProductoSeleccionado(productoId);
    setVistaPrivada("detalleProducto");
  }

  function verFactura(pagoId, origen = "compras") {
    setPagoSeleccionado(pagoId);
    setOrigenFactura(origen);
    setVistaPrivada("factura");
  }

  if (vistaPrivada === "perfil") {
    return <MiPerfil onVolver={irInicio} />;
  }

  if (
    vistaPrivada === "productos" &&
    ["administrador", "vendedor"].includes(usuario.rol)
  ) {
    return <GestionProductos onVolver={irInicio} />;
  }

  if (
    vistaPrivada === "atencionCliente" &&
    usuario.rol === "vendedor"
  ) {
    return <AtencionVendedor onVolver={irInicio} />;
  }

  if (usuario.rol === "administrador") {
    if (vistaPrivada === "usuarios") {
      return <GestionUsuarios onVolver={irInicio} />;
    }

    if (vistaPrivada === "intentos") {
      return <IntentosLogin onVolver={irInicio} />;
    }

    if (vistaPrivada === "bitacora") {
      return <BitacoraActividades onVolver={irInicio} />;
    }

    if (vistaPrivada === "ventas") {
      return <VentasPage onVolver={irInicio} />;
    }

    if (vistaPrivada === "reportes") {
      return <ReportesPage onVolver={irInicio} />;
    }

    return (
      <InicioAdmin
        onGestionUsuarios={() =>
          setVistaPrivada("usuarios")
        }
        onMiPerfil={() => setVistaPrivada("perfil")}
        onIntentosLogin={() =>
          setVistaPrivada("intentos")
        }
        onBitacora={() =>
          setVistaPrivada("bitacora")
        }
        onVentas={() => setVistaPrivada("ventas")}
        onReportes={() => setVistaPrivada("reportes")}
        onGestionProductos={() =>
          setVistaPrivada("productos")
        }
      />
    );
  }

  if (usuario.rol === "vendedor") {
    return (
      <InicioVendedor
        onMiPerfil={() => setVistaPrivada("perfil")}
        onGestionProductos={() =>
          setVistaPrivada("productos")
        }
        onAtencionCliente={() =>
          setVistaPrivada("atencionCliente")
        }
      />
    );
  }

  if (usuario.rol === "cliente") {
    if (vistaPrivada === "catalogo") {
      return (
        <main className="bb-tienda">
          <TiendaCabecera
            onVolver={irInicio}
            textoVolver="Volver al inicio"
          >
            <button
              type="button"
              className="btn btn-secundario"
              onClick={irCarrito}
            >
              Ver carrito
            </button>
          </TiendaCabecera>

          <div className="tienda-contenido">
            <CatalogoPage
              onVerDetalle={verDetalle}
              onVerCarrito={irCarrito}
            />
          </div>
        </main>
      );
    }

    if (vistaPrivada === "detalleProducto") {
      return (
        <main className="bb-tienda">
          <TiendaCabecera
            onVolver={irCatalogo}
            textoVolver="Volver al catálogo"
          >
            <button
              type="button"
              className="btn btn-secundario"
              onClick={irCarrito}
            >
              Ver carrito
            </button>
          </TiendaCabecera>

          <div className="tienda-contenido">
            <ProductoDetallePage
              id={productoSeleccionado}
              onVolver={irCatalogo}
              onVerCarrito={irCarrito}
            />
          </div>
        </main>
      );
    }

    if (vistaPrivada === "carrito") {
      return (
        <CarritoPage
          onVolver={irCatalogo}
          onSeguirComprando={irCatalogo}
          onContinuarPago={() =>
            setVistaPrivada("pago")
          }
        />
      );
    }

    if (vistaPrivada === "pago") {
      return (
        <PagoPage
          onVolver={irCarrito}
          onVerFactura={(pagoId) =>
            verFactura(pagoId, "catalogo")
          }
        />
      );
    }

    if (vistaPrivada === "factura") {
      return (
        <FacturaPage
          pagoId={pagoSeleccionado}
          onVolver={() =>
            setVistaPrivada(origenFactura)
          }
        />
      );
    }

    if (vistaPrivada === "compras") {
      return (
        <MisCompras
          usuario={usuario}
          onVolver={irInicio}
          onIrCatalogo={irCatalogo}
          onVerFactura={(pagoId) =>
            verFactura(pagoId, "compras")
          }
        />
      );
    }

    if (vistaPrivada === "soporte") {
      return (
        <SoportePage
          onVolver={irInicio}
          onAbrirFAQ={() => setVistaPrivada("faq")}
          onAbrirSugerencias={() =>
            setVistaPrivada("sugerencias")
          }
          onAbrirEncuesta={() =>
            setVistaPrivada("encuesta")
          }
          onAbrirChat={() =>
            setVistaPrivada("chat")
          }
        />
      );
    }

    if (vistaPrivada === "faq") {
      return (
        <FAQPage
          onVolver={irSoporte}
          onAbrirChat={() =>
            setVistaPrivada("chat")
          }
        />
      );
    }

    if (vistaPrivada === "sugerencias") {
      return (
        <SugerenciasPage
          onVolver={irSoporte}
        />
      );
    }

    if (vistaPrivada === "encuesta") {
      return (
        <EncuestaPage
          onVolver={irSoporte}
        />
      );
    }

    if (vistaPrivada === "chat") {
      return (
        <ChatPage
          onVolver={irSoporte}
          onAbrirFAQ={() =>
            setVistaPrivada("faq")
          }
        />
      );
    }

    return (
      <InicioCliente
        onMiPerfil={() => setVistaPrivada("perfil")}
        onCatalogo={irCatalogo}
        onCarrito={irCarrito}
        onMisCompras={() =>
          setVistaPrivada("compras")
        }
        onSoporte={irSoporte}
      />
    );
  }

  return <p>Rol no reconocido.</p>;
}

export default function App() {
  return (
    <AuthProvider>
      <SessionTimeout />
      <ContenidoApp />
    </AuthProvider>
  );
}

