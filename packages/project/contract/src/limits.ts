// Field limits: the one place each min/max is written. Everything else reads
// them from here:
// - the database column size (apps/api/src/db/schema.ts):
//     varchar("display_name", { length: LIMITS.displayName.max })
// - the Zod schemas below, and through them the api's validation, React Hook
//   Form (zodResolver) and the OpenAPI spec (minLength/maxLength), which
//   non-TypeScript clients generate their code from
// - form inputs: <input minLength={LIMITS.displayName.min} maxLength={LIMITS.displayName.max} />
//
// `displayName` is an example; replace it with this project's own fields.
export const LIMITS = {
	displayName: { min: 2, max: 64 },
} as const;
