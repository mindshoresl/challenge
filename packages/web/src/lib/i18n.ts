import {
  getLocale,
  getTextDirection,
  type Locale,
  locales,
  setLocale,
} from "../paraglide/runtime.js";

export type AppLocale = Locale;

export const appLocales = locales;

export const localeLabels: Record<AppLocale, string> = {
  "pt-BR": "Português",
  es: "Español",
  en: "English",
};

export function currentLocale() {
  return getLocale();
}

export function switchLocale(locale: AppLocale) {
  setLocale(locale, { reload: false });
  syncDocumentLocale(locale);
}

export function syncDocumentLocale(locale = getLocale()) {
  document.documentElement.lang = locale;
  document.documentElement.dir = getTextDirection(locale);
}
