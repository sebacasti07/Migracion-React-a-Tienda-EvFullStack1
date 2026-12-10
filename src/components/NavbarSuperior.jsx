import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import logoInicio from "../images/logo-inicio-transparente.png";
import { useAuth } from "../context/AuthContext";
import { NOMBRE_ROL, ROLES } from "../utils/permisos";

function NavbarSuperior({ carrito = [] }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario, rol, puede, cerrarSesion } = useAuth();
  const contactoActivo = location.pathname === "/" && location.hash === "#contacto";

  // Cantidad total de productos en el carrito
  const cantidadProductos = carrito.reduce(
    (total, producto) => total + producto.cantidad,
    0
  );

  function salir() {
    cerrarSesion();
    navigate("/");
  }

  return (
    <header className="encabezado-sitio">
      <div className="contenedor">
        <Link to="/" className="logo-sitio">
          <h1>
            <img src={logoInicio} alt="Videogiochis" />
          </h1>
        </Link>

        <div className="acciones-header">
          <div className="cuadro-cuenta">
            {usuario ? (
              <>
                <span className="enlace-cuenta saludo-cuenta" title={usuario.correo}>
                  Hola, {usuario.nombre}
                  <span className="insignia-rol">{NOMBRE_ROL[rol]}</span>
                </span>
                {puede("panel.ver") && (
                  <NavLink className="enlace-cuenta" to="/admin">
                    {rol === ROLES.VENDEDOR ? "Panel vendedor" : "Administración"}
                  </NavLink>
                )}
                {puede("cuenta.compras") && (
                  <NavLink className="enlace-cuenta enlace-cuenta--una-linea" to="/mis-compras">Mis compras</NavLink>
                )}
                <NavLink className="enlace-cuenta enlace-cuenta--una-linea" to="/cambiar-password">
                  Cambiar contraseña
                </NavLink>
                <button type="button" className="enlace-cuenta enlace-cuenta--una-linea boton-cerrar-sesion" onClick={salir}>
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link className="enlace-cuenta" to="/login">Iniciar sesión</Link>
                <Link className="enlace-cuenta" to="/registro">Crear usuario</Link>
              </>
            )}
          </div>

          {/* El vendedor no compra, por eso no ve el carrito */}
          {rol !== ROLES.VENDEDOR && (
            <Link
              className="enlace-carrito"
              to="/carrito"
              aria-label={`Ver carrito, ${cantidadProductos} productos`}
              title="Ver carrito"
            >
              <span className="logo-carrito" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="28"
                  height="28"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.5L22 8H6" />
                  <circle cx="10" cy="20" r="1" />
                  <circle cx="18" cy="20" r="1" />
                </svg>
                <span className="contador-carrito">{cantidadProductos}</span>
              </span>
            </Link>
          )}
        </div>

        <div className="bloque-navegacion">
          <nav aria-label="Navegación principal">
            <ul>
              <li><NavLink to="/" end>Inicio</NavLink></li>
              <li><NavLink to="/productos">Productos</NavLink></li>
              <li><NavLink to="/categorias">Categorías</NavLink></li>
              <li><NavLink to="/ofertas">Ofertas</NavLink></li>
              <li><NavLink to="/nosotros">Nosotros</NavLink></li>
              <li><NavLink to="/blogs">Blogs</NavLink></li>
              <li>
                <Link
                  to="/#contacto"
                  className={contactoActivo ? "active" : undefined}
                  aria-current={contactoActivo ? "page" : undefined}
                >
                  Contactos
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}

export default NavbarSuperior;
