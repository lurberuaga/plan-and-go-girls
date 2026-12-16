import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Fragment, useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { iconFontHref } from "../lib/icons";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { PhoneFrame } from "@/components/app/PhoneFrame";
import { Toaster } from "@/components/ui/sonner";
import { useAppState } from "@/lib/store";
import { localeOf, setLocale } from "@/lib/i18n";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página no encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Esta pantalla no existe o se ha movido.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Algo ha fallado
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Prueba a recargar o vuelve al inicio.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Reintentar
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Volver al inicio
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#fefbf6" },
      { title: "Plan & Go · Plan it. Go live it." },
      { name: "description", content: "Planifica tus viajes con Plan & Go: vuelos, hoteles, restaurantes, actividades y ofertas en un solo lugar." },
      { name: "author", content: "Plan & Go" },
      { property: "og:title", content: "Plan & Go · Plan it. Go live it." },
      { property: "og:description", content: "Planifica tus viajes: vuelos, hoteles, restaurantes, actividades y ofertas en un solo lugar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&display=swap" },
      { rel: "stylesheet", href: iconFontHref },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
    ],
    // El modo oscuro elegido en Ajustes se aplica antes de pintar, para que no parpadee en claro.
    scripts: [{ children: THEME_SCRIPT }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const THEME_SCRIPT = `try{var t=(JSON.parse(localStorage.getItem("plan-and-go-v1")||"{}").settings||{}).theme;if(t==="oscuro"||(t==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const appState = useAppState();
  const theme = appState.settings.theme;
  // El idioma del perfil se fija antes de pintar las pantallas; al cambiarlo se vuelven a montar con los textos nuevos.
  const locale = localeOf(appState.user.language);
  setLocale(locale);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => { document.documentElement.classList.toggle("dark", theme === "oscuro" || (theme === "auto" && media.matches)); };
    apply();
    media.addEventListener("change", apply);
    return () => { media.removeEventListener("change", apply); };
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <PhoneFrame>
        {/* Tras cargar los datos guardados se vuelve a montar la pantalla, para que los formularios se rellenen con el viaje real al recargar. */}
        <Fragment key={ready ? `client-${locale}` : "server"}>
          <Outlet />
        </Fragment>
      </PhoneFrame>
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
