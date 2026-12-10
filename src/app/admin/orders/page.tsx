import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminOrdersPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>All Marketplace Orders</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Monitor and manage multi-vendor orders across all sellers. Pending payment orders appear in Payment Verification.
      </CardContent>
    </Card>
  );
}
