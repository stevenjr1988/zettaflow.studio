import { z } from "zod";
import { LIMITS, type StringLimits } from "./limits";

const boundedString = ({ min, max }: StringLimits) =>
	z.string().trim().min(min).max(max);

export const DisplayNameSchema = boundedString(LIMITS.displayName).meta({
	id: "DisplayName",
});
export type DisplayName = z.infer<typeof DisplayNameSchema>;

export const USER_STATUSES = [
	"pending",
	"active",
	"suspended",
	"banned",
	"deleted",
] as const;
export const UserStatusSchema = z.enum(USER_STATUSES);
export type UserStatus = z.infer<typeof UserStatusSchema>;

export const UserSchema = z
	.object({
		id: z.uuidv7(),
		username: boundedString(LIMITS.username),
		displayName: DisplayNameSchema,
		email: boundedString(LIMITS.email).pipe(z.email()),
		phone: boundedString(LIMITS.phone).nullable(),
		firstName: boundedString(LIMITS.firstName).nullable(),
		lastName: boundedString(LIMITS.lastName).nullable(),
		countryCode: boundedString(LIMITS.countryCode)
			.regex(/^[A-Z]+$/)
			.nullable(),
		status: UserStatusSchema,
	})
	.meta({ id: "User" });
export type User = z.infer<typeof UserSchema>;

export const CreateUserSchema = UserSchema.omit({ id: true, status: true })
	.partial({ phone: true, firstName: true, lastName: true, countryCode: true })
	.strict()
	.meta({ id: "CreateUser" });
export type CreateUser = z.infer<typeof CreateUserSchema>;
