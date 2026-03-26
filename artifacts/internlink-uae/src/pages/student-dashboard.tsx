import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useGetRecommendations, useGetSavedInternships, useGetMyApplications } from "@workspace/api-client-react";
import { Button, Card, Badge } from "@/components/ui";
import { Briefcase, Bookmark, Sparkles, MapPin, Clock, ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function StudentDashboard() {
  const { user } = useAuth();
  
  const { data: recs, isLoading: loadingRecs } = useGetRecommendations();
  const { data: saved, isLoading: loadingSaved } = useGetSavedInternships();
  const { data: apps, isLoading: loadingApps } = useGetMyApplications();

  return (
    <div className="container mx-auto px-4 py-8 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Hello, {user?.email?.split('@')[0]} 👋</h1>
          <p className="text-muted-foreground mt-2">Here's your internship journey at a glance.</p>
        </div>
        <Link href="/internships">
          <Button className="gap-2"><SearchIcon className="w-4 h-4"/> Explore All</Button>
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <StatCard title="Active Applications" value={apps?.length || 0} icon={<Briefcase />} color="bg-blue-100 text-blue-700" />
        <StatCard title="Saved Internships" value={saved?.length || 0} icon={<Bookmark />} color="bg-amber-100 text-amber-700" />
        <StatCard title="New Recommendations" value={recs?.length || 0} icon={<Sparkles />} color="bg-emerald-100 text-emerald-700" />
      </div>

      <div>
        <div className="flex items-center gap-3 mb-6">
          <Sparkles className="w-6 h-6 text-amber-500" />
          <h2 className="text-2xl font-bold">Recommended for You</h2>
        </div>
        
        {loadingRecs ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => <div key={i} className="h-64 rounded-2xl bg-slate-100 animate-pulse" />)}
          </div>
        ) : recs?.length === 0 ? (
          <Card className="p-12 text-center border-dashed">
            <img src={`${import.meta.env.BASE_URL}images/empty-state.png`} className="w-32 h-32 mx-auto mb-4 opacity-50" alt="Empty" />
            <h3 className="text-lg font-semibold text-slate-700">Complete your profile</h3>
            <p className="text-muted-foreground mt-2 mb-6">We need more info about your skills to recommend internships.</p>
            <Link href="/profile/student"><Button>Update Profile</Button></Link>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recs?.map((rec) => (
              <InternshipCard 
                key={rec.internship.id} 
                internship={rec.internship} 
                matchScore={rec.score} 
                matchReason={rec.matchReasons?.[0]} 
              />
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-6">Recent Applications</h2>
        <Card className="overflow-hidden">
          {loadingApps ? (
            <div className="p-8 text-center text-muted-foreground animate-pulse">Loading applications...</div>
          ) : apps?.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">You haven't applied to any internships yet.</div>
          ) : (
            <div className="divide-y divide-border">
              {apps?.slice(0, 5).map(app => (
                <div key={app.id} className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                  <div>
                    <h3 className="font-semibold text-lg">{app.internshipTitle}</h3>
                    <p className="text-slate-500">{app.organizationName} • Applied {formatDate(app.appliedAt)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant={app.status === 'accepted' ? 'success' : app.status === 'rejected' ? 'destructive' : 'secondary'}>
                      {app.status.toUpperCase()}
                    </Badge>
                    <Link href={`/applications`}><Button variant="ghost" size="sm"><ArrowRight className="w-4 h-4"/></Button></Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: any) {
  return (
    <Card className="p-6 flex items-center gap-4">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <h4 className="text-3xl font-display font-bold">{value}</h4>
      </div>
    </Card>
  );
}

function SearchIcon(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
}

function InternshipCard({ internship, matchScore, matchReason }: any) {
  return (
    <Link href={`/internships/${internship.id}`}>
      <Card className="h-full flex flex-col hover:-translate-y-1 transition-all cursor-pointer group">
        <div className="p-6 flex-1 flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-xl bg-slate-100 border flex items-center justify-center overflow-hidden">
              {internship.organizationLogoUrl ? (
                <img src={internship.organizationLogoUrl} alt="logo" className="w-full h-full object-cover" />
              ) : (
                <Briefcase className="w-6 h-6 text-slate-400" />
              )}
            </div>
            {matchScore && (
              <Badge variant="success" className="bg-emerald-100 text-emerald-800 border-emerald-200">
                {Math.round(matchScore * 100)}% Match
              </Badge>
            )}
          </div>
          
          <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors line-clamp-2">
            {internship.title}
          </h3>
          <p className="text-muted-foreground text-sm mb-4">{internship.organizationName}</p>
          
          <div className="mt-auto space-y-2 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-400" /> {internship.location || "UAE"} ({internship.mode})
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" /> {internship.durationWeeks} Weeks
            </div>
          </div>
        </div>
        
        {matchReason && (
          <div className="px-6 py-3 bg-slate-50 border-t text-xs text-slate-500 rounded-b-2xl">
            <span className="font-medium text-slate-700">Why?</span> {matchReason}
          </div>
        )}
      </Card>
    </Link>
  );
}
