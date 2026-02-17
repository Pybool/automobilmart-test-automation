type Brand<T, B extends string> = T & { readonly __brand: B };

export type NairaAmount = Brand<number, "NAIRA">;
export type KoboAmount = Brand<number, "KOBO">;

export type MoneyInput = {
  __money: number; // naira
};


export type Koborized<T> = {
  [K in keyof T]: T[K] extends KoboAmount
    ? KoboAmount
    : T[K] extends object
    ? Koborized<T[K]>
    : T[K];
};
