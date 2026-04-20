import { FileText, Users, Wrench, Truck } from "lucide-react";

const steps = [
  {
    icon: FileText,
    title: "Submit Your Build",
    description: "Tell us your budget, use case, and style preferences through our simple build request form.",
    num: "01",
  },
  {
    icon: Users,
    title: "Receive Proposals",
    description: "Expert builders review your request and submit detailed proposals with parts lists and pricing.",
    num: "02",
  },
  {
    icon: Wrench,
    title: "Watch It Build",
    description: "Track your build in real-time. Chat with your builder and get progress updates at every stage.",
    num: "03",
  },
  {
    icon: Truck,
    title: "Get Your Rig",
    description: "Your custom PC arrives fully tested, benchmarked, and ready to dominate from day one.",
    num: "04",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-16 bg-secondary/30 border-y border-border/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="w-10 h-0.5 bg-primary mx-auto mb-3" />
          <h2 className="text-2xl md:text-3xl font-bold">
            How <span className="text-gradient">It Works</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-4 gap-6 relative">
          {/* Connection line */}
          <div className="hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-px bg-border/50" />

          {steps.map((step, i) => (
            <div
              key={step.title}
              className="relative text-center group"
              style={{ animation: `fadeInUp 0.5s ease-out ${i * 0.12}s both` }}
            >
              <div className="w-14 h-14 mx-auto rounded-md bg-card border border-border/50 flex items-center justify-center mb-4 group-hover:border-primary/50 transition-colors">
                <step.icon className="w-6 h-6 text-primary" />
              </div>
              <span className="absolute -top-1 left-1/2 ml-6 text-[10px] font-bold text-primary bg-background px-1">{step.num}</span>
              <h3 className="text-sm font-bold mb-2">{step.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
