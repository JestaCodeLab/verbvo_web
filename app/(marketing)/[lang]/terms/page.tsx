import type { Metadata } from "next";
import { MLink } from "@/components/marketing/MLink";
import { LegalDoc, type LegalSection } from "@/components/marketing/LegalDoc";
import { asLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/i18n-meta";
import { getT, routeLang } from "@/lib/i18n-server";

export const instant = false;

type Props = { params: Promise<{ lang: string }> };

/** Keep in step with TERMS_VERSION in the API (api/src/config/index.js), which is saved when someone agrees at sign-up. */
export const TERMS_UPDATED = "17 December 2026";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return pageMeta(lang, "/terms", `${getT(lang)("Terms of Service")} · Verbvo`);
}

const SECTIONS: LegalSection[] = [
  {
    id: "agreement",
    title: "Agreeing to these terms",
    body: (
      <>
        <p>These Terms of Service (the “Terms”) are the agreement between you and Verbvo (“we”, “us”) for the Verbvo website, dashboard, API, JavaScript SDK, script tag and WordPress plugin (together, the “Service”).</p>
        <p>By creating an account, or by using the Service, you agree to these Terms and to our <MLink href="/privacy">Privacy Policy</MLink>. If you use Verbvo for a company or other organisation, you confirm you can accept these Terms for it. If you don’t agree, don’t use the Service.</p>
        <p>You must be at least 18 years old, or the age of majority where you live if that is higher.</p>
      </>
    ),
  },
  {
    id: "service",
    title: "What Verbvo does",
    body: (
      <>
        <p>Verbvo translates text from your website or app into other languages using artificial intelligence, stores the translations, lets you review, edit and approve them, and serves them back to your visitors through our plugin, SDK, script tag or API.</p>
        <p>We may improve, change or remove features. When a change would significantly reduce what a paid plan includes, we will tell you in advance.</p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <>
        <p>You are responsible for your account: for keeping your password, your authenticator app and your API keys secret, and for everything done with them. Keep API keys on your server and never put one in browser code. Tell us straight away at <a href="mailto:support@verbvo.com">support@verbvo.com</a> if you think someone else has access.</p>
        <p>Give us accurate information and keep it up to date. Anyone you invite to your team acts under your account, and you are responsible for what they do.</p>
      </>
    ),
  },
  {
    id: "content",
    title: "Your content and the translations",
    body: (
      <>
        <p>“Your content” is the text and other material you send to the Service, and the translations we produce from it.</p>
        <ul>
          <li>You keep all rights in your content. You give us a licence to store, process and display it, and to send it to our service providers, only as needed to run the Service for you.</li>
          <li>You promise that you have the right to send your content to us for translation, and that it doesn’t break the law or anyone’s rights.</li>
          <li>Translations are produced by AI and can contain mistakes. You are responsible for reviewing them. This matters most for legal, medical, financial, safety and other sensitive text, where a person who speaks the language should check it.</li>
          <li>We don’t use your content to train AI models, and we ask the AI provider we use not to do so either.</li>
          <li>Your translations are yours to use on your own sites and apps. Don’t resell the Service itself.</li>
        </ul>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: (
      <>
        <p>Don’t use the Service to:</p>
        <ul>
          <li>break the law, or send content that is unlawful, defamatory, harassing, hateful or that exploits children;</li>
          <li>send malware, or attack, probe or overload the Service or anyone else’s systems;</li>
          <li>get around plan limits, share or sell API keys, or use the Service in a way that puts unreasonable load on it;</li>
          <li>reverse engineer the Service, or use it to build a competing translation product;</li>
          <li>point our site scan at systems you aren’t allowed to scan.</li>
        </ul>
        <p>We may suspend or limit an account that does, and we will try to tell you first when it is safe to do so.</p>
      </>
    ),
  },
  {
    id: "plans-payment",
    title: "Plans, payment and renewal",
    body: (
      <>
        <p>Each website you add has its own plan. The Free plan costs nothing and has a fixed word allowance. Paid plans give you more translated words. Current prices and allowances are on our <MLink href="/pricing">pricing page</MLink>. Prices are shown in US dollars.</p>
        <ul>
          <li><b>Payment.</b> Payments are taken by card through Paystack. We never see or store your full card details. Where Paystack charges in another currency, the amount is converted from the dollar price at the rate shown at checkout.</li>
          <li><b>Automatic renewal.</b> Paid plans renew automatically each month or year, using the card you paid with, until you cancel. Switching to a different plan starts a new billing period on the day you switch.</li>
          <li><b>Failed payments.</b> If a renewal fails we will email you. Your plan keeps working until the end of the period you paid for, plus a short grace period. After that the website goes back to having no plan: translations already live keep working, but new text waits for room.</li>
          <li><b>Cancelling.</b> You can cancel in Settings → Billing at any time. The plan then stays active until the end of the period you have paid for and won’t renew.</li>
          <li><b>Refunds.</b> Payments are not refundable except where the law says otherwise, or where we have made a mistake. Contact us if you think we charged you in error.</li>
          <li><b>Word allowance.</b> A plan’s words count the translated text you currently use, once for each language. Text nobody has asked for in 90 days stops counting. On a paid plan, when you remove a language or a deleted page, its translations, including your edits, are permanently deleted 30 days later and stop counting. If you reach your allowance, translations already live keep working and new text waits for room.</li>
          <li><b>Price changes.</b> We may change prices. We will give you notice, and a change applies from your next renewal.</li>
        </ul>
      </>
    ),
  },
  {
    id: "availability",
    title: "Availability and support",
    body: (
      <>
        <p>We work to keep the Service available, but we don’t promise it will always be uninterrupted or error free. If our Service can’t be reached, your site shows your original text, so it keeps working. We may carry out maintenance. Support is by email at <a href="mailto:support@verbvo.com">support@verbvo.com</a>.</p>
      </>
    ),
  },
  {
    id: "third-parties",
    title: "Third-party services",
    body: (
      <>
        <p>The Service works with other companies’ services, including an AI provider that produces the translations, Paystack for payments, and your own website platform (for example WordPress). Their own terms apply to your use of them, and we aren’t responsible for them.</p>
      </>
    ),
  },
  {
    id: "ip",
    title: "Our rights",
    body: (
      <>
        <p>We own the Service, including the software, design, name and logo. These Terms don’t give you any rights in them, other than the right to use the Service as described here. The WordPress plugin is licensed under the licence that comes with it.</p>
        <p>If you send us feedback or ideas, we may use them without owing you anything.</p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Warranties and liability",
    body: (
      <>
        <p>The Service is provided “as is” and “as available”. To the extent the law allows, we don’t give any warranty that the Service or its translations will be accurate, complete, uninterrupted or suitable for a particular purpose.</p>
        <p>To the extent the law allows, we aren’t liable for indirect or consequential losses, lost profits, lost revenue or lost data, or for harm caused by a translation you published without checking it. Our total liability for any claim relating to the Service is limited to the amount you paid us in the 12 months before the claim arose. Nothing in these Terms limits liability that the law doesn’t allow to be limited.</p>
        <p>You agree to protect us against claims made by others because of your content or your use of the Service in breach of these Terms.</p>
      </>
    ),
  },
  {
    id: "ending",
    title: "Ending the agreement",
    body: (
      <>
        <p>You can stop using the Service and delete your account at any time in Settings → Profile. Deleting your account cancels your subscriptions and deletes your websites, translations, API keys and team. We keep payment records for as long as accounting and tax rules require.</p>
        <p>We may suspend or end your account if you break these Terms, if you don’t pay, or if the law requires it. Sections that by their nature should continue (such as payment owed, liability and the law that applies) continue after the agreement ends.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <>
        <p>We may update these Terms. We will post the new version here with a new “last updated” date, and for important changes we will also email you or show a notice in the dashboard. If you keep using the Service after a change takes effect, you accept it. If you don’t agree, you can delete your account.</p>
      </>
    ),
  },
  {
    id: "law",
    title: "Law and contact",
    body: (
      <>
        <p>These Terms are governed by the laws of the Republic of Ghana, and the courts of Ghana can hear disputes about them, except where the law of the place you live gives you rights that can’t be waived.</p>
        <p>Questions about these Terms: <a href="mailto:support@verbvo.com">support@verbvo.com</a>.</p>
      </>
    ),
  },
];

export default async function TermsPage({ params }: Props) {
  const t = getT(await routeLang(params));
  return (
    <LegalDoc
      eyebrow={t("Legal")}
      title={t("Terms of Service")}
      updated={TERMS_UPDATED}
      intro={<p>Please read these terms carefully. They explain what you can expect from Verbvo and what we expect from you. The English version is the one that applies.</p>}
      sections={SECTIONS}
      other={{ href: "/privacy", label: t("Privacy Policy") }}
    />
  );
}
