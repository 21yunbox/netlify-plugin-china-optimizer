// A5.2 After getting started: badge, main text, the emailed link, the steps strip, what comes next.
import { Card, CardTitle, Link } from "@netlify/sdk/ui/react/components";
import { CONTACT_URL, FORM, STATUS, badgeFor, isStatus } from "../../lib/copy.js";
import type { RequestInfo } from "../../lib/connect-api.js";
import { Filled } from "./Rich.jsx";

export const StepsStrip = ({ current }: { current: string }) => (
  <ol className="tw-my-4 tw-flex tw-flex-wrap tw-gap-2 tw-p-0" style={{ listStyle: "none" }}>
    {STATUS.steps.map(([key, label]) => {
      const on = key === current;
      return (
        <li
          key={key}
          aria-current={on ? "step" : undefined}
          className={`tw-rounded tw-px-3 tw-py-2 tw-text-sm tw-font-semibold ${on ? "tw-text-white" : ""}`}
          style={{ background: on ? "#31198C" : "rgba(127,127,127,0.12)", flex: "1 1 120px" }}
        >
          {label}
        </li>
      );
    })}
  </ol>
);

export const StatusView = ({ request }: { request: RequestInfo }) => {
  const status = request.status;
  const known = isStatus(status);
  const email = request.contact_email;
  return (
    <Card>
      <CardTitle>{FORM.cardTitle}</CardTitle>
      <span
        className="tw-inline-block tw-self-start tw-rounded-full tw-px-3 tw-py-1 tw-text-sm tw-font-semibold"
        style={{ background: status === "closed" ? "rgba(127,127,127,0.15)" : "#e3f4e8", color: status === "closed" ? "inherit" : "#1b6d2f" }}
      >
        {known ? badgeFor(status, request.since) : request.status_label}
      </span>
      {known && (
        <p className="tw-mt-3">
          {email ? (
            <Filled text={STATUS.mainText[status]} origin={request.origin_domain} email={email} />
          ) : (
            STATUS.mainTextWithoutEmail[status]
          )}
        </p>
      )}
      <p className="tw-mt-2">{STATUS.secondLine}</p>
      <StepsStrip current={status} />
      <p className="tw-text-sm">{STATUS.nextStep}</p>
      <p className="tw-mt-3 tw-text-sm">
        {STATUS.footer} <Link href={CONTACT_URL}>{STATUS.contactUs}</Link>.
      </p>
    </Card>
  );
};
