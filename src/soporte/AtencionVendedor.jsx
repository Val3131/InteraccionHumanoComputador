
import { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  obtenerSugerencias,
  obtenerEncuestas,
  obtenerResumenSatisfaccion,
} from "./SoporteStore.js";

import "../styles/Dashboard.css";

export default function AtencionVendedor({ onVolver }) {
  const { usuario } = useAuth();
  const [busqueda, setBusqueda] = useState("");
  const [seccion, setSeccion] = useState("solicitudes");
  const [actualizacion, setActualizacion] = useState(0);

  const datos = useMemo(() => {
    return {
      sugerencias: obtenerSugerencias(),
      encuestas: obtenerEncuestas(),
      resumen: obtenerResumenSatisfaccion(),
    };
  }, [actualizacion]);

  const sugerenciasFiltradas = datos.sugerencias.filter(
    (item) => {
      const texto = [
        item.cliente,
        item.correo,
        item.asunto,
        item.mensaje,
        item.estado,
      ]
        .join(" ")
        .toLowerCase();

      return texto.includes(busqueda.toLowerCase());
    }
  );

  const encuestasFiltradas = datos.encuestas.filter(
    (item) => {
      const texto = [
        item.cliente,
        item.calificacion,
        item.comentario,
      ]
        .join(" ")
        .toLowerCase();

      return texto.includes(busqueda.toLowerCase());
    }
  );

  const fecha = (valor) =>
    valor
      ? new Date(valor).toLocaleString("es-CR")
      : "Sin fecha";

  if (
    !usuario ||
    !["vendedor", "administrador"].includes(usuario.rol)
  ) {
    return (
      <main className="dashboard">
        <section className="dashboard-contenido">
          <h2>Acceso restringido</h2>
          <p>No tenés permiso para consultar esta sección.</p>
          <button type="button" onClick={onVolver}>
            Volver
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <h1>BellasBotique</h1>
        <button type="button" onClick={onVolver}>
          Volver al panel
        </button>
      </header>

      <section className="dashboard-contenido">
        <span className="dashboard-etiqueta">
          Atención al cliente
        </span>

        <h2>Solicitudes y satisfacción</h2>

        <p>
          Consultá las sugerencias y evaluaciones
          registradas por nuestros clientes.
        </p>

        <div className="dashboard-grid">
          <article className="dashboard-tarjeta">
            <h3>Sugerencias</h3>
            <p style={{ fontSize: 28, fontWeight: 700 }}>
              {datos.sugerencias.length}
            </p>
          </article>

          <article className="dashboard-tarjeta">
            <h3>Encuestas</h3>
            <p style={{ fontSize: 28, fontWeight: 700 }}>
              {datos.resumen.totalEncuestas}
            </p>
          </article>

          <article className="dashboard-tarjeta">
            <h3>Satisfacción promedio</h3>
            <p style={{ fontSize: 28, fontWeight: 700 }}>
              {datos.resumen.totalEncuestas
                ? `${datos.resumen.promedio} / 5`
                : "Sin datos"}
            </p>
          </article>
        </div>

        <div
          style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            marginTop: 28,
            marginBottom: 20,
          }}
        >
          <button
            type="button"
            className="dashboard-abrir"
            onClick={() => {
              setSeccion("solicitudes");
              setBusqueda("");
            }}
          >
            Sugerencias
          </button>

          <button
            type="button"
            className="dashboard-abrir"
            onClick={() => {
              setSeccion("encuestas");
              setBusqueda("");
            }}
          >
            Encuestas
          </button>

          <button
            type="button"
            className="dashboard-abrir"
            onClick={() => setActualizacion((n) => n + 1)}
          >
            Actualizar datos
          </button>
        </div>

        <label
          htmlFor="buscar-atencion"
          style={{ display: "block", marginBottom: 8 }}
        >
          Buscar registros
        </label>

        <input
          id="buscar-atencion"
          type="search"
          placeholder="Buscar por cliente, asunto o mensaje"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{
            width: "100%",
            maxWidth: 600,
            padding: 12,
            borderRadius: 8,
            border: "1px solid #d8caca",
            marginBottom: 24,
          }}
        />

        {seccion === "solicitudes" ? (
          <section>
            <h3>Sugerencias recibidas</h3>

            {sugerenciasFiltradas.length === 0 ? (
              <p>
                No hay sugerencias registradas que
                coincidan con la búsqueda.
              </p>
            ) : (
              <div className="dashboard-grid">
                {sugerenciasFiltradas.map((item) => (
                  <article
                    className="dashboard-tarjeta"
                    key={item.id}
                  >
                    <h3>{item.asunto}</h3>
                    <p>
                      <strong>Cliente:</strong>{" "}
                      {item.cliente || "Sin nombre"}
                    </p>
                    <p>
                      <strong>Correo:</strong>{" "}
                      {item.correo || "No registrado"}
                    </p>
                    <p>
                      <strong>Fecha:</strong>{" "}
                      {fecha(item.fecha)}
                    </p>
                    <p>
                      <strong>Estado:</strong>{" "}
                      {item.estado || "Recibida"}
                    </p>
                    <p
                      style={{
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {item.mensaje}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section>
            <h3>Encuestas de satisfacción</h3>

            {encuestasFiltradas.length === 0 ? (
              <p>
                No hay encuestas registradas que
                coincidan con la búsqueda.
              </p>
            ) : (
              <div className="dashboard-grid">
                {encuestasFiltradas.map((item) => (
                  <article
                    className="dashboard-tarjeta"
                    key={item.id}
                  >
                    <h3>
                      {item.calificacion} / 5 estrellas
                    </h3>
                    <p>
                      <strong>Cliente:</strong>{" "}
                      {item.cliente || "Sin nombre"}
                    </p>
                    <p>
                      <strong>Fecha:</strong>{" "}
                      {fecha(item.fecha)}
                    </p>
                    <p
                      style={{
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {item.comentario ||
                        "Sin comentario adicional"}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </section>
    </main>
  );
}
