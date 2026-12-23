/** What the API sends. Keep in step with the API's routes. */
import type { LanguageCode } from "./languages";
import type { PlanId } from "./plans";
import type { ProjectKind } from "./project-kinds";

/** "none" is a website that hasn't chosen a plan yet. */
/** `members: null` means unlimited (JSON has no Infinity). */
export type PlanInfo = { id: PlanId | "none"; name: string; words: number; members: number | null };

export type Role = "admin" | "translator" | "viewer";

/** One of the person's websites, with its own plan and how much of it is used. */
export type MyProject = { id: string; name: string; setup: boolean; role: "owner" | Role; siteUrl: string | null; plan: PlanInfo; used: number; paidUntil: string | null; renewalFailed?: boolean };

export type Me = {
  user: { id: string; name: string; email: string; role: "user" | "admin"; twoStepApp: boolean };
  projects: MyProject[];
  /** A website started in the setup wizard and waiting on its first payment. */
  pendingProject: { id: string; kind: ProjectKind | null; siteUrl: string | null } | null;
  paymentsReady: boolean;
};

export type TranslationStatus = "ai" | "edited" | "approved";
export type LanguageStats = { total: number; ai: number; edited: number; approved: number };

/** How a site reached Verbvo: the WordPress plugin, the SDK or the REST API, with the version and when it last did. */
export type Connections = Partial<Record<"wordpress" | "sdk" | "script" | "api", { version: string | null; at: string }>>;

export type ProjectInfo = { id: string; name: string; kind: ProjectKind | null; siteUrl: string | null; sourceLang: LanguageCode; targetLangs: LanguageCode[]; languagesSet: boolean; connections: Connections };

export type Overview = {
  project: ProjectInfo;
  plan: PlanInfo;
  used: number;
  stats: Record<string, LanguageStats>;
  recent: { id: string; text: string; lang: LanguageCode; status: TranslationStatus; updatedAt: string }[];
};

export type TranslationRow = { id: string; source: string; text: string; status: TranslationStatus; updatedAt: string };
export type TranslationList = { lang: LanguageCode | null; total: number; page: number; perPage: number; counts: LanguageStats; rows: TranslationRow[] };

export type PluginInfo = { available: false } | { available: true; version: string; size: number; publishedAt: string; notes: string; fileName: string };
export type ApiKeyRow = { id: string; lastFour: string; createdAt: string; lastUsedAt: string | null; canCopy: boolean; connection: { type: "wordpress" | "sdk" | "script" | "api"; version: string | null } | null };
export type UnlockStatus = { unlocked: boolean; until: string | null; app: boolean };
export type KeyList = { projects: (ProjectInfo & { publicKey: string; keys: ApiKeyRow[] })[] };

export type Billing = {
  projects: { id: string; name: string; plan: PlanInfo; used: number; languages: number; subscription: { interval: "monthly" | "yearly"; periodEnd: string; cancelled: boolean; renewalFailedAt: string | null } | null }[];
  invoices: { id: string; number: string; site: string | null; plan: string; interval: string; amount: number; fee: number; currency: string; paidAt: string }[];
  paymentsReady: boolean;
  currency: string;
  feePercent: number;
};

export type SessionList = { sessions: { id: string; label: string; ip: string; createdAt: string; current: boolean }[] };

/** What each paid plan costs in the currency's smallest unit: its price, the payment processing fee added, and the total. */
/** `charge` is what the customer really pays, in `Prices.chargeCurrency`, when Paystack charges in a different currency than the prices. */
export type Quote = { price: number; fee: number; total: number; charge?: number };
export type Prices = { currency: string; chargeCurrency?: string; rate?: number; feePercent: number; plans: Record<string, { monthly: Quote; yearly: Quote }> };

export type TeamData = {
  plan: { name: string; seats: number | null };
  seatsUsed: number;
  /** Languages the owner's projects translate into. */
  languages: LanguageCode[];
  owner: { name: string; email: string; lastActiveAt: string | null };
  members: { id: string; name: string; email: string; role: Role; languages: LanguageCode[]; lastActiveAt: string | null }[];
  invites: { id: string; email: string; role: Role; languages: LanguageCode[]; expiresAt: string }[];
};

