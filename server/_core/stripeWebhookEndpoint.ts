import { Request, Response } from "express";
import { handleStripeWebhook, verifyStripeWebhookSignature } from "../stripeWebhooks";
import { ENV } from "./env";

/**
 * Stripe webhook endpoint handler
 * This should be mounted at POST /api/webhooks/stripe
 * 
 * Important: This endpoint must be configured in Stripe Dashboard:
 * 1. Go to Developers > Webhooks
 * 2. Add endpoint with URL: https://yourdomain.com/api/webhooks/stripe
 * 3. Select events: checkout.session.completed, payment_intent.succeeded, payment_intent.payment_failed
 * 4. Copy the signing secret and set it as STRIPE_WEBHOOK_SECRET env var
 */
export async function handleStripeWebhookEndpoint(req: Request, res: Response): Promise<void> {
  try {
    // Get the signature from headers
    const signature = req.headers["stripe-signature"] as string;

    if (!signature) {
      console.error("[Stripe Webhook] Missing stripe-signature header");
      res.status(400).json({ error: "Missing stripe-signature header" });
      return;
    }

    if (!ENV.stripeWebhookSecret) {
      console.error("[Stripe Webhook] STRIPE_WEBHOOK_SECRET not configured");
      res.status(500).json({ error: "Webhook secret not configured" });
      return;
    }

    // Verify and construct the event
    const event = verifyStripeWebhookSignature(
      req.body, // This should be the raw body as string
      signature,
      ENV.stripeWebhookSecret
    );

    if (!event) {
      console.error("[Stripe Webhook] Signature verification failed");
      res.status(400).json({ error: "Invalid signature" });
      return;
    }

    // Handle the webhook event
    await handleStripeWebhook(event);

    // Return success response
    res.status(200).json({ received: true });
  } catch (error) {
    console.error("[Stripe Webhook] Error handling webhook:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

/**
 * Middleware to parse Stripe webhook body as raw string
 * This must be used BEFORE the JSON parser for the webhook endpoint
 */
export function stripeWebhookRawBodyMiddleware(req: Request, res: Response, next: Function): void {
  if (req.path === "/api/webhooks/stripe") {
    let data = "";
    req.setEncoding("utf8");
    req.on("data", chunk => {
      data += chunk;
    });
    req.on("end", () => {
      req.body = data;
      next();
    });
  } else {
    next();
  }
}
