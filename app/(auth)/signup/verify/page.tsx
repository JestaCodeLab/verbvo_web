import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthAside } from "@/components/AuthAside";
import { AuthFooter } from "@/components/AuthFooter";
import { CodeForm } from "@/components/CodeForm";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Verify your email" };

type Props = { searchParams: Promise<{ email?: string }> };

export default function VerifySignupPage(props: Props) {
  return (
    <Suspense>
      <Verify {...props} />
    </Suspense>
  );
}

async function Verify({ searchParams }: Props) {
  const email = String((await searchParams).email ?? "").slice(0, 254);
  return (
    <>
      <AuthAside
        title="Reach new markets, fast."
        text="Start free with 1 language and 2,000 words a month. Upgrade to add more languages whenever you’re ready."
        points={[
          "REST API and JavaScript SDK",
          "Edit and approve every translation",
          "Text is translated once, then reused",
        ]}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex flex-1 items-center justify-center px-5 py-12">
          <div className="w-full max-w-[420px]">
            <div className="mb-10 lg:hidden">
              <Logo />
            </div>
            <CodeForm mode="signup" email={email} remember />
          </div>
        </main>
        <AuthFooter />
      </div>
    </>
  );
}
