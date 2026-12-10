import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import regionesComunas from "../data/regionesComunas";
import { useAuth } from "../context/AuthContext";
import { webpayApi } from "../api/servicios";
import { mensajeError } from "../api/cliente";
import { calcularTotal, precioUnitario } from "../utils/carrito";
import { formatearPrecio } from "../utils/formato";
import { useTranslation } from "../context/LanguageContext";

// ==========================================
// CHECKOUT (paso de pago)
// ==========================================
// 1. Se precargan los datos del usuario conectado (nombre, correo, dirección).
// 2. El backend crea la orden y la transacción de prueba de Webpay.
// 3. El navegador envía el token al portal de pruebas de Transbank.
function Checkout({ carrito }) {
  const { usuario } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(() => ({
    nombre: usuario?.nombre ?? "",
    apellidos: usuario?.apellidos ?? "",
    correo: usuario?.correo ?? "",
    calle: usuario?.direccion ?? "",
    departamento: "",
    region: usuario?.region ?? "",
    comuna: usuario?.comuna ?? "",
    indicaciones: ""
  }));
  const comunas = regionesComunas.find((r) => r.region === form.region)?.comunas ?? [];
  const total = calcularTotal(carrito);

  if (carrito.length === 0 && !enviando) {
    return <Navigate to="/carrito" replace />;
  }

  function cambiar(campo, valor) {
    setForm((actual) => ({ ...actual, [campo]: valor }));
  }

  async function pagar(event) {
    event.preventDefault();
    setError("");
    if (!form.nombre.trim() || !form.apellidos.trim() || !form.correo.trim() || !form.calle.trim()) {
      setError("Completa nombre, apellidos, correo y dirección.");
      return;
    }
    if (!form.region || !comunas.includes(form.comuna)) {
      setError("Selecciona región y comuna de despacho.");
      return;
    }

    setEnviando(true);
    try {
      const respuesta = await webpayApi.crear({
        ...form,
        items: carrito.map((item) => ({ productoId: item.id, cantidad: item.cantidad }))
      });
      const { url, token } = respuesta ?? {};
      if (!url || !token) {
        throw new Error("La respuesta de Webpay no contiene la URL y el token de pago.");
      }

      const formularioWebpay = document.createElement("form");
      formularioWebpay.method = "POST";
      formularioWebpay.action = url;
      formularioWebpay.hidden = true;

      const campoToken = document.createElement("input");
      campoToken.type = "hidden";
      campoToken.name = "token_ws";
      campoToken.value = token;
      formularioWebpay.appendChild(campoToken);
      document.body.appendChild(formularioWebpay);
      formularioWebpay.submit();
    } catch (e) {
      if (!e.response || e.response.status >= 500) {
        // Error de conexión: se queda en el formulario para reintentar
        setError(e.response ? mensajeError(e) : (e.message || mensajeError(e)));
        setEnviando(false);
        return;
      }
      navigate("/compra-fallida", {
        replace: true,
        state: { motivo: mensajeError(e, "No se pudo procesar el pago.") }
      });
    }
  }

  return (
    <section className="pagina-checkout">
      <h2>{t("Checkout")}</h2>
      <p className="descripcion-seccion">{t("Revisa tu pedido e ingresa los datos de despacho.")}</p>

      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <form className="card card-body" onSubmit={pagar} noValidate>
            <h3 className="h5 mb-3">{t("Datos del cliente")}</h3>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="co-nombre">{t("Nombre")}</label>
                <input id="co-nombre" className="form-control" value={form.nombre}
                  onChange={(e) => cambiar("nombre", e.target.value)} maxLength={50} required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="co-apellidos">{t("Apellidos")}</label>
                <input id="co-apellidos" className="form-control" value={form.apellidos}
                  onChange={(e) => cambiar("apellidos", e.target.value)} maxLength={100} required />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="co-correo">{t("Correo")}</label>
                <input id="co-correo" type="email" className="form-control" value={form.correo}
                  onChange={(e) => cambiar("correo", e.target.value)} required />
              </div>
            </div>

            <h3 className="h5 mt-4 mb-3">{t("Dirección de entrega")}</h3>
            <div className="row g-3">
              <div className="col-md-8">
                <label className="form-label" htmlFor="co-calle">{t("Calle y número")}</label>
                <input id="co-calle" className="form-control" value={form.calle}
                  onChange={(e) => cambiar("calle", e.target.value)} maxLength={300} required />
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="co-depto">{t("Depto. (opcional)")}</label>
                <input id="co-depto" className="form-control" value={form.departamento}
                  onChange={(e) => cambiar("departamento", e.target.value)} maxLength={50} />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="co-region">{t("Región")}</label>
                <select id="co-region" className="form-select" value={form.region}
                  onChange={(e) => setForm((a) => ({ ...a, region: e.target.value, comuna: "" }))} required>
                  <option value="">{t("Selecciona una región")}</option>
                  {regionesComunas.map((r) => <option key={r.region} value={r.region}>{t(r.region)}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="co-comuna">{t("Comuna")}</label>
                <select id="co-comuna" className="form-select" value={form.comuna}
                  onChange={(e) => cambiar("comuna", e.target.value)} disabled={!form.region} required>
                  <option value="">{t("Selecciona una comuna")}</option>
                  {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="co-indicaciones">{t("Indicaciones para la entrega (opcional)")}</label>
                <textarea id="co-indicaciones" className="form-control" rows={2} value={form.indicaciones}
                  onChange={(e) => cambiar("indicaciones", e.target.value)} maxLength={300} />
              </div>
            </div>

            {error && <div className="alert alert-danger mt-3 mb-0" role="alert">{t(error)}</div>}

            <div className="d-flex flex-wrap gap-2 mt-4">
              <button type="submit" className="btn btn-warning btn-lg fw-bold" disabled={enviando}>
                {enviando ? t("Conectando con Webpay...") : t("Pagar con Webpay (Prueba)")}
              </button>
              <Link to="/carrito" className="btn btn-outline-light btn-lg btn-volver-glass">{t("Volver al carrito")}</Link>
            </div>
          </form>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card card-body">
            <h3 className="h5 mb-3">{t("Resumen del pedido")}</h3>
            <ul className="list-group list-group-flush mb-3">
              {carrito.map((item) => (
                <li className="list-group-item d-flex justify-content-between bg-transparent" key={item.id}>
                  <span>{item.cantidad} × {item.nombre}</span>
                  <span>{formatearPrecio(precioUnitario(item) * item.cantidad)}</span>
                </li>
              ))}
            </ul>
            <p className="d-flex justify-content-between fs-5 fw-bold mb-0">
              <span>{t("Total")}</span>
              <span>{formatearPrecio(total)}</span>
            </p>
            <p className="small text-secondary mt-2 mb-0">
              {t("El total final lo confirma el servidor con los precios y el stock actuales.")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Checkout;
