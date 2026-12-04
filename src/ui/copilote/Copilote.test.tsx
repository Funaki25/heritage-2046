import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OEUVRES } from "@/domain/oeuvres";
import { ETAT_INITIAL } from "@/domain/store";
import { VisiteProvider } from "@/domain/VisiteProvider";
import { Copilote, QUESTIONS_JURY, type Demande, type Reponse } from "./Copilote";

function monter(props: Parameters<typeof Copilote>[0], etat = ETAT_INITIAL) {
  return render(
    <VisiteProvider etatInitial={etat}>
      <Copilote {...props} />
    </VisiteProvider>,
  );
}

const ia = (reponse = "Réponse IA") =>
  vi.fn<(d: Demande) => Promise<Reponse>>().mockResolvedValue({ reponse, mode: "ia" });

describe("Copilote", () => {
  it("propose les 3 questions du jury et répond à celle qu'on choisit", async () => {
    const envoyer = ia();
    monter({ choixOeuvre: true, envoyer });
    const groupe = screen.getByRole("group", { name: "Questions à essayer" });
    expect(
      within(groupe)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual([...QUESTIONS_JURY]);
    fireEvent.click(screen.getByRole("button", { name: QUESTIONS_JURY[1] }));
    expect(await screen.findByText("Réponse IA")).toBeInTheDocument();
    expect(screen.getByText(/Réponse IA \(gpt-oss-20b\)/)).toBeInTheDocument();
    expect(envoyer).toHaveBeenCalledWith({
      question: QUESTIONS_JURY[1],
      salle: OEUVRES[0].salle,
      oeuvreId: OEUVRES[0].id,
      alerte: false,
    });
  });

  it("envoie avec Entrée et va à la ligne avec Maj+Entrée", async () => {
    const envoyer = ia();
    monter({ choixOeuvre: true, envoyer });
    const champ = screen.getByLabelText("Votre question");
    fireEvent.change(champ, { target: { value: "Qui l'a inventé ?" } });
    fireEvent.keyDown(champ, { key: "Enter", shiftKey: true });
    expect(envoyer).not.toHaveBeenCalled();
    fireEvent.keyDown(champ, { key: "Enter" });
    await waitFor(() =>
      expect(envoyer).toHaveBeenCalledWith(
        expect.objectContaining({ question: "Qui l'a inventé ?" }),
      ),
    );
    expect(await screen.findByText("Réponse IA")).toBeInTheDocument();
    expect(champ).toHaveValue("");
  });

  it("efface la conversation pour repartir de zéro", async () => {
    monter({ choixOeuvre: true, envoyer: ia() });
    expect(screen.queryByRole("button", { name: "Effacer la conversation" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: QUESTIONS_JURY[0] }));
    expect(await screen.findByText("Réponse IA")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Effacer la conversation" }));
    expect(screen.queryByText("Réponse IA")).toBeNull();
    expect(screen.queryByRole("button", { name: "Effacer la conversation" })).toBeNull();
  });

  it("envoie l'œuvre choisie dans la liste sur l'accueil", async () => {
    const envoyer = ia();
    monter({ choixOeuvre: true, envoyer });
    fireEvent.change(screen.getByLabelText("Œuvre"), { target: { value: OEUVRES[20].id } });
    fireEvent.change(screen.getByLabelText("Votre question"), { target: { value: "Pourquoi ?" } });
    expect(screen.getByText("10 / 500 caractères · Entrée pour envoyer")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Demander" }));
    await waitFor(() =>
      expect(envoyer).toHaveBeenCalledWith(expect.objectContaining({ oeuvreId: OEUVRES[20].id })),
    );
    expect(await screen.findByText("Pourquoi ?")).toBeInTheDocument();
    expect(screen.getByLabelText("Votre question")).toHaveValue("");
  });

  it("utilise l'œuvre regardée et l'alerte pendant la visite", async () => {
    const envoyer = ia();
    const o = OEUVRES[5];
    monter({ envoyer }, { ...ETAT_INITIAL, salle: o.salle, oeuvreId: o.id, alerte: true });
    expect(screen.getByText(`Œuvre regardée : ${o.titre} (${o.annee})`)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: QUESTIONS_JURY[0] }));
    await waitFor(() =>
      expect(envoyer).toHaveBeenCalledWith({
        question: QUESTIONS_JURY[0],
        salle: o.salle,
        oeuvreId: o.id,
        alerte: true,
      }),
    );
  });

  it("répond depuis la fiche, dans le navigateur, si le serveur est injoignable", async () => {
    const envoyer = vi
      .fn<(d: Demande) => Promise<Reponse>>()
      .mockRejectedValue(new Error("hors ligne"));
    monter({ envoyer });
    expect(screen.getByText(/Aucune œuvre ouverte.*touchez-le sur mobile/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: QUESTIONS_JURY[2] }));
    expect(await screen.findByText(/^Je ne sais pas/)).toBeInTheDocument();
    expect(screen.getByText("Réponse sans IA, tirée de la fiche")).toBeInTheDocument();
  });

  it("n'envoie pas de question vide et renvoie vers la page explicative", () => {
    const envoyer = ia();
    monter({ envoyer });
    fireEvent.submit(screen.getByRole("button", { name: "Demander" }).closest("form")!);
    expect(envoyer).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "Comment marche notre copilote ?" })).toHaveAttribute(
      "href",
      "/copilote",
    );
  });

  it("appelle /api/copilote par défaut", async () => {
    const espion = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ reponse: "Du serveur", mode: "sans-ia" })));
    monter({});
    fireEvent.click(screen.getByRole("button", { name: QUESTIONS_JURY[0] }));
    expect(await screen.findByText("Du serveur")).toBeInTheDocument();
    expect(espion.mock.calls[0][0]).toBe("/api/copilote");
    espion.mockResolvedValue(new Response("", { status: 500 }));
    fireEvent.click(screen.getByRole("button", { name: QUESTIONS_JURY[2] }));
    expect(await screen.findByText(/^Je ne sais pas/)).toBeInTheDocument();
    espion.mockRestore();
  });

  it("range les œuvres de la liste par salle", () => {
    monter({ choixOeuvre: true, envoyer: ia() });
    const groupes = screen.getByLabelText("Œuvre").querySelectorAll("optgroup");
    expect([...groupes].map((g) => g.label)).toEqual([
      "Salle Réalisé",
      "Salle En cours",
      "Salle Imaginé",
    ]);
    for (const g of groupes) expect(g.querySelectorAll("option")).toHaveLength(8);
  });
});
