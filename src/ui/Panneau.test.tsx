import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Panneau } from "./Panneau";

describe("Panneau", () => {
  it("nomme la section par son titre et affiche le surtitre", () => {
    render(
      <Panneau id="p" titre="Registre" surtitre="Data Detective" className="lg:col-span-2">
        <p>contenu</p>
      </Panneau>,
    );
    const section = screen.getByRole("region", { name: "Registre" });
    expect(section).toHaveTextContent("Data Detective");
    expect(section).toHaveTextContent("contenu");
    expect(section.className).toContain("lg:col-span-2");
  });

  it("fonctionne sans surtitre", () => {
    render(
      <Panneau id="q" titre="Seul">
        <p>x</p>
      </Panneau>,
    );
    expect(screen.getByRole("region", { name: "Seul" }).querySelector("p")).toHaveTextContent("x");
  });
});
