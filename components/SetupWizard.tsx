"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api-client";
import { formatAmount } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import type { Prices } from "@/lib/types";
import { PROJECT_KINDS, type ProjectKind } from "@/lib/project-kinds";
import { money, PLANS, plural, PRICED_PLANS, type PlanId } from "@/lib/plans";
import { Bubble, bubbleShape } from "./Bubble";
import { Logo } from "./Logo";
import {
  darkButton,
  field,
  primaryButton,
  secondaryButton,
  textLink,
} from "./styles";
import { TwoStep } from "./TwoStep";

const STEPS = [
  ["Secure account", "Two-step verification"],
  ["Your site", "WordPress, website or app"],
  ["Plan", "Pick what fits"],
  ["All set", "Into your account"],
];

const KINDS: [ProjectKind, string, string, string][] = [
  ["wordpress", "WP", "WordPress", "Plugin for WordPress and WooCommerce"],
  ["website", "</>", "Any website", "One script tag, any CMS or static site"],
  ["app", "{ }", "App or backend", "JavaScript SDK and REST API"],
];

type Props = {
  user: { name: string; email: string; twoStepApp: boolean };
  plan: { id: PlanId; name: string; words: number; languages: number };
  /** Just came back from paying: carry on from the saved answers. */
  paid: boolean;
  paymentsReady: boolean;
};

const DRAFT = "verbvo-setup";
const rank = (id: PlanId) =>
  PRICED_PLANS.indexOf(id as (typeof PRICED_PLANS)[number]);
/** $12.75, but $30 when there are no cents. */
const price = (amount: number) => {
  const rounded = Math.round(amount * 100) / 100;
  return rounded % 1 ? `$${rounded.toFixed(2)}` : money(rounded);
};
const planLine = (id: PlanId, yearly: boolean) => {
  const p = PLANS[id];
  if (id === "enterprise")
    return "Enterprise · unlimited languages · custom pricing";
  if (id === "free") return "Free · $0 · 1 language · 2,000 words a month";
  return `${p.name} · ${plural(p.languages, "language")} · ${price(p.monthly * (yearly ? 0.85 : 1))}/month${yearly ? `, billed yearly (${price(p.monthly * 12 * 0.85)} a year)` : ""}`;
};

