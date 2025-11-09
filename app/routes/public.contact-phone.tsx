import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useCallback, useEffect, useMemo, useState } from "react";
import prisma from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  // Return null to render the component (Remix will handle HTML rendering)
  return null;
};

const PHONE_REGEX = /^\+\d{8,15}$/;

function normalizePhoneInput(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) {
    return "";
  }
  const cleaned = trimmed.replace(/[^\d+]/g, "");
  if (!cleaned) {
    return "";
  }

  let candidate = cleaned;

  if (candidate.startsWith("00")) {
    candidate = candidate.slice(2);
  }

  if (candidate.startsWith("+")) {
    candidate = candidate.slice(1);
  }

  const digitsOnly = candidate.replace(/\D/g, "");

  if (!digitsOnly) {
    return "";
  }

  return `+${digitsOnly}`;
}

type SubmitState = "idle" | "loading" | "success" | "error";

type SubmitResult = {
  success: boolean;
  error?: string;
};

const COUNTRY_CODE_MAP: Record<string, string> = {
  "en-US": "+1",
  "en-CA": "+1",
  "en-GB": "+44",
  "en-AU": "+61",
  "en-NZ": "+64",
  "en-IN": "+91",
  "en-PK": "+92",
  "fr-FR": "+33",
  "de-DE": "+49",
};

function guessDialCode(): string {
  if (typeof navigator === "undefined") {
    return "+";
  }

  const locale = navigator.language;
  if (COUNTRY_CODE_MAP[locale]) {
    return COUNTRY_CODE_MAP[locale];
  }

  const languageRoot = locale.split("-")[0];
  const match = Object.entries(COUNTRY_CODE_MAP).find(([key]) => key.startsWith(languageRoot));
  return match ? match[1] : "+";
}

