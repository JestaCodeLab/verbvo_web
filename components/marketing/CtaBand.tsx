import { MLink } from "@/components/marketing/MLink";
import { Bubble } from "@/components/Bubble";
import { primaryButton } from "@/components/styles";

export function CtaBand({ title, text, action }: { title: string; text: string; action?: string }) {
  return (
    <section className="mx-auto max-w-[1360px] px-5 pb-24 sm:px-8">
      <div className="relative flex flex-wrap items-center justify-between gap-8 overflow-hidden rounded-[20px] bg-deep p-8 text-white sm:p-14">
        <Bubble size={340} opacity={0.22} className="absolute right-[150px] -top-[150px] max-sm:hidden" />
        <Bubble size={120} opacity={0.9} className="absolute right-[70px] -bottom-16 max-sm:hidden" />
        <div className="relative">
          <h2 className="text-3xl leading-tight sm:text-[40px]">{title}</h2>
          <p className="mt-2.5 text-[17px] text-[#bdbdbd]">{text}</p>
        </div>
        <MLink href="/signup" className={`${primaryButton} relative min-h-13 px-6 text-base`}>
          {action}
        </MLink>
      </div>
    </section>
  );
}