export function SetupWizard({ user, plan, paid, paymentsReady }: Props) {
  const [step, setStep] = useState(1);
  const [twoStep, setTwoStep] = useState(user.twoStepApp);
  const [kind, setKind] = useState<ProjectKind>("wordpress");
  const [siteUrl, setSiteUrl] = useState("");
  const [languages, setLanguages] = useState(1);
  const [yearly, setYearly] = useState(false);
  const [pick, setPick] = useState<PlanId>();
  const [projectId, setProjectId] = useState("");
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [pending, setPending] = useState(false);

  // The cheapest plan with room for that many languages, and never lower than the one they already have.
  const cheapest = PRICED_PLANS.find((id) => PLANS[id].languages >= languages);
  // Past what the priced plans cover, that's Enterprise.
  const suggested: PlanId = !cheapest
    ? "enterprise"
    : rank(cheapest) > rank(plan.id)
      ? cheapest
      : plan.id;
  const selected = pick ?? suggested;
  const chosen = PLANS[selected];
  const enterprise = selected === "enterprise";
  // Nothing to pay now: a plan they already have, or Enterprise (arranged with sales).
  const free = enterprise || rank(selected) <= rank(plan.id);
  const prices = useApi<Prices>("billing/prices");
  const quote = prices.data?.plans[selected]?.[yearly ? "yearly" : "monthly"];

  async function create(
    draft: { kind: ProjectKind; siteUrl: string },
    chosenPlan: PlanId,
  ) {
    setPending(true);
    const { error: problem, data } = await api<{ projectId: string }>(
      "projects",
      draft,
    );
    setPending(false);
    if (problem || !data) return setError(problem);
    sessionStorage.removeItem(DRAFT);
    setError("");
    setPick(chosenPlan);
    setProjectId(data.projectId);
    setStep(4);
  }

  async function next() {
    setError("");
    if (step === 2 && !siteUrl.trim())
      return setError("Enter your website or app address.");
    if (step !== 3) return setStep(step + 1);
    if (enterprise) {
      // Tell sales, then carry on with what they have until it's arranged.
      await api("contact", {
        name: user.name,
        email: user.email,
        website: siteUrl,
        languages: String(languages),
        message: `Enterprise interest from the setup wizard: ${languages} languages, ${siteUrl}.`,
      });
    }
    if (free) return create({ kind, siteUrl }, selected);

    // A bigger plan: pay first, and carry on from here afterwards.
    setPaying(true);
    sessionStorage.setItem(
      DRAFT,
      JSON.stringify({ kind, siteUrl, languages, plan: selected, yearly }),
    );
    const { error: problem, data } = await api<{ url: string }>(
      "billing/checkout",
      {
        plan: selected,
        interval: yearly ? "yearly" : "monthly",
        returnTo: "welcome",
      },
    );
    if (problem || !data?.url) {
      setError(problem);
      return setPaying(false);
    }
    window.location.assign(data.url);
  }

  // Back from Paystack: pick up the saved answers and finish.
  const resumed = useRef(false);
  useEffect(() => {
    if (!paid || resumed.current) return;
    resumed.current = true;
    void (async () => {
      await Promise.resolve(); // after the effect has finished, so the updates below are an ordinary event
      try {
        const draft = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
        if (!draft?.siteUrl) return;
        setKind(draft.kind);
        setSiteUrl(draft.siteUrl);
        setLanguages(draft.languages);
        setYearly(draft.yearly);
        setStep(3);
        create({ kind: draft.kind, siteUrl: draft.siteUrl }, draft.plan);
      } catch {
        // nothing saved: start again from the first step
      }
    })();
  }, [paid]);

  const name = siteUrl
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
          className="absolute -right-[130px] -bottom-[120px]"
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
            {plan.name} plan
          </p>
          {plural(plan.languages, "language")} and{" "}
          {plan.words.toLocaleString("en-US")} words a month.
          {plan.id === "free" ? " No card needed." : ""}
        </div>
      </aside>

      <main className="flex-1 px-5 py-10 lg:px-16 lg:py-14">
        <div className="max-w-[760px]">
          <p className="mb-2 text-sm font-medium text-muted">
            Step {step} of 4
          </p>

          {paid && step < 4 && !error && (
            <p
              role="status"
              className="mb-6 rounded-xl bg-success-tint px-4 py-3 text-sm font-semibold text-success"
            >
              Payment received. Finishing your setup…
            </p>
          )}

          {step === 1 && (
            <>
              <h1 className="mb-2.5 text-3xl sm:text-[38px]">
                Secure your account
              </h1>
              <p className="mb-7 leading-normal text-body">
                Two-step verification protects your translations, team and
                billing. We’ll ask for a code whenever you sign in on a new
                device.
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
                What are you translating?
              </h1>
              <p className="mb-8 text-body">
                We’ll tailor setup to your stack. You can add more sites or apps
                later.
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                {KINDS.map(([id, icon, title, sub]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={kind === id}
                    onClick={() => setKind(id)}
                    className="flex flex-col items-start gap-3 rounded-[14px] border-2 border-line bg-white p-5 text-left aria-pressed:border-ink aria-pressed:shadow-[0_0_0_4px_var(--color-gold-tint)]"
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
                Website or app URL
                <input
                  value={siteUrl}
                  onChange={(e) => setSiteUrl(e.target.value)}
                  maxLength={200}
                  placeholder="https://nordicgoods.com"
                  autoComplete="url"
                  className={`${field} h-[52px]`}
                />
              </label>
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="mb-2.5 text-3xl sm:text-[38px]">
                Choose your plan
              </h1>
              <p className="mb-4 leading-relaxed text-body">
                Plans differ by how many languages and words they include. Words
                count once per language. You’ll pick the actual languages next,
                in your account.
              </p>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-white px-[18px] py-3.5">
                <div>
                  <b className="text-[15px]">
                    How many languages do you want to translate into?
                  </b>
                  <p className="mt-0.5 text-[13px] text-muted">
                    More languages use more words each month.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Fewer languages"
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
                    aria-label="More languages"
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
              <div className="mb-4 inline-flex gap-1 rounded-[10px] bg-[#efefea] p-1">
                {[false, true].map((value) => (
                  <button
                    key={String(value)}
                    type="button"
                    aria-pressed={yearly === value}
                    onClick={() => setYearly(value)}
                    className="rounded-lg px-4 py-2 text-sm font-semibold text-muted aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm"
                  >
                    {value ? "Yearly · 15% off" : "Monthly"}
                  </button>
                ))}
              </div>
              <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {PRICED_PLANS.map((id) => {
                  const p = PLANS[id];
                  const fits = p.languages >= languages;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        aria-pressed={selected === id}
                        onClick={() => setPick(id)}
                        className="flex h-full w-full flex-col gap-2 rounded-[14px] border-2 border-line bg-white px-3.5 py-4 text-left aria-pressed:border-ink aria-pressed:bg-gold-wash"
                      >
                        <span className="flex min-h-[22px] flex-wrap items-center justify-between gap-1 font-display text-base font-bold">
                          {p.name}
                          {id === suggested && (
                            <span className="rounded-full bg-gold px-[7px] py-[3px] font-sans text-[10px] font-bold">
                              Best fit
                            </span>
                          )}
                        </span>
                        <span className="font-display text-2xl font-bold">
                          {id === "free"
                            ? "$0"
                            : price(p.monthly * (yearly ? 0.85 : 1))}
                        </span>
                        <span className="-mt-1.5 text-xs text-muted">
                          {id === "free"
                            ? "forever"
                            : yearly
                              ? "per month, yearly"
                              : "per month"}
                        </span>
                        <span className="text-[13px] font-semibold">
                          {plural(p.languages, "language")} ·{" "}
                          {p.words.toLocaleString("en-US")} words/mo
                        </span>
                        <span
                          className={`text-xs leading-snug ${fits ? "text-success" : "text-danger"}`}
                        >
                          {fits
                            ? `✓ Covers your ${plural(languages, "language")}`
                            : `Only ${plural(p.languages, "language")}, you want ${languages}`}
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
                    className="flex h-full w-full flex-col gap-2 rounded-[14px] border-2 border-line bg-white px-3.5 py-4 text-left aria-pressed:border-ink aria-pressed:bg-gold-wash"
                  >
                    <span className="flex min-h-[22px] flex-wrap items-center justify-between gap-1 font-display text-base font-bold">
                      Enterprise
                      {suggested === "enterprise" && (
                        <span className="rounded-full bg-gold px-[7px] py-[3px] font-sans text-[10px] font-bold">
                          Best fit
                        </span>
                      )}
                    </span>
                    <span className="font-display text-2xl font-bold">
                      Custom
                    </span>
                    <span className="-mt-1.5 text-xs text-muted">
                      talk to sales
                    </span>
                    <span className="text-[13px] font-semibold">
                      Unlimited languages · custom words
                    </span>
                    <span className="text-xs leading-snug text-success">
                      ✓ Any number of languages
                    </span>
                  </button>
                </li>
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-white px-5 py-4">
                <div>
                  <p className="text-[15px] font-bold">
                    {planLine(selected, yearly)}
                  </p>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {!enterprise && chosen.languages < languages
                      ? `This plan includes ${plural(chosen.languages, "language")}, so only your first ${chosen.languages} will go live. `
                      : ""}
                    {enterprise
                      ? "Our team will contact you within one business day. You can start on Free in the meantime."
                      : free
                        ? "No card needed. Upgrade whenever you’re ready."
                        : paymentsReady
                          ? "Pay by card through Paystack. Cancel any time."
                          : "Payments aren’t set up yet."}
                    {!free && quote && prices.data && quote.fee > 0 && (
                      <>
                        {" "}
                        Today you’ll pay{" "}
                        <b className="text-ink">
                          {formatAmount(quote.total, prices.data.currency)}
                        </b>
                        : {formatAmount(quote.price, prices.data.currency)} plus
                        a {formatAmount(quote.fee, prices.data.currency)} card
                        processing fee.
                      </>
                    )}
                  </p>
                </div>
                {enterprise && (
                  <Link href="/contact" className={`${textLink} text-sm`}>
                    Talk to sales →
                  </Link>
                )}
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <span className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-success-tint text-success">
                <Check size={28} aria-hidden="true" />
              </span>
              <h1 className="mb-2.5 text-3xl sm:text-[38px]">You’re all set</h1>
              <p className="mb-6 leading-relaxed text-body">
                Your account is ready. Here’s what you set up, and what to do
                next.
              </p>
              <dl className="mb-6 divide-y divide-line rounded-[14px] border border-line bg-white text-sm">
                {[
                  [
                    "Security",
                    twoStep
                      ? "Authenticator app + email codes"
                      : "Email codes (two-step on)",
                  ],
                  ["Website", `${name} · ${PROJECT_KINDS[kind]}`],
                  ["Plan", planLine(selected, yearly)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-4 px-5 py-3.5"
                  >
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-right font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mb-2.5 text-[13px] font-bold uppercase tracking-wider text-muted">
                Next steps
              </p>
              <div className="mb-6 grid gap-3 sm:grid-cols-3">
                {/* Full page loads, so the new project shows everywhere. */}
                <a
                  href={`/dashboard/projects/${projectId}/languages`}
                  className="block rounded-[14px] border-2 border-ink bg-gold-wash p-4"
                >
                  <span className="mb-1.5 block text-xs font-bold text-gold-deep">
                    1 · START HERE
                  </span>
                  <b className="mb-1 block text-[15px]">
                    Set up your languages
                  </b>
                  <span className="text-[13px] leading-snug text-body">
                    {enterprise
                      ? "Choose your site language and your first language to translate into. Our team will set up your Enterprise limits."
                      : `Choose your site language and up to ${plural(chosen.languages, "language")} to translate into.`}
                  </span>
                </a>
                <a
                  href="/dashboard/settings/developers"
                  className="block rounded-[14px] border border-line bg-white p-4"
                >
                  <span className="mb-1.5 block text-xs font-bold text-muted">
                    2
                  </span>
                  <b className="mb-1 block text-[15px]">Connect your site</b>
                  <span className="text-[13px] leading-snug text-body">
                    Create an API key and make your first request in Settings →
                    Developers.
                  </span>
                </a>
                <div className="block rounded-[14px] border border-line bg-white p-4 opacity-70">
                  <span className="mb-1.5 block text-xs font-bold text-muted">
                    3 · SOON
                  </span>
                  <b className="mb-1 block text-[15px]">Invite your team</b>
                  <span className="text-[13px] leading-snug text-body">
                    Add colleagues or translators to review languages.
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={`/dashboard/projects/${projectId}/languages`}
                  className={primaryButton}
                >
                  Set up languages
                </a>
                <a
                  href={`/dashboard/projects/${projectId}`}
                  className={secondaryButton}
                >
                  Go to my account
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
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep(step - 1)}
                className="min-h-11 px-1 text-[15px] font-semibold text-muted disabled:invisible"
              >
                ← Back
              </button>
              <button
                type="button"
                disabled={busy || (step === 3 && !free && !paymentsReady)}
                onClick={next}
                className={darkButton}
              >
                {pending
                  ? "Setting up…"
                  : paying
                    ? "Opening Paystack…"
                    : step === 3
                      ? free
                        ? enterprise
                          ? "Continue for now"
                          : selected === "free"
                            ? "Continue on Free"
                            : "Finish"
                        : `Start ${chosen.name} and finish`
                      : "Continue"}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
