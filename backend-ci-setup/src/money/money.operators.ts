import { KoboAmount } from "./money.types";
import { makeKobo } from "./money.factory";

/* =========================
   ADD / SUBTRACT
========================= */

export const addKobo = (a: KoboAmount, b: KoboAmount): KoboAmount =>
  makeKobo(a + b);

export const subKobo = (a: KoboAmount, b: KoboAmount): KoboAmount =>
  makeKobo(a - b);

export const minKobo = (a: KoboAmount, b: KoboAmount): KoboAmount =>
  a <= b ? a : b;

/* =========================
   MULTIPLY
========================= */

/**
 * Multiply money by a scalar (e.g. interest, quantity)
 */
export const mulKobo = (
  amount: KoboAmount,
  multiplier: number
): KoboAmount => {
  if (!Number.isFinite(multiplier) || multiplier < 0) {
    throw new Error("Invalid multiplier for money");
  }

  return makeKobo(Math.floor(amount * multiplier));
};

/* =========================
   DIVIDE
========================= */

/**
 * Divide money by a scalar (e.g. split into installments)
 */
export const divKobo = (
  amount: KoboAmount,
  divisor: number
): KoboAmount => {
  if (!Number.isFinite(divisor) || divisor <= 0) {
    throw new Error("Invalid divisor for money");
  }

  return makeKobo(Math.floor(amount / divisor));
};

/**
 * Ratio between two money values (for progress / percentages)
 */
export const ratioKobo = (
  part: KoboAmount,
  total: KoboAmount
): number => {
  if (total === 0) return 0;
  return part / total;
};
