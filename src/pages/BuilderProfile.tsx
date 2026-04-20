import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Star, CheckCircle, Award, MapPin, MessageSquare, Clock, Shield, ArrowLeft, ThumbsUp, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createBuildRequest, getBuilderById, sendMessage } from "@/lib/api";
import type { Builder } from "@/lib/types";
import { getCurrentUser } from "@/lib/auth";

const BuilderProfile = () => {
  const { id } = useParams();
  const [builder, setBuilder] = useState<Builder | null>(null);
  const [error, setError] = useState("");
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [quoteMessage, setQuoteMessage] = useState("");
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [quoteForm, setQuoteForm] = useState({
    useCase: "",
    style: "",
    budgetMin: "",
    budgetMax: "",
    notes: "",
  });

  useEffect(() => {
    const fetchBuilder = async () => {
      if (!id) return;
      try {
        setError("");
        const data = await getBuilderById(id);
        setBuilder(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load builder");
      }
    };
    fetchBuilder();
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

  if (!builder) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-10">
          <p className="text-sm text-muted-foreground">Loading builder profile...</p>
        </div>
        <Footer />
      </div>
    );
  }

  const handleRequestQuote = async () => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "buyer") {
      setQuoteMessage("Please login as a buyer to request a quote.");
      return;
    }

    const budgetMin = Number(quoteForm.budgetMin);
    const budgetMax = Number(quoteForm.budgetMax);
    if (!quoteForm.useCase || !quoteForm.style || !budgetMin || !budgetMax) {
      setQuoteMessage("Use case, style, and budget range are required.");
      return;
    }

    if (budgetMin > budgetMax) {
      setQuoteMessage("Minimum budget cannot be greater than maximum budget.");
      return;
    }

    try {
      setSubmittingQuote(true);
      setQuoteMessage("");

      const formData = new FormData();
      formData.append("useCase", quoteForm.useCase.trim());
      formData.append("style", quoteForm.style.trim());
      formData.append("budgetMin", String(budgetMin));
      formData.append("budgetMax", String(budgetMax));
      formData.append("currency", "PKR");
      formData.append("name", currentUser.username);
      formData.append("email", currentUser.email);
      formData.append(
        "notes",
        `Requested specifically for builder ${builder.name} (${builder.id}). ${quoteForm.notes.trim()}`
      );

      await createBuildRequest(formData);
      await sendMessage({
        fromId: currentUser._id,
        toId: builder.id,
        fromName: currentUser.username,
        toName: builder.name,
        text: `New quote request: ${quoteForm.useCase} build, budget ${budgetMin}-${budgetMax}. ${quoteForm.notes.trim()}`,
      });

      setQuoteMessage("Quote request sent successfully.");
      setQuoteForm({ useCase: "", style: "", budgetMin: "", budgetMax: "", notes: "" });
      setShowQuoteForm(false);
    } catch (err) {
      setQuoteMessage(err instanceof Error ? err.message : "Failed to send request.");
    } finally {
      setSubmittingQuote(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Breadcrumb */}
      <div className="border-b border-border/30 bg-secondary/30">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link to="/builders" className="hover:text-primary">Builders</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">{builder.name}</span>
          </div>
        </div>
      </div>

      <section className="py-8">
        <div className="container mx-auto px-4">
          {/* Profile Header */}
          <div className="bg-card border border-border/40 rounded-lg p-6 mb-6">
            <div className="flex flex-col md:flex-row gap-5 items-start">
              <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 border border-border/30">
                <img src={builder.profileImage || "/uploads/user-placeholder.png"} alt={builder.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold">{builder.name}</h1>
                  {builder.verified && <CheckCircle className="w-4 h-4 text-primary" />}
                  <Badge className="bg-primary/15 text-primary border-primary/25 border text-[10px]">
                    <Award className="w-3 h-3 mr-1" />{builder.badge}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground max-w-2xl">{builder.bio}</p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{builder.location}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />Responds {builder.responseTime}</span>
                  <span className="flex items-center gap-1"><Shield className="w-3 h-3" />Joined {builder.joined}</span>
                  {builder.experienceYears ? <span>{builder.experienceYears}+ years experience</span> : null}
                </div>
                {(builder.languages?.length || builder.services?.length) ? (
                  <div className="flex flex-wrap gap-2">
                    {(builder.languages || []).map((item) => (
                      <Badge key={`lang-${item}`} variant="secondary" className="text-[10px]">
                        {item}
                      </Badge>
                    ))}
                    {(builder.services || []).map((item) => (
                      <Badge key={`service-${item}`} className="bg-primary/10 text-primary border-primary/20 border text-[10px]">
                        {item}
                      </Badge>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                <Button
                  className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 text-sm"
                  onClick={() => setShowQuoteForm(true)}
                >
                  <MessageSquare className="w-4 h-4" />Contact Builder
                </Button>
                <Button
                  variant="outline"
                  className="border-border/50 text-sm"
                  onClick={() => setShowQuoteForm(true)}
                >
                  Request Quote
                </Button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6 pt-6 border-t border-border/30">
              {[
                { label: "Rating", value: `${builder.rating}★` },
                { label: "Reviews", value: builder.reviews },
                { label: "Builds", value: builder.builds },
                { label: "Completion", value: builder.stats.completionRate },
                { label: "Avg Delivery", value: builder.stats.avgDelivery },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-xl font-bold text-primary">{s.value}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {showQuoteForm && (
              <div className="mt-5 pt-5 border-t border-border/30 space-y-3">
                <p className="text-sm font-semibold text-primary">Contact builder & request quote</p>
                <div className="grid md:grid-cols-2 gap-3">
                  <Input
                    value={quoteForm.useCase}
                    onChange={(e) => setQuoteForm((prev) => ({ ...prev, useCase: e.target.value }))}
                    placeholder="Use case (gaming, streaming, workstation)"
                    className="text-xs"
                  />
                  <Input
                    value={quoteForm.style}
                    onChange={(e) => setQuoteForm((prev) => ({ ...prev, style: e.target.value }))}
                    placeholder="Style (minimal, rgb, compact)"
                    className="text-xs"
                  />
                  <Input
                    type="number"
                    value={quoteForm.budgetMin}
                    onChange={(e) => setQuoteForm((prev) => ({ ...prev, budgetMin: e.target.value }))}
                    placeholder="Budget min"
                    className="text-xs"
                  />
                  <Input
                    type="number"
                    value={quoteForm.budgetMax}
                    onChange={(e) => setQuoteForm((prev) => ({ ...prev, budgetMax: e.target.value }))}
                    placeholder="Budget max"
                    className="text-xs"
                  />
                </div>
                <Textarea
                  value={quoteForm.notes}
                  onChange={(e) => setQuoteForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Share your preferred parts, timeline, and special requirements"
                  className="min-h-[90px] text-xs"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleRequestQuote}
                    disabled={submittingQuote}
                    className="text-xs"
                  >
                    {submittingQuote ? "Sending..." : "Send Request"}
                  </Button>
                  <Button
                    variant="outline"
                    className="text-xs"
                    onClick={() => setShowQuoteForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
                {quoteMessage && <p className="text-xs text-muted-foreground">{quoteMessage}</p>}
              </div>
            )}
          </div>

          {/* Tabs */}
          <Tabs defaultValue="portfolio" className="space-y-5">
            <TabsList className="bg-card border border-border/40">
              <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
              <TabsTrigger value="reviews">Reviews ({builder.reviews})</TabsTrigger>
              <TabsTrigger value="services">Services & Pricing</TabsTrigger>
            </TabsList>

            <TabsContent value="portfolio">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(builder.portfolio || []).map((item, i: number) => (
                  <div key={i} className="rounded-lg overflow-hidden group cursor-pointer border border-border/30" style={{ animation: `scaleIn 0.4s ease-out ${i * 0.06}s both` }}>
                    <img src={item.image} alt={item.title} loading="lazy"
                      className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="reviews">
              <div className="space-y-3">
                {builder.reviewsList.map((r, i: number) => (
                  <div key={i} className="bg-card border border-border/40 rounded-lg p-5" style={{ animation: `fadeInUp 0.4s ease-out ${i * 0.08}s both` }}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-md bg-secondary flex items-center justify-center text-sm font-bold">{r.user[0]}</div>
                        <div>
                          <p className="font-semibold text-sm">{r.user}</p>
                          <p className="text-[10px] text-muted-foreground">{r.date}</p>
                        </div>
                      </div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: r.rating }).map((_, j) => (
                          <Star key={j} className="w-3.5 h-3.5 text-primary fill-primary" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{r.text}</p>
                    <button className="flex items-center gap-1 mt-2 text-[10px] text-muted-foreground hover:text-foreground">
                      <ThumbsUp className="w-3 h-3" /> Helpful
                    </button>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="services">
              <div className="grid md:grid-cols-3 gap-5">
                {[
                  { tier: "Essential", price: "$1,500 - $2,500", features: ["Air-cooled builds", "Standard components", "Basic cable management", "7-day delivery", "30-day warranty"] },
                  { tier: "Premium", price: "$2,500 - $4,500", features: ["AIO liquid cooling", "Premium components", "Custom cable management", "10-day delivery", "1-year warranty", "RGB customization"], highlight: true },
                  { tier: "Ultimate", price: "$4,500+", features: ["Custom loop water cooling", "Top-tier components", "Hardline tubing", "14-day delivery", "2-year warranty", "Full RGB ecosystem", "Overclocking included"] },
                ].map((tier) => (
                  <div key={tier.tier} className={`bg-card border rounded-lg p-5 space-y-4 ${tier.highlight ? "border-primary glow-subtle" : "border-border/40"}`}>
                    <h3 className="text-lg font-bold">{tier.tier}</h3>
                    <p className="text-xl font-bold text-primary">{tier.price}</p>
                    <ul className="space-y-2">
                      {tier.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0" />{f}
                        </li>
                      ))}
                    </ul>
                    <Button className={`w-full text-sm ${tier.highlight ? "bg-primary text-primary-foreground hover:bg-primary/90" : ""}`} variant={tier.highlight ? "default" : "outline"}>
                      Get Started
                    </Button>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default BuilderProfile;
