import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page, { metadata } from "./page";

describe("page Comment marche notre copilote ?", () => {
  it("présente modèle, données envoyées, appels IA, mode sans IA et limites", () => {
    render(<Page />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Comment marche notre copilote ?" }),
    ).toBeInTheDocument();
    for (const titre of [
      "Le modèle",
      "Les données envoyées",
      "Le nombre d'appels IA",
      "Sans IA, le musée continue",
      "Les limites connues",
    ]) {
      expect(screen.getByRole("region", { name: titre })).toBeInTheDocument();
    }
    expect(screen.getByText("openai/gpt-oss-20b")).toBeInTheDocument();
    expect(metadata.title).toContain("copilote");
  });

  it("donne au jury trois questions, dont la question piège", () => {
    render(<Page />);
    const jury = within(screen.getByRole("region", { name: "Trois questions à tester" }));
    expect(jury.getAllByRole("listitem")).toHaveLength(3);
    expect(jury.getByText(/Question piège/)).toBeInTheDocument();
    expect(jury.getByRole("link", { name: "Essayer le copilote sur l'accueil" })).toHaveAttribute(
      "href",
      "/#copilote",
    );
  });
});
