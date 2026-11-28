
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

import CatalogoModulo from "./productos/CatalogoModulo";
import CarritoPage from "./carrito/CarritoPage";
import GestionProductos from "./productos/GestionProductos";

function ContenidoApp() {
  const [pantalla, setPantalla] = useState("login");
  const [vistaPrivada, setVistaPrivada] =
    useState("inicio");

  const { usuario, iniciarDemo } = useAuth();

  const irInicio = () => setVistaPrivada("inicio");
  const irCatalogo = () => setVistaPrivada("catalogo");
  const irCarrito = () => setVistaPrivada("carrito");

  const irGestionProductos = () =>
    setVistaPrivada("gestionProductos");

  if (usuario) {
    if (vistaPrivada === "perfil") {
      return <MiPerfil onVolver={irInicio} />;
    }

    if (vistaPrivada === "catalogo") {
      return (
        <CatalogoModulo
          onVolver={irInicio}
          onVerCarrito={irCarrito}
        />
      );
    }

    if (
      vistaPrivada === "carrito" &&
      usuario.rol === "cliente"
    ) {
      return (
        <CarritoPage
          onVolver={irInicio}
          onSeguirComprando={irCatalogo}
        />
      );
    }

    if (
      vistaPrivada === "gestionProductos" &&
      (usuario.rol === "administrador" ||
        usuario.rol === "vendedor")
    ) {
      return (
        <GestionProductos onVolver={irInicio} />
      );
    }

    if (usuario.rol === "administrador") {
      if (vistaPrivada === "usuarios") {
        return (
          <GestionUsuarios
            onVolver={irInicio}
          />
        );
      }

      if (vistaPrivada === "intentos") {
        return (
          <IntentosLogin
            onVolver={irInicio}
          />
        );
      }

      if (vistaPrivada === "bitacora") {
        return (
          <BitacoraActividades
            onVolver={irInicio}
          />
        );
      }

      return (
        <InicioAdmin
          onGestionUsuarios={() =>
            setVistaPrivada("usuarios")
          }
          onGestionProductos={irGestionProductos}
          onMiPerfil={() =>
            setVistaPrivada("perfil")
          }
          onIntentosLogin={() =>
            setVistaPrivada("intentos")
          }
          onBitacora={() =>
            setVistaPrivada("bitacora")
          }
        />
      );
    }

    if (usuario.rol === "vendedor") {
      return (
        <InicioVendedor
          onMiPerfil={() =>
            setVistaPrivada("perfil")
          }
          onGestionProductos={irGestionProductos}
        />
      );
    }

    if (usuario.rol === "cliente") {
      return (
        <InicioCliente
          onMiPerfil={() =>
            setVistaPrivada("perfil")
          }
          onCatalogo={irCatalogo}
          onCarrito={irCarrito}
        />
      );
    }

    return <p>Rol no reconocido.</p>;
  }

  if (pantalla === "registro") {
    return (
      <Registro
        onVolverLogin={() =>
          setPantalla("login")
        }
      />
    );
  }

  if (pantalla === "recuperacion") {
    return (
      <Recuperacion
        onVolverLogin={() =>
          setPantalla("login")
        }
      />
    );
  }

  return (
    <Login
      onIrRegistro={() =>
        setPantalla("registro")
      }
      onIrRecuperacion={() =>
        setPantalla("recuperacion")
      }
      onIniciarDemo={(rol) => {
        const correcto = iniciarDemo(rol);

        if (correcto) {
          setVistaPrivada("inicio");
          setPantalla("login");
        }
      }}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SessionTimeout />
      <ContenidoApp />
    </AuthProvider>
  );
}










