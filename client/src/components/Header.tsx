import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Link } from "wouter";
import { UserButton, useUser } from "@clerk/clerk-react";

export function Header() {
  const { user } = useUser();

  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-700 px-8 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">IFRS 16 Lease Management</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Welcome back, {user?.firstName || user?.fullName} | Enterprise Nigerian lease accounting
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Link href="/upload">
            <Button className="bg-primary text-white hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              New Lease
            </Button>
          </Link>
          <UserButton 
            appearance={{
              elements: {
                avatarBox: "w-8 h-8",
                userButtonPopoverCard: "shadow-xl",
                userButtonPopoverActions: "divide-y",
              }
            }}
            showName={false}
            afterSignOutUrl="/"
          />
        </div>
      </div>
    </header>
  );
}
