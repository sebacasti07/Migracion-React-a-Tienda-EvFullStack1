import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { webpayApi } from "../api/servicios";
import { mensajeError } from "../api/cliente";
import { useTranslation } from "../context/LanguageContext";

function WebpayRetorno({ vaciarCarrito, recargarCatalogo }) {
  const { t } = useTranslation();
  const { search } = useLocation();
  const navigate = useNavigate();
  const procesado = useRef(false);
  const parametros = new URLSearchParams(search);
  const tokenWebpay = parametros.get("token_ws");
  const tokenAnulacion = parametros.get("TBK_TOKEN");

  useEffect(() => {
    if (tokenAnulacion || !tokenWebpay) {
      navigate("/compra-fallida", {
        replace: true,
        state: { motivo: t("El pago fue anulado en Transbank.") }
      });
      return;
    }

    if (procesado.current) return;
    procesado.current = true;

    webpayApi
      .confirmar({ token_ws: tokenWebpay })
      .then((respuesta) => {
        if (respuesta?.aprobada !== true) {
          navigate("/compra-fallida", {
            replace: true,
            state: { motivo: respuesta?.mensaje ?? t("Transbank rechazó el pago.") }
          });
          return;
        }

        vaciarCarrito?.();
        recargarCatalogo?.();
        const orden = respuesta.orden ?? null;
        navigate(orden?.id ? `/compra-exitosa/${orden.id}` : "/compra-exitosa", {
          replace: true,
          state: { orden, transaccion: respuesta.transaccion }
        });
      })
      .catch((error) => {
        navigate("/compra-fallida", {
          replace: true,
          state: { motivo: mensajeError(error, "No se pudo confirmar el pago.") }
        });
      });
  }, [navigate, recargarCatalogo, t, tokenAnulacion, tokenWebpay, vaciarCarrito]);

  return (
    <section className="webpay-retorno" aria-live="polite">
      <div className="card card-body webpay-retorno__tarjeta">
        <div className="spinner-border text-warning mx-auto mb-3" role="status" aria-label={t("Confirmando pago con Transbank...")} />
        <h2 className="h4 mb-0">{t("Confirmando pago con Transbank...")}</h2>
      </div>
    </section>
  );
}

export default WebpayRetorno;
