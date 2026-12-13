import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { AuthGate } from "@/components/AuthGate";
import { AuthScreen } from "@/components/AuthScreen";
import { loginAside } from "@/lib/auth-copy";
import { asLang } from "@/lib/i18n";
import { authMeta } from "@/lib/i18n-meta";
import { getT, routeLang } from "@/lib/i18n-server";

export const instant = false;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return authMeta(lang, "/login", getT(lang)("Sign in"));
}

export default async function LoginPage({ params }: Props) {
  const t = getT(await routeLang(params));
  return (
    <AuthGate need="signed-out">
      <AuthScreen {...loginAside(t)} heading={t("Sign in")} switchText={t("New to Verbvo?")} switchHref="/signup" switchLabel={t("Create an account")}>
        <AuthForm mode="login" />
      </AuthScreen>
    </AuthGate>
  );
}
