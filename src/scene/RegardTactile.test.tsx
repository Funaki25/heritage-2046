import { useThree } from "@react-three/fiber";
import ReactThreeTestRenderer from "@react-three/test-renderer";
import { useEffect } from "react";
import { Euler, type Camera } from "three";
import { describe, expect, it, vi } from "vitest";
import type { StoreVisiteApi } from "@/domain/store";
import { useVisiteApi, VisiteProvider } from "@/domain/VisiteProvider";
import { RegardTactile } from "./RegardTactile";
import { SENSIBILITE } from "./tactile";

type Sonde = { camera: Camera; store: StoreVisiteApi; el: HTMLElement };

function SondeScene({ onPret }: Readonly<{ onPret: (s: Sonde) => void }>) {
  const camera = useThree((s) => s.camera);
  const el = useThree((s) => s.gl.domElement);
  const store = useVisiteApi();
  useEffect(() => {
    camera.position.set(0, 0, 0);
    camera.lookAt(0, 0, -1);
    vi.spyOn(el, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 800,
    } as DOMRect);
    onPret({ camera, store, el });
  }, [camera, el, store, onPret]);
  return null;
}

async function monter() {
  let sonde: Sonde | undefined;
  const rendu = await ReactThreeTestRenderer.create(
    <VisiteProvider>
      <SondeScene onPret={(s) => (sonde = s)} />
      <group userData={{ oeuvreId: "crispr" }} position={[0, 0, -3]}>
        <mesh>
          <planeGeometry args={[2, 2]} />
        </mesh>
      </group>
      <RegardTactile />
    </VisiteProvider>,
  );
  return { rendu, sonde: sonde! };
}

function toucher(
  el: HTMLElement,
  type: string,
  x: number,
  y: number,
  t = 0,
  pointerType = "touch",
) {
  const e = Object.assign(new MouseEvent(type, { clientX: x, clientY: y }), {
    pointerId: 1,
    pointerType,
  });
  Object.defineProperty(e, "timeStamp", { value: t });
  el.dispatchEvent(e);
}

describe("RegardTactile", () => {
  it("tourne la vue quand on glisse le doigt, sans ouvrir de tableau", async () => {
    const { rendu, sonde } = await monter();
    toucher(sonde.el, "pointerdown", 200, 400, 0);
    toucher(sonde.el, "pointermove", 300, 400, 50);
    toucher(sonde.el, "pointerup", 300, 400, 100);
    const yaw = new Euler().setFromQuaternion(sonde.camera.quaternion, "YXZ").y;
    expect(yaw).toBeCloseTo(-100 * SENSIBILITE);
    expect(sonde.store.getState().oeuvreId).toBeNull();
    await rendu.unmount();
  });

  it("ouvre le tableau touché d'un doigt bref", async () => {
    const { rendu, sonde } = await monter();
    toucher(sonde.el, "pointerdown", 200, 400, 0);
    toucher(sonde.el, "pointerup", 202, 401, 120);
    expect(sonde.store.getState().oeuvreId).toBe("crispr");
    await rendu.unmount();
  });

  it("laisse la souris au contrôle de bureau, et rien hors d'un tableau", async () => {
    const { rendu, sonde } = await monter();
    toucher(sonde.el, "pointerdown", 200, 400, 0, "mouse");
    toucher(sonde.el, "pointerup", 200, 400, 50, "mouse");
    expect(sonde.store.getState().oeuvreId).toBeNull();
    toucher(sonde.el, "pointerdown", 5, 5, 0);
    toucher(sonde.el, "pointercancel", 5, 5, 10);
    toucher(sonde.el, "pointerup", 5, 5, 20);
    toucher(sonde.el, "pointerdown", 5, 5, 0);
    toucher(sonde.el, "pointerup", 5, 5, 20);
    expect(sonde.store.getState().oeuvreId).toBeNull();
    await rendu.unmount();
  });
});
