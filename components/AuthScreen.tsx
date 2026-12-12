import Link from "next/link";
import { AuthAside } from "./AuthAside";
import { AuthFooter } from "./AuthFooter";
import { Bubble } from "./Bubble";
import { Logo } from "./Logo";
import { textLink } from "./styles";

type Props = React.ComponentProps<typeof AuthAside> & {
  heading: string;
  switchText: string;
  switchHref: string;
  switchLabel: string;
  children: React.ReactNode;
};

export function AuthScreen({
  heading,
  switchText,
  switchHref,
  switchLabel,
  children,
  ...aside
}: Props) {
  return (
    <>
      <AuthAside {...aside} />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex flex-1 items-center justify-center px-5 py-12">
          <div className="w-full max-w-[420px]">
            <div className="mb-10 lg:hidden">
              <Logo />
            </div>
            <Bubble size={40} className="mb-5 block" />
            <h1 className="text-[34px]">{heading}</h1>
            <p className="mt-2 mb-7 text-[15px] text-muted">
              {switchText}{" "}
              <Link href={switchHref} className={textLink}>
                {switchLabel}
              </Link>
            </p>
            {children}
          </div>
        </main>
        <AuthFooter />
      </div>
    </>
  );
}
