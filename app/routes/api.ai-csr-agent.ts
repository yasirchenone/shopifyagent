import type { ActionFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { ChatOpenAI } from "@langchain/openai";

import prisma from "../db.server";

const MAX_HISTORY_MESSAGES = 12;

function ensureEnvVars() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
}

function normalizePhone(phone: string) {
  const trimmed = phone.trim();
  if (trimmed.startsWith("whatsapp:")) {
    return trimmed.replace(/^whatsapp:/, "");
  }
  return trimmed;
}

async function upsertSession(storeId: string, phoneNumber: string) {
  const normalizedPhone = normalizePhone(phoneNumber);

  const existingSession = await prisma.conversationSession.findFirst({
    where: {
      phoneNumber: normalizedPhone,
      channel: "whatsapp",
      storeId,
    },
  });

  if (existingSession) {
    return existingSession;
  }

  const contact = await prisma.customerContact.findUnique({
    where: {
      storeId_phoneNumber: {
        storeId,
        phoneNumber: normalizedPhone.startsWith("+") ? normalizedPhone : `+${normalizedPhone}`,
      },
    },
  });

  return prisma.conversationSession.create({
    data: {
      storeId,
      phoneNumber: normalizedPhone,
      contactId: contact?.id,
    },
  });
}

async function recordMessage(sessionId: string, role: "user" | "assistant", content: string) {
  await prisma.conversationMessage.create({
    data: {
      sessionId,
      role,
      content,
    },
  });
}

async function fetchConversationContext(sessionId: string) {
  const messages = await prisma.conversationMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: "asc" },
    take: MAX_HISTORY_MESSAGES,
  });
  return messages;
}

async function fetchCustomerContext(storeId: string, phoneNumber: string) {
  const normalizedPhone = normalizePhone(phoneNumber);
  const contact = await prisma.customerContact.findUnique({
    where: {
      storeId_phoneNumber: {
        storeId,
        phoneNumber: normalizedPhone.startsWith("+") ? normalizedPhone : `+${normalizedPhone}`,
      },
    },
  });

  const normalizedVariants = [
    normalizedPhone,
    normalizedPhone.startsWith("+") ? normalizedPhone.slice(1) : `+${normalizedPhone}`,
  ];

  const carts = await prisma.abandonedCart.findMany({
    where: {
      customerPhone: {
        in: normalizedVariants,
      },
    },
    orderBy: { abandonedAt: "desc" },
    take: 3,
  });

  return { contact, carts };
}

function buildSystemPrompt(context: {
  contactSummary: string;
  orderSummary: string;
}) {
  return `You are a professional Shopify customer support AI agent for a nutrition store.
Tone: professional, friendly, proactive. Offer assistance, empathize, and aim to upsell thoughtfully.

Scope:
1. Answer store FAQs (shipping, returns, product info, pricing).
2. Provide order status updates based on context.
3. Encourage conversions for abandoned carts with tailored recommendations.

Context about this customer:
${context.contactSummary || "(No saved profile data)"}

Recent order / cart context:
${context.orderSummary || "(No recent orders or carts)"}

Guidelines:
- Use short paragraphs and bullet points when helpful.
- Always confirm details before giving specific promises.
- Suggest relevant products or offers based on cart data.
- If unsure, politely say you will escalate to a human.
- End with an offer of further help.`;
}

function summarizeContact(contact: Awaited<ReturnType<typeof fetchCustomerContext>>["contact"]) {
  if (!contact) return "Customer is not yet in the CRM.";
  return `Phone: ${contact.phoneNumber}, first seen ${new Date(contact.createdAt).toLocaleString()}`;
}

function summarizeOrders(carts: Awaited<ReturnType<typeof fetchCustomerContext>>["carts"]) {
  if (!carts.length) return "No abandoned carts on record.";

  return carts
    .map((cart, index) => {
      const items = (() => {
        try {
          const parsed = JSON.parse(cart.lineItemsJson ?? "[]") as Array<{ title?: string; quantity?: number }>;
          if (!Array.isArray(parsed) || parsed.length === 0) return "(unknown items)";
          return parsed
            .map((item) => `${item.title ?? "Item"} x${item.quantity ?? 1}`)
            .join(", ");
        } catch (error) {
          return "(unparsed items)";
        }
      })();

      return `${index + 1}. Abandoned at ${cart.abandonedAt ? new Date(cart.abandonedAt).toLocaleString() : "unknown time"} | Total: ${
        cart.totalPrice ?? "n/a"
      } ${cart.currency ?? ""} | Items: ${items}`;
    })
    .join("\n");
}

async function callModel({
  systemPrompt,
  userMessage,
  history,
}: {
  systemPrompt: string;
  userMessage: string;
  history: Array<{ role: string; content: string }>;
}) {
  const model = new ChatOpenAI({
    model: "gpt-4o-mini",
    temperature: 0.4,
    streaming: false,
  });

  const chatHistory = history.map((message) => ({
    role: message.role === "assistant" ? "assistant" : "user",
    content: message.content,
  }));

  const response = await model.invoke([
    { role: "system", content: systemPrompt },
    ...chatHistory,
    { role: "user", content: userMessage },
  ]);

  const content = Array.isArray(response.content)
    ? response.content.map((chunk) => (typeof chunk === "string" ? chunk : chunk.text ?? "")).join("")
    : (response.content as string);

  return content.trim();
}

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    ensureEnvVars();

    const payload = await request.json();
    const userMessage = typeof payload?.message === "string" ? payload.message.trim() : "";
    const phone = typeof payload?.phone === "string" ? payload.phone.trim() : "";
    const storeId = typeof payload?.storeId === "string" && payload.storeId.trim() ? payload.storeId.trim() : "public";

    if (!userMessage || !phone) {
      return json({ error: "Missing message or phone" }, { status: 400 });
    }

    const session = await upsertSession(storeId, phone);

    await recordMessage(session.id, "user", userMessage);

    const [history, customerContext] = await Promise.all([
      fetchConversationContext(session.id),
      fetchCustomerContext(storeId, phone),
    ]);

    const systemPrompt = buildSystemPrompt({
      contactSummary: summarizeContact(customerContext.contact),
      orderSummary: summarizeOrders(customerContext.carts),
    });

    const assistantReply = await callModel({
      systemPrompt,
      userMessage,
      history: history.map((message) => ({ role: message.role, content: message.content })),
    });

    await recordMessage(session.id, "assistant", assistantReply);

    return json({ message: assistantReply });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("AI CSR agent failed:", message);
    return json({ error: "Failed to generate reply" }, { status: 500 });
  }
};
