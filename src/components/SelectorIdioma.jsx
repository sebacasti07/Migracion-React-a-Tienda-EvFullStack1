import { useTranslation } from "../context/LanguageContext";

function SelectorIdioma() {
  const { language, setLanguage, t } = useTranslation();

  function cambiarIdioma() {
    setLanguage(language === "es" ? "en" : "es");
  }

  return (
    <button
      className="selector-idioma"
      type="button"
      onClick={cambiarIdioma}
      aria-label={`${t("Cambiar idioma")}: ${language.toUpperCase()}`}
      title={t("Cambiar idioma")}
    >
      {language.toUpperCase()}
    </button>
  );
}

export default SelectorIdioma;
