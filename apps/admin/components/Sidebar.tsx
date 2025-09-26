"use client";

import {
  Sidebar,
  SidebarCollapse,
  SidebarItem,
  SidebarItemGroup,
  SidebarItems,
} from "flowbite-react";
import { useEffect, useState } from "react";
import {
  HiArchive,
  HiCalendar,
  HiClipboardList,
  HiCollection,
  HiCurrencyDollar,
  HiDatabase,
  HiGift,
  HiGlobe,
  HiHome,
  HiLocationMarker,
  HiMail,
  HiMenu,
  HiOfficeBuilding,
  HiOutlineClock,
  HiPhone,
  HiPhotograph,
  HiPlusCircle,
  HiQuestionMarkCircle,
  HiShieldCheck,
  HiSparkles,
  HiTerminal,
  HiTicket,
  HiUser,
  HiUserCircle,
  HiViewGrid,
  HiX,
  HiXCircle
} from "react-icons/hi";
import {
  HiBuildingOffice2,
  HiClipboardDocumentList,
  HiCog6Tooth,
  HiMapPin,
  HiUserGroup
} from "react-icons/hi2";

export default function AdminSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
      // Auto-close sidebar on mobile when screen size changes
      if (window.innerWidth < 768) {
        setIsOpen(false);
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const closeSidebar = () => {
    if (isMobile) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Menu Button */}
      {isMobile && (
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 p-2 text-gray-600 bg-white rounded-md shadow-md hover:bg-gray-50"
          aria-label="Toggle sidebar"
        >
          {isOpen ? <HiX size={24} /> : <HiMenu size={24} />}
        </button>
      )}
      {/* Overlay for mobile */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed md:relative
          top-0 left-0
          h-full
          z-40
          transition-transform duration-300 ease-in-out
          ${isMobile ? (isOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
          ${isMobile ? 'w-64' : 'w-64 lg:w-72 xl:w-80'}
        `}
      >
        <Sidebar className="h-full w-full m-0 md:m-3">
          <SidebarItems>
            <SidebarItemGroup>
              <SidebarItem
                href="/admin/admins"
                icon={HiUserGroup}
                onClick={closeSidebar}
              >
                Admins
              </SidebarItem>
              <SidebarItem
                href="/admin/users"
                icon={HiUser}
                onClick={closeSidebar}
              >
                Users
              </SidebarItem>
              <SidebarItem
                href="/admin/customers"
                icon={HiUserCircle}
                onClick={closeSidebar}
              >
                Customers
              </SidebarItem>
              <SidebarItem
                href="/admin/properties"
                icon={HiBuildingOffice2}
                onClick={closeSidebar}
              >
                Properties
              </SidebarItem>
              <SidebarItem 
                href="/admin/history" 
                icon={HiOutlineClock}
                onClick={closeSidebar}
              >
                History
              </SidebarItem>
              <SidebarCollapse label="Booking Management" icon={HiCalendar}>
                <SidebarItem
                  href="/admin/bookings"
                  icon={HiClipboardList}
                  onClick={closeSidebar}
                >
                  Bookings
                </SidebarItem>
                <SidebarItem
                  href="/admin/bookings/cancellations"
                  icon={HiXCircle}
                  onClick={closeSidebar}
                >
                  Cancellations
                </SidebarItem>
                <SidebarItem
                  href="/admin/bookings/archive"
                  icon={HiArchive}
                  onClick={closeSidebar}
                >
                  Archive
                </SidebarItem>
              </SidebarCollapse>
              <SidebarItem
                href="/admin/coupons"
                icon={HiTicket}
                onClick={closeSidebar}
              >
                Coupons
              </SidebarItem>
            </SidebarItemGroup>
            <SidebarItemGroup>
              <SidebarItem
                href="/admin/propertyTypes"
                icon={HiOfficeBuilding}
                onClick={closeSidebar}
              >
                Property Types
              </SidebarItem>
              <SidebarCollapse label="Locations" icon={HiGlobe}>
                <SidebarItem
                  href="/admin/areas"
                  icon={HiMapPin}
                  onClick={closeSidebar}
                >
                  Areas
                </SidebarItem>
                <SidebarItem
                  href="/admin/cities"
                  icon={HiLocationMarker}
                  onClick={closeSidebar}
                >
                  Cities
                </SidebarItem>
                <SidebarItem
                  href="/admin/states"
                  icon={HiViewGrid}
                  onClick={closeSidebar}
                >
                  States
                </SidebarItem>
                <SidebarItem
                  href="/admin/instafarm/faqs/locations"
                  icon={HiQuestionMarkCircle}
                  onClick={closeSidebar}
                >
                  Location FAQs
                </SidebarItem>
              </SidebarCollapse>
              <SidebarCollapse label="Property Info Options" icon={HiClipboardDocumentList}>
                <SidebarItem
                  href="/admin/activities"
                  icon={HiPlusCircle}
                  onClick={closeSidebar}
                >
                  Activities
                </SidebarItem>
                <SidebarItem
                  href="/admin/amenities"
                  icon={HiSparkles}
                  onClick={closeSidebar}
                >
                  Amenities
                </SidebarItem>
                <SidebarItem
                  href="/admin/safety-hygiene"
                  icon={HiShieldCheck}
                  onClick={closeSidebar}
                >
                  Safety and Hygiene
                </SidebarItem>
              </SidebarCollapse>
              <SidebarCollapse label="Plans" icon={HiCurrencyDollar}>
                <SidebarItem
                  href="/admin/discount-plans"
                  icon={HiGift}
                  onClick={closeSidebar}
                >
                  Discount Plans
                </SidebarItem>
                <SidebarItem
                  href="/admin/cancellation-plans"
                  icon={HiXCircle}
                  onClick={closeSidebar}
                >
                  Cancellation Plans
                </SidebarItem>
              </SidebarCollapse>
              <SidebarCollapse label="Contact Requests" icon={HiMail}>
                <SidebarItem
                  href="/admin/requests/enquiries"
                  icon={HiQuestionMarkCircle}
                  onClick={closeSidebar}
                >
                  Enquiries
                </SidebarItem>
                <SidebarItem
                  href="/admin/requests/events"
                  icon={HiCalendar}
                  onClick={closeSidebar}
                >
                  Events
                </SidebarItem>
                <SidebarItem
                  href="/admin/requests/property"
                  icon={HiHome}
                  onClick={closeSidebar}
                >
                  Property
                </SidebarItem>
                <SidebarItem
                  href="/admin/requests/contact-requests"
                  icon={HiPhone}
                  onClick={closeSidebar}
                >
                  Contact Requests
                </SidebarItem>
              </SidebarCollapse>
            </SidebarItemGroup>
            <SidebarItemGroup>
              <SidebarCollapse label="Instafarms" icon={HiPhotograph}>
                <SidebarItem
                  href="/admin/instafarm/instafarms-settings"
                  icon={HiCog6Tooth}
                  onClick={closeSidebar}
                >
                  Settings
                </SidebarItem>
                <SidebarCollapse label="Collection" icon={HiCollection}>
                  <SidebarItem
                    href="/admin/instafarm/collection"
                    icon={HiDatabase}
                    onClick={closeSidebar}
                  >
                    Collection
                  </SidebarItem>
                  <SidebarItem
                    href="/admin/instafarm/faqs/collections"
                    icon={HiQuestionMarkCircle}
                    onClick={closeSidebar}
                  >
                    Collections FAQs
                  </SidebarItem>
                </SidebarCollapse>
              </SidebarCollapse>
              <SidebarItem
                href="/admin/settings"
                icon={HiCog6Tooth}
                onClick={closeSidebar}
              >
                Site Settings
              </SidebarItem>
            </SidebarItemGroup>
            <SidebarItemGroup>
              <SidebarItem
                href="/admin/ezeeWebhook"
                icon={HiTerminal}
                onClick={closeSidebar}
              >
                Ezee Webhook
              </SidebarItem>
            </SidebarItemGroup>
          </SidebarItems>
        </Sidebar>
      </div>
    </>
  );
}