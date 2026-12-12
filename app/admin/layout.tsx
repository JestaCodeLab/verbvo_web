import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SignOutButton } from "@/components/SignOutButton";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-line">
        <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="rounded-full bg-gold-tint px-2.5 py-1 text-xs font-semibold text-gold-deep">Admin</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/dashboard" className="text-sm text-muted hover:text-ink">
              Dashboard
            </Link>
            <SignOutButton />
          </div>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10">{children}</main>
    </>
  );
}
