import { StatsCards } from "@/components/StatsCards";
import { DocumentUpload } from "@/components/DocumentUpload";
import { LeaseCalculations } from "@/components/LeaseCalculations";
import { LeasePortfolio } from "@/components/LeasePortfolio";
import { RecentLeases } from "@/components/RecentLeases";

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <StatsCards />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <DocumentUpload />
        <LeaseCalculations />
      </div>
      
      <LeasePortfolio />
      
      <RecentLeases />
    </div>
  );
}
