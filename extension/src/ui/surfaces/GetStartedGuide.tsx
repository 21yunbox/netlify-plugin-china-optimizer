// The Configuration tab: right after installing, the Get started guide and the team's projects
// (A5.0). After the first request, the four steps collapse into one line (A5.3).
import {
  Button,
  Card,
  CardLoader,
  CardTitle,
  Link,
  Table,
  TeamConfigurationSurface,
} from "@netlify/sdk/ui/react/components";
import { useNetlifySDK } from "@netlify/sdk/ui/react";
import { useState } from "react";
import { CONTACT_URL, GUIDE, currentGuideStep } from "../../lib/copy.js";
import { Braced } from "../components/Rich.jsx";
import { trpc } from "../trpc.js";

/**
 * Where a project's China Optimizer screen lives in the Netlify app.
 * Netlify doesn't document this path; check it on the private install before publishing.
 */
export function projectScreenPath(projectName: string, extensionSlug: string): string {
  return `/projects/${encodeURIComponent(projectName)}/extensions/${encodeURIComponent(extensionSlug)}`;
}

export const GetStartedGuide = () => {
  const sdk = useNetlifySDK();
  const team = trpc.team.projects.useQuery();
  const [showSteps, setShowSteps] = useState(false);

  if (team.isLoading) {
    return (
      <TeamConfigurationSurface>
        <CardLoader />
      </TeamConfigurationSurface>
    );
  }

  const projects = team.data?.projects ?? [];
  const statusesAvailable = team.data?.statusesAvailable ?? false;
  const anyStarted = projects.some((p) => p.request);
  const current = currentGuideStep(anyStarted);

  return (
    <TeamConfigurationSurface>
      <Card>
        <CardTitle>{GUIDE.heading}</CardTitle>
        {anyStarted && !showSteps ? (
          <p className="tw-mt-2">
            {GUIDE.collapsed}{" "}
            <Button level="tertiary" onClick={() => setShowSteps(true)}>
              {GUIDE.showSteps}
            </Button>
          </p>
        ) : (
          <ol className="tw-my-3 tw-p-0" style={{ listStyle: "none" }}>
            {GUIDE.steps.map((step, i) => (
              <li
                key={step.title}
                className="tw-mb-2 tw-rounded tw-border tw-border-solid tw-p-3"
                style={{
                  borderColor: i === current ? "#b9adf2" : "rgba(127,127,127,0.25)",
                  background: i === current ? "rgba(49,25,140,0.06)" : undefined,
                }}
              >
                <span className="tw-mr-2 tw-font-semibold">{i + 1}.</span>
                <strong>{step.title}</strong> <Braced text={step.body} />
              </li>
            ))}
          </ol>
        )}

        {projects.length === 0 ? (
          <p className="tw-mt-3">{GUIDE.empty}</p>
        ) : (
          // Netlify's narrow layouts: the table scrolls sideways inside its card, never the page
          <div className="tw-mt-3 tw-overflow-x-auto">
          <Table>
            <Table.Head>
              <Table.R>
                <Table.H>{GUIDE.colProject}</Table.H>
                <Table.H>{GUIDE.colOrigin}</Table.H>
                <Table.H>{GUIDE.colStatus}</Table.H>
                <Table.H> </Table.H>
              </Table.R>
            </Table.Head>
            <Table.Body>
              {projects.map((p) => (
                <Table.R key={p.id}>
                  <Table.D>
                    <strong>{p.name}</strong>
                  </Table.D>
                  <Table.D>{p.domain}</Table.D>
                  <Table.D>{p.request ? p.request.status_label : statusesAvailable ? GUIDE.notStarted : "—"}</Table.D>
                  <Table.D>
                    <Link internal external={false} href={projectScreenPath(p.name, sdk.extension.slug)}>
                      {p.request ? GUIDE.viewStatus : GUIDE.open}
                    </Link>
                  </Table.D>
                </Table.R>
              ))}
            </Table.Body>
          </Table>
          </div>
        )}

        <p className="tw-mt-4 tw-text-sm">
          {GUIDE.questions} <Link href={CONTACT_URL}>{CONTACT_URL}</Link>
        </p>
      </Card>
    </TeamConfigurationSurface>
  );
};
