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
    like,
} from "@repo/db/drizzle-orm";
import type { CustomerData } from "@repo/jarvis-types";
import { customerFields } from "@repo/db/fields";

export class CustomerService {
    /**
     * Creates a new customer in the database.
     */
    static async createCustomer(data: Omit<CustomerData, "id">, userId: string) {
        const newCustomer = await db
            .insert(s.customers)
            .values({
                firstName: data.firstName,
                lastName: data.lastName,
                dob: data.dob,
                gender: data.gender,
                email: data.email,
                mobileNumber: data.mobileNumber,
                // createdBy: userId,
                // updatedBy: userId
            })
            .returning(customerFields);

        return newCustomer[0];
    }

    /**
     * Updates an existing customer by ID.
     */
    static async updateCustomer(
        id: string,
        data: Omit<CustomerData, "id">,
        userId: string
    ) {
        const updatedCustomer = await db
            .update(s.customers)
            .set({
                firstName: data.firstName,
                lastName: data.lastName,
                dob: data.dob,
                gender: data.gender,
                email: data.email,
                mobileNumber: data.mobileNumber,
                // updatedBy: userId,
                // updatedAt: new Date()
            })
            .where(eq(s.customers.id, id))
            .returning(customerFields);

        if (updatedCustomer.length === 0) {
            throw new Error("Customer not found.");
        }

        return updatedCustomer[0];
    }

    /**
     * Deletes a customer by ID.
     */
    static async deleteCustomer(id: string, userId: string) {
        const deletedCustomer = await db
            .delete(s.customers)
            .where(eq(s.customers.id, id))
            .returning(customerFields);

        if (deletedCustomer.length === 0) {
            throw new Error("Customer not found.");
        }

        return deletedCustomer[0];
    }

    /**
     * Retrieves a customer by ID.
     */
    static async getCustomerById(id: string) {
        const result = await db
            .select(customerFields)
            .from(s.customers)
            .where(eq(s.customers.id, id))
            .limit(1);

        return result[0] || null;
    }

    /**
     * Searches for customers based on different criteria.
     */
    static async searchCustomers(
        searchKey: "Name" | "Email" | "Mobile",
        searchValue: string,
        limit: number = 5
    ) {
        const query = db.select(customerFields).from(s.customers);
        let queryWithFilter;

        if (searchKey === "Name") {
            queryWithFilter = query.where(
                like(
                    sql`LOWER(COALESCE(${s.customers.firstName}, '') || ' ' || COALESCE(${s.customers.lastName}, ''))`,
                    `${searchValue.toLowerCase()}%`
                )
            );
        } else if (searchKey === "Email") {
            queryWithFilter = query.where(
                like(s.customers.email, `${searchValue}%`)
            );
        } else if (searchKey === "Mobile") {
            queryWithFilter = query.where(
                like(s.customers.mobileNumber, `${searchValue}%`)
            );
        }

        const result = await (queryWithFilter || query).limit(limit);
        return result;
    }
}

export default CustomerService;