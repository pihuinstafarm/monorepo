import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import {
    eq,
    and,
    gte,
    lte,
    desc,
    inArray,
    or,
    sql,
    not,
    like,
} from "@repo/db/drizzle-orm";
import type {
    BankDetail,
    PropertyData,
    ServerSideController,
    UserApiResponseBody,
    UserControllerInterface,
    UserData,
} from "@repo/jarvis-types";
import { _bankFields, userFields } from "@repo/db/fields";

export class UserService {

    /**
     * Retrieves a user by their ID.
     */
    static async getUser(userId: string): Promise<UserData> {
        const userData = await db
            .select(userFields)
            .from(s.users)
            .where(eq(s.users.id, userId))
            .limit(1);

        if (!userData[0]) {
            throw new Error("User not found.");
        }

        return userData[0] as UserData;
    }

    /**
     * Searches for users by email or mobile number, excluding the current user.
     */
    static async searchUserExceptMe(query: string, userId: string): Promise<UserData[]> {
        const res = await db
            .select(userFields)
            .from(s.users)
            .where(
                and(
                    not(eq(s.users.id, userId)),
                    or(
                        like(s.users.email, `${query}%`),
                        like(s.users.mobileNumber, `${query}%`)
                    )
                )
            );
        return res;
    }

    /**
     * Updates the user's profile information.
     */
    static async updateProfile(
        data: Partial<UserData>,
        userId: string
    ): Promise<UserApiResponseBody["updateProfile"]> {
        const firstName = data.firstName?.trim();
        const lastName = data.lastName?.trim();
        const email = data.email?.trim();
        const mobileNumber = data.mobileNumber?.trim();
        const whatsappNumber = data.whatsappNumber?.trim();
        if (!firstName) {
            throw new Error("Enter first name.");
        }
        if (!email) {
            throw new Error("Enter email.");
        }

        const updatedUser = await db
            .update(s.users)
            // Mobile number should never be updated because it is provided by auth provider
            .set({ firstName, lastName, email, whatsappNumber })
            .where(eq(s.users.id, userId))
            .returning(userFields)
            .catch((err) => {
                console.log(err);
                if (err.constraint_name === "unique_email") {
                    throw new Error("This email is already in use.");
                }
                if (err.constraint_name === "unique_mobileNumber") {
                    throw new Error("This mobile number is already in use.");
                }
                throw err;
            });

        const user = updatedUser[0];
        if (!user) throw new Error("User not found.");
        return user;
    }

    /**
     * Admin method: Creates a new user
     */
    static async createUser(
        data: {
            firstName: string | null;
            lastName?: string | null;
            mobileNumber: string | null;
            whatsappNumber?: string | null;
            email: string | null;
        },
        adminId: string
    ): Promise<any> {
        try {
            const result = await db
                .insertAsAdmin(adminId, s.users, {
                    firstName: data.firstName,
                    lastName: data.lastName,
                    mobileNumber: data.mobileNumber,
                    whatsappNumber: data.whatsappNumber,
                    email: data.email,
                } as any);

            if (!result || result.length === 0) {
                throw new Error("Failed to create user.");
            }

            return result[0];
        } catch (err: any) {
            console.log("DB Error: ", err);
            if (err?.constraint === "unique_email") {
                throw new Error("Email already registered.");
            }
            if (err?.constraint === "unique_mobileNumber") {
                throw new Error("Mobile number already registered.");
            }
            throw new Error("Database error.");
        }
    }

    /**
     * Admin method: Updates a user
     */
    static async updateUser(
        userId: string,
        data: {
            firstName?: string | null;
            lastName?: string | null;
            mobileNumber?: string | null;
            whatsappNumber?: string | null;
            email?: string | null;
        },
        adminId: string
    ): Promise<any> {
        try {
            const result = await db
                .updateAsAdmin(adminId, s.users, {
                    firstName: data.firstName,
                    lastName: data.lastName,
                    mobileNumber: data.mobileNumber,
                    whatsappNumber: data.whatsappNumber,
                    email: data.email,
                } as any, eq(s.users.id, userId));

            if (!result || result.length === 0) {
                throw new Error("User not found.");
            }

            return result[0];
        } catch (err: any) {
            console.log("DB Error: ", err);
            if (err?.constraint === "uniqueEmail") {
                throw new Error("Email already registered with a user with this role.");
            }
            throw new Error("Database error.");
        }
    }

    /**
     * Admin method: Deletes a user
     */
    static async deleteUser(userId: string, adminId: string): Promise<void> {
        try {
            const result = await db
                .deleteAsAdmin(adminId, s.users, eq(s.users.id, userId));

            if (result.length === 0) {
                throw new Error("User not found.");
            }
        } catch (err: any) {
            console.log("DB Error: ", err);
            throw new Error("Database error.");
        }
    }

    /**
     * Admin method: Searches users by different criteria
     */
    static async searchUsers(
        searchValue: string,
        searchKey: "Name" | "Email" | "Mobile"
    ): Promise<any[]> {
        try {
            const query = db.select(userFields).from(s.users);
            let queryWithFilter;

            if (searchKey === "Name") {
                queryWithFilter = query.where(
                    like(
                        sql`LOWER(COALESCE(${s.users.firstName}, '') || ' ' || COALESCE(${s.users.lastName}, ''))`,
                        `${searchValue.toLowerCase()}%`,
                    ),
                );
            } else if (searchKey === "Email") {
                queryWithFilter = query.where(like(s.users.email, `${searchValue}%`));
            } else if (searchKey === "Mobile") {
                queryWithFilter = query.where(
                    like(s.users.mobileNumber, `${searchValue}%`),
                );
            }

            const result = await (queryWithFilter || query).limit(5);
            return result;
        } catch (err: any) {
            console.log("DB Error: ", err);
            throw new Error("Database error");
        }
    }
}

export default UserService;