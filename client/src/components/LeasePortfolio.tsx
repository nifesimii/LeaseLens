import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Filter } from "lucide-react";

export function LeasePortfolio() {
  const statusData = [
    { label: "Active", count: 189, color: "bg-secondary" },
    { label: "Pending", count: 34, color: "bg-accent" },
    { label: "Expiring Soon", count: 12, color: "bg-destructive" },
    { label: "Terminated", count: 12, color: "bg-gray-400" },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Lease Portfolio Overview</CardTitle>
          <div className="flex items-center space-x-4">
            <Select>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                <SelectItem value="lagos">Lagos</SelectItem>
                <SelectItem value="abuja">Abuja</SelectItem>
                <SelectItem value="port-harcourt">Port Harcourt</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Lease Liability by Type</h4>
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Chart placeholder - would show doughnut chart</p>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-4">Lease Status</h4>
            <div className="space-y-3">
              {statusData.map((status) => (
                <div key={status.label} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${status.color}`}></div>
                    <span className="text-sm text-gray-700">{status.label}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{status.count}</span>
                </div>
              ))}
            </div>
            
            <div className="mt-6 p-4 bg-nigerian-green/5 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-4 h-4 bg-nigerian-green rounded-sm flex items-center justify-center">
                  <span className="text-white text-xs">₦</span>
                </div>
                <span className="text-sm font-medium text-nigerian-green">Nigeria Compliance</span>
              </div>
              <p className="text-xs text-gray-600">All leases comply with Nigerian Land Use Act and IFRS 16 standards</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
