#!/bin/bash

# Email Service Environment Setup Script
# This script helps you set up the required environment variables for email service

echo "🔧 Setting up Email Service Environment Variables"
echo "================================================"

# Create .env file if it doesn't exist
ENV_FILE=".env"
if [ ! -f "$ENV_FILE" ]; then
    echo "📝 Creating .env file..."
    touch "$ENV_FILE"
else
    echo "📝 .env file already exists, backing up to .env.backup"
    cp "$ENV_FILE" ".env.backup"
fi

echo ""
echo "Please provide the following email service configuration:"
echo ""

# Get email configuration from user
read -p "📧 Email Service Host (e.g., smtp.gmail.com): " EMAIL_HOST
read -p "📧 Email Service Port (default: 587): " EMAIL_PORT
read -p "📧 Email Address: " EMAIL_USER
read -s -p "📧 Email Password/App Password: " EMAIL_PASS
echo ""
read -p "📧 Sender Email (usually same as email address): " SENDER_EMAIL

# Set defaults
EMAIL_PORT=${EMAIL_PORT:-587}
SENDER_EMAIL=${SENDER_EMAIL:-$EMAIL_USER}

# Write to .env file
cat > "$ENV_FILE" << EOF
# Email Service Configuration
EMAIL_SERVICE_HOST=$EMAIL_HOST
EMAIL_SERVICE_PORT=$EMAIL_PORT
EMAIL_SERVICE_AUTH_USER=$EMAIL_USER
EMAIL_SERVICE_AUTH_PASSWORD=$EMAIL_PASS
EMAIL_SERVICE_SENDER_EMAIL=$SENDER_EMAIL

# WhatsApp Configuration (optional - leave empty if not using)
WHATSAPP_API_TOKEN=
WHATSAPP_ZAPUP_API_URL=
WHATSAPP_ADMIN_ALERT_TEMPLATE_NAME=
WHATSAPP_CUSTOMER_CONFIRMATION_TEMPLATE_NAME=
WHATSAPP_ENQUIRY_ALERT_TEMPLATE_NAME=
WHATSAPP_ENQUIRY_FOLLOW_UP_TEMPLATE_NAME=

# Support Configuration
INSTAFARMS_SUPPORT_PHONE=
EOF

echo ""
echo "✅ Environment variables have been set in $ENV_FILE"
echo ""
echo "📋 Configuration Summary:"
echo "   Host: $EMAIL_HOST"
echo "   Port: $EMAIL_PORT"
echo "   User: $EMAIL_USER"
echo "   Sender: $SENDER_EMAIL"
echo ""
echo "🚀 You can now restart your application to use the new email configuration."
echo ""
echo "💡 For Gmail, make sure to:"
echo "   1. Enable 2-factor authentication"
echo "   2. Generate an App Password (not your regular password)"
echo "   3. Use the App Password in EMAIL_SERVICE_AUTH_PASSWORD"