import { FileText, Lock, Sparkles, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/marketing/ContactForm";
import { Eyebrow } from "@/components/marketing/Eyebrow";

export const metadata: Metadata = { title: "Contact sales" };

const POINTS = [
  { icon: Lock, title: "SSO, roles and audit log", text: "Sign in with your identity provider and see who changed what." },
  { icon: Sparkles, title: "AI tuned to your content", text: "Built around your approved translations so it sounds like you from day one." },
  { icon: UserRound, title: "A dedicated success manager", text: "Migration help, launch planning and a direct line when you need it." },
  { icon: FileText, title: "Invoicing and custom terms", text: "Annual contracts, purchase orders and a data processing agreement." },
];

export default function ContactPage() {
  return (
    <section className="mx-auto grid max-w-[1360px] items-start gap-12 px-5 pt-16 pb-24 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:pt-20">
      <div>
        <Eyebrow>Verbvo Enterprise</Eyebrow>
        <h1 className="mt-3.5 mb-4 text-4xl leading-[1.08] sm:text-[52px]">Translation for large sites and teams.</h1>
        <p className="mb-9 text-lg leading-relaxed text-body">Tell us about your site and we’ll put together a plan for your volume, languages and review process.</p>
        <ul className="flex flex-col gap-5">
          {POINTS.map((p) => (
            <li key={p.title} className="flex gap-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold-tint">
                <p.icon size={20} aria-hidden="true" />
              </span>
              <div>
                <b>{p.title}</b>
                <p className="mt-0.5 text-[15px] text-body">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-[20px] border border-[#e2e2db] p-6 shadow-[0_24px_60px_-32px_rgba(14,17,22,0.25)] sm:p-9">
        <ContactForm />
      </div>
    </section>
  );
}
