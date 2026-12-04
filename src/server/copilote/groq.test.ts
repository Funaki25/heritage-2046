import { describe, expect, it, vi } from "vitest";
import { appelerGroq, ErreurIA, MODELE, URL_GROQ } from "./groq";

const messages = [{ role: "user" as const, content: "Bonjour" }];
const json = (corps: unknown, status = 200) =>
  vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(corps), { status }));

describe("appelerGroq", () => {
  it("appelle gpt-oss-20b avec la clé côté serveur et renvoie le texte", async () => {
    const f = json({ choices: [{ message: { content: "  Une réponse.  " } }] });
    await expect(appelerGroq(messages, "cle-test", { fetch: f })).resolves.toBe("Une réponse.");
    const [url, init] = f.mock.calls[0];
    expect(url).toBe(URL_GROQ);
    expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer cle-test");
    const corps = JSON.parse(String(init?.body));
    expect(corps).toMatchObject({
      model: MODELE,
      messages,
      include_reasoning: false,
      reasoning_effort: "low",
    });
    expect(corps.max_completion_tokens).toBeLessThanOrEqual(300);
  });

  it("signale le quota dépassé (429) avec son statut", async () => {
    const erreur = await appelerGroq(messages, "k", { fetch: json({}, 429) }).catch(
      (e: unknown) => e,
    );
    expect(erreur).toBeInstanceOf(ErreurIA);
    expect((erreur as ErreurIA).statut).toBe(429);
  });

  it("échoue proprement si l'IA est injoignable, lente ou muette", async () => {
    const panne = vi.fn<typeof fetch>().mockRejectedValue(new Error("réseau"));
    await expect(appelerGroq(messages, "k", { fetch: panne })).rejects.toThrow("injoignable");
    await expect(appelerGroq(messages, "k", { fetch: json({ choices: [] }) })).rejects.toThrow(
      "vide",
    );
    const pasJson = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response("<html>", { status: 200 }));
    await expect(appelerGroq(messages, "k", { fetch: pasJson })).rejects.toThrow("vide");
  });
});
