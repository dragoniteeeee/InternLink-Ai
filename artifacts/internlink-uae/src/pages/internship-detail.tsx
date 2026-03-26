import { useState } from "react";
import { useRoute } from "wouter";
import { useGetInternshipById, useApplyToInternship, useSaveInternship, useUnsaveInternship, useGetSavedInternships } from "@workspace/api-client-react";
import { Button, Card, Badge, Input, Label } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Clock, Briefcase, Calendar, CheckCircle2, Bookmark, BookmarkCheck } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

export default function InternshipDetail() {
  const [, params] = useRoute("/internships/:id");
  const id = parseInt(params?.id || "0");
  
  const { data: internship, isLoading } = useGetInternshipById(id);
  const { data: savedList } = useGetSavedInternships();
  
  const applyMutation = useApplyToInternship();
  const saveMutation = useSaveInternship();
  const unsaveMutation = useUnsaveInternship();
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showApply, setShowApply] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");

  const isSaved = savedList?.some(s => s.id === id);

  if (isLoading) return <div className="p-12 text-center animate-pulse">Loading...</div>;
  if (!internship) return <div className="p-12 text-center">Internship not found.</div>;

  const handleApply = async () => {
    try {
      await applyMutation.mutateAsync({ data: { internshipId: id, coverLetter } });
      toast({ title: "Application Submitted", description: "Good luck!" });
      setShowApply(false);
    } catch (e: any) {
      toast({ title: "Error", description: e.message || "Failed to apply", variant: "destructive" });
    }
  };

  const toggleSave = async () => {
    try {
      if (isSaved) {
        await unsaveMutation.mutateAsync({ internshipId: id });
        toast({ title: "Removed from saved" });
      } else {
        await saveMutation.mutateAsync({ data: { internshipId: id } });
        toast({ title: "Saved to favorites" });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/saved-internships"] });
    } catch (e) {
      toast({ title: "Error", description: "Failed to update saved status", variant: "destructive" });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Main Content */}
        <div className="flex-1 space-y-8">
          <div className="flex items-start justify-between">
            <div>
              <Badge className="mb-3">{internship.sector}</Badge>
              <h1 className="text-4xl font-display font-bold text-slate-900 mb-4">{internship.title}</h1>
              <div className="flex items-center gap-4 text-slate-600 font-medium">
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden border">
                  {internship.organizationLogoUrl ? (
                    <img src={internship.organizationLogoUrl} alt="logo" className="w-full h-full object-cover" />
                  ) : <Briefcase className="w-6 h-6 text-slate-400"/>}
                </div>
                <span className="text-xl text-slate-800">{internship.organizationName}</span>
              </div>
            </div>
            
            <Button variant="outline" size="icon" onClick={toggleSave} className="rounded-full flex-shrink-0">
              {isSaved ? <BookmarkCheck className="w-5 h-5 text-primary" /> : <Bookmark className="w-5 h-5 text-slate-400" />}
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-y border-border/50">
            <div className="space-y-1">
              <span className="text-sm text-slate-500 flex items-center gap-1"><MapPin className="w-4 h-4"/> Location</span>
              <p className="font-semibold">{internship.location || "UAE"} ({internship.mode})</p>
            </div>
            <div className="space-y-1">
              <span className="text-sm text-slate-500 flex items-center gap-1"><Clock className="w-4 h-4"/> Duration</span>
              <p className="font-semibold">{internship.durationWeeks} Weeks</p>
            </div>
            <div className="space-y-1">
              <span className="text-sm text-slate-500 flex items-center gap-1"><Briefcase className="w-4 h-4"/> Hours</span>
              <p className="font-semibold">{internship.workingHours || "Full-time"}</p>
            </div>
            <div className="space-y-1">
              <span className="text-sm text-slate-500 flex items-center gap-1"><Calendar className="w-4 h-4"/> Deadline</span>
              <p className="font-semibold">{formatDate(internship.applicationDeadline)}</p>
            </div>
          </div>

          <div>
            <h3 className="text-2xl font-bold mb-4">About the Role</h3>
            <div className="prose prose-slate max-w-none whitespace-pre-wrap">
              {internship.description}
            </div>
          </div>

          {internship.eligibilityCriteria && (
            <div>
              <h3 className="text-2xl font-bold mb-4">Eligibility</h3>
              <p className="text-slate-700 whitespace-pre-wrap">{internship.eligibilityCriteria}</p>
            </div>
          )}

          {internship.requiredSkills && internship.requiredSkills.length > 0 && (
            <div>
              <h3 className="text-2xl font-bold mb-4">Required Skills</h3>
              <div className="flex flex-wrap gap-2">
                {internship.requiredSkills.map(skill => (
                  <Badge key={skill} variant="outline" className="bg-slate-50 px-3 py-1 text-sm">{skill}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full md:w-80 flex-shrink-0">
          <Card className="p-6 sticky top-28 bg-primary/5 border-primary/20">
            <h3 className="text-xl font-bold mb-2">Interested?</h3>
            <p className="text-sm text-slate-600 mb-6">Submit your application directly through InternLink to track your progress.</p>
            
            {!showApply ? (
              <Button size="lg" className="w-full" onClick={() => setShowApply(true)} disabled={!internship.isActive}>
                {internship.isActive ? "Apply Now" : "Closed"}
              </Button>
            ) : (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-4">
                <div className="space-y-2">
                  <Label>Cover Letter / Note (Optional)</Label>
                  <textarea 
                    className="w-full rounded-xl border-2 border-input bg-white p-3 text-sm focus:border-primary focus:outline-none min-h-[120px]"
                    placeholder="Briefly explain why you're a great fit..."
                    value={coverLetter}
                    onChange={e => setCoverLetter(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setShowApply(false)}>Cancel</Button>
                  <Button className="flex-1" onClick={handleApply} disabled={applyMutation.isPending}>
                    {applyMutation.isPending ? "Sending..." : "Submit"}
                  </Button>
                </div>
              </div>
            )}

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Platform Verified Organization
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Digital Certificate upon completion
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
