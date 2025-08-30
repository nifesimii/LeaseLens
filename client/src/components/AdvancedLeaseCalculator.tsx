import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { 
  Calculator, 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  Building,
  Percent,
  FileSpreadsheet
} from "lucide-react";
import { formatNaira } from "@/lib/currency";
import { creditRatings, assetClasses, nigerianStates } from "@/lib/nigerianData";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { IBRCalculationRequest } from "@/types/api";

const leaseFormSchema = z.object({
  propertyName: z.string().min(1, "Property name is required"),
  location: z.string().min(1, "Location is required"),
  lessor: z.string().min(1, "Lessor is required"),
  lessee: z.string().min(1, "Lessee is required"),
  leaseType: z.string().min(1, "Lease type is required"),
  commencementDate: z.string().min(1, "Commencement date is required"),
  terminationDate: z.string().min(1, "Termination date is required"),
  leaseTerm: z.number().min(1, "Lease term must be at least 1 month"),
  monthlyRent: z.number().min(0, "Monthly rent must be positive"),
  incrementalBorrowingRate: z.number().min(0).max(100, "IBR must be between 0-100%"),
  initialDirectCosts: z.number().min(0, "Initial direct costs must be positive").optional(),
  prepaidRent: z.number().min(0, "Prepaid rent must be positive").optional(),
  creditRating: z.enum(['AAA', 'AA', 'A', 'BBB', 'BB', 'B']),
  assetClass: z.enum(['office', 'warehouse', 'retail', 'industrial']),
});

type LeaseFormData = z.infer<typeof leaseFormSchema>;

interface CalculationResult {
  leaseLiability: number;
  rouAsset: number;
  presentValueOfPayments: number;
  effectiveInterestRate: number;
  calculationDetails: any;
}

