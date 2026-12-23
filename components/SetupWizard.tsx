"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { MLink } from "@/components/marketing/MLink";
import { useState } from "react";
import { useT } from "@/components/marketing/LangProvider";
import type { T } from "@/lib/i18n";
import { api } from "@/lib/api-client";
import { fullSiteUrl } from "@/lib/site-url";
import { formatAmount } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import type { Prices } from "@/lib/types";
import { PROJECT_KINDS, type ProjectKind } from "@/lib/project-kinds";
import { money, PLANS, PRICED_PLANS, type PlanId } from "@/lib/plans";
import { Bubble, bubbleShape } from "./Bubble";
import { Select } from "./Select";
import { Logo } from "./Logo";
import {
  darkButton,
  field,
  primaryButton,
  secondaryButton,
  textLink,
} from "./styles";
import { TwoStep } from "./TwoStep";

const steps = (t: T) => [
  [t("Secure account"), t("Two-step verification")],
  [t("Your site"), t("WordPress, website or app")],
  [t("Plan"), t("Pick what fits")],
  [t("All set"), t("Into your account")],
];

const kinds = (t: T): [ProjectKind, string, string, string][] => [
  ["wordpress", "WP", "WordPress", t("Plugin for WordPress and WooCommerce")],
  ["website", "</>", t("Any website"), t("One script tag, any CMS or static site")],
  ["app", "{ }", t("App or backend"), t("JavaScript SDK and REST API")],
];

type Props = {
  user: { name: string; email: string; twoStepApp: boolean };
  /** The person already has a website, so this is setting up another one. */
  hasWebsites: boolean;
  /** They came from their account to add a website, so they can go back to it. */
  canCancel: boolean;
  /** One website per account can be on Free, and one already is. */
  freeTaken: boolean;
  /** Just came back from Paystack. `projectId` is the website the payment was for. */
  returned?: { projectId: string; paid: boolean };
  /** A website started earlier that is waiting on payment: setup carries on from the plan step. */
  pending?: { id: string; kind: ProjectKind | null; siteUrl: string | null } | null;
  paymentsReady: boolean;
};

/** $12.75, but $30 when there are no cents. */
const price = (amount: number) => {
  const rounded = Math.round(amount * 100) / 100;
  return rounded % 1 ? `$${rounded.toFixed(2)}` : money(rounded);
};
const planLine = (t: T, id: PlanId, yearly: boolean) => {
  const p = PLANS[id];
  if (id === "enterprise") return t("Enterprise · every language · custom pricing");
  if (id === "free") return t("Free · $0 · every language · {words} words", { words: t.n(PLANS.free.words) });
  const monthly = t("{plan} · {words} words · {price}/month", { plan: p.name, words: t.n(p.words), price: price(p.monthly * (yearly ? 0.85 : 1)) });
  return yearly ? `${monthly}${t(", billed yearly ({price} a year)", { price: price(p.monthly * 12 * 0.85) })}` : monthly;
};

