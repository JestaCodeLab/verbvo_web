"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LanguagePicker } from "@/components/LanguagePicker";
import { card, primaryButton, textLink } from "@/components/styles";
import { mutate } from "swr";
import { api, request } from "@/lib/api-client";
import { confirmAction, toast } from "@/lib/toast";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import { PLANS } from "@/lib/plans";

export function RemoveLanguage({
  projectId,
  lang,
  onDone,
}: {
  projectId: string;
  lang: LanguageCode;
  onDone: () => void;
}) {
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`Remove ${LANGUAGES[lang]}`}
      onClick={async () => {
        if (
          !(await confirmAction({
            title: `Stop translating into ${LANGUAGES[lang]}?`,
            text: "Your saved translations are kept, so adding it back costs no words.",
            confirmLabel: "Remove language",
            danger: true,
          }))
        )
          return;
        setPending(true);
        const { error } = await request("DELETE", `projects/${projectId}/languages/${lang}`);
        setPending(false);
        if (error) return void toast.error("Couldn’t remove the language", error);
        toast.success(`${LANGUAGES[lang]} removed`);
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
  room,
  planName,
  limit,
  onDone,
}: {
  projectId: string;
  exclude: LanguageCode[];
  room: number;
  planName: string;
  limit: number;
  onDone: () => void;
}) {
  const [selected, setSelected] = useState<LanguageCode[]>([]);
  const [pending, setPending] = useState(false);

  if (room <= 0) {
    return (
      <section className={`${card} p-6`}>
        <h2 className="text-lg">Add a language</h2>
        <p className="mt-2 text-sm text-body">
          {limit >= PLANS.pro.languages ? (
            <>
              {planName} includes {limit} languages and you’re using all {limit}
              . Move to Enterprise for as many languages as you need.{" "}
              <Link href="/contact" className={textLink}>
                Talk to us about Enterprise →
              </Link>
            </>
          ) : (
            <>
              You’re using every language on the {planName} plan.{" "}
              <Link href="/dashboard/settings/billing" className={textLink}>
                See bigger plans →
              </Link>
            </>
          )}
        </p>
      </section>
    );
  }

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
        if (problem) return void toast.error("Couldn’t add the language", problem);
        toast.success(selected.length > 1 ? `${selected.length} languages added` : "Language added");
        setSelected([]);
        onDone();
        mutate("me");
      }}
    >
      <h2 className="mb-1 text-lg">Add a language</h2>
      <p className="mb-4 text-sm text-muted">
        Words count once for each language.
      </p>
      <LanguagePicker
        selected={selected}
        onChange={setSelected}
        exclude={exclude}
        max={room}
      />
      <button
        type="submit"
        disabled={!selected.length || pending}
        className={`${primaryButton} mt-5`}
      >
        {pending
          ? "Adding…"
          : selected.length > 1
            ? `Add ${selected.length} languages`
            : "Add language"}
      </button>
    </form>
  );
}
