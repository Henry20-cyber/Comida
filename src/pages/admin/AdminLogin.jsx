import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  ShieldCheck,
  Utensils,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";
import BrandLogo from "../../components/BrandLogo";

export default function AdminLogin() {
  const { login, user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [googleLoading, setGoogleLoading] = useState(false);

  if (loading) {
    return (
      <div className="login-loading grid min-h-screen place-items-center bg-brand-cream font-sans text-[#776b63]">
        Verifying your session...
      </div>
    );
  }

  if (user && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate("/admin/dashboard", { replace: true });
    } catch {
      setError(
        "Unable to sign in. Check your credentials and administrator access.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    setGoogleLoading(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/admin/login`,
      },
    });

    if (error) {
      setError(error.message);
      setGoogleLoading(false);
    }
  }

  return (
    <main className="login-page relative mx-auto grid min-h-screen max-w-[1180px] place-items-center overflow-hidden bg-brand-cream px-6 py-[45px] font-sans text-brand-ink bp760:px-[15px] bp760:py-5">
      <div className="login-decoration login-decoration-one pointer-events-none absolute -right-[100px] -top-[180px] h-[380px] w-[380px] rounded-full bg-[#f9a078] opacity-35 blur-[100px]" />
      <div className="login-decoration login-decoration-two pointer-events-none absolute -bottom-[160px] -left-[100px] h-[320px] w-[320px] rounded-full bg-[#fce5d5] opacity-35 blur-[90px]" />

      <section className="login-card relative z-[1] grid min-h-[610px] w-[min(100%,1020px)] grid-cols-[0.95fr_1.05fr] overflow-hidden rounded-[20px] border border-[#eae2da] bg-white shadow-[0_24px_80px_rgba(48,35,30,0.09)] bp760:min-h-[auto] bp760:max-w-[470px] bp760:grid-cols-[1fr]">
        <aside className="login-brand-panel flex flex-col justify-between bg-brand-ink px-[42px] pb-[35px] pt-12 text-brand-cream bp760:hidden">
          <BrandLogo
            variant="dark"
            className="login-brand-logo w-[205px] max-w-full"
          />

          <div className="login-brand-message my-[65px]">
            <span className="login-eyebrow text-[10px] font-bold tracking-[1.8px] text-[#f9a078]">
              THE COMIDA ADMINISTRATION
            </span>

            <h1 className="my-[18px] max-w-[390px] font-display text-[clamp(30px,3.5vw,43px)] font-bold leading-[1.2] tracking-[-1.8px]">
              Good food deserves
              <span className="text-[#f9a078]"> great management.</span>
            </h1>

            <p className="my-[14px] max-w-[340px] text-[14px] leading-[1.8] text-[#c9b9ae]">
              Everything you need to manage your food marketplace, all in one
              place.
            </p>
          </div>

          <div className="login-brand-bottom flex items-center gap-[10px] text-[12px] text-[#e9cfc0]">
            <ShieldCheck size={18} className="text-[#f9a078]" />
            <span>Secure administrator access</span>
          </div>
        </aside>

        <section className="login-form-panel flex flex-col justify-center bg-white px-[55px] pb-[25px] pt-[50px] bp760:px-[25px] bp760:pb-5 bp760:pt-[35px] bp380:px-[19px]">
          <div className="login-form-content mx-auto w-full max-w-[365px]">
            <div className="login-mobile-brand mb-[35px] hidden justify-center bp760:flex">
              <BrandLogo variant="light" className="w-[175px] max-w-none" />
            </div>

            <div className="login-heading mb-[34px]">
              <span className="login-heading-icon mb-5 grid h-[43px] w-[43px] place-items-center rounded-[12px] bg-[#fce5d5] text-brand-orange">
                <Utensils size={21} />
              </span>

              <h2 className="mb-[9px] mt-0 font-display text-[27px] font-bold tracking-[-0.8px] bp760:text-[25px]">
                Welcome back
              </h2>
              <p className="m-0 text-[13px] text-[#776b63]">
                Sign in to your administrator account.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="login-field mb-[21px]">
                <label
                  htmlFor="admin-email"
                  className="mb-[9px] block text-[12px] font-bold"
                >
                  Email address
                </label>

                <div className="login-input-wrapper flex min-h-[51px] items-center gap-[11px] rounded-[9px] border border-[#eae2da] px-[14px] text-[#93857c] [transition:border-color_.2s,box-shadow_.2s] focus-within:border-brand-orange focus-within:shadow-[0_0_0_3px_rgba(233,101,50,0.10)]">
                  <Mail size={18} />
                  <input
                    id="admin-email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    required
                    className="w-full min-w-0 border-0 bg-transparent px-0.5 py-px text-[13px] text-brand-ink outline-none placeholder:text-[#b4aaa3]"
                  />
                </div>
              </div>

              <div className="login-field mb-[21px]">
                <label
                  htmlFor="admin-password"
                  className="mb-[9px] block text-[12px] font-bold"
                >
                  Password
                </label>

                <div className="login-input-wrapper flex min-h-[51px] items-center gap-[11px] rounded-[9px] border border-[#eae2da] px-[14px] text-[#93857c] [transition:border-color_.2s,box-shadow_.2s] focus-within:border-brand-orange focus-within:shadow-[0_0_0_3px_rgba(233,101,50,0.10)]">
                  <LockKeyhole size={18} />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    className="w-full min-w-0 border-0 bg-transparent px-0.5 py-px text-[13px] text-brand-ink outline-none placeholder:text-[#b4aaa3]"
                  />

                  <button
                    type="button"
                    className="password-toggle grid cursor-pointer place-items-center border-0 bg-transparent p-1 text-[#93857c]"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  className="login-error mb-3 mt-[5px] rounded-lg border border-[#f0c7bf] bg-[#fff3f0] p-3 text-[12px] leading-[1.5] text-[#a63c2b]"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="login-submit mt-[9px] flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-3 rounded-[9px] border-0 bg-brand-orange px-[18px] text-[13px] font-bold text-white [transition:background_.2s,transform_.2s] enabled:hover:bg-[#cf5125] enabled:hover:[transform:translateY(-1px)] disabled:cursor-not-allowed disabled:opacity-[0.65]"
                disabled={submitting}
              >
                {submitting ? (
                  "Signing you in..."
                ) : (
                  <>
                    Sign in to dashboard
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="login-divider my-[23px] flex items-center gap-[14px] text-[10px] font-bold tracking-[1px] text-[#a3978f] before:h-px before:flex-1 before:bg-[#eae2da] before:content-[''] after:h-px after:flex-1 after:bg-[#eae2da] after:content-['']">
              <span>OR CONTINUE WITH</span>
            </div>

            <button
              type="button"
              className="google-login-button flex min-h-[51px] w-full cursor-pointer items-center justify-center gap-3 rounded-[9px] border border-[#e3ddd7] bg-white px-[6px] py-px text-[13px] font-bold text-brand-ink [transition:background_.2s,border-color_.2s] enabled:hover:border-[#d4c5b9] enabled:hover:bg-brand-cream disabled:cursor-not-allowed disabled:opacity-60"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || submitting}
            >
              {googleLoading ? (
                "Connecting to Google..."
              ) : (
                <>
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3C9.2 39.5 16 44 24 44z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8z"
                    />
                    <path
                      fill="#EA4335"
                      d="M24 12.1c3 0 5.7 1 7.8 3.1l5.9-5.9C34.1 5.9 29.5 4 24 4 16 4 9.2 8.5 5.8 15.1l6.8 5.3c1.6-4.8 6.1-8.3 11.4-8.3z"
                    />
                  </svg>
                  Continue with Google
                </>
              )}
            </button>

            <div className="login-security-note mt-[27px] flex items-start justify-center gap-2 text-[11px] leading-[1.6] text-[#93857c]">
              <ShieldCheck size={16} className="shrink-0 text-brand-green" />
              <span>
                This portal is restricted to authorised administrators.
              </span>
            </div>
          </div>

          <footer className="login-footer pt-[22px] text-center text-[10px] text-[#a3978f]">
            © 2026 Comida. Discover. Order. Enjoy.
          </footer>
        </section>
      </section>
    </main>
  );
}
