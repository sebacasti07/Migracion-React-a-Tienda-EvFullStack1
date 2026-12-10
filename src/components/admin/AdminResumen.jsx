import { useEffect, useMemo, useState } from "react";
import { ordenesApi, productosApi } from "../../api/servicios";
import { mensajeError } from "../../api/cliente";
import { formatearPrecio } from "../../utils/formato";
import { NOMBRE_ESTADO, formatearFecha } from "../../utils/ordenes";
import { useTranslation } from "../../context/LanguageContext";

function valorOrden(orden) {
  return Number(orden.total) || 0;
}

function contarEstados(ordenes, estados) {
  return ordenes.filter((orden) => estados.includes(orden.estado)).length;
}

function MiniBarras({ valores = [] }) {
  const { t } = useTranslation();
  const maximo = Math.max(...valores, 1);

  return (
    <svg className="resumen-mini-grafico resumen-mini-barras" viewBox="0 0 96 48" role="img" aria-label={t("Tendencia de ventas")}>
      {valores.map((valor, indice) => {
        const altura = Math.max((valor / maximo) * 38, 3);
        return (
          <rect
            key={`${indice}-${valor}`}
            x={indice * 18 + 4}
            y={44 - altura}
            width="11"
            height={altura}
            rx="3"
          />
        );
      })}
    </svg>
  );
}

