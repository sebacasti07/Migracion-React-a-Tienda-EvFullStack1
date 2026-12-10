import { Link, useLocation } from "react-router-dom";

function NavbarLateral({ productos = [], categorias = [], mostrarCarrito = true }) {
  const { pathname, search } = useLocation();
  const categoriaSeleccionada = new URLSearchParams(search).get("categoria");
  const mostrarTodosActivo = pathname === "/productos" && !categoriaSeleccionada;
  const carritoActivo = pathname === "/carrito";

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
    <aside className="navbar-lateral" aria-label="Menú de tienda">
      <h4>Categorías</h4>
      <hr />

      <Link
        className={`enlace-categoria${mostrarTodosActivo ? " activo" : ""}`}
        to="/productos"
        aria-current={mostrarTodosActivo ? "page" : undefined}
      >
        Todos los productos
      </Link>

      {lista.map((categoria) => (
        <Link
          className={`enlace-categoria${categoria.activa ? " activo" : ""}`}
          to={`/productos?categoria=${encodeURIComponent(categoria.nombre)}`}
          key={categoria.nombre}
          aria-current={categoria.activa ? "page" : undefined}
        >
          {categoria.imagen && <img src={categoria.imagen} alt="" aria-hidden="true" />}
          <span>{categoria.nombre}</span>
        </Link>
      ))}

      {mostrarCarrito && (
        <>
          <hr />
          <Link
            className={`enlace-categoria${carritoActivo ? " activo" : ""}`}
            to="/carrito"
            aria-current={carritoActivo ? "page" : undefined}
          >
            <span aria-hidden="true">🛒</span>
            <span>Mi carrito</span>
          </Link>
        </>
      )}
    </aside>
  );
}

export default NavbarLateral;
