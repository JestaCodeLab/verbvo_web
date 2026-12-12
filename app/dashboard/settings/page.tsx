"use client";

import { Loadable } from "@/components/app/Loadable";
import { ProfileForms } from "@/components/app/ProfileForms";
import { useApi, useMe } from "@/lib/hooks";
import type { SessionList } from "@/lib/types";

export default function ProfilePage() {
  const { data: me } = useMe();
  const sessions = useApi<SessionList>("auth/sessions", { revalidateOnFocus: true });
  return (
    <Loadable swr={sessions}>
      {({ sessions: list }) => me && <ProfileForms name={me.user.name} email={me.user.email} twoStepApp={me.user.twoStepApp} sessions={list} />}
    </Loadable>
  );
}
