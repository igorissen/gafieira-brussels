import { en } from "./en";
import { fr } from "./fr";
import type { Dictionary, Locale } from "./types";

export const DICTIONARIES: Record<Locale, Dictionary> = { fr, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
