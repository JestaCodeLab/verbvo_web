"use client";

import { Paged } from "@/components/app/Pagination";
import { localeOf } from "@/lib/i18n";
import { Check, CircleCheck, Copy, KeyRound, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { useT } from "@/components/marketing/LangProvider";
import { UnlockDialog } from "@/components/app/UnlockDialog";
import { EmptyState } from "@/components/app/ui";
import type { ApiKeyRow, UnlockStatus } from "@/lib/types";
import { api, request } from "@/lib/api-client";
import { confirmAction, toast } from "@/lib/toast";
import { card, darkButton } from "./styles";

export function ApiKeys({ projectId, projectName, keys, onChange }: { projectId: string; projectName: string; keys: ApiKeyRow[]; onChange: () => void }) {
  const t = useT();
  const date = (d: string) => new Date(d).toLocaleDateString(localeOf(t.lang), { day: "numeric", month: "short", year: "numeric" });
  const [newKey, setNewKey] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState(false);
  const [copying, setCopying] = useState("");
  const [asking, setAsking] = useState<{ hasApp: boolean } | null>(null);
  const answer = useRef<((unlocked: boolean) => void) | null>(null);
  const kinds: Record<string, string> = { wordpress: t("WordPress plugin"), sdk: t("JavaScript SDK"), script: t("Script tag"), api: t("REST API") };

  /** Keys can be copied for a few minutes after confirming it's you. Resolves true once they can. */
  async function unlocked() {
    const { data } = await request<UnlockStatus>("GET", "keys/unlock");
    if (data?.unlocked) return true;
    return new Promise<boolean>((resolve) => {
      answer.current = resolve;
      setAsking({ hasApp: !!data?.app });
    });
  }

  async function copyKey(id: string) {
    setCopying(id);
    try {
      if (!(await unlocked())) return;
      const { error: problem, data } = await request<{ key: string }>("GET", `keys/${projectId}/${id}/secret`);
      if (problem || !data) return void toast.error(t("Couldn’t copy the key"), t(problem));
      try {
        await navigator.clipboard.writeText(data.key);
        toast.success(t("Key copied to clipboard"));
      } catch {
        // The browser wouldn't copy for us, so show it to be copied by hand.
        setNewKey(data.key);
        toast.info(t("Copy the key below"));
      }
    } finally {
      setCopying("");
    }
  }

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
    <section className={`${card} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-6 pb-4">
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
        <div role="status" className="mx-6 mb-4 rounded-lg bg-gold-tint p-4">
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

      {keys.length ? (
        <Paged items={keys}>{(pageRows) => (
<div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-start text-sm [&_td]:px-6 [&_td]:py-3.5 [&_th]:px-6 [&_th]:py-3 [&_th]:text-start">
            <thead className="border-t border-line bg-paper text-xs uppercase tracking-wider text-muted">
              <tr>
                <th scope="col">{t("Key")}</th>
                <th scope="col">{t("Connected via")}</th>
                <th scope="col">{t("Created")}</th>
                <th scope="col">{t("Last used")}</th>
                <th scope="col">
                  <span className="sr-only">{t("Actions")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((k) => (
                <tr key={k.id} className="border-t border-line">
                  <td>
                    <code className="rounded-md bg-surface px-2 py-1 font-mono text-[13px]">vb_sk_••••••••{k.lastFour}</code>
                  </td>
                  <td>
                    {k.connection ? (
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <CircleCheck size={15} aria-hidden="true" className="text-success" />
                        {kinds[k.connection.type] ?? k.connection.type}
                        {k.connection.version ? <span className="font-normal text-muted"> v{k.connection.version}</span> : null}
                      </span>
                    ) : (
                      <span className="text-muted">{t("Not used yet")}</span>
                    )}
                  </td>
                  <td className="text-muted">{date(k.createdAt)}</td>
                  <td className="text-muted">{k.lastUsedAt ? date(k.lastUsedAt) : t("never")}</td>
                  <td>
                    <div className="flex items-center justify-end gap-4">
                      <button
                        type="button"
                        disabled={copying === k.id || !k.canCopy}
                        title={k.canCopy ? undefined : t("This key was made before copying was possible. Create a new one.")}
                        onClick={() => copyKey(k.id)}
                        className="flex items-center gap-1.5 font-semibold text-gold-deep disabled:cursor-not-allowed disabled:text-muted/60"
                      >
                        <Copy size={15} aria-hidden="true" />
                        {t("Copy")}
                      </button>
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
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
)}</Paged>
      ) : (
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
      )}

      <UnlockDialog
        open={!!asking}
        hasApp={asking?.hasApp ?? false}
        onDone={(ok) => {
          setAsking(null);
          answer.current?.(ok);
          answer.current = null;
        }}
      />
    </section>
  );
}
