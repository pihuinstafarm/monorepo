import React from 'react';
import HeroSection from '@/components/home/HeroSection';
import PropertyTypeCarousel from '@/components/home/PropertyTypeCarousel';
import FarmStaysSection from '@/components/home/FarmStaysSection';
import ListYourFarmhouseSection from '@/components/home/ListYourFarmhouseSection';
import EventPlanningSection from '@/components/home/EventPlanningSection';
import CustomerReviews from '@/components/home/CustomerReviews';
import ReelsComponent from '@/components/home/InstagramReels';

// Main Page Component
const Page = () => {
  return (
    <div className="min-h-screen bg-white">
      <div className="pt-4 sm:pt-6 md:pt-8 pb-16 sm:pb-24 md:pb-32">
        <HeroSection />
      </div>
      <PropertyTypeCarousel />
      <FarmStaysSection />
      <ListYourFarmhouseSection />
      <EventPlanningSection />
      <ReelsComponent/>
      <CustomerReviews />
    </div>
  );
};

export default Page;