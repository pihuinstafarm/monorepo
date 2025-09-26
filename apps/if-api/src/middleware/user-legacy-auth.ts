import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import * as jwt from "hono/jwt";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import type { JWTPayload } from "hono/utils/jwt/types";
import { eq } from "@repo/db/drizzle-orm";
import { validateWithOtpless } from "./auth.js";

export type LegacyUser = {
  uid: string;
  PhoneNumber: string;
  firstName?: string;
  lastName?: string;
  email?: string;
};

type LegacyUserJWTPayload = Awaited<JWTPayload> & LegacyUser;

const LEGACY_USER_JWT_SECRET =
  process.env.LEGACY_USER_JWT_SECRET ||
  "legacy_user_jwt_secret_123_12121212121!";

async function verifyLegacyUserJWT(token: string): Promise<LegacyUser | null> {
  try {
    const decoded = (await jwt.verify(
      token,
      LEGACY_USER_JWT_SECRET,
      "HS256"
    )) as LegacyUserJWTPayload;
    if (decoded && decoded.uid && decoded.PhoneNumber) {
      return decoded as LegacyUser;
    }
  } catch (err) {}
  return null;
}

export async function generateLegacyUserJWT(user: LegacyUser): Promise<string> {
  const payload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7 days expiry for legacy compatibility
    iat: Math.floor(Date.now() / 1000),
  };

  return await jwt.sign(payload, LEGACY_USER_JWT_SECRET);
}

const AUTH_ERROR_MESSAGE =
  "Oops! Invalid Login or Login session expired... Please login again.";

async function extractPhoneNumber(
  authHeader?: string,
  otpLessHeader?: string
): Promise<string> {
  if (!authHeader && !otpLessHeader) {
    throw new HTTPException(401, { message: AUTH_ERROR_MESSAGE });
  }

  if (authHeader) {
    if (!authHeader.startsWith("Bearer ")) {
      throw new HTTPException(401, { message: AUTH_ERROR_MESSAGE });
    }

    const token = authHeader.split(" ")[1];
    if (token) {
      const decoded = await verifyLegacyUserJWT(token);
      if (decoded && decoded.PhoneNumber) {
        return decoded.PhoneNumber;
      }
    }
  }

  // OTPless validation disabled for now, but middleware structure kept for future
  if (otpLessHeader) {
    try {
      return await validateWithOtpless(otpLessHeader);
    } catch (error) {}
  }

  throw new HTTPException(401, { message: AUTH_ERROR_MESSAGE });
}

async function getLegacyUserByPhoneNumber(
  phoneNumber: string
): Promise<LegacyUser> {
  const [customer] = await db
    .select({
      id: s.customers.id,
      firstName: s.customers.firstName,
      lastName: s.customers.lastName,
      email: s.customers.email,
      mobileNumber: s.customers.mobileNumber,
    })
    .from(s.customers)
    .where(eq(s.customers.mobileNumber, phoneNumber))
    .limit(1);

  if (!customer) {
    throw new HTTPException(401, { message: AUTH_ERROR_MESSAGE });
  }

  return {
    uid: customer.id,
    PhoneNumber: customer.mobileNumber,
    firstName: customer.firstName || undefined,
    lastName: customer.lastName || undefined,
    email: customer.email || undefined,
  };
}

export const requireLegacyUserAuth = createMiddleware<{
  Variables: {
    legacyUser: LegacyUser;
  };
}>(async (c, next) => {
  const authHeader = c.req.header("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new HTTPException(401, { message: AUTH_ERROR_MESSAGE });
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    throw new HTTPException(401, { message: AUTH_ERROR_MESSAGE });
  }

  // Verify JWT token
  const decoded = await verifyLegacyUserJWT(token);
  if (!decoded || !decoded.PhoneNumber) {
    throw new HTTPException(401, { message: AUTH_ERROR_MESSAGE });
  }

  // Get user from database
  const userAuth = await getLegacyUserByPhoneNumber(decoded.PhoneNumber);

  c.set("legacyUser", userAuth);
  c.header("x-auth-jwt", await generateLegacyUserJWT(userAuth));

  return await next();
});

export const optionalLegacyUserAuth = createMiddleware<{
  Variables: {
    legacyUser?: LegacyUser;
  };
}>(async (c, next) => {
  const authHeader = c.req.header("authorization");

  if (!authHeader) {
    return await next();
  }

  try {
    if (!authHeader.startsWith("Bearer ")) {
      return await next();
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return await next();
    }

    // Verify JWT token
    const decoded = await verifyLegacyUserJWT(token);
    if (!decoded || !decoded.PhoneNumber) {
      return await next();
    }

    // Get user from database
    const userAuth = await getLegacyUserByPhoneNumber(decoded.PhoneNumber);
    c.set("legacyUser", userAuth);
    c.header("x-auth-jwt", await generateLegacyUserJWT(userAuth));
  } catch (error) {
    // Continue without authentication
  }

  return await next();
});

export const validateOtplessToken = createMiddleware<{
  Variables: {
    phoneNumber: string;
    authJWT: string;
  };
}>(async (c, next) => {
  const otplessToken = c.req.header("x-otpless-token");

  if (!otplessToken) {
    throw new HTTPException(401, { message: "OTPless token is required" });
  }

  let phoneNumber: string;
  try {
    phoneNumber = await validateWithOtpless(otplessToken);
  } catch (error) {
    throw new HTTPException(401, { message: "Invalid OTPless token" });
  }

  const tempAuthUser: LegacyUser = {
    PhoneNumber: phoneNumber,
    uid: "temp",
  };

  const authJWT = await generateLegacyUserJWT(tempAuthUser);

  c.set("phoneNumber", phoneNumber);
  c.set("authJWT", authJWT);

  return await next();
});
