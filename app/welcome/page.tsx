"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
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
  const paid = !!useSearchParams().get("paid");
  const { data: me } = useMe();
  // Someone with a project has been through setup. (Coming back from paying, the project is made next.)
  // Someone who came here from an invitation goes back to accept it before setting anything up.
  const pendingInvite = typeof window === "undefined" ? null : sessionStorage.getItem("verbvo-invite");
  const done = !!me && me.projects.length > 0 && !paid;
  useEffect(() => {
    if (me && pendingInvite) router.replace(`/invite?token=${encodeURIComponent(pendingInvite)}`);
    else if (done) router.replace("/dashboard");
  }, [me, pendingInvite, done, router]);
  if (!me || done || pendingInvite) return <Loading />;

  return (
    <SetupWizard
      user={{ name: me.user.name, email: me.user.email, twoStepApp: me.user.twoStepApp }}
      plan={{ id: me.plan.id, name: me.plan.name, words: me.plan.words, languages: me.plan.languages ?? Infinity }}
      paid={paid}
      paymentsReady={me.paymentsReady}
    />
  );
}
