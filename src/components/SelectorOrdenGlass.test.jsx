import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import SelectorOrdenGlass from "./SelectorOrdenGlass";

const opciones = [
  { value: "desc", label: "Mayor a menor" },
  { value: "asc", label: "Menor a mayor" }
];

function renderSelector(onChange = vi.fn()) {
  render(
    <>
      <label id="orden-label" htmlFor="orden-precio">Ordenar por</label>
      <SelectorOrdenGlass
        id="orden-precio"
        labelId="orden-label"
        value="desc"
        options={opciones}
        onChange={onChange}
      />
      <button type="button">Fuera</button>
    </>
  );
  return onChange;
}

function SelectorControlado() {
  const [value, setValue] = useState("desc");
  return (
    <>
      <label id="orden-label" htmlFor="orden-precio">Ordenar por</label>
      <SelectorOrdenGlass
        id="orden-precio"
        labelId="orden-label"
        value={value}
        options={opciones}
        onChange={setValue}
      />
    </>
  );
}

describe("SelectorOrdenGlass", () => {
  it("muestra la opción seleccionada y permite cambiar el valor", async () => {
    const user = userEvent.setup();
    const onChange = renderSelector();
    const trigger = screen.getByRole("combobox", { name: "Ordenar por" });

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("option", { name: "Menor a mayor" }));

    expect(onChange).toHaveBeenCalledWith("asc");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("cierra con Escape y al hacer clic fuera", async () => {
    const user = userEvent.setup();
    renderSelector();
    const trigger = screen.getByRole("combobox", { name: "Ordenar por" });

    await user.click(trigger);
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Fuera" }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("marca solo la opción elegida y la cambia de forma exclusiva", async () => {
    const user = userEvent.setup();
    render(<SelectorControlado />);
    const trigger = screen.getByRole("combobox", { name: "Ordenar por" });

    await user.click(trigger);
    expect(screen.getAllByRole("option").filter((opcion) => opcion.classList.contains("activa"))).toHaveLength(1);
    expect(screen.getByRole("option", { name: "Mayor a menor" })).toHaveAttribute("aria-selected", "true");

    await user.click(screen.getByRole("option", { name: "Menor a mayor" }));
    expect(trigger).toHaveTextContent("Menor a mayor");
    expect(trigger).not.toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    expect(screen.getAllByRole("option").filter((opcion) => opcion.classList.contains("activa"))).toHaveLength(1);
    expect(screen.getByRole("option", { name: "Menor a mayor" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("option", { name: "Mayor a menor" })).toHaveAttribute("aria-selected", "false");
  });
});
