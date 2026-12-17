import type { Metadata } from "next";
import { LegalDoc, type LegalSection } from "@/components/marketing/LegalDoc";
import { asLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/i18n-meta";
import { getT, routeLang } from "@/lib/i18n-server";

export const instant = false;

type Props = { params: Promise<{ lang: string }> };

const UPDATED = "17 December 2026";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return pageMeta(lang, "/privacy", `${getT(lang)("Privacy Policy")} · Verbvo`);
}

const SECTIONS: LegalSection[] = [
  {
    id: "who",
    title: "Who we are",
    body: (
      <>
        <p>Verbvo (“we”, “us”) provides an AI website translation service. We decide how and why the personal information described here is used, so we are the “controller” of it. For the text your own visitors see on your website, you decide what is translated and we act on your instructions, as your “processor”.</p>
        <p>Contact us about privacy at <a href="mailto:support@verbvo.com">support@verbvo.com</a>.</p>
      </>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <p><b>Account details.</b> Your name, email address, language choice, and your password (kept only as a hash, never in readable form). If you turn on an authenticator app, we store what is needed to check its codes, and hashed backup codes.</p>
        <p><b>Sign-in and security information.</b> When you sign in we keep your IP address and a fingerprint of your browser (a hash, plus a device label such as “Chrome on Mac”) with your session, so we can tie a session to your device, show you where you’re signed in, and spot misuse. We also record when you last used your account and when you agreed to our Terms.</p>
        <p><b>Your websites and content.</b> The website address you give us, your languages and settings, the pages we find or you report, and the text you send for translation along with the translations we produce, your edits and approvals. If you use the site scan, we read the public pages of your own website and keep the title, description and text we find on them.</p>
        <p><b>API keys.</b> We keep your keys in a form that lets us check them, and we show you the end of each one so you can tell them apart.</p>
        <p><b>Payments.</b> Cards are handled by Paystack. We never see or store your card number. We keep a record of each payment (the plan, amount, date, reference and payment channel), your Paystack customer and subscription codes, and a receipt number.</p>
        <p><b>Usage.</b> How much text is translated and how many requests are made, so we can apply plan limits, and technical logs such as request times and errors.</p>
        <p><b>Messages.</b> What you send us through the contact form or by email.</p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use it",
    body: (
      <>
        <ul>
          <li>To provide the Service: translate your text, store and serve translations, and run your account, team and plan.</li>
          <li>To take payment, renew your plan and send receipts, and to tell you when a payment fails.</li>
          <li>To keep the Service secure: sign-in checks, fraud and abuse prevention, and rate limits.</li>
          <li>To email you what you need to know: verification and sign-in codes, password resets, invitations, receipts, usage warnings and important service changes. We don’t send marketing email without your consent.</li>
          <li>To support you, to fix problems, and to improve the Service.</li>
          <li>To meet legal and accounting duties.</li>
        </ul>
        <p>Where the law requires a legal basis, it is: performing our contract with you; our legitimate interests in running and securing the Service; meeting legal duties; and your consent where we ask for it.</p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <p>We don’t sell your personal information. We share it only with companies that help us run the Service, and only what they need:</p>
        <ul>
          <li><b>Anthropic</b>, the AI provider that produces the translations. The text you send for translation goes to it. We ask it not to use that text to train its models.</li>
          <li><b>Paystack</b>, which takes card payments and manages subscriptions.</li>
          <li><b>Resend</b>, which sends our emails.</li>
          <li><b>MongoDB Atlas</b>, where our database is hosted, and our application hosting providers.</li>
        </ul>
        <p>We may also disclose information if the law requires it, to protect our rights or the safety of others, or as part of a sale or merger of the business (we would tell you first).</p>
        <p>Our providers may process information outside your country, including in Europe and the United States. We use providers that protect it to a suitable standard.</p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and similar storage",
    body: (
      <>
        <p>We use only what the Service needs to work:</p>
        <ul>
          <li><b>Sign-in cookies</b> keep you signed in. They are secure, can’t be read by scripts on the page, and end when you close your browser or sign out.</li>
          <li><b>Preference storage</b> remembers your language and light or dark theme, and keeps the inactivity timer in step between tabs.</li>
        </ul>
        <p>We don’t use advertising or tracking cookies. If that changes we will update this policy and ask for consent where the law requires it.</p>
        <p>The script tag we give you to put on your own website doesn’t set cookies of its own, and you are responsible for the notices your visitors need on your website.</p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <>
        <ul>
          <li>Your account, websites, translations and API keys are kept until you delete them or your account. Deleting your account removes them, along with your team and sessions.</li>
          <li>Sessions end after a period of inactivity or at their time limit, and expired sessions are removed.</li>
          <li>Payment records are kept as long as accounting and tax rules require, even after an account is deleted.</li>
          <li>Backups and logs that contain personal information are removed on a routine cycle.</li>
        </ul>
      </>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <>
        <p>We protect your information with encrypted connections, hashed passwords, hashed and encrypted API keys, short-lived sign-in tokens tied to your device, inactivity sign-out, optional two-step sign-in with an authenticator app, rate limiting and access controls. No system is perfectly secure, so please use a strong, unique password and turn on two-step sign-in. If a breach affects you we will tell you as the law requires.</p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your choices and rights",
    body: (
      <>
        <p>You can see and change your name, email and password in Settings → Profile, export your translations from the Translations page, and delete your account in Settings → Profile.</p>
        <p>Depending on where you live, including under Ghana’s Data Protection Act and the GDPR, you may also have the right to access the personal information we hold about you, have it corrected or deleted, object to or restrict some uses, receive a copy in a portable format, withdraw consent, and complain to your data protection authority (in Ghana, the Data Protection Commission). To use any of these rights, email <a href="mailto:support@verbvo.com">support@verbvo.com</a>. We may need to confirm it is you first.</p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <>
        <p>The Service is for people aged 18 and over. We don’t knowingly collect information from children. If you think a child has given us information, tell us and we will delete it.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <>
        <p>We may update this policy. We will post the new version here with a new “last updated” date and, for important changes, tell you by email or in the dashboard.</p>
      </>
    ),
  },
];

export default async function PrivacyPage({ params }: Props) {
  const t = getT(await routeLang(params));
  return (
    <LegalDoc
      eyebrow={t("Legal")}
      title={t("Privacy Policy")}
      updated={UPDATED}
      intro={<p>This policy explains what personal information Verbvo collects, why, who we share it with, and the choices you have. We keep it plain on purpose. The English version is the one that applies.</p>}
      sections={SECTIONS}
      other={{ href: "/terms", label: t("Terms of Service") }}
    />
  );
}
