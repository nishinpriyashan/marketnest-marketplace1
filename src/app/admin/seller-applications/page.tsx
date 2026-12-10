"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface SellerAppRow {
  applicationId: string;
  businessName: string;
  businessType: string;
  nicOrBrNumber: string;
  city: string;
  email: string;
  status: string;
}

export default function AdminSellerApplicationsPage() {
  const [apps, setApps] = useState<SellerAppRow[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/admin/seller-applications")
      .then((r) => (r.ok ? r.json() : { applications: [] }))
      .then((d: { applications?: SellerAppRow[] }) =>
        setApps(d.applications || [])
      );
  }, []);

  async function review(
    applicationId: string,
    decision: "approved" | "rejected"
  ) {
    const res = await fetch("/api/admin/seller-applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationId, decision }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast({ title: "Review failed", description: json.error, variant: "error" });
      return;
    }
    setApps((prev) =>
      prev.map((a) =>
        a.applicationId === applicationId ? { ...a, status: decision } : a
      )
    );
    toast({ title: `Seller application ${decision}` });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Seller Applications
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Approve verified businesses to activate their public store and Seller Dashboard access.
        </p>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-secondary/60 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Business</th>
                <th className="px-4 py-3 font-semibold">NIC / BR</th>
                <th className="px-4 py-3 font-semibold">City</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {apps.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                    No seller applications found.
                  </td>
                </tr>
              ) : (
                apps.map((app) => (
                  <tr key={app.applicationId}>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{app.businessName}</p>
                      <p className="text-muted-foreground">{app.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono">{app.nicOrBrNumber}</td>
                    <td className="px-4 py-3">{app.city}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          app.status === "approved"
                            ? "success"
                            : app.status === "rejected"
                            ? "destructive"
                            : "warning"
                        }
                      >
                        {app.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {app.status === "pending" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => review(app.applicationId, "approved")}
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => review(app.applicationId, "rejected")}
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
