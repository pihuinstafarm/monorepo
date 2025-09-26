import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema.js";
import { sql } from "drizzle-orm";
import { randomUUID } from "crypto";
// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool, { schema });

const ADMIN_ID = "550e8400-e29b-41d4-a716-446655440000";

export const uids = {
  ADMIN_ID,
  propertyTypes: {
    villa: randomUUID(),
    farmhouse: randomUUID(),
    resort: randomUUID(),
    bungalow: randomUUID(),
  },
  activities: {
    swimming: randomUUID(),
    cricket: randomUUID(),
    badminton: randomUUID(),
    tableTennis: randomUUID(),
    cycling: randomUUID(),
  },
  amenities: {
    wifi: randomUUID(),
    ac: randomUUID(),
    kitchen: randomUUID(),
    parking: randomUUID(),
    tv: randomUUID(),
  },
  safetyHygiene: {
    fireExtinguisher: randomUUID(),
    firstAid: randomUUID(),
    cctv: randomUUID(),
    securityGuard: randomUUID(),
  },
  locations: {
    states: {
      maharashtra: randomUUID(),
      karnataka: randomUUID(),
      goa: randomUUID(),
    },
    cities: {
      mumbai: randomUUID(),
      pune: randomUUID(),
      bangalore: randomUUID(),
      panaji: randomUUID(),
    },
    areas: {
      lonavala: randomUUID(),
      khandala: randomUUID(),
      whitefield: randomUUID(),
    },
  },
  admins: {
    manager: randomUUID(),
    raman: randomUUID(),
    sanjana: randomUUID(),
    bindu: randomUUID(),
    yeswanth: randomUUID(),
  },
  users: {
    john: randomUUID(),
    jane: randomUUID(),
  },
  customers: {
    amit: randomUUID(),
    priya: randomUUID(),
    rahul: randomUUID(),
  },
  properties: {
    sunsetVilla: randomUUID(),
    mountainView: randomUUID(),
  },
  managers: {
    arjun: randomUUID(),
    kavya: randomUUID(),
    rohit: randomUUID(),
  },
  caretakers: {
    yesh: randomUUID(),
    priyaSingh: randomUUID(),
  },
  bookings: {
    booking1: randomUUID(),
    booking2: randomUUID(),
    booking3: randomUUID(),
  },
  tags: {
    petFriendly: randomUUID(),
    hillStation: randomUUID(),
    swimmingPool: randomUUID(),
    familyFriendly: randomUUID(),
  },
  collections: {
    featuredProperties: randomUUID(),
    weekendGetaways: randomUUID(),
  },
  spaces: {
    livingRoom: randomUUID(),
    kitchen: randomUUID(),
    bedroom: randomUUID(),
    bathroom: randomUUID(),
    balcony: randomUUID(),
  },
  photos: {
    photo1: randomUUID(),
    photo2: randomUUID(),
    photo3: randomUUID(),
  },
  faqs: {
    faq1: randomUUID(),
    faq2: randomUUID(),
    faq3: randomUUID(),
    // Area-specific FAQs
    areaFaq1: randomUUID(),
    areaFaq2: randomUUID(),
    areaFaq3: randomUUID(),
    areaFaq4: randomUUID(),
    areaFaq5: randomUUID(),
    areaFaq6: randomUUID(),
  },
  extraPlans: {
    poolHeating: randomUUID(),
    cateringService: randomUUID(),
  },
  discountPlans: {
    weekendWarrior: randomUUID(),
    longStay: randomUUID(),
  },
  ratePlans: {
    standardRate: randomUUID(),
    premiumRate: randomUUID(),
  },
  coupons: {
    first10: randomUUID(),
    holiday500: randomUUID(),
  },
  cancellationPlans: {
    standard: randomUUID(),
    flexible: randomUUID(),
  },
  specialDates: {
    newYear: randomUUID(),
    diwali: randomUUID(),
  },
  blockedDates: {
    maintenance1: randomUUID(),
    maintenance2: randomUUID(),
  },
  payments: {
    payment1: randomUUID(),
    payment2: randomUUID(),
  },
  propertyInfoSections: {
    aboutVilla: randomUUID(),
    aboutFarmhouse: randomUUID(),
  },
  houseRules: {
    rule1: randomUUID(),
    rule2: randomUUID(),
  },
  meta: {
    seoTitle: randomUUID(),
    seoDescription: randomUUID(),
    // Area-specific meta
    areaMetaTitle: randomUUID(),
    areaMetaDescription: randomUUID(),
    areaMetaUrl: randomUUID(),
    areaMetaImage: randomUUID(),
  },
  cms: {
    aboutUs: randomUUID(),
    termsConditions: randomUUID(),
  },
  carousel: {
    slide1: randomUUID(),
    slide2: randomUUID(),
  },
  carouselPhotos: {
    carouselPhoto1: randomUUID(),
    carouselPhoto2: randomUUID(),
  },
  cancellations: {
    cancellation1: randomUUID(),
  },
  settings: {
    websiteSettings: "websitesetting3016",
    appSettings: "appsetting001",
  },
} as const;

