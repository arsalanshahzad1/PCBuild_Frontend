import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft, ArrowRight, Check, Monitor, Palette, DollarSign, 
  Send, ChevronRight, Upload, X, Clock, MapPin, 
  AlertCircle, Cpu, HardDrive, MemoryStick, Layout, Fan, 
  Shield, Eye, TrendingUp, User, Mail
} from "lucide-react";
import { createBuildRequest } from "@/lib/api";

const useCases = [
  { id: "gaming", label: "Gaming", icon: "🎮", desc: "High FPS, competitive & AAA titles" },
  { id: "streaming", label: "Streaming", icon: "📺", desc: "Stream + game simultaneously" },
  { id: "workstation", label: "Workstation", icon: "💼", desc: "3D rendering, video editing, AI" },
  { id: "casual", label: "Casual", icon: "🌐", desc: "Browsing, office, light gaming" },
];

const styles = [
  { id: "rgb", label: "Full RGB", desc: "Maximum lighting effects" },
  { id: "minimal", label: "Minimal", desc: "Clean, no-nonsense look" },
  { id: "compact", label: "Compact", desc: "Small form factor" },
  { id: "silent", label: "Silent", desc: "Quiet operation priority" },
  { id: "watercooled", label: "Water Cooled", desc: "Custom loop cooling" },
  { id: "themed", label: "Themed", desc: "Custom color / theme build" },
];

const currencies = [
  { value: "CAD", label: "CAD ($)" },
  { value: "USD", label: "USD ($)" },
  { value: "EUR", label: "EUR (€)" },
  { value: "GBP", label: "GBP (£)" },
];

const urgencyLevels = [
  { id: "low", label: "Low", desc: "2-4 weeks", icon: "📅" },
  { id: "normal", label: "Normal", desc: "1-2 weeks", icon: "⚡" },
  { id: "high", label: "High", desc: "3-7 days", icon: "🔥" },
  { id: "urgent", label: "Urgent", desc: "1-3 days", icon: "🚨" },
];

const deliveryOptions = [
  { id: "pickup", label: "Store Pickup", desc: "Collect from our store", icon: "🏪" },
  { id: "delivery", label: "Home Delivery", desc: "Delivered to your address", icon: "🚚" },
  { id: "shipping", label: "Nationwide Shipping", desc: "Tracked shipping nationwide", icon: "📦" },
];

const resolutionTargets = [
  { value: "1080p", label: "1080p (Full HD)" },
  { value: "1440p", label: "1440p (2K/QHD)" },
  { value: "4k", label: "4K (Ultra HD)" },
  { value: "ultrawide", label: "Ultrawide" },
];

