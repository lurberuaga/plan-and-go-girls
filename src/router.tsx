import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { installNavStack } from "./lib/navStack";
import { installAiOrigin } from "./lib/aiContext";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // La app se desplaza dentro de la pantalla del iPhone, no en la ventana.
    scrollToTopSelectors: ["#app-scroll"],
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  // Cerrar una pantalla vuelve a la anterior sin reabrir las que ya se cerraron.
  installNavStack(router);
  // El chat con la IA adapta sus sugerencias a la pantalla desde la que se abre.
  installAiOrigin(router);

  return router;
};
