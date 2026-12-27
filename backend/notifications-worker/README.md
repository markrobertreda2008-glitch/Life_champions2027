# LIFE CHAMPIONSHIP 2027 — Push notifications

This worker sends Firebase Cloud Messaging (FCM) Web Push messages for the PWA.

## Schedules

- 09:00 in the device's saved timezone: morning greeting.
- 23:55 in the device's saved timezone: reminder only when today's evaluation is missing.
- User-selected daily reading reminder: sent at the saved local time only when that day's scripture reading is not marked complete.
- Muslim prayer reminders: Fajr, Dhuhr, Asr, Maghrib, and Isha using the device coordinates only after the user grants browser location permission.

The worker runs every minute. It uses each subscription's IANA timezone rather than assuming a fixed UTC offset. It records the last sent date for each reminder to prevent duplicates.

Prayer times are calculated through the AlAdhan timings API using the coordinates explicitly shared by the user. The frontend uses calculation method 5 (Egyptian General Authority of Survey); review this default if the app is used in another country. Daily timing responses are cached at the Worker edge.

## Required Cloudflare secret

Create a Firebase service account with access to Firebase Cloud Messaging and Cloud Firestore, then store its JSON key as a Worker secret named:

`FIREBASE_SERVICE_ACCOUNT_JSON`

Do not commit the service-account JSON or private key to GitHub, and never send it in chat. Add it only through Cloudflare's secret manager. Keep the secret private and restrict who can manage the Worker.

The service account needs permission to:
- send Firebase Cloud Messaging messages;
- query the `appData` collection group for opted-in push documents, then read each selected user's `appData` state chunks;
- update notification schedule fields in each user's `appData/push` document.

## Deploy

From this directory:

```sh
npm install
npx wrangler secret put FIREBASE_SERVICE_ACCOUNT_JSON
npx wrangler deploy
```

Then verify `https://<worker-subdomain>.workers.dev/health`.

The Firebase Web Push VAPID public key is configured in the frontend. Each user must sign in and tap **تفعيل الإشعارات** on each device/browser. The token is saved to `users/{uid}/appData/push`. Prayer notifications additionally require the user to press the location opt-in button and grant browser location permission.

## Privacy and limitations

- Religion is an optional profile preference used only to select the reading plan and relevant reminder controls.
- Device coordinates are stored only after explicit opt-in for prayer reminders. Disabling prayer reminders removes the saved coordinates.
- The app stores notification preferences, timezone, and send dates to deliver reminders and avoid duplicates.
- The worker is not deployed by a GitHub commit; Cloudflare deployment is a separate step.
- The frontend stores one active browser token per account; enabling on another device replaces the previous token.
- Run an end-to-end test on Android/desktop Chrome and on iOS/iPadOS Home Screen web apps (where supported) before announcing the feature as live.
