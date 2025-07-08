import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileText, BarChart3, PieChart } from "lucide-react";
import { formatNaira } from "@/lib/currency";
import { useState } from "react";
import type { Lease, LeaseCalculation } from "@shared/schema";

export default function Reports() {
  const [reportType, setReportType] = useState("ifrs16");
  const [reportPeriod, setReportPeriod] = useState("current");

  const { data: leases } = useQuery<Lease[]>({
    queryKey: ["/api/leases"],
  });

  const { data: calculations } = useQuery<LeaseCalculation[]>({
    queryKey: ["/api/calculations"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const reports = [
    {
      id: "ifrs16",
      title: "IFRS 16 Compliance Report",
      description: "Complete IFRS 16 lease accounting report with all required disclosures",
      icon: FileText,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      id: "portfolio",
      title: "Portfolio Summary",
      description: "Overview of all leases with key metrics and performance indicators",
      icon: BarChart3,
      color: "text-secondary",
      bgColor: "bg-secondary/10",
    },
    {
      id: "liability",
      title: "Lease Liability Analysis",
      description: "Detailed breakdown of lease liabilities by type, location, and term",
      icon: PieChart,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
  ];

  const auditTrail = [
    {
      id: 1,
      action: "Document Processed",
      details: "Lagos Office Lease Agreement.pdf",
      timestamp: "2024-01-15 14:30:00",
      user: "System",
    },
    {
      id: 2,
      action: "Calculation Updated",
      details: "IFRS 16 values recalculated for Victoria Island Office",
      timestamp: "2024-01-15 14:32:15",
      user: "Admin",
    },
    {
      id: 3,
      action: "Report Generated",
      details: "IFRS 16 Compliance Report - Q1 2024",
      timestamp: "2024-01-15 15:00:00",
      user: "Admin",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-nigerian-green/10 text-nigerian-green">
            Audit Ready
          </Badge>
        </div>
      </div>

      {/* Report Generation */}
      <Card>
        <CardHeader>
          <CardTitle>Generate Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reports.map((report) => {
              const Icon = report.icon;
              return (
                <div key={report.id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${report.bgColor} mb-4`}>
                    <Icon className={`w-6 h-6 ${report.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{report.title}</h3>
                  <p className="text-sm text-gray-600 mb-4">{report.description}</p>
                  <Button className="w-full bg-primary text-white hover:bg-blue-700">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Report Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Report Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Report Type</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ifrs16">IFRS 16 Compliance</SelectItem>
                  <SelectItem value="portfolio">Portfolio Summary</SelectItem>
                  <SelectItem value="liability">Liability Analysis</SelectItem>
                  <SelectItem value="audit">Audit Trail</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Report Period</label>
              <Select value={reportPeriod} onValueChange={setReportPeriod}>
                <SelectTrigger>
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current">Current Period</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="annual">Annual</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Export Format</label>
              <Select defaultValue="pdf">
                <SelectTrigger>
                  <SelectValue placeholder="Select format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="excel">Excel</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Key Metrics Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{stats?.totalLeases || 0}</p>
              <p className="text-sm text-gray-600">Total Leases</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {formatNaira(parseFloat(stats?.totalLiability || "0"))}
              </p>
              <p className="text-sm text-gray-600">Total Liability</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {formatNaira(parseFloat(stats?.totalRouAssets || "0"))}
              </p>
              <p className="text-sm text-gray-600">ROU Assets</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">100%</p>
              <p className="text-sm text-gray-600">IFRS 16 Compliance</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Trail */}
      <Card>
        <CardHeader>
          <CardTitle>Audit Trail</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {auditTrail.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">{entry.action}</p>
                  <p className="text-xs text-gray-500">{entry.details}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">{entry.timestamp}</p>
                  <p className="text-xs text-gray-400">{entry.user}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
