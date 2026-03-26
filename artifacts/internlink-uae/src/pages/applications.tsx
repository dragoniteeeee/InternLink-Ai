import { useState } from "react";
import { useGetMyApplications, useGetMilestones, useCreateMilestone } from "@workspace/api-client-react";
import { Card, Badge, Button, Input, Label } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { CheckCircle2, Clock, XCircle, ChevronRight, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function Applications() {
  const { data: apps, isLoading } = useGetMyApplications();
  const [selectedAppId, setSelectedAppId] = useState<number | null>(null);

  if (isLoading) return <div className="p-12 text-center">Loading applications...</div>;

  const activeApp = apps?.find(a => a.id === selectedAppId);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-display font-bold mb-8">My Applications</h1>
      
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-4">
          {apps?.length === 0 && <p className="text-muted-foreground">No applications yet.</p>}
          {apps?.map(app => (
            <Card 
              key={app.id} 
              className={`p-4 cursor-pointer transition-all ${selectedAppId === app.id ? 'border-primary ring-1 ring-primary' : 'hover:border-primary/50'}`}
              onClick={() => setSelectedAppId(app.id)}
            >
              <h3 className="font-semibold truncate">{app.internshipTitle}</h3>
              <p className="text-sm text-slate-500 mb-3">{app.organizationName}</p>
              <div className="flex justify-between items-center">
                <StatusBadge status={app.status} />
                <span className="text-xs text-slate-400">{formatDate(app.appliedAt)}</span>
              </div>
            </Card>
          ))}
        </div>

        <div className="md:col-span-2">
          {activeApp ? (
            <Card className="p-8">
              <div className="mb-6 pb-6 border-b">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold">{activeApp.internshipTitle}</h2>
                    <p className="text-lg text-slate-600">{activeApp.organizationName}</p>
                  </div>
                  <StatusBadge status={activeApp.status} className="px-3 py-1 text-sm" />
                </div>
              </div>

              {activeApp.status === "accepted" || activeApp.status === "completed" ? (
                <MilestonesSection applicationId={activeApp.id} />
              ) : (
                <div className="text-center py-12 text-slate-500">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>Milestone tracking will unlock once your application is accepted.</p>
                </div>
              )}
            </Card>
          ) : (
            <div className="hidden md:flex h-full min-h-[400px] items-center justify-center rounded-2xl border-2 border-dashed bg-slate-50 text-slate-400">
              Select an application to view details
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status, className }: { status: string, className?: string }) {
  const map: Record<string, { color: string, icon: any }> = {
    applied: { color: "bg-blue-100 text-blue-700", icon: Clock },
    shortlisted: { color: "bg-amber-100 text-amber-700", icon: ChevronRight },
    accepted: { color: "bg-emerald-100 text-emerald-700", icon: CheckCircle2 },
    rejected: { color: "bg-red-100 text-red-700", icon: XCircle },
    completed: { color: "bg-indigo-100 text-indigo-700", icon: CheckCircle2 },
  };
  const config = map[status] || map.applied;
  const Icon = config.icon;
  
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color} ${className}`}>
      <Icon className="w-3.5 h-3.5" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function MilestonesSection({ applicationId }: { applicationId: number }) {
  const { data: milestones, isLoading } = useGetMilestones(applicationId);
  const createMutation = useCreateMilestone();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", hoursLogged: 0, date: new Date().toISOString().split('T')[0] });

  const totalHours = milestones?.reduce((sum, m) => sum + m.hoursLogged, 0) || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        data: {
          applicationId,
          title: form.title,
          description: form.description,
          hoursLogged: Number(form.hoursLogged),
          date: new Date(form.date).toISOString()
        }
      });
      queryClient.invalidateQueries({ queryKey: ["/api/milestones/application"] });
      toast({ title: "Milestone Logged" });
      setShowForm(false);
      setForm({ title: "", description: "", hoursLogged: 0, date: new Date().toISOString().split('T')[0] });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  return (
    <div>
      <div className="flex justify-between items-end mb-6">
        <div>
          <h3 className="text-xl font-bold">Milestones & Log</h3>
          <p className="text-sm text-muted-foreground">Total Hours Logged: <span className="font-bold text-primary">{totalHours} hrs</span></p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} variant="outline" size="sm" className="gap-2">
          <Plus className="w-4 h-4"/> Log Hours
        </Button>
      </div>

      {showForm && (
        <Card className="p-4 mb-6 bg-slate-50 border-primary/20">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Task / Milestone Title</Label>
                <Input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
              </div>
              <div className="space-y-1">
                <Label>Hours Spent</Label>
                <Input type="number" min="1" required value={form.hoursLogged || ""} onChange={e => setForm({...form, hoursLogged: parseInt(e.target.value)})} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Date</Label>
              <Input type="date" required value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Input value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending}>Save</Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-16 bg-slate-100 rounded-xl" />
        </div>
      ) : milestones?.length === 0 ? (
        <p className="text-center text-slate-500 py-8 border border-dashed rounded-xl">No milestones logged yet.</p>
      ) : (
        <div className="relative border-l-2 border-slate-200 ml-3 pl-6 space-y-8 py-4">
          {milestones?.map(m => (
            <div key={m.id} className="relative">
              <div className="absolute -left-[31px] bg-primary w-4 h-4 rounded-full border-4 border-white" />
              <div className="bg-white border rounded-xl p-4 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold">{m.title}</h4>
                  <Badge variant="secondary">{m.hoursLogged} hrs</Badge>
                </div>
                {m.description && <p className="text-sm text-slate-600 mb-2">{m.description}</p>}
                <span className="text-xs text-slate-400">{formatDate(m.date)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
