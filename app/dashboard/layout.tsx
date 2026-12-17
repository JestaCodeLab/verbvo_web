"use client";

import { ServiceDown } from "@/components/ServiceDown";
import { useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import { AppLangProvider } from "@/components/app/AppLang";
import { AppShell } from "@/components/app/AppShell";
import { SessionGuard } from "@/components/app/SessionGuard";
import { Loading } from "@/components/Loading";
import { useMe } from "@/lib/hooks";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppLangProvider>
      <Suspense fallback={<Loading />}>
        <Shell>{children}</Shell>
      </Suspense>
    </AppLangProvider>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: me, error, mutate } = useMe();
  // The account opens once a website has a plan: Free, or a paid plan that went through. Someone still in the setup
  // wizard (a paid plan chosen but not paid for) goes back to it.
  const setUpWebsites = me?.projects.length ?? 1;
  useEffect(() => {
    if (me && setUpWebsites === 0) router.replace("/welcome");
  }, [me, setUpWebsites, router]);
  if (!me || setUpWebsites === 0) {
    // Can't reach the API (or it's failing): a proper screen that retries by itself. Any other kind of error is a short message.
    if (error && error.status !== 401) return error.status === 0 || error.status >= 500 ? <ServiceDown onRetry={() => mutate()} /> : <p role="alert" className="p-10 text-center text-sm text-body">{error.message}</p>;
    // The page starts loading its own data now, hidden, while the account details arrive. Otherwise the two requests would run
    // one after the other (account, then page), which is what made every screen slow to open. The data lands in the shared cache.
    return (
      <>
        <Loading />
        <div hidden aria-hidden="true">
          {children}
        </div>
      </>
    );
  }

  return (
    <AppShell
      user={{ name: me.user.name, email: me.user.email, isAdmin: me.user.role === "admin" }}
      projects={me.projects}
    >
      {children}
      <SessionGuard />
    </AppShell>
  );
}
