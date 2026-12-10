import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminAnalyticsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Platform Analytics</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Detailed revenue, conversion, and seller performance charts are surfaced on the Overview dashboard and expandable with scheduled Cloud Function rollups.
      </CardContent>
    </Card>
  );
}
