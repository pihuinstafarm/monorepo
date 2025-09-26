import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import * as jwt from "hono/jwt";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import type { JWTPayload } from "hono/utils/jwt/types";
import { eq, or } from "@repo/db/drizzle-orm";
import { listingService } from "@repo/services/listing-service";

export type Admin = {
  email?: string;
  phoneNumber?: string;
  name?: string;
  uid: string;
};

export type AuthUser = {
  uid: string;
  phoneNumber: string;
};

type UserJWTPatload<T = AuthUser | Admin> = Awaited<JWTPayload> & T;

const USER_JWT_SECRET =
  process.env.USER_JWT_SECRET || "user_jwt_secret_123_12121212121!";

async function verifyOwnJWT<T>(token: string) {
  try {
    const decoded = (await jwt.verify(
      token,
      USER_JWT_SECRET,
      "HS256"
    )) as UserJWTPatload<T>;
    if (decoded && decoded.uid) {
      return decoded as T;
    }
  } catch (err) {}
  return null;
}

export async function generateUserJWT(user: AuthUser | Admin): Promise<string> {
  const payload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + 60 * 60, // 1 hour expiry
    iat: Math.floor(Date.now() / 1000),
  };

  return await jwt.sign(payload, USER_JWT_SECRET);
}

export async function validateWithOtpless(token: string) {
  const otplessRes = await fetch(
    "https://user-auth.otpless.app/auth/v1/validate/token",
    {
      method: "POST",
      headers: {
        clientId: process.env.OTPLESS_CLIENT_ID || "<api-key>",
        clientSecret: process.env.OTPLESS_CLIENT_SECRET || "<api-key>",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token }),
    }
  );

  if (!otplessRes.ok) {
    throw new Error("Otpless validation failed");
  }

  const otplessData = await otplessRes.json();

  if (
    otplessData.status !== "SUCCESS" ||
    !otplessData.identities ||
    !Array.isArray(otplessData.identities)
  ) {
    throw new Error("Invalid Otpless response");
  }

  const mobileIdentity = otplessData.identities.find(
    (id: any) => id.identityType === "MOBILE" && id.verified
  );

  if (!mobileIdentity) {
    throw new Error("Mobile identity not found or not verified");
  }
  const phoneNumber =
    mobileIdentity.identityValue.startsWith("91") &&
    mobileIdentity.identityValue.length === 12
      ? mobileIdentity.identityValue.slice(2)
      : mobileIdentity.identityValue;

  return phoneNumber as string;
}

const ALLOWED_ORIGINS = [
  "https://devadmin.instafarms.in",
  "https://admin.instafarms.in",
  "http://localhost:3016",
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:3013",
  "https://v2.instafarms.in",
  "https://listing-v1.instafarms.in",
  "http://localhost:3133",
  "http://localhost:3300"
];

const AUTH_ERROR_MESSAGE =
  "Oops! Invalid Login or Login session expired... Please login again.";

function validateOrigin(origin: string | undefined): void {
  return;
  if (!origin || !ALLOWED_ORIGINS.includes(origin)) {
    throw new HTTPException(403, {
      message: "Access denied from this origin.",
    });
  }
}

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
      const decoded = await verifyOwnJWT<Admin>(token);
      if (decoded && decoded.phoneNumber) {
        return decoded.phoneNumber;
      }
    }
  }
  if (otpLessHeader) {
    try {
      return await validateWithOtpless(otpLessHeader!);
    } catch (error) {}
  }

  throw new HTTPException(401, { message: AUTH_ERROR_MESSAGE });
}

async function getAdminByPhoneNumber(phoneNumber: string): Promise<Admin> {
  const [admin] = await db
    .select()
    .from(s.admins)
    .where(eq(s.admins.phoneNumber, phoneNumber))
    .limit(1);

  if (!admin) {
    throw new HTTPException(401, { message: AUTH_ERROR_MESSAGE });
  }

  return {
    email: admin.email,
    phoneNumber: admin.phoneNumber,
    name: `${admin.firstName} ${admin.lastName}`,
    uid: admin.id,
  };
}

