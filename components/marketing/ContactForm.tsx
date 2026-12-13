"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { darkButton, field } from "@/components/styles";
import { Select } from "@/components/Select";
import { useT } from "@/components/marketing/LangProvider";
import { api } from "@/lib/api-client";


export function ContactForm() {
  const t = useT();
  const volumes = [t("Under 500,000"), t("500,000 – 2 million"), t("2 – 10 million"), t("Over 10 million")];
  const inputs = [
    { name: "name", label: t("Full name"), autoComplete: "name", required: true },
    { name: "email", label: t("Work email"), type: "email", autoComplete: "email", required: true },
    { name: "company", label: t("Company"), autoComplete: "organization" },
    { name: "website", label: t("Website"), placeholder: "https://" },
  ];
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const bind = (name: string) => ({
    name,
    value: values[name] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setValues((v) => ({ ...v, [name]: e.target.value })),
  });

  if (sent) {
    return (
      <div role="status" className="py-12 text-center">
        <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-success-tint text-success">
          <Check size={28} aria-hidden="true" />
        </span>
        <h2 className="text-3xl">{t("Thanks, we’ll be in touch")}</h2>
        <p className="mt-2.5 text-body">{t("Someone from our team will reply by email.")}</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        const { error: problem } = await api("contact", values);
        setPending(false);
        if (problem) return setError(problem);
        setSent(true);
      }}
    >
      <h2 className="mb-6 text-2xl">{t("Talk to sales")}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {inputs.map(({ label, name, ...props }) => (
          <label key={name} className="text-sm font-semibold">
            {label}
            <input {...props} {...bind(name)} className={field} />
          </label>
        ))}
        <label className="text-sm font-semibold">
          {t("Words on your site")}
          <Select
            aria-label={t("Words on your site")}
            value={values.volume ?? volumes[0]}
            onChange={(volume) => setValues((v) => ({ ...v, volume }))}
            options={volumes.map((o) => ({ value: o, label: o }))}
          />
        </label>
        <label className="text-sm font-semibold">
          {t("Languages needed")}
          <input {...bind("languages")} placeholder={t("e.g. 12")} className={field} />
        </label>
      </div>
      <label className="mt-4 block text-sm font-semibold">
        {t("What are you working on?")}
        <textarea {...bind("message")} rows={4} className={`${field} h-auto py-3`} />
      </label>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${darkButton} mt-5 min-h-12 w-full text-base`}>
        {pending ? t("Sending…") : t("Send")}
      </button>
    </form>
  );
}
