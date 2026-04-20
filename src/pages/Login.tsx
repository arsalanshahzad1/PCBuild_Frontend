import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Cpu, Mail, Lock, User, ArrowRight, Eye, EyeOff, Zap, Shield, Package, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signin, signup } from "@/lib/api";
import { getCurrentUser, isAuthenticated, saveSession } from "@/lib/auth";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"buyer" | "builder">("buyer");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated()) {
      const user = getCurrentUser();
      if (user?.role === "admin") navigate("/dashboard/admin");
      else if (user?.role === "builder") navigate("/dashboard/builder");
      else navigate("/dashboard/buyer");
    }
  }, [navigate]);

  const onSubmit = async () => {
    try {
      setLoading(true);
      setError("");
      if (!isLogin && password !== confirmPassword) throw new Error("Passwords do not match");
      const payload = isLogin
        ? await signin({ identifier: email, password })
        : await signup({ username, email, password, role: role === "builder" ? "builder" : "buyer" });
      saveSession(payload);
      if (payload.user.role === "admin") navigate("/dashboard/admin");
      else if (payload.user.role === "builder") navigate("/dashboard/builder");
      else navigate("/dashboard/buyer");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: Shield, label: "Vetted builders" },
    { icon: Zap, label: "Real-time config" },
    { icon: Package, label: "Parts marketplace" },
    { icon: BarChart2, label: "Benchmark tools" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center relative px-4 overflow-hidden">

      {/* ── Background image ── */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1518770660439-4636190af475?w=1800&auto=format&fit=crop&q=80')",
        }}
      />
      {/* Dark overlay so existing theme colours stay readable */}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
      {/* Subtle grid on top */}
      <div className="absolute inset-0 bg-grid opacity-10" />

      {/* ── Card ── */}
      <div
        className="relative z-10 w-full max-w-3xl flex rounded-xl overflow-hidden border border-border/40 shadow-2xl"
        style={{ animation: "scaleIn 0.4s ease-out" }}
      >
        {/* Sidebar */}
        <div className="hidden md:flex flex-col w-56 bg-card border-r border-border/40 p-7 shrink-0">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center shrink-0">
              <Cpu className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-gradient">RigForge</span>
          </Link>

          <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-mono mb-6 leading-relaxed">
            Custom PC<br />marketplace &amp;<br />build platform
          </p>

          <div className="mt-auto flex flex-col gap-3">
            {features.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5">
                <Icon className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="text-[11px] text-muted-foreground font-mono">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Main panel */}
        <div className="flex-1 bg-background p-8 flex flex-col justify-center">

          {/* Mobile logo */}
          <Link to="/" className="flex md:hidden items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Cpu className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-gradient">RigForge</span>
          </Link>

          {/* Tabs */}
          <div className="flex border-b border-border/40 mb-7">
            {(["login", "signup"] as const).map((tab) => {
              const active = (tab === "login") === isLogin;
              return (
                <button
                  key={tab}
                  onClick={() => setIsLogin(tab === "login")}
                  className={`px-5 py-2.5 text-xs font-semibold capitalize relative transition-colors ${
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab === "login" ? "Sign in" : "Create account"}
                  {active && (
                    <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-primary rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          <h1 className="text-xl font-bold mb-1">
            {isLogin ? "Welcome back" : "Create account"}
          </h1>
          <p className="text-[10px] text-muted-foreground font-mono tracking-wider uppercase mb-6">
            {isLogin ? "// enter credentials to continue" : "// join the rigforge community"}
          </p>

          {/* Role toggle (signup only) */}
          {!isLogin && (
            <div className="flex gap-1 p-1 bg-secondary/50 rounded-md border border-border/40 mb-5">
              {(["buyer", "builder"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`flex-1 py-1.5 rounded text-xs font-semibold capitalize transition-all ${
                    role === r
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-3">
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono">
                  Full name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Jane Smith"
                    className="pl-9 bg-secondary/30 border-border/40 font-mono text-xs h-10"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="you@example.com"
                  className="pl-9 bg-secondary/30 border-border/40 font-mono text-xs h-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••"
                  className="pl-9 pr-10 bg-secondary/30 border-border/40 font-mono text-xs h-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••"
                    className="pl-9 bg-secondary/30 border-border/40 font-mono text-xs h-10"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          {isLogin && (
            <div className="text-right mt-2 mb-1">
              <a href="#" className="text-[10px] text-primary hover:underline font-mono">
                Forgot password?
              </a>
            </div>
          )}

          <Button
            onClick={onSubmit}
            disabled={loading}
            className="w-full mt-5 bg-primary text-primary-foreground hover:bg-primary/90 group text-xs font-semibold h-10"
          >
            {loading ? "Please wait..." : isLogin ? "Sign in" : "Create account"}
            <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
          </Button>

          {error && (
            <p className="text-[11px] text-destructive text-center mt-3 font-mono">{error}</p>
          )}

          <p className="text-center text-[11px] text-muted-foreground font-mono mt-4">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary hover:underline font-semibold"
            >
              {isLogin ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;