import { useEffect, useState } from "react";
import { ordenesApi, productosApi, usuariosApi } from "../../api/servicios";
import { mensajeError } from "../../api/cliente";
import { formatearPrecio } from "../../utils/formato";
import { ESTADOS, NOMBRE_ESTADO, COLOR_ESTADO, formatearFecha } from "../../utils/ordenes";
import { useTranslation } from "../../context/LanguageContext";

// Dashboard estadístico del panel (admin y vendedor).
// Los datos se calculan en el frontend a partir de los endpoints existentes.
function AdminDashboard() {
  const { t, language } = useTranslation();
  const [ordenes, setOrdenes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([ordenesApi.listar(), productosApi.listar(), usuariosApi.listar()])
      .then(([listaOrdenes, listaProductos, listaUsuarios]) => {
        setOrdenes(listaOrdenes);
        setProductos(listaProductos);
        setUsuarios(listaUsuarios);
      })
      .catch((e) => setError(mensajeError(e)))
      .finally(() => setCargando(false));
  }, []);

  const vigentes = ordenes.filter((o) => o.estado !== "CANCELADA");
  const ventasTotales = vigentes.reduce((suma, o) => suma + o.total, 0);
  const ordenesPorEstado = ESTADOS.reduce(
    (acc, est) => ({ ...acc, [est]: ordenes.filter((o) => o.estado === est).length }),
    {}
  );
  const productosStockBajo = productos.filter((p) => p.stockBajo);
  const productosOferta = productos.filter((p) => p.enOferta);
  const ordenesRecientes = [...ordenes].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, 5);

  const tarjetas = [
    ["Ventas totales", formatearPrecio(ventasTotales), "bg-success"],
    ["Órdenes", ordenes.length, "bg-primary"],
    ["Productos", productos.length, "bg-info text-dark"],
    ["Usuarios", usuarios.length, "bg-secondary"],
    ["Stock crítico", productosStockBajo.length, "bg-danger"],
    ["En oferta", productosOferta.length, "bg-warning text-dark"]
  ];

  if (cargando) return <div className="text-secondary py-4">{t("Cargando estadísticas…")}</div>;

  return (
    <div className="admin-dashboard">
      {error && <div className="alert alert-danger">{t(error)}</div>}
      <div className="row g-3 mb-4">
        {tarjetas.map(([titulo, valor, color]) => (
          <div className="col-6 col-md-4 col-lg-2" key={titulo}>
            <div className="card card-body text-center h-100 border-0 shadow-sm">
              <span className={`badge ${color} mb-2 d-inline-block`}>{t(titulo)}</span>
              <p className="fs-4 fw-bold mb-0 text-body">{valor}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card card-body mb-4">
            <h3 className="h5 mb-3">{t("Órdenes por estado")}</h3>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>{t("Estado")}</th>
                    <th className="text-end">{t("Cantidad")}</th>
                  </tr>
                </thead>
                <tbody>
                  {ESTADOS.map((est) => (
                    <tr key={est}>
                      <td><span className={`badge ${COLOR_ESTADO[est] || "bg-secondary"}`}>{t(NOMBRE_ESTADO[est])}</span></td>
                      <td className="text-end">{ordenesPorEstado[est]}</td>
                    </tr>
                  ))}
                  <tr className="fw-bold">
                    <td>{t("Total")}</td>
                    <td className="text-end">{ordenes.length}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card card-body mb-4">
            <h3 className="h5 mb-3">{t("Productos con stock crítico")}</h3>
            {productosStockBajo.length === 0 ? (
              <p className="text-secondary mb-0">{t("No hay productos con stock crítico.")}</p>
            ) : (
              <ul className="list-group list-group-flush">
                {productosStockBajo.map((p) => (
                  <li className="list-group-item d-flex justify-content-between align-items-center" key={p.id}>
                    <span>{p.codigo} · {p.nombre}</span>
                    <span className="badge bg-danger">{t("Stock {stock}", { stock: p.stock })}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="card card-body">
        <h3 className="h5 mb-3">{t("Órdenes recientes")}</h3>
        {ordenesRecientes.length === 0 ? (
          <p className="text-secondary mb-0">{t("No hay órdenes registradas.")}</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>{t("N°")}</th>
                  <th>{t("Fecha")}</th>
                  <th>{t("Cliente")}</th>
                  <th className="text-end">{t("Total")}</th>
                  <th>{t("Estado")}</th>
                </tr>
              </thead>
              <tbody>
                {ordenesRecientes.map((o) => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{formatearFecha(o.fecha, language)}</td>
                    <td>{o.nombre} {o.apellidos}</td>
                    <td className="text-end">{formatearPrecio(o.total)}</td>
                    <td><span className={`badge ${COLOR_ESTADO[o.estado] || "bg-secondary"}`}>{t(NOMBRE_ESTADO[o.estado])}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
