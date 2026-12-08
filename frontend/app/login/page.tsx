"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, UserPlus, Building2, Eye, EyeOff, KeyRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { authApi } from "@/lib/api";

type AuthTab = "login" | "forgot-password" | "register-customer" | "register-wholesale";
type ResetStep = "email" | "otp" | "password" | "success";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register } = useAuth();

  const [tab, setTab] = useState<AuthTab>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resetStep, setResetStep] = useState<ResetStep>("email");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmResetPassword, setShowConfirmResetPassword] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState("");

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t === "register-wholesale" || t === "register-customer" || t === "login") {
      setTab(t);
    }
  }, [searchParams]);

  useEffect(() => {
    if (tab !== "forgot-password" || resetStep !== "otp" || resendSeconds <= 0) return;

    const timer = window.setInterval(() => {
      setResendSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [tab, resetStep, resendSeconds]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(email, password);
      if (user.role === "ADMIN" && searchParams.get("next") === "admin-signup") {
        router.push("/admin/signup");
      } else if (user.role === "ADMIN") router.push("/admin");
      else if (user.role === "WHOLESALE_BUYER") router.push("/wholesale");
      else router.push("/retail");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const isWholesale = tab === "register-wholesale";
      const user = await register({
        fullName,
        email,
        password,
        phone,
        address,
        accountType: isWholesale ? "WHOLESALE_BUYER" : "CUSTOMER",
        businessName: isWholesale ? businessName : undefined,
        gstNumber: isWholesale ? gstNumber : undefined,
        businessAddress: isWholesale ? businessAddress || address : undefined,
      });
      if (user.role === "WHOLESALE_BUYER") router.push("/wholesale");
      else router.push("/retail");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await authApi.forgotPassword(email);
      setResetStep("otp");
      setResendSeconds(30);
      setResetNotice("If an account exists for this email, a new OTP has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send OTP");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    setResetNotice(null);
    setSubmitting(true);
    try {
      await authApi.forgotPassword(email);
      setResendSeconds(30);
      setOtp("");
      setResetNotice("If an account exists for this email, a new OTP has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to resend OTP");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await authApi.verifyOtp(email, otp);
      setResetToken(response.resetToken);
      setResetStep("password");
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await authApi.resetPassword(resetToken, newPassword);
      setResetToken("");
      setPassword("");
      setResetStep("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reset password");
    } finally {
      setSubmitting(false);
    }
  };

  const returnToLogin = () => {
    setTab("login");
    setResetStep("email");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setShowNewPassword(false);
    setShowConfirmResetPassword(false);
    setResendSeconds(0);
    setResetNotice(null);
    setResetToken("");
    setError(null);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {tab === "login"
            ? "Sign In to Kalyani Kart"
            : tab === "forgot-password"
            ? "Reset Your Password"
            : tab === "register-customer"
            ? "Create Retail Customer Account"
            : "Wholesale Retailer Registration"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {tab === "forgot-password"
            ? "Enter your email, verify the OTP, and choose a new password."
            : tab === "register-wholesale"
            ? "Wholesale accounts are reviewed and approved by our Admin team before unlocking trade rates."
            : "Access your retail groceries, wholesale portal, orders, and invoices."}
        </p>

        {/* Tabs */}
        <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-emerald-50 p-1.5 text-xs font-semibold">
          <button
            onClick={() => {
              setTab("login");
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 transition ${
              tab === "login" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-600"
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign In
          </button>
          <button
            onClick={() => {
              setTab("register-customer");
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 transition ${
              tab === "register-customer"
                ? "bg-white text-emerald-800 shadow-xs"
                : "text-slate-600"
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Retail Signup
          </button>
          <button
            onClick={() => {
              setTab("register-wholesale");
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 transition ${
              tab === "register-wholesale"
                ? "bg-white text-emerald-800 shadow-xs"
                : "text-slate-600"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            Wholesale Signup
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {tab === "login" ? (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Password
              </label>
              <div className="relative mt-1.5">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-11 text-sm outline-none focus:border-emerald-600"
              />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500 hover:text-emerald-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("forgot-password");
                setResetStep("email");
                setError(null);
              }}
              className="w-full text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Forgot password?
            </button>
          </form>
        ) : tab === "forgot-password" ? (
          <div className="mt-6">
            {resetStep === "email" && (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                >
                  {submitting ? "Sending OTP..." : "Send OTP"}
                </button>
              </form>
            )}

            {resetStep === "otp" && (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <p className="text-sm text-slate-600">Enter the six-digit OTP sent to {email}.</p>
                {resetNotice && (
                  <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                    {resetNotice}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">OTP</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm tracking-[0.35em] outline-none focus:border-emerald-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                >
                  {submitting ? "Verifying OTP..." : "Verify OTP"}
                </button>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={submitting || resendSeconds > 0}
                  className="w-full text-sm font-semibold text-emerald-700 transition hover:text-emerald-800 disabled:cursor-not-allowed disabled:text-slate-400"
                >
                  {resendSeconds > 0 ? `Resend OTP in ${resendSeconds}s` : "Resend OTP"}
                </button>
              </form>
            )}

            {resetStep === "password" && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">New Password</label>
                  <div className="relative mt-1.5">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      minLength={6}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-11 text-sm outline-none focus:border-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((visible) => !visible)}
                      aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500 hover:text-emerald-700"
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">Confirm New Password</label>
                  <div className="relative mt-1.5">
                    <input
                      type={showConfirmResetPassword ? "text" : "password"}
                      minLength={6}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-11 text-sm outline-none focus:border-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmResetPassword((visible) => !visible)}
                      aria-label={showConfirmResetPassword ? "Hide confirmed password" : "Show confirmed password"}
                      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500 hover:text-emerald-700"
                    >
                      {showConfirmResetPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                >
                  {submitting ? "Resetting Password..." : "Reset Password"}
                </button>
              </form>
            )}

            {resetStep === "success" && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                <KeyRound className="mx-auto h-8 w-8 text-emerald-700" />
                <p className="mt-3 font-semibold text-emerald-900">Password reset successfully.</p>
                <p className="mt-1 text-sm text-emerald-800">You can now sign in with your new password.</p>
              </div>
            )}

            <button
              type="button"
              onClick={returnToLogin}
              className="mt-5 w-full text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Return to login
            </button>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Phone Number
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Password (min 6 chars)
                </label>
                <div className="relative mt-1">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-11 text-sm outline-none focus:border-emerald-600"
                />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500 hover:text-emerald-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            {tab === "register-wholesale" && (
              <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                <p className="text-xs font-bold uppercase text-emerald-800">
                  Business &amp; Trade Verification
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Shop / Business Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g., Sri Ganesh Kirana Store"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      GSTIN (Optional)
                    </label>
                    <input
                      type="text"
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value)}
                      placeholder="29XXXXX1234X1Z5"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Business / Godown Address
                  </label>
                  <textarea
                    rows={2}
                    value={businessAddress}
                    onChange={(e) => setBusinessAddress(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Delivery Address
              </label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting
                ? "Creating account..."
                : tab === "register-wholesale"
                ? "Submit Wholesale Application"
                : "Create Retail Account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading...</div>}>
      <LoginPageContent />
    </Suspense>
  );
}
