import type { Metadata } from "next";
import { PriceComparator } from "@/components/prices/PriceComparator";

export const metadata: Metadata = {
  title: "Precios",
  description:
    "Comparador editorial de precios por tamaño: 50 ml, 100 ml, otros tamaños y S/ por mililitro.",
};

export default function PreciosPage() {
  return <PriceComparator />;
}
