import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { formatNaira } from "@/lib/currency";

export function LeaseCalculations() {
  const calculations = {
    ibr: 12.5,
    liability: 245800000,
    rouAsset: 232100000,
    baseTerm: 5,
    extensions: "2 × 5 years",
    probability: 85,
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">IFRS 16 Calculations</CardTitle>
          <span className="text-sm text-gray-500">Auto-Calculate</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Incremental Borrowing Rate</span>
            <span className="text-sm text-gray-500">Nigerian Market</span>
          </div>
          <div className="flex items-center space-x-2">
            <Progress value={75} className="flex-1" />
            <span className="text-sm font-mono text-gray-900">{calculations.ibr}%</span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-primary/5 rounded-lg">
            <p className="text-sm text-gray-600">Lease Liability</p>
            <p className="text-xl font-bold text-gray-900">{formatNaira(calculations.liability)}</p>
          </div>
          <div className="p-4 bg-secondary/5 rounded-lg">
            <p className="text-sm text-gray-600">ROU Asset</p>
            <p className="text-xl font-bold text-gray-900">{formatNaira(calculations.rouAsset)}</p>
          </div>
        </div>
        
        <div className="p-4 border border-gray-200 rounded-lg">
          <p className="text-sm font-medium text-gray-700 mb-2">Lease Term Analysis</p>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Base Term</span>
              <span className="text-sm font-mono text-gray-900">{calculations.baseTerm} years</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Extension Options</span>
              <span className="text-sm font-mono text-gray-900">{calculations.extensions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Probability</span>
              <span className="text-sm font-mono text-gray-900">{calculations.probability}%</span>
            </div>
          </div>
        </div>
        
        <Button className="w-full bg-primary text-white hover:bg-blue-700">
          Recalculate IFRS 16 Values
        </Button>
      </CardContent>
    </Card>
  );
}
