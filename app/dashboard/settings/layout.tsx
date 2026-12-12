import { PageHeader } from "@/components/app/ui";
import { SettingsTabs } from "@/components/app/SettingsTabs";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageHeader title="Settings" text="Manage your account, your team, your API keys and your plan." />
      <SettingsTabs />
      {children}
    </>
  );
}
