import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Page, { metadata } from "./page";

vi.mock("next/dynamic", () => ({ default: () => () => <div data-testid="musee-3d" /> }));

describe("page /visite", () => {
  it("monte l'écran de visite dans l'état partagé", () => {
    render(<Page />);
    expect(screen.getByTestId("musee-3d")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entrer dans le musée" })).toBeInTheDocument();
    expect(metadata.title).toContain("Visite 3D");
  });
});
