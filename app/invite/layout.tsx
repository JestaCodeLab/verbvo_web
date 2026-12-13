import { AppLangPage } from "@/components/app/AppLangCorner";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AppLangPage corner={false}>{children}</AppLangPage>;
}
