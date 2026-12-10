import { useTranslation } from "../context/LanguageContext";

function Titulo() {
  const { t } = useTranslation();
  return (
    <h1>{t("Mi Tienda En Línea")}</h1>
  );
}

export default Titulo;