const BuildRequest = () => {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitType, setSubmitType] = useState<"success" | "error" | "">("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const [form, setForm] = useState({
    // Required fields
    useCase: "",
    style: "",
    budgetMin: "",
    budgetMax: "",
    currency: "PKR",
    
    // User info
    name: "",
    email: "",
    
    // Component preferences
    preferredCPU: "",
    preferredGPU: "",
    ram: "",
    storage: "",
    motherboard: "",
    psu: "",
    cooling: "",
    caseType: "",
    brands: "",
    resolutionTarget: "1080p",
    
    // Additional
    notes: "",
    
    // Location
    city: "",
    area: "",
    deliveryOption: "pickup",
    
    // Urgency
    urgency: "normal",
    deadline: "",
  });

  const totalSteps = 6;

  const validateStep = () => {
    switch(step) {
      case 1:
        return Boolean(form.useCase);
      case 2:
        return Boolean(form.style);
      case 3:
        return Boolean(form.budgetMin && form.budgetMax && Number(form.budgetMin) <= Number(form.budgetMax) && Number(form.budgetMin) > 0);
      case 4:
        return Boolean(form.name && form.email && form.email.includes("@"));
      case 5:
        return true; // Optional section
      case 6:
        return true; // Review section
      default:
        return false;
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + images.length > 5) {
      setSubmitMessage("Maximum 5 images allowed");
      setSubmitType("error");
      setTimeout(() => setSubmitMessage(""), 3000);
      return;
    }
    
    setImages([...images, ...files]);
    
    // Create previews
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setImagePreviews([...imagePreviews, ...newPreviews]);
  };

  const removeImage = (index: number) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImages(images.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

const handleSubmit = async () => {
  // Log what we're sending for debugging
  console.log("Form data before submission:", {
    useCase: form.useCase,
    style: form.style,
    budgetMin: form.budgetMin,
    budgetMax: form.budgetMax,
    currency: form.currency,
    name: form.name,
    email: form.email
  });

  // Validate required fields
  if (!form.useCase) {
    setSubmitMessage("Please select a use case");
    setSubmitType("error");
    setStep(1);
    setTimeout(() => setSubmitMessage(""), 3000);
    return;
  }

  if (!form.style) {
    setSubmitMessage("Please select a build style");
    setSubmitType("error");
    setStep(2);
    setTimeout(() => setSubmitMessage(""), 3000);
    return;
  }

  if (!form.budgetMin || !form.budgetMax) {
    setSubmitMessage("Please enter both minimum and maximum budget");
    setSubmitType("error");
    setStep(3);
    setTimeout(() => setSubmitMessage(""), 3000);
    return;
  }

  const minBudget = Number(form.budgetMin);
  const maxBudget = Number(form.budgetMax);

  if (isNaN(minBudget) || isNaN(maxBudget) || minBudget <= 0 || maxBudget <= 0) {
    setSubmitMessage("Budget values must be valid numbers greater than 0");
    setSubmitType("error");
    setStep(3);
    setTimeout(() => setSubmitMessage(""), 3000);
    return;
  }

  if (minBudget > maxBudget) {
    setSubmitMessage("Minimum budget cannot exceed maximum budget");
    setSubmitType("error");
    setStep(3);
    setTimeout(() => setSubmitMessage(""), 3000);
    return;
  }

  try {
    setSubmitting(true);
    setSubmitMessage("");
    
    const formData = new FormData();
    
    // REQUIRED FIELDS - Make sure these are always sent with valid values
    formData.append("useCase", form.useCase.trim());
    formData.append("style", form.style.trim());
    formData.append("budgetMin", minBudget.toString());
    formData.append("budgetMax", maxBudget.toString());
    formData.append("currency", form.currency || "PKR");
    
    // User info - required for the API
    formData.append("name", form.name.trim() || "Guest User");
    formData.append("email", form.email.trim() || "guest@example.com");
    
    // Component preferences (optional)
    if (form.preferredCPU) formData.append("preferredCPU", form.preferredCPU);
    if (form.preferredGPU) formData.append("preferredGPU", form.preferredGPU);
    if (form.ram) formData.append("ram", form.ram);
    if (form.storage) formData.append("storage", form.storage);
    if (form.motherboard) formData.append("motherboard", form.motherboard);
    if (form.psu) formData.append("psu", form.psu);
    if (form.cooling) formData.append("cooling", form.cooling);
    if (form.caseType) formData.append("caseType", form.caseType);
    if (form.brands) formData.append("brands", form.brands);
    if (form.resolutionTarget) formData.append("resolutionTarget", form.resolutionTarget);
    
    // Additional
    if (form.notes) formData.append("notes", form.notes);
    
    // Location
    if (form.city) formData.append("city", form.city);
    if (form.area) formData.append("area", form.area);
    if (form.deliveryOption) formData.append("deliveryOption", form.deliveryOption);
    
    // Urgency
    if (form.urgency) formData.append("urgency", form.urgency);
    if (form.deadline) formData.append("deadline", form.deadline);
    
    // Images
    images.forEach((image) => {
      formData.append("images", image);
    });
    
    // Log FormData contents for debugging
    console.log("FormData entries:");
    for (let pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }
    
    const response = await createBuildRequest(formData);
    
    setSubmitMessage(response.message || "Build request submitted successfully!");
    setSubmitType("success");
    
    // Reset form after successful submission
    setTimeout(() => {
      setStep(1);
      setForm({
        useCase: "", style: "", budgetMin: "", budgetMax: "", currency: "PKR",
        name: "", email: "", preferredCPU: "", preferredGPU: "", ram: "",
        storage: "", motherboard: "", psu: "", cooling: "", caseType: "",
        brands: "", resolutionTarget: "1080p", notes: "", city: "", area: "",
        deliveryOption: "pickup", urgency: "normal", deadline: "",
      });
      setImages([]);
      setImagePreviews([]);
      setSubmitMessage("");
      setSubmitType("");
    }, 3000);
    
  } catch (err: any) {
    console.error("Submission error:", err);
    setSubmitMessage(err.message || "Failed to submit request");
    setSubmitType("error");
  } finally {
    setSubmitting(false);
  }
};

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Navbar />

      {/* Breadcrumb */}
      <div className="border-b border-border/30 bg-card/50 backdrop-blur-sm sticky top-16 z-10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">Build Request</span>
          </div>
        </div>
      </div>

      <section className="py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium mb-4">
              <TrendingUp className="w-3 h-3" />
              Get matched with expert builders
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-3">
              Start Your <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">Custom Build</span>
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Tell us your requirements and get personalized PC build recommendations from our experts
            </p>
          </div>

          {/* Error Alert for missing required fields */}
          {submitMessage && submitType === "error" && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p className="text-sm">{submitMessage}</p>
              </div>
            </div>
          )}

          {/* Progress Steps */}
          <div className="mb-10 px-4">
            <div className="relative flex justify-between">
              <div className="absolute top-4 left-0 right-0 h-0.5 bg-border -z-10" />
              <div 
                className="absolute top-4 left-0 h-0.5 bg-primary transition-all duration-500 -z-10"
                style={{ width: `${((step - 1) / (totalSteps - 1)) * 100}%` }}
              />
              {[1, 2, 3, 4, 5, 6].map((s) => (
                <div key={s} className="flex flex-col items-center gap-2">
                  <button
                    onClick={() => {
                      // Allow clicking on completed steps
                      if (s < step && !submitting) {
                        setStep(s);
                      }
                    }}
                    disabled={s > step || submitting}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      s <= step 
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30" 
                        : "bg-card border-2 border-border text-muted-foreground"
                    } ${s < step ? "cursor-pointer hover:scale-105" : "cursor-default"}`}
                  >
                    {s < step ? <Check className="w-4 h-4" /> : s}
                  </button>
                  <span className="text-xs text-muted-foreground hidden sm:inline">
                    {s === 1 && "Use Case"}
                    {s === 2 && "Style"}
                    {s === 3 && "Budget"}
                    {s === 4 && "Contact"}
                    {s === 5 && "Details"}
                    {s === 6 && "Review"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-card border border-border/40 rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 md:p-8">
              {/* Step 1: Use Case */}
              {step === 1 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="flex items-center gap-3 pb-3 border-b border-border/30">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Monitor className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">Select Use Case</h2>
                      <p className="text-sm text-muted-foreground">How will you primarily use this PC?</p>
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {useCases.map((uc) => (
                      <button
                        key={uc.id}
                        onClick={() => setForm({ ...form, useCase: uc.id })}
                        className={`p-5 rounded-xl text-left transition-all border-2 ${
                          form.useCase === uc.id 
                            ? "border-primary bg-primary/5 shadow-md" 
                            : "border-border/40 bg-secondary/20 hover:border-primary/40 hover:bg-secondary/30"
                        }`}
                      >
                        <span className="text-3xl">{uc.icon}</span>
                        <h3 className="font-bold mt-2">{uc.label}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{uc.desc}</p>
                        {form.useCase === uc.id && (
                          <Check className="w-4 h-4 text-primary mt-2" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Style */}
              {step === 2 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="flex items-center gap-3 pb-3 border-b border-border/30">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Palette className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">Choose Build Style</h2>
                      <p className="text-sm text-muted-foreground">Select your preferred aesthetic and cooling approach</p>
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {styles.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setForm({ ...form, style: s.id })}
                        className={`p-4 rounded-xl text-left transition-all border-2 ${
                          form.style === s.id 
                            ? "border-primary bg-primary/5" 
                            : "border-border/40 bg-secondary/20 hover:border-primary/40"
                        }`}
                      >
                        <h3 className="font-bold">{s.label}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{s.desc}</p>
                        {form.style === s.id && (
                          <Check className="w-4 h-4 text-primary mt-2" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Budget */}
              {step === 3 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="flex items-center gap-3 pb-3 border-b border-border/30">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <DollarSign className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">Set Your Budget</h2>
                      <p className="text-sm text-muted-foreground">Define your budget range for the build (required)</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <div className="flex-1 space-y-2">
                        <Label className="text-sm font-medium">Currency</Label>
                        <Select value={form.currency} onValueChange={(v) => setForm({ ...form, currency: v })}>
                          <SelectTrigger className="bg-secondary/30 border-border/40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {currencies.map((c) => (
                              <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Minimum Budget *</Label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input 
                            type="number" 
                            placeholder="0" 
                            className="pl-9 bg-secondary/30 border-border/40"
                            value={form.budgetMin}
                            onChange={(e) => setForm({ ...form, budgetMin: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Maximum Budget *</Label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input 
                            type="number" 
                            placeholder="0" 
                            className="pl-9 bg-secondary/30 border-border/40"
                            value={form.budgetMax}
                            onChange={(e) => setForm({ ...form, budgetMax: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>

                    {form.budgetMin && form.budgetMax && Number(form.budgetMin) > Number(form.budgetMax) && (
                      <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg">
                        <AlertCircle className="w-4 h-4" />
                        Minimum budget cannot exceed maximum budget
                      </div>
                    )}

                    {form.budgetMin && Number(form.budgetMin) <= 0 && (
                      <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg">
                        <AlertCircle className="w-4 h-4" />
                        Budget must be greater than 0
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 4: Contact Info */}
              {step === 4 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="flex items-center gap-3 pb-3 border-b border-border/30">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">Your Information</h2>
                      <p className="text-sm text-muted-foreground">How can we reach you?</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Full Name *</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          placeholder="John Doe" 
                          className="pl-9 bg-secondary/30 border-border/40"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Email Address *</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          type="email" 
                          placeholder="john@example.com" 
                          className="pl-9 bg-secondary/30 border-border/40"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 5: Detailed Preferences - same as before */}
              {step === 5 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="flex items-center gap-3 pb-3 border-b border-border/30">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Cpu className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">Component Preferences</h2>
                      <p className="text-sm text-muted-foreground">Optional - specify any preferred components</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <Cpu className="w-3 h-3" /> Preferred CPU
                      </Label>
                      <Input 
                        placeholder="e.g., Intel i7-13700K, Ryzen 7 7800X3D" 
                        className="bg-secondary/30 border-border/40"
                        value={form.preferredCPU}
                        onChange={(e) => setForm({ ...form, preferredCPU: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <Eye className="w-3 h-3" /> Preferred GPU
                      </Label>
                      <Input 
                        placeholder="e.g., RTX 4070 Ti, RX 7900 XT" 
                        className="bg-secondary/30 border-border/40"
                        value={form.preferredGPU}
                        onChange={(e) => setForm({ ...form, preferredGPU: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <MemoryStick className="w-3 h-3" /> RAM
                      </Label>
                      <Input 
                        placeholder="e.g., 32GB DDR5 6000MHz" 
                        className="bg-secondary/30 border-border/40"
                        value={form.ram}
                        onChange={(e) => setForm({ ...form, ram: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <HardDrive className="w-3 h-3" /> Storage
                      </Label>
                      <Input 
                        placeholder="e.g., 1TB NVMe SSD + 2TB HDD" 
                        className="bg-secondary/30 border-border/40"
                        value={form.storage}
                        onChange={(e) => setForm({ ...form, storage: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Motherboard</Label>
                      <Input 
                        placeholder="Preferred chipset/form factor" 
                        className="bg-secondary/30 border-border/40"
                        value={form.motherboard}
                        onChange={(e) => setForm({ ...form, motherboard: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Power Supply</Label>
                      <Input 
                        placeholder="e.g., 850W Gold+" 
                        className="bg-secondary/30 border-border/40"
                        value={form.psu}
                        onChange={(e) => setForm({ ...form, psu: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <Fan className="w-3 h-3" /> Cooling
                      </Label>
                      <Input 
                        placeholder="Air cooling / AIO / Custom loop" 
                        className="bg-secondary/30 border-border/40"
                        value={form.cooling}
                        onChange={(e) => setForm({ ...form, cooling: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <Layout className="w-3 h-3" /> Case Type
                      </Label>
                      <Input 
                        placeholder="ATX / mATX / ITX" 
                        className="bg-secondary/30 border-border/40"
                        value={form.caseType}
                        onChange={(e) => setForm({ ...form, caseType: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Preferred Brands</Label>
                      <Input 
                        placeholder="e.g., NVIDIA, AMD, Corsair (comma separated)" 
                        className="bg-secondary/30 border-border/40"
                        value={form.brands}
                        onChange={(e) => setForm({ ...form, brands: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Resolution Target</Label>
                      <Select value={form.resolutionTarget} onValueChange={(v) => setForm({ ...form, resolutionTarget: v })}>
                        <SelectTrigger className="bg-secondary/30 border-border/40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {resolutionTargets.map((r) => (
                            <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Location Section */}
                  <div className="pt-4 border-t border-border/30">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      Location & Delivery
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">City</Label>
                        <Input 
                          placeholder="Your city" 
                          className="bg-secondary/30 border-border/40"
                          value={form.city}
                          onChange={(e) => setForm({ ...form, city: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Area/Locality</Label>
                        <Input 
                          placeholder="Specific area" 
                          className="bg-secondary/30 border-border/40"
                          value={form.area}
                          onChange={(e) => setForm({ ...form, area: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <Label className="text-sm font-medium mb-2 block">Delivery Option</Label>
                      <div className="grid sm:grid-cols-3 gap-3">
                        {deliveryOptions.map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => setForm({ ...form, deliveryOption: opt.id })}
                            className={`p-3 rounded-lg text-left transition-all border-2 ${
                              form.deliveryOption === opt.id 
                                ? "border-primary bg-primary/5" 
                                : "border-border/40 bg-secondary/20"
                            }`}
                          >
                            <span className="text-xl">{opt.icon}</span>
                            <h4 className="font-medium text-xs mt-1">{opt.label}</h4>
                            <p className="text-xs text-muted-foreground">{opt.desc}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Urgency Section */}
                  <div className="pt-4 border-t border-border/30">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      Timeline
                    </h3>
                    <div className="grid sm:grid-cols-4 gap-3 mb-4">
                      {urgencyLevels.map((urg) => (
                        <button
                          key={urg.id}
                          onClick={() => setForm({ ...form, urgency: urg.id })}
                          className={`p-3 rounded-lg text-center transition-all border-2 ${
                            form.urgency === urg.id 
                              ? "border-primary bg-primary/5" 
                              : "border-border/40 bg-secondary/20"
                          }`}
                        >
                          <span className="text-xl">{urg.icon}</span>
                          <h4 className="font-semibold text-sm">{urg.label}</h4>
                          <p className="text-xs text-muted-foreground">{urg.desc}</p>
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Specific Deadline (Optional)</Label>
                      <Input 
                        type="date" 
                        className="bg-secondary/30 border-border/40"
                        value={form.deadline}
                        onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Images Upload */}
                  <div className="pt-4 border-t border-border/30">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Upload className="w-4 h-4 text-primary" />
                      Reference Images (Optional)
                    </h3>
                    <div className="space-y-4">
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-border/60 rounded-xl p-6 text-center cursor-pointer hover:border-primary/60 transition-colors bg-secondary/10"
                      >
                        <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">
                          Click to upload reference images (max 5)
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          PNG, JPG, JPEG up to 10MB each
                        </p>
                      </div>
                      <input 
                        ref={fileInputRef}
                        type="file" 
                        accept="image/*" 
                        multiple 
                        className="hidden" 
                        onChange={handleImageUpload}
                      />
                      
                      {imagePreviews.length > 0 && (
                        <div className="grid grid-cols-3 gap-3">
                          {imagePreviews.map((preview, idx) => (
                            <div key={idx} className="relative group">
                              <img src={preview} alt={`Preview ${idx + 1}`} className="w-full h-24 object-cover rounded-lg" />
                              <button
                                onClick={() => removeImage(idx)}
                                className="absolute top-1 right-1 p-1 bg-black/70 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="w-3 h-3 text-white" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="pt-4 border-t border-border/30">
                    <Label className="text-sm font-medium mb-2 block">Additional Notes</Label>
                    <Textarea 
                      placeholder="Any specific requirements or preferences..." 
                      className="bg-secondary/30 border-border/40 min-h-[100px]"
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {/* Step 6: Review & Submit */}
              {step === 6 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="flex items-center gap-3 pb-3 border-b border-border/30">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Shield className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">Review Your Request</h2>
                      <p className="text-sm text-muted-foreground">Please verify all information before submitting</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-secondary/20 rounded-xl p-4">
                      <h3 className="font-semibold text-sm text-primary mb-3">Basic Information</h3>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div><span className="text-muted-foreground">Use Case:</span> <span className="font-medium capitalize ml-2">{form.useCase || "—"}</span></div>
                        <div><span className="text-muted-foreground">Style:</span> <span className="font-medium capitalize ml-2">{form.style || "—"}</span></div>
                        <div><span className="text-muted-foreground">Budget:</span> <span className="font-medium ml-2">{form.currency} {Number(form.budgetMin).toLocaleString()} - {Number(form.budgetMax).toLocaleString()}</span></div>
                        <div><span className="text-muted-foreground">Resolution:</span> <span className="font-medium ml-2">{form.resolutionTarget}</span></div>
                      </div>
                    </div>

                    <div className="bg-secondary/20 rounded-xl p-4">
                      <h3 className="font-semibold text-sm text-primary mb-3">Contact Information</h3>
                      <div className="space-y-1 text-sm">
                        <div><span className="text-muted-foreground">Name:</span> <span className="font-medium ml-2">{form.name || "—"}</span></div>
                        <div><span className="text-muted-foreground">Email:</span> <span className="font-medium ml-2">{form.email || "—"}</span></div>
                      </div>
                    </div>

                    {(form.preferredCPU || form.preferredGPU || form.ram || form.storage) && (
                      <div className="bg-secondary/20 rounded-xl p-4">
                        <h3 className="font-semibold text-sm text-primary mb-3">Component Preferences</h3>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          {form.preferredCPU && <div><span className="text-muted-foreground">CPU:</span> <span className="ml-2">{form.preferredCPU}</span></div>}
                          {form.preferredGPU && <div><span className="text-muted-foreground">GPU:</span> <span className="ml-2">{form.preferredGPU}</span></div>}
                          {form.ram && <div><span className="text-muted-foreground">RAM:</span> <span className="ml-2">{form.ram}</span></div>}
                          {form.storage && <div><span className="text-muted-foreground">Storage:</span> <span className="ml-2">{form.storage}</span></div>}
                          {form.motherboard && <div><span className="text-muted-foreground">Motherboard:</span> <span className="ml-2">{form.motherboard}</span></div>}
                          {form.psu && <div><span className="text-muted-foreground">PSU:</span> <span className="ml-2">{form.psu}</span></div>}
                          {form.cooling && <div><span className="text-muted-foreground">Cooling:</span> <span className="ml-2">{form.cooling}</span></div>}
                          {form.caseType && <div><span className="text-muted-foreground">Case:</span> <span className="ml-2">{form.caseType}</span></div>}
                          {form.brands && <div><span className="text-muted-foreground">Brands:</span> <span className="ml-2">{form.brands}</span></div>}
                        </div>
                      </div>
                    )}

                    {(form.city || form.area) && (
                      <div className="bg-secondary/20 rounded-xl p-4">
                        <h3 className="font-semibold text-sm text-primary mb-3">Location & Delivery</h3>
                        <div className="space-y-1 text-sm">
                          {form.city && <div><span className="text-muted-foreground">City:</span> <span className="ml-2">{form.city}</span></div>}
                          {form.area && <div><span className="text-muted-foreground">Area:</span> <span className="ml-2">{form.area}</span></div>}
                          <div><span className="text-muted-foreground">Delivery:</span> <span className="ml-2 capitalize">{form.deliveryOption}</span></div>
                          <div><span className="text-muted-foreground">Urgency:</span> <span className="ml-2 capitalize">{form.urgency}</span></div>
                          {form.deadline && <div><span className="text-muted-foreground">Deadline:</span> <span className="ml-2">{form.deadline}</span></div>}
                        </div>
                      </div>
                    )}

                    {imagePreviews.length > 0 && (
                      <div className="bg-secondary/20 rounded-xl p-4">
                        <h3 className="font-semibold text-sm text-primary mb-3">Reference Images ({imagePreviews.length})</h3>
                        <div className="grid grid-cols-4 gap-2">
                          {imagePreviews.slice(0, 4).map((preview, idx) => (
                            <img key={idx} src={preview} alt="" className="w-full h-16 object-cover rounded" />
                          ))}
                          {imagePreviews.length > 4 && (
                            <div className="w-full h-16 bg-primary/10 rounded flex items-center justify-center text-xs">
                              +{imagePreviews.length - 4}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {form.notes && (
                      <div className="bg-secondary/20 rounded-xl p-4">
                        <h3 className="font-semibold text-sm text-primary mb-2">Additional Notes</h3>
                        <p className="text-sm">{form.notes}</p>
                      </div>
                    )}
                  </div>

                  {submitMessage && submitType === "success" && (
                    <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20 text-green-600">
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        <p className="text-sm">{submitMessage}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8 pt-6 border-t border-border/30">
                <Button 
                  variant="outline" 
                  onClick={() => setStep(Math.max(1, step - 1))} 
                  disabled={step === 1 || submitting}
                  className="gap-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </Button>
                
                {step < totalSteps ? (
                  <Button 
                    disabled={!validateStep() || submitting} 
                    onClick={() => setStep(step + 1)}
                    className="gap-2 bg-primary hover:bg-primary/90"
                  >
                    Next <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button 
                    onClick={handleSubmit} 
                    disabled={submitting || !form.name || !form.email || !form.useCase || !form.style || !form.budgetMin || !form.budgetMax}
                    className="gap-2 bg-primary hover:bg-primary/90"
                  >
                    <Send className="w-4 h-4" /> {submitting ? "Submitting..." : "Submit Request"}
                  </Button>
                )}
              </div>
              
              {!validateStep() && step < totalSteps && step !== 5 && (
                <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Please complete all required fields to continue
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default BuildRequest;
