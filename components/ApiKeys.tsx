"use client";

import { Check, Copy, KeyRound, Trash2 } from "lucide-react";
import { useState } from "react";
import { api, request } from "@/lib/api-client";
import { confirmAction, toast } from "@/lib/toast";
import { card, darkButton } from "./styles";

type Key = { id: string; lastFour: string; createdAt: string; lastUsedAt: string | null };

const date = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function ApiKeys({ projectId, projectName, keys, onChange }: { projectId: string; projectName: string; keys: Key[]; onChange: () => void }) {
  const [newKey, setNewKey] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState(false);

  return (
    <section className={`${card} p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg">API keys · {projectName}</h2>
          <p className="mt-1 text-sm text-muted">Keep keys on your server. Never put one in browser code.</p>
        </div>
        <button
          type="button"
          disabled={pending}
          onClick={async () => {
            setPending(true);
            setCopied(false);
            const { error: problem, data } = await api<{ key: string }>(`projects/${projectId}/keys`);
            setPending(false);
            if (problem || !data) return void toast.error("Couldn’t create the key", problem);
            toast.success("API key created", "Copy it now. You won’t see it again.");
            setNewKey(data.key);
            onChange();
          }}
          className={darkButton}
        >
          <KeyRound size={16} aria-hidden="true" />
          Create key
        </button>
      </div>

      {newKey && (
        <div role="status" className="mt-4 rounded-lg bg-gold-tint p-4">
          <p className="text-sm font-medium">Copy this key now. You won’t see it again.</p>
          <div className="mt-2 flex items-center gap-3">
            <code className="min-w-0 flex-1 break-all text-sm">{newKey}</code>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(newKey);
                  setCopied(true);
                  toast.success("Key copied to clipboard");
                } catch {
                  toast.error("Couldn’t copy", "Select the key and copy it by hand.");
                }
              }}
              className="flex items-center gap-1.5 text-sm font-medium text-gold-deep"
            >
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}

      <ul className="mt-4 divide-y divide-line">
        {keys.map((k) => (
          <li key={k.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
            <code>vb_sk_…{k.lastFour}</code>
            <span className="text-muted">
              Created {date(k.createdAt)} · Last used {k.lastUsedAt ? date(k.lastUsedAt) : "never"}
            </span>
            <button
              type="button"
              disabled={pending}
              onClick={async () => {
                if (!(await confirmAction({ title: "Delete this key?", text: "Anything using it will stop translating new text.", confirmLabel: "Delete key", danger: true }))) return;
                setPending(true);
                const { error } = await request("DELETE", `projects/${projectId}/keys/${k.id}`);
                setPending(false);
                if (error) return void toast.error("Couldn’t delete the key", error);
                toast.success("API key deleted");
                setNewKey("");
                onChange();
              }}
              className="flex items-center gap-1.5 text-danger"
            >
              <Trash2 size={15} aria-hidden="true" />
              Delete
            </button>
          </li>
        ))}
        {!keys.length && <li className="py-3 text-sm text-muted">No keys yet.</li>}
      </ul>
    </section>
  );
}
