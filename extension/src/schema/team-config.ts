import * as z from "zod";

// The extension keeps nothing per team: requests and statuses live in 21app.
export const TeamConfigSchema = z.object({});

export type TeamConfig = z.output<typeof TeamConfigSchema>;
