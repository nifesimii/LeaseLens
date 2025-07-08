import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Filter, Eye, Edit, Trash2 } from "lucide-react";
import { formatNaira } from "@/lib/currency";
import { nigerianStates } from "@/lib/nigerianData";
import { useState } from "react";
import type { Lease } from "@shared/schema";

export default function Portfolio() {
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: leases, isLoading } = useQuery<Lease[]>({
    queryKey: ["/api/leases"],
  });

  const filteredLeases = leases?.filter(lease => {
    const matchesSearch = lease.propertyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lease.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = locationFilter === "all" || lease.location.includes(locationFilter);
    const matchesStatus = statusFilter === "all" || lease.status === statusFilter;
    
    return matchesSearch && matchesLocation && matchesStatus;
  });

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
      case "expiring_soon":
        return "bg-destructive/10 text-destructive";
      case "terminated":
        return "bg-gray-100 text-gray-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-8"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Lease Portfolio</h1>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-nigerian-green/10 text-nigerian-green">
            IFRS 16 Compliant
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search properties..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {nigerianStates.map(state => (
                  <SelectItem key={state} value={state}>
                    {state}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="expiring_soon">Expiring Soon</SelectItem>
                <SelectItem value="terminated">Terminated</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Portfolio Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lease Portfolio ({filteredLeases?.length || 0} properties)</CardTitle>
            <div className="text-sm text-gray-500">
              Total Value: {formatNaira(
                filteredLeases?.reduce((sum, lease) => sum + parseFloat(lease.monthlyRent) * lease.leaseTerm, 0) || 0
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Property</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Type</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Lessor</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Term</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Monthly Rent</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">IBR</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLeases?.map((lease) => (
                  <tr key={lease.id} className="hover:bg-gray-50">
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
                      <p className="text-sm text-gray-900">{lease.lessor}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div>
                        <p className="text-sm font-mono text-gray-900">
                          {Math.round(lease.leaseTerm / 12)} years
                        </p>
                        <p className="text-xs text-gray-500">
                          {lease.leaseTerm} months
                        </p>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-sm font-mono text-gray-900">
                        {formatNaira(parseFloat(lease.monthlyRent))}
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-sm font-mono text-gray-900">
                        {(parseFloat(lease.incrementalBorrowingRate) * 100).toFixed(2)}%
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant="outline" className={getStatusColor(lease.status || "active")}>
                        {lease.status || "Active"}
                      </Badge>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm" className="text-primary hover:text-blue-700">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {(!filteredLeases || filteredLeases.length === 0) && (
              <div className="text-center py-8 text-gray-500">
                {searchTerm || locationFilter !== "all" || statusFilter !== "all" 
                  ? "No leases match your search criteria." 
                  : "No leases found. Upload documents to get started."}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
