import Stripe from 'stripe';

let stripeSingleton: Stripe | null = null;

/**
 * Lazy Stripe initialization.
 *
 * Accepts multiple env var names for backward compatibility:
 * - STRIPE_SECRET_KEY (preferred)
 * - STRIPE_CLE_SECRETE (legacy)
 * - STRIPE_API_KEY (fallback)
 */
export function getStripe(): Stripe {
  const key =
    process.env.STRIPE_SECRET_KEY ||
    process.env.STRIPE_CLE_SECRETE ||
    process.env.STRIPE_API_KEY ||
    '';

  if (!key) {
    throw new Error(
      'Stripe API key missing. Set STRIPE_SECRET_KEY (or STRIPE_CLE_SECRETE / STRIPE_API_KEY).'
    );
  }

  if (!stripeSingleton) {
    stripeSingleton = new Stripe(key);
  }

  return stripeSingleton;
}
