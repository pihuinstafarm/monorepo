import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from "url";

// Load once when this module is imported
// Try to load from the services package directory first, then fall back to root

// Recreate __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Point to monorepo/.env (adjust if yours is deeper)
const envPath = path.resolve(__dirname, "../../.env");
dotenv.config({ path: envPath });
console.log("Loaded .env from:", envPath);
console.log("process.env.EMAIL_SERVICE_AUTH_USER:", process.env.EMAIL_SERVICE_AUTH_USER); 

// dotenv.config({ path: 'C:\\instafarms\\monorepo\\packages\\services\\.env' });

export const config = {
  SUPPORT_PHONE: process.env.INSTAFARMS_SUPPORT_PHONE,
  WHATSAPP_API_TOKEN: process.env.WHATSAPP_API_TOKEN,
  WHATSAPP_API_URL: process.env.WHATSAPP_ZAPUP_API_URL,
  WHATSAPP_ALERT_TEMPLATE_NAME: process.env.WHATSAPP_ADMIN_ALERT_TEMPLATE_NAME,
  WHATSAPP_CONFIRMATION_TEMPLATE_NAME: process.env.WHATSAPP_CUSTOMER_CONFIRMATION_TEMPLATE_NAME,
  WHATSAPP_ENQUIRY_ALERT_TEMPLATE_NAME: process.env.WHATSAPP_ENQUIRY_ALERT_TEMPLATE_NAME,
  WHATSAPP_ENQUIRY_FOLLOW_UP_TEMPLATE_NAME: process.env.WHATSAPP_ENQUIRY_FOLLOW_UP_TEMPLATE_NAME,
  EMAIL_SERVICE_PORT: process.env.EMAIL_SERVICE_PORT,
  EMAIL_SERVICE_HOST: process.env.EMAIL_SERVICE_HOST,
  EMAIL_SERVICE_AUTH_USER: process.env.EMAIL_SERVICE_AUTH_USER,
  EMAIL_SERVICE_AUTH_PASSWORD: process.env.EMAIL_SERVICE_AUTH_PASSWORD,
  EMAIL_SERVICE_SENDER_EMAIL : process.env.EMAIL_SERVICE_SENDER_EMAIL,
}