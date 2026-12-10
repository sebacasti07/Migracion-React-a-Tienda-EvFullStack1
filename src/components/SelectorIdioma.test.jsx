import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LanguageProvider, useTranslation } from "../context/LanguageContext";
import SelectorIdioma from "./SelectorIdioma";

function TextoTraducido() {
  const { t } = useTranslation();
  return <p>{t("Inicio")}</p>;
}

function renderSelector() {
  return render(
    <LanguageProvider>
      <SelectorIdioma />
      <TextoTraducido />
    </LanguageProvider>
  );
}

describe("selector global de idioma", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = "es";
  });

  afterEach(() => {
    cleanup();
  });

  it("cambia y persiste el idioma de la interfaz", () => {
    renderSelector();

    fireEvent.click(screen.getByRole("button", { name: "Cambiar idioma: ES" }));

    expect(screen.getByRole("button", { name: "Change language: EN" })).toHaveTextContent("EN");
    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
    expect(document.title).toBe("My Online Store");
    expect(localStorage.getItem("app_lang")).toBe("en");
    expect(Object.keys(localStorage)).toEqual(["app_lang"]);
  });

  it("restaura el idioma guardado al iniciar", () => {
    localStorage.setItem("app_lang", "en");

    renderSelector();

    expect(screen.getByRole("button", { name: "Change language: EN" })).toHaveTextContent("EN");
    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
  });
});
