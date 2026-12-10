import { formatearPrecio } from "../utils/formato";
import { Link } from "react-router-dom";
import PrecioProducto from "./PrecioProducto";
import { useTranslation } from "../context/LanguageContext";

// Tarjeta de un producto. Recibe por props el producto, la función para agregar
// al carrito y si se debe mostrar el botón (el vendedor no compra).
function Producto({ producto, agregarAlCarrito, mostrarAgregar = true }) {
  const { t } = useTranslation();
  const sinStock = producto.stock === 0;

  return (
    <article className="tarjeta-producto producto-card position-relative">
      {producto.enOferta && (
        <span className="badge bg-danger position-absolute top-0 start-0 m-2 producto-badge-oferta">{t("Oferta")}</span>
      )}
      <Link
        className="enlace-detalle-producto"
        to={`/productos/${producto.id}`}
        aria-label={t("Ver descripción de {nombre}", { nombre: t(producto.nombre) })}
      >
        <div className="producto-imagen-wrapper">
          {producto.imagen ? (
            <img src={producto.imagen} alt={t(producto.nombre)} />
          ) : (
            <div
              className="imagen-producto-placeholder"
              role="img"
              aria-label={t(producto.nombre)}
            >
              <span aria-hidden="true">{producto.emoji}</span>
            </div>
          )}
        </div>

        <div className="resumen-producto">
          <h3>{t(producto.nombre)}</h3>
          <PrecioProducto producto={producto} />
        </div>
      </Link>

      {mostrarAgregar && (
        <button
          type="button"
          onClick={() => agregarAlCarrito(producto)}
          disabled={sinStock}
          title={sinStock ? t("Sin stock") : t("Agregar por {precio}", { precio: formatearPrecio(producto.precioFinal ?? producto.precio) })}
        >
          {sinStock ? t("Sin stock") : t("Agregar al carrito")}
        </button>
      )}
    </article>
  );
}

export default Producto;
