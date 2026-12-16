"use client";

import { Paged } from "@/components/app/Pagination";
import { Mail, Pencil, RotateCw, Trash2, Users, X } from "lucide-react";
import { Fragment, useState } from "react";
import { Loadable } from "@/components/app/Loadable";
import { WithFlag } from "@/components/LangFlag";
import { useLanguageName } from "@/components/app/useLanguageName";
import { useT } from "@/components/marketing/LangProvider";
import type { T } from "@/lib/i18n";
import { Checkbox } from "@/components/Checkbox";
import { EmptyState } from "@/components/app/ui";
import { Select } from "@/components/Select";
import { card, darkButton, field, primaryButton, secondaryButton } from "@/components/styles";
import { api, request } from "@/lib/api-client";
import { useApi } from "@/lib/hooks";
import type { LanguageCode } from "@/lib/languages";
import { confirmAction, toast } from "@/lib/toast";
import type { Role, TeamData } from "@/lib/types";
import { mutate } from "swr";

const roleOptions = (t: T) => [
  { value: "translator", label: t("Translator"), hint: t("Edits and approves text") },
  { value: "admin", label: t("Admin"), hint: t("Languages, keys and team") },
  { value: "viewer", label: t("Viewer"), hint: t("Read only") },
];
const ROLE_CHIP: Record<string, string> = {
  owner: "bg-ink text-white",
  admin: "bg-gold-tint text-gold-deep",
  translator: "bg-surface text-strong",
  viewer: "bg-surface text-strong",
};
const roleCards = (t: T) => [
  [t("Owner"), t("Everything, including billing and deleting the project.")],
  [t("Admin"), t("Languages, API keys, translations and publishing. No billing.")],
  [t("Translator"), t("Edit and approve text in their assigned languages.")],
  [t("Viewer"), t("Sees translations and stats. Can’t change anything.")],
];
const AVATARS = ["#1b7a4b", "#c2410c", "#6b4fbb", "#0f6b8a", "#9a3412", "#7a3f98"];

const roleLabel = (t: T, role: string) => t(role[0].toUpperCase() + role.slice(1));
const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
const colourFor = (key: string) => AVATARS[[...key].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATARS.length];
function useLanguageText() {
  const t = useT();
  const name = useLanguageName();
  return (langs: LanguageCode[]) => (langs.length ? langs.map((l) => name(l)).join(", ") : t("All"));
}

