import React from 'react';
import { COLORS } from "@/utils/constants/colors";
import { FONTS } from "@/utils/constants/fonts";

const ReelsComponent = () => {
  return (
    <div className="w-full px-4 py-12">
      {/* Header Section */}
      <div className="text-center mb-8">
        <h1 
          className="text-6xl mb-4"
          style={{ 
            fontFamily: FONTS.LOGO,
            color: COLORS.TEXT_PRIMARY 
          }}
        >
          Reels On Instagram
        </h1>
        <p 
          className="text-xl mb-6"
          style={{ 
            fontFamily: FONTS.FORM,
            color: COLORS.GRAY[600] 
          }}
        >
          Choose the style of stay that suits your escape.
        </p>
        
        {/* Follow Button */}
        <button 
          className="px-6 py-3 rounded-2xl font-medium transition-colors duration-200 hover:opacity-90"
          style={{ 
            backgroundColor: COLORS.BRAND_GREEN,
            color: COLORS.WHITE,
            fontFamily: FONTS.FORM
          }}
        >
          Follow us on Instagram
        </button>
      </div>

      {/* Reels Grid Image */}
      <div className="flex justify-center mx-40">
        <img 
          src="/home/Reels.png" 
          alt="Instagram Reels Grid" 
          className="w-full h-auto rounded-lg shadow-lg"
          style={{ borderColor: COLORS.BORDER }}
        />
      </div>
    </div>
  );
};

export default ReelsComponent;