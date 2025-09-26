import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like, and, or } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import {
  requireAuth,
  requireUserAuth,
  validateOtplessToken,
} from "../middleware/auth.ts";

const routes = new Hono();

const createUserSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
  email: z.string().email("Valid email is required").optional(),
  mobileNumber: z.string().min(10, "Mobile number must be at least 10 digits"),
  whatsappNumber: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  alternateContact: z.string().optional(),
  addressDetails: z.any().optional(),
  favorites: z.array(z.any()).optional(),
});

const updateUserSchema = z
  .object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().optional(),
    email: z.string().email().optional(),
    mobileNumber: z.string().min(10).optional(),
    whatsappNumber: z.string().optional(),
    gender: z.enum(["Male", "Female", "Other"]).optional(),
    alternateContact: z.string().optional(),
    addressDetails: z.any().optional(),
    favorites: z.array(z.any()).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const paginateSchema = z.object({
  pageNumber: z.number().min(1).optional(),
  perPage: z.number().min(1).max(100).optional(),
  searchKey: z.string().nullish(),
  searchBy: z.enum(["firstName", "email", "mobileNumber"]).optional(),
  orderBy: z
    .enum(["firstName", "email", "mobileNumber", "createdAt", "updatedAt"])
    .optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid user ID format"),
});

const favoriteSchema = z.object({
  propertyId: z.string().uuid("Invalid property ID format"),
});

const registrationSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
  email: z.string().email("Valid email is required").optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  whatsappNumber: z.string().optional(),
  alternateContact: z.string().optional(),
  addressDetails: z.any().optional(),
});

