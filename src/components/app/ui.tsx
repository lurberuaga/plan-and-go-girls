import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";
import type { IconName } from "@/lib/icons";

export const pgButton = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground shadow-soft hover:bg-primary-950",
        sky: "bg-secondary text-secondary-foreground shadow-soft hover:bg-primary",
        accent: "bg-accent text-accent-foreground shadow-soft hover:bg-secondary-800",
        soft: "bg-chip text-chip-foreground hover:bg-secondary-500",
        outline: "border-2 border-primary bg-card text-primary hover:bg-primary-150",
        ghost: "text-primary hover:bg-muted",
      },
      size: {
        sm: "h-8 px-4 text-xs",
        md: "h-10 px-6 text-body-14",
        lg: "h-12 px-8 text-title-16",
      },
      block: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof pgButton>;
export const PgButton = forwardRef<HTMLButtonElement, BtnProps>(function PgButton(
  { className, variant, size, block, ...props },
  ref,
) {
  return <button ref={ref} className={cn(pgButton({ variant, size, block }), className)} {...props} />;
});

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label?: string; icon?: IconName; trailing?: ReactNode };
export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, icon, trailing, className, id, ...props },
  ref,
) {
  const inputId = id ?? props.name;
  return (
    <label className={cn("block", className)} htmlFor={inputId}>
      {label && <span className="pg-label">{label}</span>}
      <span className="pg-input">
        {icon && <Icon name={icon} size={20} className="text-primary" />}
        <input
          ref={ref}
          id={inputId}
          className="w-full min-w-0 bg-transparent placeholder:text-neutral-700 focus:outline-hidden"
          {...props}
        />
        {trailing}
      </span>
    </label>
  );
});

export function SearchBar({
  value,
  onChange,
  placeholder = "Buscar",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="pg-input rounded-full">
      <Icon name="search" size={20} className="text-primary" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full bg-transparent placeholder:text-neutral-700 focus:outline-hidden"
      />
    </label>
  );
}

export function Chip({
  active,
  children,
  onClick,
  icon,
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
  icon?: IconName;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition",
        active ? "bg-accent text-accent-foreground" : "bg-chip text-chip-foreground hover:bg-secondary-500",
      )}
    >
      {icon && <Icon name={icon} size={16} fill={active} />}
      {children}
    </button>
  );
}

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center text-accent" aria-label={`${value} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" size={size} fill={i <= Math.round(value)} />
      ))}
    </span>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2 mt-5 flex items-center justify-between">
      <h2 className="text-title-16 font-bold text-primary-950">{children}</h2>
      {action}
    </div>
  );
}

/** Precio de una oferta: siempre es por persona, y así se guarda en el viaje. */
export function PriceTag({ now, before, discount }: { now: number; before?: number; discount?: number }) {
  return (
    <div className="flex items-baseline gap-2">
      {before && <span className="text-xs text-neutral-700 line-through">{before}€</span>}
      <span className="text-title-16 font-bold text-primary">{now}€</span>
      <span className="text-caption-10 text-muted-foreground">por persona</span>
      {discount ? (
        <span className="rounded-full bg-accent px-2 py-0.5 text-caption-10 font-bold text-accent-foreground">
          -{discount}%
        </span>
      ) : null}
    </div>
  );
}
