"use client";

import React from 'react';
import { COLORS } from '@/utils/constants/colors';
import { FONTS } from '@/utils/constants/fonts';
import PropertyFormSection from '@/components/home/PropertyFormSection';
import FarmStaysSection from '@/components/home/FarmStays';
import FAQSection from '@/components/home/FAQSection';

const StayVistaPage = () => {
  return (
    <div style={{
      fontFamily: FONTS.NAV_LINK,
      backgroundColor: COLORS.BACKGROUND,
      minHeight: '100vh'
    }}>
      {/* Property Form Section */}
      <PropertyFormSection />

      {/* Farm Stays Section */}
      <FarmStaysSection />

      {/* FAQ Section */}
      <FAQSection />
    </div>
  );
};

export default StayVistaPage;