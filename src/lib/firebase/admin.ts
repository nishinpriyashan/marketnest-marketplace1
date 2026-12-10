import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";

/**
 * Initializes Firebase Admin SDK for server-side routes and utilities.
 * Never import this file in client components.
 */
export function getFirebaseAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0]!;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (
    projectId &&
    clientEmail &&
    privateKey &&
    !privateKey.includes("YOUR_PRIVATE_KEY_HERE")
  ) {
    return initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
  }

  // Emulator / Application Default Credentials fallback
  return initializeApp({
    projectId: projectId || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo-marketnest",
  });
}

export function getAdminServices(): {
  app: App;
  auth: Auth;
  db: Firestore;
  storage: Storage;
} {
  const app = getFirebaseAdminApp();
  return {
    app,
    auth: getAuth(app),
    db: getFirestore(app),
    storage: getStorage(app),
  };
}
