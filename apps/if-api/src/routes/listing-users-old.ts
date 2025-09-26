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
import { listingService } from "@repo/services/listing-service";

const routes = new Hono();

const createUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required").optional(),
  mobileNumber: z.string().min(10, "Mobile number must be at least 10 digits"),
  whatsappNumber: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
});

const updateUserSchema = z
  .object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    whatsappNumber: z.string().optional(),
    gender: z.enum(["Male", "Female", "Other"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const paginateSchema = z.object({
  pageNumber: z.number().min(1).optional(),
  perPage: z.number().min(1).max(100).optional(),
  searchKey: z.string().nullish(),
  searchBy: z.enum(["name", "email", "mobileNumber"]).optional(),
  orderBy: z
    .enum(["name", "email", "mobileNumber", "createdAt", "updatedAt"])
    .optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid user ID format"),
});

const registrationSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required").optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  whatsappNumber: z.string().optional(),
});

const isRegisteredSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
});

const getOtpSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
});

const legacyRegisterSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  otp: z.string().min(6, "OTP must be 6 digits"),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format").optional(),
});

// MSG91 OTP configuration
const msg91Key = process.env.MSG91_KEY || "unknown";
const msg91OTPTemp = process.env.MSG91_OTP_TEMPLATE || "unknown";

