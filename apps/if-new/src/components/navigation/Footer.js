"use client"

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { COLORS } from "@/utils/constants/colors";
import { FONTS } from "@/utils/constants/fonts";

const Footer = () => {
    const pathname = usePathname();
    
    // Define pages that should show the "Browse By Property Type" content
    const propertyBrowsePages = ['/list-property'];
    const showPropertyBrowse = propertyBrowsePages.includes(pathname);

    const quickLinks = [
        { href: "/", label: "Home" },
        { href: "/find-farm-houses", label: "Find Farm houses" },
        { href: "/list-property", label: "List your Property" },
        { href: "/planning", label: "Planning for event?" },
    ];

    const locations = [
        "Shamshabad",
        "Peddagolkonda",
        "Shamirpet",
        "Medchal",
        "TSPA_Moinabad",
        "Kollur",
        "Peddamberpet",
        "Ghatkesar",
        "Kollur",
        "Tukkuguda",
        "Peddamberpet"
    ];

    const topCollections = [
        "Luxury Collections",
        "Big screen Properties",
        "Sports Collection",
        "Kids Friendly",
        "Events",
        "The Aquaplex",
        "Banquet Hall",
        "Urban Getaways",
        "Celebration Gardens",
        "Green Meadows",
        "Home Theatre",
        "Lavish Retreats",
        "Luxe Pools"
    ];

    const socialLinks = [
        { href: "#", icon: "linkedin", label: "LinkedIn" },
        { href: "#", icon: "twitter", label: "Twitter" },
        { href: "#", icon: "youtube", label: "YouTube" },
        { href: "#", icon: "facebook", label: "Facebook" },
    ];

    return (
        <footer style={{ background: "#01130F" }} className="text-white relative">
            {/* Footer Image - Positioned at top right - Responsive */}
            <div className="absolute top-4 right-2 sm:top-6 sm:right-4 md:top-10 md:right-6 lg:right-10 xl:right-20 z-10">
                <Image
                    src="/footer.png"
                    alt="Footer decoration"
                    width={60}
                    height={60}
                    className="opacity-80 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28"
                />
            </div>

            {/* Main Footer Content */}
            <div className="px-4 sm:px-6 md:px-8 lg:px-10 xl:px-20 pt-12 sm:pt-14 lg:pt-16 pb-6 sm:pb-8">
                {/* Hero Section */}
                <div className="text-center mb-12 sm:mb-14 lg:mb-16">
                    {showPropertyBrowse ? (
                        // Browse By Property Type Content
                        <>
                            <h1
                                className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-[48px] font-medium mb-4 sm:mb-6 leading-[120%] capitalize px-4"
                                style={{
                                    fontFamily: 'Source Serif 4, serif',
                                    fontWeight: 500,
                                    letterSpacing: '-2%'
                                }}
                            >
                                Browse By Property Type
                            </h1>
                            <p
                                className="text-base sm:text-lg md:text-xl mb-6 sm:mb-8 text-gray-300 max-w-2xl mx-auto px-4"
                                style={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontWeight: 400,
                                    lineHeight: '140%',
                                    letterSpacing: '0%'
                                }}
                            >
                                Choose the style of stay that suits your escape.
                            </p>

                            {/* Statistics Section - Responsive Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-4 mb-8 sm:mb-12 px-4">
                                <div className="text-center">
                                    <div
                                        className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-2"
                                        style={{ color: COLORS.BRAND_GREEN }}
                                    >
                                        400+
                                    </div>
                                    <p className="text-gray-300 text-sm sm:text-base">Listed farm house</p>
                                </div>
                                <div className="text-center">
                                    <div
                                        className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-2"
                                        style={{ color: COLORS.BRAND_GREEN }}
                                    >
                                        50K
                                    </div>
                                    <p className="text-gray-300 text-sm sm:text-base">Return on investment</p>
                                </div>
                                <div className="text-center">
                                    <div
                                        className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-2"
                                        style={{ color: COLORS.BRAND_GREEN }}
                                    >
                                        10k
                                    </div>
                                    <p className="text-gray-300 text-sm sm:text-base">Global downloads</p>
                                </div>
                            </div>

                            {/* Buttons - Responsive Layout */}
                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-4">
                                <button
                                    className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 rounded-full font-medium text-white flex items-center justify-center gap-2 hover:opacity-90 transition-opacity text-sm sm:text-base"
                                    style={{ background: COLORS.BRAND_GREEN }}
                                >
                                    Get in touch
                                    <span className="inline-block w-3 sm:w-4 h-2.5 sm:h-3 border-2 border-white border-l-0 border-t-0 rotate-[-45deg]" />
                                </button>

                                <button
                                    className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 rounded-full font-medium border border-white bg-white hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
                                    style={{ color: COLORS.BRAND_GREEN }}
                                >
                                    Find Farm houses
                                    <span
                                        className="inline-block w-3 sm:w-4 h-2.5 sm:h-3 border-2 border-l-0 border-t-0 rotate-[-45deg]"
                                        style={{ borderColor: COLORS.BRAND_GREEN }}
                                    />
                                </button>
                            </div>
                        </>
                    ) : (
                        // Default Content - List Your Farmhouse
                        <>
                            <h1
                                className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-[56px] font-medium mb-6 sm:mb-8 leading-[120%] capitalize px-4"
                                style={{
                                    fontFamily: 'Source Serif 4, serif',
                                    fontWeight: 500,
                                    letterSpacing: '-2%'
                                }}
                            >
                                List Your Farmhouse & Earn<br className="hidden sm:block" />
                                <span className="sm:hidden"> </span>With InstaFarm!
                            </h1>

                            {/* Buttons - Responsive Layout */}
                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-4">
                                <button
                                    className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 rounded-full font-medium text-white flex items-center justify-center gap-2 hover:opacity-90 transition-opacity text-sm sm:text-base"
                                    style={{ background: COLORS.BRAND_GREEN }}
                                >
                                    Get in touch
                                    <span className="inline-block w-3 sm:w-4 h-2.5 sm:h-3 border-2 border-white border-l-0 border-t-0 rotate-[-45deg]" />
                                </button>

                                <button
                                    className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 rounded-full font-medium border border-white bg-white hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
                                    style={{ color: COLORS.BRAND_GREEN }}
                                >
                                    Find Farm houses
                                    <span
                                        className="inline-block w-3 sm:w-4 h-2.5 sm:h-3 border-2 border-l-0 border-t-0 rotate-[-45deg]"
                                        style={{ borderColor: COLORS.BRAND_GREEN }}
                                    />
                                </button>
                            </div>
                        </>
                    )}
                </div>

                {/* Links Grid - Responsive */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-6 lg:gap-8 mb-12 sm:mb-14 lg:mb-16">
                    {/* Quick Links */}
                    <div>
                        <h3 className="text-base sm:text-lg font-medium mb-4 sm:mb-6 text-gray-300">Quick links</h3>
                        <ul className="space-y-3 sm:space-y-4">
                            {quickLinks.map((link, index) => (
                                <li key={index}>
                                    <Link
                                        href={link.href}
                                        className="text-white hover:text-gray-300 transition-colors text-sm sm:text-base"
                                        style={{ fontFamily: FONTS.NAV_LINK }}
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Locations - First Column */}
                    <div>
                        <h3 className="text-base sm:text-lg font-medium mb-4 sm:mb-6 text-gray-300">Locations we are</h3>
                        <div className="grid grid-cols-1 gap-3 sm:gap-4">
                            {locations.slice(0, 7).map((location, index) => (
                                <Link
                                    key={index}
                                    href="#"
                                    className="text-white hover:text-gray-300 transition-colors text-sm sm:text-base"
                                    style={{ fontFamily: FONTS.NAV_LINK }}
                                >
                                    {location}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Locations - Second Column (Hidden on mobile, shows remaining locations on larger screens) */}
                    <div className="hidden lg:block">
                        <h3 className="text-lg font-medium mb-6 text-transparent">Locations</h3>
                        <div className="grid grid-cols-1 gap-4">
                            {locations.slice(7).map((location, index) => (
                                <Link
                                    key={index}
                                    href="#"
                                    className="text-white hover:text-gray-300 transition-colors text-sm sm:text-base"
                                    style={{ fontFamily: FONTS.NAV_LINK }}
                                >
                                    {location}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Top Collections */}
                    <div>
                        <h3 className="text-base sm:text-lg font-medium mb-4 sm:mb-6 text-gray-300">Top Collections</h3>
                        <div className="grid grid-cols-1 gap-3 sm:gap-4">
                            {topCollections.slice(0, 7).map((collection, index) => (
                                <Link
                                    key={index}
                                    href="#"
                                    className="text-white hover:text-gray-300 transition-colors text-sm sm:text-base"
                                    style={{ fontFamily: FONTS.NAV_LINK }}
                                >
                                    {collection}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Additional sections on mobile/tablet - Show remaining items */}
                <div className="lg:hidden mb-8 sm:mb-12 grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-6">
                    {/* Remaining Locations on smaller screens */}
                    <div>
                        <div className="grid grid-cols-1 gap-3 sm:gap-4">
                            {locations.slice(7).map((location, index) => (
                                <Link
                                    key={index}
                                    href="#"
                                    className="text-white hover:text-gray-300 transition-colors text-sm sm:text-base"
                                    style={{ fontFamily: FONTS.NAV_LINK }}
                                >
                                    {location}
                                </Link>
                            ))}
                        </div>
                    </div>
                    
                    {/* Remaining Top Collections */}
                    <div>
                        <div className="grid grid-cols-1 gap-3 sm:gap-4">
                            {topCollections.slice(7).map((collection, index) => (
                                <Link
                                    key={index}
                                    href="#"
                                    className="text-white hover:text-gray-300 transition-colors text-sm sm:text-base"
                                    style={{ fontFamily: FONTS.NAV_LINK }}
                                >
                                    {collection}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Contact Info - Responsive Grid */}
                <div
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-12 sm:mb-14 lg:mb-16 p-4 sm:p-6 rounded-lg"
                    style={{ background: "rgba(1, 19, 15, 0.8)" }}
                >
                    <div className="flex items-start sm:items-center gap-3 text-gray-300">
                        <div className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center flex-shrink-0 mt-1 sm:mt-0">
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                            </svg>
                        </div>
                        <span className="text-sm sm:text-base">72548 S Bridge Street, The Hammocks Hyderabad</span>
                    </div>

                    <div className="flex items-center gap-3 text-gray-300">
                        <div className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center flex-shrink-0">
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                                <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02L6.62 10.79z" />
                            </svg>
                        </div>
                        <span className="text-sm sm:text-base">+91 8356356363</span>
                    </div>

                    <div className="flex items-center gap-3 text-gray-300">
                        <div className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center flex-shrink-0">
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.89 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                            </svg>
                        </div>
                        <span className="text-sm sm:text-base">contact@insrafarm.in</span>
                    </div>
                </div>

                {/* Centered Logo - Responsive */}
                <div className="text-center mb-12 sm:mb-14 lg:mb-16">
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 mb-6 sm:mb-8">
                        <div className="relative flex-shrink-0">
                            <Image
                                src="/logo/mainlogo.png"
                                alt="InstaFarms Logo"
                                width={50}
                                height={48}
                                className="sm:w-16 sm:h-16 lg:w-20 lg:h-20"
                                priority
                            />
                        </div>
                        <span
                            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-white capitalize leading-[120%]"
                            style={{
                                fontFamily: 'Source Serif 4',
                                fontWeight: 800,
                                letterSpacing: '0%'
                            }}
                        >
                            InstaFarms
                        </span>
                    </div>
                </div>
            </div>

            {/* Bottom Footer - Legal Links - Responsive */}
            <div className="border-t border-gray-700 px-4 sm:px-6 md:px-8 lg:px-10 xl:px-20 py-4 sm:py-6">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 sm:gap-6">
                    {/* Legal Links */}
                    <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6 text-xs sm:text-sm text-gray-400 order-2 md:order-1">
                        <Link href="/privacy-policy" className="hover:text-white transition-colors underline">
                            Privacy Policy
                        </Link>
                        <Link href="/terms-of-service" className="hover:text-white transition-colors underline">
                            Terms of Service
                        </Link>
                        <Link href="/cookie-policy" className="hover:text-white transition-colors underline">
                            Cookie Policy
                        </Link>
                    </div>

                    {/* Social Links - Responsive */}
                    <div className="flex items-center justify-center gap-3 sm:gap-4 order-1 md:order-2">
                        {socialLinks.map((social, index) => (
                            <Link
                                key={index}
                                href={social.href}
                                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                                aria-label={social.label}
                            >
                                {social.icon === 'linkedin' && (
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
                                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                                    </svg>
                                )}
                                {social.icon === 'twitter' && (
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
                                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                                    </svg>
                                )}
                                {social.icon === 'youtube' && (
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
                                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                                    </svg>
                                )}
                                {social.icon === 'facebook' && (
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
                                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                    </svg>
                                )}
                            </Link>
                        ))}
                    </div>

                    {/* Copyright - Responsive */}
                    <div className="text-xs sm:text-sm text-gray-400 order-3">
                        © 2023 Instafarm. All rights reserved.
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;