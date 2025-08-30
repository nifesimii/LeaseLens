import { Link, useLocation } from "wouter";
import { FileText, Upload, Calculator, FolderOpen, BarChart3, Settings, Users, Gauge } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: Gauge },
  { name: "Document Upload", href: "/upload", icon: Upload },
  { name: "Lease Calculations", href: "/calculations", icon: Calculator },
  { name: "Portfolio", href: "/portfolio", icon: FolderOpen },
  { name: "Reports", href: "/reports", icon: BarChart3 },
];

const settings = [
  { name: "Configuration", href: "/settings", icon: Settings },
  { name: "Users", href: "/users", icon: Users },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 bg-white dark:bg-gray-900 shadow-lg border-r border-gray-200 dark:border-gray-700">
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">LeaseFlow</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Nigeria</p>
          </div>
        </div>
      </div>
      
      <nav className="mt-6">
        <div className="px-6 py-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Main</p>
        </div>
        <ul className="mt-2 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <li key={item.name}>
                <Link 
                  href={item.href} 
                  className={cn(
                    "px-6 py-3 flex items-center text-sm font-medium block transition-colors",
                    isActive 
                      ? "bg-primary text-white" 
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                  )}
                >
                  <Icon className="w-4 h-4 mr-3" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
        
        <div className="px-6 py-2 mt-8">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Settings</p>
        </div>
        <ul className="mt-2 space-y-1">
          {settings.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <li key={item.name}>
                <Link 
                  href={item.href} 
                  className={cn(
                    "px-6 py-3 flex items-center text-sm font-medium block transition-colors",
                    isActive 
                      ? "bg-primary text-white" 
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                  )}
                >
                  <Icon className="w-4 h-4 mr-3" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}