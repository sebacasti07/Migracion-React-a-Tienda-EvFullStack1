import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import CompraFallida from "./CompraFallida";

function renderCompraFallida(entry) {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <CompraFallida />
    </MemoryRouter>
  );
}

describe("CompraFallida", () => {
  it("muestra sin alterar el mensaje recibido en el state", () => {
    renderCompraFallida({
      pathname: "/compra-fallida",
      state: { mensaje: "Stock insuficiente para Teclado Mecánico RGB" }
    });

    expect(screen.getByRole("alert")).toHaveTextContent("Stock insuficiente para Teclado Mecánico RGB");
  });

  it("muestra el mensaje recibido en el parámetro error", () => {
    renderCompraFallida("/compra-fallida?error=Stock%20insuficiente%20para%20Mouse");

    expect(screen.getByRole("alert")).toHaveTextContent("Stock insuficiente para Mouse");
  });

  it("aplica el estilo común y evita que las acciones se estiren", () => {
    renderCompraFallida("/compra-fallida");

    const volver = screen.getByRole("link", { name: "Volver al carrito" });
    const reintentar = screen.getByRole("link", { name: "Reintentar pago" });

    expect(volver.classList.contains("btn-volver-glass")).toBe(true);
    expect(reintentar.classList.contains("btn-volver-glass")).toBe(true);
    expect(reintentar.parentElement.classList.contains("pagina-compra__acciones")).toBe(true);
  });
});
