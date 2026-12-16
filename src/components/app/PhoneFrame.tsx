import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "./Icon";

/** iPhone 17: pantalla de 402 × 874 puntos, más el bisel. */
const SCREEN_W = 402;
const SCREEN_H = 874;
const BEZEL = 12;
const DEVICE_H = SCREEN_H + BEZEL * 2;
const MARGIN = 48;

/**
 * En ordenador o tablet la app se ve dentro de un iPhone 17 a tamaño real (se reduce si la ventana es baja)
 * y se desplaza dentro de la pantalla. En cualquier móvil (pequeño, grande o en horizontal) ocupa toda la pantalla.
 * La pantalla lleva `transform`, así que los avisos y hojas `fixed` quedan dentro del teléfono.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(Math.min(1, (window.innerHeight - MARGIN) / DEVICE_H, (window.innerWidth - MARGIN) / (SCREEN_W + BEZEL * 2)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  const frameStyle: CSSProperties & Record<"--s", number> = { "--s": scale };

  return (
    <div className="flex h-dvh items-center justify-center overflow-hidden bg-frame">
      <div
        className="relative h-full w-full max-w-[480px] device:max-w-none device:h-[calc(898px*var(--s))] device:w-[calc(426px*var(--s))]"
        style={frameStyle}
      >
        <div className="h-full w-full device:absolute device:left-0 device:top-0 device:h-[898px] device:w-[426px] device:origin-top-left device:scale-(--s) device:rounded-[68px] device:bg-device device:p-3 device:shadow-phone">
          <div className="relative flex h-full w-full transform-gpu flex-col overflow-clip bg-background [--device-inset-top:0px] device:rounded-[56px] device:[--device-inset-bottom:1.5rem] device:[--device-inset-top:3.375rem]">
            <StatusBar />
            <div id="app-scroll" data-scroll-restoration-id="app-scroll" className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden overscroll-contain">
              <div className="flex min-h-full flex-col">{children}</div>
            </div>
            <span aria-hidden className="pointer-events-none absolute bottom-2 left-1/2 z-[60] hidden h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-foreground device:block" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div aria-hidden className="relative hidden h-[54px] shrink-0 items-center justify-between bg-background px-9 pt-1 text-[15px] font-bold text-foreground device:flex">
      <span>9:41</span>
      <span className="absolute left-1/2 top-[11px] h-[36px] w-[124px] -translate-x-1/2 rounded-full bg-device" />
      <span className="flex items-center gap-1">
        <Icon name="signal_cellular_alt" size={18} fill />
        <Icon name="wifi" size={18} fill />
        <Icon name="battery_full" size={20} fill className="rotate-90" />
      </span>
    </div>
  );
}