export function AdvancedLeaseCalculator() {
  const [calculationResult, setCalculationResult] = useState<CalculationResult | null>(null);
  const [suggestedIBR, setSuggestedIBR] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<LeaseFormData>({
    resolver: zodResolver(leaseFormSchema),
    defaultValues: {
      propertyName: "",
      location: "",
      lessor: "",
      lessee: "",
      leaseType: "Commercial Lease Agreement",
      commencementDate: "",
      terminationDate: "",
      leaseTerm: 60,
      monthlyRent: 0,
      incrementalBorrowingRate: 14.5,
      initialDirectCosts: 0,
      prepaidRent: 0,
      creditRating: "BBB",
      assetClass: "office",
    },
  });

  const ibrMutation = useMutation({
    mutationFn: async (data: IBRCalculationRequest) => {
      const response = await apiRequest("POST", "/api/calculate-ibr", data);
      return response.json();
    },
    onSuccess: (data) => {
      setSuggestedIBR(data.ibr);
      form.setValue("incrementalBorrowingRate", data.ibr);
      toast({
        title: "IBR Calculated",
        description: `Suggested Nigerian IBR: ${data.ibr}%`,
      });
    },
  });

  const calculateMutation = useMutation({
    mutationFn: async (data: LeaseFormData) => {
      // Create the lease first
      const leaseData = {
        propertyName: data.propertyName,
        location: data.location,
        lessor: data.lessor,
        lessee: data.lessee,
        leaseType: data.leaseType,
        commencementDate: data.commencementDate,
        terminationDate: data.terminationDate,
        leaseTerm: data.leaseTerm,
        monthlyRent: data.monthlyRent.toString(),
        incrementalBorrowingRate: data.incrementalBorrowingRate.toString(),
        initialDirectCosts: (data.initialDirectCosts || 0).toString(),
        prepaidRent: (data.prepaidRent || 0).toString(),
        status: "active",
      };

      const response = await apiRequest("POST", "/api/leases", leaseData);
      return response.json();
    },
    onSuccess: (lease) => {
      // Trigger calculation for the new lease
      calculateLease(lease.id);
      toast({
        title: "Lease Created",
        description: "Lease has been created and calculations are being performed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/leases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
  });

  const calculateLease = async (leaseId: number) => {
    try {
      const response = await apiRequest("POST", `/api/leases/${leaseId}/recalculate`, {});
      const calculation = await response.json();
      
      setCalculationResult({
        leaseLiability: parseFloat(calculation.leaseLiability),
        rouAsset: parseFloat(calculation.rouAsset),
        presentValueOfPayments: parseFloat(calculation.presentValueOfPayments),
        effectiveInterestRate: calculation.calculationDetails?.discount_rate || 0,
        calculationDetails: calculation.calculationDetails,
      });
    } catch (error) {
      toast({
        title: "Calculation Error",
        description: "Failed to calculate IFRS 16 values.",
        variant: "destructive",
      });
    }
  };

  const handleCalculateIBR = () => {
    const creditRating = form.getValues("creditRating");
    const leaseTerm = form.getValues("leaseTerm");
    const assetClass = form.getValues("assetClass");

    ibrMutation.mutate({
      creditRating,
      leaseTerm,
      assetClass,
    });
  };

  const onSubmit = (data: LeaseFormData) => {
    calculateMutation.mutate(data);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Calculator className="w-5 h-5" />
          <span>Advanced Lease Calculator</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="input" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="input">Lease Details</TabsTrigger>
            <TabsTrigger value="ibr">IBR Calculator</TabsTrigger>
            <TabsTrigger value="results">IFRS 16 Results</TabsTrigger>
          </TabsList>

          <TabsContent value="input" className="space-y-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Property Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium flex items-center">
                    <Building className="w-4 h-4 mr-2" />
                    Property Information
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="propertyName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Property Name</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Victoria Island Plaza" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Select value={field.value} onValueChange={field.onChange}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select location" />
                              </SelectTrigger>
                              <SelectContent>
                                {nigerianStates.map((state) => (
                                  <SelectItem key={state} value={state}>
                                    {state}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="lessor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Lessor</FormLabel>
                          <FormControl>
                            <Input placeholder="Property owner/company" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="lessee"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Lessee</FormLabel>
                          <FormControl>
                            <Input placeholder="Tenant company" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <Separator />

                {/* Lease Terms */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Lease Terms
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="commencementDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Commencement Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="terminationDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Termination Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="leaseTerm"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Lease Term (months)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <Separator />

                {/* Financial Terms */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium flex items-center">
                    <DollarSign className="w-4 h-4 mr-2" />
                    Financial Terms
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="monthlyRent"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Monthly Rent (₦)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="2500000"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="incrementalBorrowingRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Incremental Borrowing Rate (%)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.01"
                              placeholder="14.5"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="initialDirectCosts"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Initial Direct Costs (₦)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="150000"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="prepaidRent"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Prepaid Rent (₦)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="2500000"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={calculateMutation.isPending}
                >
                  {calculateMutation.isPending ? "Calculating..." : "Create Lease & Calculate IFRS 16"}
                </Button>
              </form>
            </Form>
          </TabsContent>

          <TabsContent value="ibr" className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium flex items-center">
                <Percent className="w-4 h-4 mr-2" />
                Nigerian IBR Calculator
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Calculate the appropriate Incremental Borrowing Rate based on Nigerian market conditions,
                credit rating, asset class, and lease term.
              </p>
              
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="creditRating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Credit Rating</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {creditRatings.map((rating) => (
                              <SelectItem key={rating.value} value={rating.value}>
                                {rating.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="assetClass"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Asset Class</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {assetClasses.map((assetClass) => (
                              <SelectItem key={assetClass.value} value={assetClass.value}>
                                {assetClass.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex items-end">
                  <Button 
                    type="button" 
                    onClick={handleCalculateIBR}
                    disabled={ibrMutation.isPending}
                    className="w-full"
                  >
                    {ibrMutation.isPending ? "Calculating..." : "Calculate IBR"}
                  </Button>
                </div>
              </div>

              {suggestedIBR && (
                <Card className="border-primary/20 bg-primary/5">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Suggested Nigerian IBR</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Based on current CBN rates and market conditions
                        </p>
                      </div>
                      <Badge variant="outline" className="text-lg px-3 py-1">
                        {suggestedIBR}%
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            {calculationResult ? (
              <div className="space-y-6">
                <h3 className="text-lg font-medium flex items-center">
                  <FileSpreadsheet className="w-4 h-4 mr-2" />
                  IFRS 16 Calculation Results
                </h3>
                
                <div className="grid grid-cols-3 gap-4">
                  <Card className="text-center">
                    <CardContent className="p-6">
                      <div className="text-sm text-gray-500 mb-2">Lease Liability</div>
                      <div className="text-2xl font-bold text-primary">
                        {formatNaira(calculationResult.leaseLiability)}
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="text-center">
                    <CardContent className="p-6">
                      <div className="text-sm text-gray-500 mb-2">ROU Asset</div>
                      <div className="text-2xl font-bold text-secondary">
                        {formatNaira(calculationResult.rouAsset)}
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="text-center">
                    <CardContent className="p-6">
                      <div className="text-sm text-gray-500 mb-2">Present Value</div>
                      <div className="text-2xl font-bold text-accent">
                        {formatNaira(calculationResult.presentValueOfPayments)}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Calculation Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Effective Interest Rate:</span>
                        <span className="ml-2 font-medium">{(calculationResult.effectiveInterestRate * 100).toFixed(2)}%</span>
                      </div>
                      <div>
                        <span className="text-gray-500">IFRS 16 Compliant:</span>
                        <Badge variant="outline" className="ml-2">Yes</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-12">
                <Calculator className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No Calculations Yet
                </h3>
                <p className="text-gray-500 dark:text-gray-400">
                  Complete the lease details and click "Create Lease & Calculate IFRS 16" to see results.
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}