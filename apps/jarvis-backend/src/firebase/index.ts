import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const firebase = initializeApp();

export const firebaseAuth = getAuth(firebase);
console.log("Firebase initialized...");
