"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Store,
  Warehouse,
  ArrowRight,
  CheckCircle2,
  Truck,
  BadgePercent,
  FileSpreadsheet,
  Sparkles,
  ShoppingCart,
} from "lucide-react";
import { catalogApi, cartApi, formatCurrency, resolveImageUrl } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { RetailProduct } from "@/types";

export default function HomePage() {
  const { user, retailCartCount, wholesaleCartCount, refreshCartCounts } = useAuth();
  const [featuredRetail, setFeaturedRetail] = useState<RetailProduct[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    catalogApi
      .getRetailProducts()
      .then((items) => setFeaturedRetail(items.filter((p) => p.featured).slice(0, 4)))
      .catch(() => setFeaturedRetail([]));
  }, []);

  const handleQuickAdd = async (product: RetailProduct) => {
    if (!user) {
      setToast("Please sign in to add items to your cart.");
      setTimeout(() => setToast(null), 3000);
      return;
    }
    try {
      await cartApi.addToCart("RETAIL", product.id, 1);
      await refreshCartCounts();
      setToast(`Added ${product.name} to Retail Cart`);
      setTimeout(() => setToast(null), 2500);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Could not add item");
      setTimeout(() => setToast(null), 3000);
    }
  };

  return (
    <div>
      {toast && (
        <div className="fixed right-5 top-24 z-50 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-3xl">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-600/40 px-3.5 py-1 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-400/30">
              <Sparkles className="h-3.5 w-3.5" />
              Trusted Since 1998 • Retail &amp; Wholesale Under One Roof
            </span>
            <span className="inline-flex rounded-full border border-emerald-300/30 bg-emerald-700/40 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-100">
              KALYANI KART · MANUBOLU
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Groceries for home. Bulk supplies for business.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-emerald-100 sm:text-lg">
              {user
                ? `Welcome back, ${user.fullName.split(" ")[0]}. Continue shopping or review your orders anytime.`
                : "Kalyani Kart makes everyday shopping simple. Order household essentials from our retail store or source bulk quantities through Rao Agency."}
            </p>

            {user ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-emerald-50 ring-1 ring-white/20">
                  Signed in as {user.fullName}
                </span>
                <Link
                  href="/orders"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-50"
                >
                  My Orders <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/cart"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/40 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Cart ({retailCartCount + wholesaleCartCount})
                </Link>
              </div>
            ) : (
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-50"
                >
                  Sign in to shop <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login?tab=register-customer"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/40 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Create an account
                </Link>
              </div>
            )}
          </div>

          {/* Two Clearly Separated Shopping Options */}
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {/* A. Provision Store (Retail) */}
            <div className="flex flex-col justify-between rounded-2xl border border-emerald-200/30 bg-white p-7 text-slate-900 shadow-xl">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
                    <Store className="h-4 w-4" />
                    Section A • Retail
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">
                    No Minimum Order
                  </span>
                </div>
                <h2 className="mt-4 text-2xl font-bold text-slate-900">
                  Everyday essentials, simply priced.
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Shop trusted brands and daily provisions for your home — from rice and dals to
                  oils, snacks, and household essentials.
                </p>
                <ul className="mt-5 space-y-2 text-sm text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Convenient packs for every household
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Fair prices and easy repeat ordering
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    WhatsApp support for order confirmation
                  </li>
                </ul>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/retail"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                >
                  Shop Retail
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {!user && (
                  <Link
                    href="/login"
                    className="inline-flex items-center rounded-xl border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </div>

            {/* B. Wholesale Agency */}
            <div className="flex flex-col justify-between rounded-2xl border border-emerald-400/30 bg-emerald-950/90 p-7 text-white shadow-xl ring-1 ring-emerald-500/40">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/30">
                    <Warehouse className="h-4 w-4" />
                    Section B • Wholesale B2B
                  </span>
                  <span className="text-xs font-semibold text-emerald-300">
                    Approved Retailers Only
                  </span>
                </div>
                <h2 className="mt-4 text-2xl font-bold text-white">
                  Reliable bulk supply for your business.
                </h2>
                <p className="mt-2 text-sm text-emerald-100/85">
                  A dedicated wholesale channel for kirana stores, hotels, caterers, and
                  institutions ordering commercial bags, tins, cartons, and cases.
                </p>
                <ul className="mt-5 space-y-2 text-sm text-emerald-100">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Wholesale rates for approved business buyers
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Bulk packs with clear minimum quantities
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Quick dispatch and order support on WhatsApp
                  </li>
                </ul>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/wholesale"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
                >
                  View Wholesale
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {!user && (
                  <Link
                    href="/login?tab=register-wholesale"
                    className="inline-flex items-center rounded-xl border border-emerald-400/40 px-4 py-3 text-sm font-semibold text-emerald-100 hover:bg-emerald-900"
                  >
                    Business sign up
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="border-b border-emerald-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
          <div className="flex items-start gap-3.5 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
            <Truck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
            <div>
              <h3 className="font-bold text-slate-900">Local store, easy ordering</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Choose retail for household shopping or wholesale for business purchases — all in
                one easy-to-use store.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
            <BadgePercent className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
            <div>
              <h3 className="font-bold text-slate-900">Retail &amp; wholesale prices</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Retail pricing stays simple for families, while approved businesses receive their
                dedicated bulk pricing.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
            <FileSpreadsheet className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
            <div>
              <h3 className="font-bold text-slate-900">Help when you need it</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Review your cart, place your order, and send it to us on WhatsApp for quick
                confirmation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Retail Picks */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              SHOP THE STORE
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Popular everyday essentials
            </h2>
          </div>
          <Link
            href="/retail"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            View all products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredRetail.map((product) => (
            <div
              key={product.id}
              className="flex flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs transition hover:shadow-md"
            >
              <div>
                <Link href={`/retail/${product.id}`} className="block">
                  <div className="relative overflow-hidden rounded-xl bg-emerald-50">
                    <img
                      src={resolveImageUrl(product.imageUrl)}
                      alt={product.name}
                      className="h-44 w-full object-contain p-3"
                    />
                    {product.offerLabel && (
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-emerald-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        {product.offerLabel}
                      </span>
                    )}
                  </div>
                </Link>
                <p className="mt-3 text-xs font-medium text-emerald-700">
                  {product.categoryName} • {product.unitLabel}
                </p>
                <Link href={`/retail/${product.id}`}>
                  <h3 className="mt-1 line-clamp-2 text-base font-bold text-slate-900 hover:text-emerald-700">
                    {product.name}
                  </h3>
                </Link>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <div>
                  <span className="text-lg font-extrabold text-emerald-800">
                    {formatCurrency(product.retailPrice)}
                  </span>
                  {product.mrp > product.retailPrice && (
                    <span className="ml-1.5 text-xs text-slate-400 line-through">
                      {formatCurrency(product.mrp)}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => handleQuickAdd(product)}
                  disabled={!product.inStock}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:bg-slate-300"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
