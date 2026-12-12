import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { AuthScreen } from "@/components/AuthScreen";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthScreen
      title="Welcome back."
      text="Pick up where you left off: review translations, add languages and see what’s live in every market."
      points={["Review AI translations in context", "Add languages as you grow", "Track words, visits and SEO in one place"]}
      heading="Sign in"
      switchText="New to Verbvo?"
      switchHref="/signup"
      switchLabel="Create an account"
    >
      <AuthForm mode="login" />
    </AuthScreen>
  );
}
