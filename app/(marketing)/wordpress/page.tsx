import type { Metadata } from "next";
import Link from "next/link";
import { Bubble } from "@/components/Bubble";
import { CtaBand } from "@/components/marketing/CtaBand";
import { Faq } from "@/components/marketing/Faq";
import { primaryButton, secondaryButton } from "@/components/styles";

export const metadata: Metadata = { title: "WordPress plugin" };

const STEPS = [
  ["Install the plugin", "Search “verbvo” in Plugins → Add New, then install and activate."],
  ["Paste your project key", "Create a free account, copy your key and paste it into Settings → verbvo."],
  ["Pick your languages", "Your site is translated and the switcher appears."],
];

const CONTENT = ["Posts & pages", "Menus & widgets", "WooCommerce products", "Cart & checkout", "Order emails", "SEO titles & meta", "Custom fields", "Forms & buttons", "Image alt text"];

export default function WordPressPage() {
  return (
    <>
      <section className="mx-auto grid max-w-[1360px] items-center gap-14 px-5 pt-16 pb-16 sm:px-8 lg:grid-cols-2 lg:pt-20">
        <div>
          {/* Remove once the plugin is in the WordPress directory. */}
          <span className="inline-block rounded-full bg-gold-tint px-3 py-1.5 text-[13px] font-semibold text-gold-deep">Plugin coming soon</span>
          <h1 className="mt-4 mb-5 text-4xl leading-[1.06] sm:text-[58px]">Translate your WordPress site without touching a line of code.</h1>
          <p className="mb-7 max-w-[520px] text-lg leading-relaxed text-body">
            Install the plugin, choose your languages and you’re live. Posts, pages, menus, products and checkout are all translated, and kept up to date as you publish.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/signup" className={primaryButton}>
              Create your free account
            </Link>
            <Link href="/developers" className={secondaryButton}>
              Use the API today
            </Link>
          </div>
        </div>
        <div aria-hidden="true" className="relative">
          <Bubble solid size={260} className="absolute -top-[50px] -right-[60px] max-lg:hidden" />
          <Bubble size={110} className="absolute -bottom-9 -left-[50px] max-lg:hidden" />
          <span className="absolute right-[-28px] bottom-[60px] z-20 inline-flex items-center gap-2 rounded-[20px_20px_20px_0] bg-ink px-4 py-2.5 text-[15px] font-semibold whitespace-nowrap text-white shadow-[0_12px_30px_-14px_rgba(0,0,0,0.35)] max-lg:hidden">
            <b className="text-[11px] font-bold tracking-[0.06em] opacity-60">FR</b>Traduit
          </span>
        <div className="relative z-10 flex overflow-hidden rounded-[18px] border border-[#e2e2db] bg-white shadow-[0_24px_60px_-28px_rgba(14,17,22,0.3)]">
          <div className="w-32 shrink-0 bg-[#1d2327] py-3 text-[13px] text-[#c3c4c7]">
            {["Dashboard", "Posts", "Pages", "Products", "Verbvo", "Settings"].map((item) => (
              <div key={item} className={`px-3.5 py-2 ${item === "Verbvo" ? "bg-gold font-semibold text-ink" : ""}`}>
                {item}
              </div>
            ))}
          </div>
          <div className="min-w-0 flex-1 bg-[#f0f0f1] p-5 text-[13px]">
            <p className="mb-3.5 font-display text-lg font-bold">Verbvo — AI Translation</p>
            <p className="mb-3.5 border-l-4 border-success bg-white px-3.5 py-3">
              <b>Connected</b> · 5 languages live
            </p>
            <div className="flex flex-col gap-2.5 bg-white p-3.5">
              {[["French · /fr", "100%"], ["Spanish · /es", "100%"], ["German · /de", "98%"], ["Japanese · /ja", "84%"]].map(([lang, done]) => (
                <p key={lang} className="flex justify-between">
                  <span>{lang}</span>
                  <b className="text-success">{done}</b>
                </p>
              ))}
            </div>
          </div>
        </div>
        </div>
      </section>

      <section className="border-y border-line">
        <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8">
          <h2 className="mb-10 text-center text-3xl sm:text-[40px]">Live in three steps</h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="rounded-2xl border border-line p-7">
                <span className="mb-4 flex size-10 items-center justify-center rounded-full bg-ink font-bold text-white">{i + 1}</span>
                <h3 className="mb-2 text-xl">{title}</h3>
                <p className="text-[15px] leading-relaxed text-body">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1360px] gap-14 px-5 py-[88px] sm:px-8 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 className="mb-4 text-3xl leading-tight sm:text-[40px]">Everything on your site gets translated.</h2>
          <p className="text-[17px] leading-relaxed text-body">Verbvo reads what WordPress actually shows visitors, so content from your theme and plugins is included too.</p>
        </div>
        <ul className="grid content-start gap-3 sm:grid-cols-3">
          {CONTENT.map((item) => (
            <li key={item} className="rounded-xl border border-line p-4 text-[15px] font-semibold">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <Faq
        title="WordPress questions"
        items={[
          ["What happens if I uninstall it?", "Your original site is untouched. Translations stay in your Verbvo account if you reinstall later."],
          ["Does it work with multisite?", "Yes. Connect each site as its own project."],
        ]}
      />
      <CtaBand title="Get your account ready." text="Set up your languages now and connect WordPress when the plugin arrives." />
    </>
  );
}
