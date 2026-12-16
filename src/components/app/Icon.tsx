import { cn } from "@/lib/utils";
import type { IconName } from "@/lib/icons";

type Props = { name: IconName; fill?: boolean | undefined; size?: number; className?: string; label?: string };

export function Icon({ name, fill = false, size = 24, className, label }: Props) {
  return (
    <span
      className={cn("material-symbols-rounded shrink-0", className)}
      data-fill={fill}
      style={{ fontSize: size, width: size, height: size }}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      {name}
    </span>
  );
}

/** El icono "AI" del Figma (cuadrado redondeado con las letras). */
export function AiIcon({ fill = false, size = 24, className }: { fill?: boolean; size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[6px] border-2 border-current font-bold leading-none",
        fill && "bg-current",
        className,
      )}
      style={{ width: size - 2, height: size - 2, fontSize: size * 0.42 }}
    >
      <span className={cn(fill && "text-nav")}>AI</span>
    </span>
  );
}

/**
 * Avión de "Mis viajes". El icono de Material sale igual relleno o en línea,
 * así que se dibuja aquí: solo contorno cuando no está pulsado y relleno cuando sí.
 */
export function PlaneIcon({ fill = false, size = 24, className }: { fill?: boolean; size?: number; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" width={size} height={size} className={cn("shrink-0", className)}>
      <path
        d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"
        transform="translate(0.5 0)"
        fill={fill ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={fill ? 0.6 : 1.6}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
