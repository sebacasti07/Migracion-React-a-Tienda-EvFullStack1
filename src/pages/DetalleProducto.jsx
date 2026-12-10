import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PrecioProducto from "../components/PrecioProducto";
import { productosApi } from "../api/servicios";
import { useTranslation } from "../context/LanguageContext";

// Detalle de un producto. Si el producto ya está en el catálogo cargado se usa ese;
// si no (por ejemplo al entrar directo por la URL), se pide a GET /api/v1/productos/{id}.
function DetalleProducto({ productos = [], agregarAlCarrito, mostrarAgregar = true }) {
  const { t } = useTranslation();
  const { id } = useParams();
  const enCatalogo = productos.find((producto) => producto.id === Number(id));
  const [desdeApi, setDesdeApi] = useState(null);
  const [noExiste, setNoExiste] = useState(false);
  const [zoomActivo, setZoomActivo] = useState(false);
  const [puntoZoom, setPuntoZoom] = useState("50% 50%");

  useEffect(() => {
    if (enCatalogo) return undefined;
    let activo = true;
    productosApi
      .obtener(id)
      .then((producto) => activo && setDesdeApi(producto))
      .catch(() => activo && setNoExiste(true));
    return () => {
      activo = false;
    };
  }, [id, enCatalogo]);

  const producto = enCatalogo ?? desdeApi;

  function actualizarPuntoZoom(event) {
    if (!zoomActivo) return;

    const limites = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - limites.left) / limites.width) * 100;
    const y = ((event.clientY - limites.top) / limites.height) * 100;
    setPuntoZoom(`${x}% ${y}%`);
  }

  if (!producto) {
    return (
      <section className="detalle-producto">
        <Link className="btn-volver-glass" to="/productos">
          ← {t("Volver a productos")}
        </Link>
        {noExiste ? (
          <>
            <h2>{t("Producto no encontrado")}</h2>
            <p>{t("El producto que buscas no está disponible.")}</p>
          </>
        ) : (
          <p role="status">{t("Cargando producto...")}</p>
        )}
      </section>
    );
  }

  return (
    <section className="detalle-producto">
      <Link className="btn-volver-glass" to="/productos">
        ← {t("Volver a productos")}
      </Link>
      <div className="detalle-contenido">
        <div
          className={`detalle-imagen${zoomActivo ? " zoom-activo" : ""}`}
          onMouseMove={actualizarPuntoZoom}
        >
          {producto.imagen ? (
            <>
              <img
                src={producto.imagen}
                alt={t(producto.nombre)}
                style={{ transformOrigin: puntoZoom }}
              />
              <button
                type="button"
                className="boton-zoom-producto"
                aria-label={t(zoomActivo ? "Reducir imagen del producto" : "Ampliar imagen del producto")}
                aria-pressed={zoomActivo}
                onClick={() => setZoomActivo((activo) => !activo)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="m15.5 15.5 5 5" />
                  {zoomActivo ? (
                    <path d="M7.5 10.5h6" />
                  ) : (
                    <path d="M10.5 7.5v6M7.5 10.5h6" />
                  )}
                </svg>
              </button>
            </>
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

        <div className="detalle-informacion">
          <p className="categoria-producto">{t(producto.categoria)}</p>
          <h1>{producto.emoji} {t(producto.nombre)}</h1>
          <h2><PrecioProducto producto={producto} /></h2>
          <p>{t(producto.descripcion)}</p>
          {producto.stock !== undefined && (
            <p className={producto.stock === 0 ? "text-danger" : "text-secondary"}>
              {producto.stock === 0 ? t("Sin stock") : t("Stock disponible: {stock}", { stock: producto.stock })}
            </p>
          )}
          {agregarAlCarrito && mostrarAgregar && producto.stock !== 0 && (
            <button type="button" onClick={() => agregarAlCarrito(producto)}>
              {t("Agregar al carrito")}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default DetalleProducto;
