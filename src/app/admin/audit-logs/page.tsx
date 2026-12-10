"use client";

import { useEffect, useState } from "react";
import { ScrollText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface AuditRow {
  actorId: string;
  actorRole: string;
  action: string;
  targetCollection: string;
  targetId: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);

  useEffect(() => {
    fetch("/api/admin/audit-logs")
      .then((r) => (r.ok ? r.json() : { logs: [] }))
      .then((d: { logs?: AuditRow[] }) => setLogs(d.logs || []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
        <ScrollText className="h-6 w-6 text-primary" />
        Immutable Audit Logs
      </h1>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-secondary/60 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Actor</th>
                <th className="px-4 py-3 font-semibold">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                    No audit entries recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((l, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{l.action}</Badge>
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {l.actorId} ({l.actorRole})
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {l.targetCollection}/{l.targetId}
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
