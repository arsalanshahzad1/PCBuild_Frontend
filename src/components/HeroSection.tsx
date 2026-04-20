import { ArrowRight, Zap, Shield, Star, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import heroPc from "@/assets/hero-pc.jpg";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden" aria-label="Hero">
      {/* Background pattern - Subtle grid */}
      <div className="absolute inset-0 bg-grid opacity-[0.02]" aria-hidden="true" />
      <div className="absolute top-1/3 -left-32 w-80 h-80 bg-primary/5 rounded-full blur-[100px]" aria-hidden="true" />

      <div className="container mx-auto px-4 py-16 md:py-24 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content - Left */}
          <div className="space-y-6" style={{ animation: "fadeInUp 0.8s ease-out" }}>
            {/* Badge - Proper contrast */}
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-md px-3 py-1.5">
              <Zap className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              <span className="text-xs font-semibold text-primary uppercase tracking-wide">
                The Future of Custom PC Building
              </span>
            </div>

            <h1 className="h1">
              Build Your
              <br />
              <span className="text-gradient">Dream Rig</span>
            </h1>

            <p className="body text-foreground/70 max-w-lg">
              Connect with expert PC builders who craft your perfect machine.
              From gaming beasts to silent workstations — built to your exact specs.
            </p>


            {/* Trust indicators */}
            <div className="flex flex-wrap items-center gap-6 pt-2">
              {[
                { icon: Shield, label: "Escrow Protected" },
                { icon: Star, label: "4.9★ Average" },
                { icon: Zap, label: "500+ Builds" },
              ].map((stat) => (
                <div key={stat.label} className="flex items-center gap-1.5">
                  <stat.icon className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  <span className="text-xs font-medium text-foreground/60">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Image - Right */}
          <div className="relative" style={{ animation: "scaleIn 1s ease-out" }}>
            <div className="relative rounded-lg overflow-hidden border border-border">
              <img
                src={heroPc}
                alt="Custom RGB gaming PC build with premium components and professional cable management"
                width={1920}
                height={1080}
                className="w-full h-auto object-cover rounded-lg"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" aria-hidden="true" />
            </div>

            {/* Floating card - Recently completed build */}
            <div 
              className="absolute -bottom-4 -left-4 bg-surface border border-primary/30 rounded-lg p-3 shadow-lg"
              style={{ animation: "slideInLeft 1s ease-out 0.3s both" }}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center" aria-hidden="true">
                  <Zap className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">RTX 5090 Build</p>
                  <p className="text-xs text-foreground/60">Just completed • $4,200</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Breadcrumb - Proper semantic navigation */}
      <nav className="border-t border-border bg-secondary/5" aria-label="Breadcrumb">
        <div className="container mx-auto px-4 py-3">
          <ol className="flex items-center gap-2 text-xs">
            <li>
              <Link to="/" className="text-foreground/60 hover:text-primary transition-colors focus-ring rounded-sm px-1">
                Home
              </Link>
            </li>
            <li>
              <ChevronRight className="w-3 h-3 text-foreground/40" aria-hidden="true" />
            </li>
            <li>
              <span className="text-foreground font-medium" aria-current="page">Custom PC Builds</span>
            </li>
          </ol>
        </div>
      </nav>
    </section>
  );
};

export default HeroSection;