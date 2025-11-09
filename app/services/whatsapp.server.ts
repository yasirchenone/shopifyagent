import twilio from "twilio";

type WhatsAppMessageInput = {
  to: string;
  body: string;
};

let cachedClient: ReturnType<typeof twilio> | null = null;

function getTwilioClient() {
  if (cachedClient) {
    return cachedClient;
  }

  const accountSid = process.env.TWILIO_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;

  if (!accountSid || !authToken) {
    throw new Error("Twilio credentials are not configured. Set TWILIO_SID and TWILIO_AUTH_TOKEN.");
  }

  cachedClient = twilio(accountSid, authToken);
  return cachedClient;
}

export async function sendWhatsAppMessage({ to, body }: WhatsAppMessageInput) {
  const from = process.env.TWILIO_WHATSAPP_NUMBER;

  if (!from) {
    throw new Error("TWILIO_WHATSAPP_NUMBER is not configured.");
  }

  if (!to.startsWith("whatsapp:")) {
    // Twilio API expects numbers formatted with whatsapp: prefix
    to = `whatsapp:${to.replace(/^whatsapp:/, "")}`;
  }

  const client = getTwilioClient();

  const message = await client.messages.create({
    to,
    from,
    body,
  });

  return message;
}