export const requireAuth = createMiddleware<{
  Variables: {
    authUser: Admin;
  };
}>(async (c, next) => {
  const origin = c.req.header("origin");
  validateOrigin(origin);

  const authHeader = c.req.header("authorization");
  const otpLessHeader = c.req.header("x-otpless-token");
  const phoneNumber = await extractPhoneNumber(authHeader, otpLessHeader);
  const userAuth = await getAdminByPhoneNumber(phoneNumber);

  c.set("authUser", userAuth);
  c.header("x-auth-jwt", await generateUserJWT(userAuth));

  return await next();
});

export const requireUserAuth = createMiddleware<{
  Variables: {
    userAuth: AuthUser;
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

  // 🔹 Decide app context
  const appType = (c.req.header("x-app-type") || "main").toLowerCase();

  let phoneNumber: string | undefined;

  const decoded = await verifyOwnJWT<AuthUser>(token);
  // console.log("Decoded JWT:", decoded);
  if (decoded?.phoneNumber && decoded.uid) {
    phoneNumber = decoded.phoneNumber;
    // console.log("Using phone from JWT:", phoneNumber);
  } else {
    try {
      phoneNumber = await validateWithOtpless(token);
      // console.log("Using phone from Otpless:", phoneNumber);
    } catch (error) {
      // console.log("JWT verification failed:", error);
      throw new HTTPException(401, { message: AUTH_ERROR_MESSAGE });
    }
  }

  // 🔹 Fetch user per app type
  let user: { id: string; mobileNumber: string } | undefined | null;

  if (appType === "listing") {
    // listing backend behavior: get or create
    user = await listingService.getOrCreateUserByMobile(phoneNumber!);
  } else {
    // main site behavior: customers table
    const [customer] = await db
      .select()
      .from(s.customers)
      .where(eq(s.customers.mobileNumber, phoneNumber))
      .limit(1);
    user = customer;
  }

  if (!user) {
    // console.log("No user found for phone:", phoneNumber);
    throw new HTTPException(401, { message: AUTH_ERROR_MESSAGE });
  }


  const userAuth: AuthUser = { phoneNumber: user.mobileNumber, uid: user.id };

  c.set("userAuth", userAuth);
  c.header("x-auth-jwt", await generateUserJWT(userAuth));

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

  const tempAuthUser: AuthUser = {
    phoneNumber,
    uid: "temp",
  };

  const authJWT = await generateUserJWT(tempAuthUser);

  c.set("phoneNumber", phoneNumber);
  c.set("authJWT", authJWT);

  return await next();
});

export const optionalAuth = createMiddleware<{
  Variables: {
    authUser?: AuthUser;
  };
}>(async (c, next) => {
  const authHeader = c.req.header("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return await next();
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return await next();
  }

  // 🔹 Decide app context
  const appType = (c.req.header("x-app-type") || "main").toLowerCase();

  const decoded = await verifyOwnJWT<Admin | AuthUser>(token);
  if (decoded && "phoneNumber" in decoded && decoded.phoneNumber) {
    const authUser: AuthUser = {
      phoneNumber: decoded.phoneNumber,
      uid: decoded.uid,
    };
    c.set("authUser", authUser);
    return await next();
  }

  try {
    const phoneNumber = await validateWithOtpless(token);

    let user: { id: string; mobileNumber: string } | undefined | null;

    if (appType === "listing") {
      // listing behavior: find only (do not create in optionalAuth)
      user = await listingService.findUserByMobile(phoneNumber);
    } else {
      const [customer] = await db
        .select()
        .from(s.customers)
        .where(eq(s.customers.mobileNumber, phoneNumber))
        .limit(1);
      user = customer;
    }

    if (user) {
      const authUser: AuthUser = { phoneNumber: user.mobileNumber, uid: user.id };
      c.set("authUser", authUser);
      c.header("x-auth-jwt", await generateUserJWT(authUser));
    }
  } catch (error) {}

  return await next();
});
