import { Link } from "wouter";
import { Button } from "@/components/ui";
import { ArrowRight, Sparkles, ShieldCheck, Award } from "lucide-react";

export default function Landing() {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Hero background" 
            className="w-full h-full object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />
        </div>
        
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-8 border border-primary/20">
            <Sparkles className="w-4 h-4" />
            AI-Powered Matching Engine
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-extrabold text-slate-900 max-w-4xl mx-auto leading-tight mb-6">
            Launch your career in the <span className="text-gradient">UAE tech ecosystem</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10">
            Connect with top verified organizations, get AI-tailored internship recommendations, and build a digital portfolio of verified experience.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/register">
              <Button variant="gradient" size="lg" className="w-full sm:w-auto gap-2">
                Join as Student <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/auth/register?role=organization">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-white/50 backdrop-blur-sm">
                Post an Internship
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white relative">
        <div className="absolute top-0 w-full h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold mb-4">Why choose InternLink UAE?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">A unified platform designed specifically for students and organizations in the United Arab Emirates.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Sparkles className="w-8 h-8 text-primary" />}
              title="Smart AI Recommendations"
              description="Stop endlessly scrolling. Our AI analyzes your skills and interests to suggest the perfect opportunities."
            />
            <FeatureCard 
              icon={<ShieldCheck className="w-8 h-8 text-primary" />}
              title="Verified Organizations"
              description="Every company is vetted by our team to ensure high-quality, legitimate, and safe learning environments."
            />
            <FeatureCard 
              icon={<Award className="w-8 h-8 text-primary" />}
              title="Digital Certificates"
              description="Log your milestones and receive verifiable digital certificates to boost your LinkedIn and resume."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:shadow-xl hover:border-primary/20 hover:-translate-y-1 transition-all duration-300">
      <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-slate-600 leading-relaxed">{description}</p>
    </div>
  );
}
