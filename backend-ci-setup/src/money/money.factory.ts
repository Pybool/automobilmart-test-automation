import { KoboAmount, NairaAmount } from "./money.types";

export const makeNaira = (value: number): NairaAmount => {
  if (!Number.isFinite(value || 0) || value < 0) {
    throw new Error("Invalid naira amount");
  }
  return value as NairaAmount;
};

export const makeKobo = (value: number ): KoboAmount => {
  console.log("Value ", value)
  if (!Number.isInteger(Math.round(value) || 0) || value < 0) {
    throw new Error("Invalid kobo amount");
  }
  return value as KoboAmount;
};
