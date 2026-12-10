import { Tag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SellerDiscountsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Tag className="h-5 w-5 text-accent" />
          Store Discounts &amp; Promotions
        </CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Per-product percentage and fixed LKR discounts can be configured when adding or editing products. Storewide flash promotions are managed in Phase 10.
      </CardContent>
    </Card>
  );
}
