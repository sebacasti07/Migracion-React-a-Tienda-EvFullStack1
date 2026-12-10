import { Link } from "react-router-dom";
import { useTranslation } from "../context/LanguageContext";

function AccesoDenegado() {
  const { t } = useTranslation();
  return (
    <section className="pagina-compra text-center py-5">
      <p className="display-4" aria-hidden="true">🔒</p>
      <h2>{t("Acceso denegado")}</h2>
      <p>{t("Tu cuenta no tiene permisos para ver esta página.")}</p>
      <Link to="/" className="btn btn-warning fw-bold">{t("Volver al inicio")}</Link>
    </section>
  );
}

export default AccesoDenegado;
