import React from 'react';
import { COLORS } from '@/utils/constants/colors';
import { FONTS } from '@/utils/constants/fonts';

const FarmStaysSection = () => {
  const features = [
    {
      title: "Hassle-free onboarding",
      description: "Give Your Team The Autonomy They Need With Access To As Many Cards As They Need.",
      icon: "🏠"
    },
    {
      title: "Seamless end-to-end on ground expertise", 
      description: "Every Card Comes With Configurable Spending Limits, Purchase Restrictions, And Cancellations For Each Employee And Team.",
      icon: "🔧"
    },
    {
      title: "Expert guidance",
      description: "An All-In-One Platform That Helps You Balance Everything Your Team Need To Be Happy And Your Finances In Order.",
      icon: "💡"
    }
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 xl:gap-16 items-start">
          
          {/* Left Section - Heading, subtitle and features */}
          <div className="flex-1 lg:max-w-xl xl:max-w-2xl">
            {/* Heading and subtitle */}
            <div className="mb-8 sm:mb-10 lg:mb-12">
              <h2 
                className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-normal mb-4 sm:mb-6 leading-tight"
                style={{
                  color: COLORS.TEXT_PRIMARY,
                  fontFamily: FONTS.NAV_LINK
                }}
              >
                Discover The Newest Farm Stays<br className="hidden sm:block" />
                <span className="sm:hidden"> </span>For Your Perfect Getaway!
              </h2>
              <p 
                className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-600 leading-relaxed"
                style={{
                  fontFamily: '-moz-initial'
                }}
              >
                Choose the style of stay that suits your escape.
              </p>
            </div>

            {/* Features list */}
            <div className="space-y-6 sm:space-y-8">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-4 sm:gap-6">
                  {/* Icon circle */}
                  <div 
                    className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center flex-shrink-0 text-lg sm:text-xl"
                    style={{ backgroundColor: COLORS.EMERALD[50] }}
                  >
                    {feature.icon}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 pt-1">
                    <h3 
                      className="text-lg sm:text-xl lg:text-2xl font-semibold mb-2 sm:mb-3"
                      style={{ color: COLORS.TEXT_PRIMARY }}
                    >
                      {feature.title}
                    </h3>
                    <p 
                      className="text-sm sm:text-base lg:text-lg leading-relaxed text-gray-600"
                    >
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Section - Image */}
          <div className="flex-1 lg:flex-[0_0_45%] mt-8 lg:mt-16 xl:mt-24">
            <div 
              className="w-full h-64 sm:h-80 md:h-96 lg:h-[450px] xl:h-[550px] rounded-xl lg:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300"
              style={{
                backgroundImage: 'url(/list-property/property_form2.png)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                filter: 'contrast(1.1) brightness(1.05) saturate(1.1)'
              }}
            >
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FarmStaysSection;