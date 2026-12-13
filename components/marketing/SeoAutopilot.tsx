import { MLink } from "@/components/marketing/MLink";
import { Bubble, bubbleChip, bubbleShape } from "@/components/Bubble";
import { Eyebrow } from "@/components/marketing/Eyebrow";
import { type Lang } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";
import { primaryButton, secondaryButton } from "@/components/styles";

const LANGS = [
  ["FR", "/fr/temoignages-clients"],
  ["DE", "/de/kundengeschichten"],
  ["ES", "/es/casos-de-clientes"],
];

/** The SEO autopilot section of the home page. */
export function SeoAutopilot({ lang }: { lang: Lang }) {
  const t = getT(lang);
  const steps = [
      t("Translates the new page"),
      t("Writes localized SEO titles & descriptions"),
      t("Checks translated URL slugs"),
      t("Validates hreflang links"),
      t("Checks canonical URLs"),
      t("Updates your sitemaps"),
      t("Runs technical checks"),
      t("Flags anything that needs you"),
      t("Sends a ready-to-publish report"),
    ];
  const tags = [
      t("SEO titles"), t("Slugs"), t("hreflang"), t("Canonicals"), t("Sitemaps"), t("Technical")
    ];
  return (
    <section id="seo" className="relative overflow-hidden border-t border-line bg-card">
      <Bubble size={380} opacity={0.9} className="absolute -top-[130px] -right-[150px] max-lg:hidden" />
      <div className="relative mx-auto grid max-w-[1360px] items-center gap-16 px-5 py-24 sm:px-8 lg:grid-cols-2">
        <div className="min-w-0">
          <Eyebrow>{t("SEO autopilot")}</Eyebrow>
          <h2 className="mt-3 mb-4 text-3xl leading-[1.08] sm:text-[44px]">{t("Launch in every language. Skip the SEO homework.")}</h2>
          <p className="mb-6 max-w-[540px] text-lg leading-relaxed text-body">
            {t("Publish a page in English and Verbvo does the rest, in every language you’ve added. You get one report that says whether it’s ready to go live.")}
          </p>
          <ol className="mb-7 grid gap-x-7 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-5">
            {steps.map((step, i) => (
              <li key={step} className="flex items-center gap-3 border-b border-hair py-3 text-[15.5px] font-medium">
                <span className={`flex size-[30px] flex-none items-center justify-center bg-gold font-display text-xs font-bold text-brand ${bubbleShape}`}>{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-3">
            <MLink href="/signup" className={`${primaryButton} min-h-[52px] rounded-xl px-[22px] text-base`}>
              {t("Try it free")}
            </MLink>
            <MLink href="/features" className={`${secondaryButton} min-h-[52px] rounded-xl px-[22px] text-base`}>
              {t("How it works")}
            </MLink>
          </div>
        </div>

        <div aria-hidden="true" className="relative min-w-0">
          <span className={`absolute -top-[22px] -left-9 z-20 inline-flex items-center gap-2 bg-deep px-4 py-2.5 text-[15px] font-semibold whitespace-nowrap text-white shadow-[0_12px_30px_-14px_rgba(0,0,0,0.35)] max-sm:left-0 ${bubbleChip}`}>
            <b className="text-[11px] font-bold tracking-[0.06em] opacity-60">✓</b>{t("Ready to publish")}
          </span>
          <div className="relative z-10 rounded-[18px] border border-edge bg-card px-[26px] pt-[26px] pb-[18px] shadow-[0_30px_70px_-30px_rgba(14,17,22,0.35)]">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-medium text-muted">/customer-stories</p>
                <p className="mt-1 font-display text-[22px] font-bold tracking-tight">{t("Ready-to-publish report")}</p>
              </div>
              <span className="rounded-[999px_999px_999px_0] bg-success-tint px-2.5 py-[5px] text-xs font-bold whitespace-nowrap text-success">{t("{n} / {n} checks", { n: 27 })}</span>
            </div>
            <div className="mb-3.5 rounded-xl border border-hair p-3.5">
              <p className="text-xs text-success">brightpath.io › fr › temoignages-clients</p>
              <p className="my-[3px] text-[17px] leading-snug text-serp">Témoignages clients : des équipes qui avancent | Brightpath</p>
              <p className="text-[13px] leading-normal text-body">Découvrez comment des équipes de 12 pays utilisent Brightpath pour livrer leurs projets plus vite.</p>
            </div>
            {LANGS.map(([code, path]) => (
              <div key={code} className="flex items-center gap-3 border-t border-hair py-3">
                <span className="w-[34px] text-xs font-bold text-muted">{code}</span>
                <span className="flex-1 text-sm">{path}</span>
                <span className="rounded-[999px_999px_999px_0] bg-success-tint px-[9px] py-1 text-xs font-bold text-success">{t("{n} / {n} passed", { n: 9 })}</span>
              </div>
            ))}
            <div className="flex flex-wrap gap-1.5 border-t border-hair pt-3.5">
              {tags.map((tag) => (
                <span key={tag} className="rounded-[10px_10px_10px_0] bg-surface px-2.5 py-1.5 text-xs font-semibold">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-4 rounded-[10px] bg-gold py-[13px] text-center text-[15px] font-bold text-brand">{t("Publish all languages")}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