function since(t: T, iso: string | null) {
  if (!iso) return t("Never");
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 10) return t("Now");
  if (minutes < 60) return t("{n} minutes ago", { n: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return hours === 1 ? t("1 hour ago") : t("{n} hours ago", { n: hours });
  const days = Math.round(hours / 24);
  return days === 1 ? t("Yesterday") : t("{n} days ago", { n: days });
}

const refresh = () => mutate("team");

/** Languages a translator can be limited to. Nothing ticked means all of them. */
function LanguageChecks({ options, value, onChange }: { options: LanguageCode[]; value: LanguageCode[]; onChange: (next: LanguageCode[]) => void }) {
  const t = useT();
  const name = useLanguageName();
  const languageText = useLanguageText();
  if (!options.length) return <p className="mt-1.5 text-[13px] text-muted">{t("Set up your languages first to limit a translator to some of them.")}</p>;
  return (
    <fieldset className="mt-1.5">
      <legend className="sr-only">{t("Languages")}</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-2.5">
        {options.map((code) => (
          <Checkbox key={code} checked={value.includes(code)} onChange={(e) => onChange(e.target.checked ? [...value, code] : value.filter((c) => c !== code))}>
            <WithFlag code={code}>{name(code)}</WithFlag>
          </Checkbox>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-muted">{value.length ? t("Limited to {languages}.", { languages: languageText(value) }) : t("Nothing ticked means all languages.")}</p>
    </fieldset>
  );
}

function InviteForm({ team }: { team: TeamData }) {
  const t = useT();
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
        if (error) return void toast.error(t("Couldn’t send the invite"), t(error));
        toast.success(t("Invite sent"), t("{email} has 7 days to accept it.", { email }));
        setEmail("");
        setLanguages([]);
        refresh();
      }}
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-lg">{t("Invite people")}</h2>
        <span className="text-[13px] text-muted">
          {team.plan.seats === null ? t("{n} seats used on {plan}", { n: team.seatsUsed, plan: team.plan.name }) : t("{n} of {total} seats used on {plan}", { n: team.seatsUsed, total: team.plan.seats, plan: team.plan.name })}
        </span>
      </div>
      <div className="grid items-end gap-4 md:grid-cols-[2fr_1fr_auto]">
        <label className="text-sm font-semibold">
          {t("Email")}
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("name@company.com")} autoComplete="off" className={field} />
        </label>
        <div className="text-sm font-semibold">
          {t("Role")}
          <Select aria-label={t("Role")} value={role} onChange={(v) => setRole(v as Role)} options={roleOptions(t)} />
        </div>
        <button type="submit" disabled={pending || full} className={`${darkButton} h-12`}>
          <Mail size={16} aria-hidden="true" />
          {pending ? t("Sending…") : t("Send invite")}
        </button>
      </div>
      {role === "translator" && (
        <div className="mt-4 text-sm font-semibold">
          {t("Languages")}
          <LanguageChecks options={team.languages} value={languages} onChange={setLanguages} />
        </div>
      )}
      {full && (
        <p role="status" className="mt-4 rounded-[10px] bg-warn-tint px-4 py-3 text-sm text-warn">
          {t("Your {plan} plan has no seats left. Remove someone, or move to a bigger plan.", { plan: team.plan.name })}
        </p>
      )}
    </form>
  );
}

