import type { Metadata } from "next";
import { AuthGate } from "@/components/AuthGate";
import { CenteredAuth } from "@/components/CenteredAuth";
import { ForgotPasswordForm } from "@/components/PasswordResetForms";
import { asLang } from "@/lib/i18n";
import { authMeta } from "@/lib/i18n-meta";
import { getT, routeLang } from "@/lib/i18n-server";

export const instant = false;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return authMeta(lang, "/forgot-password", getT(lang)("Reset your password"));
}

export default async function ForgotPasswordPage({ params }: Props) {
  await routeLang(params);
  return (
    <AuthGate need="signed-out" allowPending>
      <CenteredAuth>
        <ForgotPasswordForm />
      </CenteredAuth>
    </AuthGate>
  );
}
