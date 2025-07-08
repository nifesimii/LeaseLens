import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { formatNaira } from "@/lib/currency";
import type { Lease } from "@shared/schema";

export function RecentLeases() {
  const { data: leases, isLoading } = useQuery<Lease[]>({
    queryKey: ["/api/leases"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Lease Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getDocumentTypeColor = (type: string) => {
    switch (type) {
      case "Commercial Lease Agreement":
        return "bg-primary/10 text-primary";
      case "Deed of Lease":
        return "bg-accent/10 text-accent";
      case "Deed of Sub-Lease":
        return "bg-nigerian-green/10 text-nigerian-green";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-secondary/10 text-secondary";
      case "pending":
        return "bg-accent/10 text-accent";
      case "processing":
        return "bg-accent/10 text-accent";
      case "expiring_soon":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Recent Lease Transactions</CardTitle>
          <Button variant="ghost" className="text-primary hover:text-blue-700">
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Property</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Document Type</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Lease Term</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Monthly Rent (NGN)</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {leases?.slice(0, 10).map((lease) => (
                <tr key={lease.id}>
                  <td className="py-4 px-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{lease.propertyName}</p>
                      <p className="text-xs text-gray-500">{lease.location}</p>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <Badge variant="outline" className={getDocumentTypeColor(lease.leaseType)}>
                      {lease.leaseType}
                    </Badge>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm font-mono text-gray-900">
                      {Math.round(lease.leaseTerm / 12)} years
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm font-mono text-gray-900">
                      {formatNaira(parseFloat(lease.monthlyRent))}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <Badge variant="outline" className={getStatusColor(lease.status || "active")}>
                      {lease.status || "Active"}
                    </Badge>
                  </td>
                  <td className="py-4 px-4">
                    <Button variant="ghost" size="sm" className="text-primary hover:text-blue-700">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {(!leases || leases.length === 0) && (
            <div className="text-center py-8 text-gray-500">
              No lease transactions found. Upload documents to get started.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
