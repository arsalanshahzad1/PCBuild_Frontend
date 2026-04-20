import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,} from "@/components/ui/dialog";
import { acceptProposal, getBuildRequests, getProposals, submitProposal } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import type { BuildRequest, Proposal } from "@/lib/types";
import {ChevronRight,Clock,MapPin,Package,Cpu,Monitor,HardDrive,DollarSign,Star,Truck,Calendar,CheckCircle2,
  XCircle, AlertCircle, MessageSquare, User,
  Search,Sparkles, Zap,Award,Wrench,Image as ImageIcon,ExternalLink,ImageOff,ZapIcon,MemoryStick,
SlidersHorizontal, Filter, SendHorizonal,} from "lucide-react";

// ─── helpers ────────────────────────────────────────────────────────────────

const getImageUrl = (url: string): string | null => {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  let resolved = "";
  if (url.includes("\\")) {
    const filename = url.split("\\").pop();
    resolved = `${import.meta.env.VITE_API_URL || ""}/uploads/${filename}`;
  } else if (url.startsWith("uploads/")) {
    resolved = `${import.meta.env.VITE_API_URL || ""}/${url}`;
  } else {
    resolved = `${import.meta.env.VITE_API_URL || ""}/uploads/${url}`;
  }
  return resolved;
};

const formatBudget = (budget: BuildRequest["budget"]): string => {
  if (!budget) return "Budget TBD";
  if (typeof budget === "string") return budget;
  const currency = budget.currency || "PKR";
  const min = Number(budget.min) || 0;
  const max = Number(budget.max) || 0;
  if (min === 0 && max === 0) return "Budget TBD";
  if (min === max) return `${currency} ${min.toLocaleString()}`;
  return `${currency} ${min.toLocaleString()} – ${max.toLocaleString()}`;
};

const STATUS_STYLES: Record<string, string> = {
  open: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800",
  matched: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800",
  "in progress": "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800",
  completed: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-800",
  accepted: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-400 dark:border-teal-800",
  pending: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-800",
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  open: <Sparkles className="w-3 h-3" />,
  matched: <CheckCircle2 className="w-3 h-3" />,
  "in progress": <Clock className="w-3 h-3" />,
  completed: <Award className="w-3 h-3" />,
  accepted: <CheckCircle2 className="w-3 h-3" />,
  pending: <AlertCircle className="w-3 h-3" />,
};

const getStatusStyle = (status: string) =>
  STATUS_STYLES[status.toLowerCase()] ??
  "bg-muted text-muted-foreground border-border";

const getStatusIcon = (status: string) =>
  STATUS_ICONS[status.toLowerCase()] ?? <Package className="w-3 h-3" />;

// ─── Image Gallery ───────────────────────────────────────────────────────────

type GalleryImage = { _id?: string; url: string; alt?: string };

