# Stripe Webhook Configuration Guide

## Overview

This guide explains how to configure Stripe webhooks for the High Level Business application. Webhooks allow Stripe to notify your application when payment events occur (e.g., successful checkout, failed payment).

## Architecture

The webhook system consists of three main components:

1. **Webhook Handler** (`server/stripeWebhooks.ts`) - Processes Stripe events
2. **Webhook Endpoint** (`server/_core/stripeWebhookEndpoint.ts`) - Express route handler
3. **Database Integration** - Saves payment confirmations and updates appointment status

## Event Types Handled

### `checkout.session.completed`
Triggered when a customer successfully completes a payment.

**Actions taken:**
- For appointments: Saves appointment to database, sends confirmation email, updates Calendly event
- For masterclasses: Updates payment status, sends confirmation email with Teams link

## Setup Instructions

### Phase 1: Development (Local Testing with Stripe CLI)

#### Prerequisites
- Stripe CLI installed on your machine
- Stripe test API keys configured
- Project running locally on `localhost:3000`

#### Steps

1. **Authenticate Stripe CLI:**
   ```bash
   stripe login
   ```

2. **Start Stripe CLI webhook forwarding:**
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

3. **Copy the signing secret:**
   The command will output a signing secret like:
   ```
   Ready! Your webhook signing secret is whsec_test_...
   ```

4. **Set the environment variable locally:**
   ```bash
   export STRIPE_WEBHOOK_SECRET="whsec_test_..."
   ```

5. **Test the webhook:**
   ```bash
   stripe trigger checkout.session.completed
   ```

6. **Verify in logs:**
   Check your application logs for:
   ```
   [Stripe Webhook] Event type: checkout.session.completed
   ```

### Phase 2: Production (After Publishing to Manus)

#### Prerequisites
- Application published to Manus
- Public domain configured (e.g., `https://high-level-business.manus.space`)
- Stripe production API keys

#### Steps

1. **Get your webhook URL:**
   ```
   https://your-domain.manus.space/api/webhooks/stripe
   ```

2. **Go to Stripe Dashboard:**
   - Navigate to: **Developers** → **Webhooks**
   - Click **+ Add endpoint**

3. **Configure the endpoint:**
   - **Endpoint URL:** `https://your-domain.manus.space/api/webhooks/stripe`
   - **Events to send:** Select `checkout.session.completed`
   - Click **Add endpoint**

4. **Copy the signing secret:**
   - Click on the endpoint you just created
   - Scroll to **Signing secret**
   - Click **Reveal** to see the secret
   - Copy the secret (starts with `whsec_`)

5. **Add to Manus environment:**
   - Go to your Manus project settings
   - Navigate to **Settings** → **Secrets**
   - Add new secret:
     - **Key:** `STRIPE_WEBHOOK_SECRET`
     - **Value:** Paste the signing secret from step 4

6. **Restart your application:**
   - The webhook will automatically start receiving events

## Security

### Signature Verification

All webhooks are verified using HMAC-SHA256 signatures. The verification process:

1. Stripe includes a `stripe-signature` header in each webhook request
2. The header contains: timestamp, version, and signature
3. Our code reconstructs the signature using the webhook secret
4. If signatures match, the event is processed
5. If signatures don't match, the event is rejected (HTTP 400)

### Best Practices

- **Never log webhook secrets** - They grant full access to your Stripe account
- **Always verify signatures** - Prevents processing fake webhooks
- **Use HTTPS** - Webhooks must be sent to HTTPS URLs in production
- **Implement idempotency** - Handle duplicate webhook deliveries gracefully
- **Return 200 quickly** - Acknowledge receipt before processing (our implementation does this)

## Testing

### Unit Tests

Run the webhook tests:
```bash
pnpm test stripeWebhooks.test.ts
pnpm test webhookEndpoint.test.ts
```

### Manual Testing with Stripe CLI

Test different events:
```bash
# Checkout completed
stripe trigger checkout.session.completed

# Payment succeeded
stripe trigger payment_intent.succeeded

# Payment failed
stripe trigger payment_intent.payment_failed
```

### Testing in Production

