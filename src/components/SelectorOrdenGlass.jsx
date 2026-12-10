import { useEffect, useId, useRef, useState } from "react";

function SelectorOrdenGlass({ id, labelId, value, options, onChange }) {
  const generatedId = useId();
  const selectorId = id ?? `selector-orden-${generatedId}`;
  const listboxId = `${selectorId}-opciones`;
  const contenedorRef = useRef(null);
  const triggerRef = useRef(null);
  const [abierto, setAbierto] = useState(false);
  const indiceSeleccionado = Math.max(0, options.findIndex((opcion) => opcion.value === value));
  const [indiceActivo, setIndiceActivo] = useState(indiceSeleccionado);
  const opcionSeleccionada = options[indiceSeleccionado];

  useEffect(() => {
    if (!abierto) return undefined;

    function cerrarAlHacerClickFuera(event) {
      if (!contenedorRef.current?.contains(event.target)) setAbierto(false);
    }

    function cerrarConEscape(event) {
      if (event.key !== "Escape") return;
      setAbierto(false);
      triggerRef.current?.focus();
    }

    document.addEventListener("mousedown", cerrarAlHacerClickFuera);
    document.addEventListener("keydown", cerrarConEscape);
    return () => {
      document.removeEventListener("mousedown", cerrarAlHacerClickFuera);
      document.removeEventListener("keydown", cerrarConEscape);
    };
  }, [abierto]);

  function seleccionar(opcion, event) {
    onChange(opcion.value);
    setIndiceActivo(options.findIndex((actual) => actual.value === opcion.value));
    setAbierto(false);
    event?.currentTarget?.blur();
    triggerRef.current?.blur();
  }

  function manejarTeclado(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIndiceActivo((actual) => {
        const indiceBase = abierto ? actual : indiceSeleccionado;
        return (
        event.key === "ArrowDown"
          ? (indiceBase + 1) % options.length
          : (indiceBase - 1 + options.length) % options.length
        );
      });
      if (!abierto) setAbierto(true);
    } else if (event.key === "Home" && abierto) {
      event.preventDefault();
      setIndiceActivo(0);
    } else if (event.key === "End" && abierto) {
      event.preventDefault();
      setIndiceActivo(options.length - 1);
    } else if ((event.key === "Enter" || event.key === " ") && abierto) {
      event.preventDefault();
      if (options[indiceActivo]) seleccionar(options[indiceActivo]);
    } else if (event.key === "Escape" && abierto) {
      event.preventDefault();
      setAbierto(false);
    }
  }

  return (
    <div className="selector-orden-glass" ref={contenedorRef}>
      <button
        ref={triggerRef}
        id={selectorId}
        type="button"
        role="combobox"
        className="selector-orden-glass__trigger"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-controls={listboxId}
        aria-activedescendant={abierto ? `${listboxId}-${indiceActivo}` : undefined}
        onClick={() => {
          if (abierto) {
            setAbierto(false);
          } else {
            setIndiceActivo(indiceSeleccionado);
            setAbierto(true);
          }
        }}
        onKeyDown={manejarTeclado}
      >
        <span>{opcionSeleccionada?.label}</span>
        <span className={`selector-orden-glass__flecha${abierto ? " abierto" : ""}`} aria-hidden="true">▼</span>
      </button>
      {abierto && (
        <ul className="selector-orden-glass__lista" id={listboxId} role="listbox" aria-labelledby={labelId}>
          {options.map((opcion, indice) => (
            <li
              className={`dropdown-opcion${value === opcion.value ? " activa" : ""}`}
              id={`${listboxId}-${indice}`}
              key={opcion.value}
              role="option"
              aria-selected={value === opcion.value}
              onMouseEnter={() => setIndiceActivo(indice)}
              onClick={(event) => seleccionar(opcion, event)}
            >
              {opcion.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default SelectorOrdenGlass;
