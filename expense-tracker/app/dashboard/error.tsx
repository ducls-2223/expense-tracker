"use client";

import { useEffect } from "react";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { BarChart3 } from "lucide-react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="p-8">
        <div className="flex flex-col items-center text-center space-y-4">
          <BarChart3 className="h-12 w-12 text-destructive" />
          <h2 className="text-xl font-semibold">Failed to load dashboard</h2>
          <p className="text-muted-foreground">
            {error.message ||
              "An error occurred while loading your dashboard data."}
          </p>
          <div className="flex gap-3 pt-4">
            <Button onClick={reset}>Try again</Button>
            <Button
              onClick={() => (window.location.href = "/transactions")}
              variant="outline"
            >
              View transactions
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
