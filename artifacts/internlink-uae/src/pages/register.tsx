import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useRegister, RegisterInputRole } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button, Input, Label, Card } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Building, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<RegisterInputRole>("student");
  
  const registerMutation = useRegister();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check URL params for role hint
  useEffect(() => {
    if (window.location.search.includes("role=organization")) {
      setRole("organization");
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await registerMutation.mutateAsync({ 
        data: { email, password, name, role } 
      });
      await queryClient.invalidateQueries();
      
      toast({ title: "Account created!", description: res.message });
      
      if (res.user.role === "student") setLocation("/dashboard");
      else setLocation("/org/dashboard");
    } catch (error: any) {
      toast({ 
        title: "Registration failed", 
        description: error?.message || "Please check your inputs", 
        variant: "destructive" 
      });
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 relative">
      <div className="absolute inset-0 pattern-dots -z-10 opacity-50" />
      
      <Card className="w-full max-w-xl p-8 glass backdrop-blur-2xl border-white/60">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary">
            <UserPlus className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold">Create an Account</h1>
          <p className="text-muted-foreground mt-2">Join InternLink UAE today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Label>I am a...</Label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={cn(
                  "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200",
                  role === "student" ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/30 text-slate-600"
                )}
              >
                <GraduationCap className="w-8 h-8 mb-2" />
                <span className="font-semibold">Student</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("organization")}
                className={cn(
                  "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200",
                  role === "organization" ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/30 text-slate-600"
                )}
              >
                <Building className="w-8 h-8 mb-2" />
                <span className="font-semibold">Organization</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">{role === "student" ? "Full Name" : "Organization Name"}</Label>
            <Input 
              id="name" 
              placeholder={role === "student" ? "John Doe" : "Tech Solutions LLC"} 
              required 
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="you@example.com" 
              required 
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input 
              id="password" 
              type="password" 
              placeholder="••••••••" 
              required 
              minLength={6}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          
          <Button 
            type="submit" 
            className="w-full" 
            size="lg" 
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending ? "Creating Account..." : "Sign Up"}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-primary font-semibold hover:underline">
            Log in
          </Link>
        </div>
      </Card>
    </div>
  );
}
