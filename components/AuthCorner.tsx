import { LanguageSwitcher } from "@/components/marketing/LanguageSwitcher";

/** The language choice in the top-right corner of a sign-in or sign-up screen. The parent must be `relative`. */
export function AuthCorner() {
  return (
    <div className="absolute top-3 right-3 z-10 sm:top-5 sm:right-6">
      <LanguageSwitcher bordered />
    </div>
  );
}
