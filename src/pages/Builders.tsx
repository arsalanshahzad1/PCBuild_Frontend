import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Star, CheckCircle, Award, Search, MapPin, MessageSquare, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getBuilders } from "@/lib/api";
import type { Builder } from "@/lib/types";

const badgeColors: Record<string, string> = {
  Master: "bg-primary/20 text-primary border-primary/30",
  Elite: "bg-primary/15 text-primary border-primary/25",
  Pro: "bg-secondary text-foreground border-border/50",
  Rising: "bg-secondary text-muted-foreground border-border/50",
};

const Builders = () => {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [builders, setBuilders] = useState<Builder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBuilders = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getBuilders({ q: search, sort: sortBy });
        setBuilders(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load builders");
      } finally {
        setLoading(false);
      }
    };

    fetchBuilders();
  }, [search, sortBy]);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Breadcrumb */}
      <div className="border-b border-border/30 bg-secondary/30">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">Builders</span>
          </div>
        </div>
      </div>

      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <div className="w-10 h-0.5 bg-primary mb-3" />
            <h1 className="text-2xl md:text-3xl font-bold">
              Find Your <span className="text-gradient">Builder</span>
            </h1>
            <p className="text-sm text-muted-foreground mt-2">Verified professionals ready to bring your dream PC to life</p>
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col md:flex-row gap-3 mb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search builders..." className="pl-10 bg-card border-border/40" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="flex gap-2">
              {["rating", "builds", "price"].map((s) => (
                <button
                  key={s}
                  onClick={() => setSortBy(s)}
                  className={`px-3 py-1.5 rounded text-xs font-medium capitalize transition-all ${sortBy === s ? "bg-primary text-primary-foreground" : "bg-card border border-border/40 text-muted-foreground hover:text-foreground"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Builder Cards */}
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {builders.map((builder, i) => (
              <Link
                to={`/builders/${builder.id}`}
                key={builder.id}
                className="bg-card border border-border/40 rounded-lg overflow-hidden hover:border-primary/40 transition-all"
                style={{ animation: `fadeInUp 0.4s ease-out ${i * 0.08}s both` }}
              >
                {/* Portfolio preview */}
                <div className="grid grid-cols-3 h-28 gap-0.5">
                  {(builder.portfolio || []).slice(0, 3).map((item, j) => (
                    <img key={j} src={item.image} alt={item.title} loading="lazy" className="w-full h-full object-cover" />
                  ))}
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-md overflow-hidden border border-border/40 bg-primary/15 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                        {builder.profileImage ? (
                          <img src={builder.profileImage} alt={builder.name} className="w-full h-full object-cover" />
                        ) : (
                          builder.avatar
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-sm">{builder.name}</h3>
                          {builder.verified && <CheckCircle className="w-3.5 h-3.5 text-primary" />}
                        </div>
                        <p className="text-xs text-muted-foreground">{builder.specialty}</p>
                      </div>
                    </div>
                    <Badge className={`${badgeColors[builder.badge]} border text-[10px]`}>
                      {builder.badge}
                    </Badge>
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-2">{builder.bio}</p>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{builder.location}</span>
                    <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" />{builder.responseTime}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/30">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-primary fill-primary" />
                        <span className="font-bold text-sm">{builder.rating}</span>
                        <span className="text-[10px] text-muted-foreground">({builder.reviews})</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{builder.builds} builds</span>
                    </div>
                    <span className="text-xs font-semibold text-primary">From ${builder.startingAt.toLocaleString()}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {loading && <p className="text-sm text-muted-foreground mt-4">Loading builders...</p>}
          {error && <p className="text-sm text-destructive mt-4">{error}</p>}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Builders;
