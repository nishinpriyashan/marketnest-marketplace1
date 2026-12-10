import { NextResponse } from "next/server";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessAdminDashboard } from "@/lib/permissions/rbac";

export async function GET() {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { db } = getAdminServices();
    const [usersSnap, sellersSnap, appsSnap, productsSnap, ordersSnap, receiptsSnap] =
      await Promise.all([
        db.collection("users").get(),
        db.collection("sellers").get(),
        db.collection("sellerApplications").where("status", "==", "pending").get(),
        db.collection("products").get(),
        db.collection("orders").get(),
        db
          .collection("paymentReceipts")
          .where("status", "==", "PENDING_VERIFICATION")
          .get(),
      ]);

    const users = usersSnap.docs.map((d) => d.data());
    const products = productsSnap.docs.map((d) => d.data());
    const orders = ordersSnap.docs.map((d) => d.data());

    const totalCustomers = users.filter((u) => u.role === "customer").length;
    const activeCustomers = users.filter(
      (u) => u.role === "customer" && u.status === "active"
    ).length;

    const approvedRevenue = orders
      .filter((o) => o.paymentStatus === "APPROVED")
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const pendingRevenue = orders
      .filter((o) => o.paymentStatus !== "APPROVED" && o.status !== "CANCELLED")
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const completedOrders = orders.filter((o) => o.status === "DELIVERED").length;
    const cancelledOrders = orders.filter((o) => o.status === "CANCELLED").length;
    const lowStockProducts = products.filter((p) => Number(p.stock || 0) <= 5).length;

    const statusCounts: Record<string, number> = {};
    for (const o of orders) {
      const s = String(o.status || "UNKNOWN");
      statusCounts[s] = (statusCounts[s] || 0) + 1;
    }

    return NextResponse.json({
      metrics: {
        totalCustomers,
        activeCustomers,
        totalSellers: sellersSnap.size,
        pendingSellerApplications: appsSnap.size,
        totalProducts: productsSnap.size,
        totalOrders: ordersSnap.size,
        approvedRevenue,
        pendingRevenue,
        pendingPaymentVerifications: receiptsSnap.size,
        completedOrders,
        cancelledOrders,
        lowStockProducts,
      },
      orderStatusDistribution: Object.entries(statusCounts).map(
        ([status, count]) => ({ status, count })
      ),
      recentOrders: orders.slice(0, 10),
    });
  } catch {
    return NextResponse.json({
      metrics: {
        totalCustomers: 0,
        activeCustomers: 0,
        totalSellers: 0,
        pendingSellerApplications: 0,
        totalProducts: 0,
        totalOrders: 0,
        approvedRevenue: 0,
        pendingRevenue: 0,
        pendingPaymentVerifications: 0,
        completedOrders: 0,
        cancelledOrders: 0,
        lowStockProducts: 0,
      },
      orderStatusDistribution: [],
      recentOrders: [],
    });
  }
}
