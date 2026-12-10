import { useTranslation } from "../context/LanguageContext";

function Cargando({ texto = "Cargando..." }) {
  const { t } = useTranslation();
  return (
    <div className="d-flex align-items-center justify-content-center gap-2 py-5" role="status">
      <div className="spinner-border text-primary" aria-hidden="true" />
      <span>{t(texto)}</span>
    </div>
  );
}

export default Cargando;
