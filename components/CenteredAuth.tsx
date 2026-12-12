import Link from "next/link";
import { AuthFooter } from "./AuthFooter";
import { Bubble } from "./Bubble";
import { Logo } from "./Logo";

/** Plain page with one card, for the password reset screens. */
export function CenteredAuth({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden bg-paper">
      <Bubble size={460} className="absolute -bottom-[190px] -left-[170px]" />
      <Bubble
        solid
        size={120}
        className="absolute top-[150px] right-[120px] max-lg:hidden"
      />
      <Bubble
        size={56}
        className="absolute top-[300px] right-[90px] max-lg:hidden"
      />
      <header className="relative flex flex-wrap items-center justify-between gap-4 px-6 py-6 sm:px-10">
        <Logo />
        <span className="text-sm text-muted">
          New to Verbvo?{" "}
          <Link href="/signup" className="font-semibold text-gold-deep">
            Create an account
          </Link>
        </span>
      </header>
      <main className="relative flex flex-1 items-start justify-center px-5 pt-6 pb-10 sm:items-center">
        <div className="w-full max-w-[420px] rounded-[20px] border border-line bg-white p-8 shadow-[0_24px_60px_-32px_rgba(14,17,22,0.25)] sm:p-10">
          {children}
          <p className="mt-7 text-center text-sm">
            <Link href="/login" className="font-semibold text-gold-deep">
              ← Back to sign in
            </Link>
          </p>
        </div>
      </main>
      <AuthFooter />
    </div>
  );
}
