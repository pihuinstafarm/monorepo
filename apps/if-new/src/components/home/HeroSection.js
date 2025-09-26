import React from 'react';
import { COLORS } from "@/utils/constants/colors"; // Adjust path as needed

const HeroSection = () => {

  return (
    <section className="relative h-[400px] sm:h-[500px] md:h-[550px] lg:h-[600px] bg-cover bg-center bg-no-repeat flex items-center justify-center mx-2 sm:mx-4 rounded-2xl sm:rounded-3xl overflow-visible"
      style={{
        background: `url("/home/HeroSection.png") center/cover`,
        // backgroundColor: '#6b7280' // fallback color
      }}>

      <div className="absolute -bottom-8 sm:-bottom-12 md:-bottom-16 left-1/2 transform -translate-x-1/2 w-full max-w-[1200px] px-2 sm:px-4 md:px-6 z-20">
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6 items-center">

            {/* Location */}
            <div className="text-left sm:col-span-1 lg:col-span-1">
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Location</label>
              <div className="flex items-center space-x-2 sm:space-x-3">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                <input
                  type="text"
                  placeholder="Find Locations"
                  className="bg-transparent border-none outline-none text-gray-800 flex-1 text-sm sm:text-base placeholder-gray-400 w-full py-1 sm:py-2"
                />
              </div>
            </div>

            {/* Check in */}
            <div className="text-left sm:col-span-1 lg:col-span-1">
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Check in</label>
              <div className="flex items-center space-x-2 sm:space-x-3">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <input
                  type="text"
                  placeholder="Start date"
                  className="bg-transparent border-none outline-none text-gray-800 flex-1 text-sm sm:text-base placeholder-gray-400 w-full py-1 sm:py-2"
                />
              </div>
            </div>

            {/* Check out */}
            <div className="text-left sm:col-span-1 lg:col-span-1">
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Check out</label>
              <div className="flex items-center space-x-2 sm:space-x-3">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2z" />
                </svg>
                <input
                  type="text"
                  placeholder="End date"
                  className="bg-transparent border-none outline-none text-gray-800 flex-1 text-sm sm:text-base placeholder-gray-400 w-full py-1 sm:py-2"
                />
              </div>
            </div>

            {/* Guests/Room */}
            <div className="text-left sm:col-span-1 lg:col-span-1">
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Guests / Room</label>
              <div className="flex items-center space-x-2 sm:space-x-3">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                </svg>
                <input
                  type="text"
                  placeholder="Guests"
                  className="bg-transparent border-none outline-none text-gray-800 flex-1 text-sm sm:text-base placeholder-gray-400 w-full py-1 sm:py-2"
                />
              </div>
            </div>

            {/* Search Button */}
            <div className="flex items-end h-full pt-4 sm:pt-6 lg:pt-8 sm:col-span-2 lg:col-span-1">
              <button
                className="text-white px-6 sm:px-8 py-3 sm:py-4 rounded-full hover:opacity-90 transition-all font-semibold whitespace-nowrap w-full text-sm sm:text-base"
                style={{ backgroundColor: COLORS?.BRAND_GREEN || '#10b981' }}
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;