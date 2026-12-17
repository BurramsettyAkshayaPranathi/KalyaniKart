"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { adminApi, adminSetupApi } from "@/lib/api";

type AdminSetupStatus = {
  configured: boolean;
  initialized: boolean;
  available: boolean;
};

export default function AdminSignUpPage() {
  const { user, loading } = useAuth();
  const [setupStatus, setSetupStatus] = useState<AdminSetupStatus | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [bootstrapToken, setBootstrapToken] = useState("");
  const [showBootstrapToken, setShowBootstrapToken] = useState(false);
  const [createdAdmin, setCreatedAdmin] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    adminSetupApi.getStatus()
      .then((status) => {
        if (active) setSetupStatus(status);
      })
      .catch((err: unknown) => {
        if (active) {
          setStatusError(err instanceof Error ? err.message : "Could not check admin setup status.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const isExistingAdmin = user?.role === "ADMIN";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setCreatedAdmin(null);
    setSubmitting(true);
    try {
      const payload = {
        fullName,
        email,
        password,
        phone: phone || undefined,
      };
      const admin = isExistingAdmin
        ? await adminApi.createAdminUser(payload)
        : await adminSetupApi.initializeFirstAdmin(payload, bootstrapToken);
      setCreatedAdmin(admin.fullName);
      setFullName("");
      setEmail("");
      setPassword("");
      setPhone("");
      setBootstrapToken("");
      if (!isExistingAdmin) {
        setSetupStatus({ configured: true, initialized: true, available: false });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Admin account creation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || (!setupStatus && !statusError)) {
    return <div className="p-12 text-center text-sm text-slate-500">Checking administrator setup...</div>;
  }

  if (statusError) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {statusError}
        </div>
      </div>
    );
  }

  if (!isExistingAdmin && !setupStatus?.available) {
    const message = setupStatus?.initialized
      ? "First-admin setup has already been completed. Sign in with an existing admin account to create additional administrators."
      : "First-admin setup is not configured. Ask the server operator to set APP_ADMIN_BOOTSTRAP_TOKEN and restart the backend.";
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto h-10 w-10 text-emerald-700" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Admin Sign Up</h1>
          <p className="mt-2 text-sm text-slate-600">{message}</p>
          {setupStatus?.initialized && (
            <Link
              href="/login?next=admin-signup"
              className="mt-6 inline-flex rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Sign in as Admin
            </Link>
          )}
        </div>
      </div>
    );
  }

  const isFirstAdminSetup = !isExistingAdmin;

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-8 w-8 text-emerald-700" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {isFirstAdminSetup ? "Initialize First Admin" : "Create Admin Account"}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {isFirstAdminSetup
                ? "Enter the one-time setup token configured by the server operator."
                : "Only an authenticated administrator can create another admin account."}
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {createdAdmin && (
          <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <p>Admin account created for {createdAdmin}.</p>
            {isFirstAdminSetup && (
              <Link href="/login" className="mt-2 inline-block font-semibold underline">
                Sign in with the new admin account
              </Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isFirstAdminSetup && (
            <div>
              <label htmlFor="admin-bootstrap-token" className="block text-xs font-semibold uppercase text-slate-600">
                One-time Setup Token
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-bootstrap-token"
                  type={showBootstrapToken ? "text" : "password"}
                  autoComplete="off"
                  required
                  value={bootstrapToken}
                  onChange={(event) => setBootstrapToken(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-11 text-sm outline-none focus:border-emerald-600"
                />
                <button
                  type="button"
                  onClick={() => setShowBootstrapToken((visible) => !visible)}
                  aria-label={showBootstrapToken ? "Hide setup token" : "Show setup token"}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500 hover:text-emerald-700"
                >
                  {showBootstrapToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}
          <div>
            <label htmlFor="admin-full-name" className="block text-xs font-semibold uppercase text-slate-600">
              Full Name
            </label>
            <input
              id="admin-full-name"
              type="text"
              required
              maxLength={120}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
            />
          </div>
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold uppercase text-slate-600">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              maxLength={160}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold uppercase text-slate-600">
              Password (minimum 12 characters)
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={12}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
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
          <div>
            <label htmlFor="admin-phone" className="block text-xs font-semibold uppercase text-slate-600">
              Phone Number (optional)
            </label>
            <input
              id="admin-phone"
              type="tel"
              maxLength={30}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting ? "Creating account..." : isFirstAdminSetup ? "Initialize First Admin" : "Create Admin Account"}
            </button>
            <Link
              href={isExistingAdmin ? "/admin" : "/"}
              className="rounded-xl border border-emerald-200 px-5 py-3 text-center text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
            >
              {isExistingAdmin ? "Back to Dashboard" : "Cancel"}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
