import { useAuth } from "../../context/AuthContext";
import "../../styles/Dashboard.css";

export default function InicioAdmin({
  onGestionUsuarios,
  onGestionProductos,
  onMiPerfil,
  onIntentosLogin,
  onBitacora,
  onVentas,
  onReportes,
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
            onClick={() => cerrarSesion()}
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <section className="dashboard-contenido">
        <span className="dashboard-etiqueta">
          Panel administrativo
        </span>

        <h2>Bienvenido, {usuario.nombre}</h2>

        <p>
          Administrá las operaciones principales
          de BellasBotique.
        </p>

        <div className="dashboard-grid">
          <article className="dashboard-tarjeta">
            <span>♡</span>

            <h3>Gestión de usuarios</h3>

            <p>
              Administrá cuentas, roles y estados.
            </p>

            <button
              type="button"
              className="dashboard-abrir"
              onClick={onGestionUsuarios}
            >
              Administrar usuarios
            </button>
          </article>

          <article className="dashboard-tarjeta">
            <span>♡</span>

            <h3>Gestión de productos</h3>

            <p>
              Supervisá productos e inventario.
            </p>

            <button
              type="button"
              className="dashboard-abrir"
              onClick={onGestionProductos}
            >
              Administrar productos
            </button>
          </article>

          <article className="dashboard-tarjeta">
            <span>♡</span>

            <h3>Historial de ventas</h3>

            <p>
              Consultá las ventas realizadas,
              los productos vendidos y los
              métodos de pago utilizados.
            </p>

            <button
              type="button"
              className="dashboard-abrir"
              onClick={onVentas}
            >
              Ver historial de ventas
            </button>
          </article>

          <article className="dashboard-tarjeta">
            <span>♡</span>

            <h3>Reportes e inventario</h3>

            <p>
              Consultá reportes diarios y mensuales,
              estadísticas de ventas y alertas
              de stock bajo.
            </p>

            <button
              type="button"
              className="dashboard-abrir"
              onClick={onReportes}
            >
              Ver reportes
            </button>
          </article>

          <article className="dashboard-tarjeta">
            <span>♡</span>

            <h3>Intentos de Login</h3>

            <p>
              Revisá los intentos registrados
              durante las pruebas.
            </p>

            <button
              type="button"
              className="dashboard-abrir"
              onClick={onIntentosLogin}
            >
              Ver intentos
            </button>
          </article>

          <article className="dashboard-tarjeta">
            <span>♡</span>

            <h3>Bitácora de actividades</h3>

            <p>
              Consultá los eventos de sesión,
              administración de usuarios,
              compras y actividades de soporte.
            </p>

            <button
              type="button"
              className="dashboard-abrir"
              onClick={onBitacora}
            >
              Ver bitácora
            </button>
          </article>
        </div>
      </section>
    </main>
  );
}
