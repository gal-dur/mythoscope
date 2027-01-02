/** What to do about the issue on bad links, which is open (by its number) or is not there. */
export type Change =
  | { readonly kind: "open" }
  | { readonly kind: "update"; readonly number: number }
  | { readonly kind: "close"; readonly number: number }
  | { readonly kind: "nothing" };

export const change = (anyBad: boolean, number: number | undefined): Change => {
  if (number === undefined) return { kind: anyBad ? "open" : "nothing" };
  return { kind: anyBad ? "update" : "close", number };
};
