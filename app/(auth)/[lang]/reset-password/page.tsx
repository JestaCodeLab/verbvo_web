import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/AuthGate";
import { CenteredAuth } from "@/components/CenteredAuth";
import { ResetPasswordForm } from "@/components/PasswordResetForms";
import { asLang } from "@/lib/i18n";
import { authMeta } from "@/lib/i18n-meta";
import { getT, routeLang } from "@/lib/i18n-server";

export const instant = false;

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ token?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return { ...authMeta(lang, "/reset-password", getT(lang)("Choose a new password")), referrer: "no-referrer" };
}

export default function ResetPasswordPage(props: Props) {
  return (
    <Suspense>
      <Reset {...props} />
    </Suspense>
  );
}

async function Reset({ params, searchParams }: Props) {
  const t = getT(await routeLang(params));
  const token = String((await searchParams).token ?? "").slice(0, 200);
  return (
    <AuthGate need="signed-out" allowPending>
      <CenteredAuth>
        {token ? (
          <ResetPasswordForm token={token} />
        ) : (
          <>
            <h1 className="mb-2 text-[30px]">{t("This link doesn’t work")}</h1>
            <p className="text-[15px] text-muted">{t("Reset links can only be used once and expire after 30 minutes. Ask for a new one.")}</p>
          </>
        )}
      </CenteredAuth>
    </AuthGate>
  );
}
