"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { IconButton } from "@/components/app/IconAction";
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
  deletes,
  onDone,
}: {
  projectId: string;
  lang: LanguageCode;
  /** A paid plan: the translations are deleted 30 days after removal. */
  deletes: boolean;
  onDone: () => void;
}) {
  const t = useT();
  const name = useLanguageName();
  const [pending, setPending] = useState(false);
  return (
    <IconButton
      tone="danger"
      disabled={pending}
      label={t("Remove {language}", { language: name(lang) })}
      icon={<Trash2 size={16} aria-hidden="true" />}
      onClick={async () => {
        if (
          !(await confirmAction({
            title: t("Stop translating into {language}?", { language: name(lang) }),
            text: deletes ? t("Visitors stop seeing {language}. In 30 days its translations are permanently deleted, including any you edited, and its words are freed. Export a copy from Translations first if you want one. Add it back within 30 days and nothing is deleted.", { language: name(lang) }) : t("Its words keep counting towards your plan until 90 days after they were last shown. Your translations are kept, so adding it back doesn’t translate the same text again."),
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
    />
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
