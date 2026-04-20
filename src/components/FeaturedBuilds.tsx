import build1 from "@/assets/build-1.jpg";
import build2 from "@/assets/build-2.jpg";
import build3 from "@/assets/build-3.jpg";
import build4 from "@/assets/build-4.jpg";
import { Star, ShoppingCart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";

const builds = [
  { 
    id: "arctic-storm",
    image: build1, 
    title: "Arctic Storm", 
    builder: "NeonCraft", 
    price: "$3,200", 
    rating: 4.9, 
    specs: "RTX 4080 • i9-14900K • 64GB DDR5", 
    tag: "Gaming" 
  },
  { 
    id: "purple-haze",
    image: build2, 
    title: "Purple Haze", 
    builder: "PixelForge", 
    price: "$2,800", 
    rating: 4.8, 
    specs: "RTX 4070 Ti • R9 7900X • 32GB DDR5", 
    tag: "Compact" 
  },
  { 
    id: "deep-blue",
    image: build3, 
    title: "Deep Blue", 
    builder: "TechVault", 
    price: "$5,500", 
    rating: 5.0, 
    specs: "RTX 5090 • i9-14900KS • 128GB DDR5", 
    tag: "Workstation" 
  },
  { 
    id: "frost-byte",
    image: build4, 
    title: "Frost Byte", 
    builder: "CoolTech", 
    price: "$2,400", 
    rating: 4.7, 
    specs: "RTX 4070 • i7-14700K • 32GB DDR5", 
    tag: "Gaming" 
  },
];

const FeaturedBuilds = () => {
  return (
    <section className="py-16" aria-labelledby="featured-builds-heading">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <header className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <div className="w-10 h-0.5 bg-primary mb-3" aria-hidden="true" />
            <h2 id="featured-builds-heading" className="h2">
              Trending <span className="text-gradient">Custom Builds</span>
            </h2>
            <p className="body-small text-foreground/60 mt-2 max-w-2xl">
              Explore stunning builds crafted by our verified expert builders. Each build is fully tested and benchmarked.
            </p>
          </div>
          <Button 
            variant="outline" 
            asChild
            className="hidden md:inline-flex border-border hover:border-primary/50 hover:text-primary focus-ring"
          >
            <Link to="/builds">
              View All Builds
              <ArrowRight className="ml-2 w-4 h-4" aria-hidden="true" />
            </Link>
          </Button>
        </header>

        {/* Build cards grid - 4 columns on lg, 2 on sm */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5" role="list" aria-label="Featured custom PC builds">
          {builds.map((build, i) => (
            <article
              key={build.id}
              className="interactive-card group"
              style={{ animation: `fadeInUp 0.5s ease-out ${i * 0.1}s both` }}
              role="listitem"
            >
              {/* Image container */}
              <div className="relative overflow-hidden bg-secondary/5 aspect-[4/3]">
                <img
                  src={build.image}
                  alt={`${build.title} - ${build.specs} custom PC build by ${build.builder}`}
                  loading="lazy"
                  width={800}
                  height={600}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <Badge 
                  className="absolute top-3 left-3 bg-primary text-primary-foreground border-0 text-xs font-medium"
                >
                  {build.tag}
                </Badge>
              </div>

              {/* Card content */}
              <div className="p-4 space-y-2">
                {/* Meta info */}
                <p className="text-xs text-foreground/50 uppercase tracking-wider font-medium">
                  {build.tag}
                </p>
                
                <h3 className="font-semibold text-base">
                  <Link to={`/builds/${build.id}`} className="hover:text-primary focus-ring rounded-sm">
                    {build.title}
                  </Link>
                </h3>
                
                <p className="text-sm text-foreground/60 font-mono">{build.specs}</p>
                
                {/* Rating */}
                <div className="flex items-center gap-1">
                  <div className="flex items-center" aria-label={`Rated ${build.rating} out of 5 stars`}>
                    <Star className="w-3.5 h-3.5 text-primary fill-primary" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-medium">{build.rating}</span>
                  <span className="text-sm text-foreground/50">• by {build.builder}</span>
                </div>
                
                {/* Price and action */}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xl font-bold text-primary">{build.price}</span>
                  <Button 
                    size="sm" 
                    asChild
                    className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90 focus-ring"
                  >
                    <Link to={`/builds/${build.id}`} aria-label={`View ${build.title} build details`}>
                      <ShoppingCart className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                      View Build
                    </Link>
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
        
        {/* Mobile view all link */}
        <div className="mt-6 text-center md:hidden">
          <Button variant="outline" asChild className="border-border hover:border-primary/50 focus-ring">
            <Link to="/builds">
              View All Builds
              <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedBuilds;
