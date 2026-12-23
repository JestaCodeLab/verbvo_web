"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { SessionGuard } from "@/components/app/SessionGuard";
import { Loading } from "@/components/Loading";
import { SetupWizard } from "@/components/SetupWizard";
import { useMe } from "@/lib/hooks";

export default function WelcomePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Welcome />
    </Suspense>
  );
}

function Welcome() {
  const router = useRouter();
  const query = useSearchParams();
  const paid = !!query.get("paid");
  const failed = !!query.get("failed");
  const project = (query.get("project") ?? "").slice(0, 40);
  // "?new=1" is someone with websites adding another. Coming back from Paystack carries on where they were.
  const adding = !!query.get("new") || paid || failed;
  const { data: me } = useMe();
  // Someone who came here from an invitation goes back to accept it before setting anything up.
  const pendingInvite = typeof window === "undefined" ? null : sessionStorage.getItem("verbvo-invite");
  // Someone with a website who didn't ask for a new one has been through setup.
  const done = !!me && me.projects.length > 0 && !adding;
  useEffect(() => {
    if (me && pendingInvite) router.replace(`/invite?token=${encodeURIComponent(pendingInvite)}`);
    else if (done) router.replace("/dashboard");
  }, [me, pendingInvite, done, router]);
  if (!me || done || pendingInvite) return <Loading />;

  const owned = me.projects.filter((p) => p.role === "owner");
  return (
    <>
      <SetupWizard
        user={{ name: me.user.name, email: me.user.email, twoStepApp: me.user.twoStepApp }}
        hasWebsites={owned.length > 0}
        canCancel={me.projects.length > 0}
        freeTaken={owned.some((p) => p.plan.id === "free")}
        returned={project && (paid || failed) ? { projectId: project, paid } : undefined}
        pending={adding ? null : me.pendingProject}
        paymentsReady={me.paymentsReady}
      />
      <SessionGuard />
    </>
  );
}
