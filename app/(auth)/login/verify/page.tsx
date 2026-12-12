import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthAside } from "@/components/AuthAside";
import { AuthFooter } from "@/components/AuthFooter";
import { CodeForm } from "@/components/CodeForm";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Check your email" };

type Props = {
  searchParams: Promise<{ email?: string; remember?: string; method?: string }>;
};

export default function VerifyLoginPage(props: Props) {
  return (
    <Suspense>
      <Verify {...props} />
    </Suspense>
  );
}

async function Verify({ searchParams }: Props) {
  const query = await searchParams;
  const email = String(query.email ?? "").slice(0, 254);
  return (
    <>
      <AuthAside
        title="Welcome back."
        text="Pick up where you left off: review translations, add languages and see what’s live in every market."
        points={[
          "Review AI translations in context",
          "Add languages as you grow",
          "Track words, visits and SEO in one place",
        ]}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex flex-1 items-center justify-center px-5 py-12">
          <div className="w-full max-w-[420px]">
            <div className="mb-10 lg:hidden">
              <Logo />
            </div>
            <CodeForm
              mode="login"
              email={email}
              remember={query.remember === "1"}
              method={query.method === "app" ? "app" : "email"}
            />
          </div>
        </main>
        <AuthFooter />
      </div>
    </>
  );
}
