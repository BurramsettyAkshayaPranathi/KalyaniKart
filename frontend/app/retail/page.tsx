"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search, ShoppingCart, Store, Tag, Plus, Minus } from "lucide-react";
import { catalogApi, cartApi, formatCurrency, resolveImageUrl } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Category, RetailProduct } from "@/types";

export default function RetailStorePage() {
  const { user, refreshCartCounts } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<RetailProduct[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [search, setSearch] = useState("");
  const [offersOnly, setOffersOnly] = useState(false);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    catalogApi.getCategories("RETAIL").then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    catalogApi
      .getRetailProducts({ categoryId: selectedCategory, search: search || undefined })
      .then((data) => {
        setProducts(data);
        const initial: Record<number, number> = {};
        data.forEach((p) => {
          initial[p.id] = 1;
        });
        setQuantities(initial);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [selectedCategory, search]);

  const displayedProducts = offersOnly
    ? products.filter((p) => Boolean(p.offerLabel) || p.mrp > p.retailPrice)
    : products;

  const setQty = (id: number, delta: number, maxStock: number) => {
    setQuantities((prev) => {
      const next = Math.max(1, Math.min(maxStock || 1, (prev[id] || 1) + delta));
      return { ...prev, [id]: next };
    });
  };

  const handleAddToCart = async (product: RetailProduct) => {
    if (!user) {
      setFeedback("Please login to add products to your retail cart.");
      setTimeout(() => setFeedback(null), 3000);
      return;
    }
    const qty = quantities[product.id] || 1;
    try {
      await cartApi.addToCart("RETAIL", product.id, qty);
      await refreshCartCounts();
      setFeedback(`Added ${qty} x ${product.name} to your retail cart.`);
      setTimeout(() => setFeedback(null), 2500);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Failed to add to cart");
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

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-800 to-emerald-700 p-6 text-white md:flex-row md:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <Store className="h-3.5 w-3.5" />
            Provision Store • Retail Catalogue
          </span>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            Everyday Groceries &amp; Home Essentials
          </h1>
          <p className="mt-1 text-sm text-emerald-100">
            Fresh individual packs with MRP discounts, live stock, and same-day local delivery.
          </p>
        </div>
        <Link
          href="/wholesale"
          className="shrink-0 rounded-xl bg-white px-4 py-2.5 text-center text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
        >
          Looking for Bulk Cases? Switch to Wholesale →
        </Link>
      </div>

      {/* Filters & Search */}
      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rice, dals, cooking oil, spices, biscuits, detergent..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
          />
        </div>
        <button
          onClick={() => setOffersOnly(!offersOnly)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
            offersOnly
              ? "border-emerald-700 bg-emerald-700 text-white"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          <Tag className="h-4 w-4" />
          Retail Offers Only
        </button>
      </div>

      {/* Categories Bar */}
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedCategory(undefined)}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
            selectedCategory === undefined
              ? "bg-emerald-700 text-white"
              : "border border-emerald-200 bg-white text-slate-700 hover:bg-emerald-50"
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedCategory === cat.id
                ? "bg-emerald-700 text-white"
                : "border border-emerald-200 bg-white text-slate-700 hover:bg-emerald-50"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-2xl bg-emerald-100/50" />
          ))}
        </div>
      ) : displayedProducts.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-emerald-100 bg-white p-10 text-center text-slate-600">
          No retail products match your current filter.
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {displayedProducts.map((product) => (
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
                    {!product.inStock && (
                      <span className="absolute right-2.5 top-2.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        Out of Stock
                      </span>
                    )}
                  </div>
                </Link>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-700">{product.categoryName}</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                    {product.unitLabel}
                  </span>
                </div>
                <Link href={`/retail/${product.id}`}>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900 hover:text-emerald-700">
                    {product.name}
                  </h3>
                </Link>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                  {product.description}
                </p>
              </div>

              <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-lg font-extrabold text-emerald-800">
                      {formatCurrency(product.retailPrice)}
                    </span>
                    {product.mrp > product.retailPrice && (
                      <span className="ml-2 text-xs text-slate-400 line-through">
                        {formatCurrency(product.mrp)}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">
                    Stock: {product.stockQuantity}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center rounded-xl border border-slate-200">
                    <button
                      onClick={() => setQty(product.id, -1, product.stockQuantity)}
                      className="px-2.5 py-2 text-slate-600 hover:text-emerald-700"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold">
                      {quantities[product.id] || 1}
                    </span>
                    <button
                      onClick={() => setQty(product.id, 1, product.stockQuantity)}
                      className="px-2.5 py-2 text-slate-600 hover:text-emerald-700"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={!product.inStock}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:bg-slate-300"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
