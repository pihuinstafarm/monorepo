"use client";

import React from 'react';

const PropertyTypeCarousel = () => {
  const propertyTypes = [
    { 
      title: "Luxury Collections", 
      bgClass: "bg-gradient-to-br from-amber-600 to-amber-800",
      image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80"
    },
    { 
      title: "Sports Collection", 
      bgClass: "bg-gradient-to-br from-blue-600 to-blue-800",
      image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80"
    },
    { 
      title: "Big Screen Properties", 
      bgClass: "bg-gradient-to-br from-purple-600 to-purple-800",
      image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80"
    },
    { 
      title: "Kids Friendly", 
      bgClass: "bg-gradient-to-br from-green-600 to-green-800",
      image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80"
    },
    { 
      title: "Pet Friendly", 
      bgClass: "bg-gradient-to-br from-pink-600 to-pink-800",
      image: "https://images.unsplash.com/photo-1548899743-6d4462e3dd4b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80"
    },
    { 
      title: "Adventure Sports", 
      bgClass: "bg-gradient-to-br from-red-600 to-red-800",
      image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80"
    }
  ];

  return (
    <section className="py-8 sm:py-12 md:py-16 bg-white">
      <div className="w-full">
        <div className="text-center mb-8 sm:mb-12 md:mb-16 px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6" style={{ fontFamily: 'Source Serif 4, serif' }}>
            Browse By Property Type
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-600" style={{ fontFamily: 'Source Serif 4, serif' }}>
            Choose the style of stay that suits your escape.
          </p>
        </div>

        <div className="relative overflow-hidden">
          {/* Fade overlays - responsive widths */}
          <div className="absolute left-0 top-0 w-16 sm:w-24 md:w-32 h-full bg-gradient-to-r from-white via-white/50 to-transparent z-10 pointer-events-none"></div>
          <div className="absolute right-0 top-0 w-16 sm:w-24 md:w-32 h-full bg-gradient-to-l from-white via-white/50 to-transparent z-10 pointer-events-none"></div>
          
          <div 
            className="flex animate-scroll gap-3 sm:gap-4 md:gap-6"
            style={{
              width: `${propertyTypes.length * 2 * 300}px`,
              animationDuration: '40s',
              animationTimingFunction: 'linear',
              animationIterationCount: 'infinite'
            }}
          >
            {/* First set of images */}
            {propertyTypes.map((item, index) => (
              <div 
                key={index}
                className="flex-shrink-0"
                style={{ width: '280px' }}
              >
                <div className="relative h-64 sm:h-72 md:h-80 lg:h-96 rounded-xl md:rounded-2xl overflow-hidden group cursor-pointer transform hover:scale-105 transition-transform duration-300">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                  <div 
                    className="absolute inset-0 opacity-40"
                    style={{
                      background: item.bgClass.includes('amber') ? 'linear-gradient(135deg, #d97706, #92400e)' :
                                 item.bgClass.includes('blue') ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' :
                                 item.bgClass.includes('purple') ? 'linear-gradient(135deg, #9333ea, #7c3aed)' :
                                 item.bgClass.includes('green') ? 'linear-gradient(135deg, #059669, #047857)' :
                                 item.bgClass.includes('pink') ? 'linear-gradient(135deg, #db2777, #be185d)' :
                                 'linear-gradient(135deg, #dc2626, #b91c1c)'
                    }}
                  ></div>
                  <div className="absolute bottom-3 sm:bottom-4 md:bottom-6 left-3 sm:left-4 md:left-6 text-white z-20">
                    <div className="bg-black/50 backdrop-blur-sm rounded-md md:rounded-lg p-2 sm:p-2.5 md:p-3">
                      <h3 
                        className="font-bold text-sm sm:text-base md:text-lg lg:text-xl" 
                        style={{ fontFamily: 'Source Serif 4, serif' }}
                      >
                        {item.title}
                      </h3>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {/* Duplicate set for seamless loop */}
            {propertyTypes.map((item, index) => (
              <div 
                key={`duplicate-${index}`}
                className="flex-shrink-0"
                style={{ width: '280px' }}
              >
                <div className="relative h-64 sm:h-72 md:h-80 lg:h-96 rounded-xl md:rounded-2xl overflow-hidden group cursor-pointer transform hover:scale-105 transition-transform duration-300">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                  <div 
                    className="absolute inset-0 opacity-40"
                    style={{
                      background: item.bgClass.includes('amber') ? 'linear-gradient(135deg, #d97706, #92400e)' :
                                 item.bgClass.includes('blue') ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' :
                                 item.bgClass.includes('purple') ? 'linear-gradient(135deg, #9333ea, #7c3aed)' :
                                 item.bgClass.includes('green') ? 'linear-gradient(135deg, #059669, #047857)' :
                                 item.bgClass.includes('pink') ? 'linear-gradient(135deg, #db2777, #be185d)' :
                                 'linear-gradient(135deg, #dc2626, #b91c1c)'
                    }}
                  ></div>
                  <div className="absolute bottom-3 sm:bottom-4 md:bottom-6 left-3 sm:left-4 md:left-6 text-white z-20">
                    <div className="bg-black/50 backdrop-blur-sm rounded-md md:rounded-lg p-2 sm:p-2.5 md:p-3">
                      <h3 
                        className="font-bold text-sm sm:text-base md:text-lg lg:text-xl" 
                        style={{ fontFamily: 'Source Serif 4, serif' }}
                      >
                        {item.title}
                      </h3>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(calc(-${propertyTypes.length * 350}px - ${propertyTypes.length * 24}px));
          }
        }
        .animate-scroll {
          animation: scroll 25s linear infinite;
        }
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
};

export default PropertyTypeCarousel;