function MiniLinea({ valores = [] }) {
  const { t } = useTranslation();
  const maximo = Math.max(...valores, 1);
  const puntos = valores.map((valor, indice) => {
    const x = valores.length === 1 ? 48 : 5 + (indice * 86) / (valores.length - 1);
    const y = 41 - (valor / maximo) * 32;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg className="resumen-mini-grafico resumen-mini-linea" viewBox="0 0 96 48" role="img" aria-label={t("Tendencia de órdenes")}>
      <polyline points={puntos} />
      {valores.map((valor, indice) => {
        const x = valores.length === 1 ? 48 : 5 + (indice * 86) / (valores.length - 1);
        const y = 41 - (valor / maximo) * 32;
        return <circle key={`${indice}-${valor}`} cx={x} cy={y} r="2.5" />;
      })}
    </svg>
  );
}

function curvaSvg(valores, maximo, ancho = 640, alto = 220) {
  if (!valores.length) return "";
  const margenX = 28;
  const margenY = 24;
  const amplitud = alto - margenY * 2;
  const puntos = valores.map((dato, indice) => ({
    x: valores.length === 1 ? ancho / 2 : margenX + (indice * (ancho - margenX * 2)) / (valores.length - 1),
    y: alto - margenY - (dato.valor / Math.max(maximo, 1)) * amplitud
  }));
  return puntos.reduce((path, punto, indice) => {
    if (indice === 0) return `M ${punto.x} ${punto.y}`;
    const anterior = puntos[indice - 1];
    const controlX = (anterior.x + punto.x) / 2;
    return `${path} Q ${controlX} ${anterior.y} ${punto.x} ${punto.y}`;
  }, "");
}

function sumarVentasPorFecha(ordenes, language = "es") {
  const locale = language === "en" ? "en-US" : "es-CL";
  const porFecha = new Map();
  ordenes.forEach((orden) => {
    const fecha = new Date(orden.fecha);
    if (Number.isNaN(fecha.getTime())) return;
    const clave = fecha.toISOString().slice(0, 10);
    const dato = porFecha.get(clave) ?? { label: fecha.toLocaleDateString(locale, { day: "2-digit", month: "short" }), valor: 0, ordenes: 0 };
    dato.valor += valorOrden(orden);
    dato.ordenes += 1;
    porFecha.set(clave, dato);
  });
  return [...porFecha.entries()]
    .sort(([fechaA], [fechaB]) => fechaA.localeCompare(fechaB))
    .slice(-8)
    .map(([, dato]) => dato);
}

function sumarVentasPorCategoria(ordenes, productos, categorias) {
  const productoPorId = new Map(productos.map((producto) => [String(producto.id), producto]));
  const categoriaPorId = new Map(categorias.map((categoria) => [String(categoria.id), categoria.nombre]));
  const porCategoria = new Map();

  ordenes.forEach((orden) => {
    const detalles = Array.isArray(orden.detalles) ? orden.detalles : [];
    if (!detalles.length) {
      const dato = porCategoria.get("Sin categoría") ?? { label: "Sin categoría", valor: 0, ordenes: 0 };
      dato.valor += valorOrden(orden);
      dato.ordenes += 1;
      porCategoria.set("Sin categoría", dato);
      return;
    }

    const ordenCategorias = new Set();
    detalles.forEach((detalle) => {
      const producto = productoPorId.get(String(detalle.productoId));
      const categoria = detalle.categoria
        ?? producto?.categoria
        ?? categoriaPorId.get(String(producto?.categoriaId))
        ?? "Sin categoría";
      const subtotal = Number(detalle.subtotal) || (Number(detalle.precioUnitario) || 0) * (Number(detalle.cantidad) || 0);
      const dato = porCategoria.get(categoria) ?? { label: categoria, valor: 0, ordenes: 0 };
      dato.valor += subtotal;
      porCategoria.set(categoria, dato);
      ordenCategorias.add(categoria);
    });
    ordenCategorias.forEach((categoria) => {
      porCategoria.get(categoria).ordenes += 1;
    });
  });

  return [...porCategoria.values()].sort((a, b) => b.valor - a.valor).slice(0, 8);
}

function GraficoVentas({ datos }) {
  const { t } = useTranslation();
  const [modo, setModo] = useState("fecha");
  const [tooltip, setTooltip] = useState(null);
  const datosGrafico = modo === "fecha" ? datos.fecha : datos.categoria;
  const maxVentas = Math.max(...datosGrafico.map((dato) => dato.valor), 1);
  const maxOrdenes = Math.max(...datosGrafico.map((dato) => dato.ordenes), 1);
  const ventasPath = curvaSvg(datosGrafico, maxVentas);
  const ordenesPath = curvaSvg(
    datosGrafico.map((dato) => ({ ...dato, valor: dato.ordenes })),
    maxOrdenes
  );
  const puntos = datosGrafico.map((dato, indice) => ({
    ...dato,
    x: datosGrafico.length === 1 ? 320 : 28 + (indice * 584) / (datosGrafico.length - 1),
    y: 196 - (dato.valor / maxVentas) * 172
  }));

  return (
    <section className="resumen-panel resumen-panel-grafico" aria-labelledby="grafico-ventas-titulo">
      <div className="resumen-panel-cabecera">
        <div>
          <p className="resumen-etiqueta">{t("RENDIMIENTO")}</p>
          <h3 id="grafico-ventas-titulo">{t("Analítica de Ventas y Órdenes")}</h3>
        </div>
        <div className="resumen-filtros" role="group" aria-label={t("Agrupar analítica")}>
          <button type="button" className={modo === "fecha" ? "activo" : ""} aria-pressed={modo === "fecha"} onClick={() => { setModo("fecha"); setTooltip(null); }}>{t("Por Fecha")}</button>
          <button type="button" className={modo === "categoria" ? "activo" : ""} aria-pressed={modo === "categoria"} onClick={() => { setModo("categoria"); setTooltip(null); }}>{t("Por Categoría")}</button>
        </div>
      </div>
      {datosGrafico.length === 0 ? (
        <p className="resumen-vacio">{t("No hay órdenes para graficar.")}</p>
      ) : (
        <>
          <div className="resumen-leyenda" aria-label={t("Series del gráfico")}>
            <span><i className="resumen-leyenda-ventas" />{t("Ventas")}</span>
            <span><i className="resumen-leyenda-ordenes" />{t("Órdenes")}</span>
          </div>
          <div className="resumen-grafico-contenedor">
            <svg className="resumen-grafico" viewBox="0 0 640 240" role="img" aria-label={t("Ventas y órdenes agrupadas {modo}", { modo: t(modo === "fecha" ? "por fecha" : "por categoría") })}>
              <defs>
                <linearGradient id="relleno-ventas-resumen" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#f28c00" stopOpacity=".34" />
                  <stop offset="100%" stopColor="#f28c00" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[48, 96, 144, 192].map((y) => <line key={y} className="resumen-linea-guia" x1="28" x2="612" y1={y} y2={y} />)}
              <path className="resumen-area-ventas" d={`${ventasPath} L ${puntos[puntos.length - 1].x} 208 L ${puntos[0].x} 208 Z`} />
              <path className="resumen-curva resumen-curva-ventas" d={ventasPath} />
              <path className="resumen-curva resumen-curva-ordenes" d={ordenesPath} />
              {puntos.map((punto, indice) => {
                const yOrdenes = 196 - (punto.ordenes / maxOrdenes) * 172;
                return (
                  <g
                    key={`${punto.label}-${indice}`}
                    className="resumen-punto-interactivo"
                    onMouseEnter={() => setTooltip({ ...punto, x: punto.x, y: punto.y })}
                    onMouseLeave={() => setTooltip(null)}
                    onFocus={() => setTooltip({ ...punto, x: punto.x, y: punto.y })}
                    onBlur={() => setTooltip(null)}
                  >
                    <circle className="resumen-punto-respaldo" cx={punto.x} cy={punto.y} r="14" />
                    <circle className="resumen-punto-ventas" cx={punto.x} cy={punto.y} r="4" tabIndex="0" aria-label={t("{etiqueta}: ventas {ventas}, {cantidad} órdenes", { etiqueta: punto.label, ventas: formatearPrecio(punto.valor), cantidad: punto.ordenes })} />
                    <circle className="resumen-punto-ordenes" cx={punto.x} cy={yOrdenes} r="3.5" />
                    <title>{t("{etiqueta}: ventas {ventas}, {cantidad} órdenes", { etiqueta: punto.label, ventas: formatearPrecio(punto.valor), cantidad: punto.ordenes })}</title>
                  </g>
                );
              })}
            </svg>
            {tooltip && (
              <div className="resumen-grafico-tooltip" style={{ left: `${(tooltip.x / 640) * 100}%`, top: `${(tooltip.y / 240) * 100}%` }} role="status">
                <strong>{tooltip.label}</strong>
                <span>{t("Ventas:")} {formatearPrecio(tooltip.valor)}</span>
                <span>{t("Órdenes:")} {tooltip.ordenes}</span>
              </div>
            )}
          </div>
          <div className="resumen-eje-labeles">
            {datosGrafico.map((dato, indice) => <span key={`${dato.label}-${indice}`}>{dato.label}</span>)}
          </div>
        </>
      )}
    </section>
  );
}

