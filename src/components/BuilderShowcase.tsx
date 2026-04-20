import { Star, CheckCircle, Award, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import gpuImage from "@/assets/component-gpu.jpg";
import setupImage from "@/assets/setup-gaming.jpg";

const builders = [
  { name: "NeonCraft Studios", avatar: "NC", specialty: "RGB & Water-Cooled Builds", rating: 4.9, builds: 127, verified: true, badge: "Elite" },
  { name: "PixelForge", avatar: "PF", specialty: "Compact & Mini-ITX", rating: 4.8, builds: 89, verified: true, badge: "Pro" },
  { name: "TechVault Labs", avatar: "TV", specialty: "Workstation & Rendering", rating: 5.0, builds: 203, verified: true, badge: "Master" },
];

const BuilderShowcase = () => {
  return (
    <section className="py-16 relative">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: content */}
          <div>
            <div className="w-10 h-0.5 bg-primary mb-3" />
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Meet Our <span className="text-gradient">Top Builders</span>
            </h2>
            <p className="text-sm text-muted-foreground mb-8 max-w-md">
              Verified professionals with proven portfolios. Every builder is vetted for quality, reliability, and craftsmanship.
            </p>

            <div className="space-y-3">
              {builders.map((builder, i) => (
                <div
                  key={builder.name}
                  className="bg-card border border-border/40 rounded-lg p-4 flex items-center gap-4 hover:border-primary/40 transition-all cursor-pointer"
                  style={{ animation: `slideInLeft 0.5s ease-out ${i * 0.1}s both` }}
                >
                  <div className="w-11 h-11 rounded-md bg-primary/15 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                    {builder.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm truncate">{builder.name}</h3>
                      {builder.verified && <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground">{builder.specialty}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-primary fill-primary" />
                      <span className="text-sm font-bold">{builder.rating}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Award className="w-3 h-3 text-muted-foreground" />
                      <span className="text-[10px] text-muted-foreground">{builder.badge}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Link to="/builders">
              <Button variant="outline" className="mt-6 border-border/50 hover:border-primary/50 hover:text-primary gap-2">
                View All Builders <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Right: images */}
          <div className="relative hidden lg:block">
            <div className="rounded-lg overflow-hidden border border-border/30">
              <img src={setupImage} alt="Professional gaming setup" loading="lazy" width={1200} height={600}
                className="w-full h-72 object-cover" />
            </div>
            <div className="absolute -bottom-6 -left-6 w-56 rounded-lg overflow-hidden border-2 border-background shadow-xl">
              <img src={gpuImage} alt="High-end GPU" loading="lazy" width={800} height={600}
                className="w-full h-36 object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BuilderShowcase;
