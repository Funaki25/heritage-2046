import { describe, expect, it, vi } from "vitest";
import { creerManette } from "./manette";

describe("manette", () => {
  it("transmet la position du joystick et prévient les abonnés jusqu'au désabonnement", () => {
    const m = creerManette();
    const rappel = vi.fn();
    const arreter = m.abonner(rappel);
    expect(m.lire()).toEqual({ x: 0, y: 0 });
    m.regler({ x: 0.3, y: 1 });
    expect(m.lire()).toEqual({ x: 0.3, y: 1 });
    expect(rappel).toHaveBeenCalledOnce();
    arreter();
    m.regler({ x: 0, y: 0 });
    expect(rappel).toHaveBeenCalledOnce();
  });
});
