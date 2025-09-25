import { useState } from "react";
import { AccountabilityForm } from "@/components/accountability-form";
import { HistoryView } from "@/components/history-view";
import { Button } from "@/components/ui/button";
import { Settings, Plus, History } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"form" | "history">("form");

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border shadow-sm">
        <div className="flex items-center justify-between px-4 py-4">
          <h1 className="text-xl font-semibold text-foreground">Daily Accountability</h1>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" title="Settings" data-testid="button-settings">
              <Settings className="h-4 w-4 text-muted-foreground" />
            </Button>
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
