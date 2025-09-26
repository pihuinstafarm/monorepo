"use client";

import { useState, useEffect } from "react";

/**
 * A custom hook to detect if the screen width is within a mobile breakpoint.
 * @param {number} breakpoint - The width in pixels to consider the mobile breakpoint. Defaults to 768.
 * @returns {boolean | null} - Returns true if mobile, false if desktop, or null on initial server render.
 */
export const useIsMobile = (breakpoint = 768) => {
  const [isMobile, setIsMobile] = useState(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < breakpoint) {
        setIsMobile(true);
      } else {
        setIsMobile(false);
      }
    };

    handleResize(); // Set the initial value on client-side mount
    window.addEventListener("resize", handleResize);

    // Cleanup listener on component unmount
    return () => window.removeEventListener("resize", handleResize);
  }, [breakpoint]);

  return isMobile;
};