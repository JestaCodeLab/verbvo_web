import type { Metadata } from "next";
import { Suspense } from "react";
import { CenteredAuth } from "@/components/CenteredAuth";
import { ResetPasswordForm } from "@/components/PasswordResetForms";

export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer" };

export default function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return (
    <Suspense>
      <Reset searchParams={searchParams} />
    </Suspense>
  );
}

async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const token = String((await searchParams).token ?? "").slice(0, 200);
  return (
    <CenteredAuth>
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <>
          <h1 className="mb-2 text-[30px]">This link doesn’t work</h1>
          <p className="text-[15px] text-muted">Reset links can only be used once and expire after 30 minutes. Ask for a new one.</p>
        </>
      )}
    </CenteredAuth>
  );
}
