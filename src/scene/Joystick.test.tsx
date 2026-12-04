import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Joystick } from "./Joystick";
import { creerManette } from "./manette";

describe("Joystick", () => {
  it("transmet la poussée du pouce à la manette et revient au centre au relâché", () => {
    const manette = creerManette();
    render(<Joystick manette={manette} />);
    const zone = screen.getByTestId("joystick");
    vi.spyOn(zone, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 128,
      height: 128,
    } as DOMRect);
    fireEvent.pointerDown(zone, { clientX: 64, clientY: 64, pointerId: 1 });
    fireEvent.pointerMove(zone, { clientX: 64, clientY: 16, pointerId: 1 });
    expect(manette.lire()).toEqual({ x: 0, y: 1 });
    const bouton = zone.firstElementChild as HTMLElement;
    expect(bouton.style.transform).toBe("translate(0px, -48px)");
    fireEvent.pointerUp(zone, { pointerId: 1 });
    expect(manette.lire()).toEqual({ x: 0, y: 0 });
    fireEvent.pointerMove(zone, { clientX: 100, clientY: 100, pointerId: 1 });
    expect(manette.lire()).toEqual({ x: 0, y: 0 });
  });
});
