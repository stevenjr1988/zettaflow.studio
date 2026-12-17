# Sample users table

Drizzle maps camelCase properties to snake_case columns. For a new user,
send only the required fields and any optional profile details.

| PostgreSQL column | Type        | Rules                                                             |
| ----------------- | ----------- | ----------------------------------------------------------------- |
| id                | uuid        | Primary key. PostgreSQL generates a UUIDv7 by default.            |
| username          | varchar     | Required, unique, case-sensitive                                  |
| display_name      | varchar     | Required, may be shared                                           |
| email             | varchar     | Required, unique, case-sensitive                                  |
| phone             | varchar     | Optional text to preserve prefixes and formatting                 |
| first_name        | varchar     | Optional                                                          |
| last_name         | varchar     | Optional                                                          |
| country_code      | varchar     | Optional, exactly two uppercase ASCII letters. No country lookup. |
| status            | user_status | Defaults to `pending`. Also accepts `active` and `suspended`.     |

## Create a user

```ts
import { CreateUserSchema, type CreateUser } from "@project/contract";

const input: CreateUser = CreateUserSchema.parse({
	username: "sam",
	displayName: "Sam",
	email: "sam@example.org",
	countryCode: "US",
});
```

The create schema rejects extra properties, including `id` and `status`.
Optional fields can be omitted or set to `null`. The full `UserSchema`
expects every key and checks the UUID version.

## Where to change the rules

- [limits.ts](../../../../packages/project/contract/src/limits.ts) defines
  string lengths. Zod uses the minimum and maximum. Drizzle uses the maximum
  for each column and the minimum for the country code check.
- [users.ts](../../../../packages/project/contract/src/users.ts) defines
  the shared status choices, trims strings, and validates input including
  email format. TypeScript derives `User` and `CreateUser` from Zod.
- [schema.ts](schema.ts) defines storage, defaults, uniqueness, nullability
  and the country code check. Direct SQL writes bypass Zod. When adding
  a field, update both the contract and the table mapping.

Editing these files leaves the running database unchanged. Applying storage
changes later requires a migration.
