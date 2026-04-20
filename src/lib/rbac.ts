export const Role = Object.freeze({
  BUYER: "buyer",
  BUILDER: "builder",
  ADMIN: "admin",
} as const);

export const RolePermissions = Object.freeze({
  [Role.BUYER]: [
    "create_request",
    "edit_request",
    "delete_request",
    "view_offers",
    "accept_offer",
    "reject_offer",
    "send_message",
    "receive_message",
    "make_payment",
    "track_order",
    "submit_review",
  ],
  [Role.BUILDER]: [
    "view_requests",
    "submit_offer",
    "edit_offer",
    "withdraw_offer",
    "send_message",
    "receive_message",
    "update_order_status",
    "manage_profile",
    "upload_portfolio",
  ],
  [Role.ADMIN]: [
    "view_all_users",
    "approve_builder",
    "suspend_user",
    "delete_user",
    "moderate_requests",
    "moderate_offers",
    "manage_disputes",
    "control_payments",
    "view_reports",
    "manage_content",
  ],
} as const);

export const RoleBlueprint = Object.freeze({
  [Role.BUYER]: {
    purpose: "End user who requests custom PC builds and hires builders.",
    capabilities: RolePermissions[Role.BUYER],
    dataAccess: [
      "profile",
      "requests",
      "offers_received",
      "messages",
      "orders",
      "payments",
      "reviews_given",
    ],
    keyActions: [
      "submit_build_request",
      "compare_offers",
      "hire_builder",
      "track_progress",
      "rate_builder",
    ],
  },
  [Role.BUILDER]: {
    purpose: "Professional who responds to requests and builds PCs.",
    capabilities: RolePermissions[Role.BUILDER],
    dataAccess: [
      "profile",
      "portfolio",
      "offers_sent",
      "messages",
      "assigned_orders",
      "reviews_received",
      "ratings",
      "verification_status",
    ],
    keyActions: [
      "browse_requests",
      "send_proposals",
      "communicate_with_buyers",
      "deliver_builds",
      "maintain_reputation",
    ],
  },
  [Role.ADMIN]: {
    purpose: "Platform controller ensuring trust, safety, and operations.",
    capabilities: RolePermissions[Role.ADMIN],
    dataAccess: [
      "all_users",
      "builders_pending_approval",
      "all_requests",
      "all_offers",
      "disputes",
      "transactions",
      "reports",
      "system_logs",
    ],
    keyActions: [
      "approve_or_reject_builders",
      "resolve_disputes",
      "monitor_platform_activity",
      "enforce_policies",
    ],
  },
} as const);

export const RoleRelationFlow = Object.freeze([
  "Buyer creates a request",
  "Builder views request and submits an offer",
  "Buyer accepts offer which creates an order",
  "Builder fulfills the order",
  "Buyer completes the order and leaves a review",
  "Admin oversees everything",
]);
