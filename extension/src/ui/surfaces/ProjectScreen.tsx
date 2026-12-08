// The project's "China Optimizer" screen: the form (A5.1), replaced by the status view (A5.2)
// once the project has started.
import {
  Alert,
  Card,
  CardLoader,
  CardTitle,
  Form,
  FormField,
  Link,
  SiteConfigurationSurface,
} from "@netlify/sdk/ui/react/components";
import * as z from "zod";
import { FORM, PRIVACY_URL } from "../../lib/copy.js";
import { isFreeSubdomain, normalizeEmail, normalizeOrigin } from "../../lib/validate.js";
import { GoodToKnow } from "../components/Rich.jsx";
import { StatusView } from "../components/StatusView.jsx";
import { trpc } from "../trpc.js";

const FormSchema = z.object({
  origin: z.string().refine((v) => normalizeOrigin(v) !== null, { message: FORM.errDomain }),
  email: z.string().refine((v) => normalizeEmail(v) !== null, { message: FORM.errEmail }),
});

export const ProjectScreen = () => {
  const utils = trpc.useUtils();
  const project = trpc.project.get.useQuery();
  const submit = trpc.project.submit.useMutation({
    onSuccess: async () => {
      await utils.project.get.invalidate();
      await utils.team.projects.invalidate();
    },
  });

  if (project.isLoading) {
    return (
      <SiteConfigurationSurface>
        <CardLoader />
      </SiteConfigurationSurface>
    );
  }

  // Started already (or just now): the status view replaces the form
  const request = submit.data?.request ?? project.data?.request ?? null;
  if (request) {
    return (
      <SiteConfigurationSurface>
        <StatusView request={request} />
      </SiteConfigurationSurface>
    );
  }

  return (
    <SiteConfigurationSurface>
      <Card>
        <CardTitle>{FORM.cardTitle}</CardTitle>
        <p>{FORM.intro}</p>
        {submit.error && (
          <Alert type="error" className="tw-mt-3">
            {submit.error.message}
          </Alert>
        )}
        <Form
          className="tw-mt-4"
          schema={FormSchema}
          defaultValues={{ origin: project.data?.site.domain ?? "", email: "" }}
          submitButtonLabel={FORM.button}
          onSubmit={async (values) => {
            try {
              await submit.mutateAsync({ origin: values.origin, email: values.email });
            } catch {
              // shown in the alert above; nothing was submitted
            }
          }}
        >
          {({ context }) => (
            <>
              <FormField name="origin" label={FORM.originLabel} helpText={FORM.originHelp} />
              {isFreeSubdomain(context.watch("origin")) && <Alert type="info">{FORM.freeSubdomainNote}</Alert>}
              <FormField
                name="email"
                label={FORM.emailLabel}
                placeholder={FORM.emailPlaceholder}
                helpText={FORM.emailHelp}
              />
            </>
          )}
        </Form>
        <GoodToKnow />
        <p className="tw-mt-3 tw-text-sm">
          {FORM.smallPrint} <Link href={PRIVACY_URL}>{FORM.privacy}</Link>
        </p>
      </Card>
    </SiteConfigurationSurface>
  );
};