function AdminResumen({ productos = [], categorias = [], puedeEditar = false, onReponer }) {
  const { t, language } = useTranslation();
  const [ordenes, setOrdenes] = useState([]);
  const [criticos, setCriticos] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([ordenesApi.listar(), productosApi.stockCritico()])
      .then(([listaOrdenes, listaCriticos]) => {
        setOrdenes(listaOrdenes);
        setCriticos(listaCriticos);
      })
      .catch((e) => setError(mensajeError(e)));
  }, []);

  const ventas = ordenes
    .filter((orden) => orden.estado !== "CANCELADA")
    .reduce((suma, orden) => suma + valorOrden(orden), 0);
  const ordenesCompletadas = contarEstados(ordenes, ["ENTREGADA"]);
  const ordenesPendientes = contarEstados(ordenes, ["PAGADA", "ENVIADA"]);
  const porcentajeSaludable = productos.length
    ? Math.round(((productos.length - Math.min(criticos.length, productos.length)) / productos.length) * 100)
    : 100;
  const ultimasVentas = useMemo(() => sumarVentasPorFecha(ordenes, language).map((dato) => dato.valor), [ordenes, language]);
  const datosGrafico = useMemo(() => ({
    fecha: sumarVentasPorFecha(ordenes, language),
    categoria: sumarVentasPorCategoria(ordenes, productos, categorias)
  }), [ordenes, productos, categorias, language]);
  const productosPorCategoria = categorias.map((categoria) => ({
    nombre: categoria.nombre,
    cantidad: productos.filter((producto) => String(producto.categoriaId) === String(categoria.id) || producto.categoria === categoria.nombre).length
  }));
  const estados = ["PAGADA", "ENVIADA", "ENTREGADA", "CANCELADA"].map((estado) => ({
    estado,
    cantidad: contarEstados(ordenes, [estado])
  }));
  const maxCategoria = Math.max(...productosPorCategoria.map((categoria) => categoria.cantidad), 1);
  const maxEstado = Math.max(...estados.map((estado) => estado.cantidad), 1);
  const ordenesRecientes = [...ordenes]
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
    .slice(0, 5);

  return (
    <div className="admin-resumen">
      {error && <div className="alert alert-danger" role="alert">{t(error)}</div>}

      <div className="row g-3 resumen-kpis">
        <div className="col-12 col-sm-6 col-xl-3">
          <article className="resumen-kpi resumen-kpi-ventas">
            <div className="resumen-kpi-cabecera"><span>{t("Ventas totales")}</span><span className="resumen-badge resumen-badge-verde">{t("Activo")}</span></div>
            <div className="resumen-kpi-cuerpo"><strong>{formatearPrecio(ventas)}</strong><MiniBarras valores={ultimasVentas.slice(-5)} /></div>
            <p>{t("Ventas no canceladas")}</p>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <article className="resumen-kpi resumen-kpi-ordenes">
            <div className="resumen-kpi-cabecera"><span>{t("Órdenes")}</span><span className="resumen-badge resumen-badge-naranja">{t("{completas} completas · {pendientes} pendientes", { completas: ordenesCompletadas, pendientes: ordenesPendientes })}</span></div>
            <div className="resumen-kpi-cuerpo"><strong>{ordenes.length}</strong><MiniLinea valores={ordenes.slice(-5).map((orden) => valorOrden(orden))} /></div>
            <p>{t("Actividad registrada")}</p>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <article className="resumen-kpi resumen-kpi-productos">
            <div className="resumen-kpi-cabecera"><span>{t("Productos en catálogo")}</span><span className="resumen-kpi-icono" aria-hidden="true">◆</span></div>
            <div className="resumen-kpi-cuerpo"><strong>{productos.length}</strong></div>
            <span className="resumen-pill-inferior">{t("{cantidad} categorías activas", { cantidad: categorias.length })}</span>
          </article>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <article className="resumen-kpi resumen-kpi-stock">
            <div className="resumen-kpi-cabecera"><span>{t("Stock crítico")}</span><span className="resumen-badge resumen-badge-rojo">{t("En riesgo")}</span></div>
            <div className="resumen-kpi-cuerpo"><strong>{criticos.length}</strong></div>
            <div className="resumen-salud-stock" role="img" aria-label={t("{porcentaje}% del catálogo sin stock crítico", { porcentaje: porcentajeSaludable })}>
              <div><span style={{ width: `${porcentajeSaludable}%` }} /></div>
              <small>{t("{porcentaje}% inventario saludable", { porcentaje: porcentajeSaludable })}</small>
            </div>
          </article>
        </div>
      </div>

      <div className="row g-3 resumen-fila-analitica">
        <div className="col-12 col-lg-8">
          <GraficoVentas datos={datosGrafico} />
        </div>
        <div className="col-12 col-lg-4">
          <section className="resumen-panel resumen-panel-distribucion" aria-labelledby="distribucion-titulo">
            <div className="resumen-panel-cabecera">
              <div><p className="resumen-etiqueta">{t("INVENTARIO Y FLUJO")}</p><h3 id="distribucion-titulo">{t("Distribución por Categoría / Estado")}</h3></div>
            </div>
            <h4>{t("Productos por categoría")}</h4>
            {productosPorCategoria.length ? productosPorCategoria.map((categoria) => (
              <div className="resumen-progreso-item" key={categoria.nombre}>
                <div><span>{categoria.nombre}</span><strong>{categoria.cantidad}</strong></div>
                <div className="resumen-progreso"><span className="resumen-progreso-categoria" style={{ width: `${(categoria.cantidad / maxCategoria) * 100}%` }} /></div>
              </div>
            )) : <p className="resumen-vacio">{t("No hay categorías registradas.")}</p>}
            <h4 className="resumen-subtitulo-estados">{t("Órdenes por estado")}</h4>
            {estados.map(({ estado, cantidad }) => (
              <div className="resumen-progreso-item" key={estado}>
                <div><span>{t(NOMBRE_ESTADO[estado] ?? estado)}</span><strong>{ordenes.length ? Math.round((cantidad / ordenes.length) * 100) : 0}%</strong></div>
                <div className="resumen-progreso"><span className={`resumen-progreso-estado resumen-estado-${estado.toLowerCase()}`} style={{ width: `${(cantidad / maxEstado) * 100}%` }} /></div>
              </div>
            ))}
          </section>
        </div>
      </div>

      <div className="row g-3 resumen-fila-operativa">
        <div className="col-12 col-lg-6">
          <section className="resumen-panel resumen-panel-stock" aria-labelledby="stock-critico-titulo">
            <div className="resumen-panel-cabecera">
              <div><p className="resumen-etiqueta">{t("ACCIÓN REQUERIDA")}</p><h3 id="stock-critico-titulo">{t("Productos con stock crítico")}</h3></div>
              <span className="resumen-contador-rojo">{criticos.length}</span>
            </div>
            {criticos.length === 0 ? <p className="resumen-vacio">{t("No hay productos con stock crítico.")}</p> : (
              <ul className="resumen-lista-stock">
                {criticos.map((producto) => {
                  const nivel = Math.min(100, Math.round((Number(producto.stock) / Math.max(Number(producto.stockCritico) * 2, 1)) * 100));
                  return (
                    <li key={producto.id}>
                      <div className="resumen-producto-critico">
                        <div className="resumen-producto-identidad"><span className="resumen-producto-icono" aria-hidden="true">!</span><div><strong>{producto.nombre}</strong><small>{producto.codigo}</small></div></div>
                        <span className="resumen-badge resumen-badge-rojo">{t("Stock {stock} / crítico {critico}", { stock: producto.stock, critico: producto.stockCritico })}</span>
                      </div>
                      <div className="resumen-progreso"><span className="resumen-progreso-stock" style={{ width: `${nivel}%` }} /></div>
                      {puedeEditar && <button type="button" className="resumen-boton-reponer" aria-label={t("Reponer stock de {nombre}", { nombre: producto.nombre })} onClick={() => onReponer?.(producto)}>{t("Reponer")}</button>}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
        <div className="col-12 col-lg-6">
          <section className="resumen-panel resumen-panel-ordenes" aria-labelledby="ordenes-recientes-titulo">
            <div className="resumen-panel-cabecera">
              <div><p className="resumen-etiqueta">{t("MOVIMIENTOS")}</p><h3 id="ordenes-recientes-titulo">{t("Actividad Reciente de Órdenes")}</h3></div>
              <span className="resumen-contador-naranja">{ordenesRecientes.length}</span>
            </div>
            {ordenesRecientes.length === 0 ? <p className="resumen-vacio">{t("No hay órdenes registradas.")}</p> : (
              <ul className="resumen-lista-ordenes">
                {ordenesRecientes.map((orden) => (
                  <li key={orden.id}>
                    <span className="resumen-avatar-orden" aria-hidden="true">♙</span>
                    <div className="resumen-datos-orden"><strong>{t("Orden #{id}", { id: orden.id })}</strong><small>{orden.nombre} {orden.apellidos}</small><small>{Number.isNaN(new Date(orden.fecha).getTime()) ? t("Fecha no disponible") : formatearFecha(orden.fecha, language)}</small></div>
                    <div className="resumen-total-orden"><strong>{formatearPrecio(valorOrden(orden))}</strong><span className={`resumen-estado-pill resumen-estado-${String(orden.estado).toLowerCase()}`}>{t(NOMBRE_ESTADO[orden.estado] ?? orden.estado)}</span></div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default AdminResumen;