const ImageGallery = ({ images }: { images?: GalleryImage[] }) => {
  const [selected, setSelected] = useState(0);
  const [errors, setErrors] = useState<Set<number>>(new Set());
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!images || images.length === 0) return null;

  const markError = (i: number) => setErrors((prev) => new Set(prev).add(i));
  // Filter out errored images
  const validImages = images.filter((_, i) => !errors.has(i));

  if (validImages.length === 0) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/40 text-xs text-muted-foreground w-fit">
        <ImageOff className="w-3.5 h-3.5" />
        Images unavailable
      </div>
    );
  }

  // Use selected index within validImages array
  const safeSelected = Math.min(selected, validImages.length - 1);
  const currentImage = validImages[safeSelected];
  const src = getImageUrl(currentImage?.url ?? "") ?? "";

  return (
    <div className="space-y-2">
      <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
        <ImageIcon className="w-3 h-3" /> Reference images
      </p>
      <div className="flex gap-2 items-start">
        {/* Main image — click to open lightbox */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="group relative rounded-xl overflow-hidden border border-border/50 hover:border-primary/50 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary flex-shrink-0"
        >
          <img
            src={src}
            alt={currentImage?.alt || "Build reference"}
            className="w-28 h-24 object-cover block"
            onError={() => markError(images.indexOf(currentImage))}
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
            <ExternalLink className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
          </div>
        </button>

        {/* Thumbnails */}
        {validImages.length > 1 && (
          <div className="flex flex-col gap-1.5">
            {validImages.map((img, idx) => (
              <button
                key={img._id || idx}
                type="button"
                onClick={() => setSelected(idx)}
                className={`w-14 h-10 rounded-lg overflow-hidden border-2 transition-all focus:outline-none ${
                  idx === safeSelected
                    ? "border-primary shadow-sm"
                    : "border-border/40 hover:border-border"
                }`}
              >
                <img
                  src={getImageUrl(img.url) ?? ""}
                  alt={img.alt || `Reference ${idx + 1}`}
                  className="w-full h-full object-cover block"
                  onError={() => markError(images.indexOf(img))}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Dialog */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-2xl p-4">
          <DialogHeader>
            <DialogTitle className="text-sm font-medium">
              {currentImage?.alt || "Build Reference"}
            </DialogTitle>
          </DialogHeader>
          <img
            src={src}
            alt={currentImage?.alt || "Build reference"}
            className="w-full h-auto rounded-lg"
            onError={() => markError(images.indexOf(currentImage))}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ─── Stat Chip ───────────────────────────────────────────────────────────────

const StatChip = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <div className="flex items-center gap-2 px-3 py-2 bg-muted/40 rounded-lg text-sm border border-border/30">
    <span className="text-primary/70">{icon}</span>
    <span className="text-muted-foreground text-xs">{label}</span>
    <span className="font-medium text-xs">{value}</span>
  </div>
);

// ─── Pref Grid ───────────────────────────────────────────────────────────────

const PrefGrid = ({ prefs }: { prefs?: Record<string, string> }) => {
  if (!prefs || !Object.keys(prefs).length) return null;
  const items = [
    { key: "cpu", icon: <Cpu className="w-3 h-3" />, label: "CPU" },
    { key: "gpu", icon: <Monitor className="w-3 h-3" />, label: "GPU" },
    { key: "ram", icon: <MemoryStick className="w-3 h-3" />, label: "RAM" },
    { key: "storage", icon: <HardDrive className="w-3 h-3" />, label: "Storage" },
    { key: "cooling", icon: <ZapIcon className="w-3 h-3" />, label: "Cooling" },
    { key: "resolutionTarget", icon: <SlidersHorizontal className="w-3 h-3" />, label: "Target" },
  ].filter((i) => !!(prefs as Record<string, string>)[i.key]);

  if (!items.length) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 p-3 bg-muted/30 rounded-xl border border-border/20">
      {items.map(({ key, icon, label }) => (
        <div key={key} className="flex items-center gap-1.5 text-xs overflow-hidden">
          <span className="text-primary/60 flex-shrink-0">{icon}</span>
          <span className="text-muted-foreground flex-shrink-0">{label}:</span>
          <span className="truncate font-medium">
            {(prefs as Record<string, string>)[key]}
          </span>
        </div>
      ))}
    </div>
  );
};

// ─── Offer Card ──────────────────────────────────────────────────────────────

const OfferCard = ({
  offer,
  canAccept,
  isOwner,
  onAccept,
}: {
  offer: Proposal;
  canAccept: boolean;
  isOwner: boolean;
  onAccept: (id: string) => void;
}) => (
  <div className="rounded-xl border border-border/40 bg-background p-3 space-y-2.5">
    <div className="flex items-center justify-between gap-2 flex-wrap">
      <div className="flex items-center gap-2">
        <Avatar className="w-7 h-7">
          <AvatarFallback className="text-[10px] bg-primary/10 text-primary font-medium">
            {(offer.builder || "B")[0].toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="text-sm font-medium leading-none">{offer.builder}</p>
          {offer.rating && (
            <div className="flex items-center gap-0.5 mt-0.5">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="text-[11px] text-muted-foreground">{offer.rating}</span>
            </div>
          )}
        </div>
      </div>
      <Badge
        className={`${getStatusStyle(offer.status)} border flex items-center gap-1 text-[10px]`}
      >
        {getStatusIcon(offer.status)}
        {offer.status}
      </Badge>
    </div>

    <div className="grid grid-cols-3 gap-2">
      {[
        { label: "Price", value: `PKR ${Number(offer.price).toLocaleString()}` },
        { label: "Delivery", value: offer.delivery },
        { label: "ETA", value: offer.eta || offer.delivery },
      ].map(({ label, value }) => (
        <div key={label} className="bg-muted/30 rounded-lg p-2 text-center">
          <p className="text-[10px] text-muted-foreground">{label}</p>
          <p className="text-xs font-medium mt-0.5 truncate">{value}</p>
        </div>
      ))}
    </div>

    {offer.specs && (
      <p className="text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Specs:</span> {offer.specs}
      </p>
    )}

    {offer.message && (
      <p className="text-xs text-muted-foreground italic border-l-2 border-border pl-2">
        "{offer.message}"
      </p>
    )}

    {offer.partsList && offer.partsList.length > 0 && (
      <div className="flex flex-wrap gap-1">
        {offer.partsList.map((part, i) => (
          <span
            key={i}
            className="text-[10px] px-2 py-0.5 rounded-full bg-muted border border-border/40 text-muted-foreground"
          >
            {part}
          </span>
        ))}
      </div>
    )}

    {canAccept && isOwner && offer.status === "Pending" && (
      <Button
        size="sm"
        onClick={() => onAccept(offer.id)}
        className="w-full h-8 text-xs font-medium"
      >
        <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
        Accept Offer
      </Button>
    )}
  </div>
);

// ─── Submit Offer Modal ──────────────────────────────────────────────────────

const SubmitOfferModal = ({
  request,
  currentUser,
  onSuccess,
}: {
  request: BuildRequest;
  currentUser: ReturnType<typeof getCurrentUser>;
  onSuccess: () => Promise<void>;
}) => {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    price: "",
    delivery: "10 days",
    specs: "",
    parts: "",
    message: "",
  });

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      await submitProposal(request.id, {
        builderId: currentUser?._id || "",
        builder: currentUser?.username || "Builder",
        price: Number(form.price),
        delivery: form.delivery,
        eta: form.delivery,
        specs: form.specs,
        partsList: form.parts
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        message: form.message,
      });
      setForm({ price: "", delivery: "10 days", specs: "", parts: "", message: "" });
      setOpen(false);
      await onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send offer");
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = !!form.price && !!form.specs && !!form.message && !submitting;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          className="h-8 text-xs font-medium gap-1.5 border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground transition-all"
        >
          <SendHorizonal className="w-3.5 h-3.5" />
          Submit Offer
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg p-0 overflow-hidden">
        {/* Modal header */}
        <div className="px-5 py-4 border-b border-border/50 bg-muted/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <div className="p-1.5 bg-primary/10 rounded-lg">
                <Wrench className="w-4 h-4 text-primary" />
              </div>
              Submit Offer
            </DialogTitle>
          </DialogHeader>

          {/* Request summary pill */}
          <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
            <span className="px-2.5 py-1 rounded-full bg-background border border-border/60 font-medium">
              {request.useCase
                ? request.useCase.charAt(0).toUpperCase() + request.useCase.slice(1)
                : "Custom"}{" "}
              Build
            </span>
            <span className="px-2.5 py-1 rounded-full bg-background border border-border/60 text-muted-foreground">
              Budget: {formatBudget(request.budget)}
            </span>
            {request.style && (
              <span className="px-2.5 py-1 rounded-full bg-background border border-border/60 text-muted-foreground capitalize">
                {request.style}
              </span>
            )}
          </div>
        </div>

        {/* Modal body */}
        <div className="px-5 py-4 space-y-3">
          {error && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs">
              <XCircle className="w-3.5 h-3.5 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                placeholder="Your price (PKR)"
                type="number"
                className="pl-9 text-sm h-10"
              />
            </div>
            <div className="relative">
              <Truck className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                value={form.delivery}
                onChange={(e) => setForm((p) => ({ ...p, delivery: e.target.value }))}
                placeholder="Delivery time (e.g. 7 days)"
                className="pl-9 text-sm h-10"
              />
            </div>
          </div>

          <Input
            value={form.specs}
            onChange={(e) => setForm((p) => ({ ...p, specs: e.target.value }))}
            placeholder="Specs summary (CPU, GPU, RAM…)"
            className="text-sm h-10"
          />
          <Input
            value={form.parts}
            onChange={(e) => setForm((p) => ({ ...p, parts: e.target.value }))}
            placeholder="Parts list (comma-separated)"
            className="text-sm h-10"
          />
          <div className="relative">
            <MessageSquare className="absolute left-3 top-3 w-3.5 h-3.5 text-muted-foreground" />
            <Textarea
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="Tell the buyer why you're the right builder…"
              className="pl-9 text-sm min-h-[90px] resize-none"
            />
          </div>
        </div>

        {/* Modal footer */}
        <div className="px-5 py-3 border-t border-border/50 bg-muted/10 flex gap-2 justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setOpen(false)}
            className="h-9 text-xs"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
            size="sm"
            className="h-9 text-xs font-medium gap-1.5 min-w-[120px]"
          >
            {submitting ? (
              <>
                <div className="w-3 h-3 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                Submitting…
              </>
            ) : (
              <>
                <SendHorizonal className="w-3.5 h-3.5" />
                Submit Offer
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ─── Request Card ────────────────────────────────────────────────────────────

type RequestWithImages = BuildRequest & {
  images?: GalleryImage[];
  deadline?: string | null;
  urgency?: string;
  location?: { city?: string };
  deliveryOption?: string;
  preferences?: Record<string, string>;
};

const RequestCard = ({
  request,
  offers,
  canAccept,
  canSubmitOffer,
  isOwner,
  currentUser,
  onAccept,
  onOfferSuccess,
}: {
  request: RequestWithImages;
  offers: Proposal[];
  canAccept: boolean;
  canSubmitOffer: boolean;
  isOwner: boolean;
  currentUser: ReturnType<typeof getCurrentUser>;
  onAccept: (id: string) => void;
  onOfferSuccess: () => Promise<void>;
}) => {
  const [expanded, setExpanded] = useState(false);
  const deadline = request.deadline
    ? new Date(request.deadline).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <Card className="border-border/50 hover:border-primary/30 hover:shadow-md transition-all duration-200 overflow-hidden">
      {/* Header */}
      <CardHeader className="pb-0 pt-4 px-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <Avatar className="w-10 h-10 border-2 border-primary/15 flex-shrink-0">
              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                {(request.name || "U")[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h3 className="text-base font-semibold leading-none">
                  {(request.useCase || "").charAt(0).toUpperCase() +
                    (request.useCase || "").slice(1)}{" "}
                  Build
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary border border-border/50 text-muted-foreground font-medium uppercase tracking-wide">
                  {request.style || "Custom"}
                </span>
                {request.urgency === "urgent" && (
                  <Badge variant="destructive" className="text-[10px] h-4">
                    Urgent
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {request.name || "Anonymous"}
                </span>
                {request.location?.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {request.location.city}
                  </span>
                )}
                {request.deliveryOption && (
                  <span className="flex items-center gap-1 capitalize">
                    <Truck className="w-3 h-3" />
                    {request.deliveryOption}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            <Badge
              className={`${getStatusStyle(request.status)} border flex items-center gap-1 text-[11px]`}
            >
              {getStatusIcon(request.status)}
              {request.status}
            </Badge>
            {offers.length > 0 && (
              <span className="text-[10px] text-muted-foreground">
                {offers.length} offer{offers.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-3 pb-4 px-4 space-y-3">
        {/* Images */}
        {request.images && request.images.length > 0 && (
          <ImageGallery images={request.images} />
        )}

        {/* Stats row */}
        <div className="flex flex-wrap gap-2">
          <StatChip
            icon={<DollarSign className="w-3.5 h-3.5" />}
            label="Budget"
            value={formatBudget(request.budget)}
          />
          {deadline && (
            <StatChip
              icon={<Calendar className="w-3.5 h-3.5" />}
              label="Deadline"
              value={deadline}
            />
          )}
        </div>

        {/* Preferences */}
        <PrefGrid prefs={request.preferences} />

        {/* Notes */}
        {request.notes && (
          <p className="text-xs text-muted-foreground leading-relaxed border-l-2 border-primary/30 pl-3 py-0.5 bg-primary/5 rounded-r-md">
            {request.notes}
          </p>
        )}

        {/* Submit Offer button for builders — shown on open requests only */}
        {canSubmitOffer && request.status.toLowerCase() === "open" && (
          <div className="pt-0.5">
            <SubmitOfferModal
              request={request}
              currentUser={currentUser}
              onSuccess={onOfferSuccess}
            />
          </div>
        )}

        {/* Offers */}
        {offers.length > 0 && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <MessageSquare className="w-3 h-3" />
                Offers ({offers.length})
              </p>
              {offers.length > 1 && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="text-[11px] text-primary hover:underline"
                >
                  {expanded ? "Show less" : `Show all ${offers.length}`}
                </button>
              )}
            </div>

            <div className="space-y-2">
              {(expanded ? offers : offers.slice(0, 1)).map((offer) => (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  canAccept={canAccept}
                  isOwner={isOwner}
                  onAccept={onAccept}
                />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────

const TABS = ["all", "open", "matched", "my-requests"] as const;
type Tab = (typeof TABS)[number];

const TAB_LABELS: Record<Tab, string> = {
  all: "All",
  open: "Open",
  matched: "Matched",
  "my-requests": "My Requests",
};

const Marketplace = () => {
  const currentUser = getCurrentUser();
  const [requests, setRequests] = useState<BuildRequest[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("all");

  const refreshData = async () => {
    setLoading(true);
    setError("");
    try {
      const [requestData, proposalData] = await Promise.all([
        getBuildRequests(),
        getProposals(),
      ]);
      setRequests(requestData);
      setProposals(proposalData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load marketplace");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const proposalsByRequest = useMemo(() => {
    const map = new Map<string, Proposal[]>();
    proposals.forEach((p) => {
      const list = map.get(p.requestId) || [];
      list.push(p);
      map.set(p.requestId, list);
    });
    return map;
  }, [proposals]);

  const filteredRequests = useMemo(() => {
    let list = requests;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (r) =>
          r.useCase?.toLowerCase().includes(q) ||
          r.style?.toLowerCase().includes(q) ||
          r.name?.toLowerCase().includes(q)
      );
    }
    if (activeTab === "open") list = list.filter((r) => r.status === "Open");
    else if (activeTab === "matched") list = list.filter((r) => r.status === "Matched");
    else if (activeTab === "my-requests" && currentUser)
      list = list.filter((r) => String(r.buyerId) === String(currentUser._id));
    return list;
  }, [requests, searchTerm, activeTab, currentUser]);

  const canSubmitOffer = currentUser?.role?.toLowerCase() === "builder";
  const canAcceptOffer = currentUser?.role?.toLowerCase() === "buyer";

  const handleAcceptOffer = async (proposalId: string) => {
    try {
      setError("");
      await acceptProposal(proposalId);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to accept offer");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Breadcrumb */}
      <div className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="container mx-auto px-4 py-2.5">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">Marketplace</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-4xl space-y-5">
        {/* Hero banner */}
        <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-primary/5 px-6 py-5">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-1">
              <div className="p-1.5 bg-primary/10 rounded-lg">
                <Zap className="w-4 h-4 text-primary" />
              </div>
              <h1 className="text-xl font-bold">PC Build Marketplace</h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Connect buyers with expert builders — browse requests, submit offers, and
              close deals.
            </p>
            <div className="flex flex-wrap items-center gap-1.5 mt-3 text-[11px]">
              {["Post Request", "Builders Bid", "Review Offers", "Build & Deliver"].map(
                (step, i, arr) => (
                  <span key={step} className="flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 font-medium text-foreground">
                      {step}
                    </span>
                    {i < arr.length - 1 && (
                      <ChevronRight className="w-3 h-3 text-primary/40" />
                    )}
                  </span>
                )
              )}
            </div>
          </div>
          {/* decorative bg */}
          <div className="absolute right-0 top-0 w-48 h-full opacity-5 pointer-events-none">
            <Cpu className="w-full h-full" />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            <XCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Search + Tabs */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by use case, style, buyer…"
              className="pl-9 text-sm h-10"
            />
          </div>
          <div className="flex gap-1 bg-muted/50 p-1 rounded-xl border border-border/40 overflow-x-auto flex-shrink-0">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  activeTab === tab
                    ? "bg-background shadow-sm text-foreground border border-border/50"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {TAB_LABELS[tab]}
                {tab === "open" && (
                  <span className="ml-1 text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 px-1 py-0.5 rounded-full">
                    {requests.filter((r) => r.status === "Open").length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center gap-3 py-16">
            <div className="w-7 h-7 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
            <p className="text-sm text-muted-foreground">Loading marketplace…</p>
          </div>
        )}

        {/* Request Cards */}
        {!loading && (
          <div className="space-y-3">
            {filteredRequests.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground">
                <div className="p-4 bg-muted/40 rounded-2xl">
                  <Filter className="w-8 h-8 opacity-40" />
                </div>
                <p className="text-sm font-medium">No build requests found</p>
                <p className="text-xs opacity-60">
                  {activeTab === "my-requests"
                    ? "You haven't created any requests yet"
                    : "Try a different search term or tab"}
                </p>
              </div>
            ) : (
              filteredRequests.map((request) => (
                <RequestCard
                  key={request.id}
                  request={request}
                  offers={proposalsByRequest.get(request.id) || []}
                  canAccept={canAcceptOffer}
                  canSubmitOffer={canSubmitOffer}
                  isOwner={String(request.buyerId || "") === String(currentUser?._id || "")}
                  currentUser={currentUser}
                  onAccept={handleAcceptOffer}
                  onOfferSuccess={refreshData}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;
