import { z } from "zod";
export const audience = z.enum(["www", "hub"]);
export type Audience = z.infer<typeof audience>;
export const statusSchema = z.object({ app: audience, ok: z.literal(true) });
