// const nodemailer = require('nodemailer');
import nodemailer from 'nodemailer';

import { config } from '../config/env.ts';


export class EmailService {

    private static getTransporter = () => {
        // Check if email configuration is available
        const host = config.EMAIL_SERVICE_HOST;
        const user = config.EMAIL_SERVICE_AUTH_USER;
        const pass = config.EMAIL_SERVICE_AUTH_PASSWORD;
        const port = Number(config.EMAIL_SERVICE_PORT) || 587;

        if (!host || !user || !pass) {
            throw new Error(
                'Email service configuration is missing. Please set the following environment variables:\n' +
                '- EMAIL_SERVICE_HOST (e.g., smtp.gmail.com)\n' +
                '- EMAIL_SERVICE_AUTH_USER (your email)\n' +
                '- EMAIL_SERVICE_AUTH_PASSWORD (your app password)\n' +
                '- EMAIL_SERVICE_PORT (optional, defaults to 587)\n' +
                'Current values: ' + JSON.stringify({ host, user, pass: pass ? '[SET]' : '[NOT SET]', port })
            );
        }

        console.log('📧 Email service configuration:', { 
            host, 
            port, 
            user, 
            pass: pass ? '[SET]' : '[NOT SET]' 
        });

        return nodemailer.createTransport({
            port: port,
            host: host,
            auth: {
                user: user,
                pass: pass,
            },
            secure: port === 465, // Use secure for port 465, otherwise use STARTTLS
        });
    }

    /*
    * Send email notification
    * @param mailData - The email data to send
    * @returns A promise that resolves to the email result
    * 
    */

    static async emailNotification(mailData : any ) {
        try {
            const transporter = this.getTransporter();
            console.log('📧 Attempting to send email to:', mailData.to);
            const result = await transporter.sendMail(mailData);
            console.log("✅ Email sent successfully. Message ID:", result.messageId);
            return result;
        } catch(error: any) {
            console.log("❌ Email failed to send:", error.message);
            throw new Error(`Email failed to send: ${error.message}`);
        }
    }

}
