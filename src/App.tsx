import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
// import Builds from "./pages/Builds.tsx";
import BuildDetail from "./pages/BuildDetail.tsx";
import Builders from "./pages/Builders.tsx";
import BuilderProfile from "./pages/BuilderProfile.tsx";
import BuildRequest from "./pages/BuildRequest.tsx";
import Marketplace from "./pages/Marketplace.tsx";
import Login from "./pages/Login.tsx";
import BuyerDashboard from "./pages/BuyerDashboard.tsx";
import BuilderDashboard from "./pages/BuilderDashboard.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import ProtectedRoute from "@/components/ProtectedRoute.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<Index />} />
          {/* <Route path="/builds" element={<Builds />} /> */}
          <Route path="/builds/:id" element={<BuildDetail />} />
          <Route path="/builders" element={<Builders />} />
          <Route path="/builders/:id" element={<BuilderProfile />} />
          <Route
            path="/request"
            element={
              <ProtectedRoute allowedRoles={["buyer"]}>
                <BuildRequest />
              </ProtectedRoute>
            }
          />
          <Route path="/marketplace" element={<ProtectedRoute><Marketplace /></ProtectedRoute>} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard/buyer"
            element={
              <ProtectedRoute allowedRoles={["buyer"]}>
                <BuyerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/builder"
            element={
              <ProtectedRoute allowedRoles={["builder"]}>
                <BuilderDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
