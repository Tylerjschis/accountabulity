import { useState, useMemo } from "react";
import { LocalStorageService, type LocalStorageEntry } from "@/lib/local-storage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { FloatingInput, FloatingTextarea } from "@/components/ui/floating-input";
import { Download, Edit, Trash2, ClipboardList, X, Save } from "lucide-react";
import { format } from "date-fns";

interface HistoryViewProps {
  onUpdate?: () => void;
}

export function HistoryView({ onUpdate }: HistoryViewProps) {
  const [entries, setEntries] = useState<LocalStorageEntry[]>(() => LocalStorageService.getEntries());
  const [filter, setFilter] = useState<"all" | "week" | "month">("all");
  const [editingEntry, setEditingEntry] = useState<LocalStorageEntry | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const { toast } = useToast();

  const filteredEntries = useMemo(() => {
    if (filter === "all") return entries;
    
    const now = new Date();
    const filterDate = new Date();
    
    if (filter === "week") {
      filterDate.setDate(now.getDate() - 7);
    } else if (filter === "month") {
      filterDate.setMonth(now.getMonth() - 1);
    }
    
    return entries.filter(entry => new Date(entry.date) >= filterDate);
  }, [entries, filter]);

  const handleEdit = (entry: LocalStorageEntry) => {
    setEditingEntry({ ...entry });
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (!editingEntry) return;
    
    const updated = LocalStorageService.updateEntry(editingEntry.id, editingEntry);
    if (updated) {
      setEntries(LocalStorageService.getEntries());
      setIsEditDialogOpen(false);
      setEditingEntry(null);
      toast({
        title: "Success",
        description: "Entry updated successfully!",
      });
      onUpdate?.();
    } else {
      toast({
        title: "Error",
        description: "Failed to update entry.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this entry?")) {
      const success = LocalStorageService.deleteEntry(id);
      if (success) {
        setEntries(LocalStorageService.getEntries());
        toast({
          title: "Success",
          description: "Entry deleted successfully!",
        });
        onUpdate?.();
      } else {
        toast({
          title: "Error",
          description: "Failed to delete entry.",
          variant: "destructive",
        });
      }
    }
  };

  const handleExport = () => {
    const csvContent = LocalStorageService.exportToCSV(filteredEntries);
    LocalStorageService.downloadCSV(csvContent, `accountability-report-${filter}.csv`);
    toast({
      title: "Success",
      description: "Data exported successfully!",
    });
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "EEE, MMM d");
  };

  const updateEditingEntry = (field: string, value: any) => {
    if (!editingEntry) return;
    setEditingEntry({
      ...editingEntry,
      [field]: value,
    });
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Submission History</h2>
        <div className="text-sm text-muted-foreground" data-testid="text-total-entries">
          {filteredEntries.length} entries
        </div>
      </div>
      
      {/* Filter Options */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Select value={filter} onValueChange={(value: "all" | "week" | "month") => setFilter(value)}>
                <SelectTrigger data-testid="select-period-filter">
                  <SelectValue placeholder="Filter by period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              variant="secondary" 
              onClick={handleExport}
              data-testid="button-export"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* History List */}
      <div className="space-y-3">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground" data-testid="empty-state">
            <ClipboardList className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg mb-2">No entries yet</p>
            <p className="text-sm">Start by adding your first daily report</p>
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <Card key={entry.id} data-testid={`card-entry-${entry.id}`}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="font-medium" data-testid={`text-rep-${entry.id}`}>
                      {entry.rep || 'Unknown Rep'}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {formatDate(entry.date)} • {entry.territory || 'No territory'}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(entry)}
                      data-testid={`button-edit-${entry.id}`}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(entry.id)}
                      data-testid={`button-delete-${entry.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Doors (Inspections):</span>
                    <span className="font-medium ml-1">{entry.doorsInspections || 0}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Doors (Canvassing):</span>
                    <span className="font-medium ml-1">{entry.doorsCanvassing || 0}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Flyers:</span>
                    <span className="font-medium ml-1">{entry.flyers || 0}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Jobs Sold:</span>
                    <span className={`font-medium ml-1 ${entry.soldJobs > 0 ? 'text-green-600' : ''}`}>
                      {entry.soldJobs || 0}
                    </span>
                  </div>
                </div>
                
                {entry.notes && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="text-sm text-muted-foreground mb-1">Notes:</div>
                    <div className="text-sm">{entry.notes}</div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Entry</DialogTitle>
          </DialogHeader>
          
          {editingEntry && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FloatingInput
                  type="date"
                  value={editingEntry.date}
                  onChange={(e) => updateEditingEntry('date', e.target.value)}
                  label="Date"
                  data-testid="input-edit-date"
                />
                <FloatingInput
                  value={editingEntry.rep}
                  onChange={(e) => updateEditingEntry('rep', e.target.value)}
                  label="Rep"
                  data-testid="input-edit-rep"
                />
              </div>
              
              <FloatingInput
                value={editingEntry.territory || ''}
                onChange={(e) => updateEditingEntry('territory', e.target.value)}
                label="Territory"
                data-testid="input-edit-territory"
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FloatingInput
                  type="number"
                  min="0"
                  value={editingEntry.doorsInspections}
                  onChange={(e) => updateEditingEntry('doorsInspections', parseInt(e.target.value) || 0)}
                  label="Doors (Inspections)"
                  data-testid="input-edit-doors-inspections"
                />
                <FloatingInput
                  type="number"
                  min="0"
                  value={editingEntry.doorsCanvassing}
                  onChange={(e) => updateEditingEntry('doorsCanvassing', parseInt(e.target.value) || 0)}
                  label="Doors (Canvassing)"
                  data-testid="input-edit-doors-canvassing"
                />
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <FloatingInput
                  type="number"
                  min="0"
                  value={editingEntry.flyers}
                  onChange={(e) => updateEditingEntry('flyers', parseInt(e.target.value) || 0)}
                  label="Flyers"
                  data-testid="input-edit-flyers"
                />
                <FloatingInput
                  type="number"
                  min="0"
                  value={editingEntry.referralCalls}
                  onChange={(e) => updateEditingEntry('referralCalls', parseInt(e.target.value) || 0)}
                  label="Referrals"
                  data-testid="input-edit-referral-calls"
                />
                <FloatingInput
                  type="number"
                  min="0"
                  value={editingEntry.soldJobs}
                  onChange={(e) => updateEditingEntry('soldJobs', parseInt(e.target.value) || 0)}
                  label="Jobs Sold"
                  data-testid="input-edit-sold-jobs"
                />
              </div>
              
              <FloatingTextarea
                rows={3}
                value={editingEntry.notes || ''}
                onChange={(e) => updateEditingEntry('notes', e.target.value)}
                label="Notes"
                data-testid="textarea-edit-notes"
              />
              
              <div className="flex space-x-3 pt-4">
                <Button 
                  onClick={handleSaveEdit} 
                  className="flex-1"
                  data-testid="button-save-edit"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={() => setIsEditDialogOpen(false)}
                  data-testid="button-cancel-edit"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
