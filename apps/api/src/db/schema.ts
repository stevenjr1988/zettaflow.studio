import { LIMITS, USER_STATUSES } from "@project/contract";
import { sql } from "drizzle-orm";
import { check, pgEnum, pgTable, uuid, varchar } from "drizzle-orm/pg-core";

export const userStatus = pgEnum("user_status", USER_STATUSES);

export const users = pgTable(
	"users",
	{
		id: uuid().primaryKey().default(sql`uuidv7()`),
		username: varchar({ length: LIMITS.username.max }).notNull().unique(),
		displayName: varchar({ length: LIMITS.displayName.max }).notNull(),
		email: varchar({ length: LIMITS.email.max }).notNull().unique(),
		phone: varchar({ length: LIMITS.phone.max }),
		firstName: varchar({ length: LIMITS.firstName.max }),
		lastName: varchar({ length: LIMITS.lastName.max }),
		countryCode: varchar({ length: LIMITS.countryCode.max }),
		status: userStatus().notNull().default("pending"),
	},
	(table) => [
		check(
			"users_country_code",
			sql`char_length(${table.countryCode}) = ${sql.raw(String(LIMITS.countryCode.min))} AND ${table.countryCode} ~ '^[A-Z]+$'`,
		),
	],
);
