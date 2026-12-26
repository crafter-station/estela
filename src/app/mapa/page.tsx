import type { Metadata } from "next";
import { MapLazy } from "@/components/map/MapLazy";

export const metadata: Metadata = {
  title: "Mapa",
  description:
    "Tiendas, ofertas y el recorrido mínimo para probar los perfumes de tu lista en Lima.",
};

export default function MapaPage() {
  return (
    <section className="map-page" aria-label="Mapa de tiendas de perfume">
      <MapLazy />
    </section>
  );
}