export function SetupWizard({ user, hasWebsites, canCancel, freeTaken, returned, pending: unfinished, paymentsReady }: Props) {
  const t = useT();
  const STEPS = steps(t);
  const KINDS = kinds(t);
  // A new website skips the account security step. Coming back from a payment goes straight to the end, or back to the plan if it failed.
  const [step, setStep] = useState(returned ? (returned.paid ? 4 : 3) : unfinished?.siteUrl ? 3 : hasWebsites ? 2 : 1);
  const [twoStep, setTwoStep] = useState(user.twoStepApp);
  const [kind, setKind] = useState<ProjectKind>(unfinished?.kind ?? "wordpress");
  const [siteUrl, setSiteUrl] = useState(unfinished?.siteUrl ?? "");
  const [languages, setLanguages] = useState(1);
  // About how much text the site has, in its own language, to suggest a plan with enough room.
  const [siteWords, setSiteWords] = useState(10_000);
  const [yearly, setYearly] = useState(false);
  const [pick, setPick] = useState<PlanId>();
  const [projectId, setProjectId] = useState(returned?.projectId ?? unfinished?.id ?? "");
  const [error, setError] = useState(returned && !returned.paid ? t("We couldn’t confirm that payment. If you were charged it will show up in Billing shortly. Otherwise, try again.") : "");
  const [paying, setPaying] = useState(false);
  const [pending, setPending] = useState(false);

  // Words are counted once per language, so the room needed is the site's words times its languages.
  const need = siteWords * languages;
  // The cheapest plan with that much room. Free only counts if this account hasn't used its free website yet.
  const cheapest = PRICED_PLANS.find((id) => PLANS[id].words >= need && !(id === "free" && freeTaken));
  // Past what the priced plans cover, that's Enterprise.
  const suggested: PlanId = cheapest ?? "enterprise";
  const selected = pick ?? suggested;
  const chosen = PLANS[selected];
  const enterprise = selected === "enterprise";
  // Nothing to pay now: Free, or Enterprise (arranged with sales).
  const free = enterprise || selected === "free";
  const prices = useApi<Prices>("billing/prices");
  const quote = prices.data?.plans[selected]?.[yearly ? "yearly" : "monthly"];

  /** Makes the website with the plan chosen. If paying fails and they try again, it is the same website. */
  async function createWebsite() {
    // Asking again is safe: the API updates the same unfinished website rather than making a second one.
    const { error: problem, data } = await api<{ projectId: string; plan: string }>("projects", { kind, siteUrl, plan: selected });
    if (problem || !data) {
      setError(t(problem));
      return "";
    }
    setProjectId(data.projectId);
    return data.projectId;
  }

  async function next() {
    setError("");
    if (step === 2) {
      const full = fullSiteUrl(siteUrl);
      if (!full) return setError(t("Enter the full address, starting with https://, for example https://yourdomain.com."));
      setSiteUrl(full);
    }
    if (step !== 3) return setStep(step + 1);
    if (selected === "free" && freeTaken)
      return setError(t("Free is already used by another of your websites. Each website has its own plan, so choose a paid plan for this one."));

    setPending(true);
    const id = await createWebsite();
    if (!id) return setPending(false);
    if (enterprise) {
      // Tell sales, then carry on with what they have until it's arranged.
      await api("contact", {
        name: user.name,
        email: user.email,
        website: siteUrl,
        languages: String(languages),
        message: `Enterprise interest from the setup wizard: about ${siteWords.toLocaleString("en-US")} words in ${languages} languages, ${siteUrl}.`, // goes to our team, so it stays in English
      });
    }
    if (free) {
      setPending(false);
      return setStep(4);
    }

    // A paid plan: pay for this website, and carry on from here afterwards.
    setPending(false);
    setPaying(true);
    const { error: problem, data } = await api<{ url: string }>("billing/checkout", {
      projectId: id,
      plan: selected,
      interval: yearly ? "yearly" : "monthly",
      returnTo: "welcome",
    });
    if (problem || !data?.url) {
      setError(t(problem));
      return setPaying(false);
    }
    window.location.assign(data.url);
  }

  const site = siteUrl
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "");
  const busy = pending || paying;

  return (
    <div className="flex flex-1 flex-col bg-paper lg:flex-row">
      <aside className="relative flex flex-col gap-6 overflow-hidden bg-ink p-6 text-white lg:w-[420px] lg:max-w-[420px] lg:gap-10 lg:p-10">
        <Bubble
          size={340}
          opacity={0.16}
          className="absolute -end-[130px] -bottom-[120px]"
        />
        <Logo href="/dashboard" className="text-white" height={28} />
        <ol className="flex flex-wrap gap-x-6 gap-y-2 lg:flex-col lg:gap-1.5">
          {STEPS.map(([title, sub], i) => (
            <li
              key={title}
              aria-current={i + 1 === step ? "step" : undefined}
              className="flex items-center gap-3.5 lg:py-3"
            >
              <span
                className={`flex size-[30px] shrink-0 items-center justify-center ${bubbleShape} text-[13px] font-bold ${i + 1 === step ? "bg-gold text-ink" : i + 1 < step ? "bg-success" : "bg-night-line text-[#8a919c]"}`}
              >
                {i + 1 < step ? <Check size={15} aria-hidden="true" /> : i + 1}
              </span>
              <span>
                <span
                  className={`block text-[15px] font-semibold ${i + 1 <= step ? "" : "text-[#8a919c]"}`}
                >
                  {title}
                </span>
                <span className="hidden text-[13px] text-[#8a919c] lg:block">
                  {sub}
                </span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-auto hidden rounded-[14px] border border-night-line bg-night p-5 text-sm leading-normal text-night-text lg:block">
          <p className="mb-2 text-[13px] font-semibold text-gold">
            {t("One plan per website")}
          </p>
          {t("Every plan includes every language. Each website has its own plan and its own words, so you can add another website whenever you need one.")}
        </div>
      </aside>

      <main className="flex-1 px-5 py-10 lg:px-16 lg:py-14">
        <div className="max-w-[760px]">
          <p className="mb-2 text-sm font-medium text-muted">
            {t("Step {step} of 4", { step })}
          </p>

          {returned?.paid && step < 4 && !error && (
            <p
              role="status"
              className="mb-6 rounded-xl bg-success-tint px-4 py-3 text-sm font-semibold text-success"
            >
              {t("Payment received. Finishing your setup…")}
            </p>
          )}

          {step === 1 && (
            <>
              <h1 className="mb-2.5 text-3xl sm:text-[38px]">
                {t("Secure your account")}
              </h1>
              <p className="mb-7 leading-normal text-body">
                {t("Two-step verification protects your translations, team and billing. We’ll ask for a code whenever you sign in on a new device.")}
              </p>
              <TwoStep
                email={user.email}
                enabled={twoStep}
                onChange={setTwoStep}
              />
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="mb-2.5 text-3xl sm:text-[38px]">
                {t("What are you translating?")}
              </h1>
              <p className="mb-8 text-body">
                {t("We’ll tailor setup to your stack. You can add more sites or apps later.")}
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                {KINDS.map(([id, icon, title, sub]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={kind === id}
                    onClick={() => setKind(id)}
                    className="flex flex-col items-start gap-3 rounded-[14px] border-2 border-line bg-card p-5 text-start aria-pressed:border-ink aria-pressed:shadow-[0_0_0_4px_var(--color-gold-tint)]"
                  >
                    <span className="flex size-11 items-center justify-center rounded-xl bg-gold-tint font-display text-[15px] font-bold text-gold-deep">
                      {icon}
                    </span>
                    <span className="text-[17px] font-semibold">{title}</span>
                    <span className="text-sm leading-snug text-muted">
                      {sub}
                    </span>
                  </button>
                ))}
              </div>
              <label className="mt-8 block text-sm font-semibold">
                {t("Website or app URL")}
                <input
                  value={siteUrl}
                  onChange={(e) => setSiteUrl(e.target.value)}
                  // Leaving https:// off is fine: it is added when they move on.
                  onBlur={() => setSiteUrl((v) => fullSiteUrl(v) ?? v)}
                  maxLength={200}
                  inputMode="url"
                  placeholder="https://yourdomain.com"
                  autoComplete="url"
                  className={`${field} h-[52px]`}
                />
              </label>
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="mb-2.5 text-3xl sm:text-[38px]">
                {t("Choose your plan")}
              </h1>
              <p className="mb-4 leading-relaxed text-body">
                {t("Every plan includes every language. Plans differ by how much translated text your website can have. Words count once per language. You’ll pick the actual languages next, in your account.")}
              </p>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-card px-[18px] py-3.5">
                <div>
                  <b className="text-[15px]">
                    {t("How many languages do you want to translate into?")}
                  </b>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {t("Each language uses its own words, so more languages need more room.")}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={t("Fewer languages")}
                    onClick={() => {
                      setLanguages(Math.max(1, languages - 1));
                      setPick(undefined);
                    }}
                    className="size-10 rounded-[10px] border border-line-strong bg-white text-lg font-semibold"
                  >
                    −
                  </button>
                  <span
                    aria-live="polite"
                    className="min-w-11 text-center font-display text-[22px] font-bold"
                  >
                    {languages}
                  </span>
                  <button
                    type="button"
                    aria-label={t("More languages")}
                    onClick={() => {
                      setLanguages(Math.min(25, languages + 1));
                      setPick(undefined);
                    }}
                    className="size-10 rounded-[10px] border border-line-strong bg-white text-lg font-semibold"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-card px-[18px] py-3.5">
                <div>
                  <b className="text-[15px]">
                    {t("Roughly how much text is on your site?")}
                  </b>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {t("A guess is fine. It only helps us suggest a plan.")}
                  </p>
                </div>
                <Select
                  aria-label={t("Roughly how much text is on your site")}
                  className="!mt-0 w-64"
                  value={String(siteWords)}
                  onChange={(v) => {
                    setSiteWords(Number(v));
                    setPick(undefined);
                  }}
                  options={[
                    { value: "1500", label: t("A few pages"), hint: t("about {n} words", { n: t.n(1500) }) },
                    { value: "10000", label: t("A small site"), hint: t("about {n} words", { n: t.n(10000) }) },
                    { value: "30000", label: t("A business site"), hint: t("about {n} words", { n: t.n(30000) }) },
                    { value: "80000", label: t("A large site"), hint: t("about {n} words", { n: t.n(80000) }) },
                    { value: "200000", label: t("A very large site"), hint: t("about {n} words", { n: t.n(200000) }) },
                  ]}
                />
              </div>
              <div className="mb-4 inline-flex gap-1 rounded-[10px] bg-surface p-1">
                {[false, true].map((value) => (
                  <button
                    key={String(value)}
                    type="button"
                    aria-pressed={yearly === value}
                    onClick={() => setYearly(value)}
                    className="rounded-lg px-4 py-2 text-sm font-semibold text-muted aria-pressed:bg-card aria-pressed:text-ink aria-pressed:shadow-sm"
                  >
                    {value ? t("Yearly · 15% off") : t("Monthly")}
                  </button>
                ))}
              </div>
              <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {PRICED_PLANS.map((id) => {
                  const p = PLANS[id];
                  const fits = p.words >= need;
                  const used = id === "free" && freeTaken;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        aria-pressed={selected === id}
                        disabled={used}
                        onClick={() => setPick(id)}
                        className="flex h-full w-full flex-col gap-2 rounded-[14px] border-2 border-line bg-card px-3.5 py-4 text-start aria-pressed:border-ink aria-pressed:bg-gold-wash disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        <span className="flex min-h-[22px] flex-wrap items-center justify-between gap-1 font-display text-base font-bold">
                          {p.name}
                          {id === suggested && (
                            <span className="rounded-full bg-gold px-[7px] py-[3px] font-sans text-[10px] font-bold">
                              {t("Best fit")}
                            </span>
                          )}
                        </span>
                        <span className="font-display text-2xl font-bold">
                          {id === "free"
                            ? "$0"
                            : price(p.monthly * (yearly ? 0.85 : 1))}
                        </span>
                        <span className="-mt-1.5 text-xs text-muted">
                          {id === "free" ? t("forever") : yearly ? t("per month, yearly") : t("per month")}
                        </span>
                        <span className="text-[13px] font-semibold">
                          {t("{n} words · every language", { n: t.n(p.words) })}
                        </span>
                        <span
                          className={`text-xs leading-snug ${fits ? "text-success" : "text-danger"}`}
                        >
                          {used ? t("Already used by another of your websites") : fits ? t("✓ Room for about {n} words", { n: t.n(need) }) : t("You may need about {n} words", { n: t.n(need) })}
                        </span>
                      </button>
                    </li>
                  );
                })}
                <li>
                  <button
                    type="button"
                    aria-pressed={enterprise}
                    onClick={() => setPick("enterprise")}
                    className="flex h-full w-full flex-col gap-2 rounded-[14px] border-2 border-line bg-card px-3.5 py-4 text-start aria-pressed:border-ink aria-pressed:bg-gold-wash"
                  >
                    <span className="flex min-h-[22px] flex-wrap items-center justify-between gap-1 font-display text-base font-bold">
                      Enterprise
                      {suggested === "enterprise" && (
                        <span className="rounded-full bg-gold px-[7px] py-[3px] font-sans text-[10px] font-bold">
                          {t("Best fit")}
                        </span>
                      )}
                    </span>
                    <span className="font-display text-2xl font-bold">
                      {t("Custom")}
                    </span>
                    <span className="-mt-1.5 text-xs text-muted">
                      {t("talk to sales")}
                    </span>
                    <span className="text-[13px] font-semibold">
                      {t("Every language · custom words")}
                    </span>
                    <span className="text-xs leading-snug text-success">
                      {t("✓ As much room as you need")}
                    </span>
                  </button>
                </li>
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-card px-5 py-4">
                <div>
                  <p className="text-[15px] font-bold">
                    {planLine(t, selected, yearly)}
                  </p>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {!enterprise && chosen.words < need ? `${t("Your estimate is more than this plan includes, so some text will wait until there is room.")} ` : ""}
                    {enterprise
                      ? t("Our team will contact you within one business day. You can start on Free in the meantime.")
                      : free
                        ? t("No card needed. Upgrade whenever you’re ready.")
                        : paymentsReady
                          ? t("Pay by card through Paystack. Cancel any time.")
                          : t("Payments aren’t set up yet.")}
                    {!free && quote?.charge !== undefined && prices.data?.chargeCurrency && (
                      <>
                        {" "}
                        {t("Prices are in US dollars. Paystack will charge {amount}, converted at {rate} {currency} to the dollar.", { amount: formatAmount(quote.charge, prices.data.chargeCurrency), rate: prices.data.rate ?? "", currency: prices.data.chargeCurrency })}
                      </>
                    )}
                    {!free && quote && prices.data && quote.fee > 0 && (
                      <>
                        {" "}
                        {t("Today you’ll pay {total}: {price} plus a {fee} card processing fee.", { total: formatAmount(quote.total, prices.data.currency), price: formatAmount(quote.price, prices.data.currency), fee: formatAmount(quote.fee, prices.data.currency) })}
                      </>
                    )}
                  </p>
                </div>
                {enterprise && (
                  <MLink href="/contact" className={`${textLink} text-sm`}>
                    {t("Talk to sales →")}
                  </MLink>
                )}
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <span className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-success-tint text-success">
                <Check size={28} aria-hidden="true" />
              </span>
              <h1 className="mb-2.5 text-3xl sm:text-[38px]">{t("You’re all set")}</h1>
              <p className="mb-6 leading-relaxed text-body">
                {t("Your account is ready. Here’s what you set up, and what to do next.")}
              </p>
              <dl className="mb-6 divide-y divide-line rounded-[14px] border border-line bg-card text-sm">
                {[
                  [t("Security"), twoStep ? t("Authenticator app + email codes") : t("Email codes (two-step on)")],
                  [t("Website"), `${site} · ${t(PROJECT_KINDS[kind])}`],
                  [t("Plan"), planLine(t, selected, yearly)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-4 px-5 py-3.5"
                  >
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-end font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mb-2.5 text-[13px] font-bold uppercase tracking-wider text-muted">
                {t("Next steps")}
              </p>
              <div className="mb-6 grid gap-3 sm:grid-cols-3">
                {/* Full page loads, so the new project shows everywhere. */}
                <a
                  href={`/dashboard/projects/${projectId}/languages`}
                  className="block rounded-[14px] border-2 border-ink bg-gold-wash p-4"
                >
                  <span className="mb-1.5 block text-xs font-bold text-gold-deep">
                    {t("1 · START HERE")}
                  </span>
                  <b className="mb-1 block text-[15px]">
                    {t("Set up your languages")}
                  </b>
                  <span className="text-[13px] leading-snug text-body">
                    {enterprise
                      ? t("Choose your site language and your first language to translate into. Our team will set up your Enterprise limits.")
                      : t("Choose your site language and the languages to translate into.")}
                  </span>
                </a>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a
                  href="/dashboard/settings/developers"
                  className="block rounded-[14px] border border-line bg-card p-4"
                >
                  <span className="mb-1.5 block text-xs font-bold text-muted">
                    2
                  </span>
                  <b className="mb-1 block text-[15px]">{t("Connect your site")}</b>
                  <span className="text-[13px] leading-snug text-body">
                    {t("Create an API key and make your first request in Settings → Developers.")}
                  </span>
                </a>
                <div className="block rounded-[14px] border border-line bg-card p-4 opacity-70">
                  <span className="mb-1.5 block text-xs font-bold text-muted">
                    {t("3 · SOON")}
                  </span>
                  <b className="mb-1 block text-[15px]">{t("Invite your team")}</b>
                  <span className="text-[13px] leading-snug text-body">
                    {t("Add colleagues or translators to review languages.")}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={`/dashboard/projects/${projectId}/languages`}
                  className={primaryButton}
                >
                  {t("Set up languages")}
                </a>
                <a
                  href={`/dashboard/projects/${projectId}`}
                  className={secondaryButton}
                >
                  {t("Go to my account")}
                </a>
              </div>
            </>
          )}

          {error && (
            <p role="alert" className="mt-5 text-sm text-danger">
              {error}
            </p>
          )}

          {step < 4 && (
            <div className="mt-12 flex justify-between border-t border-line pt-6">
              <div className="flex items-center gap-5">
                {canCancel && !paying && (
                  <Link href="/dashboard" className="inline-flex min-h-11 items-center px-1 text-[15px] font-semibold text-muted hover:text-ink">
                    {t("Cancel")}
                  </Link>
                )}
                <button
                  type="button"
                  disabled={step === 1 || (step === 2 && hasWebsites)}
                  onClick={() => setStep(step - 1)}
                  className="min-h-11 px-1 text-[15px] font-semibold text-muted disabled:hidden"
                >
                  {t("← Back")}
                </button>
              </div>
              <button
                type="button"
                disabled={busy || (step === 3 && !free && !paymentsReady)}
                onClick={next}
                className={darkButton}
              >
                {pending
                  ? t("Setting up…")
                  : paying
                    ? t("Opening Paystack…")
                    : step === 3
                      ? free
                        ? enterprise
                          ? t("Continue for now")
                          : selected === "free"
                            ? t("Continue on Free")
                            : t("Finish")
                        : t("Start {plan} and finish", { plan: chosen.name })
                      : t("Continue")}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
