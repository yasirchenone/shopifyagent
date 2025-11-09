import { json } from "@remix-run/node";
import type { ActionFunction, LoaderFunction } from "@remix-run/node";
import prisma from "../db.server";

const PHONE_REGEX = /^\+?[1-9]\d{7,14}$/;

const ALLOWED_HEADERS = "Content-Type";
const ALLOWED_METHODS = "POST,OPTIONS";

const buildCorsHeaders = (request: Request) => {
  const origin = request.headers.get("origin") ?? "*";

  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": ALLOWED_METHODS,
    "Access-Control-Allow-Headers": ALLOWED_HEADERS,
    "Access-Control-Allow-Credentials": "false",
  } satisfies Record<string, string>;
};

const getStoreId = (request: Request) => {
  return request.headers.get("x-shopify-shop-domain") ?? "public";
};

export const loader: LoaderFunction = async ({ request }) => {
  return json({ success: false, error: "Method not allowed" }, { status: 405, headers: buildCorsHeaders(request) });
};

export const contactPhoneAction: ActionFunction = async ({ request }) => {
  const corsHeaders = buildCorsHeaders(request);

  if (request.method.toUpperCase() === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (request.method.toUpperCase() !== "POST") {
    return json({ success: false, error: "Method not allowed" }, { status: 405, headers: corsHeaders });
  }

  let phone: unknown;

  try {
    const payload = await request.json();
    phone = payload?.phone;
  } catch (error) {
    return json({ success: false, error: "Invalid JSON body" }, { status: 400, headers: corsHeaders });
  }

  if (typeof phone !== "string") {
    return json({ success: false, error: "Phone number is required" }, { status: 400, headers: corsHeaders });
  }

  const normalizedPhone = phone.trim();
  const e164Phone = normalizedPhone.startsWith("+") ? normalizedPhone : `+${normalizedPhone}`;

  if (!PHONE_REGEX.test(e164Phone)) {
    return json({ success: false, error: "Invalid phone number format" }, { status: 400, headers: corsHeaders });
  }

  const storeId = getStoreId(request);

  try {
    const contact = await prisma.customerContact.upsert({
      where: {
        storeId_phoneNumber: {
          storeId,
          phoneNumber: e164Phone,
        },
      },
      update: {},
      create: {
        storeId,
        phoneNumber: e164Phone,
      },
    });

    return json(
      { success: true, contact: { id: contact.id, phone: contact.phoneNumber } },
      { status: 200, headers: corsHeaders },
    );
  } catch (error) {
    console.error("Failed to store customer phone", error);
    return json({ success: false, error: "Failed to store phone" }, { status: 500, headers: corsHeaders });
  }
};

export const action = contactPhoneAction;
