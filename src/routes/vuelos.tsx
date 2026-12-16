import { createFileRoute, redirect } from "@tanstack/react-router";

/** /vuelos ahora es /transporte (avión, tren, autobús y barco). */
export const Route = createFileRoute("/vuelos")({
  beforeLoad: () => {
    throw redirect({ to: "/transporte", search: {}, statusCode: 301 });
  },
});
