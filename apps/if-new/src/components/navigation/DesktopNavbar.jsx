"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { COLORS } from "@/utils/constants/colors";
import { FONTS } from "@/utils/constants/fonts";

const navigationLinks = [
    { href: "/", label: "Home" },
    { href: "/list-property", label: "List your Property" },
    { href: "/planning", label: "Planning for event?" },
];

export default function DesktopNavbar() {
    const pathname = usePathname();

    return (
        <header
            className="w-full h-[90px] flex justify-between items-center px-5 md:px-10 xl:px-20 py-[19px] bg-white border-b"
            style={{ borderColor: COLORS.BORDER }}
        >
            {/* Logo */}
            <Link href="/" className="flex items-center gap-[10px]">
                <Image src="/logo/mainlogo.png" alt="Insta Farm Logo" width={20} height={24} priority />
                <span
                    className="font-extrabold text-xl md:text-[25px] leading-[120%] capitalize"
                    style={{ fontFamily: FONTS.LOGO, color: COLORS.TEXT_PRIMARY }}
                >
                    Insta Farm
                </span>
            </Link>

            {/* Links */}
            <nav
                className="flex items-center gap-6 lg:gap-10 xl:gap-12 h-[52px]"
            >
                {navigationLinks.map((link) => {
                    const isActive = pathname === link.href;
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            style={{ fontFamily: FONTS.NAV_LINK }}
                            className={`relative font-medium text-[16px] leading-5 whitespace-nowrap ${isActive ? "text-brand-green" : "text-text-primary"} ${isActive ? "after:content-[''] after:absolute after:-bottom-2 after:left-1/2 after:-translate-x-1/2 after:w-2 after:h-2 after:rounded-full after:bg-brand-green" : ""}`}
                        >
                            {link.label}
                        </Link>
                    );
                })}
            </nav>

            {/* Login Button */}
            <div className="flex items-center gap-4 h-[52px]">
                <Link href="/login">
                    <button
                        className="flex items-center justify-center gap-[10px] w-[130px] h-[52px] px-7 py-[18px] rounded-[21px] border font-medium text-[16px] text-white"
                        style={{ background: COLORS.BRAND_GREEN, borderColor: COLORS.BRAND_GREEN_DARK }}
                    >
                        Log in
                        <span className="inline-block w-[17px] h-4 border-2 border-white border-l-0 border-t-0 rotate-[-45deg]" />
                    </button>
                </Link>
            </div>
        </header>
    );
}