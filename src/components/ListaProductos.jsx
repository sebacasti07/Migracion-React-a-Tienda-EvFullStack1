import Producto from "./Producto";
import { useTranslation } from "../context/LanguageContext";

const precioDe = (producto) => producto.precioFinal ?? producto.precio;

function ListaProductos({
  productos = [],
  agregarAlCarrito,
  categoria,
  busqueda = "",
  ordenPrecio = "desc",
  mostrarAgregar = true
}) {
  const { t } = useTranslation();
  const consulta = busqueda.trim().toLocaleLowerCase();
  const productosFiltrados = (categoria
    ? productos.filter((producto) => producto.categoria === categoria)
    : productos)
    .filter((producto) => producto.nombre.toLocaleLowerCase().includes(consulta))
    .sort((a, b) =>
      ordenPrecio === "asc" ? precioDe(a) - precioDe(b) : precioDe(b) - precioDe(a)
    );

  return (
    <div className="lista-productos">
      {productosFiltrados.length > 0 ? productosFiltrados.map(producto => (
        <Producto
          key={producto.id}
          producto={producto}
          agregarAlCarrito={agregarAlCarrito}
          mostrarAgregar={mostrarAgregar}
        />
      )) : (
        <p role="status">{t("No hay productos en esta categoría.")}</p>
      )}
    </div>
  );
}

export default ListaProductos;
