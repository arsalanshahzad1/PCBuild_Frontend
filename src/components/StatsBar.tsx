const stats = [
  { value: "2,500+", label: "Builds Completed" },
  { value: "350+", label: "Expert Builders" },
  { value: "4.9", label: "Average Rating" },
  { value: "$2.5M+", label: "In Secure Payments" },
];

const StatsBar = () => {
  return (
    <section className="py-12 border-b border-border/30">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wide">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsBar;
