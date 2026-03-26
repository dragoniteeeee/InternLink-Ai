import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

// Pages
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import StudentDashboard from "@/pages/student-dashboard";
import BrowseInternships from "@/pages/internships";
import InternshipDetail from "@/pages/internship-detail";
import Applications from "@/pages/applications";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/auth/login" component={Login} />
        <Route path="/auth/register" component={Register} />
        
        {/* Student Routes */}
        <Route path="/dashboard" component={StudentDashboard} />
        <Route path="/internships" component={BrowseInternships} />
        <Route path="/internships/:id" component={InternshipDetail} />
        <Route path="/applications" component={Applications} />
        
        {/* Fallbacks for missing pages just to render generic views for now */}
        <Route path="/certificates">
           <div className="p-12 text-center"><h1 className="text-2xl font-bold">Digital Certificates</h1><p className="mt-4">Certificates UI coming soon.</p></div>
        </Route>
        <Route path="/profile/student">
           <div className="p-12 text-center"><h1 className="text-2xl font-bold">Student Profile</h1><p className="mt-4">Profile edit UI coming soon.</p></div>
        </Route>
        <Route path="/org/dashboard">
           <div className="p-12 text-center"><h1 className="text-2xl font-bold">Organization Dashboard</h1><p className="mt-4">Org UI coming soon.</p></div>
        </Route>
        <Route path="/admin">
           <div className="p-12 text-center"><h1 className="text-2xl font-bold">Admin Dashboard</h1><p className="mt-4">Admin stats coming soon.</p></div>
        </Route>

        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
