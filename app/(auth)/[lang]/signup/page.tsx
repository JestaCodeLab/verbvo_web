import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { AuthGate } from "@/components/AuthGate";
import { AuthScreen } from "@/components/AuthScreen";
import { signupAside } from "@/lib/auth-copy";
import { asLang } from "@/lib/i18n";
import { authMeta } from "@/lib/i18n-meta";
import { getT, routeLang } from "@/lib/i18n-server";

export const instant = false;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return authMeta(lang, "/signup", getT(lang)("Create your account"));
}

export default async function SignupPage({ params }: Props) {
  const t = getT(await routeLang(params));
  return (
    <AuthGate need="signed-out">
      <AuthScreen {...signupAside(t)} heading={t("Create your account")} switchText={t("Already have one?")} switchHref="/login" switchLabel={t("Sign in")}>
        <AuthForm mode="signup" />
      </AuthScreen>
    </AuthGate>
  );
}
