import "server-only";
import { cookies } from "next/headers";
import { db } from "@repo/db/db";
import { admins } from "@repo/db/schema";
import { getAuth } from "firebase-admin/auth";
import { eq } from "@repo/db/drizzle-orm";
import { getFirebaseAdmin } from "./firebase-admin"; // Use the getter function

export async function isAdmin() {
  // Get the auth token from the cookies
  const cookie = await cookies();
  const token = cookie.get("jarvis-admin-token")?.value;

  if (!token) {
    throw new Error("You are not logged in.");
  }

  try {
    // Get the Firebase admin app safely
    const { adminApp } = await getFirebaseAdmin();
    
    // Verify the token using the admin app
    const decodedToken = await getAuth(adminApp).verifyIdToken(token);
    const email = decodedToken.email;

    if (!email) {
      throw new Error("Please login again.");
    }

    // Check if user exists in admin table
    const adminUser = await db
      .select()
      .from(admins)
      .where(eq(admins.email, email));

    if (!adminUser || adminUser.length === 0) {
      throw new Error("This account does not have admin access.");
    }

    // Return the admin object instead of just true
    return adminUser[0];
  } catch (error) {
    // If there's any error in token verification or db query, throw error
    console.error("Auth error:", JSON.stringify(error));
    throw new Error("Login Expired. Please logout and login again.");
  }
}