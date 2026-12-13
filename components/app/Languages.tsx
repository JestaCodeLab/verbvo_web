"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useLanguageName } from "@/components/app/useLanguageName";
import { LanguagePicker } from "@/components/LanguagePicker";
import { useT } from "@/components/marketing/LangProvider";
import { card, primaryButton } from "@/components/styles";
import { mutate } from "swr";
import { api, request } from "@/lib/api-client";
import { confirmAction, toast } from "@/lib/toast";
import type { LanguageCode } from "@/lib/languages";

export function RemoveLanguage({
  projectId,
  lang,
  onDone,
}: {
  projectId: string;
  lang: LanguageCode;
  onDone: () => void;
}) {
  const t = useT();
  const name = useLanguageName();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={t("Remove {language}", { language: name(lang) })}
      onClick={async () => {
        if (
          !(await confirmAction({
            title: t("Stop translating into {language}?", { language: name(lang) }),
            text: t("Your saved translations are kept, so adding it back costs no words."),
            confirmLabel: t("Remove language"),
            danger: true,
          }))
        )
          return;
        setPending(true);
        const { error } = await request(
          "DELETE",
          `projects/${projectId}/languages/${lang}`,
        );
        setPending(false);
        if (error)
          return void toast.error(t("Couldn’t remove the language"), t(error));
        toast.success(t("{language} removed", { language: name(lang) }));
        onDone();
      }}
      className="rounded-lg p-2 text-muted hover:bg-surface hover:text-danger disabled:opacity-50"
    >
      <Trash2 size={16} aria-hidden="true" />
    </button>
  );
}

export function AddLanguages({
  projectId,
  exclude,
  onDone,
}: {
  projectId: string;
  exclude: LanguageCode[];
  onDone: () => void;
}) {
  const t = useT();
  const [selected, setSelected] = useState<LanguageCode[]>([]);
  const [pending, setPending] = useState(false);

  return (
    <form
      className={`${card} p-6`}
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        const { error: problem } = await api(
          `projects/${projectId}/languages`,
          { targetLangs: selected },
        );
        setPending(false);
        if (problem)
          return void toast.error(t("Couldn’t add the language"), t(problem));
        toast.success(
          selected.length > 1 ? t("{n} languages added", { n: selected.length }) : t("Language added"),
        );
        setSelected([]);
        onDone();
        mutate("me");
      }}
    >
      <h2 className="mb-1 text-lg">{t("Add a language")}</h2>
      <p className="mb-4 text-sm text-muted">
        {t("Words count once for each language.")}
      </p>
      <LanguagePicker
        selected={selected}
        onChange={setSelected}
        exclude={exclude}
        max={Infinity}
      />
      <button
        type="submit"
        disabled={!selected.length || pending}
        className={`${primaryButton} mt-5`}
      >
        {pending ? t("Adding…") : selected.length > 1 ? t("Add {n} languages", { n: selected.length }) : t("Add language")}
      </button>
    </form>
  );
}
