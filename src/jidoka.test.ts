import { describe, expect, it } from "vitest";

/**
 * Branche ci/jidoka uniquement, jamais fusionnée dans main.
 * Arrêt volontaire de la chaîne (Jidoka) : ce test échoue exprès pour
 * vérifier que l'usine Toyota s'arrête sur un défaut, puis repart au vert sur main.
 */
describe("Jidoka : arrêt de la chaîne sur défaut", () => {
  it("échoue volontairement", () => {
    expect("chaîne arrêtée").toBe("chaîne en marche");
  });
});
