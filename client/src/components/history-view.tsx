import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Calendar,
  Edit, 
  Trash2, 
  Download,
  DoorOpen,
  Phone,
  Camera,
  Users,
  FileSpreadsheet
} from "lucide-react";
import type { AccountabilityEntry } from "@shared/schema";

interface HistoryViewProps {
  onUpdate: () => void;
}

export function HistoryView({ onUpdate }: HistoryViewProps) {
  const { toast } = useToast();
  const [selectedEntry, setSelectedEntry] = useState<AccountabilityEntry | null>(null);

  // Fetch accountability entries
  const { data: entries = [], isLoading, error } = useQuery({
    queryKey: ["/api/accountability-entries"],
  });

  // Handle auth errors
  if (error && isUnauthorizedError(error as Error)) {
    toast({
      title: "Unauthorized",
      description: "You are logged out. Logging in again...",
      variant: "destructive",
    });
    setTimeout(() => {
      window.location.href = "/api/login";
    }, 500);
  }

  // Delete entry mutation
  const deleteEntryMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest(`/api/accountability-entries/${id}`, 'DELETE');
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Entry deleted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/accountability-entries"] });
      onUpdate();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete entry.",
        variant: "destructive",
      });
    }
  });

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this entry?")) {
      deleteEntryMutation.mutate(id);
    }
  };

  const exportToCSV = () => {
    if (entries.length === 0) {
      toast({
        title: "No Data",
        description: "No entries to export.",
        variant: "destructive",
      });
      return;
    }

    const csvHeaders = [
      "Date",
      "Rep",
      "Territory",
      "Doors (Inspections)",
      "Doors (Canvassing)", 
      "Flyers",
      "Referral Calls",
      "Rehash Calls",
      "Rehash Texts",
      "Rehash Emails",
      "Commercial Calls",
      "Commercial Texts", 
      "Commercial Emails",
      "Follow-ups",
      "Videos Submitted",
      "Pictures Submitted",
      "Jobs Sold",
      "Notes"
    ];

    const csvData = (entries as AccountabilityEntry[]).map(entry => [
      entry.date,
      entry.rep,
      entry.territory || "",
      entry.doorsInspections,
      entry.doorsCanvassing,
      entry.flyers,
      entry.referralCalls,
      entry.rehashCalls,
      entry.rehashTexts,
      entry.rehashEmails,
      entry.commercialCalls,
      entry.commercialTexts,
      entry.commercialEmails,
      entry.followUps,
      entry.videosSubmitted,
      entry.picturesSubmitted,
      entry.soldJobs,
      entry.notes || ""
    ]);

    const csvContent = [
      csvHeaders.join(","),
      ...csvData.map(row => 
        row.map(field => 
          typeof field === "string" && field.includes(",") 
            ? `"${field.replace(/"/g, '""')}"` 
            : field
        ).join(",")
      )
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `accountability_entries_${format(new Date(), "yyyy-MM-dd")}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export Complete",
      description: "CSV file has been downloaded.",
    });
  };

  const getTotalDoors = (entry: AccountabilityEntry) => {
    return entry.doorsInspections + entry.doorsCanvassing;
  };

  const getTotalCommunication = (entry: AccountabilityEntry) => {
    return entry.referralCalls + entry.rehashCalls + entry.rehashTexts + 
           entry.rehashEmails + entry.commercialCalls + entry.commercialTexts + 
           entry.commercialEmails + entry.followUps;
  };

  const getTotalContent = (entry: AccountabilityEntry) => {
    return entry.videosSubmitted + entry.picturesSubmitted;
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Activity History</h2>
          <Button variant="outline" disabled>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
        
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="history-view">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-foreground">
          Activity History ({(entries as AccountabilityEntry[]).length})
        </h2>
        <Button
          variant="outline"
          onClick={exportToCSV}
          className="flex items-center gap-2"
          disabled={(entries as AccountabilityEntry[]).length === 0}
          data-testid="button-export-csv"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {(entries as AccountabilityEntry[]).length === 0 ? (
        <Card data-testid="card-no-entries">
          <CardContent className="text-center py-12">
            <div className="h-12 w-12 text-gray-400 mx-auto mb-4 flex items-center justify-center">
              <Calendar className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No entries yet</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Start tracking your daily activities to see your progress here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {(entries as AccountabilityEntry[]).map((entry) => (
            <Card key={entry.id} className="overflow-hidden" data-testid={`entry-card-${entry.id}`}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      {format(new Date(entry.date), "EEEE, MMMM do, yyyy")}
                    </CardTitle>
                    <div className="text-sm text-muted-foreground mt-1">
                      {entry.rep} {entry.territory && `• ${entry.territory}`}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(entry.id)}
                      disabled={deleteEntryMutation.isPending}
                      data-testid={`button-delete-${entry.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="grid grid-cols-1 gap-4">
                  {/* Door-to-Door Activities */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-green-700 dark:text-green-400">
                      <DoorOpen className="h-4 w-4" />
                      Door-to-Door Activities
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Inspections:</span>
                        <Badge variant="secondary">{entry.doorsInspections}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Canvassing:</span>
                        <Badge variant="secondary">{entry.doorsCanvassing}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Flyers:</span>
                        <Badge variant="secondary">{entry.flyers}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground font-medium">Total Doors:</span>
                        <Badge variant="default">{getTotalDoors(entry)}</Badge>
                      </div>
                    </div>
                  </div>

                  {/* Communication Activities */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-purple-700 dark:text-purple-400">
                      <Phone className="h-4 w-4" />
                      Communication Activities
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Referral Calls:</span>
                        <Badge variant="secondary">{entry.referralCalls}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Rehash Calls:</span>
                        <Badge variant="secondary">{entry.rehashCalls}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Commercial Calls:</span>
                        <Badge variant="secondary">{entry.commercialCalls}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Follow-ups:</span>
                        <Badge variant="secondary">{entry.followUps}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground font-medium">Total Communication:</span>
                        <Badge variant="default">{getTotalCommunication(entry)}</Badge>
                      </div>
                    </div>
                  </div>

                  {/* Content & Results */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-orange-700 dark:text-orange-400">
                      <Camera className="h-4 w-4" />
                      Content & Results
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Videos:</span>
                        <Badge variant="secondary">{entry.videosSubmitted}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Pictures:</span>
                        <Badge variant="secondary">{entry.picturesSubmitted}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground font-medium">Jobs Sold:</span>
                        <Badge variant={entry.soldJobs > 0 ? "default" : "secondary"}>
                          {entry.soldJobs}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground font-medium">Total Content:</span>
                        <Badge variant="default">{getTotalContent(entry)}</Badge>
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  {entry.notes && (
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-400">Notes</div>
                      <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
                        {entry.notes}
                      </p>
                    </div>
                  )}

                  {/* Timestamp */}
                  <div className="text-xs text-muted-foreground text-right border-t pt-2">
                    Created: {format(new Date(entry.createdAt!), "MMM do, yyyy 'at' h:mm a")}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}