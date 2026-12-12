import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { AuthScreen } from "@/components/AuthScreen";

export const metadata: Metadata = { title: "Create your account" };

export default function SignupPage() {
  return (
    <AuthScreen
      title="Reach new markets, fast."
      text="Start free with 1 language and 2,000 words a month. Upgrade to add more languages whenever you’re ready."
      points={["REST API and JavaScript SDK", "Edit and approve every translation", "Text is translated once, then reused"]}
      heading="Create your account"
      switchText="Already have one?"
      switchHref="/login"
      switchLabel="Sign in"
    >
      <AuthForm mode="signup" />
    </AuthScreen>
  );
}
