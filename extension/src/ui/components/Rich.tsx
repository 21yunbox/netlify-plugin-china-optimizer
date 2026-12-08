// Small helpers so the copy in lib/copy.ts stays plain strings.
import { Link } from "@netlify/sdk/ui/react/components";
import { Fragment, type ReactNode } from "react";
import { CONTACT_URL, FORM, STATUS } from "../../lib/copy.js";

/** "Open the project's {China Optimizer} screen" → the braced words in bold. */
export const Braced = ({ text }: { text: string }) => (
  <>
    {text.split(/(\{[^}]+\})/).map((part, i) =>
      part.startsWith("{") ? <strong key={i}>{part.slice(1, -1)}</strong> : <Fragment key={i}>{part}</Fragment>,
    )}
  </>
);

/** Fill {origin}, {email} (bold) and {contactUs} (a link) into an A5.2 main text. */
export const Filled = ({ text, origin, email }: { text: string; origin: string; email: string }) => {
  const values: Record<string, ReactNode> = {
    "{origin}": <strong>{origin}</strong>,
    "{email}": <strong>{email}</strong>,
    "{contactUs}": <Link href={CONTACT_URL}>{STATUS.contactUs}</Link>,
  };
  return (
    <>
      {text.split(/(\{origin\}|\{email\}|\{contactUs\})/).map((part, i) => (
        <Fragment key={i}>{values[part] ?? part}</Fragment>
      ))}
    </>
  );
};

/** The four "Good to know" lines, always under the Get started button (A5.1). */
export const GoodToKnow = () => (
  <div className="tw-mt-4 tw-rounded tw-border tw-border-solid tw-border-gray-light tw-p-3 tw-text-sm">
    <strong>{FORM.goodToKnowTitle}</strong>
    <ul className="tw-mt-1 tw-list-disc tw-pl-5">
      {FORM.goodToKnow.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  </div>
);
