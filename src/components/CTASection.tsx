import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const CTASection = () => {
  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="bg-card border border-border/40 rounded-lg p-10 md:p-16 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />

          <div className="relative z-10 space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              Ready to Build Your
              <br />
              <span className="text-gradient">Perfect Rig?</span>
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Join thousands of gamers and creators who found their dream PC through RigForge.
            </p>
            {/* <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 group">
                Start Building Now
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button variant="outline" size="lg" className="text-base px-8 border-border/50 hover:border-primary/50 hover:text-primary">
                Become a Builder
              </Button>
            </div> */}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
