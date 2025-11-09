#!/bin/bash

echo "🚀 Deploying with Turso Database..."
echo ""

# This script assumes all required environment variables are already set.
REQUIRED_VARS=(DATABASE_URL TURSO_AUTH_TOKEN TWILIO_SID TWILIO_AUTH_TOKEN TWILIO_WHATSAPP_NUMBER)

missing=false
for var in "${REQUIRED_VARS[@]}"; do
  if [ -z "${!var}" ]; then
    echo "❌ Missing required environment variable: $var" >&2
    missing=true
  fi
done

if [ "$missing" = true ]; then
  echo "Aborting deployment. Please export the variables above or configure them in your hosting provider." >&2
  exit 1
fi

echo "🔨 Building and deploying with current environment variables..."
shopify app deploy

echo "🎉 Deployment complete!"
