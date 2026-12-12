"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { darkButton, field } from "@/components/styles";
import { Select } from "@/components/Select";
import { api } from "@/lib/api-client";

const INPUTS = [
  { name: "name", label: "Full name", autoComplete: "name", required: true },
  { name: "email", label: "Work email", type: "email", autoComplete: "email", required: true },
  { name: "company", label: "Company", autoComplete: "organization" },
  { name: "website", label: "Website", placeholder: "https://" },
];

export function ContactForm() {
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
        <h2 className="text-3xl">Thanks, we’ll be in touch</h2>
        <p className="mt-2.5 text-body">Someone from our team will reply by email.</p>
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
      <h2 className="mb-6 text-2xl">Talk to sales</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {INPUTS.map(({ label, name, ...props }) => (
          <label key={name} className="text-sm font-semibold">
            {label}
            <input {...props} {...bind(name)} className={field} />
          </label>
        ))}
        <label className="text-sm font-semibold">
          Words on your site
          <Select
            aria-label="Words on your site"
            value={values.volume ?? "Under 500,000"}
            onChange={(volume) => setValues((v) => ({ ...v, volume }))}
            options={["Under 500,000", "500,000 – 2 million", "2 – 10 million", "Over 10 million"].map((o) => ({ value: o, label: o }))}
          />
        </label>
        <label className="text-sm font-semibold">
          Languages needed
          <input {...bind("languages")} placeholder="e.g. 12" className={field} />
        </label>
      </div>
      <label className="mt-4 block text-sm font-semibold">
        What are you working on?
        <textarea {...bind("message")} rows={4} className={`${field} h-auto py-3`} />
      </label>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${darkButton} mt-5 min-h-12 w-full text-base`}>
        {pending ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
