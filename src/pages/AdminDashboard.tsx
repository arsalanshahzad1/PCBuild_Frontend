import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import {adminApproveBuilder, adminDeleteUser, adminModerateOffer,adminModerateRequest,adminUpdateUserStatus,
  getAdminOverview,} from "@/lib/api";
import type { AdminOverview } from "@/lib/types";
import { Role, RolePermissions } from "@/lib/rbac";
import {Shield, Users, Building2, ShoppingBag, FileText, AlertTriangle, CheckCircle, XCircle, Clock, Search,
 Filter,RefreshCw,Download,Activity,UserCheck,UserX,Trash2,Mail,Calendar,DollarSign, Tag,
  Eye, MoreVertical, Loader2,} from "lucide-react";

const adminPermissions = RolePermissions[Role.ADMIN];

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

// Modal Component
const ActionModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  actionType = "default",
  isLoading = false,
  itemName = ""
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  actionType?: "danger" | "warning" | "success" | "default";
  isLoading?: boolean;
  itemName?: string;
}) => {
  if (!isOpen) return null;

  const getButtonStyles = () => {
    switch (actionType) {
      case "danger":
        return "bg-destructive text-destructive-foreground hover:bg-destructive/90";
      case "warning":
        return "bg-yellow-600 text-white hover:bg-yellow-700";
      case "success":
        return "bg-primary text-primary-foreground hover:bg-primary/90";
      default:
        return "bg-primary text-primary-foreground hover:bg-primary/90";
    }
  };

  const getIcon = () => {
    switch (actionType) {
      case "danger":
        return <AlertTriangle className="w-6 h-6 text-destructive" />;
      case "warning":
        return <AlertTriangle className="w-6 h-6 text-yellow-600" />;
      case "success":
        return <CheckCircle className="w-6 h-6 text-primary" />;
      default:
        return <Shield className="w-6 h-6 text-primary" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-lg shadow-xl max-w-md w-full animate-in zoom-in-95 duration-200">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-full bg-secondary">
              {getIcon()}
            </div>
            <h3 className="text-xl font-semibold text-foreground">{title}</h3>
          </div>

          <p className="text-muted-foreground mb-6">
            {message} {itemName && <span className="font-semibold text-foreground">"{itemName}"</span>}?
          </p>

          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 rounded-lg border border-border hover:bg-secondary transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className={`px-4 py-2 rounded-lg transition-all disabled:opacity-50 flex items-center gap-2 ${getButtonStyles()}`}
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [workingId, setWorkingId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  // Modal states
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: string;
    id: string;
    itemName?: string;
    action: () => Promise<{ message: string }>;
    title: string;
    message: string;
    actionType: "danger" | "warning" | "success" | "default";
  } | null>(null);

  const load = async () => {
    try {
      setError("");
      const response = await getAdminOverview();
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin dashboard");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const doAction = async (id: string, action: () => Promise<{ message: string }>) => {
    try {
      setWorkingId(id);
      setActionMessage("");
      const result = await action();
      setActionMessage(result.message);
      await load();
      setTimeout(() => setActionMessage(""), 3000);
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : "Action failed");
      setTimeout(() => setActionMessage(""), 3000);
    } finally {
      setWorkingId("");
      setModalState(null);
    }
  };
const openModal = (
  id: string,
  action: () => Promise<{ message: string }>,
  type: string,
  itemName?: string
) => {
  const modalConfig: Record<string, any> = {
    approveBuilder: {
      title: "Approve Builder",
      message: `Are you sure you want to approve this builder`,
      actionType: "success",
    },
    suspendUser: {
      title: "Suspend User",
      message: `Are you sure you want to suspend this user`,
      actionType: "warning",
    },
    activateUser: {
      title: "Activate User",
      message: `Are you sure you want to activate this user`,
      actionType: "success",
    },
    deleteUser: {
      title: "Delete User",
      message: `Are you sure you want to permanently delete this user`,
      actionType: "danger",
    },
    completeRequest: {
      title: "Complete Request",
      message: `Are you sure you want to mark this request as completed`,
      actionType: "success",
    },
    cancelRequest: {
      title: "Cancel Request",
      message: `Are you sure you want to cancel this build request`,
      actionType: "danger",
    },
    resetRequest: {
      title: "Reset Request",
      message: `Are you sure you want to reset this request to 'Open' status`,
      actionType: "warning",
    },
    approveOffer: {
      title: "Approve Offer",
      message: `Are you sure you want to approve this offer`,
      actionType: "success",
    },
    rejectOffer: {
      title: "Reject Offer",
      message: `Are you sure you want to reject this offer`,
      actionType: "danger",
    },
    resetOffer: {
      title: "Reset Offer",
      message: `Are you sure you want to reset this offer to pending`,
      actionType: "warning",
    },
  };

  const config = modalConfig[type];
  setModalState({
    isOpen: true,
    type,
    id,
    itemName,
    action,
    title: config.title,
    message: config.message,
    actionType: config.actionType,
  });
};




  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "active":
      case "approved":
        return "bg-green-500/10 text-green-600 border-green-200";
      case "pending":
        return "bg-yellow-500/10 text-yellow-600 border-yellow-200";
      case "suspended":
      case "rejected":
      case "cancelled":
        return "bg-red-500/10 text-red-600 border-red-200";
      case "closed":
        return "bg-gray-500/10 text-gray-600 border-gray-200";
      default:
        return "bg-blue-500/10 text-blue-600 border-blue-200";
    }
  };

  const requests = (data?.admin_data?.all_requests || []) as Array<{
    _id: string;
    name?: string;
    useCase?: string;
    budget?: string;
    status?: string;
  }>;

  const offers = (data?.admin_data?.all_offers || []) as Array<{
    _id: string;
    builder?: string;
    price?: number;
    status?: string;
  }>;

  const filteredUsers = data?.users?.filter(user =>
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Action Modal */}
      {modalState && (
        <ActionModal
          isOpen={modalState.isOpen}
          onClose={() => setModalState(null)}
          onConfirm={() => doAction(modalState.id, modalState.action)}
          title={modalState.title}
          message={modalState.message}
          actionType={modalState.actionType}
          isLoading={workingId === modalState.id}
          itemName={modalState.itemName}
        />
      )}

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                Admin Dashboard
              </h1>
              <p className="text-muted-foreground mt-2">
                Manage users, moderate content, and monitor platform activity
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        {(error || actionMessage) && (
          <div className={`mb-6 p-4 rounded-lg border ${error || actionMessage.toLowerCase().includes("failed")
              ? "bg-destructive/10 border-destructive/20 text-destructive"
              : "bg-primary/10 border-primary/20 text-primary"
            }`}>
            <div className="flex items-center gap-2">
              {error || actionMessage.toLowerCase().includes("failed") ? (
                <XCircle className="w-5 h-5" />
              ) : (
                <CheckCircle className="w-5 h-5" />
              )}
              <p className="text-sm font-medium">{error || actionMessage}</p>
            </div>
          </div>
        )}

        {data && (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { label: "Builders", value: data.totals.builders, icon: Building2, trend: "+12%" },
                { label: "Buyers", value: data.totals.buyers, icon: Users, trend: "+8%" },
                { label: "Requests", value: data.totals.buildRequests, icon: FileText, trend: "+5" },
                { label: "Orders", value: data.totals.orders, icon: ShoppingBag, trend: "0" },
              ].map((item) => (
                <div key={item.label} className="group bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-2 rounded-lg bg-secondary">
                      <item.icon className="w-5 h-5 text-primary" />
                    </div>
                    {item.trend !== "0" && (
                      <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
                        {item.trend}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
                    <p className="text-3xl font-bold text-foreground">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Tabs Navigation */}
            <div className="border-b border-border mb-6">
              <nav className="flex gap-6">
                {["overview", "users", "moderation"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-3 px-1 text-sm font-medium transition-all duration-200 relative capitalize ${activeTab === tab
                        ? "text-primary border-b-2 border-primary"
                        : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </nav>
            </div>

            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Admin Permissions */}
                {/* <div className="bg-card border border-border rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Shield className="w-5 h-5 text-primary" />
                    <h2 className="text-lg font-semibold text-foreground">Admin Capabilities</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {adminPermissions.map((item) => (
                      <span
                        key={item}
                        className="text-xs px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground border border-border"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div> */}

                {/* Pending Approvals */}
                <div className="bg-card border border-border rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-yellow-600" />
                      <h2 className="text-lg font-semibold text-foreground">Pending Approvals</h2>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {data.pendingBuilders.length} builders awaiting review
                    </span>
                  </div>
                  {data.pendingBuilders.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                      <p className="text-muted-foreground">All clear! No pending approvals.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {data.pendingBuilders.map((user) => (
                        <div
                          key={user._id}
                          className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 border border-border hover:border-primary/50 transition-all duration-200"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <Building2 className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{user.username}</p>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(user.status)}`}>
                              {user.status}
                            </span>
                            <button
                              disabled={workingId === user._id}
                              onClick={() => openModal(user._id, () => adminApproveBuilder(user._id), "approveBuilder", user.username)}
                              className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 text-sm font-medium flex items-center gap-2"
                            >
                              <UserCheck className="w-4 h-4" />
                              Approve
                            </button>
                            <button
                              disabled={workingId === user._id}
                              onClick={() => openModal(user._id, () => adminUpdateUserStatus(user._id, "suspended"), "suspendUser", user.username)}
                              className="px-3 py-1.5 rounded-md border border-destructive/30 text-destructive hover:bg-destructive/10 transition-all duration-200 disabled:opacity-50 text-sm font-medium flex items-center gap-2"
                            >
                              <UserX className="w-4 h-4" />
                              Suspend
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-card border border-border rounded-lg p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Activity className="w-5 h-5 text-primary" />
                      <h3 className="text-lg font-semibold text-foreground">Platform Activity</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center p-3 bg-secondary/30 rounded-lg">
                        <span className="text-sm text-muted-foreground">Disputes</span>
                        <span className="text-2xl font-bold text-foreground">{data.admin_data?.disputes?.length || 0}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-secondary/30 rounded-lg">
                        <span className="text-sm text-muted-foreground">Transactions</span>
                        <span className="text-2xl font-bold text-foreground">{data.admin_data?.transactions?.length || 0}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-secondary/30 rounded-lg">
                        <span className="text-sm text-muted-foreground">Reports</span>
                        <span className="text-2xl font-bold text-foreground">{data.admin_data?.reports?.length || 0}</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Shield className="w-5 h-5 text-primary" />
                      <h3 className="text-lg font-semibold text-foreground">Trust & Safety</h3>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-muted-foreground">Verified Builders</span>
                        <span className="font-semibold text-foreground">{data.trust?.verifiedBuilders || 0}</span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-muted-foreground">Refund Policy</span>
                        <span className={`text-sm font-medium ${data.trust?.refundPolicyEnabled ? 'text-green-600' : 'text-red-600'}`}>
                          {data.trust?.refundPolicyEnabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-muted-foreground">Warranty Info</span>
                        <span className={`text-sm font-medium ${data.trust?.warrantyInfoEnabled ? 'text-green-600' : 'text-red-600'}`}>
                          {data.trust?.warrantyInfoEnabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === "users" && (
              <div className="bg-card border border-border rounded-lg">
                <div className="p-6 border-b border-border">
                  <div className="flex flex-col sm:flex-row gap-4 justify-between">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        type="text"
                        placeholder="Search users by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>
                    <button className="px-4 py-2 rounded-lg border border-border bg-card hover:bg-secondary transition-all flex items-center gap-2 text-sm">
                      <Filter className="w-4 h-4" />
                      Filter
                    </button>
                  </div>
                </div>
                <div className="divide-y divide-border">
                  {filteredUsers.length === 0 ? (
                    <div className="text-center py-12">
                      <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No users found</p>
                    </div>
                  ) : (
                    filteredUsers.map((user) => (
                      <div
                        key={user._id}
                        className="p-4 hover:bg-secondary/30 transition-colors group"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center">
                              {user.profilePicture ? (
                                <img src={user.profilePicture.startsWith("http") ? user.profilePicture : `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}`.replace("/api", `/${user.profilePicture.replace(/^\/+/, "")}`)} alt={user.username} className="w-full h-full object-cover" />
                              ) : (
                                <Users className="w-5 h-5 text-primary" />
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-medium text-foreground">{user.username}</p>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(user.status)}`}>
                                  {user.status}
                                </span>
                                <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground border border-border">
                                  {user.role}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 mt-1">
                                <p className="text-sm text-muted-foreground">{user.email}</p>
                                <span className="text-xs text-muted-foreground">
                                  Joined: {new Date(user.createdAt).toLocaleDateString()}
                                </span>
                                {user.role === "builder" && (user.builderProfile?.specialty || user.builderProfile?.location) ? (
                                  <span className="text-xs text-muted-foreground">
                                    {user.builderProfile?.specialty || "Builder"} {user.builderProfile?.location ? `• ${user.builderProfile.location}` : ""}
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              disabled={workingId === user._id}
                              onClick={() => openModal(user._id, () => adminUpdateUserStatus(user._id, "active"), "activateUser", user.username)}
                              className="p-2 rounded-md hover:bg-green-100 dark:hover:bg-green-950/20 text-green-600 transition-colors disabled:opacity-50"
                              title="Activate"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              disabled={workingId === user._id}
                              onClick={() => openModal(user._id, () => adminUpdateUserStatus(user._id, "suspended"), "suspendUser", user.username)}
                              className="p-2 rounded-md hover:bg-yellow-100 dark:hover:bg-yellow-950/20 text-yellow-600 transition-colors disabled:opacity-50"
                              title="Suspend"
                            >
                              <AlertTriangle className="w-4 h-4" />
                            </button>
                            <button
                              disabled={workingId === user._id}
                              onClick={() => openModal(user._id, () => adminDeleteUser(user._id), "deleteUser", user.username)}
                              className="p-2 rounded-md hover:bg-red-100 dark:hover:bg-red-950/20 text-red-600 transition-colors disabled:opacity-50"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Moderation Tab */}
            {activeTab === "moderation" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Requests Queue */}
             

{/* Requests Queue */}

<div className="bg-card border border-border rounded-lg p-6">
  <div className="flex items-center justify-between mb-4">
    <div className="flex items-center gap-2">
      <FileText className="w-5 h-5 text-primary" />
      <h3 className="text-lg font-semibold text-foreground">Requests Queue</h3>
    </div>
    <span className="text-sm text-muted-foreground">{requests.length} total</span>
  </div>
  <div className="space-y-3 max-h-[500px] overflow-y-auto">
    {requests.length === 0 ? (
      <div className="text-center py-8">
        <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground">No requests to moderate</p>
      </div>
    ) : (
      requests.map((request) => (
        <div key={request._id} className="p-3 rounded-lg bg-secondary/30 border border-border">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <p className="font-medium text-foreground">{request.name || "Anonymous"}</p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <Tag className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{request.useCase}</span>
                <DollarSign className="w-3 h-3 text-muted-foreground ml-2" />
                <span className="text-xs text-muted-foreground">{formatBudget(request.budget)}</span>
              </div>
            </div>
            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}>
              {request.status || "Pending"}
            </span>
          </div>
          <div className="flex gap-2 mt-3">
            {/* Only show action buttons for non-terminal statuses */}
            {request.status !== "Completed" && request.status !== "Cancelled" && (
              <>
                <button
                  onClick={() => openModal(request._id, () => adminModerateRequest(request._id, "Completed"), "completeRequest", request.name)}
                  className="flex-1 px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm disabled:opacity-50"
                  disabled={workingId === request._id}
                >
                  Approve & Complete
                </button>
                <button
                  onClick={() => openModal(request._id, () => adminModerateRequest(request._id, "Cancelled"), "cancelRequest", request.name)}
                  className="flex-1 px-3 py-1.5 rounded-md border border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors text-sm disabled:opacity-50"
                  disabled={workingId === request._id}
                >
                  Reject
                </button>
              </>
            )}
            {/* Show reset button for completed/cancelled requests */}
            {(request.status === "Completed" || request.status === "Cancelled") && (
              <button
                onClick={() => openModal(request._id, () => adminModerateRequest(request._id, "Open"), "resetRequest", request.name)}
                className="flex-1 px-3 py-1.5 rounded-md border border-border hover:bg-secondary transition-colors text-sm disabled:opacity-50"
                disabled={workingId === request._id}
              >
                Reset to Open
              </button>
            )}
          </div>
        </div>
      ))
    )}
  </div>
</div>


                {/* Offers Queue */}
                <div className="bg-card border border-border rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="w-5 h-5 text-primary" />
                      <h3 className="text-lg font-semibold text-foreground">Offers Queue</h3>
                    </div>
                    <span className="text-sm text-muted-foreground">{offers.length} total</span>
                  </div>
                  <div className="space-y-3 max-h-[500px] overflow-y-auto">
                    {offers.length === 0 ? (
                      <div className="text-center py-8">
                        <ShoppingBag className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                        <p className="text-muted-foreground">No offers to moderate</p>
                      </div>
                    ) : (
                      offers.map((offer) => (
                        <div key={offer._id} className="p-3 rounded-lg bg-secondary/30 border border-border">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-medium text-foreground">{offer.builder || "Unknown Builder"}</p>
                              <p className="text-lg font-semibold text-primary mt-1">
                                ${Number(offer.price || 0).toLocaleString()}
                              </p>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(offer.status)}`}>
                              {offer.status || "Pending"}
                            </span>
                          </div>
                          <div className="flex gap-2 mt-3">
                            <button
                              onClick={() => openModal(offer._id, () => adminModerateOffer(offer._id, "Accepted"), "approveOffer", offer.builder)}
                              className="flex-1 px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm disabled:opacity-50"
                              disabled={workingId === offer._id}
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => openModal(offer._id, () => adminModerateOffer(offer._id, "Rejected"), "rejectOffer", offer.builder)}
                              className="flex-1 px-3 py-1.5 rounded-md border border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors text-sm disabled:opacity-50"
                              disabled={workingId === offer._id}
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => openModal(offer._id, () => adminModerateOffer(offer._id, "Pending"), "resetOffer", offer.builder)}
                              className="flex-1 px-3 py-1.5 rounded-md border border-border hover:bg-secondary transition-colors text-sm disabled:opacity-50"
                              disabled={workingId === offer._id}
                            >
                              Reset
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );  
};

export default AdminDashboard;