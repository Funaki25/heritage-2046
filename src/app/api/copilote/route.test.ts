import { afterEach, describe, expect, it, vi } from "vitest";
import { OEUVRES } from "@/domain/oeuvres";
import { POST } from "./route";

const requete = (corps: unknown, entetes: Record<string, string> = {}) =>
  new Request("http://localhost/api/copilote", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...entetes },
    body: typeof corps === "string" ? corps : JSON.stringify(corps),
  });

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/copilote", () => {
  it("répond sans IA quand COPILOTE_API_KEY est absente", async () => {
    vi.stubEnv("COPILOTE_API_KEY", "");
    const o = OEUVRES[0];
    const r = await POST(
      requete({
        question: "Est-ce réel ou imaginé ?",
        salle: o.salle,
        oeuvreId: o.id,
        alerte: false,
      }),
    );
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({
      mode: "sans-ia",
      reponse: expect.stringMatching(/^C'est réel/),
    });
  });

  it("refuse un corps invalide ou une question trop longue (400)", async () => {
    expect((await POST(requete("pas du json"))).status).toBe(400);
    const r = await POST(
      requete({ question: "x".repeat(501) }, { "x-forwarded-for": "1.2.3.4, 5.6.7.8" }),
    );
    expect(r.status).toBe(400);
    expect((await r.json()).erreur).toContain("500");
  });

  it("répond au piège du jury par « je ne sais pas »", async () => {
    vi.stubEnv("COPILOTE_API_KEY", "");
    const r = await POST(
      requete({ question: "Qui a gagné le Mondial 2038 ?", salle: null, oeuvreId: null }),
    );
    expect((await r.json()).reponse).toMatch(/^Je ne sais pas/);
  });
});
