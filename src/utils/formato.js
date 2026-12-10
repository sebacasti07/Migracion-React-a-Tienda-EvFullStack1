// Formatea un precio en pesos chilenos: 5990 -> $5.990
export function formatearPrecio(valor) {
  const locale = typeof document !== "undefined" && document.documentElement.lang === "en"
    ? "en-US"
    : "es-CL";
  return "$" + valor.toLocaleString(locale);
}
