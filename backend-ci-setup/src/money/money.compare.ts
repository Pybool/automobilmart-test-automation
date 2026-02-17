import { KoboAmount } from "./money.types";

export const moneyEqual = (a: KoboAmount, b: KoboAmount) => a === b;
export const moneyGte   = (a: KoboAmount, b: KoboAmount) => a >= b;
export const moneyLte   = (a: KoboAmount, b: KoboAmount) => a <= b;
