import { App, cert, getApps, initializeApp } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";

if (typeof window !== 'undefined') {
  throw new Error('Firebase Admin SDK should only be used on the server side');
}

let adminApp: App | null = null;
let adminStorage: any = null;
let initializationPromise: Promise<void> | null = null;
let isInitialized = false;

function validateAndFormatPrivateKey(privateKey: string): string {
  if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
    privateKey = privateKey.slice(1, -1);
  }

  privateKey = privateKey.replace(/\\n/g, '\n');
  
  if (!privateKey.startsWith('-----BEGIN PRIVATE KEY-----')) {
    throw new Error('Private key must start with -----BEGIN PRIVATE KEY-----');
  }
  
  if (!privateKey.endsWith('-----END PRIVATE KEY-----')) {
    throw new Error('Private key must end with -----END PRIVATE KEY-----');
  }

  privateKey = privateKey
    .replace('-----BEGIN PRIVATE KEY-----', '-----BEGIN PRIVATE KEY-----\n')
    .replace('-----END PRIVATE KEY-----', '\n-----END PRIVATE KEY-----')
    .replace(/\n\n+/g, '\n')
    .trim();
  
  return privateKey;
}

async function initializeFirebaseAdmin(): Promise<void> {
  if (isInitialized && adminApp && adminStorage) {
    return;
  }

  try {
    const requiredEnvVars = {
      FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
      FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL,
      FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY,
      NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    };

    for (const [key, value] of Object.entries(requiredEnvVars)) {
      if (!value) {
        throw new Error(`${key} is not set in environment variables`);
      }
    }

    const privateKey = validateAndFormatPrivateKey(process.env.FIREBASE_PRIVATE_KEY!);

    // Check if admin app already exists
    const existingApps = getApps();
    const existingAdminApp = existingApps.find(app => app.name === 'admin');

    if (existingAdminApp) {
      adminApp = existingAdminApp;
    } else {
      const serviceAccountConfig = {
        projectId: process.env.FIREBASE_PROJECT_ID!,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
        privateKey: privateKey,
      };
      try {
        cert(serviceAccountConfig);
      } catch (credError) {
        console.error(' Service account credential validation failed:', credError);
        throw new Error(`Invalid service account configuration: ${credError}`);
      }

      // Initialize Firebase Admin app
      adminApp = initializeApp({
        credential: cert(serviceAccountConfig),
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!.replace('gs://', '')
      }, 'admin');
    }

    // Initialize storage if not already done
    if (!adminStorage) {
      adminStorage = getStorage(adminApp);
      // Test storage access
      try {
        const bucket = adminStorage.bucket();
        await bucket.getMetadata();
      } catch (storageError) {
        console.error(' Storage bucket access test failed:', storageError);
      }
    }

    isInitialized = true;

  } catch (error) {
    console.error(' Firebase Admin initialization error:', error);
    
    adminApp = null;
    adminStorage = null;
    isInitialized = false;
    
    throw error;
  }
}

function getFirebaseAdmin(): Promise<{ adminApp: App, adminStorage: any }> {
  if (!initializationPromise) {
    initializationPromise = initializeFirebaseAdmin();
  }

  return initializationPromise.then(() => {
    if (!adminApp || !adminStorage) {
      throw new Error('Firebase Admin initialization failed');
    }
    return { adminApp, adminStorage };
  });
}

if (!isInitialized) {
  initializeFirebaseAdmin().catch(error => {
    console.error('Failed to initialize Firebase Admin:', error);
  });
}

export { adminApp, adminStorage, getFirebaseAdmin };