async function fetchWelcomeMessage({
  request,
  phoneNumber,
  storeId,
}: {
  request: Request;
  phoneNumber: string;
  storeId: string;
}): Promise<string | null> {
  const explicitEndpoint = process.env.AI_AGENT_URL;
  const derivedEndpoint = new URL("/api/ai-csr-agent", request.url).toString();
  const endpoint = explicitEndpoint?.trim() || derivedEndpoint;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        message:
          "A customer has just subscribed to WhatsApp order updates. Send a concise professional welcome message that introduces you as the store assistant, acknowledges their subscription, and invites them to ask about orders or products.",
        phone: phoneNumber,
        storeId,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI agent responded with status ${response.status}`);
    }

    const payload = (await response.json()) as { message?: string };
    const message = payload.message?.trim();
    return message && message.length > 0 ? message : null;
  } catch (error) {
    console.error("⚠️ Failed to fetch welcome message from AI agent", error);
    return null;
  }
}

export default function PublicContactPhone() {
  const [phone, setPhone] = useState<string>("");
  const [status, setStatus] = useState<SubmitState>("idle");
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    if (!phone) {
      setPhone(guessDialCode());
    }
  }, []);

  const handlePhoneChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setPhone(value);
  }, []);

  const normalizedForValidation = useMemo(() => normalizePhoneInput(phone), [phone]);
  const isValid = useMemo(() => {
    // Accept if it has at least 8 digits after normalization
    return normalizedForValidation.length >= 9; // +XXXXXXXX minimum
  }, [normalizedForValidation]);
  const isLoading = status === "loading";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch(window.location.pathname, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone: normalizedForValidation }),
      });

      const result = (await response.json()) as SubmitResult;

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to save phone number");
      }

      setStatus("success");
      setMessage("Thanks! Messages will be sent via WhatsApp.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  const helperText =
    "Your number is only used for WhatsApp updates, not marketing.";

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.heading}>Get WhatsApp Order Updates</h2>
        <p style={styles.helper}>{helperText}</p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label htmlFor="whatsapp-phone" style={styles.label}>
            Phone number
          </label>
          <input
            id="whatsapp-phone"
            type="tel"
            value={phone}
            onChange={handlePhoneChange}
            placeholder="+1234567890"
            style={{
              ...styles.input,
              borderColor: phone && !isValid ? "#d72c0d" : "#c9ccd1",
            }}
            aria-invalid={phone && !isValid ? "true" : "false"}
            aria-describedby="whatsapp-helper"
            autoComplete="tel"
            inputMode="tel"
            required
          />
          <span id="whatsapp-helper" style={styles.helperSmall}>
            {helperText}
          </span>
          <button
            type="submit"
            disabled={isLoading}
            style={{
              ...styles.button,
              opacity: isLoading ? 0.6 : 1,
              cursor: isLoading ? "not-allowed" : "pointer",
            }}
          >
            {isLoading ? "Saving..." : "Get Updates on WhatsApp"}
          </button>
        </form>
        {status === "success" && (
          <p role="status" style={{ ...styles.feedback, color: "#008060" }}>
            {message}
          </p>
        )}
        {status === "error" && (
          <p role="alert" style={{ ...styles.feedback, color: "#d72c0d" }}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export const action = async ({ request }: ActionFunctionArgs) => {
  console.log("🔵 Action called - Method:", request.method);
  
  if (request.method.toUpperCase() !== "POST") {
    return json({ success: false, error: "Method not allowed" }, { status: 405 });
  }

  let phone: unknown;
  try {
    const payload = await request.json();
    phone = payload?.phone;
    console.log("🔵 Received phone:", phone);
  } catch (error) {
    console.log("🔴 JSON parse error:", error);
    return json({ success: false, error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof phone !== "string") {
    return json({ success: false, error: "Phone number is required" }, { status: 400 });
  }

  const normalizedPhone = phone.trim();
  const e164Phone = normalizedPhone.startsWith("+") ? normalizedPhone : `+${normalizedPhone}`;

  const storeId = request.headers.get("x-shopify-shop-domain") ?? "public";

  try {
    const existingContact = await prisma.customerContact.findUnique({
      where: {
        storeId_phoneNumber: {
          storeId,
          phoneNumber: e164Phone,
        },
      },
    });

    if (existingContact) {
      console.log("ℹ️ Contact already exists, skipping enqueue:", existingContact.id);
      return json({ success: true, contact: { id: existingContact.id, phone: existingContact.phoneNumber } });
    }

    const contact = await prisma.customerContact.create({
      data: {
        storeId,
        phoneNumber: e164Phone,
      },
    });

    console.log("✅ Contact saved:", contact);

    const welcomeMessage = await fetchWelcomeMessage({
      request,
      phoneNumber: contact.phoneNumber,
      storeId,
    });

    await prisma.whatsappMessageJob.create({
      data: {
        contactId: contact.id,
        phoneNumber: contact.phoneNumber,
        storeId,
        payloadJson: JSON.stringify({
          type: "opt_in_greeting",
          message:
            welcomeMessage ??
            "Thanks for subscribing to WhatsApp updates! We'll keep you posted on your orders and offers.",
        }),
      },
    });

    console.log("📬 Enqueued WhatsApp job for contact:", contact.id);

    return json({ success: true, contact: { id: contact.id, phone: contact.phoneNumber } });
  } catch (error) {
    console.error("🔴 Failed to store customer phone", error);
    return json({ success: false, error: "Failed to store phone" }, { status: 500 });
  }
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f6f6f7",
    padding: "24px",
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    backgroundColor: "#fff",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 8px 30px rgba(63, 63, 68, 0.08)",
  },
  heading: {
    margin: "0 0 8px",
    fontSize: "1.5rem",
    color: "#111213",
  },
  helper: {
    margin: "0 0 12px",
    color: "#6d7175",
    fontSize: "0.95rem",
    lineHeight: 1.4,
  },
  helperSmall: {
    display: "block",
    marginTop: "4px",
    marginBottom: "16px",
    color: "#6d7175",
    fontSize: "0.85rem",
    lineHeight: 1.3,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  label: {
    fontSize: "0.9rem",
    color: "#44474a",
  },
  input: {
    width: "100%",
    padding: "12px 16px",
    fontSize: "1rem",
    borderRadius: "12px",
    border: "1px solid #c9ccd1",
    outline: "none",
    transition: "border-color 150ms ease",
  },
  button: {
    padding: "12px 16px",
    backgroundColor: "#008060",
    color: "#fff",
    borderRadius: "12px",
    border: "none",
    fontSize: "1rem",
    fontWeight: 600,
    transition: "opacity 150ms ease",
  },
  feedback: {
    marginTop: "16px",
    fontSize: "0.95rem",
  },
};
