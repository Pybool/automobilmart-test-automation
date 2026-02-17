import { NairaAmount, KoboAmount, Koborized } from "./money.types";
import { makeKobo, makeNaira } from "./money.factory";

export const nairaToKobo = (naira: NairaAmount): KoboAmount =>
  makeKobo(Math.round(naira * 100));

export const koboToNaira = (kobo: KoboAmount): NairaAmount =>
  makeNaira(kobo / 100);

export function koborizeAmounts<T extends Record<string, any>>(
  data: T
):T {
  if (data === null || typeof data !== "object") return data as T;

  const result: any = Array.isArray(data) ? [] : {};

  for (const key in data) {
    const value = data[key];

    if (
      typeof value === "object" &&
      value !== null &&
      "__money" in value &&
      typeof value.__money === "number"
    ) {
      result[key] = makeKobo(value.__money * 100);
    } else {
      result[key] = koborizeAmounts(value);
    }
  }

  return result;
}
