import { type AppLocale, appLocales, localeLabels } from "../lib/i18n";
import * as m from "../paraglide/messages.js";

type LanguageSwitcherProps = {
  locale: AppLocale;
  onChange: (locale: AppLocale) => void;
};

export function LanguageSwitcher({ locale, onChange }: LanguageSwitcherProps) {
  return (
    <label className="grid gap-2 text-xs uppercase tracking-[0.28em] text-cyan-200">
      {m.language_label()}
      <select
        className="field h-11 min-w-36 normal-case tracking-normal"
        value={locale}
        onChange={(event) => onChange(event.target.value as AppLocale)}
      >
        {appLocales.map((option) => (
          <option className="bg-ink text-starlight" value={option} key={option}>
            {localeLabels[option]}
          </option>
        ))}
      </select>
    </label>
  );
}
