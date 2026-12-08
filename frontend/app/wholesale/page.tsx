"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Warehouse,
  Search,
  Lock,
  Clock,
  ShoppingCart,
  BadgePercent,
  Plus,
  Minus,
} from "lucide-react";
import { catalogApi, cartApi, formatCurrency, resolveImageUrl } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Category, WholesaleProduct } from "@/types";

export default function WholesaleAgencyPage() {
  const { user, isApprovedWholesale, refreshCartCounts } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<WholesaleProduct[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [search, setSearch] = useState("");
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    catalogApi.getCategories("WHOLESALE").then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    catalogApi
      .getWholesaleProducts({ categoryId: selectedCategory, search: search || undefined })
      .then((data) => {
        setProducts(data);
        const initial: Record<number, number> = {};
        data.forEach((p) => {
          initial[p.id] = p.minOrderQuantity;
        });
        setQuantities(initial);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [selectedCategory, search, user]);

  const setQty = (p: WholesaleProduct, delta: number) => {
    setQuantities((prev) => {
      const current = prev[p.id] || p.minOrderQuantity;
      const next = Math.max(p.minOrderQuantity, Math.min(p.stockQuantity || p.minOrderQuantity, current + delta));
      return { ...prev, [p.id]: next };
    });
  };

  const handleAddBulk = async (product: WholesaleProduct) => {
    if (!isApprovedWholesale) {
      setFeedback("Approved wholesale buyer account required for bulk cart.");
      setTimeout(() => setFeedback(null), 3000);
      return;
    }
    const qty = quantities[product.id] || product.minOrderQuantity;
    try {
      await cartApi.addToCart("WHOLESALE", product.id, qty);
      await refreshCartCounts();
      setFeedback(`Added ${qty} x ${product.bulkUnit} (${product.name}) to Wholesale Cart.`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not add bulk item.");
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {feedback && (
        <div className="fixed right-5 top-24 z-50 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {feedback}
        </div>
      )}

      {/* Wholesale Header */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-800 p-6 text-white shadow-lg md:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-200 ring-1 ring-emerald-400/30">
              <Warehouse className="h-3.5 w-3.5" />
              Wholesale Distribution Agency • B2B Trade Portal
            </span>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Bulk Bags, Tins, Cartons &amp; Master Cases
            </h1>
            <p className="mt-1 text-sm text-emerald-100/90">
              Dedicated trade catalogue with Minimum Order Quantities (MOQ), slab bulk discounts,
              and GST invoices.
            </p>
          </div>
          <Link
            href="/retail"
            className="shrink-0 rounded-xl border border-emerald-400/40 bg-emerald-900/60 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Personal Household Shopping? Visit Retail Store →
          </Link>
        </div>
      </div>

      {/* Wholesale Access Banner */}
      {!isApprovedWholesale && (
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            {user?.role === "WHOLESALE_BUYER" && user.wholesaleApprovalStatus === "PENDING" ? (
              <Clock className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
            ) : (
              <Lock className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />
            )}
            <div>
              <h2 className="text-sm font-bold text-amber-950">
                {user?.role === "WHOLESALE_BUYER" && user.wholesaleApprovalStatus === "PENDING"
                  ? "Your Wholesale Account is Pending Admin Approval"
                  : user?.role === "WHOLESALE_BUYER" && user.wholesaleApprovalStatus === "REJECTED"
                  ? "Wholesale Application Rejected"
                  : "Wholesale Pricing & Bulk Ordering Requires an Approved Trade Account"}
              </h2>
              <p className="mt-1 text-xs text-amber-800">
                {user?.role === "WHOLESALE_BUYER" && user.wholesaleApprovalStatus === "PENDING"
                  ? "Our admin team is verifying your business & GST details. Once approved, wholesale prices and bulk checkout will unlock automatically."
                  : "Browse our bulk SKUs below. Sign in with an approved wholesale buyer account or register your business to unlock trade rates."}
              </p>
            </div>
          </div>
          {!user && (
            <div className="flex shrink-0 gap-2">
              <Link
                href="/login"
                className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Wholesale Sign In
              </Link>
              <Link
                href="/login?tab=register-wholesale"
                className="rounded-xl border border-emerald-700 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                Register Business
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Search & Categories */}
      <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search 25kg rice bags, 15L oil tins, master biscuit cartons..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
          />
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory(undefined)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold ${
              selectedCategory === undefined
                ? "bg-emerald-800 text-white"
                : "border border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            All Wholesale Lines
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold ${
                selectedCategory === cat.id
                  ? "bg-emerald-800 text-white"
                  : "border border-emerald-200 bg-white text-slate-700 hover:bg-emerald-50"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Wholesale Grid */}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-2xl bg-emerald-100/50" />
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const currentQty = quantities[product.id] || product.minOrderQuantity;
            const qualifiesBulkDiscount =
              product.priceVisible &&
              product.bulkDiscountThreshold &&
              currentQty >= product.bulkDiscountThreshold &&
              Number(product.bulkDiscountPercent || 0) > 0;

            return (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs transition hover:shadow-md"
              >
                <div>
                  <Link href={`/wholesale/${product.id}`} className="block">
                    <div className="relative overflow-hidden rounded-xl bg-emerald-50">
                      <img
                        src={resolveImageUrl(product.imageUrl)}
                        alt={product.name}
                        className="h-44 w-full object-contain p-3"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-emerald-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        {product.bulkUnit}
                      </span>
                      <span className="absolute right-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        MOQ: {product.minOrderQuantity}
                      </span>
                    </div>
                  </Link>

                  <p className="mt-3 text-xs font-semibold text-emerald-700">
                    {product.categoryName} • SKU: {product.sku}
                  </p>
                  <Link href={`/wholesale/${product.id}`}>
                    <h3 className="mt-1 text-lg font-bold text-slate-900 hover:text-emerald-700">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                    {product.description}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                  {product.priceVisible && product.wholesalePrice !== null ? (
                    <>
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="text-xl font-extrabold text-emerald-800">
                            {formatCurrency(product.wholesalePrice)}
                          </span>
                          <span className="ml-1 text-xs text-slate-500">
                            / {product.bulkUnit}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-slate-500">
                          Stock: {product.stockQuantity}
                        </span>
                      </div>

                      {product.bulkDiscountThreshold && Number(product.bulkDiscountPercent || 0) > 0 && (
                        <div
                          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                            qualifiesBulkDiscount
                              ? "bg-emerald-700 text-white"
                              : "bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          <BadgePercent className="h-4 w-4 shrink-0" />
                          <span>
                            Order {product.bulkDiscountThreshold}+ units for{" "}
                            {product.bulkDiscountPercent}% extra bulk discount
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <div className="flex items-center rounded-xl border border-slate-200">
                          <button
                            onClick={() => setQty(product, -1)}
                            className="px-2.5 py-2 text-slate-600 hover:text-emerald-700"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-10 text-center text-xs font-bold">
                            {currentQty}
                          </span>
                          <button
                            onClick={() => setQty(product, 1)}
                            className="px-2.5 py-2 text-slate-600 hover:text-emerald-700"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          onClick={() => handleAddBulk(product)}
                          disabled={!product.inStock}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-800 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 disabled:bg-slate-300"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          Add Bulk Order
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Lock className="h-3.5 w-3.5 text-amber-600" />
                        Trade price locked
                      </span>
                      <span className="font-semibold text-emerald-700">
                        Min {product.minOrderQuantity} {product.bulkUnit}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
