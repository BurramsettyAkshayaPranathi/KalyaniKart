"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { ArrowLeft, BadgePercent, Lock, ShoppingCart, Sparkles, Plus, Minus } from "lucide-react";
import { aiApi, catalogApi, cartApi, formatCurrency, resolveImageUrl } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { AiProductSuggestion, WholesaleProduct } from "@/types";

export default function WholesaleProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { isApprovedWholesale, refreshCartCounts } = useAuth();
  const [product, setProduct] = useState<WholesaleProduct | null>(null);
  const [qty, setQty] = useState(5);
  const [deals, setDeals] = useState<AiProductSuggestion[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const productId = Number(id);
    setLoading(true);
    catalogApi
      .getWholesaleProduct(productId)
      .then((data) => {
        setProduct(data);
        setQty(data.minOrderQuantity);
        aiApi
          .recommendations({ channel: "WHOLESALE", productId })
          .then((res) => setDeals(res.recommendations || []))
          .catch(() => {});
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id, isApprovedWholesale]);

  const handleAddBulk = async () => {
    if (!product || !isApprovedWholesale) return;
    try {
      await cartApi.addToCart("WHOLESALE", product.id, qty);
      await refreshCartCounts();
      setMessage(`Added ${qty} x ${product.bulkUnit} to Wholesale Cart.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to add to wholesale cart");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl bg-emerald-100/50" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-slate-700">Wholesale SKU not found.</p>
        <Link href="/wholesale" className="mt-4 inline-block text-emerald-700 underline">
          Return to Wholesale Agency
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/wholesale"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Wholesale Agency
      </Link>

      <div className="mt-6 grid gap-8 rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs md:grid-cols-2 md:p-8">
        <div className="flex items-center justify-center rounded-2xl bg-emerald-50 p-6">
          <img
            src={resolveImageUrl(product.imageUrl)}
            alt={product.name}
            className="max-h-80 w-full object-contain"
          />
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                {product.categoryName}
              </span>
              <span className="rounded-full bg-emerald-900 px-3 py-1 text-xs font-bold text-white">
                {product.bulkUnit}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                MOQ: {product.minOrderQuantity} units
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-bold text-slate-900">{product.name}</h1>
            <p className="mt-1 text-xs font-semibold text-slate-500">SKU: {product.sku}</p>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">{product.description}</p>

            {product.priceVisible && product.wholesalePrice !== null ? (
              <div className="mt-6 space-y-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-emerald-800">
                    {formatCurrency(product.wholesalePrice)}
                  </span>
                  <span className="text-sm text-slate-500">per {product.bulkUnit}</span>
                </div>
                {product.bulkDiscountThreshold && Number(product.bulkDiscountPercent || 0) > 0 && (
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
                    <BadgePercent className="h-5 w-5 text-emerald-700" />
                    Order {product.bulkDiscountThreshold}+ {product.bulkUnit} for an extra{" "}
                    {product.bulkDiscountPercent}% bulk slab discount!
                  </div>
                )}
                <p className="text-sm text-slate-600">
                  Available Warehouse Stock: <strong>{product.stockQuantity}</strong>{" "}
                  {product.bulkUnit}
                </p>
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <div className="flex items-center gap-2 font-bold">
                  <Lock className="h-4 w-4" />
                  Wholesale Pricing Restricted
                </div>
                <p className="mt-1 text-xs">
                  Sign in with an admin-approved Wholesale Buyer account to unlock trade pricing
                  and place bulk orders.
                </p>
              </div>
            )}
          </div>

          {product.priceVisible && product.wholesalePrice !== null && (
            <div className="mt-8 space-y-3 border-t border-slate-100 pt-6">
              {message && (
                <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
                  {message}
                </p>
              )}
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-slate-200">
                  <button
                    onClick={() => setQty((q) => Math.max(product.minOrderQuantity, q - 1))}
                    className="px-3 py-3 text-slate-700"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center text-sm font-bold">{qty}</span>
                  <button
                    onClick={() =>
                      setQty((q) =>
                        Math.min(product.stockQuantity || product.minOrderQuantity, q + 1)
                      )
                    }
                    className="px-3 py-3 text-slate-700"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <button
                  onClick={handleAddBulk}
                  disabled={!product.inStock}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:bg-slate-300"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Add to Wholesale Cart
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {deals.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-700" />
            <h2 className="text-xl font-bold text-slate-900">AI Wholesale Bulk Deals</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {deals.map((d) => (
              <Link
                key={d.productId}
                href={`/wholesale/${d.productId}`}
                className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs hover:border-emerald-300"
              >
                <h3 className="font-bold text-slate-900">{d.name}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {d.unitLabel} • MOQ {d.minOrderQuantity || 1}
                </p>
                {d.reason && <p className="mt-2 text-xs text-emerald-700">{d.reason}</p>}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
