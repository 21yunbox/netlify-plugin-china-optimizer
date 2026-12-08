import * as z from "zod";

// The extension keeps nothing per project: requests and statuses live in 21app.
export const SiteConfigSchema = z.object({});

export type SiteConfig = z.output<typeof SiteConfigSchema>;
