import { initializeApp } from "firebase-admin/app";
import { onRequest } from "firebase-functions/v2/https";

initializeApp();

/**
 * Health check endpoint for MarketNest Cloud Functions.
 * Domain modules (auth, orders, payments, inventory, sellers, analytics, notifications, scheduled)
 * will be exported here as each phase is implemented.
 */
export const healthCheck = onRequest((_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "marketnest-functions",
    timestamp: new Date().toISOString(),
  });
});
