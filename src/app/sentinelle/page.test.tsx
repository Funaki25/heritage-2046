import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page, { metadata } from "./page";

describe("page de la Veilleuse", () => {
  it("affiche l'objet connecté et un retour vers le musée", () => {
    render(<Page />);
    expect(
      screen.getByRole("heading", { level: 1, name: /Sentinelle des vitrines/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Simuler un dépassement" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Retour au musée/ })).toHaveAttribute("href", "/");
    expect(metadata.title).toContain("Veilleuse");
  });
});
