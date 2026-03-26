import { useState } from "react";
import { Link } from "wouter";
import { useListInternships, ListInternshipsMode } from "@workspace/api-client-react";
import { Button, Input, Card, Badge } from "@/components/ui";
import { Search, MapPin, Clock, Filter, Briefcase } from "lucide-react";

export default function BrowseInternships() {
  const [search, setSearch] = useState("");
  const [sector, setSector] = useState("");
  const [mode, setMode] = useState<ListInternshipsMode | "">("");

  // Pass undefined for empty string to avoid sending "?mode=" which might fail schema validation
  const { data: internships, isLoading } = useListInternships({
    search: search || undefined,
    sector: sector || undefined,
    mode: mode ? (mode as ListInternshipsMode) : undefined,
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">Find your next opportunity</h1>
        <p className="text-muted-foreground">Browse through hundreds of internships in the UAE.</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-5">
            <div className="flex items-center gap-2 font-semibold mb-4 text-slate-800">
              <Filter className="w-4 h-4" /> Filters
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Keywords..." 
                    className="pl-9 bg-slate-50"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Sector</label>
                <select 
                  className="w-full flex h-11 rounded-xl border-2 border-input bg-slate-50 px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                >
                  <option value="">All Sectors</option>
                  <option value="Technology">Technology</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Finance">Finance</option>
                  <option value="Education">Education</option>
                  <option value="Media">Media</option>
                  <option value="Engineering">Engineering</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Work Mode</label>
                <div className="space-y-2">
                  {["", "onsite", "remote", "hybrid"].map((m) => (
                    <label key={m} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input 
                        type="radio" 
                        name="mode" 
                        value={m} 
                        checked={mode === m}
                        onChange={(e) => setMode(e.target.value as ListInternshipsMode | "")}
                        className="accent-primary"
                      />
                      {m === "" ? "Any" : m.charAt(0).toUpperCase() + m.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[1,2,3,4].map(i => <div key={i} className="h-48 rounded-2xl bg-slate-100 animate-pulse" />)}
            </div>
          ) : internships?.length === 0 ? (
            <Card className="p-16 text-center border-dashed">
              <img src={`${import.meta.env.BASE_URL}images/empty-state.png`} className="w-40 h-40 mx-auto mb-4 opacity-50" alt="No results" />
              <h3 className="text-xl font-semibold text-slate-700">No internships found</h3>
              <p className="text-muted-foreground mt-2">Try adjusting your filters to see more results.</p>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {internships?.map((internship) => (
                <Link key={internship.id} href={`/internships/${internship.id}`}>
                  <Card className="p-6 h-full flex flex-col hover:border-primary/30 hover:shadow-xl transition-all cursor-pointer group">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{internship.title}</h3>
                      <Badge variant="secondary">{internship.sector}</Badge>
                    </div>
                    <div className="flex items-center gap-3 mb-4">
                       <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                          {internship.organizationLogoUrl ? (
                            <img src={internship.organizationLogoUrl} alt="logo" className="w-full h-full object-cover rounded-lg" />
                          ) : <Briefcase className="w-5 h-5 text-slate-400"/>}
                       </div>
                       <span className="font-medium text-slate-700">{internship.organizationName}</span>
                    </div>
                    
                    <div className="mt-auto pt-4 flex items-center gap-4 text-sm text-slate-500">
                      <span className="flex items-center gap-1"><MapPin className="w-4 h-4"/> {internship.mode}</span>
                      <span className="flex items-center gap-1"><Clock className="w-4 h-4"/> {internship.durationWeeks} weeks</span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
