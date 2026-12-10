import { useTranslation } from "../context/LanguageContext";

function PieSitio() {
  const { t } = useTranslation();
  return (
    <footer className="pie-sitio">
      <p>&copy; 2026 {t("Mi Tienda En Línea. Todos los derechos reservados.")}</p>
    </footer>
  );
}

export default PieSitio;
