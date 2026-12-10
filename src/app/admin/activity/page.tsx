"use client";

import { useEffect, useState } from "react";
import { Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface ActivityEventRow {
  uid?: string;
  customerName?: string;
  eventType: string;
  category: string;
  description: string;
}

export default function AdminActivityPage() {
  const [events, setEvents] = useState<ActivityEventRow[]>([]);
  const [filterType, setFilterType] = useState("ALL");

  useEffect(() => {
    fetch("/api/admin/activity")
      .then((r) => (r.ok ? r.json() : { events: [] }))
      .then((d: { events?: ActivityEventRow[] }) => setEvents(d.events || []));
  }, []);

  const filtered =
    filterType === "ALL"
      ? events
      : events.filter((e) => e.eventType === filterType);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            Customer Activity Monitoring
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Privacy-safe marketplace event timeline (registrations, logins, orders, receipts, and approvals).
          </p>
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="h-9 rounded-lg border border-border bg-card px-3 text-xs"
        >
          <option value="ALL">All Events</option>
          <option value="REGISTER">Registrations</option>
          <option value="LOGIN">Logins</option>
          <option value="ORDER_CREATED">Orders Created</option>
          <option value="RECEIPT_UPLOADED">Receipts Uploaded</option>
          <option value="PAYMENT_APPROVED">Payments Approved</option>
        </select>
      </div>

      <Card>
        <CardContent className="divide-y divide-border p-4 text-xs">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              No activity events recorded yet.
            </p>
          ) : (
            filtered.map((ev, i) => (
              <div key={i} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">{ev.customerName || "User"}</p>
                  <p className="text-muted-foreground">{ev.description}</p>
                </div>
                <Badge variant="outline">{ev.eventType}</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
