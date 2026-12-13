"use client";

import { useLocalePath } from "@/components/marketing/LangProvider";
import { Bubble, BubbleCheck } from "./Bubble";
import { Logo } from "./Logo";

export function AuthAside({
  title,
  text,
  points,
  footnote,
}: {
  title: string;
  text: string;
  points: string[];
  footnote?: string;
}) {
  const to = useLocalePath();
  return (
    <aside className="relative hidden w-[40%] max-w-[560px] flex-col gap-10 overflow-hidden bg-ink p-12 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:self-start">
      <Bubble size={420} opacity={0.16} className="absolute -end-[150px] -bottom-[150px]" />
      <Bubble solid size={56} opacity={0.21} className="absolute end-[200px] bottom-[210px]" />
      <Logo href={to("/")} className="text-white" height={28} />
      <div>
        <p className="font-display text-[40px] font-bold leading-[1.1] tracking-tight">
          {title}
        </p>
        <p className="mt-4 leading-relaxed text-night-text">{text}</p>
      </div>
      <ul className="flex flex-col gap-4 text-[15px] text-[#d7dbe2]">
        {points.map((p) => (
          <li key={p} className="flex items-center gap-3">
            <BubbleCheck />
            {p}
          </li>
        ))}
      </ul>
      {footnote && (
        <p className="mt-auto text-[13px] text-[#8a919c]">{footnote}</p>
      )}
    </aside>
  );
}
