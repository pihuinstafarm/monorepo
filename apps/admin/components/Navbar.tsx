"use client";
import { Navbar, NavbarBrand, Button } from "flowbite-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getAuth, onAuthStateChanged, User } from "firebase/auth";
import { app } from "@/utils/firebase";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { revalidateAfterLogin } from "@/actions/loginActions";

export default function AdminNavbar() {
  const [user, setUser] = useState<User | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const auth = getAuth(app);
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      
      if (user) {
        try {
          // Refresh token periodically to keep it valid
          const token = await user.getIdToken(true);
          Cookies.set("jarvis-admin-token", token, {
            expires: 1, // 1 day
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
          });
        } catch (error) {
          console.error("Error refreshing token:", error);
        }
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Refresh token every 30 minutes to prevent expiration
  useEffect(() => {
    if (!user) return;

    const refreshToken = async () => {
      try {
        const token = await user.getIdToken(true);
        Cookies.set("jarvis-admin-token", token, {
          expires: 1,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
        });
      } catch (error) {
        console.error("Error refreshing token:", error);
      }
    };

    const interval = setInterval(refreshToken, 30 * 60 * 1000); // 30 minutes
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = async () => {
    try {
      const auth = getAuth(app);
      await auth.signOut();
      Cookies.remove("jarvis-admin-token");
      await revalidateAfterLogin();
      router.push("/");
    } catch (err) {
      console.log(err);
      return toast.error("Logout error");
    }
  };

  return (
    <Navbar 
      className={`
        mx-0 md:mx-3 
        mt-0 md:mt-3 
        flex min-h-16 md:min-h-18 
        flex-row items-center justify-between
        ${isMobile ? 'pl-16' : 'pl-4'}
        pr-4
        shadow-sm
      `}
    >
      <NavbarBrand as={Link} href="/admin">
        <span className="self-center text-lg md:text-xl font-semibold whitespace-nowrap dark:text-white">
          Jarvis Admin
        </span>
      </NavbarBrand>
      <div className="flex items-center gap-2 md:gap-4">
        {user && (
          <div className="flex items-center gap-2 md:gap-4">
            <span className="text-xs md:text-sm text-black dark:text-white hidden sm:block">
              {user.email}
            </span>
            <span className="text-xs md:text-sm text-black dark:text-white sm:hidden">
              {user.email?.split('@')[0]}
            </span>
            <Button 
              color="red"
              size={isMobile ? "xs" : "sm"}
              onClick={handleLogout}
              className="text-xs md:text-sm"
            >
              Logout
            </Button>
          </div>
        )}
      </div>
    </Navbar>
  );
}