"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface NotificationRow {
  notificationId: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
}

export default function AccountNotificationsPage() {
  const [items, setItems] = useState<NotificationRow[]>([]);

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => (r.ok ? r.json() : { notifications: [] }))
      .then((d: { notifications?: NotificationRow[] }) =>
        setItems(d.notifications || [])
      );
  }, []);

  async function markRead(notificationId: string) {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((n) =>
          n.notificationId === notificationId ? { ...n, isRead: true } : n
        )
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          Notifications
        </CardTitle>
      </CardHeader>
      <CardContent className="divide-y divide-border text-xs">
        {items.length === 0 ? (
          <p className="py-6 text-muted-foreground">
            You have no notifications yet. Order confirmations, payment approvals, and shipping updates will appear here.
          </p>
        ) : (
          items.map((n) => (
            <div key={n.notificationId} className="py-3 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{n.title}</span>
                  {!n.isRead && <Badge variant="accent">New</Badge>}
                </div>
                <p className="text-muted-foreground">{n.message}</p>
                {n.link && (
                  <Link href={n.link} className="text-primary hover:underline inline-block">
                    View details →
                  </Link>
                )}
              </div>
              {!n.isRead && (
                <Button size="sm" variant="outline" onClick={() => markRead(n.notificationId)}>
                  <Check className="h-3.5 w-3.5" /> Mark Read
                </Button>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
