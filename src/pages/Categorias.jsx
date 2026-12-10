import { Link } from "react-router-dom";
import Cargando from "../components/Cargando";
import { formatearPrecio } from "../utils/formato";
import { useTranslation } from "../context/LanguageContext";

// Vista de categorías: una tarjeta por categoría con cantidad de productos y precio desde.
function Categorias({ productos = [], categorias = [], cargando = false }) {
  const { t } = useTranslation();
  if (cargando) return <Cargando texto={t("Cargando categorías...")} />;

  return (
    <section className="pagina-categorias">
      <h2>{t("Categorías")}</h2>
      <p className="descripcion-seccion">{t("Elige una categoría para ver sus productos.")}</p>

      <div className="row g-4">
        {categorias.map((categoria) => {
          const suyos = productos.filter((p) => p.categoria === categoria.nombre);
          const imagen = suyos.find((p) => p.imagen)?.imagen;
          const desde = suyos.length ? Math.min(...suyos.map((p) => p.precioFinal ?? p.precio)) : null;
          return (
            <div className="col-12 col-sm-6 col-lg-4" key={categoria.id}>
              <Link
                to={`/productos?categoria=${encodeURIComponent(categoria.nombre)}`}
                className="card h-100 text-decoration-none tarjeta-categoria categoria-card"
              >
                <div className="categoria-imagen-wrapper">
                  {imagen ? (
                    <img src={imagen} alt="" />
                  ) : (
                    <div className="imagen-producto-placeholder"><span aria-hidden="true">🛍️</span></div>
                  )}
                </div>
                <div className="card-body">
                  <h3 className="card-title h5">{t(categoria.nombre)}</h3>
                  <p className="card-text text-secondary mb-1">{categoria.descripcion}</p>
                  <p className="card-text mb-0">
                    {t(suyos.length === 1 ? "{cantidad} producto" : "{cantidad} productos", { cantidad: suyos.length })}
                    {desde !== null && <> · {t("desde")} <strong>{formatearPrecio(desde)}</strong></>}
                  </p>
                </div>
              </Link>
            </div>
          );
        })}
        {categorias.length === 0 && <p role="status">{t("No hay categorías disponibles.")}</p>}
      </div>
    </section>
  );
}

export default Categorias;
