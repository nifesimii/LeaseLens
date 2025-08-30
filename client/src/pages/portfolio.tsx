import { LeaseDataGrid } from "@/components/LeaseDataGrid";

export default function Portfolio() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Portfolio Management</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage your lease portfolio with comprehensive IFRS 16 compliance tracking
        </p>
      </div>
      <LeaseDataGrid />
    </div>
  );
}