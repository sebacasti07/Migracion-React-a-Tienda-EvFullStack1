import { Link } from "react-router-dom";
import { formatearPrecio } from "../utils/formato";
import { calcularTotal, precioUnitario } from "../utils/carrito";
import { useTranslation } from "../context/LanguageContext";

function Carrito({
  carrito,
  aumentarCantidad,
  disminuirCantidad,
  eliminarDelCarrito,
  mostrarPagar = true
}) {
  const { t } = useTranslation();
  const total = calcularTotal(carrito);
  const cantidadProductos = carrito.reduce(
    (acumulado, producto) => acumulado + producto.cantidad,
    0
  );

  return (
    <div>
      <h2>{t("Mi carrito")}</h2>

      {carrito.length === 0 ? (
        <p className="carrito-vacio">
          {t("El carrito está vacío.")}
        </p>
      ) : (
        <div className="lista-carrito">
          {carrito.map((producto) => {
            const enElLimite = producto.stock !== undefined && producto.cantidad >= producto.stock;
            return (
              <article className="producto-carrito" key={producto.id}>
                <div>
                  <h3>{producto.emoji} {producto.nombre}</h3>
                  <p>{t("Precio unitario:")} {formatearPrecio(precioUnitario(producto))}</p>
                </div>

                <div className="control-cantidad">
                  <button
                    type="button"
                    className="boton-cantidad"
                    onClick={() => disminuirCantidad(producto.id)}
                    aria-label={t("Quitar una unidad de {nombre}", { nombre: producto.nombre })}
                  >
                    &minus;
                  </button>

                  <span aria-live="polite">{producto.cantidad}</span>

                  <button
                    type="button"
                    className="boton-cantidad"
                    onClick={() => aumentarCantidad(producto.id)}
                    aria-label={t("Agregar una unidad de {nombre}", { nombre: producto.nombre })}
                    disabled={enElLimite}
                    title={enElLimite ? t("No hay más stock disponible") : undefined}
                  >
                    +
                  </button>
                </div>

                <p className="subtotal-carrito">
                  {t("Subtotal:")} {formatearPrecio(precioUnitario(producto) * producto.cantidad)}
                </p>

                <button
                  type="button"
                  className="eliminar-carrito"
                  onClick={() => eliminarDelCarrito(producto.id)}
                >
                  {t("Eliminar")}
                </button>
              </article>
            );
          })}
        </div>
      )}

      <div className="resumen-carrito">
        <p>{t("Productos en carrito: {cantidad}", { cantidad: cantidadProductos })}</p>
        <p className="total-carrito">{t("Total:")} {formatearPrecio(total)}</p>
        {mostrarPagar && carrito.length > 0 && (
          <Link to="/checkout" className="btn btn-warning btn-lg fw-bold">
            {t("Ir a pagar")}
          </Link>
        )}
      </div>

      <Link to="/productos" className="btn-volver-glass">
        &larr; {t("Seguir comprando")}
      </Link>
    </div>
  );
}

export default Carrito;
