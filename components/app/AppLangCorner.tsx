"use client";

import { AppLangProvider } from "@/components/app/AppLang";
import { LanguageSwitcher } from "@/components/marketing/LanguageSwitcher";

/** For the pages with no sidebar (setup, invitations, payment return): the app's language, and a switcher in the corner. */
export function AppLangPage({ children, corner = true }: { children: React.ReactNode; corner?: boolean }) {
  return (
    <AppLangProvider>
      {corner && (
        <div className="absolute top-3 right-3 z-10 sm:top-5 sm:right-6">
          <LanguageSwitcher />
        </div>
      )}
      {children}
    </AppLangProvider>
  );
}
