"use client";

import { Mail, Pencil, RotateCw, Trash2, X } from "lucide-react";
import { Fragment, useState } from "react";
import { Loadable } from "@/components/app/Loadable";
import { Checkbox } from "@/components/Checkbox";
import { Select } from "@/components/Select";
import { card, darkButton, field, primaryButton, secondaryButton } from "@/components/styles";
import { api, request } from "@/lib/api-client";
import { useApi } from "@/lib/hooks";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import { plural } from "@/lib/plans";
import { confirmAction, toast } from "@/lib/toast";
import type { Role, TeamData } from "@/lib/types";
import { mutate } from "swr";

const ROLE_OPTIONS = [
  { value: "translator", label: "Translator", hint: "Edits and approves text" },
  { value: "admin", label: "Admin", hint: "Languages, keys and team" },
  { value: "viewer", label: "Viewer", hint: "Read only" },
];
const ROLE_CHIP: Record<string, string> = {
  owner: "bg-ink text-white",
  admin: "bg-gold-tint text-gold-deep",
  translator: "bg-[#efefea] text-[#3a3f47]",
  viewer: "bg-[#efefea] text-[#3a3f47]",
};
const ROLE_CARDS = [
  ["Owner", "Everything, including billing and deleting the project."],
  ["Admin", "Languages, API keys, translations and publishing. No billing."],
  ["Translator", "Edit and approve text in their assigned languages."],
  ["Viewer", "Sees translations and stats. Can’t change anything."],
];
const AVATARS = ["#1b7a4b", "#c2410c", "#6b4fbb", "#0f6b8a", "#9a3412", "#7a3f98"];

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
const colourFor = (key: string) => AVATARS[[...key].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATARS.length];
const languageText = (langs: LanguageCode[]) => (langs.length ? langs.map((l) => LANGUAGES[l]).join(", ") : "All");

