import { Link, useParams } from "react-router-dom";
import { useTranslation } from "../context/LanguageContext";

function DetalleBlog({ articulos = [] }) {
  const { t } = useTranslation();
  const { slug } = useParams();
  const articulo = articulos.find((entrada) => entrada.slug === slug);

  if (!articulo) {
    return (
      <section>
        <h2>{t("Artículo no encontrado")}</h2>
        <Link className="boton-articulo btn-volver-glass" to="/blogs">{t("Volver al blog")}</Link>
      </section>
    );
  }

  return (
    <article className="detalle-blog">
      <div className="barra-pagina">
        <Link className="boton-articulo btn-volver-glass" to="/blogs">{t("Volver al blog")}</Link>
      </div>
      <h2>{t(articulo.titulo)}</h2>
      {articulo.parrafos.map((parrafo) => <p key={parrafo}>{t(parrafo)}</p>)}
    </article>
  );
}

export default DetalleBlog;
