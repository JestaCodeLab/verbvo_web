"use client";

import { localeOf } from "@/lib/i18n";
import { Check, Copy, KeyRound, Trash2 } from "lucide-react";
import { useState } from "react";
import { useT } from "@/components/marketing/LangProvider";
import { EmptyState } from "@/components/app/ui";
import { api, request } from "@/lib/api-client";
import { confirmAction, toast } from "@/lib/toast";
import { card, darkButton } from "./styles";

type Key = { id: string; lastFour: string; createdAt: string; lastUsedAt: string | null };

export function ApiKeys({ projectId, projectName, keys, onChange }: { projectId: string; projectName: string; keys: Key[]; onChange: () => void }) {
  const t = useT();
  const date = (d: string) => new Date(d).toLocaleDateString(localeOf(t.lang), { day: "numeric", month: "short", year: "numeric" });
  const [newKey, setNewKey] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState(false);

  async function create() {
    setPending(true);
    setCopied(false);
    const { error: problem, data } = await api<{ key: string }>(`projects/${projectId}/keys`);
    setPending(false);
    if (problem || !data) return void toast.error(t("Couldn’t create the key"), problem ? t(problem) : undefined);
    toast.success(t("API key created"), t("Copy it now. You won’t see it again."));
    setNewKey(data.key);
    onChange();
  }

  return (
    <section className={`${card} p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg">{t("API keys · {name}", { name: projectName })}</h2>
          <p className="mt-1 text-sm text-muted">{t("Keep keys on your server. Never put one in browser code.")}</p>
        </div>
        <button type="button" disabled={pending} onClick={create} className={darkButton}>
          <KeyRound size={16} aria-hidden="true" />
          {t("Create key")}
        </button>
      </div>

      {newKey && (
        <div role="status" className="mt-4 rounded-lg bg-gold-tint p-4">
          <p className="text-sm font-medium">{t("Copy this key now. You won’t see it again.")}</p>
          <div className="mt-2 flex items-center gap-3">
            <code className="min-w-0 flex-1 break-all text-sm">{newKey}</code>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(newKey);
                  setCopied(true);
                  toast.success(t("Key copied to clipboard"));
                } catch {
                  toast.error(t("Couldn’t copy"), t("Select the key and copy it by hand."));
                }
              }}
              className="flex items-center gap-1.5 text-sm font-medium text-gold-deep"
            >
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? t("Copied") : t("Copy")}
            </button>
          </div>
        </div>
      )}

      <ul className="mt-4 divide-y divide-line">
        {keys.map((k) => (
          <li key={k.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
            <code>vb_sk_…{k.lastFour}</code>
            <span className="text-muted">
              {t("Created {date} · Last used {used}", { date: date(k.createdAt), used: k.lastUsedAt ? date(k.lastUsedAt) : t("never") })}
            </span>
            <button
              type="button"
              disabled={pending}
              onClick={async () => {
                if (!(await confirmAction({ title: t("Delete this key?"), text: t("Anything using it will stop translating new text."), confirmLabel: t("Delete key"), danger: true }))) return;
                setPending(true);
                const { error } = await request("DELETE", `projects/${projectId}/keys/${k.id}`);
                setPending(false);
                if (error) return void toast.error(t("Couldn’t delete the key"), t(error));
                toast.success(t("API key deleted"));
                setNewKey("");
                onChange();
              }}
              className="flex items-center gap-1.5 text-danger"
            >
              <Trash2 size={15} aria-hidden="true" />
              {t("Delete")}
            </button>
          </li>
        ))}
        {!keys.length && (
          <li>
            <EmptyState
              icon={KeyRound}
              title={t("No API keys yet")}
              text={t("Create a key to start sending text for translation.")}
              action={
                <button type="button" disabled={pending} onClick={create} className={darkButton}>
                  <KeyRound size={16} aria-hidden="true" />
                  {t("Create key")}
                </button>
              }
            />
          </li>
        )}
      </ul>
    </section>
  );
}
