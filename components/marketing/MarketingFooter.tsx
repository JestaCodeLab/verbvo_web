import Link from "next/link";
import { Bubble } from "@/components/Bubble";
import { Logo } from "@/components/Logo";

// Only pages that exist. Add About, Blog, Privacy, Terms and the rest as they are written.
const COLUMNS = [
  { title: "Product", links: [["/features", "Features"], ["/pricing", "Pricing"], ["/wordpress", "WordPress plugin"]] },
  { title: "Developers", links: [["/developers", "SDK"], ["/developers#api", "API reference"]] },
  { title: "Company", links: [["/contact", "Contact sales"]] },
  { title: "Account", links: [["/login", "Sign in"], ["/signup", "Create an account"]] },
];

export function MarketingFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink text-night-text">
      <Bubble size={460} opacity={0.1} className="absolute -right-[120px] -bottom-[200px]" />
      <div className="relative mx-auto max-w-[1360px] px-5 pt-14 pb-8 sm:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2 md:col-span-1">
            <Logo className="text-white" height={22} />
            <p className="mt-3.5 text-sm leading-relaxed text-[#a9afb9]">AI website translation for every market you grow into.</p>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title} className="flex flex-col gap-2.5 text-sm">
              <b className="mb-1 text-[13px] uppercase tracking-wider text-white">{column.title}</b>
              {column.links.map(([href, label]) => (
                <Link key={href} href={href} className="hover:text-white">
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <p className="mt-11 border-t border-night-line pt-6 text-[13px] text-[#a9afb9]">© 2026 Verbvo. All rights reserved.</p>
      </div>
    </footer>
  );
}