export const seedSuperAdmin = async () => {
  // console.log("👨‍💻 Seeding super admin...");
  await db.insert(schema.admins).values([
    {
      id: uids.ADMIN_ID,
      firstName: "Super",
      lastName: "Admin",
      email: "piyush@instafarms.in", // Changed to match test auth user
      phoneNumber: "9876543210",
      gender: "Male",
      whatsappNumber: "9876543210",
      alternateContact: "9876543219",
      addressDetails: {
        area_name: "Central Business District",
        city_name: "Mumbai",
        address: "123 Admin Tower, Bandra Kurla Complex",
        state_name: "Maharashtra",
        latitude: "19.0760",
        map_location: "https://maps.google.com/?q=19.0760,72.8777",
        longitude: "72.8777",
      },
      loginAt: "2024-01-15T09:00:00.000Z",
      logoutAt: null,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);

  await db.insert(schema.customers).values([
    {
      id: uids.customers.rahul,
      firstName: "Rahul",
      lastName: "Kumar",
      email: "rahul.kumar@example.com",
      dob: "1988-11-08",
      mobileNumber: "9876543210",
      gender: "Male",
    },
  ]);
};

export const seedAdmins = async () => {
  // console.log("👨‍💼 Seeding admins...");
  await db.insert(schema.admins).values([
    {
      id: uids.admins.manager,
      firstName: "Property",
      lastName: "Manager",
      email: "manager@instafarms.com",
      phoneNumber: "9876543211",
      gender: "Female",
      whatsappNumber: "9876543211",
      alternateContact: "9876543220",
      addressDetails: {
        area_name: "Koregaon Park",
        city_name: "Pune",
        address: "456 Manager Heights, Koregaon Park",
        state_name: "Maharashtra",
        latitude: "18.5204",
        map_location: "https://maps.google.com/?q=18.5204,73.8567",
        longitude: "73.8567",
      },
      loginAt: "2024-01-20T10:30:00.000Z",
      logoutAt: "2024-01-20T18:45:00.000Z",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.admins.raman,
      firstName: "Raman",
      lastName: "Bhasker",
      email: "raman@instafarms.in",
      phoneNumber: "9988664020",
      gender: "Male",
      whatsappNumber: "9988664020",
      alternateContact: "9988664020",
      addressDetails: {
        area_name: "Kharar",
        city_name: "Mohali",
        address: "",
        state_name: "Punjab",
        latitude: "",
        map_location: "",
        longitude: "",
      },
      loginAt: "2025-06-04T14:41:23.000Z",
      logoutAt: "2025-03-20T10:41:16.000Z",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.admins.sanjana,
      firstName: "Sanjana",
      lastName: "Atipamula",
      email: "sanjana@instafarms.in",
      phoneNumber: "9553558427",
      gender: "Female",
      whatsappNumber: "9553558427",
      alternateContact: null,
      addressDetails: {},
      loginAt: "2025-06-04T11:42:39.000Z",
      logoutAt: "2025-04-28T18:39:55.000Z",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.admins.bindu,
      firstName: "Kollareddy",
      lastName: "Bindu",
      email: "bindu@instafarms.in",
      phoneNumber: "8019127474",
      gender: "Female",
      whatsappNumber: "9346204315",
      alternateContact: null,
      addressDetails: {},
      loginAt: "2025-06-03T17:59:02.000Z",
      logoutAt: null,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.admins.yeswanth,
      firstName: "Devisetty",
      lastName: "Yeswanth",
      email: "yeswanth@instafarms.in",
      phoneNumber: "9666793915",
      gender: "Male",
      whatsappNumber: null,
      alternateContact: null,
      addressDetails: {},
      loginAt: "2025-05-30T12:11:58.000Z",
      logoutAt: "2025-04-07T14:41:59.000Z",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedPropertyTypes = async () => {
  // console.log("🏠 Seeding property types...");
  await db.insert(schema.propertyTypes).values([
    {
      id: uids.propertyTypes.villa,
      name: "Villa",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.propertyTypes.farmhouse,
      name: "Farmhouse",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.propertyTypes.resort,
      name: "Resort",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.propertyTypes.bungalow,
      name: "Bungalow",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedActivities = async () => {
  // console.log("🎯 Seeding activities...");
  await db.insert(schema.activities).values([
    {
      id: uids.activities.swimming,
      name: "Swimming",
      icon: "🏊‍♂️",
      weight: 10,
      isPaid: false,
      isUSP: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.activities.cricket,
      name: "Cricket",
      icon: "🏏",
      weight: 8,
      isPaid: false,
      isUSP: false,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.activities.badminton,
      name: "Badminton",
      icon: "🏸",
      weight: 7,
      isPaid: false,
      isUSP: false,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.activities.tableTennis,
      name: "Table Tennis",
      icon: "🏓",
      weight: 6,
      isPaid: true,
      isUSP: false,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.activities.cycling,
      name: "Cycling",
      icon: "🚴‍♂️",
      weight: 5,
      isPaid: true,
      isUSP: false,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedAmenities = async () => {
  // console.log("🛏️ Seeding amenities...");
  await db.insert(schema.amenities).values([
    {
      id: uids.amenities.wifi,
      name: "WiFi",
      icon: "📶",
      weight: 10,
      isPaid: false,
      isUSP: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.amenities.ac,
      name: "Air Conditioning",
      icon: "❄️",
      weight: 9,
      isPaid: false,
      isUSP: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.amenities.kitchen,
      name: "Kitchen",
      icon: "🍳",
      weight: 8,
      isPaid: false,
      isUSP: false,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.amenities.parking,
      name: "Parking",
      icon: "🚗",
      weight: 7,
      isPaid: false,
      isUSP: false,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.amenities.tv,
      name: "TV",
      icon: "📺",
      weight: 6,
      isPaid: false,
      isUSP: false,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedSafetyHygiene = async () => {
  // console.log("🧼 Seeding safety & hygiene...");
  await db.insert(schema.safetyHygiene).values([
    {
      id: uids.safetyHygiene.fireExtinguisher,
      name: "Fire Extinguisher",
      icon: "🧯",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.safetyHygiene.firstAid,
      name: "First Aid Kit",
      icon: "🩹",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.safetyHygiene.cctv,
      name: "CCTV Surveillance",
      icon: "📹",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.safetyHygiene.securityGuard,
      name: "Security Guard",
      icon: "👮‍♂️",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedLocations = async () => {
  // console.log("📍 Seeding locations...");
  await db.insert(schema.states).values([
    {
      id: uids.locations.states.maharashtra,
      state: "Maharashtra",
      slug: "maharashtra",
      weight: "10.00",
      featured: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.locations.states.karnataka,
      state: "Karnataka",
      slug: "karnataka",
      weight: "8.00",
      featured: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.locations.states.goa,
      state: "Goa",
      slug: "goa",
      weight: "7.00",
      featured: false,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);

  await db.insert(schema.cities).values([
    {
      id: uids.locations.cities.mumbai,
      city: "Mumbai",
      slug: "mumbai",
      stateId: uids.locations.states.maharashtra,
      weight: "10.00",
      featured: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.locations.cities.pune,
      city: "Pune",
      slug: "pune",
      stateId: uids.locations.states.maharashtra,
      weight: "9.00",
      featured: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.locations.cities.bangalore,
      city: "Bangalore",
      slug: "bangalore",
      stateId: uids.locations.states.karnataka,
      weight: "9.50",
      featured: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.locations.cities.panaji,
      city: "Panaji",
      slug: "panaji",
      stateId: uids.locations.states.goa,
      weight: "7.50",
      featured: false,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);

  await db.insert(schema.areas).values([
    {
      id: uids.locations.areas.lonavala,
      area: "Lonavala",
      slug: "maharashtra-pune-lonavala",
      cityId: uids.locations.cities.pune,
      weight: "8.00",
      featured: true,
      faqs: [
        {
          question: "What is the best time to visit Lonavala?",
          answer:
            "The best time to visit Lonavala is during monsoon (June to September) and winter (October to February) when the weather is pleasant and the scenery is lush green.",
          isActive: true,
          weight: 1,
        },
        {
          question: "What are the popular attractions in Lonavala?",
          answer:
            "Popular attractions include Bhushi Dam, Tiger's Leap, Karla Caves, Lohagad Fort, and the scenic hill stations with beautiful viewpoints.",
          isActive: true,
          weight: 2,
        },
        {
          question: "How far is Lonavala from Mumbai and Pune?",
          answer:
            "Lonavala is approximately 96 km from Mumbai (2-3 hours drive) and 64 km from Pune (1.5-2 hours drive), making it perfect for weekend getaways.",
          isActive: true,
          weight: 3,
        },
      ],
      meta: {
        metaTitle: "Lonavala Vacation Rentals - Hill Station Properties",
        metaDescription:
          "Discover beautiful vacation rentals in Lonavala. Book villas and farmhouses in this scenic hill station near Mumbai and Pune.",
        metaUrl: "/areas/maharashtra-pune-lonavala",
        metaImage: "/images/lonavala-cover.jpg",
      },
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.locations.areas.khandala,
      area: "Khandala",
      slug: "maharashtra-pune-khandala",
      cityId: uids.locations.cities.pune,
      weight: "7.50",
      featured: true,
      faqs: [
        {
          question: "What makes Khandala special for tourists?",
          answer:
            "Khandala is famous for its scenic beauty, pleasant climate, and proximity to popular hill stations. It offers stunning valley views and peaceful environment.",
          isActive: true,
          weight: 1,
        },
        {
          question: "Are there adventure activities in Khandala?",
          answer:
            "Yes, Khandala offers trekking, rappelling, river rafting, and nature walks. The nearby forts and caves provide excellent adventure opportunities.",
          isActive: true,
          weight: 2,
        },
      ],
      meta: {
        metaTitle: "Khandala Properties - Scenic Hill Station Rentals",
        metaDescription:
          "Book your stay in Khandala with our curated collection of hill station properties. Experience the beauty of Western Ghats.",
        metaUrl: "/areas/maharashtra-pune-khandala",
        metaImage: "/images/khandala-cover.jpg",
      },
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.locations.areas.whitefield,
      area: "Whitefield",
      slug: "karnataka-bangalore-whitefield",
      cityId: uids.locations.cities.bangalore,
      weight: "6.00",
      featured: false,
      faqs: [
        {
          question: "Is Whitefield good for business travelers?",
          answer:
            "Yes, Whitefield is a major IT hub in Bangalore with many corporate offices, making it ideal for business travelers and corporate stays.",
          isActive: true,
          weight: 1,
        },
      ],
      meta: {
        metaTitle: "Whitefield Bangalore - IT Hub Accommodations",
        metaDescription:
          "Find quality accommodations in Whitefield, Bangalore's IT corridor. Perfect for business travelers and corporate stays.",
        metaUrl: "/areas/karnataka-bangalore-whitefield",
        metaImage: "/images/whitefield-cover.jpg",
      },
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedUsers = async () => {
  // console.log("👥 Seeding users...");
  await db.insert(schema.users).values([
    {
      id: uids.users.john,
      firstName: "John",
      lastName: "Doe",
      mobileNumber: "9876543212",
      whatsappNumber: "9876543212",
      email: "john.doe@example.com",
      gender: "Male",
      alternateContact: "9876543213",
      bankAccounts: [
        {
          id: randomUUID(),
          bankAccountNumber: "1234567890",
          bankName: "HDFC Bank",
          bankIfsc: "HDFC0001234",
          bankAccountHolderName: "John Doe",
          bankNickname: "Primary Account",
        },
      ],
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.users.jane,
      firstName: "Jane",
      lastName: "Smith",
      mobileNumber: "9876543214",
      whatsappNumber: "9876543214",
      email: "jane.smith@example.com",
      gender: "Female",
      bankAccounts: [],
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedCustomers = async () => {
  // console.log("👤 Seeding customers...");
  await db.insert(schema.customers).values([
    {
      id: uids.customers.amit,
      firstName: "Amit",
      lastName: "Patel",
      email: "amit.patel@example.com",
      dob: "1985-06-15",
      mobileNumber: "9876543220",
      gender: "Male" as const,
    },
    {
      id: uids.customers.priya,
      firstName: "Priya",
      lastName: "Shah",
      email: "priya.shah@example.com",
      dob: "1990-03-22",
      mobileNumber: "9876543221",
      gender: "Female" as const,
    },
  ]);
};

export const seedProperties = async () => {
  // console.log("🏡 Seeding properties...");
  await db.insert(schema.properties).values([
    {
      id: uids.properties.sunsetVilla,
      propertyName: "Sunset Villa Lonavala",
      heading: "Luxury Villa with Private Pool",
      description:
        "Experience luxury at its finest in our beautiful villa with stunning sunset views and private pool.",
      propertyCode: "SVL001",
      allowCallBooking: true,
      allowEnquiry: true,
      commissionPercentage: 15,
      securityDeposit: 5000,
      weekdayPrice: 8000,
      weekdayAdultExtraGuestCharge: 500,
      weekdayChildExtraGuestCharge: 300,
      weekdayInfantExtraGuestCharge: 0,
      weekdayBaseGuestCount: 8,
      weekdayDiscount: 0,
      weekendPrice: 12000,
      weekendAdultExtraGuestCharge: 800,
      weekendChildExtraGuestCharge: 500,
      weekendInfantExtraGuestCharge: 0,
      weekendBaseGuestCount: 8,
      weekendDiscount: 0,

      // Add missing day-wise pricing
      mondayPrice: 7500,
      mondayAdultExtraGuestCharge: 450,
      mondayChildExtraGuestCharge: 250,
      mondayInfantExtraGuestCharge: 0,
      mondayBaseGuestCount: 8,
      mondayDiscount: 5,

      tuesdayPrice: 7500,
      tuesdayAdultExtraGuestCharge: 450,
      tuesdayChildExtraGuestCharge: 250,
      tuesdayInfantExtraGuestCharge: 0,
      tuesdayBaseGuestCount: 8,
      tuesdayDiscount: 5,

      wednesdayPrice: 7500,
      wednesdayAdultExtraGuestCharge: 450,
      wednesdayChildExtraGuestCharge: 250,
      wednesdayInfantExtraGuestCharge: 0,
      wednesdayBaseGuestCount: 8,
      wednesdayDiscount: 5,

      thursdayPrice: 8000,
      thursdayAdultExtraGuestCharge: 500,
      thursdayChildExtraGuestCharge: 300,
      thursdayInfantExtraGuestCharge: 0,
      thursdayBaseGuestCount: 8,
      thursdayDiscount: 0,

      fridayPrice: 10000,
      fridayAdultExtraGuestCharge: 600,
      fridayChildExtraGuestCharge: 400,
      fridayInfantExtraGuestCharge: 0,
      fridayBaseGuestCount: 8,
      fridayDiscount: 0,

      saturdayPrice: 12000,
      saturdayAdultExtraGuestCharge: 800,
      saturdayChildExtraGuestCharge: 500,
      saturdayInfantExtraGuestCharge: 0,
      saturdayBaseGuestCount: 8,
      saturdayDiscount: 0,

      sundayPrice: 12000,
      sundayAdultExtraGuestCharge: 800,
      sundayChildExtraGuestCharge: 500,
      sundayInfantExtraGuestCharge: 0,
      sundayBaseGuestCount: 8,
      sundayDiscount: 0,

      daywisePrice: true, // Enable day-wise pricing
      isDisabled: false,
      bedroomCount: 4,
      bathroomCount: 3,
      doubleBedCount: 3,
      singleBedCount: 2,
      mattressCount: 2,
      baseGuestCount: 8,
      maxGuestCount: 12,
      bookingType: "Online",
      defaultGstPercentage: 12,
      checkinTime: "14:00:00",
      checkoutTime: "11:00:00",
      latitude: "18.7537",
      longitude: "73.4068",
      mapLink: "https://maps.google.com/?q=18.7537,73.4068",
      address: "123 Hill Station Road, Lonavala",
      areaId: uids.locations.areas.lonavala,
      cityId: uids.locations.cities.pune,
      stateId: uids.locations.states.maharashtra,
      pincode: "410401",
      propertyTypeId: uids.propertyTypes.villa,
      slug: "sunset-villa-lonavala",
      showOnInstafarms: true,
      // weight: "9.50",
      // jarvisSyncPropertyId: "JARVIS_SVL001",
      faqs: [
        {
          question: "What is the check-in and check-out time?",
          answer: "Check-in is at 2:00 PM and check-out is at 11:00 AM.",
          category: "timing",
          weight: 1,
        },
        {
          question: "Is parking available?",
          answer: "Yes, free parking is available for all guests.",
          category: "amenities",
          weight: 2,
        },
        {
          question: "Can I bring pets?",
          answer: "Yes, pets are allowed with prior approval.",
          category: "policies",
          weight: 3,
        },
      ],
      meta: {
        metaTitle: "Sunset Villa Lonavala - Luxury Villa Rental",
        metaDescription:
          "Book Sunset Villa in Lonavala for your perfect getaway. Luxury 4-bedroom villa with pool, stunning sunset views, and modern amenities.",
        metaKeywords:
          "sunset villa lonavala, luxury villa rental, lonavala accommodation, vacation rental",
        metaUrl: "/properties/sunset-villa-lonavala",
      },
      sections: [
        {
          title: "About Sunset Villa",
          content:
            "Experience luxury at its finest in our beautiful villa with stunning sunset views and private pool.",
          sectionType: "about",
        },
        {
          title: "About Mountain View Farmhouse",
          content:
            "Escape to nature in our rustic farmhouse surrounded by mountains and fresh air.",
          sectionType: "about",
        },
      ],
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.properties.mountainView,
      propertyName: "Mountain View Farmhouse",
      heading: "Rustic Farmhouse Experience",
      description: "Escape to nature in our rustic farmhouse surrounded by mountains and fresh air.",
      propertyCode: "MVF002",
      allowCallBooking: false,
      allowEnquiry: true,
      commissionPercentage: 12,
      securityDeposit: 3000,
      weekdayPrice: 6000,
      weekdayAdultExtraGuestCharge: 400,
      weekdayChildExtraGuestCharge: 200,
      weekdayInfantExtraGuestCharge: 0,
      weekdayBaseGuestCount: 6,
      weekdayDiscount: 5,
      weekendPrice: 9000,
      weekendAdultExtraGuestCharge: 600,
      weekendChildExtraGuestCharge: 400,
      weekendInfantExtraGuestCharge: 0,
      weekendBaseGuestCount: 6,
      weekendDiscount: 0,

      // Day-wise pricing disabled for this property
      daywisePrice: false,
      isDisabled: false,
      bedroomCount: 3,
      bathroomCount: 2,
      doubleBedCount: 2,
      singleBedCount: 2,
      mattressCount: 1,
      baseGuestCount: 6,
      maxGuestCount: 10,
      bookingType: "Online",
      defaultGstPercentage: 12,
      checkinTime: "15:00:00",
      checkoutTime: "12:00:00",
      latitude: "18.7645",
      longitude: "73.4125",
      mapLink: "https://maps.google.com/?q=18.7645,73.4125",
      address: "456 Farm Road, Khandala",
      areaId: uids.locations.areas.khandala,
      cityId: uids.locations.cities.pune,
      stateId: uids.locations.states.maharashtra,
      pincode: "410301",
      propertyTypeId: uids.propertyTypes.farmhouse,
      slug: "mountain-view-farmhouse",
      showOnInstafarms: true,
      weight: "8.75",
      jarvisSyncPropertyId: null,
      faqs: [
        {
          question: "Is this property suitable for families?",
          answer: "Yes, this farmhouse is perfect for families with children and offers a safe, peaceful environment.",
          category: "family",
          weight: 1,
        },
        {
          question: "What outdoor activities are available?",
          answer: "The property offers badminton, cycling, and beautiful nature walks around the farmhouse.",
          category: "activities",
          weight: 2,
        },
        {
          question: "Is WiFi available?",
          answer: "Basic WiFi is available, but we encourage guests to disconnect and enjoy nature.",
          category: "amenities",
          weight: 3,
        },
      ],
      meta: {
        metaTitle: "Mountain View Farmhouse Khandala - Rustic Farm Stay",
        metaDescription: "Experience rustic charm at Mountain View Farmhouse in Khandala. Perfect for families seeking a peaceful getaway surrounded by nature.",
        metaKeywords: "mountain view farmhouse, khandala farm stay, rustic accommodation, family vacation rental",
        metaUrl: "/properties/mountain-view-farmhouse",
      },
      sections: [
        {
          title: "About Mountain View Farmhouse",
          content: "Escape to nature in our rustic farmhouse surrounded by mountains and fresh air.",
          sectionType: "about",
        },
      ],
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedPropertyAmenities = async () => {
  // console.log("🏠🛏️ Seeding property amenities...");
  await db.insert(schema.amenitiesOnProperties).values([
    // Sunset Villa amenities
    {
      propertyId: uids.properties.sunsetVilla,
      amenityId: uids.amenities.wifi,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.sunsetVilla,
      amenityId: uids.amenities.ac,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.sunsetVilla,
      amenityId: uids.amenities.kitchen,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    // Mountain View Farmhouse amenities
    {
      propertyId: uids.properties.mountainView,
      amenityId: uids.amenities.kitchen,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.mountainView,
      amenityId: uids.amenities.parking,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedPropertyActivities = async () => {
  // console.log("🏠🎯 Seeding property activities...");
  await db.insert(schema.activitiesOnProperties).values([
    // Sunset Villa activities
    {
      propertyId: uids.properties.sunsetVilla,
      activityId: uids.activities.swimming,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.sunsetVilla,
      activityId: uids.activities.cricket,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    // Mountain View Farmhouse activities
    {
      propertyId: uids.properties.mountainView,
      activityId: uids.activities.badminton,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.mountainView,
      activityId: uids.activities.cycling,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedSafetyHygieneOnProperties = async () => {
  // console.log("🏠🧼 Seeding safety hygiene on properties...");
  await db.insert(schema.safetyHygieneOnProperties).values([
    // Sunset Villa safety & hygiene
    {
      propertyId: uids.properties.sunsetVilla,
      safetyHygieneId: uids.safetyHygiene.fireExtinguisher,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.sunsetVilla,
      safetyHygieneId: uids.safetyHygiene.firstAid,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    // Mountain View Farmhouse safety & hygiene
    {
      propertyId: uids.properties.mountainView,
      safetyHygieneId: uids.safetyHygiene.cctv,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.mountainView,
      safetyHygieneId: uids.safetyHygiene.securityGuard,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedOwners = async () => {
  // console.log("👥 Seeding owners...");
  await db.insert(schema.ownersOnProperties).values([
    {
      ownerId: uids.users.john,
      propertyId: uids.properties.sunsetVilla,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      ownerId: uids.users.jane,
      propertyId: uids.properties.mountainView,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedManagers = async () => {
  // console.log("👨‍💼 Seeding managers...");
  await db.insert(schema.users).values([
    {
      id: uids.managers.arjun,
      firstName: "Arjun",
      lastName: "Mehta",
      mobileNumber: "9876543301",
      whatsappNumber: "9876543301",
      email: "arjun.mehta@instafarms.com",
      gender: "Male",
      alternateContact: "9876543302",
      bankAccounts: [
        {
          id: randomUUID(),
          bankAccountNumber: "9876543210",
          bankName: "ICICI Bank",
          bankIfsc: "ICIC0001234",
          bankAccountHolderName: "Arjun Mehta",
          bankNickname: "Manager Account",
        },
      ],
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.managers.kavya,
      firstName: "Kavya",
      lastName: "Sharma",
      mobileNumber: "9876543303",
      whatsappNumber: "9876543303",
      email: "kavya.sharma@instafarms.com",
      gender: "Female",
      alternateContact: "9876543304",
      bankAccounts: [],
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.managers.rohit,
      firstName: "Rohit",
      lastName: "Gupta",
      mobileNumber: "9876543305",
      whatsappNumber: "9876543305",
      email: "rohit.gupta@instafarms.com",
      gender: "Male",
      bankAccounts: [],
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);

  await db.insert(schema.managersOnProperties).values([
    {
      managerId: uids.managers.arjun,
      propertyId: uids.properties.sunsetVilla,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      managerId: uids.managers.kavya,
      propertyId: uids.properties.mountainView,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedBookings = async () => {
  // console.log("📅 Seeding bookings...");
  await db.insert(schema.bookings).values([
    {
      id: uids.bookings.booking1,
      propertyId: uids.properties.sunsetVilla,
      customerId: uids.customers.amit,
      bookingType: "Online",
      bookingSource: "Website",
      adultCount: 4,
      childrenCount: 2,
      infantCount: 0,
      checkinDate: "2024-02-15",
      checkoutDate: "2024-02-17",
      bookingRemarks: "Anniversary celebration",
      specialRequests: "Room decoration for anniversary",
      rentalCharge: 16000,
      extraGuestCharge: 0,
      ownerDiscount: 0,
      multipleNightsDiscount: 1600,
      couponDiscount: 0,
      totalDiscount: 1600,
      gstAmount: 1728,
      gstPercentage: 12,
      otaCommission: 0,
      paymentGatewayCharge: 480,
      netOwnerRevenue: 13920,
      isPaid: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.bookings.booking2,
      propertyId: uids.properties.mountainView,
      customerId: uids.customers.priya,
      bookingType: "Online",
      bookingSource: "Mobile App",
      adultCount: 3,
      childrenCount: 1,
      infantCount: 1,
      checkinDate: "2024-03-01",
      checkoutDate: "2024-03-04",
      bookingRemarks: "Family weekend",
      specialRequests: "Baby cot required",
      rentalCharge: 18000,
      extraGuestCharge: 0,
      ownerDiscount: 900,
      multipleNightsDiscount: 0,
      couponDiscount: 0,
      totalDiscount: 900,
      gstAmount: 2052,
      gstPercentage: 12,
      otaCommission: 0,
      paymentGatewayCharge: 540,
      netOwnerRevenue: 15408,
      isPaid: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.bookings.booking3,
      propertyId: uids.properties.sunsetVilla,
      customerId: uids.customers.rahul,
      bookingType: "Online",
      bookingSource: "Website",
      adultCount: 6,
      childrenCount: 0,
      infantCount: 0,
      checkinDate: "2024-03-20",
      checkoutDate: "2024-03-21",
      bookingRemarks: "Corporate team outing",
      specialRequests: "Late checkout if possible",
      rentalCharge: 12000,
      extraGuestCharge: 0,
      ownerDiscount: 0,
      multipleNightsDiscount: 0,
      couponDiscount: 1200,
      totalDiscount: 1200,
      gstAmount: 1296,
      gstPercentage: 12,
      otaCommission: 0,
      paymentGatewayCharge: 360,
      netOwnerRevenue: 10440,
      isPaid: false,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedDiscountPlans = async () => {
  // console.log("💰 Seeding discount plans...");
  await db.insert(schema.discountPlans).values([
    {
      id: uids.discountPlans.weekendWarrior,
      name: "Weekend Warrior",
      isActive: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.discountPlans.longStay,
      name: "Long Stay",
      isActive: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);

  await db.insert(schema.discountPlansValues).values([
    {
      discountPlanId: uids.discountPlans.weekendWarrior,
      minDays: 2,
      discountPercentage: "10.00",
      flatDiscount: null,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      discountPlanId: uids.discountPlans.weekendWarrior,
      minDays: 3,
      discountPercentage: "12.00",
      flatDiscount: null,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      discountPlanId: uids.discountPlans.longStay,
      minDays: 5,
      discountPercentage: "15.00",
      flatDiscount: null,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedExtraPlans = async () => {
  // console.log("🛠️ Seeding extra plans...");
  await db.insert(schema.extraPlans).values([
    {
      id: uids.extraPlans.poolHeating,
      name: "Pool Heating",
      description: "Heated pool for a comfortable swim.",
      price: 1500,
      category: "Amenities",
      isActive: true,
      terms: "Available only during winter months.",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.extraPlans.cateringService,
      name: "Catering Service",
      description: "In-house catering for meals and snacks.",
      price: 3000,
      category: "Services",
      isActive: true,
      terms: "Advance booking required 24 hours prior.",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedRatePlans = async () => {
  await db.insert(schema.ratePlans).values([
    {
      id: uids.ratePlans.standardRate,
      name: "Standard Rate",
      description: "Basic rate plan for all properties.",
      baseRate: 8000,
      weekendRate: 10000,
      seasonalRate: null,
      currency: "INR",
      validFrom: "2024-01-01",
      validTo: "2024-12-31",
      isActive: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.ratePlans.premiumRate,
      name: "Premium Rate",
      description: "Higher rate plan with additional benefits.",
      baseRate: 12000,
      weekendRate: 15000,
      seasonalRate: null,
      currency: "INR",
      validFrom: "2024-01-01",
      validTo: "2024-12-31",
      isActive: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedCoupons = async () => {
  // console.log("🎫 Seeding coupons...");
  await db.insert(schema.coupons).values([
    {
      id: uids.coupons.first10,
      name: "First Time Guest",
      code: "FIRST10",
      discountPercentage: "10.00",
      flatDiscount: null,
      minBookingAmount: 5000,
      maxDiscountAmount: 2000,
      applicableDays: [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
      ],
      isActive: true,
      maxUses: 100,
      usedCount: 25,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.coupons.holiday500,
      name: "Holiday Special",
      code: "HOLIDAY500",
      discountPercentage: null,
      flatDiscount: 500,
      minBookingAmount: 10000,
      maxDiscountAmount: 500,
      applicableDays: ["friday", "saturday", "sunday"],
      isActive: true,
      maxUses: 50,
      usedCount: 12,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedSpecialDates = async () => {
  await db.insert(schema.specialDates).values([
    {
      id: uids.specialDates.newYear,
      propertyId: uids.properties.sunsetVilla,
      date: "2024-12-31",
      price: 20000,
      adultExtraGuestCharge: 1000,
      childExtraGuestCharge: 500,
      baseGuestCount: 8,
      discount: 0,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.specialDates.diwali,
      propertyId: uids.properties.mountainView,
      date: "2024-11-01",
      price: 15000,
      adultExtraGuestCharge: 800,
      childExtraGuestCharge: 400,
      baseGuestCount: 6,
      discount: 5,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedBlockedDates = async () => {
  await db.insert(schema.blockedDates).values([
    {
      id: uids.blockedDates.maintenance1,
      propertyId: uids.properties.sunsetVilla,
      blockedDate: "2024-06-15",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.blockedDates.maintenance2,
      propertyId: uids.properties.mountainView,
      blockedDate: "2024-07-20",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedPropertyDiscountPlans = async () => {
  await db.insert(schema.propertyDiscountPlans).values([
    {
      propertyId: uids.properties.sunsetVilla,
      discountPlanId: uids.discountPlans.weekendWarrior,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.mountainView,
      discountPlanId: uids.discountPlans.longStay,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedPropertyCoupons = async () => {
  await db.insert(schema.propertyCoupons).values([
    {
      propertyId: uids.properties.sunsetVilla,
      couponId: uids.coupons.first10,
      allowed: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.mountainView,
      couponId: uids.coupons.holiday500,
      allowed: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedPropertyCancellationPlans = async () => {
  await db.insert(schema.propertyCancellationPlans).values([
    {
      propertyId: uids.properties.sunsetVilla,
      cancellationPlanId: uids.cancellationPlans.standard,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.mountainView,
      cancellationPlanId: uids.cancellationPlans.flexible,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedPayments = async () => {
  await db.insert(schema.payments).values([
    {
      id: uids.payments.payment1,
      bookingId: uids.bookings.booking1,
      transactionType: "Credit",
      amount: 16000,
      paymentDate: "2024-02-14T15:30:00.000Z",
      referencePersonId: uids.customers.amit,
      paymentType: "Rent",
      paymentMode: "Online",

      bankAccountNumber: "1234567890",
      bankName: "HDFC Bank",
      bankAccountHolderName: "John Doe",
      bankIfsc: "HDFC0001234",
      bankNickname: "Primary",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.payments.payment2,
      bookingId: uids.bookings.booking2,
      transactionType: "Credit",
      amount: 18000,
      paymentDate: "2024-02-28T12:00:00.000Z",
      referencePersonId: uids.customers.priya,
      paymentType: "Rent",
      paymentMode: "Online",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedPropertyHouseRules = async () => {
  await db.insert(schema.propertyHouseRules).values([
    {
      id: uids.houseRules.rule1,
      propertyId: uids.properties.sunsetVilla,
      ruleType: "general",
      ruleText: "No smoking inside the property",
      icon: "🚭",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.houseRules.rule2,
      propertyId: uids.properties.mountainView,
      ruleType: "general",
      ruleText: "Pets allowed with prior approval",
      icon: "🐕",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedCms = async () => {
  await db.insert(schema.cms).values([
    {
      id: uids.cms.aboutUs,
      title: "About Instafarms",
      heading: "Your Perfect Getaway Awaits",
      subHeading: "Discover amazing properties for unforgettable experiences",
      content:
        "At Instafarms, we connect you with the most beautiful villas, farmhouses, and unique properties for your perfect vacation or event.",
      photo: uids.photos.photo1,
      slug: "about-instafarms",
      isActive: true,
      meta: {
        metaTitle: "About Instafarms - Premium Vacation Rental Platform",
        metaDescription:
          "Learn about Instafarms, your trusted platform for booking premium vacation rentals, villas, and farmhouses across India.",
        metaUrl: "/about-us",
        metaImage: "/images/about-us-banner.jpg",
      },
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.cms.termsConditions,
      title: "Terms & Conditions",
      heading: "Terms of Service",
      content:
        "Please read these terms and conditions carefully before using our services.",
      slug: "terms-and-conditions",
      isActive: true,
      meta: {
        metaTitle: "Terms & Conditions - Instafarms",
        metaDescription:
          "Read the terms and conditions for using Instafarms vacation rental platform and booking services.",
        metaUrl: "/terms-conditions",
        metaImage: "/images/terms-banner.jpg",
      },
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedCarousel = async () => {
  await db.insert(schema.carousel).values([
    {
      id: uids.carousel.slide1,
      heading: "Luxury Villa Experience",
      subHeading: "Book Sunset Villa for your dream vacation",
      property: uids.properties.sunsetVilla,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.carousel.slide2,
      heading: "Mountain Retreat",
      subHeading: "Escape to our beautiful farmhouse",
      property: uids.properties.mountainView,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedStaticSinglePages = async () => {
  await db.insert(schema.singlePages).values([
    {
      id: randomUUID(),
      title: "About Us",
      slug: "about-us",
      meta: {
        metaTitle: "About Instafarms - Your Premier Property Booking Platform",
        metaDescription:
          "Learn about Instafarms' mission to connect travelers with unique farm properties and vacation rentals across India.",
        metaUrl: "https://instafarms.com/about-us",
        metaImage: "https://instafarms.com/images/about-us-banner.jpg",
      },
      isFaqsEnabled: true,
      faqs: [
        {
          question: "When was Instafarms founded?",
          answer:
            "Instafarms was founded in 2020 with a vision to revolutionize the way people experience farm stays and rural tourism in India.",
          isActive: true,
          weight: 1,
        },
        {
          question:
            "What makes Instafarms different from other booking platforms?",
          answer:
            "We specialize in unique farm properties and rural experiences, offering authentic connections with local culture and sustainable tourism practices.",
          isActive: true,
          weight: 2,
        },
        {
          question: "How many properties are listed on Instafarms?",
          answer:
            "We have over 500+ carefully curated properties across India, each verified for quality and authenticity.",
          isActive: true,
          weight: 3,
        },
      ],
      adminUpdatedBy: uids.ADMIN_ID,
      adminCreatedBy: uids.ADMIN_ID,
    },
    {
      id: "550e8400-e29b-41d4-a716-446655440002",
      title: "Privacy Policy",
      slug: "privacy-policy",
      meta: {
        metaTitle: "Privacy Policy - Instafarms",
        metaDescription:
          "Read Instafarms' privacy policy to understand how we collect, use, and protect your personal information.",
        metaUrl: "https://instafarms.com/privacy-policy",
        metaImage: "https://instafarms.com/images/privacy-policy.jpg",
      },
      isFaqsEnabled: true,
      faqs: [
        {
          question: "What personal information do you collect?",
          answer:
            "We collect information you provide during registration, booking, and communication, including name, email, phone number, and payment details.",
          isActive: true,
          weight: 1,
        },
        {
          question: "How do you use my personal information?",
          answer:
            "We use your information to process bookings, provide customer support, send important updates, and improve our services.",
          isActive: true,
          weight: 2,
        },
        {
          question: "Do you share my information with third parties?",
          answer:
            "We only share information with trusted partners necessary for service delivery (payment processors, property owners) and never sell your data.",
          isActive: true,
          weight: 3,
        },
      ],
      adminUpdatedBy: uids.ADMIN_ID,
      adminCreatedBy: uids.ADMIN_ID,
    },
    {
      id: randomUUID(),
      title: "Terms of Service",
      slug: "terms-of-service",
      meta: {
        metaTitle: "Terms of Service - Instafarms",
        metaDescription:
          "Read the terms and conditions for using Instafarms platform and booking services.",
        metaUrl: "https://instafarms.com/terms-of-service",
        metaImage: "https://instafarms.com/images/terms-service.jpg",
      },
      isFaqsEnabled: true,
      faqs: [
        {
          question: "What are the cancellation policies?",
          answer:
            "Cancellation policies vary by property. Most properties offer flexible cancellation up to 24-48 hours before check-in with varying refund percentages.",
          isActive: true,
          weight: 1,
        },
        {
          question: "Are there any booking fees?",
          answer:
            "We charge a small service fee to maintain our platform and provide customer support. This fee is clearly displayed during checkout.",
          isActive: true,
          weight: 2,
        },
        {
          question: "What happens if I have issues with my booking?",
          answer:
            "Contact our 24/7 customer support team. We'll work with you and the property owner to resolve any issues promptly.",
          isActive: true,
          weight: 3,
        },
      ],
      adminUpdatedBy: uids.ADMIN_ID,
      adminCreatedBy: uids.ADMIN_ID,
    },
    {
      id: randomUUID(),
      title: "Contact Us",
      slug: "contact-us",
      meta: {
        metaTitle: "Contact Instafarms - Get in Touch",
        metaDescription:
          "Contact Instafarms for support, partnerships, or general inquiries. We're here to help with your farm stay experience.",
        metaUrl: "https://instafarms.com/contact-us",
        metaImage: "https://instafarms.com/images/contact-us.jpg",
      },
      isFaqsEnabled: true,
      faqs: [
        {
          question: "How can I reach customer support?",
          answer:
            "You can reach us via email at support@instafarms.com, phone at +91-9876543210, or through our live chat available 24/7.",
          isActive: true,
          weight: 1,
        },
        {
          question: "What are your business hours?",
          answer:
            "Our customer support is available 24/7. Our business development team is available Monday to Friday, 9 AM to 6 PM IST.",
          isActive: true,
          weight: 2,
        },
        {
          question: "How long does it take to get a response?",
          answer:
            "We aim to respond to all inquiries within 2 hours during business hours and within 24 hours on weekends and holidays.",
          isActive: true,
          weight: 3,
        },
      ],
      adminUpdatedBy: uids.ADMIN_ID,
      adminCreatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedCarouselPhotos = async () => {
  await db.insert(schema.carouselPhotos).values([
    {
      carouselId: uids.carousel.slide1,
      photoId: uids.photos.photo2,
      key: "bannerUrl",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      carouselId: uids.carousel.slide2,
      photoId: uids.photos.photo3,
      key: "bannerUrlThumbnail",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};
export const seedFaqs = async () => {
  // console.log("❓ Seeding FAQs...");
  await db.insert(schema.faqs).values([
    {
      id: uids.faqs.faq1,
      question: "What is the check-in and check-out time?",
      answer: "Check-in is at 2:00 PM and check-out is at 11:00 AM.",
      category: "booking",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.faqs.faq2,
      question: "Is parking available?",
      answer: "Yes, free parking is available for all guests.",
      category: "amenities",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.faqs.faq3,
      question: "Are pets allowed?",
      answer:
        "Pets are allowed in select pet-friendly properties with prior approval.",
      category: "policies",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);

  await db.insert(schema.propertyFaqs).values([
    {
      propertyId: uids.properties.sunsetVilla,
      faqId: uids.faqs.faq1,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.sunsetVilla,
      faqId: uids.faqs.faq2,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.mountainView,
      faqId: uids.faqs.faq3,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedReviews = async () => {
  // console.log("⭐ Seeding reviews...");
  await db.insert(schema.reviews).values([
    {
      id: randomUUID(),
      propertyId: uids.properties.sunsetVilla,
      bookingId: uids.bookings.booking1,
      customerId: uids.customers.amit,
      rating: 5,
      comment:
        "Amazing property with excellent amenities. The pool was fantastic!",
      isVerified: true,
      stayDuration: 2,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: randomUUID(),
      propertyId: uids.properties.mountainView,
      bookingId: uids.bookings.booking2,
      customerId: uids.customers.priya,
      rating: 4,
      comment: "Great farmhouse experience. Very peaceful and well-maintained.",
      isVerified: false,
      stayDuration: 3,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedEnquiries = async () => {
  // console.log("📧 Seeding enquiries...");
  await db.insert(schema.enquiries).values([
    {
      id: randomUUID(),
      firstName: "Rajesh",
      lastName: "Kumar",
      email: "rajesh.kumar@example.com",
      phoneNumber: "9876543217",
      enquiryType: "property_enquiry",
      subject: "Weekend Booking Inquiry",
      message:
        "Hi, I would like to book the Sunset Villa for next weekend. Can you please confirm availability?",
      propertyId: uids.properties.sunsetVilla,
      checkinDate: "2024-03-15",
      checkoutDate: "2024-03-17",
      guestCount: 6,
      status: "pending",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: randomUUID(),
      firstName: "Priya",
      lastName: "Sharma",
      email: "priya.sharma@example.com",
      phoneNumber: "9876543218",
      enquiryType: "general_contact",
      subject: "Corporate Event Booking",
      message:
        "We are looking for a venue for our company offsite. Can you help?",
      status: "in_progress",
      responseMessage:
        "Thank you for your inquiry. Our team will contact you within 24 hours.",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedCancellationPlans = async () => {
  // console.log("🚫 Seeding cancellation plans...");
  await db.insert(schema.cancellationPlans).values([
    {
      id: uids.cancellationPlans.standard,
      name: "Standard Cancellation Policy",
      isActive: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.cancellationPlans.flexible,
      name: "Flexible Cancellation Policy",
      isActive: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);

  await db.insert(schema.cancellationPercentages).values([
    {
      id: randomUUID(),
      cancellationPlanId: uids.cancellationPlans.standard,
      days: 7, // 1 week
      percentage: "10",
      lessThan: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: randomUUID(),
      cancellationPlanId: uids.cancellationPlans.standard,
      days: 48, // 2 days
      percentage: "60",
      lessThan: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: randomUUID(),
      cancellationPlanId: uids.cancellationPlans.flexible,
      days: 14, // 2 weeks
      percentage: "5",
      lessThan: true,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedCaretakers = async () => {
  // console.log("🧑‍🌾 Seeding caretakers...");
  await db.insert(schema.users).values([
    {
      id: uids.caretakers.yesh,
      firstName: "Yesh",
      lastName: "Caretaker",
      mobileNumber: "9502415073",
      whatsappNumber: "9502415073",
      email: "y4yeswanth@gmail.com",
      gender: "Male",
      addressDetails: {},
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.caretakers.priyaSingh,
      firstName: "Priya",
      lastName: "Singh",
      mobileNumber: "9876543999",
      whatsappNumber: "9876543999",
      email: "priya.singh@instafarms.com",
      gender: "Female",
      addressDetails: {},
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);

  // Link caretakers to properties
  await db.insert(schema.caretakersOnProperties).values([
    {
      caretakerId: uids.caretakers.yesh,
      propertyId: uids.properties.sunsetVilla,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      caretakerId: uids.caretakers.priyaSingh,
      propertyId: uids.properties.mountainView,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedCollections = async () => {
  // console.log("📚 Seeding collections...");
  await db.insert(schema.collections).values([
    {
      id: uids.collections.featuredProperties,
      name: "Featured Properties",
      description: "Our top-rated and most popular properties",
      heading: "Featured Properties",
      slug: "featured-properties",
      weight: 10,
      isActive: true,
      meta: {
        metaTitle: "Featured Properties - Best Vacation Rentals | Instafarms",
        metaDescription:
          "Discover our featured collection of top-rated vacation rentals and luxury properties. Handpicked for exceptional experiences.",
        metaUrl: "/collections/featured-properties",
        metaImage: "/images/featured-collection.jpg",
      },
      faqs: [
        {
          question: "What makes a property featured?",
          answer:
            "Featured properties are selected based on guest reviews, unique amenities, prime locations, and exceptional host service.",
          isActive: true,
          weight: 1,
        },
        {
          question: "Do featured properties cost more?",
          answer:
            "Not necessarily. Featured status is about quality and experience, not price. You'll find featured properties across different price ranges.",
          isActive: true,
          weight: 2,
        },
      ],
      info: [
        {
          title: "About Featured Properties",
          content:
            "Our featured properties represent the finest in vacation rentals. Each property is carefully selected and vetted to ensure exceptional guest experiences.",
          isPublished: true,
        },
        {
          title: "Quality Standards",
          content:
            "All featured properties meet our highest standards for cleanliness, amenities, location, and guest satisfaction.",
          isPublished: true,
        },
      ],
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.collections.weekendGetaways,
      name: "Weekend Getaways",
      description: "Perfect properties for weekend trips",
      heading: "Weekend Getaways",
      slug: "weekend-getaways",
      weight: 8,
      isActive: true,
      meta: {
        metaTitle:
          "Weekend Getaway Properties - Short Trip Rentals | Instafarms",
        metaDescription:
          "Find perfect weekend getaway properties for your short trips. Ideal locations within driving distance from major cities.",
        metaUrl: "/collections/weekend-getaways",
        metaImage: "/images/weekend-collection.jpg",
      },
      faqs: [
        {
          question: "What qualifies as a weekend getaway property?",
          answer:
            "Weekend getaway properties are typically located within 2-3 hours drive from major cities and offer quick escape from urban life.",
          isActive: true,
          weight: 1,
        },
        {
          question: "Can I book for just one night?",
          answer:
            "Yes, most weekend getaway properties accept single-night bookings, though some may have minimum stay requirements during peak seasons.",
          isActive: true,
          weight: 2,
        },
      ],
      info: [
        {
          title: "Perfect for Quick Escapes",
          content:
            "Our weekend getaway collection features properties that are perfect for short trips and spontaneous escapes from city life.",
          isPublished: true,
        },
      ],
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);

  await db.insert(schema.collectionProperties).values([
    {
      collectionId: uids.collections.featuredProperties,
      propertyId: uids.properties.sunsetVilla,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      collectionId: uids.collections.featuredProperties,
      propertyId: uids.properties.mountainView,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      collectionId: uids.collections.weekendGetaways,
      propertyId: uids.properties.sunsetVilla,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedSpaces = async () => {
  // console.log("🏢 Seeding spaces...");
  await db.insert(schema.spaces).values([
    {
      id: uids.spaces.livingRoom,
      name: "Living Room",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.spaces.bedroom,
      name: "Master Bedroom",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.spaces.kitchen,
      name: "Kitchen",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.spaces.bathroom,
      name: "Bathroom",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.spaces.balcony,
      name: "Balcony",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedPhotos = async () => {
  // console.log("📸 Seeding photos...");
  await db.insert(schema.photos).values([
    {
      id: uids.photos.photo1,
      photoUrl: "https://example.com/photos/sunset-villa-exterior.jpg",
      rawUrl: "https://example.com/photos/thumbs/sunset-villa-exterior.jpg",
      altText: "Sunset Villa Exterior View",
      caption: "Beautiful exterior view of Sunset Villa",
      isFeatured: true,
      isCover: true,
      sortOrder: 1,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.photos.photo2,
      photoUrl: "https://example.com/photos/sunset-villa-pool.jpg",
      rawUrl: "https://example.com/photos/thumbs/sunset-villa-pool.jpg",
      altText: "Private Swimming Pool",
      caption: "Crystal clear swimming pool",
      isFeatured: true,
      isCover: false,
      sortOrder: 2,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.photos.photo3,
      photoUrl: "https://example.com/photos/farmhouse-exterior.jpg",
      rawUrl: "https://example.com/photos/thumbs/farmhouse-exterior.jpg",
      altText: "Mountain View Farmhouse",
      caption: "Rustic farmhouse nestled in mountains",
      isFeatured: true,
      isCover: true,
      sortOrder: 1,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedPropertyPhotos = async () => {
  // console.log("📸🏠 Seeding property photos...");
  await db.insert(schema.propertyPhotos).values([
    {
      propertyId: uids.properties.sunsetVilla,
      photoId: uids.photos.photo1,
      key: "cover",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.sunsetVilla,
      photoId: uids.photos.photo2,
      key: "gallery",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.mountainView,
      photoId: uids.photos.photo3,
      key: "cover2",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedSpaceProperties = async () => {
  // console.log("🏢🏠 Seeding space properties...");
  await db.insert(schema.spaceProperties).values([
    {
      id: uids.spaces.livingRoom,
      propertyId: uids.properties.sunsetVilla,
      photo: uids.photos.photo1,
      title: "Spacious Living Area",
      name: "Living Room",
      description:
        "Large living room with comfortable seating and mountain views",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.spaces.kitchen,
      propertyId: uids.properties.sunsetVilla,
      photo: uids.photos.photo2,
      title: "Modern Kitchen",
      name: "Kitchen",
      description: "Fully equipped kitchen with modern appliances",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.spaces.bedroom,
      propertyId: uids.properties.mountainView,
      photo: uids.photos.photo3,
      title: "Cozy Bedroom",
      name: "Bedroom",
      description: "Comfortable bedroom with stunning mountain views",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedTags = async () => {
  // console.log("🏷️ Seeding tags...");
  await db.insert(schema.tags).values([
    {
      id: uids.tags.petFriendly,
      name: "Pet Friendly",
      color: "#10B981",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.tags.hillStation,
      name: "Hill Station",
      color: "#3B82F6",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.tags.swimmingPool,
      name: "Swimming Pool",
      color: "#06B6D4",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.tags.familyFriendly,
      name: "Family Friendly",
      color: "#F59E0B",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);

  await db.insert(schema.propertyTags).values([
    {
      propertyId: uids.properties.mountainView,
      tagId: uids.tags.hillStation,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.sunsetVilla,
      tagId: uids.tags.swimmingPool,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.sunsetVilla,
      tagId: uids.tags.familyFriendly,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.mountainView,
      tagId: uids.tags.petFriendly,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      propertyId: uids.properties.mountainView,
      tagId: uids.tags.familyFriendly,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedAreaFaqs = async () => {
  // console.log("❓ Seeding area FAQs...");
  await db.insert(schema.faqs).values([
    {
      id: uids.faqs.areaFaq1,
      question:
        "Is there parking available at the vacation rental in this area?",
      answer:
        "Yes, there is private parking available at most of our properties.",
      category: "parking",
      weight: 1,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.faqs.areaFaq2,
      question:
        "What is the cancellation policy for farmhouse rentals in this area?",
      answer:
        "Our standard cancellation policy allows free cancellation up to 24 hours before check-in. For longer stays, different terms may apply. Please check the specific property's cancellation policy before booking.",
      category: "cancellation",
      weight: 2,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.faqs.areaFaq3,
      question:
        "What is the check-in process like for properties in this area?",
      answer:
        "Check-in is typically from 2:00 PM onwards. Our caretaker will be available to welcome you and provide a property tour. We'll share contact details and check-in instructions after your booking is confirmed.",
      category: "checkin",
      weight: 3,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.faqs.areaFaq4,
      question:
        "What should I do if I have a problem during my stay in this area?",
      answer:
        "Our 24/7 customer support team is always available to assist you. You can also contact the property caretaker directly for immediate assistance with any issues during your stay.",
      category: "support",
      weight: 4,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.faqs.areaFaq5,
      question:
        "Is there a minimum age requirement for renting a vacation home in this area?",
      answer:
        "The primary guest must be at least 21 years old to make a booking. All guests must provide valid ID during check-in as per local regulations.",
      category: "policies",
      weight: 5,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      id: uids.faqs.areaFaq6,
      question: "What is included in my vacation rental in this area?",
      answer:
        "Most properties include basic amenities like bedding, towels, kitchen essentials, WiFi, and parking. Specific inclusions vary by property and are detailed in each listing.",
      category: "amenities",
      weight: 6,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedSinglePages = async () => {
  await db.insert(schema.singlePages).values([
    {
      oldId: "AVYwslNDgGJA6i48l7KY",
      title: "Search",
      slug: "search",
      meta: {
        metaTitle: "Search Properties 123",
        metaDescription: "Search Properties at InstaFarms",
        metaUrl: "https://instafarms.in/search",
        metaImage: "",
      },
      isFaqsEnabled: false,
      faqs: null,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      oldId: "QAINtXmk4qs1SFe8RLqi",
      title: "Homepage",
      slug: "homepage",
      meta: {
        metaTitle: "Farmhouses in Hyderabad | Private, Luxury Stays with Pool",
        metaDescription:
          "Enjoy luxury farmhouses in Hyderabad with a pool for family stays, events, or nightouts. Perfect for relaxing retreats with comfort and privacy. Book now!",
        metaUrl: "https://instafarms.in/",
        metaImage: "https://instafarms.in/",
      },
      isFaqsEnabled: false,
      faqs: null,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      oldId: "UD0jom7xsUP507Q5nLL9",
      title: "Contact-Us",
      slug: "contact-us",
      meta: {
        metaTitle: "Contact InstaFarms | Plan Your Perfect Farmhouses Stay",
        metaDescription:
          "Reach out to InstaFarms for hassle-free farmhouses bookings, event planning, and memorable stays. Let's make your next getaway unforgettable!",
        metaUrl: "http://localhost:3016/#/metadata/add",
        metaImage: "http://localhost:3016/#/metadata/add",
      },
      isFaqsEnabled: false,
      faqs: null,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      oldId: "fZKeIXFiGIY3OWxOlfWr",
      oldFaqId: "Meh1XjnTziuLDcf0FTJS",
      title: "All-Collection",
      slug: "all-collection",
      meta: {
        metaTitle:
          "Find Your Farmhouses in Hyderabad | All InstaFarms Locations",
        metaDescription:
          "Explore InstaFarms’ best farmhouse stays across Hyderabad—Shamshabad to Shamirpet. Perfect for parties, picnics, and getaways. Browse all locations and book your escape today!",
        metaUrl: "http://localhost:3016/#/metadata/add",
        metaImage: "http://localhost:3016/#/metadata/add",
      },
      isFaqsEnabled: true,
      faqs: [
        { question: "asd", answer: "<p>asdas</p>", isActive: true, weight: 1 },
        {
          question: "ASD",
          answer:
            '<p>ASDASDASDASDASFASDFASASDA <a href="https://www.google.com/" target="_blank">ASDASDASD</a></p>',
          isActive: true,
          weight: 2,
        },
        { question: "Test", answer: "<p>Test</p>", isActive: true, weight: 3 },
      ],
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      oldId: "pJ8j0Dyoyl4qrvj2DU6U",
      oldFaqId: "pwuKxHlEAcEYIeV7Y7qE",
      title: "All-Locations",
      slug: "all-locations",
      meta: {
        metaTitle:
          "Find Your Farmhouses in Hyderabad | All InstaFarms Locations",
        metaDescription:
          "Explore InstaFarms’ best farmhouse stays across Hyderabad—Shamshabad to Shamirpet. Perfect for parties, picnics, and getaways. Browse all locations and book your escape today!",
        metaUrl: "http://localhost:3016/#/metadata/add",
        metaImage: "http://localhost:3016/#/metadata/add",
      },
      isFaqsEnabled: false,
      faqs: [
        {
          question: "What is the main purpose of this website?",
          answer:
            '<p>To provide information about our services and <a href="https://www.google.com/" target="_blank">products</a>.</p>',
          isActive: true,
          weight: 1,
        },
        {
          question: "How can I navigate to other sections?",
          answer: "Use the main menu at the top of the page.",
          isActive: true,
          weight: 2,
        },
      ],
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
    {
      oldId: "zkiN9DQ2XJ1erCjo71eV",
      title: "All-Property",
      slug: "all-property",
      meta: {
        metaTitle: "Farmhouses and Villas in Hyderabad | InstaFarms Properties",
        metaDescription:
          "Explore InstaFarms’ farmhouses and villas across Hyderabad. Perfect for events, family stays, and weekend getaways. Book your ideal property with ease today!",
        metaUrl: "https://instafarms.in/1/",
        metaImage: "https://instafarms.in/1/",
      },
      isFaqsEnabled: false,
      faqs: null,
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const seedSettings = async () => {
  // console.log("⚙️ Seeding settings...");
  await db.insert(schema.settings).values([
    {
      id: uids.settings.websiteSettings,
      value: {
        central_phone: "8019127474",
        support_phone: "8019127474",
        meta_description:
          "Your one stop destination for anything and everything related to Farmhouses!",
        meta_title: "Find Your Next Stay in your city",
        whatsapp_phone: "7416500646",
        home_phone: "8019127474",
        meta_keywords: "instafarms",
        site_title: "InstaFarms",
        support_email: "support@instafarms.in",
      },
      description: "Main website configuration settings",
      adminCreatedBy: uids.ADMIN_ID,
      adminUpdatedBy: uids.ADMIN_ID,
    },
  ]);
};

export const main = async () => {
  try {
    // console.log("🔄 Resetting database...");
    // await db.execute(sql`
    //   DO $$
    //     BEGIN

    //       EXECUTE (
    //         SELECT 'TRUNCATE TABLE ' || string_agg(quote_ident(tablename), ', ') || ' CASCADE'
    //         FROM pg_tables
    //         WHERE schemaname = 'public'
    //       );
    //     END
    //   $$;
    // `);
    console.log("🌱 Starting database seeding...");
    await seedSuperAdmin();
    await seedAdmins();
    await seedSettings(); // Add settings seeding

    await seedPropertyTypes();
    await seedActivities();
    await seedAmenities();
    await seedSafetyHygiene();

    await seedLocations();

    await seedProperties();
    await seedPropertyAmenities();
    await seedPropertyActivities(); // Add this missing call
    await seedSafetyHygieneOnProperties();

    await seedUsers();
    await seedManagers();
    await seedCaretakers();
    await seedCustomers();
    await seedOwners();

    await seedDiscountPlans();
    await seedCoupons();
    await seedBookings();

    await seedSpecialDates();
    await seedBlockedDates();
    await seedPropertyDiscountPlans();
    await seedPropertyCoupons();
    await seedCancellationPlans();
    await seedPropertyCancellationPlans();
    await seedPayments();

    await seedTags();
    await seedCollections();
    await seedSpaces();
    await seedPhotos();
    await seedPropertyPhotos();
    await seedSpaceProperties();
    await seedFaqs();
    await seedAreaFaqs();
    await seedReviews();
    await seedEnquiries();

    // await seedPropertyInfoSections();
    await seedPropertyHouseRules();
    await seedCms();
    await seedCarousel();
    await seedSinglePages();
    // await seedCancellations();

    console.log("✅ Database seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
};

export { main as seedDatabase };
