const isProd = process.env.NODE_ENV === "production";

export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "default-jwt-secret-change-in-production",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: isProd,
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
  stripeSecretKey: process.env.STRIPE_CLE_SECRETE ?? "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  appUrl: process.env.APP_URL ?? (isProd ? undefined : process.env.VITE_DEV_SERVER_URL || "http://localhost:3000"),
  brevoApiKey: process.env.BREVO_API_KEY ?? "",
  adminEmail: process.env.ADMIN_EMAIL ?? "",
  emailFrom: process.env.EMAIL_FROM ?? "",
  sandboxApiKey: process.env.SANDBOX_API_KEY ?? "",
};

// Log au démarrage pour vérifier les env
console.log('[boot] JWT_SECRET:', process.env.JWT_SECRET ? `${process.env.JWT_SECRET.slice(0, 10)}...` : 'USING DEFAULT');
console.log('[boot] BREVO_API_KEY:', ENV.brevoApiKey ? `${ENV.brevoApiKey.slice(0, 10)}...` : 'MISSING');
console.log('[boot] ADMIN_EMAIL:', ENV.adminEmail || 'MISSING');
console.log('[boot] EMAIL_FROM:', ENV.emailFrom || 'MISSING');

// Fail fast en production si APP_URL manque
if (!ENV.appUrl) {
  throw new Error("APP_URL is missing in production - Stripe will not work correctly");
}

// Log au démarrage pour vérifier
console.log("[boot] APP_URL =", ENV.appUrl);
console.log("[boot] NODE_ENV =", process.env.NODE_ENV);
console.log("[boot] VITE_DEV_SERVER_URL =", process.env.VITE_DEV_SERVER_URL);
