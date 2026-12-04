"use client";

import { useEffect, useState } from "react";
import {
  avancer,
  declencherDepassement,
  etatInitialVeilleuse,
  evaluer,
  SEUILS,
  type Mesure,
} from "@/domain/sentinelle";
import { useVisiteApi } from "@/domain/VisiteProvider";
import { EPOQUES, THEME } from "../palette";
import { CLASSE_BOUTON, CLASSE_PANNEAU, CLASSE_SIGNALETIQUE } from "../Panneau";

const LUMIERE_MAX_JAUGE = 250;
const INTERVALLE_MS = 1000;

/** graine : fixe pour les tests ; sinon tirée au hasard dans le navigateur, une par visite. */
type Props = Readonly<{ graine?: number }>;

/** La Veilleuse : jumeau numérique du capteur de la vitrine de la base lunaire. */
export function Veilleuse({ graine }: Props) {
  const [etat, setEtat] = useState(() => etatInitialVeilleuse(graine ?? 0));
  const api = useVisiteApi();
  const derniere = etat.mesures.at(-1)!;
  const { alerte, raisons } = evaluer(derniere);

  useEffect(() => {
    // Le hasard reste hors du rendu : serveur et navigateur affichent la même première mesure.
    let graineVisite = graine === undefined ? crypto.getRandomValues(new Uint32Array(1))[0] : null;
    let id: ReturnType<typeof setInterval> | undefined;
    const demarrer = () => {
      id ??= setInterval(() => {
        const nouvelle = graineVisite;
        graineVisite = null;
        setEtat((e) => avancer(nouvelle === null ? e : { ...e, graine: nouvelle }));
      }, INTERVALLE_MS);
    };
    const arreter = () => {
      clearInterval(id);
      id = undefined;
    };
    // GreenSkill : aucune mesure ni rendu tant que l'onglet est caché.
    const suivreVisibilite = () => (document.visibilityState === "hidden" ? arreter() : demarrer());
    suivreVisibilite();
    document.addEventListener("visibilitychange", suivreVisibilite);
    return () => {
      document.removeEventListener("visibilitychange", suivreVisibilite);
      arreter();
    };
  }, [graine]);

  useEffect(() => {
    api.getState().signalerAlerte(alerte);
  }, [alerte, api]);

  return (
    <section aria-labelledby="veilleuse-titre" className={CLASSE_PANNEAU}>
      <header className="flex flex-col gap-1">
        <p className={CLASSE_SIGNALETIQUE}>Salle Imaginé · fiction · 2040</p>
        <h2 id="veilleuse-titre" className="text-2xl font-semibold">
          La Veilleuse
        </h2>
      </header>
      <p className="text-texte-doux">
        Une borne fine posée à côté de la vitrine de la base lunaire, au fond de la salle Imaginé.
        Elle mesure la lumière et l&apos;humidité autour de la maquette : trop de lumière décolore
        les matériaux, un air trop sec ou trop humide les fissure ou les fait moisir. Elle protège
        ce que nous voulons transmettre.
      </p>

      <Vitrine alerte={alerte} />

      <div className="grid gap-3 sm:grid-cols-2">
        <Jauge
          id="jauge-lumiere"
          libelle="Lumière"
          unite="lux"
          valeur={derniere.lumiere}
          max={LUMIERE_MAX_JAUGE}
          seuil={`maximum ${SEUILS.lumiereMax} lux`}
          high={SEUILS.lumiereMax}
        />
        <Jauge
          id="jauge-humidite"
          libelle="Humidité"
          unite="%"
          valeur={derniere.humidite}
          max={100}
          seuil={`entre ${SEUILS.humiditeMin} et ${SEUILS.humiditeMax} %`}
          low={SEUILS.humiditeMin}
          high={SEUILS.humiditeMax}
        />
      </div>

      <Courbe mesures={etat.mesures} />
      <p className="text-sm text-texte-doux">Mesures en direct depuis {etat.t} s</p>

      {alerte && (
        <div role="alert" className="rounded-lg border-2 border-alerte bg-fond p-4">
          <p className="font-semibold text-alerte">Alerte : la vitrine est en danger.</p>
          <ul className="list-disc pl-5">
            {raisons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p>La vitrine s&apos;assombrit pour protéger la maquette. Le copilote est prévenu.</p>
        </div>
      )}

      <button
        type="button"
        onClick={() => setEtat(declencherDepassement)}
        className={CLASSE_BOUTON}
      >
        Simuler un dépassement
      </button>
    </section>
  );
}

type JaugeProps = Readonly<{
  id: string;
  libelle: string;
  unite: string;
  valeur: number;
  max: number;
  seuil: string;
  low?: number;
  high: number;
}>;

function Jauge({ id, libelle, unite, valeur, max, seuil, low, high }: JaugeProps) {
  const optimum = low === undefined ? high / 2 : (low + high) / 2;
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-bordure bg-fond p-3">
      <label htmlFor={id}>
        {libelle} : <strong className="text-imagine">{Math.round(valeur)}</strong> {unite}{" "}
        <span className="text-texte-doux">({seuil})</span>
      </label>
      <meter
        id={id}
        min={0}
        max={max}
        low={low}
        high={high}
        optimum={optimum}
        value={valeur}
        className="h-4 w-full"
      />
    </div>
  );
}

