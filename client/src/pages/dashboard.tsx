import { StatsCards } from "@/components/StatsCards";
import { DocumentUpload } from "@/components/DocumentUpload";
import { LeaseDataGrid } from "@/components/LeaseDataGrid";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatNaira } from "@/lib/currency";
import { FileText, Building, Calendar, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import type { Lease } from "@/types/api";

export default function Dashboard() {
  const { data: leases = [] } = useQuery<Lease[]>({
    queryKey: ["/api/leases"],
  });

  const recentLeases = leases.slice(0, 5);
  const expiringLeases = leases.filter(lease => {
    const termDate = new Date(lease.terminationDate);
    const sixMonthsFromNow = new Date();
    sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);
    return termDate <= sixMonthsFromNow;
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Nigerian IFRS 16 lease management overview
        </p>
      </div>

      <StatsCards />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <DocumentUpload />
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Expiring Soon</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {expiringLeases.length > 0 ? (
              <div className="space-y-3">
                {expiringLeases.map((lease) => (
                  <div key={lease.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Building className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium">{lease.propertyName}</p>
                        <p className="text-xs text-gray-500">{lease.location}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-destructive/10 text-destructive">
                      {new Date(lease.terminationDate).toLocaleDateString()}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>No leases expiring in the next 6 months</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>Recent Leases</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentLeases.length > 0 ? (
              <div className="space-y-3">
                {recentLeases.map((lease) => (
                  <div key={lease.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Building className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium">{lease.propertyName}</p>
                        <p className="text-xs text-gray-500">{lease.lessor}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{formatNaira(parseFloat(lease.monthlyRent))}</p>
                      <Badge variant="outline" className="text-xs">
                        {lease.status || "Active"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>No leases found. Upload documents to get started.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4" />
              <span>Quick Actions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Link href="/upload">
                <div className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Upload New Document</p>
                      <p className="text-sm text-gray-500">Process a new lease agreement</p>
                    </div>
                  </div>
                </div>
              </Link>
              <Link href="/calculations">
                <div className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors">
                  <div className="flex items-center space-x-3">
                    <Building className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Create Manual Lease</p>
                      <p className="text-sm text-gray-500">Add lease without document</p>
                    </div>
                  </div>
                </div>
              </Link>
              <Link href="/calculations">
                <div className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors">
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Calculate IBR</p>
                      <p className="text-sm text-gray-500">Nigerian market rates</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
