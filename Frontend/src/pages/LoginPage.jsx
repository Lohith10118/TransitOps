import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { gsap } from "gsap";
import { Truck, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DEMO_ACCOUNTS = [
  { role: "Fleet Manager", email: "bob@transitops.com" },
  { role: "Driver", email: "girish@transitops.com" },
  { role: "Safety Officer", email: "sarah@transitops.com" },
  { role: "Financial Analyst", email: "anna@transitops.com" },
];

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("lohith@transitops.com");
  const [password, setPassword] = useState("password123");
  const [formError, setFormError] = useState(null);

  const truckRef = useRef(null);
  const logoRef = useRef(null);
  const cardRef = useRef(null);
  const headlightRef = useRef(null);
  const cloud1 = useRef(null);
  const cloud2 = useRef(null);
  const cloud3 = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline();

    // Drifting clouds — slow, ambient, looping
    gsap.to(cloud1.current, { x: 60, duration: 18, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(cloud2.current, { x: -80, duration: 24, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(cloud3.current, { x: 40, duration: 14, repeat: -1, yoyo: true, ease: "sine.inOut" });

    // Truck drives in from off-screen left
    tl.fromTo(
      truckRef.current,
      { x: "-30vw", opacity: 0 },
      { x: 0, opacity: 1, duration: 1.6, ease: "power2.out" }
    )
      // headlight glow pulses on once the truck "arrives"
      .fromTo(
        headlightRef.current,
        { opacity: 0, scale: 0.6 },
        { opacity: 1, scale: 1, duration: 0.4, ease: "power1.out" },
        "-=0.3"
      )
      // logo fades in
      .fromTo(
        logoRef.current,
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.2"
      )
      // login card slides up from the bottom
      .fromTo(
        cardRef.current,
        { opacity: 0, y: 60 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
        "-=0.2"
      );

    // subtle truck bob loop, starts after entrance
    gsap.to(truckRef.current, { y: -4, duration: 1.2, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.6 });

    return () => tl.kill();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);
    try {
      await login(email, password);
      const dest = location.state?.from?.pathname || "/";
      navigate(dest, { replace: true });
    } catch (err) {
      setFormError(err.message);
      gsap.fromTo(cardRef.current, { x: -8 }, { x: 0, duration: 0.4, ease: "elastic.out(1, 0.4)" });
    }
  }

  return (
    <div className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-base">
      {/* night sky gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% -10%, #1b2438 0%, #0b1220 55%, #060a13 100%)",
        }}
      />

      {/* drifting clouds */}
      <div ref={cloud1} className="absolute left-[10%] top-[16%] h-16 w-40 rounded-full bg-white/[0.04] blur-2xl" />
      <div ref={cloud2} className="absolute right-[15%] top-[24%] h-20 w-56 rounded-full bg-white/[0.03] blur-3xl" />
      <div ref={cloud3} className="absolute left-[40%] top-[10%] h-12 w-32 rounded-full bg-white/[0.04] blur-2xl" />

      {/* logo */}
      <div ref={logoRef} className="relative z-10 mb-8 flex items-center gap-2 opacity-0">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber text-base">
          <Truck className="h-5 w-5" />
        </div>
        <span className="font-display text-2xl font-semibold tracking-tight text-text">TransitOps</span>
      </div>

      {/* login card */}
      <div ref={cardRef} className="relative z-10 w-full max-w-sm rounded-2xl border border-hairline bg-surface/90 p-7 opacity-0 shadow-2xl backdrop-blur">
        <h1 className="font-display text-xl font-semibold text-text">Fleet Command sign in</h1>
        <p className="mt-1 text-sm text-text-muted">Sign in to manage vehicles, drivers, and dispatch.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          {formError && (
            <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-dim px-3 py-2 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {formError}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="mt-5 border-t border-hairline pt-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-text-muted">Demo accounts (password: password123)</p>
          <div className="flex flex-wrap gap-1.5">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.email}
                type="button"
                onClick={() => { setEmail(a.email); setPassword("password123"); }}
                className="rounded-full border border-hairline bg-surface-raised px-2.5 py-1 text-xs text-text-muted transition-colors hover:text-teal"
              >
                {a.role}
              </button>
            ))}
          </div>
          <p className="mt-4 text-center text-sm text-text-muted">
            New to TransitOps?{" "}
            <Link to="/register" className="text-teal hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      {/* road with truck driving across it */}
      <div className="absolute bottom-0 left-0 right-0 z-0 h-28">
        <div className="absolute inset-0 bg-[#0a0f1a]" />
        <div className="route-line absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2" />
        <div ref={truckRef} className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <div ref={headlightRef} className="absolute -left-6 top-3 h-10 w-14 rounded-full bg-amber/25 blur-xl opacity-0" />
          <Truck className="relative h-10 w-10 text-text drop-shadow-[0_0_12px_rgba(245,165,36,0.5)]" />
        </div>
      </div>
    </div>
  );
}
