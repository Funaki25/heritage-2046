import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BILAN, CREDITS_IMAGES, estGenereeParIA, exigeAttribution } from "@/domain/creditsImages";
import { OEUVRES } from "@/domain/oeuvres";
import Page from "./page";

describe("page des crédits", () => {
  it("crédite les 24 images, rangées par salle", () => {
    render(<Page />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Crédits des images" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Salle Réalisé",
      "Salle En cours",
      "Salle Imaginé",
    ]);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(OEUVRES.length);
  });

  it("donne le lien de licence de chaque image CC BY et l'outil de chaque image IA", () => {
    render(<Page />);
    for (const c of CREDITS_IMAGES) {
      const oeuvre = OEUVRES.find((o) => o.id === c.id)!;
      const carte = screen.getByRole("heading", {
        level: 3,
        name: `${oeuvre.titre} (${oeuvre.annee})`,
      }).parentElement!;
      expect(carte).toHaveTextContent(c.credit);
      if (exigeAttribution(c)) {
        expect(within(carte).getByRole("link", { name: c.licence })).toHaveAttribute(
          "href",
          c.lienLicence,
        );
      }
      if (estGenereeParIA(c)) expect(carte).toHaveTextContent(c.outil!);
    }
  });

  it("résume les licences à partir des crédits eux-mêmes", () => {
    expect(BILAN.wikimedia + BILAN.ia).toBe(CREDITS_IMAGES.length);
    render(<Page />);
    expect(
      screen.getByText(
        `${BILAN.wikimedia} images de Wikimedia Commons, dont ${BILAN.attribution} sous licence CC BY ou CC BY-SA, et ${BILAN.ia} illustrations générées par IA.`,
      ),
    ).toBeInTheDocument();
  });
});
