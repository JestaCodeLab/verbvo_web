import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthAside } from "@/components/AuthAside";
import { AuthCorner } from "@/components/AuthCorner";
import { AuthFooter } from "@/components/AuthFooter";
import { AuthGate } from "@/components/AuthGate";
import { CodeForm } from "@/components/CodeForm";
import { Logo } from "@/components/Logo";
import { loginAside } from "@/lib/auth-copy";
import { asLang, localePath } from "@/lib/i18n";
import { authMeta } from "@/lib/i18n-meta";
import { getT, routeLang } from "@/lib/i18n-server";

export const instant = false;

type Props = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ email?: string; remember?: string; method?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return authMeta(lang, "/login/verify", getT(lang)("Check your email"));
}

export default function VerifyLoginPage(props: Props) {
  return (
    <Suspense>
      <Verify {...props} />
    </Suspense>
  );
}

async function Verify({ params, searchParams }: Props) {
  const lang = await routeLang(params);
  const t = getT(lang);
  const query = await searchParams;
  const email = String(query.email ?? "").slice(0, 254);
  return (
    <AuthGate need="verify-login">
      <AuthAside {...loginAside(t)} />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <AuthCorner />
        <main className="flex flex-1 items-center justify-center px-5 py-12">
          <div className="w-full max-w-[420px]">
            <div className="mb-10 lg:hidden">
              <Logo href={localePath(lang, "/")} />
            </div>
            <CodeForm mode="login" email={email} remember={query.remember === "1"} method={query.method === "app" ? "app" : "email"} />
          </div>
        </main>
        <AuthFooter />
      </div>
    </AuthGate>
  );
}
