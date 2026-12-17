import { MLink } from "@/components/marketing/MLink";
import { Bubble } from "@/components/Bubble";
import { LanguageSwitcher } from "@/components/marketing/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { type Lang, localePath } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";


export function MarketingFooter({ lang = "en" }: { lang?: Lang }) {
  const t = getT(lang);
  // Only pages that exist. Add About, Blog and the rest as they are written.
  const columns = [
    { title: t("Product"), links: [["/features", t("Features")], ["/pricing", t("Pricing")], ["/wordpress", t("WordPress plugin")]] },
    { title: t("Developers"), links: [["/developers", "SDK"], ["/developers#api", t("API reference")]] },
    { title: t("Company"), links: [["/contact", t("Contact")], ["/terms", t("Terms of Service")], ["/privacy", t("Privacy Policy")]] },
    { title: t("Account"), links: [["/login", t("Sign in")], ["/signup", t("Create an account")]] },
  ];
  return (
    <footer className="relative overflow-hidden bg-deep text-night-text">
      <Bubble size={460} opacity={0.1} className="absolute -end-[120px] -bottom-[200px]" />
      <div className="relative mx-auto max-w-[1360px] px-5 pt-14 pb-8 sm:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2 md:col-span-1">
            <Logo href={localePath(lang, "/")} className="text-white" height={22} />
            <p className="mt-3.5 text-sm leading-relaxed text-[#a9afb9]">{t("AI website translation for every market you grow into.")}</p>
          </div>
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-2.5 text-sm">
              <b className="mb-1 text-[13px] uppercase tracking-wider text-white">{column.title}</b>
              {column.links.map(([href, label]) => (
                <MLink key={href} href={href} className="hover:text-white">
                  {label}
                </MLink>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-11 flex flex-wrap items-center justify-between gap-4 border-t border-night-line pt-6">
          <p className="text-[13px] text-[#a9afb9]">© 2026 Verbvo. {t("All rights reserved.")}</p>
          <LanguageSwitcher footer />
        </div>
      </div>
    </footer>
  );
}
