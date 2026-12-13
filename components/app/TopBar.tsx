"use client";

import { Bell, ChevronDown, CircleHelp, PanelLeftClose, PanelLeftOpen, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { setAppLang } from "@/components/app/AppLang";
import { LanguageSwitcher } from "@/components/marketing/LanguageSwitcher";
import { useT } from "@/components/marketing/LangProvider";
import { postAuth } from "@/lib/api-client";
import { localePath } from "@/lib/i18n";
import { confirmAction } from "@/lib/toast";
import { useApi } from "@/lib/hooks";
import type { NotificationItem } from "@/lib/types";

const READ_KEY = "verbvo-read-notifications";
const TONE: Record<NotificationItem["tone"], string> = {
  dark: "bg-ink text-white",
  gold: "bg-gold text-ink",
  success: "bg-success text-white",
  danger: "bg-danger text-white",
  muted: "bg-muted text-white",
};

// What has been read lives in this browser. A tiny store lets the bell and its list share it.
const listeners = new Set<() => void>();
const readIds = () => {
  try {
    return localStorage.getItem(READ_KEY) ?? "";
  } catch {
    return "";
  }
};
const markRead = (ids: string[]) => {
  try {
    localStorage.setItem(READ_KEY, JSON.stringify([...new Set([...(JSON.parse(readIds() || "[]") as string[]), ...ids])].slice(-200)));
  } catch {}
  listeners.forEach((l) => l());
};
const useReadIds = () => {
  const raw = useSyncExternalStore(
    (cb) => (listeners.add(cb), () => void listeners.delete(cb)),
    readIds,
    () => "",
  );
  try {
    return new Set<string>(JSON.parse(raw || "[]"));
  } catch {
    return new Set<string>();
  }
};

/** Closes a popover on Escape or a click outside it. */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && close();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open, close]);
  return ref;
}

const iconButton = "relative flex size-11 items-center justify-center rounded-[10px] text-[#3a3f47] transition-colors hover:bg-surface aria-expanded:bg-gold-tint";
const panel = "menu-pop absolute top-[54px] z-30 rounded-xl border border-line bg-white shadow-[0_16px_40px_rgba(14,17,22,0.14)]";

function jumpLinks(base: string, t: (text: string) => string) {
  return [
    { label: t("Strings needing review"), href: `${base}/translations/strings?status=ai` },
    { label: t("New pages found"), href: `${base}/translations?tab=new` },
    { label: t("SEO autopilot"), href: `${base}/seo` },
    { label: t("Add a language"), href: `${base}/languages` },
    { label: t("API keys"), href: "/dashboard/settings/developers" },
    { label: t("Team"), href: "/dashboard/settings/team" },
    { label: t("Plan & billing"), href: "/dashboard/settings/billing" },
  ];
}

function SearchMenu({ base }: { base: string }) {
  const t = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useDismiss(open, () => setOpen(false));
  const links = jumpLinks(base, t).filter((l) => l.label.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={t("Search")} aria-expanded={open} onClick={() => setOpen(!open)} className={iconButton}>
        <Search size={20} aria-hidden="true" />
      </button>
      {open && (
        <div className={`${panel} right-0 w-[min(400px,calc(100vw-2rem))] p-2`}>
          <label className="flex min-h-11 items-center gap-2 rounded-[10px] border-2 border-ink px-3">
            <Search size={16} aria-hidden="true" className="text-muted" />
            <input
              autoFocus
              aria-label={t("Search")}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && links[0]) {
                  setOpen(false);
                  router.push(links[0].href);
                }
              }}
              placeholder={t("Search pages, text or settings")}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
            <kbd className="rounded-[5px] border border-line-strong px-1.5 text-xs text-muted">Esc</kbd>
          </label>
          <p className="px-2.5 pt-3 pb-1.5 text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">{t("Jump to")}</p>
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-2.5 py-[9px] text-sm hover:bg-surface">
              {l.label}
            </Link>
          ))}
          {!links.length && <p className="px-2.5 py-3 text-sm text-muted">{t("Nothing matches “{q}”.", { q })}</p>}
        </div>
      )}
    </div>
  );
}

function Notifications({ projectId }: { projectId?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const read = useReadIds();
  const list = useApi<{ items: NotificationItem[] }>(projectId ? `projects/${projectId}/notifications` : null, { revalidateOnFocus: true, refreshInterval: 60_000 });
  const items = list.data?.items ?? [];
  const unread = items.filter((i) => !read.has(i.id) && i.tone !== "muted").length;
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} aria-label={t("Notifications, {n} unread", { n: unread })} onClick={() => setOpen(!open)} className={iconButton}>
        <Bell size={20} aria-hidden="true" />
        {unread > 0 && <span className="absolute top-1.5 right-1.5 h-[18px] min-w-[18px] rounded-full border-2 border-white bg-[#d9480f] px-[5px] text-center text-[10px] leading-[14px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div role="dialog" aria-label={t("Notifications")} className={`${panel} -right-14 w-[min(420px,calc(100vw-2rem))] overflow-hidden max-sm:right-0`}>
          <div className="flex items-center justify-between border-b border-[#eeeee8] px-4 py-3.5">
            <b className="text-[15px]">{t("Notifications")}</b>
            <button type="button" onClick={() => markRead(items.map((i) => i.id))} className="text-[13px] font-semibold text-gold-deep">
              {t("Mark all as read")}
            </button>
          </div>
          <div className="max-h-[420px] overflow-y-auto">
            {items.map((n) => (
              <Link key={n.id} href={n.href} onClick={() => (markRead([n.id]), setOpen(false))} className={`flex items-start gap-3 border-b border-[#f0f0ea] px-4 py-3.5 transition-colors hover:bg-surface ${read.has(n.id) || n.tone === "muted" ? "bg-white" : "bg-[#fffcf0]"}`}>
                <span className={`flex size-[30px] flex-none items-center justify-center rounded-full text-sm font-bold ${TONE[n.tone]}`}>{n.glyph}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold break-words">{n.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug break-words text-muted">{n.body}</span>
                  <span className="mt-2 inline-block text-[13px] font-semibold text-gold-deep">{n.cta} →</span>
                </span>
              </Link>
            ))}
            {!items.length && <p className="px-4 py-8 text-center text-sm text-muted">{t("You’re all caught up.")}</p>}
          </div>
          <Link href="/dashboard/settings" onClick={() => setOpen(false)} className="block border-t border-[#eeeee8] bg-paper p-3 text-center text-[13px] font-semibold text-[#3a3f47]">
            {t("Your profile and sign-in settings")}
          </Link>
        </div>
      )}
    </div>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