function Courbe({ mesures }: Readonly<{ mesures: Mesure[] }>) {
  const largeur = 300;
  const hauteur = 80;
  const x = (i: number) => (i / Math.max(mesures.length - 1, 1)) * largeur;
  const y = (v: number, max: number) => hauteur - (Math.min(v, max) / max) * hauteur;
  const trace = (valeur: (m: Mesure) => number, max: number) =>
    mesures.map((m, i) => `${x(i).toFixed(1)},${y(valeur(m), max).toFixed(1)}`).join(" ");
  const ySeuil = y(SEUILS.lumiereMax, LUMIERE_MAX_JAUGE);

  return (
    <figure className="flex flex-col gap-1">
      <svg
        viewBox={`0 0 ${largeur} ${hauteur}`}
        preserveAspectRatio="none"
        className="h-24 w-full rounded-lg border border-bordure bg-fond"
        aria-hidden="true"
      >
        <line
          x1={0}
          x2={largeur}
          y1={ySeuil}
          y2={ySeuil}
          stroke={THEME.alerte}
          strokeDasharray="4 3"
        />
        <polyline
          points={trace((m) => m.lumiere, LUMIERE_MAX_JAUGE)}
          fill="none"
          stroke={EPOQUES.imagine.accent}
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
        <polyline
          points={trace((m) => m.humidite, 100)}
          fill="none"
          stroke={THEME.texteDoux}
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <figcaption className="text-sm text-texte-doux">
        Courbe des 60 dernières secondes : lumière en cyan, humidité en gris clair, seuil de lumière
        en pointillés rouges.
      </figcaption>
    </figure>
  );
}

function Vitrine({ alerte }: Readonly<{ alerte: boolean }>) {
  return (
    <div
      role="img"
      aria-label={
        alerte
          ? "Vitrine assombrie : la maquette de la base lunaire s'efface"
          : "Vitrine protégée : la maquette de la base lunaire est visible"
      }
      className={`flex h-32 items-center justify-center rounded border-4 motion-safe:transition-all motion-safe:duration-700 ${
        alerte ? "border-alerte bg-fond" : "border-imagine bg-imagine-doux"
      }`}
    >
      <span
        aria-hidden="true"
        className={`text-5xl motion-safe:transition-opacity motion-safe:duration-700 ${
          alerte ? "opacity-10" : "opacity-100"
        }`}
      >
        🌕
      </span>
    </div>
  );
}
