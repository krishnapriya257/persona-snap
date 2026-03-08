import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import FloatingParticles from "@/components/FloatingParticles";
import { Eye, EyeOff, ArrowRight, Sparkles } from "lucide-react";
import { toast } from "sonner";

const signupSteps = ["name", "username", "password", "email", "birthdate", "gender"] as const;
type Step = typeof signupSteps[number];

const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    email: "",
    birthdate: "",
    gender: "",
  });

  const calculateAge = (bd: string) => {
    const birth = new Date(bd);
    return Math.floor((Date.now() - birth.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
  };

  const handleLogin = async () => {
    if (!loginEmail || !loginPassword) return;
    setIsSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });
    setIsSubmitting(false);
    if (error) toast.error(error.message);
  };

  const handleGoogleSignIn = async () => {
    const { error } = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (error) toast.error(error instanceof Error ? error.message : "Google sign-in failed");
  };

  const handleSignupNext = async () => {
    const key = signupSteps[currentStep];
    if (!formData[key]) return;

    if (currentStep < signupSteps.length - 1) {
      setCurrentStep((p) => p + 1);
    } else {
      setIsSubmitting(true);
      const age = calculateAge(formData.birthdate);
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            username: formData.username,
          },
          emailRedirectTo: window.location.origin,
        },
      });
      if (error) {
        toast.error(error.message);
        setIsSubmitting(false);
        return;
      }
      // Update profile with additional data
      if (data.user) {
        // Small delay for trigger to create profile
        await new Promise((r) => setTimeout(r, 1000));
        await supabase.from("profiles").update({
          birthdate: formData.birthdate,
          gender: formData.gender,
          age,
        }).eq("user_id", data.user.id);
      }
      setIsSubmitting(false);
      toast.success("Account created! Welcome to Snap.");
    }
  };

  const stepLabels: Record<Step, string> = {
    name: "What's your name?",
    username: "Choose a username",
    password: "Create a password",
    email: "Your email address",
    birthdate: "When were you born?",
    gender: "How do you identify?",
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      <FloatingParticles />
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-accent/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-5xl mx-4 grid grid-cols-1 lg:grid-cols-2 gap-0 glass-card-elevated overflow-hidden min-h-[550px]"
      >
        {/* Left - Branding */}
        <div className="gradient-primary p-10 lg:p-16 flex flex-col justify-center items-start relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="absolute rounded-full border border-primary-foreground/20" style={{
                width: `${(i + 1) * 120}px`, height: `${(i + 1) * 120}px`,
                top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
              }} />
            ))}
          </div>
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <h1 className="text-6xl lg:text-8xl font-display font-bold text-primary-foreground tracking-tight">SNAP</h1>
            <div className="flex items-center gap-2 mt-3">
              <Sparkles className="w-5 h-5 text-primary-foreground/80" />
              <p className="text-primary-foreground/80 font-body text-lg font-light">PersonaPulse</p>
            </div>
            <p className="text-primary-foreground/60 mt-6 text-sm max-w-xs leading-relaxed">
              Discover your personality. Track your growth. Unlock your potential.
            </p>
          </motion.div>
        </div>

        {/* Right - Forms */}
        <div className="p-10 lg:p-16 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {mode === "login" ? (
              <motion.div key="login" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div>
                  <h2 className="text-2xl font-display font-bold text-foreground">Welcome back</h2>
                  <p className="text-muted-foreground text-sm mt-1">Sign in to continue your journey</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">Email</label>
                    <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground"
                      placeholder="Enter your email" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">Password</label>
                    <div className="relative">
                      <input type={showPassword ? "text" : "password"} value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground pr-12"
                        placeholder="Enter your password" onKeyDown={(e) => e.key === "Enter" && handleLogin()} />
                      <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                  <button onClick={handleLogin} disabled={isSubmitting}
                    className="w-full py-3 rounded-xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-all glow-primary disabled:opacity-50">
                    {isSubmitting ? "Signing in..." : "Sign In"}
                  </button>

                  {/* Divider */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-xs text-muted-foreground">or</span>
                    <div className="flex-1 h-px bg-border" />
                  </div>

                  {/* Google Sign In */}
                  <button onClick={handleGoogleSignIn}
                    className="w-full py-3 rounded-xl bg-secondary border border-border text-foreground font-medium hover:bg-secondary/80 transition-all flex items-center justify-center gap-3">
                    <svg width="18" height="18" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Continue with Google
                  </button>
                </div>
                <p className="text-center text-sm text-muted-foreground">
                  Don't have an account?{" "}
                  <button onClick={() => setMode("signup")} className="text-primary font-semibold hover:underline">Create Account</button>
                </p>
              </motion.div>
            ) : (
              <motion.div key="signup" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div>
                  <h2 className="text-2xl font-display font-bold text-foreground">Create Account</h2>
                  <p className="text-muted-foreground text-sm mt-1">Step {currentStep + 1} of {signupSteps.length}</p>
                  <div className="flex gap-1.5 mt-3">
                    {signupSteps.map((_, i) => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= currentStep ? "gradient-primary" : "bg-secondary"}`} />
                    ))}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div key={currentStep} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4">
                    <label className="text-lg font-medium text-foreground block">{stepLabels[signupSteps[currentStep]]}</label>
                    {signupSteps[currentStep] === "gender" ? (
                      <div className="grid grid-cols-3 gap-3">
                        {["Male", "Female", "Other"].map((g) => (
                          <button key={g} onClick={() => setFormData((p) => ({ ...p, gender: g }))}
                            className={`py-3 rounded-xl border text-sm font-medium transition-all ${formData.gender === g ? "border-primary bg-primary/10 text-primary" : "border-border bg-secondary text-foreground hover:border-primary/50"}`}>
                            {g}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <input
                        type={signupSteps[currentStep] === "password" ? "password" : signupSteps[currentStep] === "birthdate" ? "date" : signupSteps[currentStep] === "email" ? "email" : "text"}
                        value={formData[signupSteps[currentStep]]}
                        onChange={(e) => setFormData((p) => ({ ...p, [signupSteps[currentStep]]: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground"
                        placeholder={`Enter your ${signupSteps[currentStep]}`}
                        onKeyDown={(e) => e.key === "Enter" && handleSignupNext()}
                      />
                    )}
                    <button onClick={handleSignupNext} disabled={isSubmitting}
                      className="w-full py-3 rounded-xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-all glow-primary flex items-center justify-center gap-2 disabled:opacity-50">
                      {isSubmitting ? "Creating..." : currentStep === signupSteps.length - 1 ? "Complete" : "Continue"} <ArrowRight size={18} />
                    </button>
                  </motion.div>
                </AnimatePresence>

                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs text-muted-foreground">or</span>
                  <div className="flex-1 h-px bg-border" />
                </div>

                <button onClick={handleGoogleSignIn}
                  className="w-full py-3 rounded-xl bg-secondary border border-border text-foreground font-medium hover:bg-secondary/80 transition-all flex items-center justify-center gap-3">
                  <svg width="18" height="18" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </button>

                <p className="text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <button onClick={() => { setMode("login"); setCurrentStep(0); }} className="text-primary font-semibold hover:underline">Sign In</button>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthPage;
