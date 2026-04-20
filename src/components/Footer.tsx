import { Cpu } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  const links = {
    Platform: ["How It Works", "Browse Builders", "Build Request", "Pricing"],
    Builders: ["Apply as Builder", "Builder Dashboard", "Guidelines", "Support"],
    Company: ["About Us", "Careers", "Blog", "Contact"],
    Legal: ["Privacy Policy", "Terms of Service", "Cookie Policy"],
  };

  return (
    <footer className="border-t border-border/30 bg-card/50 py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-5 gap-10">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
                <Cpu className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold text-gradient">RigForge</span>
            </Link>
            <p className="text-xs text-muted-foreground leading-relaxed">
              The premium marketplace for custom PC builds.
            </p>
          </div>

          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 className="font-semibold text-xs uppercase tracking-wider mb-3 text-primary">{category}</h4>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item}>
                    <a href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-border/30 mt-10 pt-6 text-center text-xs text-muted-foreground">
          © 2026 RigForge. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
