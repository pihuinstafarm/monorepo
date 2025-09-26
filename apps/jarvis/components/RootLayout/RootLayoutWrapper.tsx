import { migrateDbIfNeeded } from "@/api/sqlite";
import { SQLiteProvider } from "expo-sqlite";
import { initializeApp, FirebaseApp } from "firebase/app";
import RNAsyncStorage from "@react-native-async-storage/async-storage";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";

// Firebase Initialization
let firebaseApp: FirebaseApp | undefined;

firebaseApp = initializeApp({
  apiKey: "AIzaSyC-ECQQbZGX5z2PfNgkMGtTHjNMOLQ-uEw",
  authDomain: "jarvis-448307.firebaseapp.com",
  projectId: "jarvis-448307",
  storageBucket: "jarvis-448307.firebasestorage.app",
  messagingSenderId: "462745040522",
  appId: "1:462745040522:web:8d0b17197776131de95f73",
});

initializeAuth(firebaseApp, {
  persistence: getReactNativePersistence(RNAsyncStorage),
});

export interface RootLayoutWrapperProps {
  children: React.ReactNode;
}

export default function RootLayoutWrapper({
  children,
}: RootLayoutWrapperProps) {
  return (
    <SQLiteProvider
      databaseName="local.db"
      onInit={migrateDbIfNeeded}
      useSuspense
    >
      {children}
    </SQLiteProvider>
  );
}
