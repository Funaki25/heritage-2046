"use client";

import { useId, useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import {
  ajouterDecision,
  creerDecision,
  LIBELLES_CHOIX,
  parserJournal,
  resultatAffiche,
  type Choix,
  type Journal,
} from "@/domain/registre/journal";
import {
  REGLE_CALCUL,
  REGLE_CONTROLE,
  simulerCorrection,
  type Correction,
  type EntreeRegistre,
} from "@/domain/registre/registre";
import { infoSalle } from "@/domain/salles";
import { abonner, enregistrerJournal, lireBrut, lireBrutServeur } from "./stockage";

const formatDate = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

type Props = { entrees: readonly EntreeRegistre[] };

/** Data Detective : le chiffre « œuvres exposées », sa preuve et la décision de l'utilisateur. */
export function ControleRegistre({ entrees }: Readonly<Props>) {
  const idPanneau = useId();
  const [ouvert, setOuvert] = useState(false);
  const [rejoue, setRejoue] = useState(false);
  const brut = useSyncExternalStore(abonner, lireBrut, lireBrutServeur);
  const journal = useMemo(() => parserJournal(brut), [brut]);
  const correction = useMemo(() => simulerCorrection(entrees), [entrees]);
  const anomalies = correction.doublons.map((d) => d.cle);
  const resultat = resultatAffiche(journal, anomalies, correction.avant, correction.apres);

  return (
    <section aria-labelledby={`${idPanneau}-titre`} className="flex flex-col gap-3">
      <h2 id={`${idPanneau}-titre`} className="text-xl font-semibold">
        Registre des collections
      </h2>
      <output className="block text-lg">
        <strong>{resultat.valeur}</strong> œuvres exposées{" "}
        {correction.ecart > 0 && (
          <span>({resultat.fiable ? "résultat contrôlé" : "résultat à vérifier"})</span>
        )}
      </output>
      <button
        type="button"
        aria-expanded={ouvert}
        aria-controls={idPanneau}
        onClick={() => setOuvert(!ouvert)}
        className="self-start rounded border px-3 py-1 underline-offset-2 hover:underline focus-visible:outline-2"
      >
        Peut-on s&apos;y fier ?
      </button>
      {ouvert && (
        <div id={idPanneau} className="flex flex-col gap-6 rounded border p-4">
          <Sources entrees={entrees} correction={correction} rejoue={rejoue} />
          <Rejouer correction={correction} rejoue={rejoue} onRejouer={() => setRejoue(true)} />
          {rejoue && correction.ecart > 0 && (
            <FormulaireDecision journal={journal} correction={correction} anomalies={anomalies} />
          )}
          <Historique journal={journal} />
        </div>
      )}
    </section>
  );
}

function Sources({
  entrees,
  correction,
  rejoue,
}: Readonly<{ entrees: readonly EntreeRegistre[]; correction: Correction; rejoue: boolean }>) {
  const ecartees = new Map(
    correction.doublons.flatMap((d) => d.ecartees.map((e) => [e.id, d.conservee] as const)),
  );
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-semibold">D&apos;où vient ce chiffre ?</h3>
      <p>
        <strong>Règle de calcul :</strong> {REGLE_CALCUL}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="text-left">
            Données sources : registre des collections ({entrees.length} lignes)
          </caption>
          <thead>
            <tr>
              <th scope="col">Ligne</th>
              <th scope="col">Titre</th>
              <th scope="col">Année</th>
              <th scope="col">Salle</th>
              <th scope="col">Enregistrée le</th>
              {rejoue && <th scope="col">Contrôle</th>}
            </tr>
          </thead>
          <tbody>
            {entrees.map((e, i) => {
              const original = ecartees.get(e.id);
              return (
                <tr key={e.id} className={rejoue && original ? "font-semibold" : undefined}>
                  <td>{i + 1}</td>
                  <td>{e.titre}</td>
                  <td>{e.annee}</td>
                  <td>{infoSalle(e.salle).nom}</td>
                  <td>{e.enregistreLe}</td>
                  {rejoue && <td>{original ? `Doublon de « ${original.titre} »` : "OK"}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Rejouer({
  correction,
  rejoue,
  onRejouer,
}: Readonly<{ correction: Correction; rejoue: boolean; onRejouer: () => void }>) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-semibold">Rejouer le contrôle</h3>
      <p>
        <strong>Règle de contrôle :</strong> {REGLE_CONTROLE}
      </p>
      <button
        type="button"
        onClick={onRejouer}
        className="self-start rounded border px-3 py-1 focus-visible:outline-2"
      >
        Rejouer le contrôle des doublons
      </button>
      <div aria-live="polite">
        {rejoue && (
          <div className="flex flex-col gap-1">
            <p>
              Avant correction : <strong>{correction.avant}</strong> œuvres. Après correction :{" "}
              <strong>{correction.apres}</strong> œuvres (écart : {correction.ecart}).
            </p>
            {correction.doublons.length === 0 ? (
              <p>Aucun doublon : le résultat affiché est cohérent avec le registre.</p>
            ) : (
              <ul className="list-disc pl-5">
                {correction.doublons.flatMap((d) =>
                  d.ecartees.map((e) => (
                    <li key={e.id}>
                      « {e.titre} » ({e.annee}), saisie le {e.enregistreLe}, est la même œuvre que «{" "}
                      {d.conservee.titre} », saisie le {d.conservee.enregistreLe}. Elle est comptée
                      deux fois.
                    </li>
                  )),
                )}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function FormulaireDecision({
  journal,
  correction,
  anomalies,
}: Readonly<{ journal: Journal; correction: Correction; anomalies: string[] }>) {
  const id = useId();
  const [choix, setChoix] = useState<Choix>("acceptee");
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);

  function enregistrer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    let suite = journal;
    for (const anomalie of anomalies) {
      const resultat = creerDecision(
        { anomalie, choix, motif, avant: correction.avant, apres: correction.apres },
        new Date(),
      );
      if (!resultat.ok) {
        setErreur(resultat.erreur);
        return;
      }
      suite = ajouterDecision(suite, resultat.decision);
    }
    enregistrerJournal(suite);
    setErreur(null);
    setMotif("");
  }

  return (
    <form onSubmit={enregistrer} noValidate className="flex flex-col gap-2">
      <fieldset className="flex flex-col gap-1">
        <legend className="font-semibold">Votre décision</legend>
        {(Object.keys(LIBELLES_CHOIX) as Choix[]).map((valeur) => (
          <label key={valeur} className="flex items-center gap-2">
            <input
              type="radio"
              name={`${id}-choix`}
              value={valeur}
              checked={choix === valeur}
              onChange={() => setChoix(valeur)}
            />
            {LIBELLES_CHOIX[valeur]}
          </label>
        ))}
      </fieldset>
      <label htmlFor={`${id}-motif`}>Motif (obligatoire)</label>
      <textarea
        id={`${id}-motif`}
        value={motif}
        onChange={(e) => setMotif(e.target.value)}
        aria-invalid={erreur !== null}
        aria-describedby={erreur ? `${id}-erreur` : undefined}
        rows={2}
        className="rounded border p-2"
      />
      {erreur && (
        <p id={`${id}-erreur`} role="alert">
          {erreur}
        </p>
      )}
      <button type="submit" className="self-start rounded border px-3 py-1 focus-visible:outline-2">
        Enregistrer la décision
      </button>
    </form>
  );
}

function Historique({ journal }: Readonly<{ journal: Journal }>) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-semibold">Historique des décisions</h3>
      {journal.length === 0 ? (
        <p>Aucune décision enregistrée.</p>
      ) : (
        <ol className="list-decimal pl-5">
          {journal.toReversed().map((d) => (
            <li key={`${d.date}-${d.anomalie}`}>
              {formatDate.format(new Date(d.date))} : {LIBELLES_CHOIX[d.choix]} ({d.avant} →{" "}
              {d.apres}). Motif : {d.motif}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
