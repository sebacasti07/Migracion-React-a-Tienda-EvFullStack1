import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import WebpayRetorno from "./WebpayRetorno";
import CompraExitosa from "./CompraExitosa";
import { webpayApi } from "../api/servicios";

vi.mock("../api/servicios", () => ({
  webpayApi: { confirmar: vi.fn() },
  ordenesApi: { mias: vi.fn() }
}));

function EstadoResultado() {
  const { state } = useLocation();
  return <output role="status">{JSON.stringify(state)}</output>;
}

function renderRetorno(url, props = {}) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/webpay/retorno" element={<WebpayRetorno {...props} />} />
        <Route path="/compra-fallida" element={<EstadoResultado />} />
        <Route path="/compra-exitosa" element={<EstadoResultado />} />
        <Route path="/compra-exitosa/:id" element={<EstadoResultado />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Retorno de Webpay", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("confirma la transacción, vacía el carrito y pasa orden/comprobante al aprobarse", async () => {
    const orden = { id: 42, total: 12000 };
    const transaccion = { buyOrder: "orden-42", authorizationCode: "123456" };
    const vaciarCarrito = vi.fn();
    const recargarCatalogo = vi.fn();
    vi.mocked(webpayApi.confirmar).mockResolvedValue({ aprobada: true, orden, transaccion });

    renderRetorno("/webpay/retorno?token_ws=token-prueba", { vaciarCarrito, recargarCatalogo });

    expect(screen.getByText("Confirmando pago con Transbank...")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(JSON.stringify({ orden, transaccion })));
    expect(webpayApi.confirmar).toHaveBeenCalledWith({ token_ws: "token-prueba" });
    expect(vaciarCarrito).toHaveBeenCalledOnce();
    expect(recargarCatalogo).toHaveBeenCalledOnce();
  });

  it("redirige a pago fallido cuando Transbank rechaza el pago", async () => {
    vi.mocked(webpayApi.confirmar).mockResolvedValue({ aprobada: false, mensaje: "Pago rechazado" });

    renderRetorno("/webpay/retorno?token_ws=token-prueba");

    await waitFor(() => expect(screen.getByText('{"motivo":"Pago rechazado"}')).toBeInTheDocument());
  });

  it("no confirma y marca el pago como anulado si llega TBK_TOKEN", async () => {
    renderRetorno("/webpay/retorno?TBK_TOKEN=token-anulado");

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/El pago fue anulado/));
    expect(webpayApi.confirmar).not.toHaveBeenCalled();
  });

  it("marca como anulado si no llega token_ws", async () => {
    renderRetorno("/webpay/retorno");

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/El pago fue anulado/));
    expect(webpayApi.confirmar).not.toHaveBeenCalled();
  });

  it("redirige a pago fallido cuando falla la confirmación", async () => {
    vi.mocked(webpayApi.confirmar).mockRejectedValue({
      response: { data: { error: "No se pudo confirmar" } }
    });

    renderRetorno("/webpay/retorno?token_ws=token-prueba");

    await waitFor(() => expect(screen.getByText('{"motivo":"No se pudo confirmar"}')).toBeInTheDocument());
  });

  it("muestra los datos del comprobante de Transbank en la compra exitosa", () => {
    const orden = {
      id: 42,
      fecha: "2026-12-10T10:00:00",
      estado: "PAGADA",
      total: 45000,
      detalles: []
    };
    const transaccion = {
      buyOrder: "orden-42",
      authorizationCode: "123456",
      cardLast4: "4242",
      amount: 45000
    };

    render(
      <MemoryRouter initialEntries={[{ pathname: "/compra-exitosa/42", state: { orden, transaccion } }]}>
        <Routes>
          <Route path="/compra-exitosa/:id" element={<CompraExitosa />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("Comprobante de Transbank (Prueba)")).toBeInTheDocument();
    expect(screen.getByText("orden-42")).toBeInTheDocument();
    expect(screen.getByText("123456")).toBeInTheDocument();
    expect(screen.getByText("4242")).toBeInTheDocument();
    expect(screen.getAllByText("$45.000")).toHaveLength(2);
  });
});
