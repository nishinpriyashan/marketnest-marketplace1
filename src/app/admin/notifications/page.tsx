import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminNotificationsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Admin Notifications</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Alerts for new seller applications, uploaded payment receipts, and reported items appear here.
      </CardContent>
    </Card>
  );
}
