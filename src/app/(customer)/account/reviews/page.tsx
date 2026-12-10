import { Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AccountReviewsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="h-5 w-5 text-amber-500" />
          My Product Reviews
        </CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Reviews you submit for verified delivered purchases will appear here.
      </CardContent>
    </Card>
  );
}
