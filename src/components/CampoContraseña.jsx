import { useState } from "react";
import { useTranslation } from "../context/LanguageContext";

function CampoContraseña(props) {
  const [visible, setVisible] = useState(false);
  const { t } = useTranslation();

  return (
    <div className="campo-password">
      <input {...props} type={visible ? "text" : "password"} />
      <button
        type="button"
        className="boton-mostrar-password"
        aria-controls={props.id}
        aria-pressed={visible}
        onClick={() => setVisible((actual) => !actual)}
      >
        {t(visible ? "Ocultar" : "Mostrar")}
      </button>
    </div>
  );
}

export default CampoContraseña;
