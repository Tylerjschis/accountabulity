import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Upload, Plus, Phone, Mail, MapPin, Building, FileText, Calendar, Edit, Trash2 } from "lucide-react";
import type { Lead, InsertLead } from "@shared/schema";

export function Leads() {
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [newLead, setNewLead] = useState<Partial<InsertLead>>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    company: "",
    notes: "",
    status: "new"
  });

  // Fetch leads
  const { data: leads = [], isLoading: leadsLoading, error: leadsError } = useQuery({
    queryKey: ["/api/leads"],
  });

  // Handle auth errors for leads query
  if (leadsError && isUnauthorizedError(leadsError as Error)) {
    toast({
      title: "Unauthorized",
      description: "You are logged out. Logging in again...",
      variant: "destructive",
    });
    setTimeout(() => {
      window.location.href = "/api/login";
    }, 500);
  }

  // CSV import mutation
  const csvImportMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('csv', file);
      
      const response = await fetch('/api/leads/import', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Failed to import CSV');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Import Successful",
        description: `Imported ${data.imported} leads. ${data.errors} errors.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      setSelectedFile(null);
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
        title: "Import Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Add lead mutation
  const addLeadMutation = useMutation({
    mutationFn: async (leadData: Partial<InsertLead>) => {
      return await apiRequest('POST', '/api/leads', leadData);
    },
    onSuccess: () => {
      toast({
        title: "Lead Added",
        description: "New lead has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      setShowAddDialog(false);
      resetNewLeadForm();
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
        description: "Failed to add lead.",
        variant: "destructive",
      });
    }
  });

  // Edit lead mutation
  const editLeadMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertLead> }) => {
      return await apiRequest('PATCH', `/api/leads/${id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Lead Updated",
        description: "Lead has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      setShowEditDialog(false);
      setEditingLead(null);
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
        description: "Failed to update lead.",
        variant: "destructive",
      });
    }
  });

  // Delete lead mutation
  const deleteLeadMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/leads/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Lead Deleted",
        description: "Lead has been deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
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
        description: "Failed to delete lead.",
        variant: "destructive",
      });
    }
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setSelectedFile(file);
    } else {
      toast({
        title: "Invalid File",
        description: "Please select a CSV file.",
        variant: "destructive",
      });
    }
  };

  const handleImport = () => {
    if (selectedFile) {
      csvImportMutation.mutate(selectedFile);
    }
  };

  const resetNewLeadForm = () => {
    setNewLead({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      company: "",
      notes: "",
      status: "new"
    });
  };

  const handleAddLead = () => {
    if (!newLead.firstName && !newLead.lastName) {
      toast({
        title: "Validation Error",
        description: "Please provide at least first name or last name.",
        variant: "destructive",
      });
      return;
    }
    addLeadMutation.mutate(newLead);
  };

  const handleEditLead = (lead: Lead) => {
    setEditingLead(lead);
    setShowEditDialog(true);
  };

  const handleUpdateLead = () => {
    if (!editingLead) return;
    
    if (!editingLead.firstName && !editingLead.lastName) {
      toast({
        title: "Validation Error",
        description: "Please provide at least first name or last name.",
        variant: "destructive",
      });
      return;
    }
    
    editLeadMutation.mutate({
      id: editingLead.id,
      data: {
        firstName: editingLead.firstName,
        lastName: editingLead.lastName,
        email: editingLead.email,
        phone: editingLead.phone,
        address: editingLead.address,
        city: editingLead.city,
        state: editingLead.state,
        zipCode: editingLead.zipCode,
        company: editingLead.company,
        notes: editingLead.notes,
        status: editingLead.status,
      }
    });
  };

  const handleDeleteLead = (lead: Lead) => {
    if (window.confirm(`Are you sure you want to delete ${lead.firstName} ${lead.lastName}? This action cannot be undone.`)) {
      deleteLeadMutation.mutate(lead.id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800';
      case 'contacted': return 'bg-yellow-100 text-yellow-800';
      case 'qualified': return 'bg-purple-100 text-purple-800';
      case 'converted': return 'bg-green-100 text-green-800';
      case 'lost': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="text-page-title">Lead Management</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">Import, track, and manage your sales prospects</p>
        </div>
        
        <div className="flex gap-4">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-lead">
                <Plus className="h-4 w-4 mr-2" />
                Add Lead
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Lead</DialogTitle>
                <DialogDescription>
                  Enter the lead information below.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={newLead.firstName || ""}
                      onChange={(e) => setNewLead(prev => ({ ...prev, firstName: e.target.value }))}
                      data-testid="input-first-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={newLead.lastName || ""}
                      onChange={(e) => setNewLead(prev => ({ ...prev, lastName: e.target.value }))}
                      data-testid="input-last-name"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newLead.email || ""}
                    onChange={(e) => setNewLead(prev => ({ ...prev, email: e.target.value }))}
                    data-testid="input-email"
                  />
                </div>
                
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={newLead.phone || ""}
                    onChange={(e) => setNewLead(prev => ({ ...prev, phone: e.target.value }))}
                    data-testid="input-phone"
                  />
                </div>
                
                <div>
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={newLead.company || ""}
                    onChange={(e) => setNewLead(prev => ({ ...prev, company: e.target.value }))}
                    data-testid="input-company"
                  />
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={newLead.status} onValueChange={(value) => setNewLead(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger data-testid="select-status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="contacted">Contacted</SelectItem>
                      <SelectItem value="qualified">Qualified</SelectItem>
                      <SelectItem value="converted">Converted</SelectItem>
                      <SelectItem value="lost">Lost</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={newLead.notes || ""}
                    onChange={(e) => setNewLead(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                    data-testid="textarea-notes"
                  />
                </div>
                
                <Button 
                  onClick={handleAddLead} 
                  disabled={addLeadMutation.isPending}
                  className="w-full"
                  data-testid="button-save-lead"
                >
                  {addLeadMutation.isPending ? "Adding..." : "Add Lead"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Edit Lead Dialog */}
          <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Edit Lead</DialogTitle>
                <DialogDescription>
                  Update the lead information below.
                </DialogDescription>
              </DialogHeader>
              {editingLead && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-firstName">First Name</Label>
                      <Input
                        id="edit-firstName"
                        value={editingLead.firstName || ""}
                        onChange={(e) => setEditingLead(prev => prev ? ({ ...prev, firstName: e.target.value }) : null)}
                        data-testid="input-edit-first-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-lastName">Last Name</Label>
                      <Input
                        id="edit-lastName"
                        value={editingLead.lastName || ""}
                        onChange={(e) => setEditingLead(prev => prev ? ({ ...prev, lastName: e.target.value }) : null)}
                        data-testid="input-edit-last-name"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="edit-email">Email</Label>
                    <Input
                      id="edit-email"
                      type="email"
                      value={editingLead.email || ""}
                      onChange={(e) => setEditingLead(prev => prev ? ({ ...prev, email: e.target.value }) : null)}
                      data-testid="input-edit-email"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="edit-phone">Phone</Label>
                    <Input
                      id="edit-phone"
                      value={editingLead.phone || ""}
                      onChange={(e) => setEditingLead(prev => prev ? ({ ...prev, phone: e.target.value }) : null)}
                      data-testid="input-edit-phone"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="edit-company">Company</Label>
                    <Input
                      id="edit-company"
                      value={editingLead.company || ""}
                      onChange={(e) => setEditingLead(prev => prev ? ({ ...prev, company: e.target.value }) : null)}
                      data-testid="input-edit-company"
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-status">Status</Label>
                    <Select 
                      value={editingLead.status} 
                      onValueChange={(value) => setEditingLead(prev => prev ? ({ ...prev, status: value }) : null)}
                    >
                      <SelectTrigger data-testid="select-edit-status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="contacted">Contacted</SelectItem>
                        <SelectItem value="qualified">Qualified</SelectItem>
                        <SelectItem value="converted">Converted</SelectItem>
                        <SelectItem value="lost">Lost</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="edit-notes">Notes</Label>
                    <Textarea
                      id="edit-notes"
                      value={editingLead.notes || ""}
                      onChange={(e) => setEditingLead(prev => prev ? ({ ...prev, notes: e.target.value }) : null)}
                      rows={3}
                      data-testid="textarea-edit-notes"
                    />
                  </div>
                  
                  <Button 
                    onClick={handleUpdateLead} 
                    disabled={editLeadMutation.isPending}
                    className="w-full"
                    data-testid="button-update-lead"
                  >
                    {editLeadMutation.isPending ? "Updating..." : "Update Lead"}
                  </Button>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* CSV Import Section */}
      <Card className="mb-8" data-testid="card-csv-import">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Import Leads from CSV
          </CardTitle>
          <CardDescription>
            Upload a CSV file with columns: firstName, lastName, email, phone, company, address, city, state, zipCode
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Input
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="flex-1"
              data-testid="input-csv-file"
            />
            <Button 
              onClick={handleImport}
              disabled={!selectedFile || csvImportMutation.isPending}
              data-testid="button-import-csv"
            >
              {csvImportMutation.isPending ? "Importing..." : "Import"}
            </Button>
          </div>
          {selectedFile && (
            <p className="text-sm text-gray-600 mt-2" data-testid="text-selected-file">
              Selected: {selectedFile.name}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Leads List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white" data-testid="text-leads-list-title">
          Your Leads ({(leads as Lead[]).length})
        </h2>
        
        {leadsLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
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
        ) : (leads as Lead[]).length === 0 ? (
          <Card data-testid="card-no-leads">
            <CardContent className="text-center py-12">
              <div className="h-12 w-12 text-gray-400 mx-auto mb-4 flex items-center justify-center">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No leads yet</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Start by adding a lead manually or importing from a CSV file.
              </p>
              <Button onClick={() => setShowAddDialog(true)} data-testid="button-add-first-lead">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Lead
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {(leads as Lead[]).map((lead: Lead) => (
              <Card key={lead.id} className="hover:shadow-lg transition-shadow" data-testid={`card-lead-${lead.id}`}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">
                        {lead.firstName} {lead.lastName}
                      </CardTitle>
                      {lead.company && (
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <Building className="h-3 w-3" />
                          {lead.company}
                        </CardDescription>
                      )}
                    </div>
                    <Badge className={getStatusColor(lead.status)}>
                      {lead.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    {lead.email && (
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                        <Mail className="h-3 w-3" />
                        <span className="truncate">{lead.email}</span>
                      </div>
                    )}
                    {lead.phone && (
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                        <Phone className="h-3 w-3" />
                        <span>{lead.phone}</span>
                      </div>
                    )}
                    {(lead.city || lead.state) && (
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                        <MapPin className="h-3 w-3" />
                        <span>{[lead.city, lead.state].filter(Boolean).join(", ")}</span>
                      </div>
                    )}
                    {lead.notes && (
                      <div className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                        <FileText className="h-3 w-3 mt-0.5" />
                        <span className="line-clamp-2">{lead.notes}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-xs pt-2">
                      <Calendar className="h-3 w-3" />
                      <span>Added {new Date(lead.createdAt!).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditLead(lead)}
                        className="flex items-center gap-1"
                        data-testid={`button-edit-lead-${lead.id}`}
                      >
                        <Edit className="h-3 w-3" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteLead(lead)}
                        disabled={deleteLeadMutation.isPending}
                        className="flex items-center gap-1 text-red-600 hover:text-red-700"
                        data-testid={`button-delete-lead-${lead.id}`}
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}