# LIFE CHAMPIONSHIP 2027 — Push notifications

This worker sends Firebase Cloud Messaging (FCM) Web Push messages for the PWA.

## Schedule (Africa/Cairo)

- 09:00: morning greeting.
- 23:55: reminder only when today's daily evaluation is not present in the user's saved app state.

The worker runs every five minutes and calculates the current Cairo date/time using the IANA timezone `Africa/Cairo`; it does not assume a fixed UTC offset. It records the last sent date in `users/{uid}/appData/push` to prevent duplicate messages.

## Required Cloudflare secret

Create a Firebase service account with access to Firebase Cloud Messaging and Cloud Firestore, then store its JSON key as a Worker secret named:

`FIREBASE_SERVICE_ACCOUNT_JSON`

Do not commit the service-account JSON or private key to GitHub, and never send it in chat. Add it only through Cloudflare's secret manager. Keep the secret private and restrict who can manage the Worker.

The service account needs permission to:
- send Firebase Cloud Messaging messages;
- query the `appData` collection group for opted-in push documents, then read each selected user's `appData` state chunks;
- update the notification schedule fields in each user's `appData/push` document.

## Deploy

From this directory:

```sh
npm install
npx wrangler secret put FIREBASE_SERVICE_ACCOUNT_JSON
npx wrangler deploy
```

Then verify `https://<worker-subdomain>.workers.dev/health`.

The Firebase Web Push VAPID public key is configured in the frontend. Each user must sign in and tap **تفعيل الإشعارات** on each device/browser. The token is saved to `users/{uid}/appData/push`.

## Important

- This worker is not deployed by a GitHub commit.
- The frontend stores one active browser token per account; enabling on another device replaces the previous token.
- The 23:55 reminder is sent before the day closes, so it checks the correct date's evaluation.
- Run an end-to-end test on Android/desktop Chrome and on iOS/iPadOS Home Screen web apps (where supported) before announcing the feature as live.
