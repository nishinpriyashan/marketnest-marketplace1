# MarketNest – Production Deployment Guide

## 1. Firebase Project Preparation

1. Create a production Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Upgrade to the **Blaze (Pay-as-you-go)** plan if deploying Cloud Functions.
3. Enable:
   - **Authentication**: Email/Password & Google Sign-In.
   - **Cloud Firestore**: Select `asia-south1` (Mumbai) or nearest region to Sri Lanka.
   - **Cloud Storage**: Create default bucket.
   - **App Check**: Register reCAPTCHA v3 site key and enforce on Firestore/Storage.

---

## 2. Deploy Firestore & Storage Security Rules + Indexes

```bash
firebase login
firebase use <your-production-project-id>

# Deploy security rules & composite indexes
firebase deploy --only firestore:rules,firestore:indexes,storage
```

---

## 3. Deploy Cloud Functions

```bash
cd functions
npm install
npm run build
cd ..
firebase deploy --only functions
```

---

## 4. Production Environment Variables

Configure these in **Firebase App Hosting** (`apphosting.yaml`) or **Vercel** Project Settings (never commit to Git):

- `NEXT_PUBLIC_BRAND_NAME` (`MarketNest`)
- `NEXT_PUBLIC_DEFAULT_COUNTRY` (`LK`)
- `NEXT_PUBLIC_DEFAULT_CURRENCY` (`LKR`)
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`
- `NEXT_PUBLIC_USE_FIREBASE_EMULATORS` (`false` in production)
- `FIREBASE_PROJECT_ID` (server only)
- `FIREBASE_CLIENT_EMAIL` (server only)
- `FIREBASE_PRIVATE_KEY` (server only)

---

## 5. Bootstrap the First Super Admin

After your first user signs up via `/auth/register`, promote that UID to Super Admin once via Firebase Admin CLI / script:

```js
// One-time admin bootstrap (run locally with service account credentials)
await adminAuth.setCustomUserClaims("<YOUR_UID>", { role: "admin" });
await db.collection("users").doc("<YOUR_UID>").update({ role: "admin" });
```

---

## 6. Build & Launch Next.js App

```bash
npm ci
npm run typecheck
npm run lint
npm run test
npm run build
npm run start
```
