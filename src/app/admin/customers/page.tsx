"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { downloadCsv, toCsvString } from "@/lib/utilities/csv-export";
import type { UserProfile } from "@/types/marketplace";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => (r.ok ? r.json() : { users: [] }))
      .then((d: { users?: UserProfile[] }) => setUsers(d.users || []));
  }, []);

  async function toggleStatus(uid: string, current: string) {
    const next = current === "active" ? "suspended" : "active";
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid, status: next }),
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) =>
          u.uid === uid ? { ...u, status: next as UserProfile["status"] } : u
        )
      );
      toast({ title: `Account ${next}` });
    }
  }

  const customers = users.filter((u) => u.role === "customer");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">
          Customers ({customers.length})
        </h1>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            downloadCsv(
              "marketnest-customers.csv",
              toCsvString(
                customers.map((c) => ({
                  uid: c.uid,
                  name: c.displayName,
                  email: c.email,
                  status: c.status,
                }))
              )
            )
          }
        >
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-secondary/60 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.uid}>
                    <td className="px-4 py-3 font-medium">{c.displayName}</td>
                    <td className="px-4 py-3">{c.email}</td>
                    <td className="px-4 py-3">
                      <Badge variant={c.status === "active" ? "success" : "destructive"}>
                        {c.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleStatus(c.uid, c.status)}
                      >
                        {c.status === "active" ? "Suspend" : "Activate"}
                      </Button>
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
