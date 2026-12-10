import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import NavbarLateral from "./NavbarLateral";

let esMovil = true;

beforeEach(() => {
  vi.stubGlobal("matchMedia", vi.fn(() => ({
    matches: esMovil,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn()
  })));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderNavbar() {
  return render(
    <MemoryRouter initialEntries={["/productos"]}>
      <NavbarLateral categorias={[{ nombre: "Accesorios" }]} />
    </MemoryRouter>
  );
}

describe("NavbarLateral", () => {
  it("colapsa las categorías en móvil y las vuelve a colapsar al elegir una", async () => {
    esMovil = true;
    const user = userEvent.setup();
    renderNavbar();

    const toggle = screen.getByRole("button", { name: /categorías/i });
    const contenido = document.getElementById("categorias-lista-tienda");

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(contenido).toHaveAttribute("hidden");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Accesorios" })).toBeVisible();

    await user.click(screen.getByRole("link", { name: "Accesorios" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(contenido).toHaveAttribute("hidden");
  });

  it("mantiene la lista abierta por defecto en escritorio", () => {
    esMovil = false;
    renderNavbar();

    expect(screen.getByRole("button", { name: /categorías/i })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Accesorios" })).toBeVisible();
  });

  it("colapsa también en escritorio al seleccionar cualquier categoría y muestra el filtro activo", async () => {
    esMovil = false;
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/productos"]}>
        <NavbarLateral
          categorias={[
            { nombre: "Accesorios" },
            { nombre: "Componentes Gamers" },
            { nombre: "Computadores" },
            { nombre: "Monitores" },
            { nombre: "Periféricos" }
          ]}
        />
      </MemoryRouter>
    );

    const toggle = screen.getByRole("button", { name: /categorías/i });
    const contenido = document.getElementById("categorias-lista-tienda");

    for (const nombre of ["Accesorios", "Componentes Gamers", "Computadores", "Monitores", "Periféricos"]) {
      await user.click(screen.getByRole("link", { name: nombre }));
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(contenido).toHaveAttribute("hidden");
      expect(toggle).toHaveTextContent(`Categorías: ${nombre}`);

      await user.click(toggle);
      expect(toggle).toHaveAttribute("aria-expanded", "true");
    }

    await user.click(screen.getByRole("link", { name: "Todos los productos" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveTextContent("Categorías: Todos los productos");
  });
});
