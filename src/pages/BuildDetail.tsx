import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ArrowLeft, Heart, Share2, MessageSquare, Cpu, HardDrive, MemoryStick, Fan, Monitor, Zap, ChevronRight, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { getBuildById } from "@/lib/api";
import type { Build } from "@/lib/types";

const BuildDetail = () => {
  const { id } = useParams();
  const [build, setBuild] = useState<Build | null>(null);
  const [mainImage, setMainImage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBuild = async () => {
      if (!id) return;
      try {
        setError("");
        const data = await getBuildById(id);
        setBuild(data);
        setMainImage(data.gallery[0] || data.image);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load build");
      }
    };
    fetchBuild();
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-10">
          <p className="text-destructive">{error}</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!build) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-10">
          <p className="text-sm text-muted-foreground">Loading build...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Breadcrumb */}
      <div className="border-b border-border/30 bg-secondary/30">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link to="/builds" className="hover:text-primary">Builds</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">{build.title}</span>
          </div>
        </div>
      </div>

      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Gallery */}
            <div className="space-y-3">
              <div className="rounded-lg overflow-hidden border border-border/30 bg-secondary/20">
                <img src={mainImage} alt={`${build.title} Build`} className="w-full h-80 md:h-96 object-cover" />
              </div>
              <div className="grid grid-cols-4 gap-2">
                {build.gallery.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setMainImage(img)}
                    className={`rounded-lg overflow-hidden border-2 transition-all ${mainImage === img ? "border-primary" : "border-border/30 hover:border-primary/50"}`}
                  >
                    <img src={img} alt="" loading="lazy" className="w-full h-20 object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Details */}
            <div className="space-y-5">
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">{build.tag} Build</p>
                <h1 className="text-2xl md:text-3xl font-bold">{build.title}</h1>
                <p className="text-sm text-muted-foreground mt-1">by <Link to={`/builders/${build.builderId}`} className="text-primary hover:underline">{build.builderName}</Link></p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-primary fill-primary" />
                  ))}
                  <span className="text-xs text-muted-foreground ml-1">({build.reviewCount} reviews)</span>
                </div>
              </div>

              <div className="text-3xl font-bold text-primary">${build.price.toLocaleString()}</div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                {build.description}
              </p>

              {/* Specs */}
              <div className="bg-card border border-border/40 rounded-lg p-5 space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-primary">Specifications</h3>
                {[
                  { icon: Cpu, label: "CPU" },
                  { icon: Monitor, label: "GPU" },
                  { icon: MemoryStick, label: "RAM" },
                  { icon: HardDrive, label: "Storage" },
                  { icon: Fan, label: "Cooling" },
                  { icon: Zap, label: "PSU" },
                ].map((spec) => (
                  <div key={spec.label} className="flex items-center gap-3">
                    <spec.icon className="w-4 h-4 text-primary shrink-0" />
                    <span className="text-xs text-muted-foreground w-14">{spec.label}</span>
                    <span className="text-sm font-medium">{build.details[spec.label] || "N/A"}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <Link to="/request" className="flex-1">
                  <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 text-sm gap-2">
                    <ShoppingCart className="w-4 h-4" /> Request Similar Build
                  </Button>
                </Link>
                <Button variant="outline" className="border-border/50 h-12 px-4">
                  <Heart className="w-4 h-4" />
                </Button>
                <Button variant="outline" className="border-border/50 h-12 px-4">
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default BuildDetail;