function since(iso: string | null) {
  if (!iso) return "Never";
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 10) return "Now";
  if (minutes < 60) return `${minutes} minutes ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${plural(hours, "hour")} ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

const refresh = () => mutate("team");

/** Languages a translator can be limited to. Nothing ticked means all of them. */
function LanguageChecks({ options, value, onChange }: { options: LanguageCode[]; value: LanguageCode[]; onChange: (next: LanguageCode[]) => void }) {
  if (!options.length) return <p className="mt-1.5 text-[13px] text-muted">Set up your languages first to limit a translator to some of them.</p>;
  return (
    <fieldset className="mt-1.5">
      <legend className="sr-only">Languages</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-2.5">
        {options.map((code) => (
          <Checkbox key={code} checked={value.includes(code)} onChange={(e) => onChange(e.target.checked ? [...value, code] : value.filter((c) => c !== code))}>
            {LANGUAGES[code]}
          </Checkbox>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-muted">{value.length ? `Limited to ${languageText(value)}.` : "Nothing ticked means all languages."}</p>
    </fieldset>
  );
}

function InviteForm({ team }: { team: TeamData }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("translator");
  const [languages, setLanguages] = useState<LanguageCode[]>([]);
  const [pending, setPending] = useState(false);
  const full = team.plan.seats !== null && team.seatsUsed >= team.plan.seats;

  return (
    <form
      className={`${card} p-6`}
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        const { error } = await api("team/invites", { email, role, languages: role === "translator" ? languages : [] });
        setPending(false);
        if (error) return void toast.error("Couldn’t send the invite", error);
        toast.success("Invite sent", `${email} has 7 days to accept it.`);
        setEmail("");
        setLanguages([]);
        refresh();
      }}
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-lg">Invite people</h2>
        <span className="text-[13px] text-muted">
          {team.plan.seats === null ? `${team.seatsUsed} seats used` : `${team.seatsUsed} of ${team.plan.seats} seats used`} on {team.plan.name}
        </span>
      </div>
      <div className="grid items-end gap-4 md:grid-cols-[2fr_1fr_auto]">
        <label className="text-sm font-semibold">
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" autoComplete="off" className={field} />
        </label>
        <div className="text-sm font-semibold">
          Role
          <Select aria-label="Role" value={role} onChange={(v) => setRole(v as Role)} options={ROLE_OPTIONS} />
        </div>
        <button type="submit" disabled={pending || full} className={`${darkButton} h-12`}>
          <Mail size={16} aria-hidden="true" />
          {pending ? "Sending…" : "Send invite"}
        </button>
      </div>
      {role === "translator" && (
        <div className="mt-4 text-sm font-semibold">
          Languages
          <LanguageChecks options={team.languages} value={languages} onChange={setLanguages} />
        </div>
      )}
      {full && (
        <p role="status" className="mt-4 rounded-[10px] bg-warn-tint px-4 py-3 text-sm text-warn">
          Your {team.plan.name} plan has no seats left. Remove someone, or move to a bigger plan.
        </p>
      )}
    </form>
  );
}

function EditRow({ member, languages, onDone }: { member: TeamData["members"][number]; languages: LanguageCode[]; onDone: () => void }) {
  const [role, setRole] = useState<Role>(member.role);
  const [picked, setPicked] = useState<LanguageCode[]>(member.languages);
  const [pending, setPending] = useState(false);

  return (
    <tr className="bg-paper">
      <td colSpan={5} className="!px-5 !py-4">
        <div className="grid items-start gap-4 md:grid-cols-[220px_1fr_auto]">
          <div className="text-sm font-semibold">
            Role
            <Select aria-label={`Role for ${member.name}`} value={role} onChange={(v) => setRole(v as Role)} options={ROLE_OPTIONS} />
          </div>
          <div className="text-sm font-semibold">
            {role === "translator" ? (
              <>
                Languages
                <LanguageChecks options={languages} value={picked} onChange={setPicked} />
              </>
            ) : (
              <p className="mt-7 text-[13px] font-normal text-muted">{role === "admin" ? "Admins work on every language." : "Viewers can see every language."}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5 md:justify-end">
            <button
              type="button"
              disabled={pending}
              onClick={async () => {
                setPending(true);
                const { error } = await request("PATCH", `team/members/${member.id}`, { role, languages: role === "translator" ? picked : [] });
                setPending(false);
                if (error) return void toast.error("Couldn’t save the changes", error);
                toast.success(`${member.name} updated`);
                refresh();
                onDone();
              }}
              className={primaryButton}
            >
              {pending ? "Saving…" : "Save"}
            </button>
            <button type="button" onClick={onDone} className={secondaryButton}>
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!(await confirmAction({ title: `Remove ${member.name}?`, text: "They lose access to your projects straight away. You can invite them again later.", confirmLabel: "Remove", danger: true }))) return;
                const { error } = await request("DELETE", `team/members/${member.id}`);
                if (error) return void toast.error("Couldn’t remove them", error);
                toast.success(`${member.name} removed`);
                refresh();
              }}
              aria-label={`Remove ${member.name}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] px-3 text-sm font-semibold text-danger hover:bg-[#fde9e7]"
            >
              <Trash2 size={15} aria-hidden="true" />
              Remove
            </button>
          </div>
        </div>
      </td>
    </tr>
  );
}

function Avatar({ name, seed, own }: { name: string; seed: string; own?: boolean }) {
  return (
    <span className="flex size-9 flex-none items-center justify-center rounded-full text-[13px] font-bold text-white" style={own ? { background: "#ffc400", color: "#0b0b0b" } : { background: colourFor(seed) }}>
      {initials(name)}
    </span>
  );
}

