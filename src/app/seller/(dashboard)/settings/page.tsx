import { Settings } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SellerSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          Store Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Manage store profile details under My Store. Payout bank settings and commission rates are overseen by Super Admin.
      </CardContent>
    </Card>
  );
}
