import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminReviewsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Customer Reviews Moderation</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Moderate reported product reviews and verify purchase authenticity.
      </CardContent>
    </Card>
  );
}
