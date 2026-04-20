import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Package, MessageSquare, Bell, Star, Clock, CheckCircle, Truck, ChevronRight } from "lucide-react";
import { acceptProposal, getBuyerDashboard, sendMessage } from "@/lib/api";
import type { BuyerDashboardResponse } from "@/lib/types";
import { getCurrentUser } from "@/lib/auth";
import { Role, RoleBlueprint, RoleRelationFlow } from "@/lib/rbac";

const statusColors: Record<string, string> = {
  Pending: "bg-primary/20 text-primary",
  Accepted: "bg-primary/20 text-primary",
  "In Progress": "bg-primary/20 text-primary",
  Completed: "bg-green-500/20 text-green-400",
  Delivered: "bg-green-500/20 text-green-400",
};

const statusSteps = ["Pending", "Accepted", "In Progress", "Completed", "Delivered"];
const statusIcons = [Clock, CheckCircle, Package, CheckCircle, Truck];
const buyerBlueprint = RoleBlueprint[Role.BUYER];

const toLabel = (value: string) =>
  value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const BuyerDashboard = () => {
  const [data, setData] = useState<BuyerDashboardResponse | null>(null);
  const [error, setError] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const currentUser = getCurrentUser();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setError("");
        const dashboard = await getBuyerDashboard();
        setData(dashboard);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      }
    };

    fetchDashboard();
  }, []);

  const orders = data?.orders || [];
  const proposals = [...(data?.proposals || [])]
  .filter(p => p.status !== "Accepted") // Filter out accepted proposals
  .sort((a, b) => Number(a.price) - Number(b.price));
  const notifications = data?.notifications || [];

  const messages = data?.messages || [];
  const conversationList = useMemo(() => {
    const currentUserId = currentUser?._id || "";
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
  }, [messages, currentUser?._id]);

  const activeConversationId = selectedConversationId || conversationList[0]?.id || null;
  const activeConversation = conversationList.find((conv) => conv.id === activeConversationId) || null;

  const activeMessages = useMemo(() => {
    if (!activeConversationId) return [];
    const currentUserId = currentUser?._id || "";
    return messages.filter((msg) => {
      const isMine = msg.fromId === currentUserId && msg.toId === activeConversationId;
      const isOther = msg.toId === currentUserId && msg.fromId === activeConversationId;
      return isMine || isOther;
    });
  }, [messages, activeConversationId, currentUser?._id]);

  const refreshDashboard = async () => {
    const dashboard = await getBuyerDashboard();
    setData(dashboard);
  };

  const handleAcceptProposal = async (proposalId: string) => {
    try {
      await acceptProposal(proposalId);
      await refreshDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to accept proposal");
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !activeConversation) return;
    try {
      await sendMessage({
        fromId: currentUser?._id || "",
        toId: activeConversation.otherUserId,
        fromName: currentUser?.username || "Buyer",
        toName: activeConversation.otherName,
        text: chatInput.trim(),
      });
      setChatInput("");
      await refreshDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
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
            <span className="text-foreground font-medium">Dashboard</span>
          </div>
        </div>
      </div>

      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-3">
            <div>
              <h1 className="text-2xl font-bold">Welcome back, <span className="text-primary">{currentUser?.username || "User"}</span></h1>
              <p className="text-sm text-muted-foreground mt-1">Manage your builds, proposals, and messages</p>
            </div>
            <Link to="/request">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5 text-sm"><Plus className="w-4 h-4" /> New Build Request</Button>
            </Link>
          </div>

          {/* <div className="bg-card border border-border/40 rounded-lg p-4 mb-6 space-y-4">
            <div>
              <h2 className="font-semibold text-sm">Buyer Role Overview</h2>
              <p className="text-xs text-muted-foreground mt-1">{buyerBlueprint.purpose}</p>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <p className="text-xs font-medium mb-2">Capabilities</p>
                <div className="flex flex-wrap gap-1.5">
                  {buyerBlueprint.capabilities.map((item) => (
                    <Badge key={item} variant="secondary" className="text-[10px]">
                      {toLabel(item)}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium mb-2">Data Access</p>
                <div className="flex flex-wrap gap-1.5">
                  {buyerBlueprint.dataAccess.map((item) => (
                    <Badge key={item} variant="secondary" className="text-[10px]">
                      {toLabel(item)}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium mb-2">Key Actions</p>
                <div className="flex flex-wrap gap-1.5">
                  {buyerBlueprint.keyActions.map((item) => (
                    <Badge key={item} variant="secondary" className="text-[10px]">
                      {toLabel(item)}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium mb-2">Platform Flow</p>
              <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                {RoleRelationFlow.map((step, index) => (
                  <div key={step} className="flex items-center gap-2">
                    <span className="px-2 py-1 rounded bg-secondary border border-border/30 text-foreground">
                      {toLabel(step)}
                    </span>
                    {index < RoleRelationFlow.length - 1 ? <ChevronRight className="w-3 h-3" /> : null}
                  </div>
                ))}
              </div>
            </div>
          </div> */}

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[
              { label: "Active Orders", value: String(data?.stats.activeOrders || 0), icon: Package, color: "text-primary" },
              { label: "Proposals", value: String(data?.stats.proposals || 0), icon: Star, color: "text-primary" },
              { label: "Messages", value: String(data?.stats.messages || 0), icon: MessageSquare, color: "text-primary" },
              { label: "Notifications", value: String(data?.stats.notifications || 0), icon: Bell, color: "text-primary" },
            ].map((s) => (
              <div key={s.label} className="bg-card border border-border/40 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                  <span className="text-xl font-bold">{s.value}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          <Tabs defaultValue="orders" className="space-y-5">
            <TabsList className="bg-card border border-border/40">
              <TabsTrigger value="orders">My Orders</TabsTrigger>
              <TabsTrigger value="proposals">Proposals ({proposals.length})</TabsTrigger>
              <TabsTrigger value="messages">Messages</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
            </TabsList>

            <TabsContent value="orders" className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-card border border-border/40 rounded-lg p-5">
                  <div className="flex flex-col md:flex-row gap-5">
                    <img src={order.image} alt="" className="w-full md:w-28 h-28 rounded-lg object-cover" />
                    <div className="flex-1 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-bold">{order.title}</h3>
                          <p className="text-xs text-muted-foreground">{order.id} • by {order.builder} • {order.date}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={`${statusColors[order.status]} border-0 text-[10px]`}>{order.status}</Badge>
                          <span className="font-bold text-primary text-sm">{order.budget}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {statusSteps.map((s, i) => {
                          const Icon = statusIcons[i];
                          const currentIdx = statusSteps.indexOf(order.status);
                          const isActive = i <= currentIdx;
                          return (
                            <div key={s} className="flex items-center gap-1 flex-1">
                              <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${isActive ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                                <Icon className="w-3 h-3" />
                              </div>
                              {i < statusSteps.length - 1 && (
                                <div className={`h-0.5 flex-1 ${i < currentIdx ? "bg-primary" : "bg-border"}`} />
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex justify-between text-[10px] text-muted-foreground">
                        {statusSteps.map((s) => <span key={s}>{s}</span>)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent>

<TabsContent value="proposals" className="space-y-3">
  {proposals.length > 0 && (
    <p className="text-xs text-muted-foreground mb-3">
      Compare offers by price, ETA, and parts list before accepting.
    </p>
  )}
  
  {proposals.length === 0 && data?.proposals?.length === 0 && (
    <div className="bg-card border border-border/40 rounded-lg p-6 text-sm text-muted-foreground">
      No offers yet. Builders will appear here when they respond to your request.
    </div>
  )}
  
  {proposals.length === 0 && data?.proposals?.length > 0 && (
    <div className="bg-card border border-border/40 rounded-lg p-6 text-sm">
      <div className="flex items-center gap-3">
        <CheckCircle className="w-5 h-5 text-green-500" />
        <div>
          <p className="font-medium text-foreground">Proposal Accepted!</p>
          <p className="text-xs text-muted-foreground mt-1">
            You've accepted a proposal for this request. Track your order progress in the <strong>My Orders</strong> tab.
          </p>
        </div>
      </div>
    </div>
  )}
  
  {proposals.map((p, i) => (
    <div key={p.id} className="bg-card border border-border/40 rounded-lg p-5" style={{ animation: `fadeInUp 0.4s ease-out ${i * 0.08}s both` }}>
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-primary/15 flex items-center justify-center text-primary font-bold text-xs">
              {p.builder[0]}{p.builder[1]}
            </div>
            <div>
              <h3 className="font-bold text-sm">{p.builder}</h3>
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 text-primary fill-primary" />
                <span className="text-[10px]">{p.rating}</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{p.message}</p>
          <p className="text-[10px] text-muted-foreground">{p.specs}</p>
          {p.partsList?.length ? (
            <div className="flex flex-wrap gap-1">
              {p.partsList.slice(0, 5).map((part) => (
                <Badge key={part} variant="secondary" className="text-[10px]">
                  {part}
                </Badge>
              ))}
            </div>
          ) : null}
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className="text-xl font-bold text-primary">${Number(p.price).toLocaleString()}</span>
          <span className="text-[10px] text-muted-foreground">Est. {p.delivery}</span>
          <div className="flex gap-2 mt-1">
            <Button 
              size="sm" 
              onClick={() => handleAcceptProposal(p.id)} 
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-7 text-xs"
            >
              Accept
            </Button>
            <Button size="sm" variant="outline" className="border-border/40 h-7 text-xs">Chat</Button>
          </div>
        </div>
      </div>
    </div>
  ))}
</TabsContent>


         {/* <TabsContent value="proposals" className="space-y-3">
  {proposals.length > 0 && (
    <p className="text-xs text-muted-foreground mb-3">
      Compare offers by price, ETA, and parts list before accepting.
    </p>
  )}
  {proposals.length === 0 && (
    <div className="bg-card border border-border/40 rounded-lg p-6 text-sm text-muted-foreground">
      {data?.proposals?.length > 0 
        ? "You've accepted a proposal for this request. Check 'My Orders' to track progress."
        : "No offers yet. Builders will appear here when they respond to your request."}
    </div>
  )}
  {proposals.map((p, i) => (

                <div key={p.id} className="bg-card border border-border/40 rounded-lg p-5" style={{ animation: `fadeInUp 0.4s ease-out ${i * 0.08}s both` }}>
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-md bg-primary/15 flex items-center justify-center text-primary font-bold text-xs">{p.builder[0]}{p.builder[1]}</div>
                        <div>
                          <h3 className="font-bold text-sm">{p.builder}</h3>
                          <div className="flex items-center gap-1"><Star className="w-3 h-3 text-primary fill-primary" /><span className="text-[10px]">{p.rating}</span></div>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">{p.message}</p>
                      <p className="text-[10px] text-muted-foreground">{p.specs}</p>
                      {p.partsList?.length ? (
                        <div className="flex flex-wrap gap-1">
                          {p.partsList.slice(0, 5).map((part) => (
                            <Badge key={part} variant="secondary" className="text-[10px]">
                              {part}
                            </Badge>
                          ))}
                        </div>
                      ) : null}
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-xl font-bold text-primary">${Number(p.price).toLocaleString()}</span>
                      <span className="text-[10px] text-muted-foreground">Est. {p.delivery}</span>
                      <div className="flex gap-2 mt-1">
                        <Button size="sm" onClick={() => handleAcceptProposal(p.id)} className="bg-primary text-primary-foreground hover:bg-primary/90 h-7 text-xs">Accept</Button>
                        <Button size="sm" variant="outline" className="border-border/40 h-7 text-xs">Chat</Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent> */}

            <TabsContent value="messages">
              <div className="bg-card border border-border/40 rounded-lg overflow-hidden">
                <div className="grid md:grid-cols-3 min-h-[400px]">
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
                    <div className="p-3 border-b border-border/30 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-md bg-primary/15 flex items-center justify-center text-primary font-bold text-[10px]">{activeConversation?.otherName?.slice(0, 2).toUpperCase() || "--"}</div>
                      <div><p className="font-medium text-xs">{activeConversation?.otherName || "No Messages"}</p><p className="text-[10px] text-muted-foreground">Conversation</p></div>
                    </div>
                    <div className="flex-1 p-4 space-y-3 overflow-y-auto">
                      {activeMessages.map((msg) => {
                        const isMine = msg.fromId === (currentUser?._id || "");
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

            <TabsContent value="notifications" className="space-y-2">
              {notifications.length === 0 && (
                <div className="bg-card border border-border/40 rounded-lg p-4 text-sm text-muted-foreground">
                  No notifications right now.
                </div>
              )}
              {notifications.map((n) => (
                <div key={n.id} className={`bg-card border border-border/40 rounded-lg p-3 flex items-center gap-3 ${n.unread ? "border-l-2 border-l-primary" : ""}`}>
                  <Bell className={`w-4 h-4 shrink-0 ${n.unread ? "text-primary" : "text-muted-foreground"}`} />
                  <div className="flex-1">
                    <p className={`text-xs ${n.unread ? "font-medium" : "text-muted-foreground"}`}>{n.text}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{n.time}</p>
                  </div>
                </div>
              ))}
            </TabsContent>
          </Tabs>
          {error && <p className="text-sm text-destructive mt-4">{error}</p>}
        </div>
      </section>
    </div>
  );
};

export default BuyerDashboard;
