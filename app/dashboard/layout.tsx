"use client";

import { Suspense } from "react";
import { AppShell } from "@/components/app/AppShell";
import { Loading } from "@/components/Loading";
import { useMe } from "@/lib/hooks";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const { data: me, error } = useMe();
  if (!me) return error && error.status !== 401 ? <p role="alert" className="p-10 text-center text-sm text-body">{error.message}</p> : <Loading />;

  return (
    <AppShell
      user={{ name: me.user.name, email: me.user.email, isAdmin: me.user.role === "admin" }}
      plan={{ name: me.plan.name, words: me.plan.words, canAddProject: me.canAddProject }}
      used={me.used}
      projects={me.projects}
    >
      {children}
    </AppShell>
  );
}
