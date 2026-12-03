import type { Metadata } from "next";
import { VisiteProvider } from "@/domain/VisiteProvider";
import { VisiteClient } from "@/scene/VisiteClient";

export const metadata: Metadata = {
  title: "Visite 3D | Héritage 2046",
  description: "Parcourez le musée des réussites de l'Humanité, de 2006 à 2046, en 3D.",
};

export default function Page() {
  return (
    <main>
      <VisiteProvider>
        <VisiteClient />
      </VisiteProvider>
    </main>
  );
}
