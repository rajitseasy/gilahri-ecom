/**
 * Payment Gateway Integration — Razorpay
 *
 * This module handles:
 * 1. Creating Razorpay orders (server-side, before checkout)
 * 2. Verifying payment signatures (server-side, after payment)
 * 3. Webhook handler for async payment events (payment.captured, payment.failed)
 *
 * All payment total calculations are server-side only.
 * Client NEVER receives the final amount — it's always calculated here.
 */

import crypto from "crypto";
import type { Request, Response } from "express";
import { getDb } from "./db";
import { orders, payments } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { notifyOwner } from "./_core/notification";

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID ?? "";
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET ?? "";
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";

// ─── Create Razorpay Order ────────────────────────────────────────────────────
// Called from the checkout tRPC procedure BEFORE showing payment UI to the user.
// Returns { razorpayOrderId, amount, currency, keyId } to the frontend.

export async function createRazorpayOrder(amountInPaise: number, receiptId: string) {
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay credentials not configured");
  }

  const body = JSON.stringify({
    amount: amountInPaise,
    currency: "INR",
    receipt: receiptId,
    payment_capture: 1,
  });

  const credentials = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString("base64");

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${credentials}`,
    },
    body,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Razorpay order creation failed: ${error}`);
  }

  return response.json() as Promise<{ id: string; amount: number; currency: string; status: string }>;
}

// ─── Verify Payment Signature ─────────────────────────────────────────────────
// Called after Razorpay payment UI completes on the client.
// The client sends razorpayOrderId + razorpayPaymentId + signature.
// We verify the HMAC-SHA256 signature before marking the order as paid.

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string
): boolean {
  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expectedSignature = crypto
    .createHmac("sha256", RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");
  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature, "hex"),
    Buffer.from(signature, "hex")
  );
}

// ─── Webhook Handler ──────────────────────────────────────────────────────────
// Registered at POST /api/payments/webhook
// Razorpay sends events: payment.captured, payment.failed, order.paid
// We verify the webhook signature before processing any event.

export async function handleRazorpayWebhook(req: Request, res: Response) {
  const signature = req.headers["x-razorpay-signature"] as string;

  if (!signature) {
    return res.status(400).json({ error: "Missing signature" });
  }

  // Verify webhook signature
  const rawBody = (req as any).rawBody as Buffer;
  if (!rawBody) {
    return res.status(400).json({ error: "Raw body not available" });
  }

  const expectedSignature = crypto
    .createHmac("sha256", RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  const isValid = crypto.timingSafeEqual(
    Buffer.from(expectedSignature, "hex"),
    Buffer.from(signature, "hex")
  );

  if (!isValid) {
    console.warn("[Webhook] Invalid Razorpay signature — rejecting");
    return res.status(400).json({ error: "Invalid signature" });
  }

  const event = req.body as { event: string; payload: any };
  console.log(`[Webhook] Received event: ${event.event}`);

  try {
    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Database unavailable" });
    }

    switch (event.event) {
      case "payment.captured": {
        const payment = event.payload?.payment?.entity;
        if (!payment) break;

        const razorpayOrderId = payment.order_id;
        const razorpayPaymentId = payment.id;
        const amountPaise = payment.amount;

        // Find our payment record by gatewayOrderId
        const paymentRows = await db
          .select()
          .from(payments)
          .where(eq(payments.gatewayOrderId, razorpayOrderId))
          .limit(1);

        if (paymentRows.length > 0) {
          const payment = paymentRows[0];
          // Update payment record
          await db
            .update(payments)
            .set({
              status: "paid",
              gatewayPaymentId: razorpayPaymentId,
              updatedAt: new Date(),
            })
            .where(eq(payments.id, payment.id));

          // Update order status
          await db
            .update(orders)
            .set({ status: "paid", updatedAt: new Date() })
            .where(eq(orders.id, payment.orderId));

          // Notify admin
          await notifyOwner({
            title: `💰 Payment Received — Order #${payment.orderId}`,
            content: `Order #${payment.orderId} has been paid. Amount: ₹${(amountPaise / 100).toFixed(2)}. Payment ID: ${razorpayPaymentId}`,
          });

          console.log(`[Webhook] Order #${payment.orderId} marked as paid`);
        }
        break;
      }

      case "payment.failed": {
        const payment = event.payload?.payment?.entity;
        if (!payment) break;

        const razorpayOrderId = payment.order_id;

        const paymentRows = await db
          .select()
          .from(payments)
          .where(eq(payments.gatewayOrderId, razorpayOrderId))
          .limit(1);

        if (paymentRows.length > 0) {
          const payment = paymentRows[0];
          await db
            .update(payments)
            .set({ status: "failed", updatedAt: new Date() })
            .where(eq(payments.id, payment.id));

          console.log(`[Webhook] Order #${payment.orderId} payment failed`);
        }
        break;
      }

      case "order.paid": {
        // Redundant with payment.captured but some merchants prefer this event
        console.log("[Webhook] order.paid event received (handled via payment.captured)");
        break;
      }

      default:
        console.log(`[Webhook] Unhandled event type: ${event.event}`);
    }

    return res.status(200).json({ status: "ok" });
  } catch (err) {
    console.error("[Webhook] Error processing event:", err);
    return res.status(500).json({ error: "Internal error" });
  }
}

// ─── Stripe Alternative ───────────────────────────────────────────────────────
// If you prefer Stripe, replace the above with:
//
// import Stripe from 'stripe';
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-04-10' });
//
// export async function handleStripeWebhook(req: Request, res: Response) {
//   const sig = req.headers['stripe-signature']!;
//   const event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
//   switch (event.type) {
//     case 'payment_intent.succeeded': ...
//     case 'payment_intent.payment_failed': ...
//   }
// }
