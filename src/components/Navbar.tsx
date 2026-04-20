import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, Cpu, Search, ShoppingCart, User, Phone, Mail, LayoutDashboard, Settings, Package, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clearSession, getCurrentUser, getRefreshToken } from "@/lib/auth";
import { signout } from "@/lib/api";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const normalizedRole = String(currentUser?.role || "").toLowerCase();
  const canStartBuild = !currentUser || normalizedRole === "buyer";

  // Get dashboard link and label based on role
  const getDashboardInfo = () => {
    if (!currentUser) return null;
    if (normalizedRole === "admin") {
      return { link: "/dashboard/admin", label: "Admin Dashboard", icon: Settings };
    }
    if (normalizedRole === "builder") {
      return { link: "/dashboard/builder", label: "Builder Dashboard", icon: Package };
    }
    return { link: "/dashboard/buyer", label: "My Dashboard", icon: LayoutDashboard };
  };

  const dashboardInfo = getDashboardInfo();

  const handleLogout = async () => {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) {
        await signout(refreshToken);
      }
    } catch (_err) {
      // best effort logout
    } finally {
      clearSession();
      navigate("/login");
      window.location.reload(); // Force reload to clear state
    }
  };

  const navLinks = [
    { label: "Builders", href: "/builders" },
    { label: "Marketplace", href: "/marketplace" },
    { label: "How It Works", href: "/#how-it-works" },
    ...(canStartBuild ? [{ label: "Request Build", href: "/request" }] : []),
    // Add dashboard link for logged-in users
    ...(dashboardInfo ? [{ label: dashboardInfo.label, href: dashboardInfo.link, isDashboard: true }] : []),
  ];

  return (
    <>
      {/* Top bar - Consistent spacing (py-1 = 4px, text-xs) */}
      <div className="hidden md:block bg-secondary text-secondary-foreground py-1">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <span className="text-xs font-medium tracking-wide">
            Build your dream PC — Expert builders ready
          </span>
          <div className="flex items-center gap-4">
            <a 
              href="tel:+18887443673" 
              className="flex items-center gap-1.5 text-xs hover:opacity-80 transition-opacity focus-ring rounded-sm"
              aria-label="Call RigForge"
            >
              <Phone className="w-3 h-3" aria-hidden="true" />
              <span>+1 (888) RIGFORGE</span>
            </a>
            <a 
              href="mailto:support@rigforge.com" 
              className="flex items-center gap-1.5 text-xs hover:opacity-80 transition-opacity focus-ring rounded-sm"
              aria-label="Email RigForge support"
            >
              <Mail className="w-3 h-3" aria-hidden="true" />
              <span>support@rigforge.com</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main navigation - Sticky with backdrop blur */}
      <nav className="sticky top-0 z-50 bg-surface/95 backdrop-blur-md border-b border-border" role="navigation" aria-label="Main navigation">
        <div className="container mx-auto px-4">
          {/* Primary row - Height 16 (64px) */}
          <div className="h-16 flex items-center justify-between gap-4">
            {/* Logo - Interactive with focus state */}
            <Link 
              to="/" 
              className="flex items-center gap-2 shrink-0 focus-ring rounded-md"
              aria-label="RigForge Home"
            >
              <div 
                className="w-9 h-9 rounded-md bg-primary flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
                aria-hidden="true"
              >
                <Cpu className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-gradient">RigForge</span>
            </Link>

            {/* Search - Desktop with proper focus states */}
            <div className="hidden md:flex flex-1 max-w-xl mx-8">
              <div className="relative w-full" role="search">
                <label htmlFor="desktop-search" className="sr-only">Search builds, builders, or components</label>
                <Input
                  id="desktop-search"
                  type="search"
                  placeholder="Search builds, builders, components..."
                  className="bg-secondary/5 border-border pl-4 pr-12 h-10 focus-ring"
                />
                <Button
                  type="submit"
                  size="icon"
                  className="absolute right-0 top-0 h-10 w-10 rounded-l-none bg-primary text-primary-foreground hover:bg-primary/90 focus-ring"
                  aria-label="Submit search"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Desktop actions - Proper button hierarchy */}
            <div className="hidden md:flex items-center gap-2">
              {currentUser ? (
                <>
                  {/* Dashboard Button - Shows based on role */}
                  {dashboardInfo && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      asChild
                      className="gap-1.5 text-primary hover:text-primary/80 focus-ring"
                    >
                      <Link to={dashboardInfo.link}>
                        <dashboardInfo.icon className="w-4 h-4" aria-hidden="true" />
                        <span>{dashboardInfo.label}</span>
                      </Link>
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="gap-1.5 text-foreground/70 hover:text-foreground focus-ring"
                  >
                    <User className="w-4 h-4" aria-hidden="true" />
                    <span>Logout</span>
                  </Button>
                </>
              ) : (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  asChild
                  className="gap-1.5 text-foreground/70 hover:text-foreground focus-ring"
                >
                  <Link to="/login" aria-label="Sign in to your account">
                    <User className="w-4 h-4" aria-hidden="true" />
                    <span>Account</span>
                  </Link>
                </Button>
              )}
              {canStartBuild ? (
                <Button
                  size="sm"
                  asChild
                  className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5 focus-ring"
                >
                  <Link to="/request" aria-label="Start a new build request">
                    <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                    <span>Start Build</span>
                  </Link>
                </Button>
              ) : null}
            </div>

            {/* Mobile menu toggle - Accessible button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden focus-ring"
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>

          {/* Desktop navigation links - Consistent spacing (py-2 = 8px, px-4 = 16px) */}
          <div className="hidden md:flex items-center gap-1 py-2 border-t border-border" aria-label="Main navigation links">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className={`px-4 py-2 text-sm font-medium transition-colors focus-ring rounded-md ${
                  link.isDashboard 
                    ? "text-primary bg-primary/10 hover:bg-primary/20" 
                    : "text-foreground/70 hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Mobile menu - Proper spacing and accessibility */}
        {isOpen && (
          <div 
            id="mobile-menu"
            className="md:hidden border-t border-border p-4 space-y-3 bg-surface"
            role="navigation"
            aria-label="Mobile navigation"
          >
            <div className="relative" role="search">
              <label htmlFor="mobile-search" className="sr-only">Search</label>
              <Input 
                id="mobile-search"
                type="search"
                placeholder="Search..." 
                className="bg-secondary/5 border-border pl-4 pr-10 focus-ring" 
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" aria-hidden="true" />
            </div>
            
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className={`block text-sm font-medium py-2 px-2 rounded-md transition-colors focus-ring ${
                    link.isDashboard
                      ? "text-primary bg-primary/10 hover:bg-primary/20"
                      : "text-foreground/70 hover:text-primary hover:bg-secondary/5"
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  <div className="flex items-center gap-2">
                    {link.isDashboard && dashboardInfo && <dashboardInfo.icon className="w-4 h-4" />}
                    {link.label}
                  </div>
                </Link>
              ))}
            </div>
            
            <div className="flex gap-2 pt-3 border-t border-border">
              {currentUser ? (
                <>
                  <Button variant="outline" size="sm" className="flex-1 focus-ring" onClick={handleLogout}>
                    Logout
                  </Button>
                  {canStartBuild && (
                    <Button size="sm" asChild className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 focus-ring">
                      <Link to="/request" onClick={() => setIsOpen(false)}>Start Build</Link>
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <Button variant="outline" size="sm" asChild className="flex-1 focus-ring">
                    <Link to="/login" onClick={() => setIsOpen(false)}>Sign In</Link>
                  </Button>
                  <Button size="sm" asChild className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 focus-ring">
                    <Link to="/login?signup=true" onClick={() => setIsOpen(false)}>Sign Up</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;



// import { useState } from "react";
// import { Link } from "react-router-dom";
// import { Menu, X, Cpu, Search, ShoppingCart, User, Phone, Mail } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { clearSession, getCurrentUser, getRefreshToken } from "@/lib/auth";
// import { signout } from "@/lib/api";

// const Navbar = () => {
//   const [isOpen, setIsOpen] = useState(false);
//   const currentUser = getCurrentUser();
//   const normalizedRole = String(currentUser?.role || "").toLowerCase();
//   const canStartBuild = !currentUser || normalizedRole === "buyer";

//   const handleLogout = async () => {
//     const refreshToken = getRefreshToken();
//     try {
//       if (refreshToken) {
//         await signout(refreshToken);
//       }
//     } catch (_err) {
//       // best effort logout
//     } finally {
//       clearSession();
//       window.location.href = "/login";
//     }
//   };

//   const navLinks = [
//     // { label: "Builds", href: "/builds" },
//     { label: "Builders", href: "/builders" },
//     { label: "Marketplace", href: "/marketplace" },
//     { label: "How It Works", href: "/#how-it-works" },
//     ...(canStartBuild ? [{ label: "Request Build", href: "/request" }] : []),
//   ];

//   return (
//     <>
//       {/* Top bar - Consistent spacing (py-1 = 4px, text-xs) */}
//       <div className="hidden md:block bg-secondary text-secondary-foreground py-1">
//         <div className="container mx-auto px-4 flex items-center justify-between">
//           <span className="text-xs font-medium tracking-wide">
//             Build your dream PC — Expert builders ready
//           </span>
//           <div className="flex items-center gap-4">
//             <a 
//               href="tel:+18887443673" 
//               className="flex items-center gap-1.5 text-xs hover:opacity-80 transition-opacity focus-ring rounded-sm"
//               aria-label="Call RigForge"
//             >
//               <Phone className="w-3 h-3" aria-hidden="true" />
//               <span>+1 (888) RIGFORGE</span>
//             </a>
//             <a 
//               href="mailto:support@rigforge.com" 
//               className="flex items-center gap-1.5 text-xs hover:opacity-80 transition-opacity focus-ring rounded-sm"
//               aria-label="Email RigForge support"
//             >
//               <Mail className="w-3 h-3" aria-hidden="true" />
//               <span>support@rigforge.com</span>
//             </a>
//           </div>
//         </div>
//       </div>

//       {/* Main navigation - Sticky with backdrop blur */}
//       <nav className="sticky top-0 z-50 bg-surface/95 backdrop-blur-md border-b border-border" role="navigation" aria-label="Main navigation">
//         <div className="container mx-auto px-4">
//           {/* Primary row - Height 16 (64px) */}
//           <div className="h-16 flex items-center justify-between gap-4">
//             {/* Logo - Interactive with focus state */}
//             <Link 
//               to="/" 
//               className="flex items-center gap-2 shrink-0 focus-ring rounded-md"
//               aria-label="RigForge Home"
//             >
//               <div 
//                 className="w-9 h-9 rounded-md bg-primary flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
//                 aria-hidden="true"
//               >
//                 <Cpu className="w-5 h-5 text-primary-foreground" />
//               </div>
//               <span className="text-xl font-bold text-gradient">RigForge</span>
//             </Link>

//             {/* Search - Desktop with proper focus states */}
//             <div className="hidden md:flex flex-1 max-w-xl mx-8">
//               <div className="relative w-full" role="search">
//                 <label htmlFor="desktop-search" className="sr-only">Search builds, builders, or components</label>
//                 <Input
//                   id="desktop-search"
//                   type="search"
//                   placeholder="Search builds, builders, components..."
//                   className="bg-secondary/5 border-border pl-4 pr-12 h-10 focus-ring"
//                 />
//                 <Button
//                   type="submit"
//                   size="icon"
//                   className="absolute right-0 top-0 h-10 w-10 rounded-l-none bg-primary text-primary-foreground hover:bg-primary/90 focus-ring"
//                   aria-label="Submit search"
//                 >
//                   <Search className="w-4 h-4" aria-hidden="true" />
//                 </Button>
//               </div>
//             </div>

//             {/* Desktop actions - Proper button hierarchy */}
//             <div className="hidden md:flex items-center gap-2">
//               {currentUser ? (
//                 <Button
//                   variant="ghost"
//                   size="sm"
//                   onClick={handleLogout}
//                   className="gap-1.5 text-foreground/70 hover:text-foreground focus-ring"
//                 >
//                   <User className="w-4 h-4" aria-hidden="true" />
//                   <span>Logout</span>
//                 </Button>
//               ) : (
//                 <Button 
//                   variant="ghost" 
//                   size="sm" 
//                   asChild
//                   className="gap-1.5 text-foreground/70 hover:text-foreground focus-ring"
//                 >
//                   <Link to="/login" aria-label="Sign in to your account">
//                     <User className="w-4 h-4" aria-hidden="true" />
//                     <span>Account</span>
//                   </Link>
//                 </Button>
//               )}
//               {canStartBuild ? (
//                 <Button
//                   size="sm"
//                   asChild
//                   className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5 focus-ring"
//                 >
//                   <Link to="/request" aria-label="Start a new build request">
//                     <ShoppingCart className="w-4 h-4" aria-hidden="true" />
//                     <span>Start Build</span>
//                   </Link>
//                 </Button>
//               ) : null}
//             </div>

//             {/* Mobile menu toggle - Accessible button */}
//             <Button
//               variant="ghost"
//               size="icon"
//               className="md:hidden focus-ring"
//               onClick={() => setIsOpen(!isOpen)}
//               aria-expanded={isOpen}
//               aria-controls="mobile-menu"
//               aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
//             >
//               {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
//             </Button>
//           </div>

//           {/* Desktop navigation links - Consistent spacing (py-2 = 8px, px-4 = 16px) */}
//           <nav className="hidden md:flex items-center gap-1 py-2 border-t border-border" aria-label="Main navigation links">
//             {navLinks.map((link) => (
//               <Link
//                 key={link.label}
//                 to={link.href}
//                 className="px-4 py-2 text-sm font-medium text-foreground/70 hover:text-primary transition-colors focus-ring rounded-md"
//               >
//                 {link.label}
//               </Link>
//             ))}
//           </nav>
//         </div>

//         {/* Mobile menu - Proper spacing and accessibility */}
//         {isOpen && (
//           <div 
//             id="mobile-menu"
//             className="md:hidden border-t border-border p-4 space-y-3 bg-surface"
//             role="navigation"
//             aria-label="Mobile navigation"
//           >
//             <div className="relative" role="search">
//               <label htmlFor="mobile-search" className="sr-only">Search</label>
//               <Input 
//                 id="mobile-search"
//                 type="search"
//                 placeholder="Search..." 
//                 className="bg-secondary/5 border-border pl-4 pr-10 focus-ring" 
//               />
//               <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" aria-hidden="true" />
//             </div>
            
//             <div className="space-y-1">
//               {navLinks.map((link) => (
//                 <Link
//                   key={link.label}
//                   to={link.href}
//                   className="block text-sm font-medium py-2 px-2 text-foreground/70 hover:text-primary hover:bg-secondary/5 rounded-md transition-colors focus-ring"
//                   onClick={() => setIsOpen(false)}
//                 >
//                   {link.label}
//                 </Link>
//               ))}
//             </div>
            
//             <div className="flex gap-2 pt-3 border-t border-border">
//               {currentUser ? (
//                 <Button variant="outline" size="sm" className="flex-1 focus-ring" onClick={handleLogout}>
//                   Logout
//                 </Button>
//               ) : (
//                 <Button variant="outline" size="sm" asChild className="flex-1 focus-ring">
//                   <Link to="/login" onClick={() => setIsOpen(false)}>Account</Link>
//                 </Button>
//               )}
//               {canStartBuild ? (
//                 <Button size="sm" asChild className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 focus-ring">
//                   <Link to="/request" onClick={() => setIsOpen(false)}>Start Build</Link>
//                 </Button>
//               ) : null}
//             </div>
//           </div>
//         )}
//       </nav>
//     </>
//   );
// };

// export default Navbar;
