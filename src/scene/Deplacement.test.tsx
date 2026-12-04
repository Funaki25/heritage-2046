import { useThree } from "@react-three/fiber";
import ReactThreeTestRenderer from "@react-three/test-renderer";
import { useEffect } from "react";
import type { Camera } from "three";
import { afterEach, describe, expect, it } from "vitest";
import type { StoreVisiteApi } from "@/domain/store";
import { useVisiteApi, VisiteProvider } from "@/domain/VisiteProvider";
import { Deplacement, type Verrou } from "./Deplacement";
import { creerManette, type Manette } from "./manette";

type Sonde = { camera?: Camera; store?: StoreVisiteApi };

/** Place la caméra au départ voulu et expose caméra et store au test. */
function SondeScene({ z, onPret }: Readonly<{ z: number; onPret: (s: Required<Sonde>) => void }>) {
  const camera = useThree((s) => s.camera);
  const store = useVisiteApi();
  useEffect(() => {
    camera.position.set(0, 1.6, z);
    camera.rotation.set(0, 0, 0);
    onPret({ camera, store });
  }, [camera, store, z, onPret]);
  return null;
}

async function monter(verrouille: boolean, z = -1, manette?: Manette) {
  const sonde: Sonde = {};
  const controles = { current: { isLocked: verrouille } as Verrou };
  const rendu = await ReactThreeTestRenderer.create(
    <VisiteProvider>
      <SondeScene z={z} onPret={(s) => Object.assign(sonde, s)} />
      <Deplacement controles={controles} manette={manette} />
    </VisiteProvider>,
  );
  return { rendu, sonde, controles };
}

const clavier = (type: "keydown" | "keyup", code: string, cible: EventTarget = globalThis) =>
  cible.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));

afterEach(() => clavier("keyup", "KeyW"));

describe("Deplacement", () => {
  it("avance vers -Z avec Z (KeyW) à 4 m/s quand la souris est capturée", async () => {
    const { rendu, sonde } = await monter(true);
    clavier("keydown", "KeyW");
    await rendu.advanceFrames(10, 0.05);
    expect(sonde.camera!.position.z).toBeCloseTo(-1 - 4 * 0.5);
    expect(sonde.camera!.position.y).toBe(1.6);
    await rendu.unmount();
  });

  it("s'arrête quand on relâche la touche", async () => {
    const { rendu, sonde } = await monter(true);
    clavier("keydown", "KeyW");
    await rendu.advanceFrames(5, 0.05);
    clavier("keyup", "KeyW");
    const z = sonde.camera!.position.z;
    await rendu.advanceFrames(5, 0.05);
    expect(sonde.camera!.position.z).toBe(z);
    await rendu.unmount();
  });

  it("ne bouge pas tant que la souris n'est pas capturée", async () => {
    const { rendu, sonde } = await monter(false);
    clavier("keydown", "KeyW");
    await rendu.advanceFrames(10, 0.05);
    expect(sonde.camera!.position.z).toBe(-1);
    await rendu.unmount();
  });

  it("ignore les touches tapées dans un champ (copilote, registre)", async () => {
    const { rendu, sonde } = await monter(true);
    const champ = document.createElement("input");
    document.body.append(champ);
    clavier("keydown", "KeyW", champ);
    await rendu.advanceFrames(10, 0.05);
    expect(sonde.camera!.position.z).toBe(-1);
    champ.remove();
    await rendu.unmount();
  });

  it("ne traverse pas les murs et indique la salle au store en entrant", async () => {
    const { rendu, sonde } = await monter(true, -12);
    expect(sonde.store!.getState().salle).toBeNull();
    clavier("keydown", "KeyW");
    await rendu.advanceFrames(20, 0.05);
    expect(sonde.store!.getState().salle).toBe("realise");
    clavier("keyup", "KeyW");
    clavier("keydown", "KeyA");
    await rendu.advanceFrames(100, 0.05);
    clavier("keyup", "KeyA");
    expect(sonde.camera!.position.x).toBeCloseTo(-6 + 0.3);
    await rendu.unmount();
  });

  it("oublie les touches enfoncées quand la fenêtre perd le focus", async () => {
    const { rendu, sonde } = await monter(true);
    clavier("keydown", "KeyW");
    globalThis.dispatchEvent(new Event("blur"));
    await rendu.advanceFrames(5, 0.05);
    expect(sonde.camera!.position.z).toBe(-1);
    await rendu.unmount();
  });

  it("marche au joystick tactile sans capture de souris, et s'arrête au relâché", async () => {
    const manette = creerManette();
    const { rendu, sonde } = await monter(false, -1, manette);
    manette.regler({ x: 0, y: 1 });
    await rendu.advanceFrames(10, 0.05);
    const apres = sonde.camera!.position.z;
    expect(apres).toBeCloseTo(-1 - 4 * 0.5);
    manette.regler({ x: 0, y: 0 });
    await rendu.advanceFrames(5, 0.05);
    expect(sonde.camera!.position.z).toBe(apres);
    await rendu.unmount();
  });
});
