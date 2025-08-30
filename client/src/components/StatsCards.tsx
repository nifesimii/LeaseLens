import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, DollarSign, Building, Bot, TrendingUp, TrendingDown } from "lucide-react";
import { formatNaira } from "@/lib/currency";
import type { DashboardStats } from "@/types/api";

export function StatsCards() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-16 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Leases",
      value: stats?.totalLeases || 0,
      icon: FileText,
      color: "text-primary",
      bgColor: "bg-primary/10",
      change: "+12%",
      trending: "up",
    },
    {
      title: "Total Liability",
      value: formatNaira(parseFloat(stats?.totalLiability || "0")),
      icon: DollarSign,
      color: "text-secondary",
      bgColor: "bg-secondary/10",
      change: "+8%",
      trending: "up",
    },
    {
      title: "ROU Assets", 
      value: formatNaira(parseFloat(stats?.totalRouAssets || "0")),
      icon: Building,
      color: "text-accent",
      bgColor: "bg-accent/10",
      change: "-3%",
      trending: "down",
    },
    {
      title: "Processed Docs",
      value: stats?.processedDocs || 0,
      icon: Bot,
      color: "text-nigerian-green",
      bgColor: "bg-nigerian-green/10",
      change: "+24%",
      trending: "up",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        const TrendIcon = stat.trending === "up" ? TrendingUp : TrendingDown;
        const trendColor = stat.trending === "up" ? "text-secondary" : "text-destructive";
        
        return (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.bgColor}`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
              <p className={`text-xs mt-1 ${trendColor}`}>
                <TrendIcon className="w-3 h-3 inline mr-1" />
                {stat.change} from last month
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
