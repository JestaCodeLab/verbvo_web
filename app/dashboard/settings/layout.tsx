"use client";

import { useT } from "@/components/marketing/LangProvider";
import { PageHeader } from "@/components/app/ui";
import { SettingsTabs } from "@/components/app/SettingsTabs";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const t = useT();
  return (
    <>
      <PageHeader title={t("Settings")} text={t("Manage your account, your team, your API keys and your plan.")} />
      <SettingsTabs />
      {children}
    </>
  );
}
