import { Button } from "@/components/ui/button";
import { Plus, User } from "lucide-react";
import { Link } from "wouter";

export function Header() {
  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-700 px-8 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">IFRS 16 Lease Management</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Nigerian lease accounting solution with Neon PostgreSQL
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Link href="/upload">
            <Button className="bg-primary text-white hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              New Lease
            </Button>
          </Link>
          <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </div>
        </div>
      </div>
    </header>
  );
}
