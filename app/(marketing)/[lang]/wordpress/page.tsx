import type { Metadata } from "next";
import { MLink } from "@/components/marketing/MLink";
import { Bubble } from "@/components/Bubble";
import { CtaBand } from "@/components/marketing/CtaBand";
import { Faq } from "@/components/marketing/Faq";
import { primaryButton, secondaryButton } from "@/components/styles";
import { asLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/i18n-meta";
import { getT, routeLang } from "@/lib/i18n-server";

// Every language is prerendered, so this page is static; this only silences the dev check about reading params.
export const instant = false;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return pageMeta(lang, "/wordpress", getT(lang)("WordPress plugin"));
}



export default async function WordPressPage({ params }: Props) {
  const t = getT(await routeLang(params));
  const steps = [
    [t("Download and install"), t("Sign in, download the zip from Settings → Developers, then upload it in WordPress under Plugins → Add New → Upload Plugin and activate it.")],
    [t("Paste your secret key"), t("Create a key in Settings → Developers and paste it into the Verbvo page in your WordPress menu. Your languages appear on their own.")],
    [t("Pick your languages"), t("Your site is translated at /fr/, /es/ and so on, and the language switcher appears.")],
  ];
  const content = [t("Posts & pages"), t("Menus & widgets"), t("WooCommerce products"), t("Cart & checkout"), t("Order emails"), t("SEO titles & meta"), t("Custom fields"), t("Forms & buttons"), t("Image alt text")];
  const menu = [t("Dashboard"), t("Posts"), t("Pages"), t("Products"), "Verbvo", t("Settings")];
  return (
    <>
      <section className="mx-auto grid max-w-[1360px] items-center gap-14 px-5 pt-16 pb-16 sm:px-8 lg:grid-cols-2 lg:pt-20">
        <div>
          <span className="inline-block rounded-full bg-gold-tint px-3 py-1.5 text-[13px] font-semibold text-gold-deep">{t("Plugin available")}</span>
          <h1 className="mt-4 mb-5 text-4xl leading-[1.06] sm:text-[58px]">{t("Translate your WordPress site without touching a line of code.")}</h1>
          <p className="mb-7 max-w-[520px] text-lg leading-relaxed text-body">
            {t("Install the plugin, choose your languages and you’re live. Posts, pages, menus, products and checkout are all translated, and kept up to date as you publish.")}
          </p>
          <div className="flex flex-wrap gap-3">
            <MLink href="/signup" className={primaryButton}>
              {t("Create your free account")}
            </MLink>
            <MLink href="/developers" className={secondaryButton}>
              {t("Use the API today")}
            </MLink>
          </div>
        </div>
        <div aria-hidden="true" className="relative">
          <Bubble solid size={260} className="absolute -top-[50px] -end-[60px] max-lg:hidden" />
          <Bubble size={110} className="absolute -bottom-9 -start-[50px] max-lg:hidden" />
          <span className="absolute end-[-28px] bottom-[60px] z-20 inline-flex items-center gap-2 rounded-[20px_20px_20px_0] bg-deep px-4 py-2.5 text-[15px] font-semibold whitespace-nowrap text-white shadow-[0_12px_30px_-14px_rgba(0,0,0,0.35)] max-lg:hidden">
            <b className="text-[11px] font-bold tracking-[0.06em] opacity-60">FR</b>{t("Translated")}
          </span>
        <div className="relative z-10 flex overflow-hidden rounded-[18px] border border-edge bg-card shadow-[0_24px_60px_-28px_rgba(14,17,22,0.3)]">
          <div className="w-32 shrink-0 bg-[#1d2327] py-3 text-[13px] text-[#c3c4c7]">
            {menu.map((item) => (
              <div key={item} className={`px-3.5 py-2 ${item === "Verbvo" ? "bg-gold font-semibold text-brand" : ""}`}>
                {item}
              </div>
            ))}
          </div>
          <div className="min-w-0 flex-1 bg-surface p-5 text-[13px]">
            <p className="mb-3.5 font-display text-lg font-bold">Verbvo — AI Translation</p>
            <p className="mb-3.5 border-s-4 border-success bg-card px-3.5 py-3">
              <b>{t("Connected")}</b> · {t("{n} languages live", { n: 5 })}
            </p>
            <div className="flex flex-col gap-2.5 bg-card p-3.5">
              {[[`${t("French")} · /fr`, "100%"], [`${t("Spanish")} · /es`, "100%"], [`${t("German")} · /de`, "98%"], [`${t("Japanese")} · /ja`, "84%"]].map(([lang, done]) => (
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
          <h2 className="mb-10 text-center text-3xl sm:text-[40px]">{t("Live in three steps")}</h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {steps.map(([title, text], i) => (
              <li key={title} className="rounded-2xl border border-line p-7">
                <span className="mb-4 flex size-10 items-center justify-center rounded-full bg-deep font-bold text-white">{i + 1}</span>
                <h3 className="mb-2 text-xl">{title}</h3>
                <p className="text-[15px] leading-relaxed text-body">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1360px] gap-14 px-5 py-[88px] sm:px-8 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 className="mb-4 text-3xl leading-tight sm:text-[40px]">{t("Everything on your site gets translated.")}</h2>
          <p className="text-[17px] leading-relaxed text-body">{t("Verbvo reads what WordPress actually shows visitors, so content from your theme and plugins is included too.")}</p>
        </div>
        <ul className="grid content-start gap-3 sm:grid-cols-3">
          {content.map((item) => (
            <li key={item} className="rounded-xl border border-line p-4 text-[15px] font-semibold">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <Faq
        title={t("WordPress questions")}
        items={[
          [t("What happens if I uninstall it?"), t("Your original site is untouched. Translations stay in your Verbvo account if you reinstall later.")],
          [t("Does it work with multisite?"), t("Yes. Connect each site as its own project.")],
          [t("Can I also add the script tag?"), t("No. A website connects one way. Use the plugin on WordPress and the script tag on sites that can’t run a plugin. If both are on, the script stays off.")],
          [t("Do I need to pay to try it?"), t("No. The free plan includes every language and 2,000 translated words.")],
        ]}
      />
      <CtaBand title={t("Get your account ready.")} text={t("Create your account, download the plugin and connect it in a few minutes.")} action={t("Start free")} />
    </>
  );
}
