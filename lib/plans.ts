/**
 * Prices in US dollars. Annual is twelve months less 15%.
 * A plan covers one website. `words` is how much translated text that website can have at one time, counted once for
 * every language. It does not renew. Every plan includes every language.
 * Keep api/src/config/plans.js in step with this file.
 */
export const PLANS = {
  free: { name: "Free", monthly: 0, yearly: 0, words: 2_000, members: 1 },
  starter: { name: "Starter", monthly: 15, yearly: 153, words: 40_000, members: 2 },
  business: { name: "Business", monthly: 30, yearly: 306, words: 100_000, members: 5 },
  pro: { name: "Pro", monthly: 80, yearly: 816, words: 350_000, members: 10 },
  /** Priced and sized per customer through sales; these are the floor. */
  enterprise: { name: "Enterprise", monthly: 0, yearly: 0, words: 1_000_000, members: Infinity },
} as const;

export type PlanId = keyof typeof PLANS;

/** The plans with a public price, cheapest first. Enterprise is arranged with sales. */
export const PRICED_PLANS = ["free", "starter", "business", "pro"] as const satisfies readonly PlanId[];

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
export const plural = (n: number, word: string) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;
