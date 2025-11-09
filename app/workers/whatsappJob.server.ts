import prisma from "../db.server";
import { sendWhatsAppMessage } from "../services/whatsapp.server";

const RETRY_DELAY_MS = 5 * 60 * 1000; // 5 minutes between retries

export type ProcessWhatsAppJobResult =
  | { status: "no_job" }
  | { status: "sent"; jobId: string }
  | { status: "failed"; jobId: string; retryScheduled: boolean; error: string };

export async function processNextWhatsAppJob(): Promise<ProcessWhatsAppJobResult> {
  const now = new Date();

  const job = await prisma.whatsappMessageJob.findFirst({
    where: {
      status: "pending",
      scheduledAt: {
        lte: now,
      },
    },
    orderBy: {
      scheduledAt: "asc",
    },
  });

  if (!job) {
    return { status: "no_job" };
  }

  if (job.attempts >= job.maxAttempts) {
    await prisma.whatsappMessageJob.update({
      where: { id: job.id },
      data: {
        status: "failed",
        errorMessage: job.errorMessage ?? "Max attempts reached",
      },
    });

    return {
      status: "failed",
      jobId: job.id,
      retryScheduled: false,
      error: "Max attempts reached",
    };
  }

  const processingJob = await prisma.whatsappMessageJob.update({
    where: { id: job.id },
    data: {
      status: "processing",
      attempts: {
        increment: 1,
      },
    },
  });

  try {
    const payload = JSON.parse(processingJob.payloadJson) as { message: string };

    await sendWhatsAppMessage({
      to: processingJob.phoneNumber,
      body: payload?.message ?? "WhatsApp notification",
    });

    await prisma.whatsappMessageJob.update({
      where: { id: processingJob.id },
      data: {
        status: "completed",
        processedAt: new Date(),
        errorMessage: null,
      },
    });

    return { status: "sent", jobId: processingJob.id };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    const attemptsRemaining = processingJob.attempts < processingJob.maxAttempts;

    await prisma.whatsappMessageJob.update({
      where: { id: processingJob.id },
      data: {
        status: attemptsRemaining ? "pending" : "failed",
        scheduledAt: attemptsRemaining ? new Date(Date.now() + RETRY_DELAY_MS) : processingJob.scheduledAt,
        errorMessage,
      },
    });

    return {
      status: "failed",
      jobId: processingJob.id,
      retryScheduled: attemptsRemaining,
      error: errorMessage,
    };
  }
}
