import { ENV } from "./env";

/**
 * PayPal API Helper
 * Handles PayPal API calls for creating orders and capturing payments
 */

interface PayPalTokenResponse {
  scope: string;
  access_token: string;
  token_type: string;
  app_id: string;
  expires_in: number;
}

interface PayPalOrderResponse {
  id: string;
  status: string;
  links: Array<{
    rel: string;
    href: string;
  }>;
}

interface PayPalCaptureResponse {
  id: string;
  status: string;
  purchase_units: Array<{
    payments: {
      captures: Array<{
        id: string;
        status: string;
      }>;
    };
  }>;
}

/**
 * Get PayPal access token
 */
async function getPayPalAccessToken(): Promise<string> {
  const auth = Buffer.from(
    `${ENV.paypalClientId}:${ENV.paypalSecretKey}`
  ).toString("base64");

  const response = await fetch(`${ENV.paypalApiBase}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    throw new Error(`PayPal token error: ${response.statusText}`);
  }

  const data = (await response.json()) as PayPalTokenResponse;
  return data.access_token;
}

/**
 * Create PayPal order
 */
export async function createPayPalOrder(
  amount: number,
  currency: string = "EUR",
  description: string,
  returnUrl: string,
  cancelUrl: string
): Promise<string> {
  const token = await getPayPalAccessToken();

  const response = await fetch(`${ENV.paypalApiBase}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: currency,
            value: amount.toFixed(2),
          },
          description: description,
        },
      ],
      application_context: {
        return_url: returnUrl,
        cancel_url: cancelUrl,
        brand_name: "High Level Business",
        locale: "fr-FR",
        user_action: "PAY_NOW",
      },
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`PayPal order creation error: ${JSON.stringify(error)}`);
  }

  const data = (await response.json()) as PayPalOrderResponse;
  return data.id;
}

/**
 * Capture PayPal order (complete payment)
 */
export async function capturePayPalOrder(orderId: string): Promise<string> {
  const token = await getPayPalAccessToken();

  const response = await fetch(
    `${ENV.paypalApiBase}/v2/checkout/orders/${orderId}/capture`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`PayPal capture error: ${JSON.stringify(error)}`);
  }

  const data = (await response.json()) as PayPalCaptureResponse;
  
  if (data.status === "COMPLETED") {
    const captureId = data.purchase_units[0]?.payments?.captures[0]?.id;
    if (!captureId) {
      throw new Error("No capture ID in PayPal response");
    }
    return captureId;
  }

  throw new Error(`PayPal capture status: ${data.status}`);
}

/**
 * Validate PayPal webhook signature
 */
export async function validatePayPalWebhook(
  webhookId: string,
  event: Record<string, unknown>,
  transmissionId: string,
  transmissionTime: string,
  certUrl: string,
  authAlgo: string,
  transmissionSig: string
): Promise<boolean> {
  const token = await getPayPalAccessToken();

  const response = await fetch(
    `${ENV.paypalApiBase}/v1/notifications/verify-webhook-signature`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transmission_id: transmissionId,
        transmission_time: transmissionTime,
        cert_url: certUrl,
        auth_algo: authAlgo,
        transmission_sig: transmissionSig,
        webhook_id: webhookId,
        webhook_event: event,
      }),
    }
  );

  if (!response.ok) {
    return false;
  }

  const data = (await response.json()) as { verification_status: string };
  return data.verification_status === "SUCCESS";
}
