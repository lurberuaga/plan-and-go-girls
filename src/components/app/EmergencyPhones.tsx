import { Icon } from "@/components/app/Icon";
import { destinations } from "@/lib/data";
import { emergencyInfo, womenHelpline } from "@/lib/emergency";
import { sameCity } from "@/lib/tripContext";

export function EmergencyPhones({ country, city = "" }: { country: string; city?: string }) {
  // Si el viaje no tiene país (o no lo reconocemos), se usa el del destino cuando es uno de los que conocemos.
  const known = city ? destinations.find((d) => sameCity(d.city, city))?.country : undefined;
  const info = emergencyInfo(country) ?? (known ? emergencyInfo(known) : null);
  const women = womenHelpline(country) ?? (known ? womenHelpline(known) : null);
  const place = emergencyInfo(country) ? country : (known ?? country);
  return (
    <section className="pg-card mt-3 p-3" aria-label="Teléfonos de emergencia">
      <h3 className="flex items-center gap-1 border-b border-primary-950 pb-1 text-body-14 font-bold text-primary"><Icon name="call" size={18} /> Emergencias {place && `en ${place}`}</h3>
      {info ? (
        <>
          <ul className="divide-y divide-primary-250">
            {info.services.map((service) => (
              <li key={`${service.label}-${service.number}`}>
                <a href={`tel:${service.number}`} aria-label={`Llamar a ${service.label} al ${service.number}`} className="flex min-h-11 items-center gap-3 py-2 text-body-14">
                  <Icon name="call" size={20} className="text-accent" />
                  <span className="min-w-0 flex-1">{service.label}</span>
                  <strong className="text-title-16 text-primary">{service.number}</strong>
                </a>
              </li>
            ))}
            {women && (
              <li>
                <a href={`tel:${women.number.replace(/\s/g, "")}`} aria-label={`Llamar a ${women.label} al ${women.number}`} className="flex min-h-11 items-center gap-3 py-2 text-body-14">
                  <Icon name="call" size={20} className="text-accent" />
                  <span className="min-w-0 flex-1">{women.label}</span>
                  <strong className="text-title-16 text-primary">{women.number}</strong>
                </a>
              </li>
            )}
          </ul>
          <p className="mt-1 text-caption-10 text-muted-foreground">Toca un número para llamar. Úsalos solo en una emergencia real. Fuente: <a href={info.sourceUrl} target="_blank" rel="noreferrer" className="underline">{info.sourceLabel}</a>.</p>
          {women && <p className="mt-1 text-caption-10 text-muted-foreground">El teléfono de ayuda a mujeres informa y acompaña; ante un peligro inmediato, llama a emergencias. Fuente: <a href={women.sourceUrl} target="_blank" rel="noreferrer" className="underline">{women.sourceLabel}</a>.</p>}
        </>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">No tenemos confirmados los teléfonos de este país. Consúltalos en la embajada o con tu alojamiento antes de viajar.</p>
      )}
    </section>
  );
}
