import type { ReactNode } from "react";
import { AppScreen } from "./AppScreen";
import { useAppState } from "@/lib/store";

export type LegalSection = { title: string; body: ReactNode[] };

/** Página legal: título, fecha y apartados de texto. Sin sesión iniciada no se enseña el menú inferior. */
export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: LegalSection[] }) {
  const { loggedIn } = useAppState();
  return (
    <AppScreen title={title} nav={loggedIn}>
      <p className="text-xs text-muted-foreground">Última actualización: {updated}</p>
      <p className="mt-2 text-body-14">{intro}</p>
      {sections.map((s) => (
        <section key={s.title} className="mt-5">
          <h2 className="text-title-16 font-bold text-primary-950">{s.title}</h2>
          {s.body.map((paragraph, index) => (
            <p key={index} className="mt-2 text-body-14">{paragraph}</p>
          ))}
        </section>
      ))}
    </AppScreen>
  );
}
