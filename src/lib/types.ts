export type Build = {
  id: number;
  title: string;
  builderId: string;
  builderName: string;
  price: number;
  rating: number;
  reviewCount: number;
  tag: string;
  likes: number;
  specs: string;
  description: string;
  image: string;
  gallery: string[];
  details: Record<string, string>;
};

export type BuilderReview = {
  user: string;
  rating: number;
  text: string;
  date: string;
};

export type Builder = {
  id: string;
  name: string;
  avatar: string;
  profileImage?: string;
  specialty: string;
  experienceYears?: number;
  location: string;
  phone?: string;
  whatsapp?: string;
  languages?: string[];
  services?: string[];
  rating: number;
  reviews: number;
  builds: number;
  verified: boolean;
  badge: string;
  responseTime: string;
  startingAt: number;
  joined: string;
  bio: string;
  stats: {
    completionRate: string;
    avgDelivery: string;
    repeatClients: string;
  };
  reviewsList: BuilderReview[];
  portfolio?: {
    id: number;
    title: string;
    image: string;
    tag: string;
  }[];
};

export type BuildRequestPayload = {
  useCase: string;
  style: string;
  budget:
    | string
    | {
        min: number;
        max: number;
        currency?: string;
      };
  brands: string;
  notes: string;
  name: string;
  email: string;
};

export type Order = {
  id: string;
  title: string;
  builderId: string;
  builder: string;
  buyerId: string;
  status: "Pending" | "Accepted" | "In Progress" | "Completed" | "Delivered";
  budget: string;
  date: string;
  image: string;
  progress: number;
};

export type Proposal = {
  id: string;
  requestId: string;
  builderId: string;
  builder: string;
  price: number;
  delivery: string;
  rating: number;
  specs: string;
  partsList?: string[];
  eta?: string;
  message: string;
  status: string;
};

export type BuildRequest = BuildRequestPayload & {
  id: string;
  status: string;
  buyerId?: string;
  createdAt?: string;
};

export type AdminOverview = {
  totals: {
    builders: number;
    buyers: number;
    admins: number;
    buildRequests: number;
    proposals: number;
    orders: number;
    disputes: number;
  };
  trust: {
    verifiedBuilders: number;
    pendingBuilderApprovals: number;
    refundPolicyEnabled: boolean;
    warrantyInfoEnabled: boolean;
  };
  users: Array<{
    createdAt: string | number | Date;
    _id: string;
    username: string;
    email: string;
    role: string;
    status: string;
    approved?: boolean;
    profilePicture?: string;
    builderProfile?: {
      specialty?: string;
      location?: string;
    };
  }>;
  pendingBuilders: Array<{
    _id: string;
    username: string;
    email: string;
    role: string;
    status: string;
    approved?: boolean;
  }>;
  admin_data?: {
    users: Array<{
      _id: string;
      username: string;
      email: string;
      role: string;
      status: string;
      approved?: boolean;
    }>;
    builders_pending_approval: Array<{
      _id: string;
      username: string;
      email: string;
      role: string;
      status: string;
      approved?: boolean;
    }>;
    all_requests: Array<Record<string, unknown>>;
    all_offers: Array<Record<string, unknown>>;
    disputes: Array<Record<string, unknown>>;
    transactions: Array<Record<string, unknown>>;
    reports: Array<Record<string, unknown>>;
    system_logs: Array<Record<string, unknown>>;
  };
};

export type Notification = {
  id: number;
  userId: string;
  text: string;
  time: string;
  unread: boolean;
};

export type ChatMessage = {
  id: number;
  fromId: string;
  toId: string;
  fromName: string;
  toName: string;
  text: string;
  time: string;
};

export type BuyerDashboardResponse = {
  stats: {
    activeOrders: number;
    proposals: number;
    messages: number;
    notifications: number;
  };
  orders: Order[];
  proposals: Proposal[];
  notifications: Notification[];
  messages: ChatMessage[];
};

export type BuilderDashboardResponse = {
  builder: Builder | null;
  openRequests: Array<BuildRequestPayload & { id: string; status: string; buyerId?: string }>;
  activeProjects: Order[];
  messages: ChatMessage[];
  notifications: Notification[];
  stats: {
    monthRevenue: string;
    activeProjects: number;
    openRequests: number;
    avgRating: number;
  };
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: {
    _id: string;
    username: string;
    email: string;
    role: string;
    createdAt?: string;
    profilePicture?: string;
  };
};