function UserMenu({ user, planName }: { user: { name: string; email: string; isAdmin: boolean }; planName: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const item = "block rounded-lg px-3 py-2.5 text-sm hover:bg-surface";
  return (
    <div ref={ref} className="relative ml-1.5">
      <button type="button" aria-expanded={open} aria-label={t("Account menu")} onClick={() => setOpen(!open)} className="flex min-h-11 items-center gap-2.5 rounded-full border border-transparent py-1 pr-2.5 pl-1 transition-colors hover:bg-surface">
        <span className="flex size-[34px] items-center justify-center rounded-full bg-gold text-[13px] font-bold">{initials(user.name)}</span>
        <span className="text-sm font-semibold max-sm:hidden">{user.name.split(" ")[0]}</span>
        <ChevronDown size={14} aria-hidden="true" className={`text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div role="menu" className={`${panel} right-0 w-[260px] p-1.5`} onClick={(e) => (e.target as HTMLElement).closest("a, button") && setOpen(false)}>
          <div className="flex items-center gap-3 p-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-gold text-sm font-bold">{initials(user.name)}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-[13px] text-muted">{user.email}</p>
            </div>
          </div>
          <div className="my-1 border-t border-[#eeeee8]" />
          <Link role="menuitem" href="/dashboard/settings" className={item}>
            {t("Your profile")}
          </Link>
          <Link role="menuitem" href="/dashboard/settings/team" className={item}>
            {t("Team")}
          </Link>
          <Link role="menuitem" href="/dashboard/settings/billing" className={`${item} flex items-center justify-between`}>
            {t("Plan & billing")}
            <span className="rounded-full bg-gold-tint px-2 py-0.5 text-xs font-semibold text-gold-deep">{planName}</span>
          </Link>
          {user.isAdmin && (
            <Link role="menuitem" href="/admin" className={item}>
              {t("Admin")}
            </Link>
          )}
          <a role="menuitem" href="/developers" target="_blank" rel="noopener" className={item}>
            {t("Help & docs ↗")}
          </a>
          <div className="my-1 border-t border-[#eeeee8]" />
          <button
            type="button"
            role="menuitem"
            onClick={async () => {
              if (!(await confirmAction({ title: t("Sign out of Verbvo?"), text: t("You’ll need to sign in again to get back into your account."), confirmLabel: t("Sign out"), danger: true }))) return;
              await postAuth("logout");
              window.location.assign(localePath(t.lang, "/login"));
            }}
            className={`${item} w-full text-left font-semibold text-danger`}
          >
            {t("Sign out")}
          </button>
        </div>
      )}
    </div>
  );
}

export function TopBar({ user, planName, projectId, siteUrl, collapsed, onToggle }: { user: { name: string; email: string; isAdmin: boolean }; planName: string; projectId?: string; siteUrl: string | null; collapsed: boolean; onToggle: () => void }) {
  const t = useT();
  const live = siteUrl ? (/^https?:\/\//i.test(siteUrl) ? siteUrl : `https://${siteUrl}`) : null;
  const base = projectId ? `/dashboard/projects/${projectId}` : "/dashboard";
  return (
    <header className="relative z-20 flex h-16 items-center gap-4 border-b border-line bg-white px-4 sm:px-7">
      <button type="button" onClick={onToggle} aria-label={collapsed ? t("Expand sidebar") : t("Collapse sidebar")} title={collapsed ? t("Expand sidebar") : t("Collapse sidebar")} className="flex size-11 items-center justify-center rounded-[10px] border border-line text-[#3a3f47] transition-colors hover:bg-surface max-lg:hidden">
        {collapsed ? <PanelLeftOpen size={20} aria-hidden="true" /> : <PanelLeftClose size={20} aria-hidden="true" />}
      </button>
      <div className="ml-auto flex items-center gap-1.5">
        {live && (
          <a href={live} target="_blank" rel="noopener noreferrer" className="rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-surface max-sm:hidden">
            {t("View live site ↗")}
          </a>
        )}
        <LanguageSwitcher onPick={setAppLang} />
        <SearchMenu base={base} />
        <a href="/developers" target="_blank" rel="noopener" aria-label={t("Help")} className={`${iconButton} max-sm:hidden`}>
          <CircleHelp size={20} aria-hidden="true" />
        </a>
        <Notifications projectId={projectId} />
        <UserMenu user={user} planName={planName} />
      </div>
    </header>
  );
}
