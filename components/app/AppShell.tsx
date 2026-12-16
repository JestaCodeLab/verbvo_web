"use client";

import {
  Check,
  ChevronDown,
  Globe,
  LayoutDashboard,
  List,
  Plus,
  Search,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bubble } from "@/components/Bubble";
import { Logo } from "@/components/Logo";
import { useT } from "@/components/marketing/LangProvider";
import { Meter } from "./ui";
import { TopBar } from "./TopBar";

type Props = {
  user: { name: string; email: string; isAdmin: boolean };
  projects: {
    id: string;
    name: string;
    setup: boolean;
    siteUrl: string | null;
    plan: { id: string; name: string; words: number };
    used: number;
    renewalFailed?: boolean;
  }[];
  children: React.ReactNode;
};

const COLLAPSE_KEY = "verbvo-sidebar-collapsed";
const initials = (name: string) =>
  name
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .slice(0, 2)
    .toUpperCase();

/** The project switcher at the top of the sidebar. */
function ProjectSwitcher({
  projects,
  current,
  collapsed,
}: {
  projects: Props["projects"];
  current: Props["projects"][number];
  collapsed: boolean;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) =>
      !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative z-30 mb-5 max-lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-label={t("Project: {name}", { name: current.name })}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full items-center gap-2.5 rounded-[10px] border border-[#2b2b2b] bg-[#1a1a1a] px-2.5 py-[7px] text-start text-white transition-colors hover:bg-[#222]"
      >
        <span className="flex size-[26px] flex-none items-center justify-center rounded-md bg-[#efebe3] text-[11px] font-bold text-ink">
          {initials(current.name)}
        </span>
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] text-[#a9afb9]">{t("Project")}</span>
              <span className="block truncate text-sm font-semibold">
                {current.name}
              </span>
            </span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`flex-none text-[#a9afb9] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            />
          </>
        )}
      </button>
      {open && (
        <div
          className="menu-pop absolute top-[52px] start-0 w-60 rounded-xl border border-line bg-white p-1.5 text-ink shadow-[0_16px_40px_rgba(14,17,22,0.3)]"
          onClick={(e) =>
            (e.target as HTMLElement).closest("a") && setOpen(false)
          }
        >
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/dashboard/projects/${p.id}`}
              className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-surface ${p.id === current.id ? "bg-gold-wash font-semibold" : ""}`}
            >
              <span className="truncate">{p.name}</span>
              {p.id === current.id && (
                <Check
                  size={15}
                  aria-hidden="true"
                  className="shrink-0 text-gold-deep"
                />
              )}
            </Link>
          ))}
          <div className="my-1.5 border-t border-[#eeeee8]" />
          <Link
            href="/welcome?new=1"
            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-gold-deep hover:bg-surface"
          >
            <Plus size={15} aria-hidden="true" />
            {t("New website")}
          </Link>
        </div>
      )}
    </div>
  );
}

export function AppShell({ user, projects, children }: Props) {
  const t = useT();
  const pathname = usePathname();
  const openId = pathname.match(/^\/dashboard\/projects\/([^/]+)/)?.[1];
  const current = projects.find((p) => p.id === openId) ?? projects[0];
  const base = current ? `/dashboard/projects/${current.id}` : "/dashboard";
  // The shell only mounts once the signed-in data has loaded in the browser, so it can read the saved choice straight away.
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const toggle = () =>
    setCollapsed((c) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      } catch {
        // storage unavailable: it just won't be remembered
      }
      return !c;
    });

  const nav = [
    {
      href: base,
      label: t("Overview"),
      icon: LayoutDashboard,
      active: pathname === base,
    },
    ...(current
      ? [
          {
            href: `${base}/languages`,
            label: t("Languages"),
            icon: Globe,
            active: pathname === `${base}/languages`,
            badge: current.setup ? "" : t("Set up"),
          },
          {
            href: `${base}/translations`,
            label: t("Translations"),
            icon: List,
            active: pathname.startsWith(`${base}/translations`),
          },
          {
            href: `${base}/seo`,
            label: t("SEO"),
            icon: Search,
            active: pathname.startsWith(`${base}/seo`),
          },
        ]
      : []),
  ];
  const settings = {
    href: "/dashboard/settings",
    label: t("Settings"),
    icon: Settings,
    active: pathname.startsWith("/dashboard/settings"),
  };
  const linkClass =
    "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap text-night-text transition-colors hover:bg-[#1a1a1a] aria-[current=page]:bg-gold aria-[current=page]:font-semibold aria-[current=page]:text-ink";

  return (
    <div className="flex flex-1 flex-col bg-surface lg:flex-row">
      <div
        className={`flex flex-col gap-3 border-b border-[#1f1f1f] bg-ink p-3 text-white transition-[width] duration-300 ease-[var(--ease-out)] lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:self-start lg:overflow-y-auto lg:border-e lg:border-b-0 lg:px-3.5 lg:py-5 ${collapsed ? "lg:w-[76px]" : "lg:w-[248px]"}`}
      >
        <div
          className={`hidden pb-5 ${collapsed ? "lg:flex lg:justify-center" : "px-2.5 lg:block"}`}
        >
          {collapsed ? (
            <Link href="/dashboard" aria-label={t("{name} home", { name: "Verbvo" })} className="flex size-11 items-center justify-center rounded-xl hover:bg-white/10">
              <Bubble size={30} solid />
            </Link>
          ) : (
            <Logo href="/dashboard" className="text-white" />
          )}
        </div>
        {!collapsed && (
          <p className="hidden px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8a919c] lg:block">
            {t("General")}
          </p>
        )}
        {current && (
          <ProjectSwitcher
            projects={projects}
            current={current}
            collapsed={collapsed}
          />
        )}
        <nav
          aria-label={t("Main")}
          className="flex gap-1 overflow-x-auto lg:flex-col"
        >
          {nav.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              title={collapsed ? item.label : undefined}
              aria-current={item.active ? "page" : undefined}
              className={linkClass}
            >
              <item.icon size={18} aria-hidden="true" className="flex-none" />
              <span className={collapsed ? "lg:sr-only" : ""}>
                {item.label}
              </span>
              {item.badge && !collapsed && (
                <span className="ms-auto rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold text-ink">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
          {/* On small screens the navigation is one row, so Settings sits with the rest. */}
          <Link
            href={settings.href}
            aria-current={settings.active ? "page" : undefined}
            className={`${linkClass} lg:hidden`}
          >
            <settings.icon size={18} aria-hidden="true" className="flex-none" />
            {settings.label}
          </Link>
        </nav>
        <div className="mt-auto hidden flex-col gap-3 lg:flex">
          {!collapsed && current && (
            <Link
              href={`/dashboard/settings/billing?project=${current.id}`}
              className="block rounded-xl border border-[#2b2b2b] bg-[#1a1a1a] p-3.5 text-white"
            >
              {current.plan.id === "none" ? (
                <>
                  <span className="block text-[13px] font-semibold">{t("No plan yet")}</span>
                  <span className="mt-1.5 block text-xs text-[#a9afb9]">{t("Choose a plan for {name} to start translating.", { name: current.name })}</span>
                </>
              ) : (
                <>
                  <span className="mb-2.5 flex justify-between text-[13px] font-semibold">
                    {t("{plan} plan", { plan: current.plan.name })}{" "}
                    <span className="text-[#a9afb9]">{Math.min(100, Math.round((current.used / current.plan.words) * 100))}%</span>
                  </span>
                  <Meter label={t("Words in use")} value={current.used} max={current.plan.words} dark />
                  <span className="mt-2 block text-xs text-[#a9afb9]">
                    {t("{used} of {words} words in use", { used: t.n(current.used), words: t.n(current.plan.words) })}
                  </span>
                </>
              )}
            </Link>
          )}
          <Link
            href={settings.href}
            title={collapsed ? settings.label : undefined}
            aria-current={settings.active ? "page" : undefined}
            className={linkClass}
          >
            <settings.icon size={18} aria-hidden="true" className="flex-none" />
            <span className={collapsed ? "lg:sr-only" : ""}>
              {settings.label}
            </span>
          </Link>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          user={user}
          planName={current?.plan.name ?? ""}
          projectId={current?.id}
          siteUrl={current?.siteUrl ?? null}
          collapsed={collapsed}
          onToggle={toggle}
        />
        <main className="w-full flex-1 p-4 sm:p-7">
          {current?.renewalFailed && !pathname.startsWith("/dashboard/settings/billing") && (
            <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger/30 bg-danger/10 px-5 py-3.5 text-sm">
              <span>
                <b>{t("We couldn’t renew {site}.", { site: current.name })}</b> {t("Update your card to keep your plan.")}
              </span>
              <Link href={`/dashboard/settings/billing?project=${current.id}`} className="font-semibold text-gold-deep hover:underline">
                {t("Update card →")}
              </Link>
            </div>
          )}
          {children}
        </main>
        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 border-t border-line bg-white px-4 py-4 text-[13px] text-muted sm:px-7">
          <span>© {new Date().getFullYear()} Verbvo. {t("All rights reserved.")}</span>
          <a href="mailto:support@verbvo.com" className="font-semibold text-gold-deep hover:underline">
            support@verbvo.com
          </a>
        </footer>
      </div>
    </div>
  );
}
