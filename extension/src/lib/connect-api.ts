// The extension's backend → 21app (app.21cloudbox.com).
//
//   POST /api/connect/v1/applications      start a request for a project (extension key)
//   POST /api/connect/v1/netlify/projects  look up this team's projects (extension key)
//
// The key lives in this extension project's own environment (CONNECT_EXTENSION_KEY), never in a
// customer's site. Netlify signs every call from the extension's screens, so teamId and siteId
// here come from Netlify, not from the browser.

export type RequestInfo = {
  public_id: string;
  status: string;
  status_label: string;
  since: string;
  requested: string;
  origin_domain: string;
  contact_email?: string;
};

export class ConnectApiError extends Error {
  readonly kind: "invalid" | "too_many" | "unreachable";
  readonly fieldErrors: Record<string, string>;

  constructor(message: string, kind: "invalid" | "too_many" | "unreachable", fieldErrors: Record<string, string> = {}) {
    super(message);
    this.kind = kind;
    this.fieldErrors = fieldErrors;
  }
}

const TIMEOUT_MS = 8000;

function base(): string {
  return (process.env["CONNECT_API_BASE"] || "https://app.21cloudbox.com").replace(/\/$/, "");
}

async function call(path: string, body: unknown): Promise<{ status: number; json: Record<string, unknown> }> {
  const key = process.env["CONNECT_EXTENSION_KEY"];
  if (!key) throw new ConnectApiError("CONNECT_EXTENSION_KEY is not set", "unreachable");
  let res: Response;
  try {
    res = await fetch(`${base()}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new ConnectApiError(error instanceof Error ? error.message : String(error), "unreachable");
  }
  let json: Record<string, unknown> = {};
  try {
    json = (await res.json()) as Record<string, unknown>;
  } catch {
    // keep the empty object; the status code tells us enough
  }
  return { status: res.status, json };
}

export async function startRequest(input: {
  originDomain: string;
  email: string;
  projectId: string;
  projectName: string;
  teamId: string;
}): Promise<{ created: boolean; request: RequestInfo }> {
  const { status, json } = await call("/api/connect/v1/applications", {
    platform: "netlify",
    source: "netlify_extension",
    origin_domain: input.originDomain,
    email: input.email,
    platform_project_id: input.projectId,
    platform_project_name: input.projectName,
    platform_team_id: input.teamId,
  });
  if ((status === 200 || status === 201) && json["ok"]) {
    return { created: Boolean(json["created"]), request: json["application"] as RequestInfo };
  }
  if (status === 400) {
    throw new ConnectApiError("invalid", "invalid", (json["errors"] as Record<string, string>) ?? {});
  }
  if (status === 429) throw new ConnectApiError("too many requests", "too_many");
  throw new ConnectApiError(`HTTP ${status}`, "unreachable");
}

export async function lookupProjects(teamId: string, projectIds: string[]): Promise<Record<string, RequestInfo>> {
  if (!projectIds.length) return {};
  const { status, json } = await call("/api/connect/v1/netlify/projects", { team_id: teamId, project_ids: projectIds });
  if (status !== 200 || !json["ok"]) throw new ConnectApiError(`HTTP ${status}`, "unreachable");
  return (json["projects"] as Record<string, RequestInfo>) ?? {};
}
