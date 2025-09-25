import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAccountabilityEntrySchema, type InsertAccountabilityEntry } from "@shared/schema";
import { FloatingInput, FloatingTextarea } from "@/components/ui/floating-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { LocalStorageService } from "@/lib/local-storage";
import { Calendar, User, Home, DoorOpen, Phone, Camera, Save } from "lucide-react";

interface AccountabilityFormProps {
  onSubmit?: () => void;
}

export function AccountabilityForm({ onSubmit }: AccountabilityFormProps) {
  const { toast } = useToast();
  
  const form = useForm<InsertAccountabilityEntry>({
    resolver: zodResolver(insertAccountabilityEntrySchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      rep: "",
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
      notes: "",
    },
  });

  const handleSubmit = (data: InsertAccountabilityEntry) => {
    try {
      LocalStorageService.addEntry(data);
      form.reset({
        date: new Date().toISOString().split('T')[0],
        rep: "",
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
        notes: "",
      });
      
      toast({
        title: "Success",
        description: "Entry saved successfully!",
      });
      
      onSubmit?.();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save entry. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        
        {/* Basic Information Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="h-5 w-5 mr-2 text-primary" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FloatingInput
              {...form.register("date")}
              type="date"
              label="Date"
              error={!!form.formState.errors.date}
              data-testid="input-date"
            />
            
            <FloatingInput
              {...form.register("rep")}
              label="Rep Name"
              error={!!form.formState.errors.rep}
              data-testid="input-rep"
            />
            
            <FloatingInput
              {...form.register("territory")}
              label="Territory/Neighborhood"
              error={!!form.formState.errors.territory}
              data-testid="input-territory"
            />
          </CardContent>
        </Card>

        {/* Door-to-Door Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <DoorOpen className="h-5 w-5 mr-2 text-primary" />
              Door-to-Door Activities
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FloatingInput
              {...form.register("doorsInspections", { valueAsNumber: true })}
              type="number"
              min="0"
              label="Doors Knocked (Around Inspections)"
              error={!!form.formState.errors.doorsInspections}
              data-testid="input-doors-inspections"
            />
            
            <FloatingInput
              {...form.register("doorsCanvassing", { valueAsNumber: true })}
              type="number"
              min="0"
              label="Doors Knocked (General Canvassing)"
              error={!!form.formState.errors.doorsCanvassing}
              data-testid="input-doors-canvassing"
            />
            
            <FloatingInput
              {...form.register("flyers", { valueAsNumber: true })}
              type="number"
              min="0"
              label="Flyers Handed Out"
              error={!!form.formState.errors.flyers}
              data-testid="input-flyers"
            />
          </CardContent>
        </Card>

        {/* Communication & Outreach */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Phone className="h-5 w-5 mr-2 text-primary" />
              Communication & Outreach
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FloatingInput
              {...form.register("referralCalls", { valueAsNumber: true })}
              type="number"
              min="0"
              label="Referral Calls Made"
              error={!!form.formState.errors.referralCalls}
              data-testid="input-referral-calls"
            />
            
            <div className="border-l-4 border-primary pl-4">
              <h3 className="font-medium mb-3 text-card-foreground">Rehash Pipeline</h3>
              <div className="grid grid-cols-3 gap-3">
                <FloatingInput
                  {...form.register("rehashCalls", { valueAsNumber: true })}
                  type="number"
                  min="0"
                  label="Calls"
                  error={!!form.formState.errors.rehashCalls}
                  data-testid="input-rehash-calls"
                />
                <FloatingInput
                  {...form.register("rehashTexts", { valueAsNumber: true })}
                  type="number"
                  min="0"
                  label="Texts"
                  error={!!form.formState.errors.rehashTexts}
                  data-testid="input-rehash-texts"
                />
                <FloatingInput
                  {...form.register("rehashEmails", { valueAsNumber: true })}
                  type="number"
                  min="0"
                  label="Emails"
                  error={!!form.formState.errors.rehashEmails}
                  data-testid="input-rehash-emails"
                />
              </div>
            </div>
            
            <div className="border-l-4 border-secondary pl-4">
              <h3 className="font-medium mb-3 text-card-foreground">Commercial Outreach</h3>
              <div className="grid grid-cols-3 gap-3">
                <FloatingInput
                  {...form.register("commercialCalls", { valueAsNumber: true })}
                  type="number"
                  min="0"
                  label="Calls"
                  error={!!form.formState.errors.commercialCalls}
                  data-testid="input-commercial-calls"
                />
                <FloatingInput
                  {...form.register("commercialTexts", { valueAsNumber: true })}
                  type="number"
                  min="0"
                  label="Texts"
                  error={!!form.formState.errors.commercialTexts}
                  data-testid="input-commercial-texts"
                />
                <FloatingInput
                  {...form.register("commercialEmails", { valueAsNumber: true })}
                  type="number"
                  min="0"
                  label="Emails"
                  error={!!form.formState.errors.commercialEmails}
                  data-testid="input-commercial-emails"
                />
              </div>
            </div>
            
            <FloatingInput
              {...form.register("followUps", { valueAsNumber: true })}
              type="number"
              min="0"
              label="Follow-ups to Homeowners"
              error={!!form.formState.errors.followUps}
              data-testid="input-follow-ups"
            />
          </CardContent>
        </Card>

        {/* Media & Results */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Camera className="h-5 w-5 mr-2 text-primary" />
              Media & Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="border-l-4 border-accent pl-4">
              <h3 className="font-medium mb-3 text-card-foreground">Media to Bailey</h3>
              <div className="grid grid-cols-2 gap-3">
                <FloatingInput
                  {...form.register("videosSubmitted", { valueAsNumber: true })}
                  type="number"
                  min="0"
                  label="Videos"
                  error={!!form.formState.errors.videosSubmitted}
                  data-testid="input-videos-submitted"
                />
                <FloatingInput
                  {...form.register("picturesSubmitted", { valueAsNumber: true })}
                  type="number"
                  min="0"
                  label="Pictures"
                  error={!!form.formState.errors.picturesSubmitted}
                  data-testid="input-pictures-submitted"
                />
              </div>
            </div>
            
            <FloatingInput
              {...form.register("soldJobs", { valueAsNumber: true })}
              type="number"
              min="0"
              label="Jobs Sold Today"
              error={!!form.formState.errors.soldJobs}
              data-testid="input-sold-jobs"
            />
          </CardContent>
        </Card>

        {/* Notes Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-primary" />
              Notes & Observations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FloatingTextarea
              {...form.register("notes")}
              rows={4}
              label="Notes / Wins / Blockers"
              error={!!form.formState.errors.notes}
              data-testid="textarea-notes"
            />
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="sticky bottom-4 bg-background pt-4">
          <Button 
            type="submit" 
            className="w-full py-3 shadow-lg"
            data-testid="button-submit"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Daily Report
          </Button>
        </div>
      </form>
    </div>
  );
}
