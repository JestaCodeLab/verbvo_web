import { Suspense } from "react";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { MarketingNav } from "@/components/marketing/MarketingNav";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-[77px] border-b border-line" />}>
        <MarketingNav />
      </Suspense>
      <main className="w-full flex-1">{children}</main>
      <MarketingFooter />
    </>
  );
}
