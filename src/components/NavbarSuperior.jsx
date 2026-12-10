import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import logoInicio from "../images/logo-inicio-transparente.png";
import { useAuth } from "../context/AuthContext";
import { NOMBRE_ROL, ROLES } from "../utils/permisos";
import { useTranslation } from "../context/LanguageContext";
import SelectorIdioma from "./SelectorIdioma";

function NavbarSuperior({ carrito = [] }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario, rol, puede, cerrarSesion } = useAuth();
  const { t } = useTranslation();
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
                  {t("Hola, {nombre}", { nombre: usuario.nombre })}
                  <span className="insignia-rol">{t(NOMBRE_ROL[rol])}</span>
                </span>
                {puede("panel.ver") && (
                  <NavLink className="enlace-cuenta" to="/admin">
                    {t(rol === ROLES.VENDEDOR ? "Panel vendedor" : "Administración")}
                  </NavLink>
                )}
                {puede("cuenta.compras") && (
                  <NavLink className="enlace-cuenta enlace-cuenta--una-linea" to="/mis-compras">{t("Mis compras")}</NavLink>
                )}
                <NavLink className="enlace-cuenta enlace-cuenta--una-linea" to="/cambiar-password">
                  {t("Cambiar contraseña")}
                </NavLink>
                <button type="button" className="enlace-cuenta enlace-cuenta--una-linea boton-cerrar-sesion" onClick={salir}>
                  {t("Cerrar sesión")}
                </button>
              </>
            ) : (
              <>
                <Link className="enlace-cuenta" to="/login">{t("Iniciar sesión")}</Link>
                <Link className="enlace-cuenta" to="/registro">{t("Crear usuario")}</Link>
              </>
            )}
          </div>

          <SelectorIdioma />

          {/* El vendedor no compra, por eso no ve el carrito */}
          {rol !== ROLES.VENDEDOR && (
            <Link
              className="enlace-carrito"
              to="/carrito"
              aria-label={t("Ver carrito, {cantidad} productos", { cantidad: cantidadProductos })}
              title={t("Ver carrito")}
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
          <nav aria-label={t("Navegación principal")}>
            <ul>
              <li><NavLink to="/" end>{t("Inicio")}</NavLink></li>
              <li><NavLink to="/productos">{t("Productos")}</NavLink></li>
              <li><NavLink to="/categorias">{t("Categorías")}</NavLink></li>
              <li><NavLink to="/ofertas">{t("Ofertas")}</NavLink></li>
              <li><NavLink to="/nosotros">{t("Nosotros")}</NavLink></li>
              <li><NavLink to="/blogs">{t("Blogs")}</NavLink></li>
              <li>
                <Link
                  to="/#contacto"
                  className={contactoActivo ? "active" : undefined}
                  aria-current={contactoActivo ? "page" : undefined}
                >
                  {t("Contactos")}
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
