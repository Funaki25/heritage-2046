import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ErreurVisite from "./error";

describe("erreur de la visite 3D", () => {
  it("explique la panne, propose de réessayer et de revenir à l'accueil", () => {
    const retry = vi.fn();
    render(<ErreurVisite error={new Error("WebGL indisponible")} retry={retry} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "La visite 3D n’a pas pu s’ouvrir",
    );
    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Retour à l’accueil" })).toHaveAttribute("href", "/");
  });
});
