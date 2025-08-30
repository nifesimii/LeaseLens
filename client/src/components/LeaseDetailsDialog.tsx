import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Building, 
  MapPin, 
  Calendar, 
  DollarSign, 
  FileText, 
  Calculator,
  Users,
  Clock
} from "lucide-react";
import { formatNaira } from "@/lib/currency";
import type { Lease, LeaseCalculation } from "@/types/api";

interface LeaseDetailsDialogProps {
  lease: Lease;
  children: React.ReactNode;
}

export function LeaseDetailsDialog({ lease, children }: LeaseDetailsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const { data: calculations = [] } = useQuery<LeaseCalculation[]>({
    queryKey: ["/api/leases", lease.id, "calculations"],
    enabled: isOpen,
  });

  const latestCalculation = calculations[0];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Building className="w-5 h-5" />
            <span>{lease.propertyName}</span>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="financial">Financial</TabsTrigger>
            <TabsTrigger value="calculations">IFRS 16</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <Building className="w-4 h-4 mr-2" />
                    Property Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500">Property Name</label>
                    <p className="font-medium">{lease.propertyName}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Type</label>
                    <p>{lease.leaseType}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Location</label>
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-3 h-3 text-gray-400" />
                      <span>{lease.location}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <Users className="w-4 h-4 mr-2" />
                    Parties
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500">Lessor</label>
                    <p className="font-medium">{lease.lessor}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Lessee</label>
                    <p className="font-medium">{lease.lessee}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Status</label>
                    <Badge variant={lease.status === "active" ? "default" : "secondary"}>
                      {lease.status || "Active"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  Lease Terms
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-gray-500">Commencement Date</label>
                    <p className="font-medium">
                      {new Date(lease.commencementDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Termination Date</label>
                    <p className="font-medium">
                      {new Date(lease.terminationDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Lease Term</label>
                    <p className="font-medium">{lease.leaseTerm} months</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="financial" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <DollarSign className="w-4 h-4 mr-2" />
                    Payment Terms
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500">Monthly Rent</label>
                    <p className="text-lg font-bold text-primary">
                      {formatNaira(parseFloat(lease.monthlyRent))}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Initial Direct Costs</label>
                    <p className="font-medium">
                      {formatNaira(parseFloat(lease.initialDirectCosts || "0"))}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Prepaid Rent</label>
                    <p className="font-medium">
                      {formatNaira(parseFloat(lease.prepaidRent || "0"))}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <Calculator className="w-4 h-4 mr-2" />
                    Calculations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500">Incremental Borrowing Rate</label>
                    <p className="font-medium">{lease.incrementalBorrowingRate}%</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Total Rent Over Term</label>
                    <p className="font-medium">
                      {formatNaira(parseFloat(lease.monthlyRent) * lease.leaseTerm)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="calculations" className="space-y-4">
            {latestCalculation ? (
              <div className="grid grid-cols-1 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>IFRS 16 Calculations</span>
                      <Badge variant="outline">
                        {latestCalculation.ifrsCompliant ? "Compliant" : "Non-Compliant"}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <label className="text-xs text-gray-500">Lease Liability</label>
                        <p className="text-lg font-bold text-primary">
                          {formatNaira(parseFloat(latestCalculation.leaseLiability))}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <label className="text-xs text-gray-500">ROU Asset</label>
                        <p className="text-lg font-bold text-secondary">
                          {formatNaira(parseFloat(latestCalculation.rouAsset))}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <label className="text-xs text-gray-500">Present Value</label>
                        <p className="text-lg font-bold text-accent">
                          {formatNaira(parseFloat(latestCalculation.presentValueOfPayments))}
                        </p>
                      </div>
                    </div>
                    <Separator className="my-4" />
                    <div className="text-xs text-gray-500">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-3 h-3" />
                        <span>Last calculated: {new Date(latestCalculation.calculationDate || '').toLocaleString()}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Calculator className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">No IFRS 16 calculations available</p>
                  <Button className="mt-4" variant="outline">
                    Run Calculation
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="documents" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="w-4 h-4 mr-2" />
                  Associated Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                {lease.documentId ? (
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Original Lease Document</p>
                        <p className="text-sm text-gray-500">Document ID: {lease.documentId}</p>
                      </div>
                      <Button variant="outline" size="sm">
                        View Document
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <p>No documents associated with this lease</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}