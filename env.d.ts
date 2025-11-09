/// <reference types="vite/client" />
/// <reference types="@remix-run/node" />

interface ImportMetaEnv {
  readonly WHATSAPP_PHONE_NUMBER_ID: string;
  readonly WHATSAPP_BUSINESS_ACCOUNT_ID: string;
  readonly WHATSAPP_TOKEN: string;
  readonly TWILIO_SID: string;
  readonly TWILIO_AUTH_TOKEN: string;
  readonly TWILIO_WHATSAPP_NUMBER: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
