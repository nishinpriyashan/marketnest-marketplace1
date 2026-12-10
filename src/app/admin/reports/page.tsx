"use client";

import { Download, FileSpreadsheet } from "lucide-react";
import { downloadCsv, toCsvString } from "@/lib/utilities/csv-export";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminReportsPage() {
  async function exportOrdersReport() {
    const res = await fetch("/api/admin/overview");
    const data = (await res.json()) as {
      recentOrders?: Array<Record<string, unknown>>;
    };
    const rows = data.recentOrders || [];
    if (rows.length === 0) {
      downloadCsv("marketnest-orders-empty.csv", "orderId,orderNumber,status,totalAmount\r\n");
      return;
    }
    downloadCsv("marketnest-orders-report.csv", toCsvString(rows));
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
        <FileSpreadsheet className="h-6 w-6 text-primary" />
        Reports &amp; CSV Exports
      </h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders &amp; Sales Report</CardTitle>
          </CardHeader>
          <CardContent>
            <Button size="sm" onClick={exportOrdersReport}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
