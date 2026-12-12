/**
 * Prices in US dollars. Annual is twelve months less 15%.
 * `words` is per month across all languages; `languages` is how many a project can translate into.
 * Keep web/lib/plans.ts in step with this file.
 */
export const PLANS = {
  free: { name: "Free", monthly: 0, yearly: 0, words: 2_000, languages: 1, projects: 1, members: 1 },
  starter: { name: "Starter", monthly: 15, yearly: 153, words: 10_000, languages: 1, projects: 1, members: 2 },
  business: { name: "Business", monthly: 30, yearly: 306, words: 50_000, languages: 3, projects: 3, members: 5 },
  pro: { name: "Pro", monthly: 80, yearly: 816, words: 200_000, languages: 5, projects: 10, members: 10 },
  /** Priced and sized per customer through sales; these are the floor. */
  enterprise: { name: "Enterprise", monthly: 0, yearly: 0, words: 1_000_000, languages: Infinity, projects: Infinity, members: Infinity },
} as const;

export type PlanId = keyof typeof PLANS;

/** The plans with a public price, cheapest first. Enterprise is arranged with sales. */
export const PRICED_PLANS = ["free", "starter", "business", "pro"] as const satisfies readonly PlanId[];

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
export const plural = (n: number, word: string) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;
