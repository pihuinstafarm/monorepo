import React from 'react';

const ListYourFarmhouseSection = () => {
  return (
    <section className="py-20 px-2 sm:px-3 lg:px-5 bg-white">
      <div className=" max-w-10xl mx-auto mx-20">
        <div className="bg-gray-900 rounded-3xl px-6 sm:px-8 lg:px-16 py-16 lg:py-20 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            
            {/* Left Column - Title and Description */}
            <div className="lg:pr-8">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-8 lg:mb-12 leading-tight text-white">
                List Your Farmhouse & Earn<br />
                With InstaFarm!
              </h2>
              
              <div className="mb-0 lg:mb-8">
                <h4 className="font-semibold mb-3 text-lg lg:text-xl text-white">Got a farmhouse near Hyderabad?</h4>
                <p className="text-gray-300 text-base lg:text-lg leading-relaxed">List it on InstaFarm and start earning effortlessly!</p>
              </div>
            </div>

            {/* Right Column - Features and Button */}
            <div className="space-y-8">
              {/* Features */}
              <div className="space-y-6 lg:space-y-8">
                <div className="flex items-start space-x-4 lg:space-x-5">
                  <div className="w-14 h-14 lg:w-16 lg:h-16 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-gray-900 text-xl lg:text-2xl">👥</span>
                  </div>
                  <div className="flex-1 pt-1">
                    <h3 className="font-semibold mb-2 text-lg lg:text-xl text-white">Reach More Guests</h3>
                    <p className="text-gray-300 leading-relaxed text-sm lg:text-base">Connect with travelers looking for unique farm stays.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4 lg:space-x-5">
                  <div className="w-14 h-14 lg:w-16 lg:h-16 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-gray-900 text-xl lg:text-2xl">📋</span>
                  </div>
                  <div className="flex-1 pt-1">
                    <h3 className="font-semibold mb-2 text-lg lg:text-xl text-white">Hassle-Free Listings</h3>
                    <p className="text-gray-300 leading-relaxed text-sm lg:text-base">Easy setup, secure payments, and full control over your bookings.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4 lg:space-x-5">
                  <div className="w-14 h-14 lg:w-16 lg:h-16 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-gray-900 text-xl lg:text-2xl">💰</span>
                  </div>
                  <div className="flex-1 pt-1">
                    <h3 className="font-semibold mb-2 text-lg lg:text-xl text-white">Earn Extra Income</h3>
                    <p className="text-gray-300 leading-relaxed text-sm lg:text-base">Monetize your property effortlessly.</p>
                  </div>
                </div>
              </div>
              
              {/* Button positioned below features */}
              <div className="pt-4 lg:pt-6">
                <button className="w-full sm:w-auto bg-[#10b981] text-white px-8 lg:px-10 py-4 lg:py-5 rounded-full hover:bg-[#059669] transition-colors text-base lg:text-lg font-medium">
                  List Your Farmhouse
                </button>
              </div>
            </div>
            
          </div>
        </div>
      </div>
    </section>
  );
};

export default ListYourFarmhouseSection;