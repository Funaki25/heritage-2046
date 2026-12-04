import { useThree } from "@react-three/fiber";
import ReactThreeTestRenderer from "@react-three/test-renderer";
import { useEffect } from "react";
import { describe, expect, it, vi } from "vitest";
import type { StoreVisiteApi } from "@/domain/store";
import { useVisiteApi, VisiteProvider } from "@/domain/VisiteProvider";
import { Selection } from "./Selection";

/** Caméra à l'origine qui regarde vers -Z, store exposé au test. */
function Sonde({ onPret }: Readonly<{ onPret: (s: StoreVisiteApi) => void }>) {
  const camera = useThree((s) => s.camera);
  const store = useVisiteApi();
  useEffect(() => {
    camera.position.set(0, 0, 0);
    camera.lookAt(0, 0, -1);
    camera.updateMatrixWorld();
    onPret(store);
  }, [camera, store, onPret]);
  return null;
}

async function monter(verrouille: boolean, distance = 3) {
  let store: StoreVisiteApi | undefined;
  const controles = { current: { isLocked: verrouille, unlock: vi.fn() } };
  const rendu = await ReactThreeTestRenderer.create(
    <VisiteProvider>
      <Sonde onPret={(s) => (store = s)} />
      <group userData={{ oeuvreId: "crispr" }} position={[0, 0, -distance]}>
        <mesh>
          <planeGeometry args={[2, 2]} />
        </mesh>
      </group>
      <Selection controles={controles} />
    </VisiteProvider>,
  );
  return { rendu, store: () => store!, controles };
}

describe("Selection", () => {
  it("ouvre le tableau visé au clic et libère la souris", async () => {
    const { rendu, store, controles } = await monter(true);
    document.dispatchEvent(new MouseEvent("click"));
    expect(store().getState().oeuvreId).toBe("crispr");
    expect(controles.current.unlock).toHaveBeenCalledOnce();
    await rendu.unmount();
  });

  it("ouvre aussi avec la touche E, mais pas en écrivant dans un champ", async () => {
    const { rendu, store } = await monter(true);
    const champ = document.body.appendChild(document.createElement("input"));
    champ.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyE", bubbles: true }));
    expect(store().getState().oeuvreId).toBeNull();
    document.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyE" }));
    expect(store().getState().oeuvreId).toBe("crispr");
    champ.remove();
    await rendu.unmount();
  });

  it("ne fait rien tant que la souris n'est pas capturée, ni sur un tableau trop loin", async () => {
    const libre = await monter(false);
    document.dispatchEvent(new MouseEvent("click"));
    expect(libre.store().getState().oeuvreId).toBeNull();
    await libre.rendu.unmount();
    const loin = await monter(true, 20);
    document.dispatchEvent(new MouseEvent("click"));
    expect(loin.store().getState().oeuvreId).toBeNull();
    expect(loin.controles.current.unlock).not.toHaveBeenCalled();
    await loin.rendu.unmount();
  });
});
