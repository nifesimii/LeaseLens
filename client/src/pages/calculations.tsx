import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calculator, RefreshCw } from "lucide-react";
import { formatNaira } from "@/lib/currency";
import { creditRatings, assetClasses } from "@/lib/nigerianData";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Lease, LeaseCalculation } from "@shared/schema";

export default function Calculations() {
  const [selectedLeaseId, setSelectedLeaseId] = useState<string>("");
  const [ibrParams, setIbrParams] = useState({
    creditRating: "BBB",
    leaseTerm: 60,
    assetClass: "office",
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: leases, isLoading: leasesLoading } = useQuery<Lease[]>({
    queryKey: ["/api/leases"],
  });

  const { data: calculations, isLoading: calculationsLoading } = useQuery<LeaseCalculation[]>({
    queryKey: ["/api/calculations"],
  });

  const { data: ibrResult } = useQuery({
    queryKey: ["/api/calculate-ibr", ibrParams],
    queryFn: async () => {
      const response = await apiRequest("POST", "/api/calculate-ibr", ibrParams);
      return response.json();
    },
  });

  const recalculateMutation = useMutation({
    mutationFn: async (leaseId: string) => {
      const response = await apiRequest("POST", `/api/leases/${leaseId}/recalculate`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Recalculation Complete",
        description: "IFRS 16 lease values have been recalculated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/calculations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
    onError: () => {
      toast({
        title: "Recalculation Failed",
        description: "Failed to recalculate lease values. Please try again.",
        variant: "destructive",
      });
    },
  });

  const selectedLease = leases?.find(lease => lease.id.toString() === selectedLeaseId);
  const selectedCalculation = calculations?.find(calc => calc.leaseId.toString() === selectedLeaseId);

  if (leasesLoading || calculationsLoading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-96 bg-gray-200 rounded"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Lease Calculations</h1>
        <div className="flex items-center space-x-2">
          <Calculator className="w-5 h-5 text-primary" />
          <span className="text-sm text-gray-500">IFRS 16 Compliant</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* IBR Calculator */}
        <Card>
          <CardHeader>
            <CardTitle>Nigerian IBR Calculator</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="creditRating">Credit Rating</Label>
              <Select 
                value={ibrParams.creditRating} 
                onValueChange={(value) => setIbrParams(prev => ({ ...prev, creditRating: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select credit rating" />
                </SelectTrigger>
                <SelectContent>
                  {creditRatings.map(rating => (
                    <SelectItem key={rating.value} value={rating.value}>
                      {rating.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="leaseTerm">Lease Term (months)</Label>
              <Input
                id="leaseTerm"
                type="number"
                value={ibrParams.leaseTerm}
                onChange={(e) => setIbrParams(prev => ({ ...prev, leaseTerm: parseInt(e.target.value) }))}
                placeholder="60"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assetClass">Asset Class</Label>
              <Select 
                value={ibrParams.assetClass} 
                onValueChange={(value) => setIbrParams(prev => ({ ...prev, assetClass: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select asset class" />
                </SelectTrigger>
                <SelectContent>
                  {assetClasses.map(asset => (
                    <SelectItem key={asset.value} value={asset.value}>
                      {asset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="p-4 bg-primary/5 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Calculated IBR</span>
                <Badge variant="outline" className="bg-primary/10 text-primary">
                  Nigerian Market
                </Badge>
              </div>
              <p className="text-2xl font-bold text-primary mt-2">
                {ibrResult?.ibr ? `${(ibrResult.ibr * 100).toFixed(2)}%` : "Calculating..."}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Lease Selection & Calculations */}
        <Card>
          <CardHeader>
            <CardTitle>Lease IFRS 16 Values</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="leaseSelect">Select Lease</Label>
              <Select value={selectedLeaseId} onValueChange={setSelectedLeaseId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a lease to view calculations" />
                </SelectTrigger>
                <SelectContent>
                  {leases?.map(lease => (
                    <SelectItem key={lease.id} value={lease.id.toString()}>
                      {lease.propertyName} - {lease.location}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedLease && (
              <>
                <Separator />
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600">Monthly Rent</p>
                      <p className="text-sm font-mono text-gray-900">
                        {formatNaira(parseFloat(selectedLease.monthlyRent))}
                      </p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600">Lease Term</p>
                      <p className="text-sm font-mono text-gray-900">
                        {Math.round(selectedLease.leaseTerm / 12)} years
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600">Current IBR</p>
                    <p className="text-sm font-mono text-gray-900">
                      {(parseFloat(selectedLease.incrementalBorrowingRate) * 100).toFixed(2)}%
                    </p>
                  </div>

                  {selectedCalculation && (
                    <>
                      <Separator />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-primary/5 rounded-lg">
                          <p className="text-sm text-gray-600">Lease Liability</p>
                          <p className="text-xl font-bold text-gray-900">
                            {formatNaira(parseFloat(selectedCalculation.leaseLiability))}
                          </p>
                        </div>
                        <div className="p-4 bg-secondary/5 rounded-lg">
                          <p className="text-sm text-gray-600">ROU Asset</p>
                          <p className="text-xl font-bold text-gray-900">
                            {formatNaira(parseFloat(selectedCalculation.rouAsset))}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 bg-accent/5 rounded-lg">
                        <p className="text-sm text-gray-600">Present Value of Payments</p>
                        <p className="text-xl font-bold text-gray-900">
                          {formatNaira(parseFloat(selectedCalculation.presentValueOfPayments))}
                        </p>
                      </div>
                    </>
                  )}

                  <Button 
                    className="w-full bg-primary text-white hover:bg-blue-700"
                    onClick={() => recalculateMutation.mutate(selectedLeaseId)}
                    disabled={recalculateMutation.isPending}
                  >
                    {recalculateMutation.isPending ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Recalculating...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Recalculate IFRS 16 Values
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}

            {!selectedLease && (
              <div className="text-center py-8 text-gray-500">
                Select a lease to view and recalculate IFRS 16 values
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
