import { useAuth } from "../../context/AuthContext";
import "../../styles/Dashboard.css";

export default function InicioCliente({
  onMiPerfil,
  onCatalogo,
  onCarrito,
  onMisCompras,
  onSoporte,
}) {
  const { usuario, cerrarSesion } = useAuth();

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <h1>BellasBotique</h1>

        <div className="dashboard-header-acciones">
          <button
            type="button"
            className="dashboard-perfil-boton"
            onClick={onMiPerfil}
          >
            Mi perfil
          </button>

          <button
            type="button"
            onClick={cerrarSesion}
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <section className="dashboard-contenido">
        <span className="dashboard-etiqueta">
          Área de clientes
        </span>

        <h2>¡Bienvenida a BellasBotique!</h2>

        <p>
          Hola, {usuario.nombre}. Descubrí nuestras
          colecciones y encontrá tu estilo favorito.
        </p>

        <div className="dashboard-grid">
          <article className="dashboard-tarjeta">
            <span>♡</span>

            <h3>Catálogo</h3>

            <p>
              Explorá nuestra colección de productos.
            </p>

            <button
              type="button"
              className="dashboard-perfil-boton"
              onClick={onCatalogo}
            >
              Ver catálogo
            </button>
          </article>

          <article className="dashboard-tarjeta">
            <span>♡</span>

            <h3>Carrito</h3>

            <p>
              Revisá los productos seleccionados.
            </p>

            <button
              type="button"
              className="dashboard-perfil-boton"
              onClick={onCarrito}
            >
              Ver carrito
            </button>
          </article>

          <article className="dashboard-tarjeta">
            <span>♡</span>

            <h3>Mis compras</h3>

            <p>
              Consultá tus compras y facturas.
            </p>

            <button
              type="button"
              className="dashboard-perfil-boton"
              onClick={onMisCompras}
            >
              Ver mis compras
            </button>
          </article>

          <article className="dashboard-tarjeta">
            <span>♡</span>

            <h3>Centro de ayuda</h3>

            <p>
              Consultá preguntas frecuentes, enviá
              sugerencias, calificá tu experiencia
              o conversá con nuestro asistente virtual.
            </p>

            <button
              type="button"
              className="dashboard-perfil-boton"
              onClick={onSoporte}
            >
              Acceder a soporte
            </button>
          </article>
        </div>
      </section>
    </main>
  );
}