function EditRow({ member, languages, onDone }: { member: TeamData["members"][number]; languages: LanguageCode[]; onDone: () => void }) {
  const t = useT();
  const [role, setRole] = useState<Role>(member.role);
  const [picked, setPicked] = useState<LanguageCode[]>(member.languages);
  const [pending, setPending] = useState(false);

  return (
    <tr className="bg-paper">
      <td colSpan={5} className="!px-5 !py-4">
        <div className="grid items-start gap-4 md:grid-cols-[220px_1fr_auto]">
          <div className="text-sm font-semibold">
            {t("Role")}
            <Select aria-label={t("Role for {name}", { name: member.name })} value={role} onChange={(v) => setRole(v as Role)} options={roleOptions(t)} />
          </div>
          <div className="text-sm font-semibold">
            {role === "translator" ? (
              <>
                {t("Languages")}
                <LanguageChecks options={languages} value={picked} onChange={setPicked} />
              </>
            ) : (
              <p className="mt-7 text-[13px] font-normal text-muted">{role === "admin" ? t("Admins work on every language.") : t("Viewers can see every language.")}</p>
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
                if (error) return void toast.error(t("Couldn’t save the changes"), t(error));
                toast.success(t("{name} updated", { name: member.name }));
                refresh();
                onDone();
              }}
              className={primaryButton}
            >
              {pending ? t("Saving…") : t("Save")}
            </button>
            <button type="button" onClick={onDone} className={secondaryButton}>
              {t("Cancel")}
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!(await confirmAction({ title: t("Remove {name}?", { name: member.name }), text: t("They lose access to your projects straight away. You can invite them again later."), confirmLabel: t("Remove"), danger: true }))) return;
                const { error } = await request("DELETE", `team/members/${member.id}`);
                if (error) return void toast.error(t("Couldn’t remove them"), t(error));
                toast.success(t("{name} removed", { name: member.name }));
                refresh();
              }}
              aria-label={t("Remove {name}", { name: member.name })}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] px-3 text-sm font-semibold text-danger hover:bg-danger/10"
            >
              <Trash2 size={15} aria-hidden="true" />
              {t("Remove")}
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
  const t = useT();
  const languageText = useLanguageText();
  const [editing, setEditing] = useState("");
  const chip = (role: string) => <span className={`rounded-md px-2 py-1 text-xs font-semibold ${ROLE_CHIP[role]}`}>{roleLabel(t, role)}</span>;

  return (
    <section className={`${card} overflow-hidden`}>
      <h2 className="p-5 text-lg">{t("Members")}</h2>
      <Paged items={team.members}>{(pageRows) => (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-start text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3.5">
          <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
            <tr>
              <th scope="col" className="w-[34%]">{t("Name")}</th>
              <th scope="col">{t("Role")}</th>
              <th scope="col">{t("Languages")}</th>
              <th scope="col">{t("Last active")}</th>
              <th scope="col" className="w-24">
                <span className="sr-only">{t("Actions")}</span>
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
                      {team.owner.name} <span className="font-normal text-muted">{t("(you)")}</span>
                    </p>
                    <p className="truncate text-[13px] text-muted">{team.owner.email}</p>
                  </div>
                </div>
              </th>
              <td>{chip("owner")}</td>
              <td>{t("All")}</td>
              <td className="text-muted">{t("Now")}</td>
              <td />
            </tr>
            {pageRows.map((m) => (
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
                  <td>{m.role === "translator" ? languageText(m.languages) : t("All")}</td>
                  <td className="text-muted">{since(t, m.lastActiveAt)}</td>
                  <td>
                    <button type="button" aria-expanded={editing === m.id} onClick={() => setEditing(editing === m.id ? "" : m.id)} className="inline-flex items-center gap-1.5 font-semibold text-gold-deep hover:underline">
                      <Pencil size={14} aria-hidden="true" />
                      {t("Edit")}
                    </button>
                  </td>
                </tr>
                {editing === m.id && <EditRow member={m} languages={team.languages} onDone={() => setEditing("")} />}
              </Fragment>
            ))}
            {!team.members.length && (
              <tr className="border-t border-line">
                <td colSpan={5}>
                  <EmptyState icon={Users} title={t("It’s just you for now")} text={t("Invite someone above to share the work.")} />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      )}</Paged>
      {team.invites.length > 0 && (
        <ul className="divide-y divide-line border-t border-line">
          {team.invites.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-5 py-3.5 text-sm text-muted">
              <span>
                {t("Pending:")} <b className="text-ink">{i.email}</b> · {roleLabel(t, i.role)}
                {i.role === "translator" && ` · ${languageText(i.languages)}`}
              </span>
              <span className="flex gap-4 sm:ms-auto">
                <button
                  type="button"
                  onClick={async () => {
                    const { error } = await api(`team/invites/${i.id}/resend`);
                    if (error) return void toast.error(t("Couldn’t resend it"), t(error));
                    toast.success(t("Invite sent again"), t("{email} has 7 days from now.", { email: i.email }));
                    refresh();
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-gold-deep hover:underline"
                >
                  <RotateCw size={14} aria-hidden="true" />
                  {t("Resend")}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!(await confirmAction({ title: t("Cancel this invitation?"), text: t("The link sent to {email} will stop working.", { email: i.email }), confirmLabel: t("Cancel invitation"), cancelLabel: t("Keep it"), danger: true }))) return;
                    const { error } = await request("DELETE", `team/invites/${i.id}`);
                    if (error) return void toast.error(t("Couldn’t cancel it"), t(error));
                    toast.info(t("Invite cancelled"), t("The link sent to {email} no longer works.", { email: i.email }));
                    refresh();
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-danger"
                >
                  <X size={14} aria-hidden="true" />
                  {t("Cancel")}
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
  const t = useT();
  const team = useApi<TeamData>("team", { revalidateOnFocus: true });
  return (
    <Loadable swr={team}>
      {(data) => (
        <div className="flex flex-col gap-5">
          <InviteForm team={data} />
          <Members team={data} />
          <section aria-label={t("What each role can do")} className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            {roleCards(t).map(([name, text]) => (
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
