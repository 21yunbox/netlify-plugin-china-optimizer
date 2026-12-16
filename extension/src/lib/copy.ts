// Every string the extension's screens show (copy-en.md A5.0–A5.3).
// Source of truth: 21cloudbox-astro research/drafts/netlify-plugin-relaunch/copy-en.md.
// Change the copy there first, then here. The deploy summary strings live in ../../../src/messages.js.

export type Status = "received" | "in_review" | "contacted" | "setup" | "live" | "closed";

export const CONTACT_URL = "https://www.21cloudbox.com/contact.html";
export const PRIVACY_URL = "https://www.21cloudbox.com/assets/privacy-policy.pdf";

// A5.1 Before getting started: the form
export const FORM = {
  cardTitle: "21YunBox China Optimizer",
  intro:
    "Run this site in mainland China without leaving Netlify. China asks for two things: an ICP filing to operate there, and in-country delivery to be fast. 21YunBox is a fully managed service: we run the ICP filing with your company or partner in China and deliver your site from inside the country. What already loads well stays on its direct path, and only slow, unstable or blocked resources go over our compliant network. Serving from inside China is what makes it fast, and it's also what requires the ICP filing.",
  originLabel: "Origin domain",
  originHelp: "The domain your visitors use today, like www.example.com.",
  emailLabel: "Contact email",
  emailPlaceholder: "you@company.com",
  emailHelp: "We'll send updates here, plus a link to follow progress in 21YunBox.",
  button: "Get started",
  goodToKnowTitle: "Good to know",
  goodToKnow: [
    "A person from our team reviews your site and replies within 24–48 hours.",
    "The ICP filing needs a company in mainland China: yours, or a Chinese distributor or partner you work with. We run the filing with that company.",
    "Plan for weeks, not days: the regulator alone has up to 20 working days once your documents are complete.",
    "If your site qualifies, you'll get a plan and a quote before anything starts. Your site keeps running on Netlify the whole time.",
  ],
  smallPrint:
    "No separate sign-up needed: we'll create a 21YunBox account for this email. By submitting, you agree that 21YunBox may contact you about this site.",
  privacy: "Privacy Policy",
  // When the domain is a .netlify.app address (a note appears under the field)
  freeSubdomainNote:
    "Your site needs its own domain for the ICP filing. You can still get started, and we'll go through it with you.",
  errDomain: "Enter a domain like www.example.com.",
  errEmail: "Enter an email address like you@company.com.",
  errUnreachable: "We couldn't send your request. Please try again in a minute. Nothing was submitted.",
} as const;

// A5.2 After getting started: the status view. {date}, {origin}, {email} are filled in.
export const STATUS = {
  badge: {
    received: "Request received · {date}",
    in_review: "In review · since {date}",
    contacted: "We've contacted you · {date}",
    setup: "ICP filing and setup in progress",
    live: "Live in mainland China · since {date}",
    closed: "Closed · {date}",
  } satisfies Record<Status, string>,
  // Main text. In the copy, origin and email are bold, and "contact us" is a link.
  mainText: {
    received:
      "A person from our team will review {origin} and reply to {email} within 24–48 hours of your request, to help set up the ICP filing so the site can operate in mainland China.",
    in_review: "Our compliance team is reviewing {origin}. We'll contact you at {email}.",
    contacted: "We've emailed {email} about the ICP filing and the Optimizer setup. Check your inbox.",
    setup: "We're working through the ICP filing and the Optimizer setup with your team.",
    live: "The 21YunBox Optimizer delivers {origin} to visitors in mainland China.",
    closed: "This request is closed. To start again, {contactUs}.",
  } satisfies Record<Status, string>,
  // When the request came from another team (no contact email to show), the deploy summary line
  // for that status stands in (copy-en.md A6), without the date the badge already shows.
  mainTextWithoutEmail: {
    received: "Our compliance team will review this site and contact you.",
    in_review: "Our compliance team is reviewing this site.",
    contacted: "We've contacted you about the ICP filing and the Optimizer setup. Check your inbox.",
    setup: "ICP filing and Optimizer setup in progress with your team.",
    live: "The 21YunBox Optimizer delivers this site in mainland China.",
    closed: "Closed. To start again, contact us.",
  } satisfies Record<Status, string>,
  secondLine: "We've emailed you a link to follow progress in 21YunBox.",
  nextStep:
    "Plan for weeks, not days: the ICP filing needs a company in mainland China (yours, or a Chinese distributor or partner you work with), and the regulator alone has up to 20 working days once your documents are complete. If your site qualifies, you'll get a plan and a quote before anything starts. Your site keeps running on Netlify throughout.",
  steps: [
    ["received", "Request received"],
    ["in_review", "In review"],
    ["contacted", "We've contacted you"],
    ["setup", "ICP filing and setup"],
    ["live", "Live in mainland China"],
  ] as ReadonlyArray<readonly [Status, string]>,
  footer: "Need to change the contact email? Reply to our confirmation email, or",
  contactUs: "contact us",
} as const;

// A5.0 Right after installing: the Get started guide; A5.3 later visits
export const GUIDE = {
  heading: "You're set up. Here's what happens next.",
  steps: [
    {
      title: "Get started from a project.",
      body: "Open the project's {China Optimizer} screen, check the origin domain, enter a contact email and select {Get started}. It takes about a minute.",
    },
    {
      title: "A person replies within 24–48 hours.",
      body: "We confirm by email right away, with a link to follow your progress in 21YunBox. No sign-up needed.",
    },
    {
      title: "We plan it with you.",
      body: "The ICP filing needs a company in mainland China (yours, or a Chinese distributor or partner you work with) and takes weeks, not days. If your site qualifies, you get a plan and a quote before anything starts.",
    },
    {
      title: "Then your site works in mainland China.",
      body: "Once the ICP filing is in place and the Optimizer is set up, it works normally there. The status shows on the project's China Optimizer screen and in every production deploy summary.",
    },
  ],
  colProject: "Project",
  colOrigin: "Origin domain",
  colStatus: "Status",
  notStarted: "Not started",
  open: "Open",
  viewStatus: "View status",
  empty: "Add a project to your team, then come back here to get started.",
  questions: "Questions?",
  // A5.3: after the first request the four steps collapse into one line
  collapsed:
    "Get started per project. A person from our team replies within 24–48 hours, and once the ICP filing is in place and the Optimizer is set up, the site works normally in mainland China.",
  showSteps: "Show steps",
} as const;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** '2026-12-07' → 'Dec 7, 2026' */
export function shortDate(ymd: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd ?? "");
  if (!m) return "";
  return `${MONTHS[Number(m[2]) - 1] ?? ""} ${Number(m[3])}, ${m[1]}`;
}

export function isStatus(value: unknown): value is Status {
  return typeof value === "string" && value in STATUS.badge;
}

export function badgeFor(status: Status, since: string): string {
  return STATUS.badge[status].replace("{date}", shortDate(since));
}

/** Which of the four Get started steps is highlighted: the first until a project has started. */
export function currentGuideStep(anyStarted: boolean): number {
  return anyStarted ? 1 : 0;
}
