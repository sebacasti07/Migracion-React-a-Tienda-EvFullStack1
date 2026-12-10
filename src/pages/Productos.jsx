import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import ListaProductos from "../components/ListaProductos";
import NavbarLateral from "../components/NavbarLateral";
import Cargando from "../components/Cargando";
import SelectorOrdenGlass from "../components/SelectorOrdenGlass";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "../context/LanguageContext";

// Catálogo. Los productos llegan desde GET /api/v1/productos (hook useCatalogo en App).
function Productos({ agregarAlCarrito, catalogo }) {
  const { t } = useTranslation();
  const { productos = [], categorias = [], cargando, error, recargar } = catalogo ?? {};
  const [searchParams] = useSearchParams();
  const categoria = searchParams.get("categoria");
  const [busqueda, setBusqueda] = useState("");
  const [ordenPrecio, setOrdenPrecio] = useState("desc");
  const opcionesOrden = [
    { value: "desc", label: t("Mayor a menor") },
    { value: "asc", label: t("Menor a mayor") }
  ];
  const { puede, autenticado } = useAuth();
  // Sin sesión se puede mirar; al agregar se pide iniciar sesión en el carrito
  const mostrarAgregar = !autenticado || puede("tienda.comprar");

  return (
    <section className="pagina-productos">
      <h2>{categoria || t("Todos nuestros productos")}</h2>

      <p className="descripcion-seccion">
        {categoria
          ? t("Productos de la categoría {categoria}.", { categoria })
          : t("Explora nuestro catálogo de productos.")}
      </p>

      <div className="controles-catalogo">
        <div className={`barra-busqueda-productos${busqueda ? " expandida" : ""}`}>
          <label htmlFor="buscar-productos">{t("Buscar productos")}</label>
          <div className="buscador-glass-wrapper">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input
              id="buscar-productos"
              type="search"
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              placeholder={t("Buscar por nombre...")}
            />
          </div>
        </div>
        <div className="orden-productos">
          <label id="orden-precio-etiqueta" htmlFor="orden-precio">{t("Ordenar por")}</label>
          <SelectorOrdenGlass
            id="orden-precio"
            labelId="orden-precio-etiqueta"
            value={ordenPrecio}
            options={opcionesOrden}
            onChange={setOrdenPrecio}
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
          <span>{t(error)}</span>
          <button type="button" className="btn btn-sm btn-outline-light" onClick={recargar}>{t("Reintentar")}</button>
        </div>
      )}

      <div className="layout-tienda">
        <NavbarLateral productos={productos} categorias={categorias} mostrarCarrito={mostrarAgregar} />
        <div className="productos-catalogo">
          {cargando ? (
            <Cargando texto={t("Cargando productos...")} />
          ) : (
            <ListaProductos
              productos={productos}
              agregarAlCarrito={agregarAlCarrito}
              categoria={categoria}
              busqueda={busqueda}
              ordenPrecio={ordenPrecio}
              mostrarAgregar={mostrarAgregar}
            />
          )}
        </div>
      </div>
    </section>
  );
}

export default Productos;
