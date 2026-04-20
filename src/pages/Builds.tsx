import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Star, Heart, Filter, ChevronRight, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getBuilds } from "@/lib/api";
import type { Build } from "@/lib/types";

const tags = ["All", "Gaming", "Compact", "Workstation", "Water Cooled", "RGB", "Silent"];

const categories = [
  { name: "Gaming PCs", count: 45 },
  { name: "Workstations", count: 23 },
  { name: "Compact Builds", count: 18 },
  { name: "Water Cooled", count: 12 },
  { name: "RGB Builds", count: 31 },
  { name: "Silent PCs", count: 8 },
  { name: "Budget Builds", count: 15 },
  { name: "Streaming Rigs", count: 20 },
];

const Builds = () => {
  const [activeTag, setActiveTag] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [likedBuilds, setLikedBuilds] = useState<number[]>([]);
  const [sortBy, setSortBy] = useState("popularity");
  const [builds, setBuilds] = useState<Build[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBuilds = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getBuilds({
          q: searchQuery,
          tag: activeTag,
          sort: sortBy,
        });
        setBuilds(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load builds");
      } finally {
        setLoading(false);
      }
    };

    fetchBuilds();
  }, [searchQuery, activeTag, sortBy]);

  const toggleLike = (id: number) => {
    setLikedBuilds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Breadcrumb */}
      <div className="border-b border-border/30 bg-secondary/30">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">Custom Builds</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Showing {builds.length} results</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs bg-card border border-border/50 rounded px-2 py-1 text-foreground"
            >
              <option value="popularity">Sort by popularity</option>
              <option value="latest">Sort by latest</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
          </div>
        </div>
      </div>

      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-[260px_1fr] gap-8">
            {/* Sidebar */}
            <aside className="space-y-6">
          

        
            </aside>

            {/* Main content */}
            <div>
              <div className="flex flex-col md:flex-row gap-3 mb-4">
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search builds, specs, or builder..."
                  className="bg-card border-border/40"
                />
                <Button
                  variant="outline"
                  className="border-border/40"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveTag("All");
                    setSortBy("popularity");
                  }}
                >
                  Reset Filters
                </Button>
              </div>
              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-6">
                {tags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setActiveTag(tag)}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                      activeTag === tag
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-border/40 text-muted-foreground hover:text-foreground hover:border-primary/40"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* Grid */}
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {builds.map((build, i) => (
                  <Link
                    to={`/builds/${build.id}`}
                    key={build.id}
                    className="product-card group"
                    style={{ animation: `fadeInUp 0.4s ease-out ${i * 0.06}s both` }}
                  >
                    <div className="relative overflow-hidden bg-secondary/30">
                      <img
                        src={build.image}
                        alt={`${build.title} custom PC build`}
                        loading="lazy"
                        width={800}
                        height={800}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground border-0 text-[10px]">
                        {build.tag}
                      </Badge>
                      <button
                        onClick={(e) => { e.preventDefault(); toggleLike(build.id); }}
                        className="absolute top-3 right-3 w-7 h-7 bg-card/80 rounded flex items-center justify-center hover:scale-110 transition-transform"
                      >
                        <Heart className={`w-3.5 h-3.5 ${likedBuilds.includes(build.id) ? "text-destructive fill-destructive" : "text-muted-foreground"}`} />
                      </button>
                    </div>
                    <div className="p-4 space-y-2">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{build.tag}</p>
                      <h3 className="font-semibold text-sm">{build.title}</h3>
                      <p className="text-xs text-muted-foreground">{build.specs}</p>
                      <p className="text-xs text-muted-foreground">by {build.builderName}</p>
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-lg font-bold text-primary">${build.price.toLocaleString()}</span>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-primary fill-primary" />
                          <span className="text-xs font-medium">{build.rating}</span>
                        </div>
                      </div>
                      <Button className="w-full h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90 mt-1">
                        <ShoppingCart className="w-3 h-3 mr-1" /> View Build
                      </Button>
                    </div>
                  </Link>
                ))}
              </div>

              {loading && <p className="text-sm text-muted-foreground">Loading builds...</p>}
              {error && <p className="text-sm text-destructive">{error}</p>}
              {!loading && !error && builds.length === 0 && (
                <div className="text-center py-20">
                  <Filter className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No builds match your filters</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Builds;
