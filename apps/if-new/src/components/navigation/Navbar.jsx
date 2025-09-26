"use client";

import { useIsMobile } from "@/hooks/common/useIsMobile";
import DesktopNavbar from "./DesktopNavbar";
import MobileNavbar from "./MobileNavbar";

export default function Navbar() {
    const isMobile = useIsMobile();

    // Prevents a flash of the wrong navbar on initial load by waiting
    // for the client-side hook to determine the screen size.
    if (isMobile === null) {
        return null; // You could also render a skeleton loader here
    }

    return isMobile ? <MobileNavbar /> : <DesktopNavbar />;
}