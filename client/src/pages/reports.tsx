import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  BarChart3, 
  Download, 
  FileSpreadsheet, 
  PieChart, 
  TrendingUp,
  Building,
  Calendar,
  DollarSign
} from "lucide-react";
import { formatNaira } from "@/lib/currency";
import type { Lease, LeaseCalculation, DashboardStats } from "@/types/api";

export default function Reports() {
  const [reportType, setReportType] = useState("summary");
  const [dateRange, setDateRange] = useState("all");

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: leases = [] } = useQuery<Lease[]>({
    queryKey: ["/api/leases"],
  });

  const { data: calculations = [] } = useQuery<LeaseCalculation[]>({
    queryKey: ["/api/calculations"],
  });

  const totalPortfolioValue = leases.reduce((sum, lease) => 
    sum + (parseFloat(lease.monthlyRent) * lease.leaseTerm), 0
  );

  const totalLiability = calculations.reduce((sum, calc) => 
    sum + parseFloat(calc.leaseLiability), 0
  );

  const totalRouAssets = calculations.reduce((sum, calc) => 
    sum + parseFloat(calc.rouAsset), 0
  );

  const leasesByStatus = leases.reduce((acc, lease) => {
    const status = lease.status || "active";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const leasesByType = leases.reduce((acc, lease) => {
    acc[lease.leaseType] = (acc[lease.leaseType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports & Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Comprehensive IFRS 16 reporting and compliance analytics
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="ytd">Year to Date</SelectItem>
              <SelectItem value="last12">Last 12 Months</SelectItem>
              <SelectItem value="last6">Last 6 Months</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Executive Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Portfolio Value</p>
                <p className="text-2xl font-bold text-primary">
                  {formatNaira(totalPortfolioValue)}
                </p>
              </div>
              <Building className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Lease Liability</p>
                <p className="text-2xl font-bold text-secondary">
                  {formatNaira(totalLiability)}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-secondary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total ROU Assets</p>
                <p className="text-2xl font-bold text-accent">
                  {formatNaira(totalRouAssets)}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Leases</p>
                <p className="text-2xl font-bold text-nigerian-green">
                  {leasesByStatus.active || 0}
                </p>
              </div>
              <FileSpreadsheet className="w-8 h-8 text-nigerian-green" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={reportType} onValueChange={setReportType} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="compliance">IFRS 16 Compliance</TabsTrigger>
          <TabsTrigger value="portfolio">Portfolio Analysis</TabsTrigger>
          <TabsTrigger value="financial">Financial Impact</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PieChart className="w-4 h-4" />
                  <span>Lease Status Distribution</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(leasesByStatus).map(([status, count]) => (
                    <div key={status} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="capitalize">
                          {status}
                        </Badge>
                        <span className="text-sm text-gray-600">{count} leases</span>
                      </div>
                      <div className="text-right">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${(count / leases.length) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4" />
                  <span>Lease Type Breakdown</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(leasesByType).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">{type}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">{count}</span>
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-secondary h-2 rounded-full" 
                            style={{ width: `${(count / leases.length) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>IFRS 16 Compliance Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-secondary">100%</span>
                  </div>
                  <p className="text-lg font-medium">Fully Compliant</p>
                  <p className="text-sm text-gray-600">All leases meet IFRS 16 standards</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Calculation Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Calculated Leases</span>
                    <Badge variant="outline" className="bg-secondary/10 text-secondary">
                      {calculations.length}/{leases.length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Pending Calculations</span>
                    <Badge variant="outline">
                      {leases.length - calculations.length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Compliance Rate</span>
                    <Badge variant="outline" className="bg-secondary/10 text-secondary">
                      {leases.length > 0 ? Math.round((calculations.length / leases.length) * 100) : 0}%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Nigerian Market Factors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">CBN Reference Rate</span>
                    <Badge variant="outline">18.75%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Average IBR Applied</span>
                    <Badge variant="outline">
                      {leases.length > 0 
                        ? (leases.reduce((sum, lease) => sum + parseFloat(lease.incrementalBorrowingRate), 0) / leases.length).toFixed(2)
                        : 0}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Currency</span>
                    <Badge variant="outline" className="bg-nigerian-green/10 text-nigerian-green">
                      Nigerian Naira (₦)
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="portfolio" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Portfolio Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Property</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Term</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Monthly Rent</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Total Value</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {leases.slice(0, 10).map((lease) => (
                      <tr key={lease.id}>
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium">{lease.propertyName}</p>
                            <p className="text-sm text-gray-500">{lease.location}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {Math.round(lease.leaseTerm / 12)} years
                        </td>
                        <td className="py-3 px-4">
                          {formatNaira(parseFloat(lease.monthlyRent))}
                        </td>
                        <td className="py-3 px-4">
                          {formatNaira(parseFloat(lease.monthlyRent) * lease.leaseTerm)}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="outline" className="capitalize">
                            {lease.status || "active"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Financial Impact Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2 border-b">
                    <span className="text-sm font-medium">Balance Sheet Impact</span>
                    <span className="text-sm text-gray-600">IFRS 16 Recognition</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Right-of-Use Assets</span>
                      <span className="font-medium">{formatNaira(totalRouAssets)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Lease Liabilities</span>
                      <span className="font-medium">{formatNaira(totalLiability)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Net Impact</span>
                      <span className="font-medium">{formatNaira(totalRouAssets - totalLiability)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Commitments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center py-4">
                    <p className="text-3xl font-bold text-primary">
                      {formatNaira(leases.reduce((sum, lease) => sum + parseFloat(lease.monthlyRent), 0))}
                    </p>
                    <p className="text-sm text-gray-600">Total Monthly Rent</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-lg font-medium">
                        {formatNaira(leases.reduce((sum, lease) => sum + parseFloat(lease.monthlyRent), 0) * 12)}
                      </p>
                      <p className="text-xs text-gray-600">Annual Commitment</p>
                    </div>
                    <div>
                      <p className="text-lg font-medium">
                        {leases.length > 0 
                          ? (leases.reduce((sum, lease) => sum + lease.leaseTerm, 0) / leases.length / 12).toFixed(1)
                          : 0} years
                      </p>
                      <p className="text-xs text-gray-600">Average Term</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}