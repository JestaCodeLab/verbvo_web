import type { ReactNode } from "react";
import { Eyebrow } from "@/components/marketing/Eyebrow";
import { MLink } from "@/components/marketing/MLink";

export type LegalSection = { id: string; title: string; body: ReactNode };

/** A legal page: title, the date it took effect, a contents list and numbered sections. English only; the English text is the binding one. */
export function LegalDoc({ eyebrow, title, updated, intro, sections, other }: { eyebrow: string; title: string; updated: string; intro: ReactNode; sections: LegalSection[]; other: { href: string; label: string } }) {
  return (
    <article className="mx-auto max-w-[1100px] px-5 pt-16 pb-24 sm:px-8 lg:pt-20">
      <header className="mb-10 max-w-[760px]">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-3.5 mb-3 text-4xl leading-[1.08] sm:text-[52px]">{title}</h1>
        <p className="text-sm text-muted">Last updated {updated}</p>
        <div className="mt-6 text-lg leading-relaxed text-body">{intro}</div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-16">
        <nav aria-label="Contents" className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">Contents</p>
          <ol className="flex flex-col gap-2 text-sm">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-body hover:text-ink hover:underline">
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-muted">
            Also read our{" "}
            <MLink href={other.href} className="font-semibold text-gold-deep hover:underline">
              {other.label}
            </MLink>
            .
          </p>
        </nav>

        <div className="flex max-w-[760px] flex-col gap-10">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-24">
              <h2 id={`${s.id}-h`} className="mb-3 text-2xl">
                {i + 1}. {s.title}
              </h2>
              <div className="flex flex-col gap-3 text-[16.5px] leading-[1.75] text-body [&_a]:font-semibold [&_a]:text-gold-deep [&_a:hover]:underline [&_li]:pl-1 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1.5 [&_ul]:pl-6">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
