// PayPal API Configuration
// Mode: Sandbox (test) or Live (production)
const PAYPAL_MODE = process.env.NODE_ENV === "production" ? "live" : "sandbox";
const PAYPAL_API_BASE = PAYPAL_MODE === "live" 
  ? "https://api.paypal.com" 
  : "https://api.sandbox.paypal.com";

export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
  stripeSecretKey: process.env.STRIPE_CLE_SECRETE ?? "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  paypalClientId: process.env.PAYPAL_CLIENT_ID ?? "",
  paypalSecretKey: process.env.PAYPAL_SECRET_KEY ?? "",
  paypalMode: PAYPAL_MODE,
  paypalApiBase: PAYPAL_API_BASE,
};