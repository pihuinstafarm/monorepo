"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { COLORS } from "@/utils/constants/colors";
import { FONTS } from "@/utils/constants/fonts";
import { AnimatedHamburgerIcon, ActiveArrowIcon, LoginArrowIcon } from "../../utils/icons/icons";

const navigationLinks = [
    { href: "/", label: "Home" },
    { href: "/list-property", label: "List your Property" },
    { href: "/planning", label: "Planning for event?" },
];

export default function MobileNavbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        if (isMenuOpen) setIsMenuOpen(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname]);

    useEffect(() => {
        document.body.style.overflow = isMenuOpen ? 'hidden' : 'unset';
        return () => { document.body.style.overflow = 'unset'; };
    }, [isMenuOpen]);

    return (
        <>
            <header className="w-full h-[72px] bg-white flex items-center justify-center relative z-30">
                <div className="w-full h-10 flex items-center justify-between pl-4 pr-3">
                    <Link href="/" className="flex items-center gap-2 h-8">
                        <Image src="/logo/mainlogo.png" alt="Insta Farm Logo" width={19} height={32} priority />
                        <span className="font-extrabold text-[17.3px] leading-[120%] capitalize" style={{ fontFamily: FONTS.LOGO, color: COLORS.TEXT_PRIMARY }}>
                            Insta Farm
                        </span>
                    </Link>
                    <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="w-10 h-10 p-2 rounded-lg flex items-center justify-center" aria-label="Toggle navigation menu">
                        <AnimatedHamburgerIcon isOpen={isMenuOpen} />
                    </button>
                </div>
            </header>

            <div className={`fixed top-[72px] left-0 right-0 bottom-0 bg-white z-20 shadow-[0px_4px_6px_-2px_#10182808,0px_12px_16px_-4px_#10182814] transition-transform duration-300 ease-in-out ${isMenuOpen ? 'translate-y-0' : '-translate-y-full'}`}>
                <div className="h-full flex flex-col">
                    <nav className="w-full py-6 border-b border-border-color">
                        {navigationLinks.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <Link key={link.href} href={link.href} className="w-full flex justify-start items-center gap-4 py-[30px] px-4">
                                    <span className={`font-semibold ${isActive ? 'text-brand-green' : 'text-gray-800'}`}>{link.label}</span>
                                    {isActive && <ActiveArrowIcon />}
                                </Link>
                            );
                        })}
                    </nav>
                    <div className="flex-grow"></div>
                    <div className="w-full h-[100px] p-4">
                        <Link href="/login" className="w-full">
                            <button className="w-full h-[52px] flex items-center justify-center gap-[10px] px-7 py-[18px] rounded-[21px] text-white font-semibold text-base leading-4 border border-brand-green-dark bg-brand-green">
                                Log in
                                <LoginArrowIcon />
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}