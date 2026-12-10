import { Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SellerReviewsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="h-5 w-5 text-amber-500" />
          Customer Reviews
        </CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Verified customer reviews for your store&apos;s products will appear here.
      </CardContent>
    </Card>
  );
}
