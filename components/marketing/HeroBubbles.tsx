import { Bubble } from "@/components/Bubble";

/** The three bubbles that sit either side of a centred page heading. The parent must be `relative`. */
export function HeroBubbles() {
  return (
    <>
      <Bubble size={90} className="absolute top-[70px] -start-[120px] max-xl:hidden" />
      <Bubble solid size={44} className="absolute top-[190px] -start-2.5 max-lg:hidden" />
      <Bubble size={40} className="absolute top-[170px] -end-[30px] max-lg:hidden" />
    </>
  );
}
