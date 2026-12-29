# LIFE CHAMPIONSHIP 2027 — Beta environment

## Isolation boundary
- Beta Firebase project ID: `life-championship-2027-beta`
- Production Firebase project: `life-chmapions-2027` (must not be used from this branch).
- Git branch: `beta`
- Firebase CLI default project in this branch: Beta only, via `.firebaserc`.
- Production branch `main` and production GitHub Pages deployment must not be changed by Beta work.

## Completed in the Beta branch
- Replaced the production Firebase Web config in `index.html` with the Beta Web app config supplied from Firebase Console.
- Removed the production-only admin UID migration path so Beta does not attempt to migrate the production owner's legacy local data.
- Gave the Beta service worker its own cache name: `life-championship-2027-beta-v1`.
- Changed the PWA display name to identify it as Beta.
- Added `firebase.json`, `firestore.rules`, `firestore.indexes.json`, and a Beta-only `.firebaserc`.
- Checked all inline JavaScript blocks in `index.html` for syntax errors; none were found.

## Firebase setup still requiring console confirmation
1. In the Beta Firebase project, confirm Authentication → Sign-in method → Email/Password is enabled.
2. Confirm the default Cloud Firestore database has been created in Production mode.
3. Deploy the rules in `firestore.rules` to the Beta project only. From a trusted local Firebase CLI environment, after installing Firebase CLI and signing in:
   ```sh
   firebase use life-championship-2027-beta
   firebase deploy --only firestore:rules,firestore:indexes
   ```
   The `.firebaserc` default is also set to the Beta project. Never run a deploy from the production branch.
4. Once a separate Beta hosting URL is chosen, add only that hostname to Firebase Authentication → Settings → Authorized domains.

## Hosting and notification isolation
- Do not switch the existing GitHub Pages source to the `beta` branch; that could replace the production site.
- Beta needs a separate hosting target (for example, a separate repository/site) with a distinct origin and service-worker scope.
- Push notifications are not configured for Beta. If tested later, create a separate Beta messaging/Worker configuration. Never reuse production service-account credentials or production Worker secrets.

## Release safety
- Do not merge this branch into `main` or deploy it to the production Pages site as a Beta preview.
- Verify signup, login, per-user data isolation, points/XP persistence, sync, and real-device performance using Beta accounts only.
- Promotion to production requires explicit approval and a separately reviewed release.

## Current status
The Beta branch is configured in source to use the Beta Firebase project. Repository-side JavaScript syntax checks passed. Live Firestore rule deployment, Authentication settings, separate hosting, and end-to-end/device testing are not yet verified. No production files or production Firebase data were changed by this Beta work.
