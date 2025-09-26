"use client"

import React, { useState } from 'react';
import { COLORS } from "@/utils/constants/colors";
import { FONTS } from "@/utils/constants/fonts";

const EventPlanningPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        eventType: '',
        mobileNumber: '',
        message: ''
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Form submitted:', formData);
    };

    return (
        <div className="min-h-screen overflow-x-hidden" style={{ backgroundColor: '#E0FFE5' }}>
            {/* Form Section */}
            <section className="px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-start">
                        
                        {/* Left Section - Text Content */}
                        <div className="space-y-6 lg:space-y-8 order-2 lg:order-1">
                            <div>
                                <p 
                                    className="text-2xl sm:text-3xl lg:text-4xl font-medium mb-4 sm:mb-6 tracking-wide"
                                    style={{ 
                                        color: COLORS.BRAND_GREEN,
                                        fontFamily: FONTS.FORM
                                    }}
                                >
                                    Register Today
                                </p>
                                
                                <h1 
                                    className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl text-gray-900 leading-tight mb-6 sm:mb-8"
                                    style={{ fontFamily: FONTS.FORM }}
                                >
                                    Planning Something Big Or Small Event? Let&apos;s Make It Magical.
                                </h1>
                                
                                <p 
                                    className="text-base sm:text-lg text-gray-700 leading-relaxed"
                                    style={{ fontFamily: FONTS.FORM }}
                                >
                                    From Dreamy Weddings To Wild Birthday Bashes And Serene Corporate 
                                    Retreats — We&apos;ve Got The Perfect Farmhouse Setting For It All.
                                </p>
                            </div>
                        </div>

                        {/* Right Section - Registration Form */}
                        <div className="space-y-6 order-1 lg:order-2">
                            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                                
                                {/* Name Field */}
                                <div>
                                    <label 
                                        htmlFor="name" 
                                        className="block text-sm font-semibold text-gray-700 mb-2 sm:mb-3"
                                        style={{ fontFamily: FONTS.FORM }}
                                    >
                                        Name
                                    </label>
                                    <div className="relative">
                                        <select
                                            id="name"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            className="w-full px-3 py-3 sm:px-4 sm:py-4 border border-gray-300 rounded-xl focus:ring-2 focus:border-transparent appearance-none bg-white text-gray-500 shadow-sm text-sm sm:text-base"
                                            style={{ 
                                                fontFamily: FONTS.FORM,
                                                focusRingColor: COLORS.BRAND_GREEN 
                                            }}
                                        >
                                            <option value="">Select</option>
                                            <option value="mr">Mr.</option>
                                            <option value="mrs">Mrs.</option>
                                            <option value="ms">Ms.</option>
                                            <option value="dr">Dr.</option>
                                        </select>
                                        <div className="absolute inset-y-0 right-0 flex items-center px-3 sm:px-4 pointer-events-none">
                                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>

                                {/* Event Type and Mobile Number Row */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                    <div>
                                        <label 
                                            htmlFor="eventType" 
                                            className="block text-sm font-semibold text-gray-700 mb-2 sm:mb-3"
                                            style={{ fontFamily: FONTS.FORM }}
                                        >
                                            Event Type
                                        </label>
                                        <div className="relative">
                                            <select
                                                id="eventType"
                                                name="eventType"
                                                value={formData.eventType}
                                                onChange={handleInputChange}
                                                className="w-full px-3 py-3 sm:px-4 sm:py-4 border border-gray-300 rounded-xl focus:ring-2 focus:border-transparent appearance-none bg-white text-gray-500 shadow-sm text-sm sm:text-base"
                                                style={{ 
                                                    fontFamily: FONTS.FORM,
                                                    focusRingColor: COLORS.BRAND_GREEN 
                                                }}
                                            >
                                                <option value="">Select</option>
                                                <option value="wedding">Wedding</option>
                                                <option value="birthday">Birthday Party</option>
                                                <option value="corporate">Corporate Event</option>
                                                <option value="anniversary">Anniversary</option>
                                                <option value="other">Other</option>
                                            </select>
                                            <div className="absolute inset-y-0 right-0 flex items-center px-3 sm:px-4 pointer-events-none">
                                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label 
                                            htmlFor="mobileNumber" 
                                            className="block text-sm font-semibold text-gray-700 mb-2 sm:mb-3"
                                            style={{ fontFamily: FONTS.FORM }}
                                        >
                                            Mobile number
                                        </label>
                                        <input
                                            type="tel"
                                            id="mobileNumber"
                                            name="mobileNumber"
                                            value={formData.mobileNumber}
                                            onChange={handleInputChange}
                                            placeholder="+91 0000000000"
                                            className="w-full px-3 py-3 sm:px-4 sm:py-4 border border-gray-300 rounded-xl focus:ring-2 focus:border-transparent bg-white shadow-sm text-sm sm:text-base"
                                            style={{ 
                                                fontFamily: FONTS.FORM,
                                                focusRingColor: COLORS.BRAND_GREEN 
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Message Field */}
                                <div>
                                    <label 
                                        htmlFor="message" 
                                        className="block text-sm font-semibold text-gray-700 mb-2 sm:mb-3"
                                        style={{ fontFamily: FONTS.FORM }}
                                    >
                                        Message
                                    </label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        rows={4}
                                        value={formData.message}
                                        onChange={handleInputChange}
                                        placeholder="Type here..."
                                        className="w-full px-3 py-3 sm:px-4 sm:py-4 border border-gray-300 rounded-xl focus:ring-2 focus:border-transparent resize-none bg-white shadow-sm text-sm sm:text-base sm:rows-5"
                                        style={{ 
                                            fontFamily: FONTS.FORM,
                                            focusRingColor: COLORS.BRAND_GREEN 
                                        }}
                                    />
                                </div>

                                {/* Submit Button */}
                                <div className="pt-2 sm:pt-4">
                                    <button
                                        type="submit"
                                        className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 text-white rounded-xl hover:opacity-90 transition-all duration-300 font-semibold flex items-center justify-center gap-2 text-base sm:text-lg shadow-lg"
                                        style={{ 
                                            backgroundColor: COLORS.BRAND_GREEN,
                                            fontFamily: FONTS.FORM
                                        }}
                                    >
                                        SUBMIT
                                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            {/* Images Section */}
            <section className="px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8 lg:mt-10">
                <div className="max-w-7xl mx-auto">
                    <div className="flex justify-center items-end transform scale-75 sm:scale-90 md:scale-100 lg:scale-110 xl:scale-125 overflow-hidden">
                        {/* Left side image - planning4.png */}
                        <div className="relative group cursor-pointer overflow-hidden rounded-t-3xl w-32 sm:w-40 md:w-48 lg:w-56 xl:w-64 h-20 sm:h-28 md:h-32 lg:h-40 xl:h-48 flex-shrink-0">
                            <div
                                className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                                style={{
                                    background: `url("/planner/planning4.png") center/cover`,
                                    backgroundColor: '#8B5CF6'
                                }}
                            >
                                <div className="absolute inset-0 bg-black bg-opacity-10 group-hover:bg-opacity-20 transition-all duration-300"></div>
                            </div>
                        </div>

                        {/* Center left image - planning2.png */}
                        <div className="relative group cursor-pointer overflow-hidden rounded-t-3xl w-32 sm:w-40 md:w-48 lg:w-56 xl:w-64 h-32 sm:h-40 md:h-48 lg:h-64 xl:h-80 mr-1 sm:mr-2 md:mr-4 flex-shrink-0">
                            <div
                                className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                                style={{
                                    background: `url("/planner/planning2.png") center/cover`,
                                    backgroundColor: '#2D5A27'
                                }}
                            >
                                <div className="absolute inset-0 bg-black bg-opacity-10 group-hover:bg-opacity-20 transition-all duration-300"></div>
                            </div>
                        </div>

                        {/* Center right image - planning1.png */}
                        <div className="relative group cursor-pointer overflow-hidden rounded-t-3xl w-32 sm:w-40 md:w-48 lg:w-56 xl:w-64 h-32 sm:h-40 md:h-48 lg:h-64 xl:h-80 ml-1 sm:ml-2 md:ml-4 flex-shrink-0">
                            <div
                                className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                                style={{
                                    background: `url("/planner/planning1.png") center/cover`,
                                    backgroundColor: '#8B6914'
                                }}
                            >
                                <div className="absolute inset-0 bg-black bg-opacity-10 group-hover:bg-opacity-20 transition-all duration-300"></div>
                            </div>
                        </div>

                        {/* Right side image - planning3.png */}
                        <div className="relative group cursor-pointer overflow-hidden rounded-t-3xl w-32 sm:w-40 md:w-48 lg:w-56 xl:w-64 h-20 sm:h-28 md:h-32 lg:h-40 xl:h-48 flex-shrink-0">
                            <div
                                className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                                style={{
                                    background: `url("/planner/planning3.png") center/cover`,
                                    backgroundColor: '#F97316'
                                }}
                            >
                                <div className="absolute inset-0 bg-black bg-opacity-10 group-hover:bg-opacity-20 transition-all duration-300"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default EventPlanningPage;