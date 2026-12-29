# LIFE CHAMPIONSHIP 2027 — Beta environment

## Isolation boundary
- Beta Firebase project ID: `life-championship-2027-beta`
- Production Firebase project: `life-chmapions-2027` (do not use from this branch).
- Git branch: `beta`
- Production branch `main` and the production GitHub Pages deployment must not be changed by Beta work.

## Required before the Beta app can run
1. In Firebase Console, open project `life-championship-2027-beta`.
2. Register a Web app named `LIFE CHAMPIONSHIP BETA`.
3. Copy its Web app configuration fields: `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, and `appId`. The `projectId` must be exactly `life-championship-2027-beta`.
4. Configure Authentication providers and authorized domains in the Beta project only.
5. Deploy reviewed Firestore rules and required indexes to the Beta project only.
6. If push notifications are tested, create a separate Beta messaging/Worker configuration. Never reuse production service-account credentials or production Worker secrets.

## Release safety
- Do not merge this branch into `main` or deploy it to the production Pages site as a Beta preview.
- Use a separate hosting target and a separate service-worker/cache identity for Beta.
- Verify signup, login, data isolation, points/XP persistence, sync, and performance using Beta accounts only.
- Promotion to production requires explicit approval and a separately reviewed release.

## Current status
The isolated Git branch exists. Firebase Web app configuration and a separate hosting target have not yet been supplied/configured. No production files or production Firebase data were changed by this setup.
