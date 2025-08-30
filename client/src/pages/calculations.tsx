import { AdvancedLeaseCalculator } from "@/components/AdvancedLeaseCalculator";

export default function Calculations() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Advanced Lease Calculator</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Create new leases and calculate IFRS 16 values with Nigerian market-specific IBR
        </p>
      </div>
      <AdvancedLeaseCalculator />
    </div>
  );
}