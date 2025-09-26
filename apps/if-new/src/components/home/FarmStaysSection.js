import React from 'react';

const FarmStaysSection = () => {
  const properties = [
    { 
      name: "Gevhande Apati", 
      location: "Lonavia, India", 
      price: "₹3,500", 
      rating: "4.5", 
      guests: 6, 
      bedrooms: 3, 
      bathrooms: 3, 
      bgClass: "bg-gradient-to-br from-emerald-400 to-emerald-600",
      image: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?ixlib=rb-4.0.3&auto=format&fit=crop&w=1471&q=80"
    },
    { 
      name: "Gevhande Apati", 
      location: "Lonavia, India", 
      price: "₹7,000", 
      rating: "4.5", 
      guests: 6, 
      bedrooms: 3, 
      bathrooms: 3, 
      bgClass: "bg-gradient-to-br from-teal-400 to-teal-600",
      image: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
    },
    { 
      name: "Gevhande Apati", 
      location: "Lonavia, India", 
      price: "₹18,000", 
      rating: "4.5", 
      guests: 6, 
      bedrooms: 3, 
      bathrooms: 3, 
      bgClass: "bg-gradient-to-br from-cyan-400 to-cyan-600",
      image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
    },
    { 
      name: "Gevhande Apati", 
      location: "Lonavia, India", 
      price: "₹10,999", 
      rating: "4.5", 
      guests: 6, 
      bedrooms: 3, 
      bathrooms: 3, 
      bgClass: "bg-gradient-to-br from-blue-400 to-blue-600",
      image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&auto=format&fit=crop&w=1480&q=80"
    }
  ];

  return (
    <section className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row justify-between items-start mb-8 sm:mb-12 md:mb-16 gap-6 lg:gap-8">
          <div className="flex-1">
            <h2 
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4 text-gray-900 leading-tight"
              style={{ fontFamily: 'Source Serif 4, serif' }}
            >
              Discover The Newest Farm Stays
            </h2>
            <h3 
              className="text-xl sm:text-2xl md:text-3xl lg:text-4xl mb-4 sm:mb-6 text-gray-900"
              style={{ fontFamily: 'Source Serif 4, serif' }}
            >
              For Your Perfect Getaway!
            </h3>
            <p 
              className="text-base sm:text-lg md:text-xl text-gray-600"
              style={{ fontFamily: 'Source Serif 4, serif' }}
            >
              Choose the style of stay that suits your escape.
            </p>
          </div>
          <button className="w-full sm:w-auto text-[#10b981] border-2 border-[#10b981] px-6 sm:px-8 py-2.5 sm:py-3 rounded-full hover:bg-[#10b981] hover:text-white transition-colors whitespace-nowrap text-base sm:text-lg font-medium">
            View All →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
          {properties.map((property, index) => (
            <div key={index} className="group cursor-pointer">
              <div className="relative h-56 sm:h-64 md:h-72 lg:h-80 overflow-hidden rounded-2xl sm:rounded-3xl mb-4 sm:mb-6">
                <img
                  src={property.image}
                  alt={property.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                <button className="absolute top-4 sm:top-6 right-4 sm:right-6 text-white text-2xl sm:text-3xl hover:text-red-500 transition-colors duration-300 hover:scale-110">
                  ♡
                </button>
                
                {/* Rating badge */}
                <div className="absolute top-4 sm:top-6 left-4 sm:left-6 bg-white/90 backdrop-blur-sm rounded-full px-2.5 sm:px-3 py-1 flex items-center space-x-1">
                  <span className="text-yellow-400 text-xs sm:text-sm">⭐</span>
                  <span className="text-xs sm:text-sm font-semibold text-gray-900">{property.rating}</span>
                </div>
              </div>
              
              <div className="space-y-3 sm:space-y-4">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-gray-900 text-lg sm:text-xl" style={{ fontFamily: 'Source Serif 4, serif' }}>
                    {property.name}
                  </h3>
                  <div className="flex items-center text-xs sm:text-sm text-gray-500">
                    <span className="ml-1">(5015)</span>
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm sm:text-base" style={{ fontFamily: 'Source Serif 4, serif' }}>
                  Location: {property.location}
                </p>
                
                <div className="flex flex-col sm:flex-row text-xs sm:text-sm text-gray-500 gap-2 sm:gap-4">
                  <span className="flex items-center">
                    <span className="mr-1">👥</span>
                    {property.guests} Guests
                  </span>
                  <span className="flex items-center">
                    <span className="mr-1">🛏️</span>
                    {property.bedrooms} Bedrooms
                  </span>
                  <span className="flex items-center">
                    <span className="mr-1">🛁</span>
                    {property.bathrooms} Bathrooms
                  </span>
                </div>
                
                <div className="pt-2">
                  <div className="font-bold text-gray-900 text-xl sm:text-2xl" style={{ fontFamily: 'Source Serif 4, serif' }}>
                    {property.price} 
                    <span className="text-sm sm:text-base font-normal text-gray-500"> / Night</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FarmStaysSection;