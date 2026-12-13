import type { T } from "@/lib/i18n";

/** The panel beside the sign-up screens, and the one beside the sign-in screens. */
export const signupAside = (t: T) => ({
  title: t("Reach new markets, fast."),
  text: t("Start free with every language and 2,000 words. Upgrade whenever you need more room."),
  points: [t("REST API and JavaScript SDK"), t("Edit and approve every translation"), t("Text is translated once, then reused")],
});

export const loginAside = (t: T) => ({
  title: t("Welcome back."),
  text: t("Pick up where you left off: review translations, add languages and see what’s live in every market."),
  points: [t("Review AI translations in context"), t("Add languages as you grow"), t("Track words, visits and SEO in one place")],
});
