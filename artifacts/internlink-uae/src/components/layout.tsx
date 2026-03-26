import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLogout } from "@workspace/api-client-react";
import { Button } from "./ui";
import { Briefcase, LogOut, User as UserIcon, LayoutDashboard, Search, FileText, Settings, Award } from "lucide-react";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isStudent, isOrg, isAdmin } = useAuth();
  const [location, setLocation] = useLocation();
  const logout = useLogout();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await logout.mutateAsync();
    queryClient.clear();
    setLocation("/auth/login");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full glass border-b border-border/50">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link href={isAuthenticated ? (isOrg ? "/org/dashboard" : isAdmin ? "/admin" : "/dashboard") : "/"} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
              <Briefcase className="w-5 h-5" />
            </div>
            <span className="text-xl font-display font-bold tracking-tight text-slate-900">
              InternLink <span className="text-primary">UAE</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 font-medium text-sm text-slate-600">
            {isStudent && (
              <>
                <NavLink href="/dashboard" icon={<LayoutDashboard size={16} />}>Dashboard</NavLink>
                <NavLink href="/internships" icon={<Search size={16} />}>Browse</NavLink>
                <NavLink href="/applications" icon={<FileText size={16} />}>Applications</NavLink>
                <NavLink href="/certificates" icon={<Award size={16} />}>Certificates</NavLink>
              </>
            )}
            {isOrg && (
              <>
                <NavLink href="/org/dashboard" icon={<LayoutDashboard size={16} />}>Dashboard</NavLink>
                <NavLink href="/org/internships/new" icon={<FileText size={16} />}>Post Internship</NavLink>
              </>
            )}
            {isAdmin && (
              <>
                <NavLink href="/admin" icon={<LayoutDashboard size={16} />}>Dashboard</NavLink>
                <NavLink href="/admin/organizations" icon={<Settings size={16} />}>Verify Orgs</NavLink>
              </>
            )}
          </nav>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <Link href={isStudent ? "/profile/student" : "/profile"}>
                  <Button variant="ghost" size="sm" className="gap-2 text-slate-600">
                    <img src={`${import.meta.env.BASE_URL}images/avatar-placeholder.png`} alt="avatar" className="w-6 h-6 rounded-full border" />
                    <span className="hidden sm:inline">{user?.email}</span>
                  </Button>
                </Link>
                <Button variant="outline" size="icon" onClick={handleLogout} title="Log out" className="rounded-full rounded-xl text-slate-500 hover:text-destructive hover:bg-destructive/10 hover:border-destructive/20">
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <>
                <Link href="/auth/login"><Button variant="ghost">Log In</Button></Link>
                <Link href="/auth/register"><Button variant="gradient">Get Started</Button></Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full relative">
        <motion.div
          key={location}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="h-full"
        >
          {children}
        </motion.div>
      </main>

      <footer className="w-full bg-slate-900 py-12 text-slate-400 text-sm">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-primary" />
              <span className="text-lg font-display font-bold text-white">InternLink UAE</span>
            </div>
            <p>Empowering the next generation of UAE innovators through meaningful work experiences.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">For Students</h4>
            <ul className="space-y-2">
              <li><Link href="/internships" className="hover:text-primary transition-colors">Browse Internships</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">AI Recommendations</Link></li>
              <li><Link href="/certificates" className="hover:text-primary transition-colors">Digital Certificates</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">For Organizations</h4>
            <ul className="space-y-2">
              <li><Link href="/auth/register" className="hover:text-primary transition-colors">Post an Opportunity</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Find Talent</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Platform Guidelines</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-2">
              <li><Link href="#" className="hover:text-primary transition-colors">Help Center</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}

function NavLink({ href, children, icon }: { href: string, children: React.ReactNode, icon?: React.ReactNode }) {
  const [location] = useLocation();
  const isActive = location.startsWith(href) && (href !== "/" || location === "/");
  
  return (
    <Link 
      href={href} 
      className={cn(
        "px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-200 hover:bg-primary/5 hover:text-primary",
        isActive ? "bg-primary/10 text-primary font-semibold" : ""
      )}
    >
      {icon}
      {children}
    </Link>
  );
}
