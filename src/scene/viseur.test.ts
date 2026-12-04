import { Group, Mesh, type Intersection } from "three";
import { describe, expect, it } from "vitest";
import { oeuvreVisee, PORTEE } from "./viseur";

function cadre(id: string) {
  const groupe = new Group();
  groupe.userData.oeuvreId = id;
  const toile = new Mesh();
  groupe.add(toile);
  return toile;
}
const touche = (object: Mesh, distance: number) =>
  ({ object, distance }) as unknown as Intersection;

describe("viseur", () => {
  it("renvoie l'œuvre du cadre touché en premier", () => {
    expect(oeuvreVisee([touche(cadre("crispr"), 2), touche(new Mesh(), 5)])).toBe("crispr");
  });

  it("ne traverse pas un mur placé devant un tableau", () => {
    expect(oeuvreVisee([touche(new Mesh(), 1), touche(cadre("crispr"), 3)])).toBeNull();
  });

  it("ignore un tableau hors de portée, et le vide", () => {
    expect(oeuvreVisee([touche(cadre("crispr"), PORTEE + 0.1)])).toBeNull();
    expect(oeuvreVisee([])).toBeNull();
  });
});
