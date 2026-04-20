import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getCurrentUser, isAuthenticated } from "@/lib/auth";

type ProtectedRouteProps = {
  children: ReactNode;
  allowedRoles?: Array<"buyer" | "builder" | "admin">;
};

const roleHomePath: Record<string, string> = {
  buyer: "/dashboard/buyer",
  builder: "/dashboard/builder",
  admin: "/dashboard/admin",
};

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles?.length) {
    const role = String(getCurrentUser()?.role || "").toLowerCase();
    if (!allowedRoles.includes(role as "buyer" | "builder" | "admin")) {
      return <Navigate to={roleHomePath[role] || "/"} replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;
