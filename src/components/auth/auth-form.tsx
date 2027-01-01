"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Github, Chrome, Facebook, Linkedin, Twitter, Loader2, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Mode = "login" | "register" | "forgot" | "reset";
const providers = [
  { id: "google", label: "Google", icon: Chrome }, { id: "github", label: "GitHub", icon: Github },
  { id: "facebook", label: "Facebook", icon: Facebook }, { id: "linkedin", label: "LinkedIn", icon: Linkedin },
  { id: "twitter", label: "X", icon: Twitter }
];

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false); const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(""); const [error, setError] = useState("");
  const title = mode === "login" ? "Welcome back" : mode === "register" ? "Create your account" : mode === "forgot" ? "Forgot password?" : "Choose a new password";
  const subtitle = mode === "login" ? "Enter your details to access your workspace." : mode === "register" ? "Get started with your secure workspace." : mode === "forgot" ? "We'll email you a secure password reset link." : "Use a strong password you haven't used before.";
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setMessage(""); setLoading(true);
    try {
      if (mode === "login") {
        const r = await authClient.signIn.email({ email, password, callbackURL: "/dashboard" }); if (r.error) throw new Error(r.error.message); router.push("/dashboard"); router.refresh();
      } else if (mode === "register") {
        if (password !== confirm) throw new Error("Passwords do not match.");
        const r = await authClient.signUp.email({ name, email, password, callbackURL: "/dashboard" }); if (r.error) throw new Error(r.error.message); setMessage("Account created. Check your inbox for the verification link.");
      } else if (mode === "forgot") {
        const r = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" }); if (r.error) throw new Error(r.error.message); setMessage("If an account exists for this email, a reset link is on its way.");
      } else {
        if (password !== confirm) throw new Error("Passwords do not match.");
        const token = new URLSearchParams(window.location.search).get("token"); if (!token) throw new Error("Reset token is missing or invalid.");
        const r = await authClient.resetPassword({ newPassword: password, token }); if (r.error) throw new Error(r.error.message); setMessage("Password updated. You can now sign in.");
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong. Please try again."); } finally { setLoading(false); }
  }
  async function social(provider: string) { setError(""); setLoading(true); try { const r = await authClient.signIn.social({ provider: provider as "google" | "github" | "facebook" | "linkedin" | "twitter", callbackURL: "/dashboard" }); if (r.error) throw new Error(r.error.message); } catch (err) { setError(err instanceof Error ? err.message : "Unable to start social sign-in."); setLoading(false); } }
  return <div className="auth-card">
    <div className="auth-card-head"><div className="brand-mark"><ShieldCheck size={22}/></div><div className="eyebrow">AUTHENTICATION STARTER</div><h1>{title}</h1><p>{subtitle}</p></div>
    {mode !== "forgot" && mode !== "reset" && <>
      <div className="social-grid">{providers.map(p => <button className="social-button" key={p.id} onClick={() => social(p.id)} disabled={loading}><p.icon size={17}/><span>{p.label}</span></button>)}</div>
      <div className="separator"><span>or continue with email</span></div>
    </>}
    <form onSubmit={submit} className="auth-fields">
      {mode === "register" && <label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Jane Smith" autoComplete="name" required minLength={2}/></label>}
      {mode !== "reset" && <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" required/></label>}
      {(mode === "login" || mode === "register" || mode === "reset") && <label>Password<div className="password-wrap"><input type={showPassword?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete={mode === "login" ? "current-password":"new-password"} minLength={8} required/><button type="button" className="password-toggle" onClick={()=>setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>{mode !== "login" && <span className="field-hint">Use at least 8 characters.</span>}</label>}
      {(mode === "register" || mode === "reset") && <label>Confirm password<input type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Re-enter your password" minLength={8} autoComplete="new-password" required/></label>}
      {mode === "login" && <div className="form-meta"><label className="check-label"><input type="checkbox"/> Remember me</label><Link href="/forgot-password">Forgot password?</Link></div>}
      {error && <div className="notice error-notice" role="alert">{error}</div>}{message && <div className="notice success-notice" role="status">{message}</div>}
      <button className="primary-button" disabled={loading}>{loading?<Loader2 className="spin" size={18}/>:null}{mode === "login"?"Sign in":mode === "register"?"Create account":mode === "forgot"?"Send reset link":"Update password"}<ArrowRight size={17}/></button>
    </form>
    <div className="auth-footer">
      {mode === "login" && (
        <>Don't have an account? <Link href="/register">Create one</Link></>
      )}
      {mode === "register" && (
        <>Already have an account? <Link href="/login">Sign in</Link></>
      )}
      {mode === "forgot" && (
        <>Remember your password? <Link href="/login">Back to sign in</Link></>
      )}
      {mode === "reset" && (
        <>Back to <Link href="/login">sign in</Link></>
      )}
    </div>
    <div className="secure-note"><ShieldCheck size={14}/> Your account is protected with secure authentication.</div>
  </div>;
}
