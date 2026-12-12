import type { Metadata } from "next";
import Link from "next/link";
import { HeroBubbles } from "@/components/marketing/HeroBubbles";
import { Faq } from "@/components/marketing/Faq";
import { PlanCards } from "@/components/marketing/PlanCards";
import { textLink } from "@/components/styles";

export const metadata: Metadata = { title: "Pricing" };

// Free, Starter, Business, Pro, Enterprise
const all = (v: string) => Array<string>(5).fill(v);
const from = (n: number) => [...Array<string>(n).fill("—"), ...Array<string>(5 - n).fill("✓")];

const TABLES: { title: string; rows: [string, string[]][] }[] = [
  {
    title: "Translation",
    rows: [
      ["Words per month (all languages)", ["2,000", "10,000", "50,000", "200,000", "Custom"]],
      ["Translated languages", ["1", "1", "3", "5", "Custom"]],
      ["AI translation", all("✓")],
      ["Visual editor", all("✓")],
      ["Translation memory", from(1)],
      ["Import / export (XLIFF, CSV, Weglot)", from(2)],
    ],
  },
  {
    title: "Website & SEO",
    rows: [
      ["Translated URLs + hreflang", all("✓")],
      ["Projects (websites or apps)", ["1", "1", "3", "10", "Unlimited"]],
      ["Custom switcher styling", from(1)],
      ["Remove “Translated by Verbvo”", from(2)],
      ["API & SDK requests", ["Fair use", "Fair use", "Fair use", "Fair use", "Custom"]],
    ],
  },
  {
    title: "Team & support",
    rows: [
      ["Team members", ["1", "2", "5", "10", "Unlimited"]],
      ["Review workflow & roles", from(3)],
      ["SSO & audit log", from(4)],
      ["Support", ["Help centre", "Email", "Email", "Priority", "Dedicated manager"]],
    ],
  },
];

const HEADINGS = ["Free", "Starter", "Business", "Pro", "Enterprise"];

export default function PricingPage() {
  return (
    <>
      <section className="relative mx-auto max-w-[1496px] px-5 pt-16 pb-16 text-center sm:px-8 lg:pt-20">
        <HeroBubbles />
        <h1 className="mx-auto max-w-3xl text-4xl leading-[1.08] sm:text-[56px]">Simple plans. Words that renew every month.</h1>
        <p className="mx-auto mt-4 mb-7 max-w-2xl text-lg text-body">
          Each plan includes a set number of languages and words, and your word allowance resets every month. Need more? Upgrade any time.
        </p>
        <PlanCards />
      </section>

      <section className="mx-auto max-w-[1360px] px-5 py-8 sm:px-8">
        <h2 className="mb-6 text-3xl sm:text-4xl">Compare plans</h2>
        {TABLES.map((table) => (
          <div key={table.title} className="mb-7">
            <h3 className="mb-3 text-lg">{table.title}</h3>
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full min-w-[640px] text-center text-sm [&_td]:px-3 [&_td]:py-3.5 [&_th]:px-3 [&_th]:py-3.5 [&_tr]:border-b [&_tr]:border-line [&_tbody_tr:last-child]:border-0">
                <thead>
                  <tr className="text-[13px]">
                    <th scope="col" className="w-[30%]">
                      <span className="sr-only">Feature</span>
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
                      <th scope="row" className="text-left font-medium">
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
          Registered charity or school?{" "}
          <Link href="/contact" className={textLink}>
            Ask about a discount →
          </Link>
        </p>
      </section>

      <Faq
        title="Billing questions"
        items={[
          ["How many languages can I add?", "Free and Starter include 1 language, Business 3 and Pro 5. Need more than 5? Enterprise has no language limit, with words and price agreed to fit your site. Upgrades only charge the difference for the rest of your billing period."],
          ["What counts as a word?", "Each word of your original content, counted once for every language it’s translated into. So 10,000 words in 3 languages uses 30,000. Content that hasn’t changed is never counted again."],
          ["What happens if I reach my limit?", "Your site keeps working and existing translations stay live. New content waits in the original language until next month or an upgrade."],
          ["Which payment methods do you accept?", "Cards and mobile money, processed by Paystack, with invoices for yearly plans."],
        ]}
      />
    </>
  );
}
