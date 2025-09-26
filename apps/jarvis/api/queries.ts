export const defaultFreeGuestLimitInPropertyFees = 8;

export const reset_db = `
  PRAGMA user_version = 0
`;

export const db_v1 = `
  PRAGMA journal_mode='wal';
  DROP TABLE IF EXISTS owners;
  CREATE TABLE IF NOT EXISTS owners(
    id uuid PRIMARY KEY NOT NULL, 
    firstName varchar(255) NOT NULL, 
    lastName varchar(255), 
    mobileNumber char(10) NOT NULL, 
    whatsappNumber char(10), 
    email varchar(255),
    createdAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  DROP TABLE IF EXISTS properties;
  CREATE TABLE IF NOT EXISTS properties(
    id uuid PRIMARY KEY NOT NULL,
    title varchar(255) NOT NULL,
    weekdayPrice int NOT NULL,  
    weekendPrice int,
    mondayPrice int,
    tuesdayPrice int,
    wednesdayPrice int,
    thursdayPrice int,
    fridayPrice int,
    saturdayPrice int,
    sundayPrice int,
    daywisePrice boolean NOT NULL default false,
    createdAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  DROP TABLE IF EXISTS propertyFees;
  CREATE TABLE IF NOT EXISTS propertyFees(
    id uuid PRIMARY KEY NOT NULL,
    propertyId uuid NOT NULL,
    title varchar(255) NOT NULL,
    price int,
    freeGuestLimit int NOT NULL default ${defaultFreeGuestLimitInPropertyFees},
    isPerGuest boolean NOT NULL default false,
    createdAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (propertyId) REFERENCES properties(id)
  );

  DROP TABLE IF EXISTS customers;
  CREATE TABLE IF NOT EXISTS customers(
    id uuid PRIMARY KEY NOT NULL,
    firstName varchar(255) NOT NULL,
    lastName varchar(255) NOT NULL,
    mobileNumber char(10) NOT NULL,
    dob date NOT NULL,
    gender varchar(255) NOT NULL,
    email varchar(255) NOT NULL,
    createdAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  DROP TABLE IF EXISTS bankAccounts;
  CREATE TABLE IF NOT EXISTS bankAccounts(
    id uuid PRIMARY KEY NOT NULL,
    bankName varchar(255) NOT NULL,
    accountHolderName varchar(255) NOT NULL,
    accountNumber varchar(255) NOT NULL,
    nickname varchar(255) NOT NULL,
    ifsc varchar(255) NOT NULL,
    createdAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  DROP TABLE IF EXISTS bookingSources;
  CREATE TABLE IF NOT EXISTS bookingSources(
    id uuid PRIMARY KEY NOT NULL,
    name varchar(255) NOT NULL,
    createdAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  DROP TABLE IF EXISTS bookings;
  CREATE TABLE IF NOT EXISTS bookings(
    id uuid PRIMARY KEY NOT NULL,
    customerId uuid NOT NULL,
    propertyId uuid NOT NULL,
    checkinDate date NOT NULL,
    checkoutDate date NOT NULL,
    adultCount int NOT NULL,
    childrenCount int NOT NULL,
    infantCount int NOT NULL,
    bookingSource varchar(255) NOT NULL,
    createdAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customerId) REFERENCES customers(id),
    FOREIGN KEY (propertyId) REFERENCES properties(id)
  );

  DROP TABLE IF EXISTS customPricing;
  CREATE TABLE IF NOT EXISTS customPricing(
    id uuid PRIMARY KEY NOT NULL,
    propertyId uuid NOT NULL,
    price int NOT NULL,
    startDate date NOT NULL,
    endDate date NOT NULL,
    createdAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (propertyId) REFERENCES properties(id)
  );

  DROP TABLE IF EXISTS taxOptions;
  CREATE TABLE IF NOT EXISTS taxOptions(
    id uuid PRIMARY KEY NOT NULL,
    propertyId uuid NOT NULL,
    tax int NOT NULL,
    minBookingAmount int NOT NULL,
    maxBookingAmount int NOT NULL,
    createdAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (propertyId) REFERENCES properties(id)
  );

  DROP TABLE IF EXISTS blockedDates;
  CREATE TABLE IF NOT EXISTS blockedDates(
    id uuid PRIMARY KEY NOT NULL,
    propertyId uuid NOT NULL,
    blockedDate date NOT NULL,
    createdAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (propertyId) REFERENCES properties(id)
  );

  DROP TABLE IF EXISTS payments;
  CREATE TABLE IF NOT EXISTS payments(
    id uuid PRIMARY KEY NOT NULL,
    bookingId uuid NOT NULL,
    amount int NOT NULL,
    title varchar(255) NOT NULL,
    isPaid boolean NOT NULL,
    isRefundable boolean NOT NULL,
    paymentDate date NOT NULL,
    createdAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bookingId) REFERENCES booking(id)
  );
`;
