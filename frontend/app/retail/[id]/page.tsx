"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingCart, Sparkles, CheckCircle2, Plus, Minus } from "lucide-react";
import { aiApi, catalogApi, cartApi, formatCurrency, resolveImageUrl } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { AiProductSuggestion, RetailProduct } from "@/types";

export default function RetailProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, refreshCartCounts } = useAuth();
  const [product, setProduct] = useState<RetailProduct | null>(null);
  const [qty, setQty] = useState(1);
  const [related, setRelated] = useState<AiProductSuggestion[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const productId = Number(id);
    setLoading(true);
    catalogApi
      .getRetailProduct(productId)
      .then((data) => {
        setProduct(data);
        aiApi
          .recommendations({ channel: "RETAIL", productId })
          .then((res) => setRelated(res.recommendations || []))
          .catch(() => {});
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = async (targetId: number, quantity: number) => {
    if (!user) {
      setMessage("Please sign in to add items to your cart.");
      return;
    }
    try {
      await cartApi.addToCart("RETAIL", targetId, quantity);
      await refreshCartCounts();
      setMessage("Added to your retail cart!");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not add item.");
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
        <p className="text-lg font-semibold text-slate-700">Retail product not found.</p>
        <Link href="/retail" className="mt-4 inline-block text-emerald-700 underline">
          Return to Provision Store
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/retail"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Provision Store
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
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                {product.categoryName}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                SKU: {product.sku}
              </span>
              {product.offerLabel && (
                <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-bold text-white">
                  {product.offerLabel}
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-bold text-slate-900">{product.name}</h1>
            <p className="mt-1 text-sm font-medium text-emerald-700">
              Pack Size: {product.unitLabel}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-emerald-800">
                {formatCurrency(product.retailPrice)}
              </span>
              {product.mrp > product.retailPrice && (
                <span className="text-base text-slate-400 line-through">
                  MRP {formatCurrency(product.mrp)}
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm">
              <CheckCircle2
                className={`h-4 w-4 ${
                  product.inStock ? "text-emerald-600" : "text-red-500"
                }`}
              />
              <span className="font-medium text-slate-700">
                {product.inStock
                  ? `In Stock (${product.stockQuantity} packs ready for dispatch)`
                  : "Currently Out of Stock"}
              </span>
            </div>
          </div>

          <div className="mt-8 space-y-3 border-t border-slate-100 pt-6">
            {message && (
              <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
                {message}
              </p>
            )}
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-xl border border-slate-200">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-3 text-slate-700 hover:text-emerald-700"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stockQuantity || 1, q + 1))}
                  className="px-3 py-3 text-slate-700 hover:text-emerald-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={() => handleAdd(product.id, qty)}
                disabled={!product.inStock}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:bg-slate-300"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Retail Cart
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* AI Related Recommendations */}
      {related.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-700" />
            <h2 className="text-xl font-bold text-slate-900">
              AI Recommended Pairings
            </h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {related.map((rec) => (
              <div
                key={rec.productId}
                className="flex flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs"
              >
                <div>
                  <Link href={`/retail/${rec.productId}`}>
                    <h3 className="font-bold text-slate-900 hover:text-emerald-700">
                      {rec.name}
                    </h3>
                  </Link>
                  <p className="mt-1 text-xs text-slate-500">
                    {rec.unitLabel} • Stock: {rec.stockQuantity}
                  </p>
                  {rec.reason && (
                    <p className="mt-2 text-xs text-emerald-700">{rec.reason}</p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="font-bold text-emerald-800">
                    {formatCurrency(rec.price)}
                  </span>
                  <button
                    onClick={() => handleAdd(rec.productId, 1)}
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    + Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
