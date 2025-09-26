"use client";

import React, { useState } from 'react';
import { COLORS } from '@/utils/constants/colors';
import { FONTS } from '@/utils/constants/fonts';

const FAQSection = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqData = [
    { 
      question: "What are the steps to partner with StayVista?",
      answer: "To partner with StayVista, you can follow these simple steps: 1) Submit your property details through our partner portal, 2) Our team will review your property and conduct a quality assessment, 3) Once approved, we'll help you set up your listing with professional photography and content, 4) Your property will go live on our platform and start receiving bookings."
    },
    { 
      question: "What are the commission rates for property partners?",
      answer: "Our commission structure is competitive and transparent. We charge a standard commission rate that varies based on your property type and booking volume. Contact our partnership team for detailed pricing information tailored to your specific property."
    },
    { 
      question: "How does StayVista ensure property quality standards?",
      answer: "We maintain high quality standards through regular property inspections, guest feedback monitoring, and adherence to our quality checklist. All partner properties must meet our cleanliness, safety, and amenity requirements to remain on our platform."
    },
    { 
      question: "What support does StayVista provide to property owners?",
      answer: "We provide comprehensive support including 24/7 guest services, property management assistance, marketing support, professional photography, dynamic pricing optimization, and dedicated account management for our partners."
    },
    { 
      question: "How are bookings and payments handled?",
      answer: "All bookings are processed through our secure platform. We handle guest payments, security deposits, and provide you with regular payouts according to our payment schedule. You'll have access to a dashboard to track all bookings and earnings in real-time."
    }
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white text-center">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-gray-900 mb-3 sm:mb-4 leading-tight" style={{ fontFamily: FONTS.NAV_LINK }}>
          FAQs
        </h2>
        <p className="text-base sm:text-lg text-gray-600 mb-8 sm:mb-12 lg:mb-16 leading-relaxed max-w-2xl mx-auto" style={{ fontFamily: FONTS.NAV_LINK }}>
          Choose the style of stay that suits your escape.
        </p>

        <div className="text-left space-y-3 sm:space-y-4">
          {faqData.map((faq, index) => (
            <div 
              key={index} 
              className="border border-gray-200 rounded-lg sm:rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow duration-200"
            >
              <button
                onClick={() => toggleFaq(index)}
                className="w-full p-4 sm:p-6 lg:p-7 bg-transparent border-none text-left flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors duration-200"
              >
                <span className="pr-4 flex-1 text-sm sm:text-base lg:text-lg text-gray-900 leading-relaxed" style={{ fontFamily: FONTS.NAV_LINK }}>
                  <span className="font-medium">{index + 1}.</span> {faq.question}
                </span>
                <span 
                  className="text-xl sm:text-2xl lg:text-3xl font-light text-gray-600 flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center transition-transform duration-300 ease-in-out"
                  style={{
                    transform: openFaq === index ? 'rotate(45deg)' : 'rotate(0deg)'
                  }}
                >
                  +
                </span>
              </button>
              
              <div 
                className="overflow-hidden transition-all duration-300 ease-out"
                style={{
                  maxHeight: openFaq === index ? '400px' : '0',
                }}
              >
                <div 
                  className="px-4 sm:px-6 lg:px-7 pb-4 sm:pb-6 lg:pb-7 bg-gray-50"
                  style={{
                    borderTop: openFaq === index ? '1px solid #e5e7eb' : 'none'
                  }}
                >
                  <p className="mt-4 sm:mt-5 text-sm sm:text-base text-gray-700 leading-relaxed m-0" style={{ fontFamily: FONTS.NAV_LINK }}>
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;