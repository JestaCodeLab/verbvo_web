"use client";

import Link from "next/link";
import { useLocalePath } from "@/components/marketing/LangProvider";

/** A link that stays in the visitor's language on the marketing pages. Other links (sign-in…) pass through. */
export function MLink({ href, ...props }: React.ComponentProps<typeof Link> & { href: string }) {
  const to = useLocalePath();
  return <Link href={to(href)} {...props} />;
}
