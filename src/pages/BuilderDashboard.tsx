import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package, MessageSquare, Star, DollarSign, Eye, Send, Award, BarChart3, ChevronRight, Save } from "lucide-react";
import { getBuilderDashboard, sendMessage, submitProposal, updateBuilderProfile, updateOrderStatus } from "@/lib/api";
import type { BuilderDashboardResponse } from "@/lib/types";
import { getCurrentUser } from "@/lib/auth";
import { Role, RoleBlueprint, RoleRelationFlow } from "@/lib/rbac";

const builderBlueprint = RoleBlueprint[Role.BUILDER];

const toLabel = (value: string) =>
  value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const formatBudget = (
  budget:
    | string
    | {
        min: number;
        max: number;
        currency?: string;
      }
    | undefined
) => {
  if (!budget) return "Budget not specified";
  if (typeof budget === "string") return budget;
  const currency = budget.currency || "PKR";
  const min = Number(budget.min) || 0;
  const max = Number(budget.max) || 0;
  return `${currency} ${min.toLocaleString()} - ${max.toLocaleString()}`;
};

const BuilderDashboard = () => {
  const [data, setData] = useState<BuilderDashboardResponse | null>(null);
  const [error, setError] = useState("");
  const currentUser = getCurrentUser();
  const [chatInput, setChatInput] = useState("");
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [proposalRequestId, setProposalRequestId] = useState<string | null>(null);
  const [proposalPrice, setProposalPrice] = useState("");
  const [proposalEta, setProposalEta] = useState("10 days");
  const [proposalSpecs, setProposalSpecs] = useState("");
  const [proposalParts, setProposalParts] = useState("");
  const [proposalMessage, setProposalMessage] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [profileForm, setProfileForm] = useState({
    name: "",
    specialty: "",
    experienceYears: "",
    location: "",
    phone: "",
    whatsapp: "",
    languages: "",
    services: "",
    bio: "",
    responseTime: "",
    startingAt: "",
    completionRate: "",
    avgDelivery: "",
    repeatClients: "",
  });

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setError("");
        const dashboard = await getBuilderDashboard();
        setData(dashboard);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      }
    };

    fetchDashboard();
  }, []);

  const openRequests = data?.openRequests || [];
  const activeProjects = data?.activeProjects || [];
  const messages = data?.messages || [];
  const builder = data?.builder;
  const conversationList = useMemo(() => {
    const currentUserId = builder?.id || currentUser?._id || "";
    const conversations = new Map<
      string,
      {
        id: string;
        otherUserId: string;
        otherName: string;
        preview: string;
        time: string;
      }
    >();

    for (const msg of messages) {
      const isMine = msg.fromId === currentUserId;
      const otherUserId = isMine ? msg.toId : msg.fromId;
      const otherName = isMine ? msg.toName : msg.fromName;
      conversations.set(otherUserId, {
        id: otherUserId,
        otherUserId,
        otherName,
        preview: msg.text,
        time: msg.time,
      });
    }

    return Array.from(conversations.values()).reverse();
  }, [messages, builder?.id, currentUser?._id]);

  const activeConversationId = selectedConversationId || conversationList[0]?.id || null;
  const activeConversation = conversationList.find((conv) => conv.id === activeConversationId) || null;

  const activeMessages = useMemo(() => {
    if (!activeConversationId) return [];
    const currentUserId = builder?.id || currentUser?._id || "";
    return messages.filter((msg) => {
      const isMine = msg.fromId === currentUserId && msg.toId === activeConversationId;
      const isOther = msg.toId === currentUserId && msg.fromId === activeConversationId;
      return isMine || isOther;
    });
  }, [messages, activeConversationId, builder?.id, currentUser?._id]);

  const refreshDashboard = async () => {
    const dashboard = await getBuilderDashboard();
    setData(dashboard);
  };

  useEffect(() => {
    if (!builder) return;
    setProfileForm({
      name: builder.name || "",
      specialty: builder.specialty || "",
      experienceYears: String(builder.experienceYears || 1),
      location: builder.location || "",
      phone: builder.phone || "",
      whatsapp: builder.whatsapp || "",
      languages: (builder.languages || []).join(", "),
      services: (builder.services || []).join(", "),
      bio: builder.bio || "",
      responseTime: builder.responseTime || "",
      startingAt: String(builder.startingAt || ""),
      completionRate: builder.stats.completionRate || "",
      avgDelivery: builder.stats.avgDelivery || "",
      repeatClients: builder.stats.repeatClients || "",
    });
  }, [builder]);

  const handleSubmitProposal = async () => {
    if (!proposalRequestId) return;
    try {
      await submitProposal(String(proposalRequestId), {
        builderId: builder?.id || "neoncraft",
        builder: builder?.name || currentUser?.username || "Builder",
        price: Number(proposalPrice),
        delivery: proposalEta,
        eta: proposalEta,
        specs: proposalSpecs,
        partsList: proposalParts
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        message: proposalMessage,
      });
      setProposalRequestId(null);
      setProposalPrice("");
      setProposalSpecs("");
      setProposalParts("");
      setProposalMessage("");
      await refreshDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit proposal");
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, currentStatus: string) => {
    const statusFlow = ["Pending", "Accepted", "In Progress", "Completed", "Delivered"];
    const index = statusFlow.indexOf(currentStatus);
    const nextStatus = statusFlow[Math.min(index + 1, statusFlow.length - 1)];
    if (nextStatus === currentStatus) return;
    try {
      await updateOrderStatus(orderId, nextStatus);
      await refreshDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update order status");
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !activeConversation) return;
    try {
      await sendMessage({
        fromId: builder?.id || currentUser?._id || "",
        toId: activeConversation.otherUserId,
        fromName: builder?.name || currentUser?.username || "Builder",
        toName: activeConversation.otherName,
        text: chatInput.trim(),
      });
      setChatInput("");
      await refreshDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    }
  };

  const handleSaveProfile = async () => {
    try {
      setProfileMessage("");
      const payload = new FormData();
      payload.append("name", profileForm.name.trim());
      payload.append("specialty", profileForm.specialty.trim());
      payload.append("experienceYears", String(Number(profileForm.experienceYears) || 1));
      payload.append("location", profileForm.location.trim());
      payload.append("phone", profileForm.phone.trim());
      payload.append("whatsapp", profileForm.whatsapp.trim());
      payload.append("languages", profileForm.languages.trim());
      payload.append("services", profileForm.services.trim());
      payload.append("bio", profileForm.bio.trim());
      payload.append("responseTime", profileForm.responseTime.trim());
      payload.append("startingAt", String(Number(profileForm.startingAt) || 0));
      payload.append("completionRate", profileForm.completionRate.trim());
      payload.append("avgDelivery", profileForm.avgDelivery.trim());
      payload.append("repeatClients", profileForm.repeatClients.trim());
      if (profileImageFile) {
        payload.append("profileImage", profileImageFile);
      }
      await updateBuilderProfile(payload);
      setProfileMessage("Profile updated successfully.");
      setProfileImageFile(null);
      await refreshDashboard();
    } catch (err) {
      setProfileMessage(err instanceof Error ? err.message : "Failed to update profile");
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
            <span className="text-foreground font-medium">Builder Dashboard</span>
          </div>
        </div>
      </div>

      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">Builder <span className="text-primary">Dashboard</span></h1>
                <Badge className="bg-primary/15 text-primary border-primary/25 border text-[10px]"><Award className="w-3 h-3 mr-1" />{builder?.badge || "Builder"}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">{currentUser?.username || builder?.name || "Builder"} • {builder?.builds || 0} builds completed</p>
            </div>
            <div className="flex gap-2">
              <Link to={`/builders/${builder?.id || "neoncraft"}`}><Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5 text-xs"><Eye className="w-3.5 h-3.5" />View Profile</Button></Link>
            </div>
          </div>


          {/* Revenue Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "This Month", value: data?.stats.monthRevenue || "$0", icon: DollarSign, change: "+18%" },
              { label: "Active Projects", value: String(data?.stats.activeProjects || 0), icon: Package, change: "" },
              { label: "Open Requests", value: String(data?.stats.openRequests || 0), icon: Eye, change: "" },
              { label: "Avg Rating", value: String(data?.stats.avgRating || 0), icon: Star, change: `${builder?.reviews || 0} reviews` },
            ].map((s) => (
              <div key={s.label} className="bg-card border border-border/40 rounded-lg p-4">
                <div className="flex items-center justify-between mb-1">
                  <s.icon className="w-4 h-4 text-primary" />
                  {s.change && <span className="text-[10px] text-green-400">{s.change}</span>}
                </div>
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Earnings Chart */}
          <div className="bg-card border border-border/40 rounded-lg p-5 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-sm flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" />Revenue Overview</h2>
              <div className="flex gap-1">
                {["Week", "Month", "Year"].map((p) => (
                  <button key={p} className={`px-2 py-1 rounded text-[10px] font-medium ${p === "Month" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>{p}</button>
                ))}
              </div>
            </div>
            <div className="flex items-end gap-1.5 h-32">
              {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full rounded-t bg-primary/50 hover:bg-primary transition-colors" style={{ height: `${h}%` }} />
                  <span className="text-[9px] text-muted-foreground">{["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"][i]}</span>
                </div>
              ))}
            </div>
          </div>

          <Tabs defaultValue="requests" className="space-y-5">
            <TabsList className="bg-card border border-border/40">
              <TabsTrigger value="requests">Open Requests ({openRequests.length})</TabsTrigger>
              <TabsTrigger value="projects">Active Projects ({activeProjects.length})</TabsTrigger>
              <TabsTrigger value="messages">Messages</TabsTrigger>
              <TabsTrigger value="profile">Profile Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="requests" className="space-y-3">
              {openRequests.map((req, i) => (
                <div key={req.id} className="bg-card border border-border/40 rounded-lg p-5" style={{ animation: `fadeInUp 0.4s ease-out ${i * 0.08}s both` }}>
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-md bg-primary/15 flex items-center justify-center text-primary font-bold text-xs">{(req.name || "Buyer").slice(0, 2).toUpperCase()}</div>
                        <div>
                          <h3 className="font-bold text-sm">{req.name || "Buyer"}</h3>
                          <p className="text-[10px] text-muted-foreground">New request</p>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">{req.notes || "No additional notes."}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge className="bg-primary/15 text-primary border-0 text-[10px]">{req.useCase}</Badge>
                        <Badge className="bg-primary/10 text-primary border-0 text-[10px]">{req.style}</Badge>
                        <Badge className="bg-secondary text-foreground border-0 text-[10px]">{formatBudget(req.budget)}</Badge>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" onClick={() => setProposalRequestId(String(req.id))} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1 h-7 text-xs"><Send className="w-3 h-3" />Send Proposal</Button>
                      <Button size="sm" variant="outline" className="border-border/40 h-7 text-xs">Details</Button>
                    </div>
                  </div>
                  {proposalRequestId === String(req.id) && (
                    <div className="mt-4 p-3 border border-border/30 rounded-md space-y-2">
                      <p className="text-xs font-semibold text-primary">Submit structured offer</p>
                      <Input value={proposalPrice} onChange={(e) => setProposalPrice(e.target.value)} placeholder="Price quote (e.g. 3200)" className="text-xs" />
                      <Input value={proposalEta} onChange={(e) => setProposalEta(e.target.value)} placeholder="ETA (e.g. 12 days)" className="text-xs" />
                      <Input value={proposalSpecs} onChange={(e) => setProposalSpecs(e.target.value)} placeholder="Specs summary" className="text-xs" />
                      <Input value={proposalParts} onChange={(e) => setProposalParts(e.target.value)} placeholder="Parts list (comma separated)" className="text-xs" />
                      <Textarea value={proposalMessage} onChange={(e) => setProposalMessage(e.target.value)} placeholder="Notes/recommendations" className="text-xs min-h-[70px]" />
                      <Button onClick={handleSubmitProposal} disabled={!proposalPrice || !proposalSpecs || !proposalMessage} size="sm" className="h-7 text-xs">Submit Offer</Button>
                    </div>
                  )}
                </div>
              ))}
              {openRequests.length === 0 && (
                <div className="bg-card border border-border/40 rounded-lg p-6 text-sm text-muted-foreground">
                  No open requests currently. Check back soon for new buyer requirements.
                </div>
              )}
            </TabsContent>

            <TabsContent value="projects" className="space-y-3">
              {activeProjects.map((proj) => (
                <div key={proj.id} className="bg-card border border-border/40 rounded-lg p-5">
                  <div className="flex flex-col md:flex-row gap-5">
                    <img src={proj.image} alt="" className="w-full md:w-28 h-28 rounded-lg object-cover" />
                    <div className="flex-1 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-bold">{proj.title}</h3>
                          <p className="text-xs text-muted-foreground">{proj.id} • for buyer • {proj.date}</p>
                        </div>
                        <span className="text-lg font-bold text-primary">{proj.budget}</span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium">{proj.progress}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${proj.progress}%` }} />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleUpdateOrderStatus(proj.id, proj.status)} variant="outline" className="border-border/40 h-7 text-xs">Update Status</Button>
                        <Button size="sm" variant="outline" className="border-border/40 gap-1 h-7 text-xs"><MessageSquare className="w-3 h-3" />Message</Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {activeProjects.length === 0 && (
                <div className="bg-card border border-border/40 rounded-lg p-6 text-sm text-muted-foreground">
                  No active projects yet. Accept a buyer request to start building.
                </div>
              )}
            </TabsContent>

            <TabsContent value="messages">
              <div className="bg-card border border-border/40 rounded-lg overflow-hidden">
                <div className="grid md:grid-cols-3 min-h-[350px]">
                  <div className="border-r border-border/30">
                    {conversationList.length === 0 && (
                      <div className="p-4 text-xs text-muted-foreground">No conversations yet.</div>
                    )}
                    {conversationList.map((conversation) => (
                      <button
                        key={conversation.id}
                        type="button"
                        onClick={() => setSelectedConversationId(conversation.id)}
                        className={`w-full text-left p-3 border-b border-border/20 hover:bg-secondary/30 transition-colors ${activeConversationId === conversation.id ? "bg-secondary/20" : ""}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-md bg-primary/15 flex items-center justify-center text-primary font-bold text-xs">{conversation.otherName.slice(0, 2).toUpperCase()}</div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-xs">{conversation.otherName}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{conversation.preview}</p>
                          </div>
                          <p className="text-[10px] text-muted-foreground">{conversation.time}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                  <div className="col-span-2 flex flex-col">
                    <div className="p-3 border-b border-border/30"><p className="font-medium text-xs">{activeConversation?.otherName || "No Messages"}</p></div>
                    <div className="flex-1 p-4 space-y-3">
                      {activeMessages.map((msg) => {
                        const isMine = msg.fromId === (builder?.id || currentUser?._id || "");
                        return (
                        <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                          <div className={`${isMine ? "bg-primary/15 rounded-br-none" : "bg-secondary/50 rounded-bl-none"} rounded-lg px-3 py-2 max-w-[80%]`}>
                            <p className="text-xs">{msg.text}</p>
                            <p className="text-[10px] text-muted-foreground mt-1">{msg.time}</p>
                          </div>
                        </div>
                      );
                      })}
                      {activeMessages.length === 0 && (
                        <p className="text-xs text-muted-foreground">No messages in this conversation yet.</p>
                      )}
                    </div>
                    <div className="p-3 border-t border-border/30 flex gap-2">
                      <Input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder={activeConversation ? "Type a message..." : "Select a conversation"} className="bg-secondary/30 border-border/40 text-xs" disabled={!activeConversation} />
                      <Button onClick={handleSendMessage} disabled={!activeConversation} className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0 text-xs">Send</Button>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="profile">
              <div className="bg-card border border-border/40 rounded-lg p-5 space-y-4">
                <h3 className="font-semibold text-sm">Update Public Builder Profile</h3>
                <div className="grid md:grid-cols-2 gap-3 items-end">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Profile image</p>
                    <Input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      onChange={(e) => setProfileImageFile(e.target.files?.[0] || null)}
                      className="text-xs"
                    />
                  </div>
                  {(profileImageFile || builder?.profileImage) && (
                    <div className="flex items-center gap-3">
                      <img
                        src={profileImageFile ? URL.createObjectURL(profileImageFile) : builder?.profileImage}
                        alt="Builder profile"
                        className="w-12 h-12 rounded-md object-cover border border-border/40"
                      />
                      <p className="text-xs text-muted-foreground">Visible to buyers and admin</p>
                    </div>
                  )}
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  <Input value={profileForm.name} onChange={(e) => setProfileForm((prev) => ({ ...prev, name: e.target.value }))} placeholder="Display name" className="text-xs" />
                  <Input value={profileForm.specialty} onChange={(e) => setProfileForm((prev) => ({ ...prev, specialty: e.target.value }))} placeholder="Specialty" className="text-xs" />
                  <Input type="number" value={profileForm.experienceYears} onChange={(e) => setProfileForm((prev) => ({ ...prev, experienceYears: e.target.value }))} placeholder="Experience years" className="text-xs" />
                  <Input value={profileForm.location} onChange={(e) => setProfileForm((prev) => ({ ...prev, location: e.target.value }))} placeholder="Location" className="text-xs" />
                  <Input value={profileForm.phone} onChange={(e) => setProfileForm((prev) => ({ ...prev, phone: e.target.value }))} placeholder="Phone number" className="text-xs" />
                  <Input value={profileForm.whatsapp} onChange={(e) => setProfileForm((prev) => ({ ...prev, whatsapp: e.target.value }))} placeholder="WhatsApp number" className="text-xs" />
                  <Input value={profileForm.languages} onChange={(e) => setProfileForm((prev) => ({ ...prev, languages: e.target.value }))} placeholder="Languages (comma separated)" className="text-xs" />
                  <Input value={profileForm.services} onChange={(e) => setProfileForm((prev) => ({ ...prev, services: e.target.value }))} placeholder="Services (comma separated)" className="text-xs" />
                  <Input value={profileForm.responseTime} onChange={(e) => setProfileForm((prev) => ({ ...prev, responseTime: e.target.value }))} placeholder="Response time (e.g. < 12 hours)" className="text-xs" />
                  <Input type="number" value={profileForm.startingAt} onChange={(e) => setProfileForm((prev) => ({ ...prev, startingAt: e.target.value }))} placeholder="Starting price" className="text-xs" />
                  <Input value={profileForm.completionRate} onChange={(e) => setProfileForm((prev) => ({ ...prev, completionRate: e.target.value }))} placeholder="Completion rate (e.g. 98%)" className="text-xs" />
                  <Input value={profileForm.avgDelivery} onChange={(e) => setProfileForm((prev) => ({ ...prev, avgDelivery: e.target.value }))} placeholder="Avg delivery (e.g. 10 days)" className="text-xs" />
                  <Input value={profileForm.repeatClients} onChange={(e) => setProfileForm((prev) => ({ ...prev, repeatClients: e.target.value }))} placeholder="Repeat clients (e.g. 35%)" className="text-xs" />
                </div>
                <Textarea value={profileForm.bio} onChange={(e) => setProfileForm((prev) => ({ ...prev, bio: e.target.value }))} placeholder="Write your profile bio..." className="text-xs min-h-[90px]" />
                <Button onClick={handleSaveProfile} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5 text-xs">
                  <Save className="w-3.5 h-3.5" />
                  Save Profile
                </Button>
                {profileMessage && (
                  <p className={`text-xs ${profileMessage.includes("success") ? "text-green-400" : "text-destructive"}`}>{profileMessage}</p>
                )}
              </div>
            </TabsContent>
          </Tabs>
          {error && <p className="text-sm text-destructive mt-4">{error}</p>}
        </div>
      </section>
    </div>
  );
};

export default BuilderDashboard;
