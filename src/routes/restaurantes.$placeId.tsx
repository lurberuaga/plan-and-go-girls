import { createFileRoute, notFound } from "@tanstack/react-router";
import { PlaceDetail } from "@/components/app/Places";
import { restaurants } from "@/lib/data";
import { pageHead } from "@/lib/seo";
import { tripSearch } from "@/lib/tripContext";

export const Route = createFileRoute("/restaurantes/$placeId")({
  validateSearch: tripSearch,
  loader: ({ params }) => {
    const place = restaurants.find((r) => r.id === params.placeId);
    if (!place) throw notFound();
    return place;
  },
  head: ({ loaderData }) =>
    loaderData ? pageHead(loaderData.name, `${loaderData.name} en ${loaderData.city}: horarios, opiniones y precio medio.`) : pageHead("Restaurante", "Restaurante no disponible."),
  component: RestaurantPage,
});

function RestaurantPage() {
  const place = Route.useLoaderData();
  return <PlaceDetail kind="restaurante" place={place} />;
}
