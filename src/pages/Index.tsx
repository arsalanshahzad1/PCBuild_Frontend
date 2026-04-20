import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import StatsBar from "@/components/StatsBar";
// import FeaturedBuilds from "@/components/FeaturedBuilds";
import HowItWorks from "@/components/HowItWorks";
import BuilderShowcase from "@/components/BuilderShowcase";
import Testimonials from "@/components/Testimonials";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <StatsBar />
      {/* <FeaturedBuilds /> */}
      <HowItWorks />
      <BuilderShowcase />
      <Testimonials />
      <CTASection />
      <Footer />
    </div>
  );
};

export default Index;
