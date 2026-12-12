import { Minus, Plus } from "lucide-react";

export function Faq({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <section className="mx-auto max-w-[860px] px-5 pt-14 pb-24 sm:px-8">
      <h2 className="mb-7 text-center text-3xl sm:text-4xl">{title}</h2>
      {items.map(([question, answer], i) => (
        <details key={question} open={i === 0} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
            {question}
            <Plus size={20} aria-hidden="true" className="shrink-0 text-muted group-open:hidden" />
            <Minus size={20} aria-hidden="true" className="hidden shrink-0 text-muted group-open:block" />
          </summary>
          <p className="pb-5 text-[15px] leading-relaxed text-body">{answer}</p>
        </details>
      ))}
    </section>
  );
}