const users = routes
  // Get all users
  .get("/", requireAuth, async (c) => {
    try {
      const results = await db
        .select()
        .from(s.users)
        .orderBy(desc(s.users.createdAt))
        .execute();

      return c.json({ success: true, data: results }, 200);
    } catch (error: any) {
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Paginate users
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginateSchema),
    async (c) => {
      try {
        const requestData = c.req.valid("json");
        const {
          pageNumber = 1,
          perPage = 5,
          searchKey,
          searchBy,
          orderBy,
          sortorder = "desc",
        } = requestData;

        let baseQuery = db.select().from(s.users).$dynamic();

        if (searchKey && searchBy) {
          const columnMap = {
            firstName: s.users.firstName,
            email: s.users.email,
            mobileNumber: s.users.mobileNumber,
          };
          const searchColumn = columnMap[searchBy] || s.users.firstName;
          baseQuery = baseQuery.where(like(searchColumn, `%${searchKey}%`));
        }

        if (orderBy) {
          const columnMap = {
            firstName: s.users.firstName,
            email: s.users.email,
            mobileNumber: s.users.mobileNumber,
            createdAt: s.users.createdAt,
            updatedAt: s.users.updatedAt,
          };
          const orderColumn = columnMap[orderBy] || s.users.createdAt;
          const orderDirection = sortorder === "asc" ? asc : desc;
          baseQuery = baseQuery.orderBy(orderDirection(orderColumn));
        }

        if (pageNumber && perPage) {
          const offset = pageNumber > 1 ? (pageNumber - 1) * perPage : 0;
          baseQuery = baseQuery.limit(perPage).offset(offset);
        }

        const result = await baseQuery.execute();
        return c.json({ success: true, data: result }, 200);
      } catch (error: any) {
        return c.json(
          {
            success: false,
            data: null,
            message: error instanceof Error ? error.message : "Unknown error",
          },
          500
        );
      }
    }
  )

  // Get user by ID
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const [result] = await db
        .select()
        .from(s.users)
        .where(eq(s.users.id, id))
        .limit(1)
        .execute();

      if (!result) {
        return c.json(
          {
            success: false,
            data: null,
            message: "User not found",
          },
          404
        );
      }

      return c.json({ success: true, data: result }, 200);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return c.json(
          { success: false, data: null, message: "Invalid user ID format" },
          400
        );
      }
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Create new user
  .post("/", requireAuth, zValidator("json", createUserSchema), async (c) => {
    try {
      const requestData = c.req.valid("json");
      const authUser = c.get("authUser");
      const [result] = await db.insertAsAdmin(
        authUser.uid,
        s.users,
        requestData
      );

      if (!result) {
        return c.json(
          { success: false, data: null, message: "Failed to create user" },
          500
        );
      }

      return c.json({ success: true, data: result }, 201);
    } catch (error: any) {
      return c.json(
        { success: false, data: null, message: "Failed to create user" },
        500
      );
    }
  })

  // Update user
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateUserSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");

        const [result] = await db.updateAsAdmin(
          authUser.uid,
          s.users,
          requestData,
          eq(s.users.id, id)
        );

        if (!result) {
          return c.json(
            { success: false, data: null, message: "Failed to update user" },
            500
          );
        }

        return c.json({ success: true, data: result }, 200);
      } catch (error: any) {
        return c.json(
          {
            success: false,
            data: null,
            message: error instanceof Error ? error.message : "Unknown error",
          },
          500
        );
      }
    }
  )

  // Delete user
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");

        await db.deleteAsAdmin(authUser.uid, s.users, eq(s.users.id, id));

        return c.json(
          { success: true, data: null, message: "User deleted successfully" },
          200
        );
      } catch (error: any) {
        return c.json(
          {
            success: false,
            data: null,
            message: error instanceof Error ? error.message : "Unknown error",
          },
          500
        );
      }
    }
  )

  // Get user profile (for authenticated users)
  .get("/profile/me", requireUserAuth, async (c) => {
    try {
      const userAuth = c.get("userAuth");
      const [user] = await db
        .select()
        .from(s.users)
        .where(eq(s.users.mobileNumber, userAuth.phoneNumber))
        .limit(1)
        .execute();

      if (!user) {
        return c.json(
          { success: false, data: null, message: "User not found" },
          404
        );
      }

      return c.json({ success: true, data: user }, 200);
    } catch (error: any) {
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Update user profile (for authenticated users)
  .patch(
    "/profile/me",
    requireUserAuth,
    zValidator("json", updateUserSchema),
    async (c) => {
      try {
        const userAuth = c.get("userAuth");
        const requestData = c.req.valid("json");

        const [result] = await db.updateAsUser(
          userAuth.uid,
          s.users,
          requestData,
          eq(s.users.id, userAuth.uid)
        );

        if (!result) {
          return c.json(
            { success: false, data: null, message: "Failed to update profile" },
            500
          );
        }

        return c.json({ success: true, data: result }, 200);
      } catch (error: any) {
        return c.json(
          {
            success: false,
            data: null,
            message: error instanceof Error ? error.message : "Unknown error",
          },
          500
        );
      }
    }
  )

  // Add item to favorites
  .post(
    "/favorites/add",
    requireUserAuth,
    zValidator("json", favoriteSchema),
    async (c) => {
      try {
        const userAuth = c.get("userAuth");
        const { propertyId } = c.req.valid("json");

        const [user] = await db
          .select()
          .from(s.users)
          .where(eq(s.users.id, userAuth.uid))
          .limit(1)
          .execute();

        if (!user) {
          return c.json(
            { success: false, data: null, message: "User not found" },
            404
          );
        }

        const currentFavorites = user.favorites || [];
        const favoriteExists = currentFavorites.some(
          (fav: any) => fav.id === propertyId
        );

        if (favoriteExists) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Property already in favorites",
            },
            400
          );
        }

        const updatedFavorites = [...currentFavorites, { id: propertyId }];

        const [result] = await db.updateAsUser(
          userAuth.uid,
          s.users,
          { favorites: updatedFavorites },
          eq(s.users.id, userAuth.uid)
        );

        return c.json({ success: true, data: result }, 200);
      } catch (error: any) {
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  // Remove item from favorites
  .post(
    "/favorites/remove",
    requireUserAuth,
    zValidator("json", favoriteSchema),
    async (c) => {
      try {
        const userAuth = c.get("userAuth");
        const { propertyId } = c.req.valid("json");

        const [user] = await db
          .select()
          .from(s.users)
          .where(eq(s.users.id, userAuth.uid))
          .limit(1)
          .execute();

        if (!user) {
          return c.json(
            { success: false, data: null, message: "User not found" },
            404
          );
        }

        const currentFavorites = user.favorites || [];
        const updatedFavorites = currentFavorites.filter(
          (fav: any) => fav.id !== propertyId
        );

        const [result] = await db.updateAsUser(
          userAuth.uid,
          s.users,
          { favorites: updatedFavorites },
          eq(s.users.id, userAuth.uid)
        );

        return c.json({ success: true, data: result }, 200);
      } catch (error: any) {
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  // Register new user (public endpoint with OTPless token)
  .post(
    "/register",
    validateOtplessToken,
    zValidator("json", registrationSchema),
    async (c) => {
      try {
        const phoneNumber = c.get("phoneNumber");
        const authJWT = c.get("authJWT");
        const requestData = c.req.valid("json");

        // Check if user already exists
        const [existingUser] = await db
          .select()
          .from(s.users)
          .where(eq(s.users.mobileNumber, phoneNumber))
          .limit(1)
          .execute();

        if (existingUser) {
          return c.json(
            { success: false, data: null, message: "User already exists" },
            409
          );
        }

        // Create new user
        const userData = {
          ...requestData,
          mobileNumber: phoneNumber,
          whatsappNumber: requestData.whatsappNumber || phoneNumber,
          favorites: [],
        };

        const [newUser] = await db.insert(s.users).values(userData).returning();

        if (!newUser) {
          return c.json(
            { success: false, data: null, message: "Failed to register user" },
            500
          );
        }

        // Set JWT token in response header
        c.header("x-auth-jwt", authJWT);

        return c.json(
          {
            success: true,
            data: newUser,
            message: "User registered successfully",
          },
          201
        );
      } catch (error: any) {
        console.error("Registration error:", error);
        return c.json(
          { success: false, data: null, message: "Registration failed" },
          500
        );
      }
    }
  );

export default users;
export type UsersType = typeof users;
