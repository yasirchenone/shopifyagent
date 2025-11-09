import type { ActionFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";

import { sendWhatsAppMessage } from "../services/whatsapp.server";

type AiAgentResponse = {
  message?: string;
};

function parseFormData(formData: FormData) {
  const body = formData.get("Body");
  const from = formData.get("From");

  return {
    body: typeof body === "string" ? body.trim() : "",
    from: typeof from === "string" ? from.trim() : "",
  };
}

function getAiEndpoint() {
  return (
    process.env.AI_AGENT_URL ??
    (process.env.APP_URL ? `${process.env.APP_URL.replace(/\/$/, "")}/api/ai-csr-agent` : null)
  );
}

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  const formData = await request.formData();
  const { body, from } = parseFormData(formData);

  if (!body || !from) {
    return json({ error: "Missing message body or sender" }, { status: 400 });
  }

  const aiEndpoint = getAiEndpoint();

  if (!aiEndpoint) {
    console.error("AI agent endpoint is not configured. Set AI_AGENT_URL or APP_URL env var.");
    return json({ error: "AI agent endpoint not configured" }, { status: 500 });
  }

  try {
    const aiResponse = await fetch(aiEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        message: body,
        phone: from,
        channel: "whatsapp",
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      throw new Error(`AI agent responded with ${aiResponse.status}: ${errorText}`);
    }

    const aiPayload = (await aiResponse.json()) as AiAgentResponse;
    const replyMessage = aiPayload?.message?.trim();

    if (!replyMessage) {
      console.warn("AI agent returned no message; sending fallback reply.");
    }

    await sendWhatsAppMessage({
      to: from,
      body: replyMessage ?? "Thanks for contacting us. We'll get back to you shortly.",
    });

    return json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Failed to process WhatsApp webhook:", message);
    return json({ error: "Failed to process message" }, { status: 500 });
  }
};
