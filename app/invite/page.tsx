"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CenteredAuth } from "@/components/CenteredAuth";
import { useT } from "@/components/marketing/LangProvider";
import { Loading } from "@/components/Loading";
import { darkButton, primaryButton } from "@/components/styles";
import { api, request } from "@/lib/api-client";
import { toast } from "@/lib/toast";
import type { InvitePreview, Me } from "@/lib/types";

/** Where a pending invitation waits (in sessionStorage) while the person signs in or creates an account. */
const PENDING_INVITE = "verbvo-invite";

export default function InvitePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Invitation />
    </Suspense>
  );
}

function Invitation() {
  const t = useT();
  const router = useRouter();
  const token = (useSearchParams().get("token") ?? "").slice(0, 200);
  const [invite, setInvite] = useState<InvitePreview>();
  const [failure, setFailure] = useState("");
  const problem = token ? (failure ? t(failure) : "") : t("This invitation link is incomplete. Open the link from the email again.");
  // undefined while we find out, null when nobody is signed in.
  const [me, setMe] = useState<Me | null | undefined>();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!token) return;
    api<InvitePreview>("team/invitation/preview", { token }).then(({ data, error }) => (data ? setInvite(data) : setFailure(error)));
    request<Me>("GET", "me").then(({ data }) => setMe(data ?? null));
  }, [token]);

  async function accept() {
    setPending(true);
    const { data, error } = await api<{ projectId: string | null }>("team/invitation/accept", { token });
    if (error || !data) {
      setPending(false);
      return void toast.error(t("Couldn’t accept the invitation"), t(error));
    }
    sessionStorage.removeItem(PENDING_INVITE);
    toast.success(t("You’re on the team"), t("You can now work on {workspace}.", { workspace: invite?.workspace ?? "" }));
    router.replace(data.projectId ? `/dashboard/projects/${data.projectId}` : "/dashboard");
  }

  if (problem) {
    return (
      <CenteredAuth>
        <h1 className="text-[28px]">{t("Invitation unavailable")}</h1>
        <p role="alert" className="mt-3 text-[15px] leading-normal text-muted">
          {problem}
        </p>
      </CenteredAuth>
    );
  }
  if (!invite || me === undefined) return <Loading />;

  const wrongAccount = !!me && me.user.email.toLowerCase() !== invite.email;

  return (
    <CenteredAuth>
      <p className="mb-2 text-sm font-semibold text-gold-deep">{t("{inviter} invited you", { inviter: invite.inviter })}</p>
      <h1 className="text-[28px]">{t("Join {workspace}", { workspace: invite.workspace })}</h1>
      <dl className="my-6 divide-y divide-line rounded-xl bg-paper px-4 text-sm">
        {[
          [t("Your role"), t(invite.role[0].toUpperCase() + invite.role.slice(1))],
          [t("Languages"), invite.languages],
          [t("What you can do"), invite.can],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-3">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      {me && !wrongAccount && (
        <button type="button" onClick={accept} disabled={pending} className={`${primaryButton} w-full`}>
          {pending ? t("Joining…") : t("Accept invitation")}
        </button>
      )}
      {wrongAccount && (
        <p role="alert" className="rounded-[10px] bg-warn-tint px-4 py-3 text-sm leading-normal text-warn">
          {t("This invitation is for {email}, but you’re signed in as {current}. Sign out, then open the link again.", { email: invite.email, current: me.user.email })}
        </p>
      )}
      {!me && (
        <>
          <p className="mb-4 text-sm leading-normal text-body">
            {t("Use {email} to sign in or create your free account. We’ll bring you back here.", { email: invite.email })}
          </p>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Link href="/signup" onClick={() => sessionStorage.setItem(PENDING_INVITE, token)} className={`${primaryButton} flex-1`}>
              {t("Create account")}
            </Link>
            <Link href="/login" onClick={() => sessionStorage.setItem(PENDING_INVITE, token)} className={`${darkButton} flex-1`}>
              {t("Sign in")}
            </Link>
          </div>
        </>
      )}
    </CenteredAuth>
  );
}
