import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { gsap } from "gsap";
import { Truck, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ROLE_OPTIONS = [
  { value: "fleet_manager", label: "Fleet Manager", desc: "Oversees fleet assets, maintenance, and lifecycle" },
  { value: "driver", label: "Driver", desc: "Creates trips, assigns vehicles, monitors deliveries" },
  { value: "safety_officer", label: "Safety Officer", desc: "Tracks license validity and driver compliance" },
  { value: "financial_analyst", label: "Financial Analyst", desc: "Reviews costs, fuel, and profitability" },
];

async function registerApi(payload) {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || data.error || "Registration failed");
  }
  return data;
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    roleName: "fleet_manager",
  });
  const [formError, setFormError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const cardRef = useRef(null);
  const logoRef = useRef(null);
  const truckRef = useRef(null);
  const headlightRef = useRef(null);
  const cloud1 = useRef(null);
  const cloud2 = useRef(null);
  const cloud3 = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline();
    gsap.to(cloud1.current, { x: 60, duration: 18, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(cloud2.current, { x: -80, duration: 24, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(cloud3.current, { x: 40, duration: 14, repeat: -1, yoyo: true, ease: "sine.inOut" });

    tl.fromTo(truckRef.current, { x: "-30vw", opacity: 0 }, { x: 0, opacity: 1, duration: 1.6, ease: "power2.out" })
      .fromTo(headlightRef.current, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "power1.out" }, "-=0.3")
      .fromTo(logoRef.current, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, "-=0.2")
      .fromTo(cardRef.current, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, "-=0.2");

    gsap.to(truckRef.current, { y: -4, duration: 1.2, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.6 });
    return () => tl.kill();
  }, []);

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);

    if (form.password !== form.confirmPassword) {
      setFormError("Passwords do not match.");
      gsap.fromTo(cardRef.current, { x: -8 }, { x: 0, duration: 0.4, ease: "elastic.out(1, 0.4)" });
      return;
    }

    setLoading(true);
    try {
      await registerApi({
        username: form.username,
        email: form.email,
        password: form.password,
        roleName: form.roleName,
      });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      setFormError(err.message);
      gsap.fromTo(cardRef.current, { x: -8 }, { x: 0, duration: 0.4, ease: "elastic.out(1, 0.4)" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-base">
      {/* night sky */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(120% 80% at 50% -10%, #1b2438 0%, #0b1220 55%, #060a13 100%)" }}
      />

      {/* clouds */}
      <div ref={cloud1} className="absolute left-[10%] top-[16%] h-16 w-40 rounded-full bg-white/[0.04] blur-2xl" />
      <div ref={cloud2} className="absolute right-[15%] top-[24%] h-20 w-56 rounded-full bg-white/[0.03] blur-3xl" />
      <div ref={cloud3} className="absolute left-[40%] top-[10%] h-12 w-32 rounded-full bg-white/[0.04] blur-2xl" />

      {/* logo */}
      <div ref={logoRef} className="relative z-10 mb-6 flex items-center gap-2 opacity-0">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber text-base">
          <Truck className="h-5 w-5" />
        </div>
        <span className="font-display text-2xl font-semibold tracking-tight text-text">TransitOps</span>
      </div>

      {/* card */}
      <div ref={cardRef} className="relative z-10 w-full max-w-md rounded-2xl border border-hairline bg-surface/90 p-7 opacity-0 shadow-2xl backdrop-blur">
        {success ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <CheckCircle2 className="h-12 w-12 text-teal" />
            <h1 className="font-display text-xl font-semibold text-text">Account Created!</h1>
            <p className="text-sm text-text-muted">Redirecting to sign in…</p>
          </div>
        ) : (
          <>
            <h1 className="font-display text-xl font-semibold text-text">Create your account</h1>
            <p className="mt-1 text-sm text-text-muted">Join TransitOps to manage your fleet operations.</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="username">Username</Label>
                  <Input id="username" value={form.username} onChange={(e) => set("username", e.target.value)} placeholder="john_doe" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-email">Email</Label>
                  <Input id="reg-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="john@company.com" required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-password">Password</Label>
                  <Input id="reg-password" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="Min 6 chars" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input id="confirm-password" type="password" value={form.confirmPassword} onChange={(e) => set("confirmPassword", e.target.value)} placeholder="Repeat password" required />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Role</Label>
                <div className="grid grid-cols-2 gap-2">
                  {ROLE_OPTIONS.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => set("roleName", r.value)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs transition-all ${
                        form.roleName === r.value
                          ? "border-teal bg-teal-dim text-teal"
                          : "border-hairline bg-surface-raised text-text-muted hover:border-teal/40"
                      }`}
                    >
                      <div className="font-semibold">{r.label}</div>
                      <div className="mt-0.5 text-[10px] opacity-70">{r.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-dim px-3 py-2 text-sm text-danger">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {formError}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating account…" : "Create account"}
              </Button>
            </form>

            <div className="mt-5 border-t border-hairline pt-4 text-center">
              <p className="text-sm text-text-muted">
                Already have an account?{" "}
                <Link to="/login" className="text-teal hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </>
        )}
      </div>

      {/* road with truck */}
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
