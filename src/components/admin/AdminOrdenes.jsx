import { useEffect, useState } from "react";
import { ordenesApi } from "../../api/servicios";
import { mensajeError } from "../../api/cliente";
import { formatearPrecio } from "../../utils/formato";
import DetalleOrden from "../DetalleOrden";
import { useConfirmacion } from "./DialogoConfirmacion";
import Cargando from "../Cargando";
import { COLOR_ESTADO, ESTADOS_ORDEN as ESTADOS, NOMBRE_ESTADO, formatearFecha } from "../../utils/ordenes";
import { useTranslation } from "../../context/LanguageContext";

// Órdenes: ADMIN y VENDEDOR ven la lista y el detalle (GET /api/v1/ordenes).
// Solo ADMIN (puedeEditar) cambia el estado o elimina.
function AdminOrdenes({ puedeEditar, recargarCatalogo }) {
  const { t, language } = useTranslation();
  const [ordenes, setOrdenes] = useState([]);
  const [seleccionada, setSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [aviso, setAviso] = useState(null);
  const { confirmar, dialogo } = useConfirmacion();

  function cargar() {
    return ordenesApi
      .listar()
      .then(setOrdenes)
      .catch((e) => setAviso({ tipo: "danger", texto: mensajeError(e) }))
      .finally(() => setCargando(false));
  }

  useEffect(() => {
    ordenesApi
      .listar()
      .then(setOrdenes)
      .catch((e) => setAviso({ tipo: "danger", texto: mensajeError(e) }))
      .finally(() => setCargando(false));
  }, []);

  async function verDetalle(id) {
    try {
      setSeleccionada(await ordenesApi.obtener(id));
    } catch (e) {
      setAviso({ tipo: "danger", texto: mensajeError(e) });
    }
  }

  function cambiarEstado(orden, estado) {
    const ejecutar = async () => {
      try {
        const actualizada = await ordenesApi.cambiarEstado(orden.id, estado);
        setSeleccionada(actualizada);
        setAviso({
          tipo: "success",
          texto: "Orden #{id} marcada como {estado}.",
          valores: { id: orden.id, estado: NOMBRE_ESTADO[estado] }
        });
        await cargar();
        if (estado === "CANCELADA") recargarCatalogo?.();
      } catch (e) {
        setAviso({ tipo: "danger", texto: mensajeError(e) });
      }
    };
    if (estado === "CANCELADA") {
      confirmar(t("¿Cancelar la orden #{id}? Se devolverá el stock.", { id: orden.id }), ejecutar, true);
    } else {
      ejecutar();
    }
  }

  function eliminar(orden) {
    confirmar(t("¿Eliminar la orden #{id}?", { id: orden.id }), async () => {
      try {
        await ordenesApi.eliminar(orden.id);
        setSeleccionada(null);
        setAviso({ tipo: "success", texto: "Orden eliminada." });
        await cargar();
        recargarCatalogo?.();
      } catch (e) {
        setAviso({ tipo: "danger", texto: mensajeError(e) });
      }
    }, true);
  }

  if (cargando) return <Cargando texto={t("Cargando órdenes...")} />;

  return (
    <div>
      <h3>{t("Órdenes ({cantidad})", { cantidad: ordenes.length })}</h3>
      {aviso && <div className={`alert alert-${aviso.tipo} py-2`} role="status">{t(aviso.texto, aviso.valores)}</div>}
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>{t("N°")}</th>
              <th>{t("Fecha")}</th>
              <th>{t("Cliente")}</th>
              <th>{t("Comuna")}</th>
              <th className="text-end">{t("Total")}</th>
              <th>{t("Estado")}</th>
              <th className="text-end">{t("Acciones")}</th>
            </tr>
          </thead>
          <tbody>
            {ordenes.map((o) => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>{formatearFecha(o.fecha, language)}</td>
                <td>{o.nombre} {o.apellidos}</td>
                <td>{o.comuna}</td>
                <td className="text-end">{formatearPrecio(o.total)}</td>
                <td><span className={`badge ${COLOR_ESTADO[o.estado]}`}>{t(NOMBRE_ESTADO[o.estado])}</span></td>
                <td className="text-end">
                  <button type="button" className="btn btn-sm btn-outline-info" onClick={() => verDetalle(o.id)}>{t("Ver detalle")}</button>
                </td>
              </tr>
            ))}
            {ordenes.length === 0 && (
              <tr><td colSpan={7} className="text-secondary">{t("Todavía no hay órdenes.")}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {seleccionada && (
        <div
          className="confirmacion-admin-overlay"
          onClick={(e) => e.target === e.currentTarget && setSeleccionada(null)}
          onKeyDown={(e) => e.key === "Escape" && setSeleccionada(null)}
        >
          <div className="card card-body detalle-admin detalle-admin--ancho" role="dialog" aria-modal="true" aria-label={t("Orden #{id}", { id: seleccionada.id })}>
            <DetalleOrden orden={seleccionada} />
            {puedeEditar && seleccionada.estado !== "CANCELADA" && (
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <label htmlFor="estado-orden" className="me-1">{t("Cambiar estado:")}</label>
                <select
                  id="estado-orden"
                  className="form-select form-select-sm w-auto"
                  value={seleccionada.estado}
                  onChange={(e) => cambiarEstado(seleccionada, e.target.value)}
                >
                  {ESTADOS.map((est) => <option key={est} value={est}>{t(NOMBRE_ESTADO[est])}</option>)}
                </select>
              </div>
            )}
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-warning" autoFocus onClick={() => setSeleccionada(null)}>{t("Cerrar")}</button>
              {puedeEditar && (
                <button type="button" className="btn btn-outline-danger" onClick={() => eliminar(seleccionada)}>{t("Eliminar orden")}</button>
              )}
            </div>
          </div>
        </div>
      )}
      {dialogo}
    </div>
  );
}

export default AdminOrdenes;
