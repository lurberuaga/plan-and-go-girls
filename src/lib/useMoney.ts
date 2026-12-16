import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { currencyByCode, formatMoney } from "./currency";
import { getEuroRate } from "./currency.functions";
import { useAppState } from "./store";

/** Formatea importes en euros en la moneda elegida en Ajustes, con el cambio del día si está disponible. */
export function useMoney(): { code: string; live: boolean; money: (euros: number) => string } {
  const code = useAppState().settings.currency;
  const foreign = currencyByCode(code) !== null;
  const fetchRate = useServerFn(getEuroRate);
  const rate = useQuery({ queryKey: ["cambio", code], queryFn: () => fetchRate({ data: { code } }), enabled: foreign, staleTime: 60 * 60 * 1000, retry: false });
  const value = rate.data?.rate;
  return { code: foreign ? code : "EUR", live: value !== undefined, money: (euros) => formatMoney(euros, code, value) };
}
