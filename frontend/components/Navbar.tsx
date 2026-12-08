"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBasket,
  Store,
  Warehouse,
  ShoppingCart,
  Package,
  ShieldCheck,
  LogIn,
  LogOut,
  Menu,
  X,
  UserCheck,
  Clock,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const pathname = usePathname();
  const { user, retailCartCount, wholesaleCartCount, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const totalCart = retailCartCount + wholesaleCartCount;

  const navLinks = user
    ? [
        { href: "/", label: "Home" },
        { href: "/retail", label: "Shop Retail", icon: Store },
        { href: "/wholesale", label: "Wholesale", icon: Warehouse },
        { href: "/orders", label: "My Orders", icon: Package },
        { href: "/contact", label: "Support" },
      ]
    : [
        { href: "/", label: "Home" },
        { href: "/retail", label: "Provision Store", icon: Store },
        { href: "/wholesale", label: "Wholesale Agency", icon: Warehouse },
        { href: "/about", label: "About Us" },
        { href: "/contact", label: "Contact Us" },
      ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur">
      <div className="hidden bg-emerald-800 px-4 py-1.5 text-center text-xs font-medium text-emerald-50">
        Dual Storefront: Fresh Retail Groceries (Free Delivery ₹499+) &amp; Certified Wholesale Distribution with GST Invoicing
      </div>
      <div className="bg-emerald-950 px-4 py-2 text-center text-xs font-medium tracking-wide text-emerald-50">
        Kalyani Kart Retail Store &amp; Rao Agency Wholesale · Kagithalapuru, Manubolu · Open daily 6 AM – 10 PM
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
            <ShoppingBasket className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-lg font-bold tracking-tight text-slate-900">
              Kalyani <span className="text-emerald-700">Kart</span>
            </span>
            <span className="block text-[11px] font-medium text-emerald-700">
              Retail Store &amp; Rao Agency
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive(item.href)
                  ? "bg-emerald-50 text-emerald-800"
                  : "text-slate-600 hover:bg-emerald-50/60 hover:text-emerald-800"
              }`}
            >
              {item.icon && <item.icon className="h-4 w-4" />}
              {item.label}
            </Link>
          ))}
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                isActive("/admin")
                  ? "bg-emerald-700 text-white"
                  : "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {user && (
            <Link
              href="/cart"
              className="relative flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {totalCart > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-700 px-1.5 text-[11px] font-bold text-white">
                  {totalCart}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                href="/orders"
                title="My account and orders"
                className="flex items-center gap-1.5 rounded-xl border border-emerald-100 bg-emerald-50 px-2 py-1.5 text-xs font-medium text-emerald-900 transition hover:bg-emerald-100 sm:px-3"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-[11px] font-bold text-white">
                  {user.fullName.trim().charAt(0).toUpperCase()}
                </span>
                {user.role === "WHOLESALE_BUYER" &&
                  (user.wholesaleApprovalStatus === "APPROVED" ? (
                    <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
                  ) : (
                    <Clock className="h-3.5 w-3.5 text-amber-600" />
                  ))}
                <div className="hidden leading-tight sm:block">
                  <div className="font-semibold">{user.fullName.split(" ")[0]}</div>
                  <div className="text-[10px] text-emerald-700">
                    {user.role === "WHOLESALE_BUYER"
                      ? `Wholesale (${user.wholesaleApprovalStatus})`
                  : "Retail customer"}
                  </div>
                </div>
                <span className="hidden sm:inline">Account</span>
              </Link>
              <button
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-2 text-slate-600 transition hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden text-xs font-semibold lg:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 sm:px-4"
            >
              <LogIn className="h-4 w-4" />
              Login / Register
            </Link>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-emerald-100 bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive(item.href)
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-slate-700 hover:bg-emerald-50"
                }`}
              >
                {item.label}
              </Link>
            ))}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-900"
              >
                Admin Dashboard
              </Link>
            )}
            <div className="mt-2 border-t border-slate-100 pt-2">
              {user ? (
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out ({user.email})
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white"
                >
                  <LogIn className="h-4 w-4" />
                  Login / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
