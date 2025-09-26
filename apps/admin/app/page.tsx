"use client";

import { Button } from "flowbite-react";
import { app } from "@/utils/firebase";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
} from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import Link from "next/link";
import { revalidateAfterLogin } from "@/actions/loginActions";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>();
  const router = useRouter();

  useEffect(() => {
    const auth = getAuth(app);
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      
      if (user) {
        try {
          // Always refresh the token when auth state changes
          const token = await user.getIdToken(true); // force refresh
          Cookies.set("jarvis-admin-token", token, {
            expires: 1, // 1 day
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
          });
          await revalidateAfterLogin();
        } catch (error) {
          console.error("Error setting token:", error);
        }
      } else {
        // Remove cookie when user logs out
        Cookies.remove("jarvis-admin-token");
      }
    });

    return unsubscribe;
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const auth = getAuth(app);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      if (result.user) {
        // Get the Firebase ID token with force refresh
        const token = await result.user.getIdToken(true);
        
        // Store the token with proper expiration
        Cookies.set("jarvis-admin-token", token, {
          expires: 1, // 1 day
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
        });
        
        await revalidateAfterLogin();
        
        // Add a small delay to ensure cookie is set before navigation
        setTimeout(() => {
          router.push("/admin");
        }, 100);
      } else {
        console.log("No user passed.");
      }
    } catch (error) {
      console.error("Error signing in with Google:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-24 dark:bg-gray-900">
      {user !== undefined &&
        (user ? (
          <Link href="/admin">
            <h4 className="rounded-lg bg-blue-600 p-3 text-white">
              Open Admin Panel
            </h4>
          </Link>
        ) : (
          <Button size="xl" disabled={loading} onClick={handleLogin}>
            {loading ? "Logging in..." : "Login with Google"}
          </Button>
        ))}
    </main>
  );
}