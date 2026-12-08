// The extension's backend (Netlify Functions in 21YunBox's extension project).
//
//   project.get     the project's China Optimizer screen: the form (A5.1) or the status (A5.2)
//   project.submit  Get started: sends the origin domain, contact email, project ID, project name
//                   and team ID to 21app, which creates the request and emails the confirmation
//   team.projects   the Configuration tab: the team's projects and their status (A5.0)
//
// teamId and siteId come from Netlify's signed context, not from the browser.
import { TRPCError } from "@trpc/server";
import * as z from "zod";
import { ConnectApiError, lookupProjects, startRequest, type RequestInfo } from "../lib/connect-api.js";
import { FORM } from "../lib/copy.js";
import { normalizeEmail, normalizeOrigin, primaryDomain } from "../lib/validate.js";
import { procedure, router } from "./trpc.js";

type SiteLike = {
  id?: string;
  name?: string;
  account_id?: string;
  custom_domain?: string | null;
  ssl_url?: string | null;
  url?: string | null;
};

export type ProjectRow = {
  id: string;
  name: string;
  domain: string;
  request: RequestInfo | null;
};

function requireIds(teamId: string | null, siteId?: string | null) {
  if (!teamId || (siteId !== undefined && !siteId)) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Missing team or project" });
  }
}

/**
 * The SDK passes teamId and siteId as headers and does not check them; the user's Netlify token
 * does get checked, by Netlify, when we ask for the project. So: fetch the project with that
 * token first, and only go on if it belongs to the team in the header. Nothing reaches 21app before this.
 */
async function projectOfTeam(
  client: { getSite(siteId: string): Promise<unknown> },
  teamId: string,
  siteId: string,
): Promise<SiteLike> {
  let site: SiteLike;
  try {
    site = (await client.getSite(siteId)) as SiteLike;
  } catch (error) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Project not found for this team", cause: error });
  }
  if (!site || site.account_id !== teamId) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Project not found for this team" });
  }
  return site;
}

const SubmitInput = z.object({
  origin: z.string().max(300),
  email: z.string().max(254),
});

export const appRouter = router({
  project: {
    get: procedure.query(async ({ ctx: { teamId, siteId, client } }) => {
      requireIds(teamId, siteId);
      const site = await projectOfTeam(client, teamId as string, siteId as string);
      let request: RequestInfo | null = null;
      try {
        request = (await lookupProjects(teamId as string, [siteId as string]))[siteId as string] ?? null;
      } catch (error) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: FORM.errUnreachable, cause: error });
      }
      return {
        site: { id: siteId as string, name: site.name ?? "", domain: primaryDomain(site) },
        request,
      };
    }),

    submit: procedure.input(SubmitInput).mutation(async ({ ctx: { teamId, siteId, client }, input }) => {
      requireIds(teamId, siteId);
      const origin = normalizeOrigin(input.origin);
      const email = normalizeEmail(input.email);
      if (!origin || !email) {
        throw new TRPCError({ code: "BAD_REQUEST", message: !origin ? FORM.errDomain : FORM.errEmail });
      }
      const site = await projectOfTeam(client, teamId as string, siteId as string);
      try {
        return await startRequest({
          originDomain: origin,
          email,
          projectId: siteId as string,
          projectName: site.name ?? "",
          teamId: teamId as string,
        });
      } catch (error) {
        if (error instanceof ConnectApiError && error.kind === "invalid") {
          const message = error.fieldErrors["origin_domain"] ? FORM.errDomain : FORM.errEmail;
          throw new TRPCError({ code: "BAD_REQUEST", message, cause: error });
        }
        // 21app down, slow or rate-limited: nothing was created
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: FORM.errUnreachable, cause: error });
      }
    }),
  },

  team: {
    projects: procedure.query(async ({ ctx: { teamId, client } }) => {
      requireIds(teamId);
      // Only projects the user's token can see AND that belong to this team
      const sites = ((await client.getSites()) as SiteLike[]).filter((s) => s.id && s.account_id === teamId);
      let requests: Record<string, RequestInfo> = {};
      let statusesAvailable = true;
      try {
        requests = await lookupProjects(teamId as string, sites.map((s) => s.id as string));
      } catch {
        // The list still shows; the status column stays empty until 21app answers again
        // (never "Not started" for a project that may well have started)
        statusesAvailable = false;
      }
      const projects: ProjectRow[] = sites
        .map((s) => ({
          id: s.id as string,
          name: s.name ?? "",
          domain: requests[s.id as string]?.origin_domain ?? primaryDomain(s),
          request: requests[s.id as string] ?? null,
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
      return { projects, statusesAvailable };
    }),
  },
});

export type AppRouter = typeof appRouter;
