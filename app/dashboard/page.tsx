"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loading } from "@/components/Loading";
import { useMe } from "@/lib/hooks";

/** Sends people to their first project, or to setup if they have none. */
export default function DashboardPage() {
  const router = useRouter();
  const { data: me } = useMe();
  useEffect(() => {
    const pending = typeof window === "undefined" ? null : sessionStorage.getItem("verbvo-invite");
    if (me && pending) router.replace(`/invite?token=${encodeURIComponent(pending)}`);
    else if (me) router.replace(me.projects[0] ? `/dashboard/projects/${me.projects[0].id}` : "/welcome");
  }, [me, router]);
  return <Loading />;
}