1. Use Stripe Dashboard test mode to create test payments
2. Monitor webhook deliveries in **Developers** → **Webhooks** → **Endpoint** → **Events**
3. Check application logs for webhook processing
4. Verify emails are sent to test email addresses

## Troubleshooting

### Webhook Not Received

1. **Check endpoint URL:**
   - Verify the URL is publicly accessible
   - Test with: `curl https://your-domain.manus.space/api/webhooks/stripe`

2. **Check signing secret:**
   - Ensure `STRIPE_WEBHOOK_SECRET` is set correctly
   - Compare with the value in Stripe Dashboard

3. **Check Stripe Dashboard:**
   - Go to **Developers** → **Webhooks** → **Endpoint**
   - Click **Events** to see recent deliveries
   - Check for error messages

4. **Check application logs:**
   - Look for `[Stripe Webhook]` messages
   - Check for signature verification errors

### Signature Verification Failed

```
[Stripe Webhook] Signature verification failed
```

**Causes:**
- Wrong webhook secret
- Webhook body was modified in transit
- Clock skew (server time out of sync)

**Solutions:**
1. Verify the webhook secret matches Stripe Dashboard
2. Check server time synchronization
3. Ensure the endpoint is receiving raw request body (not parsed JSON)

### Email Not Sent

```
[Stripe Webhook] SENDGRID_API_KEY not configured
```

**Solution:**
- Add `SENDGRID_API_KEY` to environment variables
- Verify the API key is valid in SendGrid Dashboard

### Appointment Not Saved

```
[Stripe Webhook] Error handling appointment payment confirmation
```

**Causes:**
- Database connection error
- Missing required metadata in checkout session
- Database schema mismatch

**Solutions:**
1. Check database connection
2. Verify metadata is included when creating checkout session
3. Check database logs for errors

## Webhook Metadata

When creating a checkout session, include metadata to identify the payment type:

### For Appointments
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+33612345678",
  "appointmentDate": "2025-12-25",
  "appointmentTime": "14:00",
  "teamsLink": "https://teams.live.com/meet/..."
}
```

### For Masterclasses
```json
{
  "masterclassId": "1",
  "masterclassTitle": "Advanced Marketing",
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@example.com",
  "phone": "+33612345679",
  "companyName": "Test Corp",
  "companyType": "business"
}
```

## Monitoring

### Webhook Delivery Status

Monitor webhook deliveries in Stripe Dashboard:
1. **Developers** → **Webhooks**
2. Click on your endpoint
3. View **Events** tab for delivery history
4. Check **Attempts** for any failed deliveries

### Application Logs

Look for these log messages:
```
[Stripe Webhook] Event type: checkout.session.completed
[Stripe Webhook] Appointment status updated to paid
[Stripe Webhook] Confirmation email sent to ...
```

### Database Verification

Verify data is saved:
```sql
-- Check appointments
SELECT * FROM appointments WHERE stripeSessionId = 'cs_...';

-- Check masterclass payments
SELECT * FROM masterclass_payments WHERE stripeSessionId = 'cs_...';
```

## Webhook Retry Policy

Stripe automatically retries failed webhook deliveries:
- **First retry:** 5 minutes
- **Second retry:** 30 minutes
- **Third retry:** 2 hours
- **Fourth retry:** 5 hours
- **Fifth retry:** 10 hours

If all retries fail, the webhook is marked as failed in Stripe Dashboard.

## Webhook Limits

- **Timeout:** 30 seconds per webhook delivery
- **Payload size:** Up to 100 KB
- **Concurrent deliveries:** Stripe may send multiple webhooks simultaneously

## Additional Resources

- [Stripe Webhooks Documentation](https://stripe.com/docs/webhooks)
- [Stripe CLI Documentation](https://stripe.com/docs/stripe-cli)
- [Stripe API Reference](https://stripe.com/docs/api)
- [Webhook Security Best Practices](https://stripe.com/docs/webhooks/best-practices)

## Support

For issues with webhooks:

1. Check this guide's troubleshooting section
2. Review Stripe Dashboard webhook events
3. Check application logs for error messages
4. Contact Stripe support for infrastructure issues
5. Contact development team for application issues
