import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NotFound from "./not-found";

describe("page introuvable", () => {
  it("explique l'erreur en français et ramène à l'entrée du musée", () => {
    render(<NotFound />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Cette salle n’existe pas" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Retour à l’entrée" })).toHaveAttribute("href", "/");
  });
});
