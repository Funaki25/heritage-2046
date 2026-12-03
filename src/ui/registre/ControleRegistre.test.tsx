import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import type { EntreeRegistre } from "@/domain/registre/registre";
import { ControleRegistre } from "./ControleRegistre";
import { CLE_JOURNAL } from "./stockage";

const entrees: EntreeRegistre[] = [
  { id: "crispr", titre: "CRISPR-Cas9", annee: 2012, salle: "realise", enregistreLe: "2046-01-10" },
  {
    id: "ondes",
    titre: "Ondes gravitationnelles",
    annee: 2015,
    salle: "realise",
    enregistreLe: "2046-01-11",
  },
  {
    id: "crispr-2",
    titre: "Crispr Cas 9",
    annee: 2012,
    salle: "realise",
    enregistreLe: "2046-03-02",
  },
];

afterEach(() => localStorage.clear());

async function ouvrirEtRejouer() {
  const user = userEvent.setup();
  render(<ControleRegistre entrees={entrees} />);
  await user.click(screen.getByRole("button", { name: "Peut-on s'y fier ?" }));
  await user.click(screen.getByRole("button", { name: "Rejouer le contrôle des doublons" }));
  return user;
}

describe("ControleRegistre", () => {
  it("affiche le résultat d'origine, signalé à vérifier", () => {
    render(<ControleRegistre entrees={entrees} />);
    expect(screen.getByRole("status")).toHaveTextContent("3 œuvres exposées (résultat à vérifier)");
    expect(screen.getByRole("button", { name: "Peut-on s'y fier ?" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("montre les données sources et la règle de calcul", async () => {
    const user = userEvent.setup();
    render(<ControleRegistre entrees={entrees} />);
    await user.click(screen.getByRole("button", { name: "Peut-on s'y fier ?" }));
    const table = screen.getByRole("table", { name: /registre des collections \(3 lignes\)/ });
    expect(within(table).getAllByRole("row")).toHaveLength(4);
    expect(screen.getByText(/nombre de lignes du registre/)).toBeInTheDocument();
    expect(screen.getByText("Aucune décision enregistrée.")).toBeInTheDocument();
  });

  it("rejoue le cas : compare avant et après, et désigne le doublon", async () => {
    await ouvrirEtRejouer();
    expect(screen.getByText(/Avant correction/)).toHaveTextContent(
      "Avant correction : 3 œuvres. Après correction : 2 œuvres (écart : 1).",
    );
    expect(screen.getByRole("cell", { name: "Doublon de « CRISPR-Cas9 »" })).toBeInTheDocument();
    expect(screen.getByText(/est la même œuvre que/)).toHaveTextContent("« Crispr Cas 9 » (2012)");
  });

  it("exige un motif avant d'enregistrer", async () => {
    const user = await ouvrirEtRejouer();
    await user.click(screen.getByRole("button", { name: "Enregistrer la décision" }));
    expect(screen.getByRole("alert")).toHaveTextContent("au moins 5 caractères");
    expect(screen.getByLabelText("Motif (obligatoire)")).toHaveAttribute("aria-invalid", "true");
    expect(localStorage.getItem(CLE_JOURNAL)).toBeNull();
  });

  it("enregistre l'acceptation, corrige le chiffre et garde la trace", async () => {
    const user = await ouvrirEtRejouer();
    await user.type(screen.getByLabelText("Motif (obligatoire)"), "Même œuvre saisie deux fois");
    await user.click(screen.getByRole("button", { name: "Enregistrer la décision" }));

    expect(screen.getByRole("status")).toHaveTextContent("2 œuvres exposées (résultat contrôlé)");
    expect(screen.getByText(/Motif : Même œuvre saisie deux fois/)).toHaveTextContent(
      "Correction acceptée (3 → 2)",
    );
    expect(screen.getByLabelText("Motif (obligatoire)")).toHaveValue("");
  });

  it("laisse l'anomalie à vérifier sans changer le chiffre", async () => {
    const user = await ouvrirEtRejouer();
    await user.click(screen.getByRole("radio", { name: "Anomalie laissée à vérifier" }));
    await user.type(screen.getByLabelText("Motif (obligatoire)"), "Vérifier avec le conservateur");
    await user.click(screen.getByRole("button", { name: "Enregistrer la décision" }));

    expect(screen.getByRole("status")).toHaveTextContent("3 œuvres exposées");
    expect(screen.getByText(/Anomalie laissée à vérifier \(3/)).toHaveTextContent(
      "Motif : Vérifier avec le conservateur",
    );
  });

  it("retrouve les décisions déjà prises (rechargement de la page)", () => {
    localStorage.setItem(
      CLE_JOURNAL,
      JSON.stringify([
        {
          anomalie: "crisprcas9|2012",
          choix: "acceptee",
          motif: "Décision d'hier",
          date: "2026-12-03T22:00:00.000Z",
          avant: 3,
          apres: 2,
        },
      ]),
    );
    render(<ControleRegistre entrees={entrees} />);
    expect(screen.getByRole("status")).toHaveTextContent("2 œuvres exposées");
  });

  it("annonce un registre cohérent quand il n'y a pas de doublon", async () => {
    const user = userEvent.setup();
    render(<ControleRegistre entrees={entrees.slice(0, 2)} />);
    expect(screen.getByRole("status")).toHaveTextContent(/^2 œuvres exposées$/);
    await user.click(screen.getByRole("button", { name: "Peut-on s'y fier ?" }));
    await user.click(screen.getByRole("button", { name: "Rejouer le contrôle des doublons" }));
    expect(screen.getByText(/Aucun doublon/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Enregistrer la décision" })).toBeNull();
  });
});
