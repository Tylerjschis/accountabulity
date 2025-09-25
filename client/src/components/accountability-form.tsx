import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { insertAccountabilityEntrySchema, type InsertAccountabilityEntry, type Lead } from "@shared/schema";
import { FloatingInput, FloatingTextarea } from "@/components/ui/floating-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Calendar, User, Home, DoorOpen, Phone, Camera, Save, Users } from "lucide-react";

interface AccountabilityFormProps {
  onSubmit?: () => void;
}

// Create a form schema that excludes userId and rep since they'll be handled by the backend
const formSchema = insertAccountabilityEntrySchema.omit({ 
  userId: true, 
  rep: true 
});

type FormData = Omit<InsertAccountabilityEntry, 'userId' | 'rep'>;

export function AccountabilityForm({ onSubmit }: AccountabilityFormProps) {
  const { toast } = useToast();
  
  // Fetch leads for selection
  const { data: leads = [] } = useQuery({
    queryKey: ["/api/leads"],
  });
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      territory: "",
      doorsInspections: 0,
      doorsCanvassing: 0,
      flyers: 0,
      referralCalls: 0,
      rehashCalls: 0,
      rehashTexts: 0,
      rehashEmails: 0,
      commercialCalls: 0,
      commercialTexts: 0,
      commercialEmails: 0,
      followUps: 0,
      videosSubmitted: 0,
      picturesSubmitted: 0,
      soldJobs: 0,
      leadId: "",
      notes: "",
    },
  });

  const createEntryMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return await apiRequest('POST', '/api/accountability-entries', data);
    },
    onSuccess: () => {
      form.reset({
        date: new Date().toISOString().split('T')[0],
        territory: "",
        doorsInspections: 0,
        doorsCanvassing: 0,
        flyers: 0,
        referralCalls: 0,
        rehashCalls: 0,
        rehashTexts: 0,
        rehashEmails: 0,
        commercialCalls: 0,
        commercialTexts: 0,
        commercialEmails: 0,
        followUps: 0,
        videosSubmitted: 0,
        picturesSubmitted: 0,
        soldJobs: 0,
        leadId: "",
        notes: "",
      });
      
      toast({
        title: "Success",
        description: "Entry saved successfully!",
      });
      
      // Invalidate and refetch accountability entries
      queryClient.invalidateQueries({ queryKey: ['/api/accountability-entries'] });
      
      onSubmit?.();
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
        description: "Failed to save entry. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (data: FormData) => {
    createEntryMutation.mutate(data);
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      {/* Date and Territory */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center text-lg font-medium">
            <Calendar className="h-5 w-5 mr-2 text-blue-600" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FloatingInput
            label="Date"
            type="date"
            {...form.register("date")}
            error={form.formState.errors.date?.message}
            data-testid="input-date"
          />
          
          <FloatingInput
            label="Territory (Optional)"
            {...form.register("territory")}
            error={form.formState.errors.territory?.message}
            data-testid="input-territory"
          />
          
          <div className="space-y-2">
            <Label htmlFor="leadId" className="text-sm font-medium">
              Associated Lead (Optional)
            </Label>
            <Select 
              value={form.watch("leadId") || "none"} 
              onValueChange={(value) => form.setValue("leadId", value === "none" ? undefined : value)}
            >
              <SelectTrigger data-testid="select-lead">
                <SelectValue placeholder="Select a lead (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No lead selected</SelectItem>
                {(leads as Lead[]).map((lead) => (
                  <SelectItem key={lead.id} value={lead.id}>
                    {lead.firstName} {lead.lastName} 
                    {lead.company && ` - ${lead.company}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Associate this activity with a specific lead to track progress
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Door-to-Door Activities */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center text-lg font-medium">
            <DoorOpen className="h-5 w-5 mr-2 text-green-600" />
            Door-to-Door Activities
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4">
          <FloatingInput
            label="Doors (Inspections)"
            type="number"
            min="0"
            {...form.register("doorsInspections", { valueAsNumber: true })}
            error={form.formState.errors.doorsInspections?.message}
            data-testid="input-doors-inspections"
          />
          
          <FloatingInput
            label="Doors (Canvassing)"
            type="number"
            min="0"
            {...form.register("doorsCanvassing", { valueAsNumber: true })}
            error={form.formState.errors.doorsCanvassing?.message}
            data-testid="input-doors-canvassing"
          />
          
          <FloatingInput
            label="Flyers Distributed"
            type="number"
            min="0"
            {...form.register("flyers", { valueAsNumber: true })}
            error={form.formState.errors.flyers?.message}
            data-testid="input-flyers"
          />
        </CardContent>
      </Card>

      {/* Communication Activities */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center text-lg font-medium">
            <Phone className="h-5 w-5 mr-2 text-purple-600" />
            Communication Activities
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4">
          <FloatingInput
            label="Referral Calls"
            type="number"
            min="0"
            {...form.register("referralCalls", { valueAsNumber: true })}
            error={form.formState.errors.referralCalls?.message}
            data-testid="input-referral-calls"
          />
          
          <FloatingInput
            label="Rehash Calls"
            type="number"
            min="0"
            {...form.register("rehashCalls", { valueAsNumber: true })}
            error={form.formState.errors.rehashCalls?.message}
            data-testid="input-rehash-calls"
          />
          
          <FloatingInput
            label="Rehash Texts"
            type="number"
            min="0"
            {...form.register("rehashTexts", { valueAsNumber: true })}
            error={form.formState.errors.rehashTexts?.message}
            data-testid="input-rehash-texts"
          />
          
          <FloatingInput
            label="Rehash Emails"
            type="number"
            min="0"
            {...form.register("rehashEmails", { valueAsNumber: true })}
            error={form.formState.errors.rehashEmails?.message}
            data-testid="input-rehash-emails"
          />
          
          <FloatingInput
            label="Commercial Calls"
            type="number"
            min="0"
            {...form.register("commercialCalls", { valueAsNumber: true })}
            error={form.formState.errors.commercialCalls?.message}
            data-testid="input-commercial-calls"
          />
          
          <FloatingInput
            label="Commercial Texts"
            type="number"
            min="0"
            {...form.register("commercialTexts", { valueAsNumber: true })}
            error={form.formState.errors.commercialTexts?.message}
            data-testid="input-commercial-texts"
          />
          
          <FloatingInput
            label="Commercial Emails"
            type="number"
            min="0"
            {...form.register("commercialEmails", { valueAsNumber: true })}
            error={form.formState.errors.commercialEmails?.message}
            data-testid="input-commercial-emails"
          />
          
          <FloatingInput
            label="Follow-ups"
            type="number"
            min="0"
            {...form.register("followUps", { valueAsNumber: true })}
            error={form.formState.errors.followUps?.message}
            data-testid="input-follow-ups"
          />
        </CardContent>
      </Card>

      {/* Content & Results */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center text-lg font-medium">
            <Camera className="h-5 w-5 mr-2 text-orange-600" />
            Content & Results
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4">
          <FloatingInput
            label="Videos Submitted"
            type="number"
            min="0"
            {...form.register("videosSubmitted", { valueAsNumber: true })}
            error={form.formState.errors.videosSubmitted?.message}
            data-testid="input-videos-submitted"
          />
          
          <FloatingInput
            label="Pictures Submitted"
            type="number"
            min="0"
            {...form.register("picturesSubmitted", { valueAsNumber: true })}
            error={form.formState.errors.picturesSubmitted?.message}
            data-testid="input-pictures-submitted"
          />
          
          <FloatingInput
            label="Jobs Sold"
            type="number"
            min="0"
            {...form.register("soldJobs", { valueAsNumber: true })}
            error={form.formState.errors.soldJobs?.message}
            data-testid="input-sold-jobs"
          />
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardContent className="pt-6">
          <FloatingTextarea
            label="Notes (Optional)"
            rows={4}
            {...form.register("notes")}
            error={form.formState.errors.notes?.message}
            data-testid="textarea-notes"
          />
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="pt-4">
        <Button
          type="submit"
          className="w-full h-12 text-lg font-medium bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
          disabled={createEntryMutation.isPending}
          data-testid="button-submit"
        >
          <Save className="h-5 w-5 mr-2" />
          {createEntryMutation.isPending ? "Saving..." : "Save Entry"}
        </Button>
      </div>
    </form>
  );
}