# MarketNest – Multi-Vendor E-Commerce Marketplace

> **Tagline:** Everything You Need, All in One Marketplace.

A scalable, production-oriented multi-vendor e-commerce marketplace inspired by Shopify and Daraz, built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, and **Firebase** (Auth, Firestore, Cloud Storage, Cloud Functions, App Check, FCM).

---

## 1. Prerequisites

- **Node.js LTS** (tested on `v24.18.0`)
- **npm** (`11.x+`)
- **Git** (`2.x+`)
- **Java JDK 21** (required for Firebase Emulator Suite)
- **Firebase CLI** (`npm install -g firebase-tools`, tested on `15.29.0`)

---

## 2. Project Installation

```bash
# Install root Next.js dependencies
npm install

# Install Cloud Functions dependencies
cd functions && npm install && cd ..
```

---

## 3. Firebase Project & Environment Setup

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Email/Password and Google provider).
3. Create a **Cloud Firestore** database and **Cloud Storage** bucket.
4. Register a **Web App** in Project Settings to obtain your `NEXT_PUBLIC_FIREBASE_*` keys.
5. Generate a **Service Account** key (Project Settings -> Service Accounts) for `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` (server-side only).
6. Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

> **Security Note:** Never commit `.env.local` or service account JSON files to Git.

---

## 4. Local Development

### Start Firebase Emulator Suite
```bash
firebase emulators:start
```
Emulator UI will be available at `http://127.0.0.1:4000`.

### Start Next.js Development Server
```bash
npm run dev
```
Open `http://localhost:3000`.

---

## 5. Verification & Testing Commands

```bash
npm run typecheck   # TypeScript type checking
npm run lint        # ESLint checks
npm run test        # Vitest unit & integration tests
npm run build       # Production Next.js build
```

---

## 6. Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Firestore Database Schema](docs/DATABASE_SCHEMA.md)
- [Security & Permissions](docs/SECURITY_AND_PERMISSIONS.md)
- [API & Cloud Functions Reference](docs/API_AND_FUNCTIONS.md)
- [Production Deployment Guide](docs/DEPLOYMENT.md)
- [12-Phase Implementation Roadmap](docs/ROADMAP.md)
- [Development Progress Log](docs/DEVELOPMENT_PROGRESS.md)
