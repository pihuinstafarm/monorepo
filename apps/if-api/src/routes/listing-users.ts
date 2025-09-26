import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like, and, or } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import {
  requireAuth,
  requireUserAuth,
  generateUserJWT,
  type AuthUser,
  type Admin,
} from "../middleware/auth.ts";
import { ListingService, listingService } from "@repo/services/listing-service";

const routes = new Hono();

// Validation schemas
const isRegisteredSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
});

const getOtpSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
});

const registerSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  otp: z.string().min(6, "OTP must be 6 digits"),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format").optional(),
});

const validateAuthSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  otp: z.string().min(6, "OTP must be 6 digits"),
});

const updateProfileSchema = z.object({
  name: z.string().optional(),
  email: z.string().email("Invalid email format").optional(),
  whatsappNumber: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
});

const addToFavoritesSchema = z.object({
  id: z.string().uuid("Invalid property ID"),
  propertyName: z.string().optional(),
});

const removeFromFavoritesSchema = z.object({
  id: z.string().uuid("Invalid property ID"),
});

const userIdParamSchema = z.object({ id: z.string().uuid() });

const createUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required").optional(),
  mobileNumber: z.string().min(10, "Mobile number must be at least 10 digits"),
  whatsappNumber: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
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

const userRoutes = routes
  // Check if user is registered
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

  // Send OTP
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
          message: "OTP sent successfully",
        });
      } else {
        return c.json({
          success: false,
          message: responseData.message || "Failed to send OTP",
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

  // Register new user
  .post("/register", zValidator("json", registerSchema), async (c) => {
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

      // Generate JWT token
      const userAuth: Admin = {
        uid: newUser.id,
        phoneNumber: newUser.mobileNumber,
        name: newUser.name,
        email: newUser.email || undefined,
      };

      const accessToken = await generateUserJWT(userAuth);

      return c.json({
        success: true,
        documentId: newUser.id,
        accessToken: accessToken,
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

  // Validate OTP and authenticate existing user
  .post("/validate_auth", zValidator("json", validateAuthSchema), async (c) => {
    try {
      const { phone, otp } = c.req.valid("json");
      const formattedPhone = ListingService.formatMobileWithCountryCode("+91", phone);

      // Validate OTP
      const responseData = await validateOTP(otp, formattedPhone);

      if (responseData.type !== "success") {
        return c.json({
          success: false,
          message: responseData.message || "Invalid OTP",
        });
      }

      // Find existing user
      const user = await listingService.findUserByMobile(formattedPhone);

      if (!user) {
        return c.json({
          success: false,
          message: "User not registered. Please register first.",
        });
      }

      // Generate JWT token
      const userAuth: AuthUser = {
        uid: user.id,
        phoneNumber: user.mobileNumber,
      };

      const accessToken = await generateUserJWT(userAuth);

      return c.json({
        success: true,
        documentId: user.id,
        accessToken: accessToken,
        data: user,
        message: "Authentication successful",
      });
    } catch (error: any) {
      console.error("Error validating auth:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Authentication failed",
        },
        500
      );
    }
  })

  // Logout user
  .post("/logout_auth", requireUserAuth, async (c) => {
    try {
      const userAuth = c.get("userAuth");

      // Update user's updatedAt timestamp
      await db
        .update(s.listingUsers)
        .set({ updatedAt: new Date().toISOString() })
        .where(eq(s.listingUsers.id, userAuth.uid));

      return c.json({
        success: true,
        message: "Logged out successfully",
      });
    } catch (error: any) {
      console.error("Error logging out:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Logout failed",
        },
        500
      );
    }
  })

  // Get user profile by ID
  .get(
    "/profile/:id",
    requireUserAuth,
    zValidator("param", userIdParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        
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
        const userData = {
          ...user,
          firstName: user.name?.split(" ")[0] || user.name || "Unknown",
          lastName: user.name?.split(" ").slice(1).join(" ") || "",
          PhoneNumber: user.mobileNumber,
          uid: user.id,
          favorites: [], // Empty array as listing users don't have complex favorites structure
          bankAccounts: [], // Empty array as listing users don't have bank accounts
          addressDetails: {}, // Empty object as listing users don't have address details
        };

        return c.json({
          success: true,
          data: userData,
        });
      } catch (error: any) {
        console.error("Error fetching user:", error);
        return c.json(
          {
            success: false,
            message: error?.message || "Failed to fetch user",
          },
          500
        );
      }
    }
  )

  // Get current user profile
  .get("/profile/me", requireUserAuth, async (c) => {
    try {
      const userAuth = c.get("userAuth");
      console.log("Profile request - userAuth:", userAuth);
      
      const user = await listingService.findUserById(userAuth.uid);
      console.log("Found user:", user);
      
      if (!user) {
        console.log("User not found for uid:", userAuth.uid);
        return c.json(
          {
            success: false,
            message: "User not found",
          },
          404
        );
      }

      // Return user data in legacy-compatible format
      console.log("Processing user data...");
      const userData = {
        ...user,
        firstName: user.name?.split(" ")[0] || user.name || "Unknown",
        lastName: user.name?.split(" ").slice(1).join(" ") || "",
        PhoneNumber: user.mobileNumber,
        uid: user.id,
        favorites: [], // Empty array as listing users don't have complex favorites structure
        bankAccounts: [], // Empty array as listing users don't have bank accounts
        addressDetails: {}, // Empty object as listing users don't have address details
        // Convert date objects to strings to avoid serialization issues
        createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : null,
        updatedAt: user.updatedAt ? new Date(user.updatedAt).toISOString() : null,
      };
      console.log("Processed userData:", userData);

      const response = {
        success: true,
        data: userData,
      };
      console.log("Sending response:", response);
      
      try {
        return c.json(response);
      } catch (jsonError) {
        console.error("JSON serialization error:", jsonError);
        return c.json(
          {
            success: false,
            message: "Failed to serialize response",
          },
          500
        );
      }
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
  })

  // Update current user profile
  .patch("/profile/me", requireUserAuth, zValidator("json", updateProfileSchema), async (c) => {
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

      return c.json({ 
        success: true, 
        data: result,
        message: "Profile updated successfully"
      });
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
  })

  // Add to favorites (simplified - just return success as listing users don't have complex favorites)
  .post("/favorites", requireUserAuth, zValidator("json", addToFavoritesSchema), async (c) => {
    try {
      const userAuth = c.get("userAuth");
      const { id, propertyName } = c.req.valid("json");

      // For listing users, we don't store favorites in the database
      // This endpoint exists for compatibility but doesn't persist data
      return c.json({
        success: true,
        message: "Added to favorites",
        data: {
          propertyId: id,
          propertyName: propertyName || "Property",
          userId: userAuth.uid,
        },
      });
    } catch (error: any) {
      console.error("Error adding to favorites:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Failed to add to favorites",
        },
        500
      );
    }
  })

  // Remove from favorites (simplified - just return success)
  .delete("/favorites", requireUserAuth, zValidator("json", removeFromFavoritesSchema), async (c) => {
    try {
      const userAuth = c.get("userAuth");
      const { id } = c.req.valid("json");

      // For listing users, we don't store favorites in the database
      // This endpoint exists for compatibility but doesn't persist data
      return c.json({
        success: true,
        message: "Removed from favorites",
        data: {
          propertyId: id,
          userId: userAuth.uid,
        },
      });
    } catch (error: any) {
      console.error("Error removing from favorites:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Failed to remove from favorites",
        },
        500
      );
    }
  })

  // Get favorites list (simplified - return empty array)
  .get("/favorites", requireUserAuth, async (c) => {
    try {
      const userAuth = c.get("userAuth");

      // For listing users, we don't store favorites in the database
      // Return empty array for compatibility
      return c.json({
        success: true,
        data: [],
        message: "Favorites fetched successfully",
      });
    } catch (error: any) {
      console.error("Error fetching favorites:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Failed to fetch favorites",
        },
        500
      );
    }
  })

  // Create user (admin endpoint)
  .post("/", requireAuth, zValidator("json", createUserSchema), async (c) => {
    try {
      const data = c.req.valid("json");

      const newUser = await listingService.createUser({
        mobileNumber: data.mobileNumber,
        name: data.name,
        email: data.email,
        gender: data.gender,
        whatsappNumber: data.whatsappNumber,
      });

      if (!newUser) {
        return c.json(
          {
            success: false,
            message: "Failed to create user",
          },
          409
        );
      }

      return c.json(
        {
          success: true,
          data: newUser,
          message: "User created successfully",
        },
        201
      );
    } catch (error: any) {
      console.error("Error creating user:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Failed to create user",
        },
        500
      );
    }
  });

export default userRoutes;
export type UsersType = typeof userRoutes;
