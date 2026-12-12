import type { Metadata } from "next";
import { CenteredAuth } from "@/components/CenteredAuth";
import { ForgotPasswordForm } from "@/components/PasswordResetForms";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <CenteredAuth>
      <ForgotPasswordForm />
    </CenteredAuth>
  );
}
