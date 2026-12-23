import type { Metadata } from "next";
import { MLink } from "@/components/marketing/MLink";
import { Faq } from "@/components/marketing/Faq";
import { HeroBubbles } from "@/components/marketing/HeroBubbles";
import { PlanExplorer } from "@/components/marketing/PlanExplorer";
import { textLink } from "@/components/styles";
import { asLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/i18n-meta";
import { getT, routeLang } from "@/lib/i18n-server";

// Every language is prerendered, so this page is static; this only silences the dev check about reading params.
export const instant = false;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return pageMeta(lang, "/pricing", getT(lang)("Pricing"));
}

// Free, Starter, Business, Pro, Enterprise
const all = (v: string) => Array<string>(5).fill(v);
const from = (n: number) => [...Array<string>(n).fill("—"), ...Array<string>(5 - n).fill("✓")];

const HEADINGS = ["Free", "Starter", "Business", "Pro", "Enterprise"];

export default async function PricingPage({ params }: Props) {
  const t = getT(await routeLang(params));
  const n = t.n;

  const tables: { title: string; rows: [string, string[]][] }[] = [
    {
      title: t("Translation"),
      rows: [
        [t("Words on your website (all languages)"), [n(2_000), n(40_000), n(100_000), n(350_000), `${n(1_000_000)}+`]],
        [t("Languages"), all(t("All"))],
        [t("AI translation"), all("✓")],
        [t("Visual editor"), all("✓")],
        [t("Translation memory"), from(1)],
        [t("Import / export (XLIFF, CSV, Weglot)"), from(2)],
      ],
    },
    {
      title: t("Website & SEO"),
      rows: [
        [t("Translated URLs + hreflang"), all("✓")],
        [t("Websites per plan"), all("1")],
        [t("Custom switcher styling"), from(1)],
        [t("Remove “Translated by Verbvo”"), from(2)],
        [t("API & SDK requests"), [t("Fair use"), t("Fair use"), t("Fair use"), t("Fair use"), t("Custom")]],
      ],
    },
    {
      title: t("Team & support"),
      rows: [
        [t("Team members"), ["1", "2", "5", "10", t("Unlimited")]],
        [t("Review workflow & roles"), from(3)],
        [t("SSO & audit log"), from(4)],
        [t("Support"), [t("Help centre"), t("Email"), t("Email"), t("Priority"), t("Dedicated manager")]],
      ],
    },
  ];

  return (
    <>
      <section className="relative mx-auto max-w-[1496px] px-5 pt-16 pb-16 text-center sm:px-8 lg:pt-20">
        <HeroBubbles />
        <h1 className="mx-auto max-w-3xl text-4xl leading-[1.08] sm:text-[56px]">{t("Simple plans. Every language included.")}</h1>
        <p className="mx-auto mt-4 mb-7 max-w-2xl text-lg text-body">
          {t("Every plan includes every language and covers one website. Your plan sets how many translated words that website can have, counted once for each language. Need more room? Upgrade any time.")}
        </p>
        <PlanExplorer />
      </section>

      <section className="mx-auto max-w-[1360px] px-5 py-8 sm:px-8">
        <h2 className="mb-6 text-3xl sm:text-4xl">{t("Compare plans")}</h2>
        {tables.map((table) => (
          <div key={table.title} className="mb-7">
            <h3 className="mb-3 text-lg">{table.title}</h3>
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full min-w-[640px] text-center text-sm [&_td]:px-3 [&_td]:py-3.5 [&_th]:px-3 [&_th]:py-3.5 [&_tr]:border-b [&_tr]:border-line [&_tbody_tr:last-child]:border-0">
                <thead>
                  <tr className="text-[13px]">
                    <th scope="col" className="w-[30%]">
                      <span className="sr-only">{t("Feature")}</span>
                    </th>
                    {HEADINGS.map((h) => (
                      <th key={h} scope="col" className={`w-[14%] ${h === "Pro" ? "text-gold-deep" : ""}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map(([label, cells]) => (
                    <tr key={label}>
                      <th scope="row" className="text-start font-medium">
                        {label}
                      </th>
                      {cells.map((cell, i) => (
                        <td key={HEADINGS[i]} className={HEADINGS[i] === "Pro" ? "bg-gold-wash font-semibold" : ""}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
        <p className="text-sm text-body">
          {t("Registered charity or school?")}{" "}
          <MLink href="/contact" className={textLink}>
            {t("Ask about a discount →")}
          </MLink>
        </p>
      </section>

      <Faq
        title={t("Billing questions")}
        items={[
          [t("How many languages can I add?"), t("As many as you like, on every plan. Words are counted per language, so your plan’s word total is what limits how much you can translate. Upgrades only charge the difference for the rest of your billing period.")],
          [t("What counts as a word?"), t("Each word of your original content, counted once for every language it’s translated into. So 10,000 words in 3 languages uses 30,000. Editing, approving or translating the same text again never uses more, and text you stop using drops out of the count.")],
          [t("Do words renew every month?"), t("No. Your plan’s words are the amount of translated text your website can have at one time. Text stops counting once nobody has asked for it for 90 days. On a paid plan, a language or deleted page you remove is deleted after 30 days, which frees its words. Words aren’t used up for good.")],
          [t("Can I translate more than one website?"), t("Yes. Each website has its own plan, its own words and its own settings, so a website that needs more room can move up without changing the others. You add a website from your dashboard and pick a plan for it.")],
          [t("What happens if I reach my limit?"), t("Translations that are already live keep working. New text waits and shows your original until you free up room or upgrade. We email you at 80% and again at the limit.")],
          [t("Which payment methods do you accept?"), t("Cards and mobile money, processed by Paystack, with invoices for yearly plans.")],
        ]}
      />
    </>
  );
}
