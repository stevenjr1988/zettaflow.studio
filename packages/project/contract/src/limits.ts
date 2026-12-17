// Field limits: the one place each min/max is written. Everything else reads
// them from here:
// - the database column size (apps/api/src/db/schema.ts):
//     varchar("display_name", { length: LIMITS.displayName.max })
// - the Zod schemas in users.ts, and through them the api's validation, React Hook
//   Form (zodResolver) and the OpenAPI spec (minLength/maxLength), which
//   non-TypeScript clients generate their code from
// - form inputs: <input minLength={LIMITS.displayName.min} maxLength={LIMITS.displayName.max} />
export type StringLimits = { min: number; max: number };

export const LIMITS = {
	username: { min: 3, max: 32 },
	displayName: { min: 2, max: 64 },
	email: { min: 3, max: 254 },
	phone: { min: 1, max: 32 },
	firstName: { min: 1, max: 100 },
	lastName: { min: 1, max: 100 },
	countryCode: { min: 2, max: 2 },
} as const satisfies Record<string, StringLimits>;
