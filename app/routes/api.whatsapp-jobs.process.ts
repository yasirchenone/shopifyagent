import type { ActionFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";

import { processNextWhatsAppJob } from "../workers/whatsappJob.server";

function isAuthorized(request: Request) {
  const workerSecret = process.env.WHATSAPP_JOB_SECRET;

  if (!workerSecret) {
    return true;
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    return false;
  }

  const [scheme, token] = authHeader.split(" ");
  return scheme === "Bearer" && token === workerSecret;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  if (!isAuthorized(request)) {
    return json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await processNextWhatsAppJob();
    return json(result);
  } catch (error) {
    console.error("Failed to process WhatsApp job", error);
    return json({ error: "Failed to process job" }, { status: 500 });
  }
};
