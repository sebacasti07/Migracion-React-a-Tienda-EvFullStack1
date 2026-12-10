import { useTranslation } from "../context/LanguageContext";

function Nosotros({ contenido }) {
  const { t } = useTranslation();
  return (
    <div className="pagina-nosotros">
      <section className="seccion-contacto">
        <h2>{t(contenido.titulo)}</h2>
        <div className="informacion-contacto">
          <div>
            <h3>{t(contenido.subtitulo)}</h3>
            {contenido.parrafos.map((parrafo, index) => <p key={index}>{t(parrafo)}</p>)}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Nosotros;
