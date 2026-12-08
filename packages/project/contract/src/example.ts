import { z } from "zod";
import { LIMITS } from "./limits";

// An example schema built from LIMITS; replace it with this project's own.
export const DisplayNameSchema = z
	.string()
	.trim()
	.min(LIMITS.displayName.min)
	.max(LIMITS.displayName.max)
	.meta({ id: "DisplayName" });

export type DisplayName = z.infer<typeof DisplayNameSchema>;
