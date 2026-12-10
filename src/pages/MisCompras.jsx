import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DetalleOrden from "../components/DetalleOrden";
import { COLOR_ESTADO, NOMBRE_ESTADO, formatearFecha } from "../utils/ordenes";
import Cargando from "../components/Cargando";
import { ordenesApi } from "../api/servicios";
import { mensajeError } from "../api/cliente";
import { formatearPrecio } from "../utils/formato";
import { useTranslation } from "../context/LanguageContext";

// Historial del usuario conectado: GET /api/v1/ordenes/mias
function MisCompras() {
  const { t, language } = useTranslation();
  const [ordenes, setOrdenes] = useState([]);
  const [abierta, setAbierta] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    ordenesApi
      .mias()
      .then(setOrdenes)
      .catch((e) => setError(mensajeError(e)))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <Cargando texto={t("Cargando tus compras...")} />;

  return (
    <section className="pagina-compras">
      <h2>{t("Mis compras")}</h2>
      {error && <div className="alert alert-danger">{t(error)}</div>}
      {!error && ordenes.length === 0 && (
        <div className="mis-compras-vacias">
          <p>{t("Todavía no tienes compras.")}</p>
          <Link className="btn-glass-cta" to="/productos">{t("Ir a la tienda")}</Link>
        </div>
      )}
      <div className="list-group">
        {ordenes.map((orden) => (
          <div className="list-group-item" key={orden.id}>
            <button
              type="button"
              className="btn btn-link text-start text-decoration-none w-100 p-0 d-flex flex-wrap justify-content-between gap-2"
              onClick={() => setAbierta(abierta === orden.id ? null : orden.id)}
              aria-expanded={abierta === orden.id}
            >
              <span>{t("Orden #{id} · {fecha}", { id: orden.id, fecha: formatearFecha(orden.fecha, language) })}</span>
              <span>
                <span className={`badge ${COLOR_ESTADO[orden.estado]} me-2`}>{t(NOMBRE_ESTADO[orden.estado])}</span>
                <strong>{formatearPrecio(orden.total)}</strong>
              </span>
            </button>
            {abierta === orden.id && <div className="mt-3"><DetalleOrden orden={orden} /></div>}
          </div>
        ))}
      </div>
    </section>
  );
}

export default MisCompras;
