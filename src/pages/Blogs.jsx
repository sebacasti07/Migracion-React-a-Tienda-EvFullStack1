import { Link } from "react-router-dom";
import { useTranslation } from "../context/LanguageContext";

function Blogs({ articulos = [] }) {
  const { t } = useTranslation();
  return (
    <section>
      <h2>{t("Blog")}</h2>
      <div className="lista-blogs">
        {articulos.map((articulo) => (
          <article className="tarjeta-producto" key={articulo.slug}>
            <h3>{t(articulo.titulo)}</h3>
            <p>{t(articulo.resumen)}</p>
            <Link className="boton-articulo" to={`/blogs/${articulo.slug}`}>
              {t("Leer artículo")} <span aria-hidden="true">&rarr;</span>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Blogs;
