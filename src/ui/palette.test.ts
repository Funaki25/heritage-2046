import { describe, expect, it } from "vitest";
import { contraste, EPOQUES, teinte, THEME } from "./palette";

const AA = 4.5;

describe("palette du musée", () => {
  it("calcule le contraste WCAG", () => {
    expect(contraste("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contraste("#ffffff", "#000000")).toBeCloseTo(21);
    expect(contraste("#777777", "#777777")).toBe(1);
  });

  it("garde les textes lisibles (AA) sur le fond et les panneaux", () => {
    for (const fond of [THEME.fond, THEME.panneau]) {
      expect(contraste(THEME.texte, fond)).toBeGreaterThanOrEqual(AA);
      expect(contraste(THEME.texteDoux, fond)).toBeGreaterThanOrEqual(AA);
      expect(contraste(THEME.alerte, fond)).toBeGreaterThanOrEqual(AA);
    }
  });

  it("garde chaque couleur d'époque lisible sur le fond et les panneaux", () => {
    for (const { accent } of Object.values(EPOQUES)) {
      expect(contraste(accent, THEME.fond)).toBeGreaterThanOrEqual(AA);
      expect(contraste(accent, THEME.panneau)).toBeGreaterThanOrEqual(AA);
    }
  });

  it("réserve le rouge à l'alerte", () => {
    const rouge = (hex: string) => teinte(hex) >= 345 || teinte(hex) <= 15;
    expect(rouge(THEME.alerte)).toBe(true);
    for (const { accent } of Object.values(EPOQUES)) expect(rouge(accent)).toBe(false);
  });

  it("calcule la teinte, y compris pour un gris", () => {
    expect(teinte("#ff0000")).toBe(0);
    expect(teinte("#00ff00")).toBe(120);
    expect(teinte("#0000ff")).toBe(240);
    expect(teinte("#808080")).toBe(0);
  });
});
