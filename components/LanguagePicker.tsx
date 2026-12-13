"use client";

import { useLanguageName } from "@/components/app/useLanguageName";
import { WithFlag } from "@/components/LangFlag";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";

type Props = {
  selected: LanguageCode[];
  onChange: (next: LanguageCode[]) => void;
  /** Languages that can't be picked, such as the original one. */
  exclude: LanguageCode[];
  /** How many more can be selected. */
  max: number;
};

export function LanguagePicker({ selected, onChange, exclude, max }: Props) {
  const name = useLanguageName();
  const codes = (Object.keys(LANGUAGES) as LanguageCode[]).filter((c) => !exclude.includes(c));
  return (
    <div className="flex flex-wrap gap-2.5">
      {codes.map((code) => {
        const on = selected.includes(code);
        return (
          <button
            key={code}
            type="button"
            aria-pressed={on}
            // With room for only one, picking another swaps it.
            disabled={!on && selected.length >= max && max !== 1}
            onClick={() => onChange(on ? selected.filter((c) => c !== code) : max === 1 ? [code] : [...selected, code])}
            className="inline-flex min-h-11 items-center rounded-full border border-line-strong bg-card px-4 text-sm font-medium disabled:opacity-45 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            <WithFlag code={code}>{name(code)}</WithFlag>
          </button>
        );
      })}
    </div>
  );
}
