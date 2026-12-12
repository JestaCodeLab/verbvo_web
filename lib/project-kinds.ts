/** Safe to import from browser code (lib/data.ts pulls in the database). */
export type ProjectKind = "wordpress" | "website" | "app";
export const PROJECT_KINDS: Record<ProjectKind, string> = { wordpress: "WordPress", website: "Website (script tag)", app: "App (SDK)" };
