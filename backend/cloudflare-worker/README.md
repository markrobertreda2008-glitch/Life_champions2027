# LIFE CHAMPIONSHIP API (Cloudflare Worker)

This is a deliberately limited backend scaffold. It is **not a payment integration** and must not be used to collect payments.

## Current behavior

- `GET /health` returns a health response.
- Payment creation and Paymob webhook routes return HTTP 503 intentionally.
- No API keys, HMAC secrets, Firebase service-account credentials, or payment data are stored in this repository.
- The worker is not deployed by this change.

## Planned secure payment flow

1. Verify the signed-in Firebase user's ID token on the server.
2. Create a Paymob payment intention using a server-side secret and the approved integration ID.
3. Associate the payment with the verified Firebase UID and a server-generated order reference.
4. Verify Paymob's transaction callback HMAC before accepting any payment result.
5. Grant the annual Premium entitlement only after a verified successful payment; store the entitlement server-side so it cannot be forged by editing browser storage.
6. Handle duplicate callbacks idempotently and do not grant Premium for failed, refunded, or mismatched transactions.

The implementation must follow Paymob's current merchant documentation and use test credentials first.

## Hosting cost note

Cloudflare Workers currently has a free tier with 100,000 requests/day and a 10 ms CPU limit per request. The paid Workers plan starts at USD 5/month. Do not enable a paid plan or add billing without a parent/guardian reviewing the account terms and spending controls. The free-tier limits may affect cryptographic verification; this needs a real test before choosing production hosting.

## Before deployment

- A parent/guardian must review Cloudflare's account terms and Paymob's merchant eligibility/KYC requirements.
- Confirm Paymob sandbox credentials and callback configuration in the merchant dashboard.
- Configure secrets only through the hosting provider's secret manager; never put them in GitHub files or frontend JavaScript.
- Implement and test Firebase token verification, Paymob intention creation, HMAC verification, and server-side entitlement storage.
- Complete sandbox end-to-end tests before considering live payments.

## Local checks

```sh
npm install
npm test
```
