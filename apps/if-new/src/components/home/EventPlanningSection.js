import React from 'react';
import { COLORS } from "@/utils/constants/colors";

const EventPlanningSection = () => {
    const eventImages = [
        {
            id: 1,
            src: "/planner/planning4.png", 
            alt: "Outdoor wedding setup with string lights",
            gradient: 'linear-gradient(135deg, #8B5CF6, #A855F7)'
        },
        {
            id: 2,
            src: "/planner/planning2.png",
            alt: "Beautiful A-frame cabin with lighting"
        },
        {
            id: 3,
            src: "/planner/planning1.png", 
            alt: "Garden party setup"
        },
        {
            id: 4,
            src: "/planner/planning3.png",
            alt: "Rustic event venue",
            gradient: 'linear-gradient(135deg, #F97316, #EA580C)'
        }
    ];

    const PlayButton = () => (
        <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-full p-2 sm:p-3">
            <svg className="w-4 h-4 sm:w-6 sm:h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
            </svg>
        </div>
    );

    return (
        <div className="overflow-x-hidden">
            {/* Event Planning CTA Section */}
            <section
                className="px-4 sm:px-6 lg:px-8 relative overflow-hidden"
                style={{ backgroundColor: '#E0FFE5' }}
            >
                <div className="max-w-7xl mx-auto">
                    {/* Text Content */}
                    <div className="text-center mb-8 sm:mb-12 py-8 sm:py-12">
                        <p className="text-sm sm:text-base lg:text-lg font-medium mb-3 sm:mb-4 px-4" style={{ color: COLORS.BRAND_GREEN }}>
                            Tell Us What You&apos;re Dreaming Of — We&apos;ll Handle The Rest.
                        </p>
                        <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-6 sm:mb-8 text-gray-900 leading-tight px-4 max-w-4xl mx-auto">
                            Planning Something Big Or Small Event? Let&apos;s Make It Magical.
                        </h2>
                        <button
                            className="text-white px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 rounded-full hover:opacity-90 transition-all duration-300 text-sm sm:text-base lg:text-lg font-medium"
                            style={{ backgroundColor: COLORS.BRAND_GREEN }}
                        >
                            Start your event enquiry now →
                        </button>
                    </div>

                    {/* Event Images Grid - Responsive Layout */}
                    <div className="mt-8 sm:mt-12 lg:mt-16">
                        {/* Desktop and Tablet Layout (md and up) */}
                        <div className="hidden md:flex justify-center items-end scale-100 sm:scale-110 lg:scale-125">
                            {/* Left side image - 25% height */}
                            <div className="relative group cursor-pointer overflow-hidden rounded-t-2xl w-40 lg:w-56 h-24 lg:h-32">
                                <div
                                    className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                                    style={{
                                        background: eventImages[0].gradient || `url("${eventImages[0].src}") center/cover`
                                    }}
                                >
                                    <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <PlayButton />
                                    </div>
                                </div>
                            </div>

                            <div className="gap-3 lg:gap-6 flex">
                                {/* Center left image - 75% height */}
                                <div className="relative group cursor-pointer overflow-hidden rounded-t-2xl w-40 lg:w-56 h-60 lg:h-80">
                                    <div
                                        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                                        style={{
                                            background: `url("${eventImages[1].src}") center/cover`
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <PlayButton />
                                        </div>
                                    </div>
                                </div>

                                {/* Center right image - 75% height */}
                                <div className="relative group cursor-pointer overflow-hidden rounded-t-2xl w-40 lg:w-56 h-60 lg:h-80">
                                    <div
                                        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                                        style={{
                                            background: `url("${eventImages[2].src}") center/cover`
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <PlayButton />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right side image - 25% height */}
                            <div className="relative group cursor-pointer overflow-hidden rounded-t-2xl w-40 lg:w-56 h-24 lg:h-32">
                                <div
                                    className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                                    style={{
                                        background: eventImages[3].gradient || `url("${eventImages[3].src}") center/cover`
                                    }}
                                >
                                    <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <PlayButton />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Mobile Layout (sm and below) */}
                        <div className="md:hidden">
                            {/* Top row - 2 images */}
                            <div className="flex gap-2 sm:gap-3 mb-2 sm:mb-3 justify-center">
                                <div className="relative group cursor-pointer overflow-hidden rounded-t-xl w-36 sm:w-44 h-24 sm:h-28">
                                    <div
                                        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                                        style={{
                                            background: eventImages[0].gradient || `url("${eventImages[0].src}") center/cover`
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <PlayButton />
                                        </div>
                                    </div>
                                </div>
                                <div className="relative group cursor-pointer overflow-hidden rounded-t-xl w-36 sm:w-44 h-24 sm:h-28">
                                    <div
                                        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                                        style={{
                                            background: `url("${eventImages[1].src}") center/cover`
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <PlayButton />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Bottom row - 2 images */}
                            <div className="flex gap-2 sm:gap-3 justify-center">
                                <div className="relative group cursor-pointer overflow-hidden rounded-t-xl w-36 sm:w-44 h-24 sm:h-28">
                                    <div
                                        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                                        style={{
                                            background: `url("${eventImages[2].src}") center/cover`
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <PlayButton />
                                        </div>
                                    </div>
                                </div>
                                <div className="relative group cursor-pointer overflow-hidden rounded-t-xl w-36 sm:w-44 h-24 sm:h-28">
                                    <div
                                        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                                        style={{
                                            background: eventImages[3].gradient || `url("${eventImages[3].src}") center/cover`
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <PlayButton />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* "Let's work together" Text Section - Fixed Responsive Text */}
            <section className="py-16 sm:py-20 lg:py-28 bg-white overflow-hidden">
                <div className="w-full px-4">
                    <div className="text-center md:text-left">
                        {/* Mobile and Tablet - Centered, shorter text */}
                        <div className="md:hidden">
                            <h3 className="font-semibold text-gray-900 leading-none mb-2" style={{ fontSize: 'clamp(2rem, 8vw, 4rem)' }}>
                                Let&apos;s work
                            </h3>
                            <h3 className="font-semibold text-gray-900 leading-none" style={{ fontSize: 'clamp(2rem, 8vw, 4rem)' }}>
                                together
                            </h3>
                        </div>
                        
                        {/* Desktop - Original scrolling text effect */}
                        <div className="hidden md:block">
                            <h3 className="font-semibold text-gray-900 whitespace-nowrap leading-none" style={{ fontSize: 'clamp(3rem, 9vw, 15rem)' }}>
                                Let&apos;s work together. Let&apos;s w
                            </h3>
                            <h3 className="font-semibold text-gray-900 whitespace-nowrap leading-none" style={{ fontSize: 'clamp(3rem, 9vw, 15rem)' }}>
                                ork together. Let&apos;s work togeth
                            </h3>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default EventPlanningSection;