import { createFileRoute } from "@tanstack/react-router";
import { PlaceList } from "@/components/app/Places";
import { activities } from "@/lib/data";
import { pageHead } from "@/lib/seo";
import { tripSearch } from "@/lib/tripContext";

export const Route = createFileRoute("/actividades/")({
  validateSearch: tripSearch,
  head: () => pageHead("Actividades", "Tours, clases y experiencias para completar tu viaje."),
  component: () => <PlaceList kind="actividad" title="Actividades" places={activities} />,
});
