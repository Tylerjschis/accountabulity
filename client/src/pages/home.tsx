import { useState } from "react";
import { Link } from "wouter";
import { AccountabilityForm } from "@/components/accountability-form";
import { HistoryView } from "@/components/history-view";
import { Button } from "@/components/ui/button";
import { Settings, Plus, History, Users, LogOut, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"form" | "history">("form");
  const { user } = useAuth();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border shadow-sm">
        <div className="flex items-center justify-between px-4 py-4">
          <h1 className="text-xl font-semibold text-foreground">Daily Accountability</h1>
          <div className="flex items-center space-x-2">
            <Link href="/leads">
              <Button variant="ghost" size="sm" title="Leads" data-testid="button-leads">
                <Users className="h-4 w-4 text-muted-foreground" />
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              size="sm" 
              title="Sign Out" 
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </div>
        
        {/* User Info */}
        <div className="px-4 pb-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="h-3 w-3" />
            <span data-testid="text-user-name">
              {user?.firstName && user?.lastName 
                ? `${user.firstName} ${user.lastName}` 
                : user?.email || 'User'}
            </span>
          </div>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex bg-muted mx-4 mb-4 rounded-lg p-1">
          <Button
            variant={activeTab === "form" ? "default" : "ghost"}
            onClick={() => setActiveTab("form")}
            className="flex-1 transition-all duration-200"
            data-testid="tab-form"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Entry
          </Button>
          <Button
            variant={activeTab === "history" ? "default" : "ghost"}
            onClick={() => setActiveTab("history")}
            className="flex-1 transition-all duration-200"
            data-testid="tab-history"
          >
            <History className="h-4 w-4 mr-2" />
            History
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="px-4">
        {activeTab === "form" ? (
          <AccountabilityForm onSubmit={() => setActiveTab("history")} />
        ) : (
          <HistoryView onUpdate={() => {}} />
        )}
      </div>
    </div>
  );
}