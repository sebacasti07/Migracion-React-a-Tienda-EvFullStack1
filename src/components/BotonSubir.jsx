import { useEffect, useState } from "react";
import { useTranslation } from "../context/LanguageContext";

function BotonSubir() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function actualizarVisibilidad() {
      setVisible(window.scrollY > 250);
    }

    actualizarVisibilidad();
    window.addEventListener("scroll", actualizarVisibilidad, { passive: true });

    return () => window.removeEventListener("scroll", actualizarVisibilidad);
  }, []);

  if (!visible) return null;

  return (
    <button
      className="boton-subir"
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={t("Volver arriba")}
    >
      ↑ {t("Subir")}
    </button>
  );
}

export default BotonSubir;