function Members({ team }: { team: TeamData }) {
  const [editing, setEditing] = useState("");
  const chip = (role: string) => <span className={`rounded-md px-2 py-1 text-xs font-semibold ${ROLE_CHIP[role]}`}>{cap(role)}</span>;

  return (
    <section className={`${card} overflow-hidden`}>
      <h2 className="p-5 text-lg">Members</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3.5">
          <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
            <tr>
              <th scope="col" className="w-[34%]">Name</th>
              <th scope="col">Role</th>
              <th scope="col">Languages</th>
              <th scope="col">Last active</th>
              <th scope="col" className="w-24">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-line">
              <th scope="row" className="font-normal">
                <div className="flex items-center gap-3">
                  <Avatar name={team.owner.name} seed={team.owner.email} own />
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {team.owner.name} <span className="font-normal text-muted">(you)</span>
                    </p>
                    <p className="truncate text-[13px] text-muted">{team.owner.email}</p>
                  </div>
                </div>
              </th>
              <td>{chip("owner")}</td>
              <td>All</td>
              <td className="text-muted">Now</td>
              <td />
            </tr>
            {team.members.map((m) => (
              <Fragment key={m.id}>
                <tr className="border-t border-line">
                  <th scope="row" className="font-normal">
                    <div className="flex items-center gap-3">
                      <Avatar name={m.name} seed={m.email} />
                      <div className="min-w-0">
                        <p className="font-semibold">{m.name}</p>
                        <p className="truncate text-[13px] text-muted">{m.email}</p>
                      </div>
                    </div>
                  </th>
                  <td>{chip(m.role)}</td>
                  <td>{m.role === "translator" ? languageText(m.languages) : "All"}</td>
                  <td className="text-muted">{since(m.lastActiveAt)}</td>
                  <td>
                    <button type="button" aria-expanded={editing === m.id} onClick={() => setEditing(editing === m.id ? "" : m.id)} className="inline-flex items-center gap-1.5 font-semibold text-gold-deep hover:underline">
                      <Pencil size={14} aria-hidden="true" />
                      Edit
                    </button>
                  </td>
                </tr>
                {editing === m.id && <EditRow member={m} languages={team.languages} onDone={() => setEditing("")} />}
              </Fragment>
            ))}
            {!team.members.length && (
              <tr className="border-t border-line">
                <td colSpan={5} className="text-muted">
                  It’s just you for now. Invite someone above to share the work.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {team.invites.length > 0 && (
        <ul className="divide-y divide-line border-t border-line">
          {team.invites.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-5 py-3.5 text-sm text-muted">
              <span>
                Pending: <b className="text-ink">{i.email}</b> · {cap(i.role)}
                {i.role === "translator" && ` · ${languageText(i.languages)}`}
              </span>
              <span className="flex gap-4 sm:ml-auto">
                <button
                  type="button"
                  onClick={async () => {
                    const { error } = await api(`team/invites/${i.id}/resend`);
                    if (error) return void toast.error("Couldn’t resend it", error);
                    toast.success("Invite sent again", `${i.email} has 7 days from now.`);
                    refresh();
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-gold-deep hover:underline"
                >
                  <RotateCw size={14} aria-hidden="true" />
                  Resend
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const { error } = await request("DELETE", `team/invites/${i.id}`);
                    if (error) return void toast.error("Couldn’t cancel it", error);
                    toast.info("Invite cancelled", `The link sent to ${i.email} no longer works.`);
                    refresh();
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-danger"
                >
                  <X size={14} aria-hidden="true" />
                  Cancel
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function TeamPage() {
  const team = useApi<TeamData>("team", { revalidateOnFocus: true });
  return (
    <Loadable swr={team}>
      {(data) => (
        <div className="flex flex-col gap-5">
          <InviteForm team={data} />
          <Members team={data} />
          <section aria-label="What each role can do" className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            {ROLE_CARDS.map(([name, text]) => (
              <div key={name} className={`${card} p-[18px]`}>
                <b className="text-[15px]">{name}</b>
                <p className="mt-1.5 text-[13px] leading-normal text-body">{text}</p>
              </div>
            ))}
          </section>
        </div>
      )}
    </Loadable>
  );
}
