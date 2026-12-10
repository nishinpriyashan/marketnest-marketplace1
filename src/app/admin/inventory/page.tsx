import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminInventoryPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Platform Inventory Monitor</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Track low-stock and out-of-stock SKUs across all seller stores.
      </CardContent>
    </Card>
  );
}
