import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "../context/LanguageContext";

function NavbarLateral({ productos = [], categorias = [], mostrarCarrito = true }) {
  const { pathname, search } = useLocation();
  const { t } = useTranslation();
  const [categoriasAbiertas, setCategoriasAbiertas] = useState(() =>
    typeof window === "undefined" || !window.matchMedia("(max-width: 960px)").matches
  );
  const categoriaSeleccionada = new URLSearchParams(search).get("categoria");
  const mostrarTodosActivo = pathname === "/productos" && !categoriaSeleccionada;
  const carritoActivo = pathname === "/carrito";
  const categoriaActiva = categoriaSeleccionada ?? (mostrarTodosActivo ? "Todos los productos" : null);

  useEffect(() => {
    const consultaMovil = window.matchMedia("(max-width: 960px)");
    const actualizarEstado = (evento) => setCategoriasAbiertas(!evento.matches);

    consultaMovil.addEventListener("change", actualizarEstado);
    return () => consultaMovil.removeEventListener("change", actualizarEstado);
  }, []);

  function cerrarCategorias() {
    setCategoriasAbiertas(false);
  }

  // Las categorías vienen del backend; se usa la imagen del primer producto de cada una
  const lista = (categorias.length > 0
    ? categorias.map((categoria) => categoria.nombre)
    : [...new Set(productos.map((producto) => producto.categoria))]
  ).map((nombre) => ({
    nombre,
    imagen: productos.find((producto) => producto.categoria === nombre && producto.imagen)?.imagen,
    activa: pathname === "/productos" && categoriaSeleccionada === nombre
  }));

  return (
    <aside className="navbar-lateral" aria-label={t("Menú de tienda")}>
      <button
        type="button"
        className="navbar-lateral-toggle"
        aria-expanded={categoriasAbiertas}
        aria-controls="categorias-lista-tienda"
        onClick={() => setCategoriasAbiertas((abiertas) => !abiertas)}
      >
        <span aria-hidden="true">☰</span>
        <span>
          {!categoriasAbiertas && categoriaActiva
            ? t("Categorías: {categoria}", { categoria: t(categoriaActiva) })
            : t("Categorías")}
        </span>
        <span className="navbar-lateral-flecha" aria-hidden="true">
          {categoriasAbiertas ? "▴" : "▾"}
        </span>
      </button>

      <div
        id="categorias-lista-tienda"
        className="navbar-lateral-contenido"
        hidden={!categoriasAbiertas}
      >
        <hr />

        <Link
          className={`enlace-categoria${mostrarTodosActivo ? " activo" : ""}`}
          to="/productos"
          aria-current={mostrarTodosActivo ? "page" : undefined}
          onClick={cerrarCategorias}
        >
          {t("Todos los productos")}
        </Link>

        {lista.map((categoria) => (
          <Link
            className={`enlace-categoria${categoria.activa ? " activo" : ""}`}
            to={`/productos?categoria=${encodeURIComponent(categoria.nombre)}`}
            key={categoria.nombre}
            aria-current={categoria.activa ? "page" : undefined}
            onClick={cerrarCategorias}
          >
            {categoria.imagen && <img src={categoria.imagen} alt="" aria-hidden="true" />}
            <span>{t(categoria.nombre)}</span>
          </Link>
        ))}

        {mostrarCarrito && (
          <>
            <hr />
            <Link
              className={`enlace-categoria${carritoActivo ? " activo" : ""}`}
              to="/carrito"
              aria-current={carritoActivo ? "page" : undefined}
              onClick={cerrarCategorias}
            >
              <span aria-hidden="true">🛒</span>
              <span>{t("Mi carrito")}</span>
            </Link>
          </>
        )}
      </div>
    </aside>
  );
}

export default NavbarLateral;
