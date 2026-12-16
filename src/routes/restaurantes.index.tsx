import { createFileRoute } from "@tanstack/react-router";
import { PlaceList } from "@/components/app/Places";
import { restaurants } from "@/lib/data";
import { pageHead } from "@/lib/seo";
import { tripSearch } from "@/lib/tripContext";

export const Route = createFileRoute("/restaurantes/")({
  validateSearch: tripSearch,
  head: () => pageHead("Restaurantes", "Encuentra restaurantes con opciones vegetarianas, sin gluten o económicas en tu destino."),
  component: () => <PlaceList kind="restaurante" title="Restaurantes" places={restaurants} />,
});