// OTP utility functions
async function sendOTP(phoneNumber: string): Promise<any> {
  const response = await fetch(
    `https://control.msg91.com/api/v5/otp?template_id=${msg91OTPTemp}&otp_length=6&mobile=${phoneNumber}&authkey=${msg91Key}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/JSON",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to send OTP");
  }

  return await response.json();
}

async function validateOTP(otp: string, phoneNumber: string): Promise<any> {
  const response = await fetch(
    `https://control.msg91.com/api/v5/otp/verify?otp=${otp}&mobile=${phoneNumber}`,
    {
      method: "GET",
      headers: {
        authkey: msg91Key,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to validate OTP");
  }

  return await response.json();
}

const users = routes
  // Check if user is registered (public endpoint for login flow)
  .post("/is_registerd", zValidator("json", isRegisteredSchema), async (c) => {
    try {
      const { phone } = c.req.valid("json");
      const formattedPhone = phone.startsWith("+91")
        ? phone
        : `+91${phone.slice(-10)}`;

      const existingUser = await listingService.findUserByMobile(formattedPhone);

      return c.json({
        success: true,
        is_registered: !!existingUser,
        data: existingUser ? { id: existingUser.id } : null,
      });
    } catch (error: any) {
      console.error("Error checking registration:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Unknown error",
        },
        500
      );
    }
  })

  // Send OTP to phone number (public endpoint for login flow)
  .post("/get_otp", zValidator("json", getOtpSchema), async (c) => {
    try {
      const { phone } = c.req.valid("json");
      const formattedPhone = phone.startsWith("+91")
        ? phone
        : `+91${phone.slice(-10)}`;

      const responseData = await sendOTP(formattedPhone);

      if (responseData.type === "success") {
        return c.json({
          success: true,
          message: "OTP sent to registered Phone Number...",
          responseData: responseData,
        });
      } else {
        return c.json({
          success: false,
          message: responseData.message || "Failed to send OTP",
          responseData: responseData,
        });
      }
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Failed to send OTP",
        },
        500
      );
    }
  })

  // Get all listing users
  .get("/", requireAuth, async (c) => {
    try {
      const results = await db
        .select()
        .from(s.listingUsers)
        .orderBy(desc(s.listingUsers.createdAt))
        .execute();

      return c.json({ success: true, data: results }, 200);
    } catch (error: any) {
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Paginate listing users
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

        let baseQuery = db.select().from(s.listingUsers).$dynamic();

        if (searchKey && searchBy) {
          const columnMap = {
            name: s.listingUsers.name,
            email: s.listingUsers.email,
            mobileNumber: s.listingUsers.mobileNumber,
          };
          const searchColumn = columnMap[searchBy] || s.listingUsers.name;
          baseQuery = baseQuery.where(like(searchColumn, `%${searchKey}%`));
        }

        if (orderBy) {
          const columnMap = {
            name: s.listingUsers.name,
            email: s.listingUsers.email,
            mobileNumber: s.listingUsers.mobileNumber,
            createdAt: s.listingUsers.createdAt,
            updatedAt: s.listingUsers.updatedAt,
          };
          const orderColumn = columnMap[orderBy] || s.listingUsers.createdAt;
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

  // Get listing user by ID
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const result = await listingService.findUserById(id);
      
      if (!result) {
        return c.json(
          { success: false, data: null, message: "User not found" },
          404
        );
      }

      return c.json({ success: true, data: result }, 200);
    } catch (error: any) {
      if (error.message === "Invalid UUID format") {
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

  // Create new listing user
  .post("/", requireAuth, zValidator("json", createUserSchema), async (c) => {
    try {
      const requestData = c.req.valid("json");
      
      // Check if user already exists
      const existingUser = await listingService.findUserByMobile(requestData.mobileNumber);
      if (existingUser) {
        return c.json(
          { success: false, data: null, message: "User with this mobile number already exists" },
          409
        );
      }

      const result = await listingService.createUser(requestData);

      return c.json({ success: true, data: result }, 201);
    } catch (error: any) {
      return c.json(
        { success: false, data: null, message: "Failed to create user" },
        500
      );
    }
  })

  // Update listing user
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateUserSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const requestData = c.req.valid("json");

        const result = await listingService.updateUser(id, requestData);

        if (!result) {
          return c.json(
            { success: false, data: null, message: "User not found" },
            404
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

  // Delete listing user
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");

        await db.delete(s.listingUsers).where(eq(s.listingUsers.id, id));

        return c.json(
          { success: true, data: null, message: "User deleted successfully" },
          200
        );
      } catch (error: any) {
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  // Get current user profile (for authenticated users)
  .get("/profile/me", requireUserAuth, async (c) => {
    try {
      const userAuth = c.get("userAuth");
      const user = await listingService.findUserById(userAuth.uid);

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

        const result = await listingService.updateUser(userAuth.uid, requestData);

        if (!result) {
          return c.json(
            { success: false, data: null, message: "User not found" },
            404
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

  // Register new user (legacy OTP-based registration)
  .post("/register", zValidator("json", legacyRegisterSchema), async (c) => {
    try {
      const { phone, otp, name, email } = c.req.valid("json");
      const formattedPhone = phone.startsWith("+91")
        ? phone
        : `+91${phone.slice(-10)}`;

      // Validate OTP
      const responseData = await validateOTP(otp, formattedPhone);

      if (responseData.type !== "success") {
        return c.json({
          success: false,
          message: responseData.message || "Invalid OTP",
        });
      }

      // Check if user already exists
      const existingUser = await listingService.findUserByMobile(formattedPhone);

      if (existingUser) {
        return c.json({
          success: false,
          message: "User already registered with this phone number",
        });
      }

      // Parse name into first and last name
      const nameArray = name.split(" ");
      const firstName = nameArray[0] || name || "Unknown";
      const lastName = nameArray.slice(1).join(" ") || "";

      // Create new user
      const userData = {
        name: name,
        email: email || undefined,
        mobileNumber: formattedPhone,
        whatsappNumber: formattedPhone,
        gender: "Other" as const,
      };

      const newUser = await listingService.createUser(userData);

      if (!newUser) {
        return c.json({
          success: false,
          message: "Failed to create user",
        });
      }

      return c.json({
        success: true,
        documentId: newUser.id,
        data: newUser,
        message: "User registered successfully",
      });
    } catch (error: any) {
      console.error("Error registering user:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Failed to register user",
        },
        500
      );
    }
  })

  // Get user profile by ID (legacy compatibility endpoint)
  .get("/profile/:id", zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      
      // Get user data from listingUsers table
      const user = await listingService.findUserById(id);
      
      if (!user) {
        return c.json(
          {
            success: false,
            message: "User not found",
          },
          404
        );
      }

      // Return user data in legacy-compatible format
      return c.json({
        success: true,
        data: {
          ...user,
          // Add legacy-compatible fields if needed
          firstName: user.name?.split(" ")[0] || user.name || "Unknown",
          lastName: user.name?.split(" ").slice(1).join(" ") || "",
          PhoneNumber: user.mobileNumber,
          uid: user.id,
        },
      });
    } catch (error: any) {
      console.error("Error fetching profile:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Failed to fetch profile",
        },
        500
      );
    }
  });

export default users;
export type UsersType = typeof users;
