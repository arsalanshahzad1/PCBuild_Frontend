import { Star, Quote } from "lucide-react";

const testimonials = [
  { name: "Alex Chen", role: "Pro Gamer", text: "RigForge connected me with a builder who understood exactly what I needed. My custom rig handles 4K 144fps like a dream.", rating: 5, avatar: "AC" },
  { name: "Sarah Kim", role: "3D Artist", text: "The proposal system is genius. I compared three builders side by side and chose the one with the best value. My render times dropped by 60%.", rating: 5, avatar: "SK" },
  { name: "Marcus Johnson", role: "Streamer", text: "From request to delivery in 10 days. The real-time tracking kept me excited every step of the way. Absolutely phenomenal service.", rating: 5, avatar: "MJ" },
];

const Testimonials = () => {
  return (
    <section className="py-16 bg-secondary/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <div className="w-10 h-0.5 bg-primary mx-auto mb-3" />
          <h2 className="text-2xl md:text-3xl font-bold">
            What Our <span className="text-gradient">Users Say</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <div
              key={t.name}
              className="bg-card border border-border/40 rounded-lg p-6 hover:border-primary/30 transition-all"
              style={{ animation: `fadeInUp 0.5s ease-out ${i * 0.12}s both` }}
            >
              <Quote className="w-6 h-6 text-primary/30 mb-3" />
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{t.text}</p>
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="w-3.5 h-3.5 text-primary fill-primary" />
                ))}
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-border/30">
                <div className="w-9 h-9 rounded-md bg-primary/15 flex items-center justify-center text-primary font-bold text-xs">
                  {t.avatar}
                </div>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-[10px] text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