export type InvitePreview = { email: string; role: Role; languages: string; can: string; inviter: string; workspace: string; expiresAt: string };

export type SeoStatus = "ok" | "warn" | "bad" | "live";
export type SeoRuleId = "titles" | "slugs" | "hreflang" | "canonical" | "sitemaps" | "checks";

export type SeoOverview = {
  role: "owner" | Role;
  sourceLang: LanguageCode;
  settings: { enabled: boolean; rules: Record<SeoRuleId, boolean>; mode: "review" | "auto" };
  kpis: { ready: number; warn: number; bad: number; published: number; hreflangLinks: number; hreflangValid: boolean };
  pages: { id: string; path: string; isNew: boolean; at: string; status: SeoStatus; note: string; published: boolean; langs: { lang: LanguageCode; status: "ok" | "warn" | "bad" }[] }[];
  liveError: string | null;
  gone: { id: string; path: string }[];
  hasAccessLink: boolean;
  deletesRemoved: boolean;
};

export type SeoCheck = { id: string; label: string; pass: boolean; detail: string; mono?: boolean; fixable?: boolean; block?: boolean };
export type SeoReport = {
  role: "owner" | Role;
  sourceLang: LanguageCode;
  host: string;
  page: { id: string; path: string; title: string; createdAt: string; updatedAt: string; publishedAt: string | null };
  status: SeoStatus;
  health: "ok" | "warn" | "bad";
  passed: number;
  total: number;
  perLanguage: number;
  issues: { lang: LanguageCode; id: string; label: string; detail: string; fixable: boolean; block: boolean }[];
  missing: LanguageCode[];
  langs: { lang: LanguageCode; name: string; path: string; title: string; description: string; checks: SeoCheck[]; passed: number; total: number; status: "ok" | "warn" | "bad" }[];
  map: { code: string; url: string; canonical: string; returns: string; sitemap: string }[];
};

export type PagesOverview = {
  role: "owner" | Role;
  sourceLang: LanguageCode;
  targetLangs: LanguageCode[];
  policy: "ask" | "auto";
  showAi: boolean;
  pages: { id: string; title: string; path: string; words: number | null; langs: { lang: LanguageCode; pct: number }[]; seo: SeoStatus | "stopped" | null; stopped: boolean; updatedAt: string | null }[];
  inbox: { id: string; title: string; path: string; source: string; words: number | null; at: string }[];
  excluded: { id: string; title: string; path: string; why: string }[];
};

export type StringStatus = "ai" | "edited" | "approved" | "missing";
export type PageDetails = {
  role: "owner" | Role;
  sourceLang: LanguageCode;
  seoOn: boolean;
  page: { id: string; title: string; path: string; decision: "found" | "translate" | "excluded"; stopped: boolean; words: number | null; strings: number; updatedAt: string | null; publishedAt: string | null; host: string };
  cards: { lang: LanguageCode; name: string; slug: string | null; pct: number; missing: number; review: number; approved: number; edited: number }[];
  lang: LanguageCode | null;
  rows: { id: string | null; source: string; text: string; status: StringStatus }[];
  total: number;
  pageNumber: number;
  perPage: number;
  counts: { review: number; missing: number; all: number };
  events: { at: string; title: string; text: string }[];
};

export type NotificationItem = { id: string; tone: "dark" | "gold" | "success" | "danger" | "muted"; glyph: string; title: string; body: string; cta: string; href: string; at: string };

export type TranslationQueue = {
  status: "none" | "running" | "done" | "failed";
  error: string | null;
  items: { pageId: string; title: string; path: string; status: "waiting" | "translating" | "done" | "failed"; lang: string | null; langsDone: number; langsTotal: number }[];
};

export type ScanStatus = { status: "none" | "running" | "done" | "failed"; pages?: number; strings?: number; empty?: number; capped?: boolean; limit?: number | null; error?: string | null; startedAt?: string; finishedAt?: string | null };
