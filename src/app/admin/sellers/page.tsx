import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminSellersPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Approved Sellers &amp; Stores</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        View active sellers, store verification status, and commission rates. Pending applications are managed under Seller Applications.
      </CardContent>
    </Card>
  );
}
