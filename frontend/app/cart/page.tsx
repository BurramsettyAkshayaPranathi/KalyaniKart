"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, Store, Warehouse, MessageCircle } from "lucide-react";
import { cartApi, formatCurrency, resolveImageUrl } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { CartSummary, ChannelType } from "@/types";

export default function CartPage() {
  const { user, isApprovedWholesale, refreshCartCounts } = useAuth();
  const [channel, setChannel] = useState<ChannelType>("RETAIL");
  const [cart, setCart] = useState<CartSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCart = useCallback(async () => {
    if (!user) {
      setCart(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await cartApi.getCart(channel);
      setCart(data);
    } catch (err) {
      setCart(null);
      setError(err instanceof Error ? err.message : "Could not load cart");
    } finally {
      setLoading(false);
    }
  }, [user, channel]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const handleUpdateQty = async (itemId: number, newQty: number) => {
    try {
      setError(null);
      const updated = await cartApi.updateItem(itemId, newQty);
      setCart(updated);
      await refreshCartCounts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update quantity");
    }
  };

  const handleRemove = async (itemId: number) => {
    try {
      const updated = await cartApi.removeItem(itemId);
      setCart(updated);
      await refreshCartCounts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove item");
    }
  };

  const notifyOnWhatsApp = () => {
    if (!cart) return;
    const itemLines = cart.items
      .map((item) => `• ${item.productName} — ${item.quantity} ${item.unitLabel}`)
      .join("\n");
    const message = [
      `Hello Kalyani Kart, I would like to order from the ${channel === "RETAIL" ? "retail store" : "Rao Agency wholesale"}.`,
      "",
      itemLines,
      "",
      `Estimated total: ${formatCurrency(cart.totalAmount)}`,
      `Customer: ${user?.fullName || ""}`,
      `Phone: ${user?.phone || ""}`,
    ].join("\n");
    window.open(`https://wa.me/919999999999?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <ShoppingCart className="mx-auto h-12 w-12 text-emerald-700" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Your Shopping Cart</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to manage your Retail Provision Cart or Wholesale Bulk Cart.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Login / Register
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Shopping Cart</h1>
          <p className="text-sm text-slate-500">
            Retail and wholesale carts are managed separately with channel-specific pricing rules.
          </p>
        </div>
        <div className="flex gap-2 rounded-2xl bg-emerald-50 p-1.5">
          <button
            onClick={() => setChannel("RETAIL")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              channel === "RETAIL"
                ? "bg-emerald-700 text-white"
                : "text-emerald-800 hover:bg-emerald-100"
            }`}
          >
            <Store className="h-4 w-4" />
            Retail Cart
          </button>
          <button
            onClick={() => setChannel("WHOLESALE")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              channel === "WHOLESALE"
                ? "bg-emerald-900 text-white"
                : "text-emerald-900 hover:bg-emerald-100"
            }`}
          >
            <Warehouse className="h-4 w-4" />
            Wholesale Bulk Cart
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {error}
        </div>
      )}

      {channel === "WHOLESALE" && !isApprovedWholesale ? (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
          <h2 className="text-lg font-bold text-amber-950">
            Approved Wholesale Buyer Account Required
          </h2>
          <p className="mt-2 text-sm text-amber-800">
            Only admin-approved wholesale retailers can use the wholesale bulk cart and checkout.
          </p>
          <Link
            href="/retail"
            className="mt-4 inline-block rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse Retail Provision Store
          </Link>
        </div>
      ) : loading ? (
        <div className="mt-8 h-64 animate-pulse rounded-2xl bg-emerald-100/50" />
      ) : !cart || cart.items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-emerald-100 bg-white p-12 text-center">
          <ShoppingCart className="mx-auto h-10 w-10 text-emerald-600" />
          <p className="mt-3 text-lg font-semibold text-slate-800">
            Your {channel.toLowerCase()} cart is empty
          </p>
          <Link
            href={channel === "RETAIL" ? "/retail" : "/wholesale"}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Explore {channel === "RETAIL" ? "Provision Store" : "Wholesale Catalogue"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={resolveImageUrl(item.imageUrl)}
                    alt={item.productName}
                    className="h-20 w-20 rounded-xl bg-emerald-50 object-contain p-2"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900">{item.productName}</h3>
                    <p className="text-xs text-slate-500">
                      {item.unitLabel} • {formatCurrency(item.unitPrice)} each
                      {channel === "WHOLESALE" ? ` • MOQ: ${item.minOrderQuantity}` : ""}
                    </p>
                    {item.discountPercent > 0 && (
                      <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        {item.discountPercent}% Bulk Discount Applied (-
                        {formatCurrency(item.discountAmount)})
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-xl border border-slate-200">
                    <button
                      onClick={() =>
                        handleUpdateQty(
                          item.id,
                          Math.max(item.minOrderQuantity || 1, item.quantity - 1)
                        )
                      }
                      className="px-2.5 py-2 text-slate-600 hover:text-emerald-700"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      onClick={() =>
                        handleUpdateQty(item.id, Math.min(item.stockAvailable, item.quantity + 1))
                      }
                      className="px-2.5 py-2 text-slate-600 hover:text-emerald-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="min-w-[90px] text-right">
                    <p className="font-extrabold text-emerald-800">
                      {formatCurrency(item.lineTotal)}
                    </p>
                  </div>

                  <button
                    onClick={() => handleRemove(item.id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="h-fit rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">
              {channel === "RETAIL" ? "Retail Summary" : "Wholesale Bulk Summary"}
            </h2>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({cart.totalItems} units)</span>
                <span>{formatCurrency(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Bulk / Trade Discount</span>
                <span>- {formatCurrency(cart.discountAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated GST (5%)</span>
                <span>{formatCurrency(cart.taxAmount)}</span>
              </div>
              <div className="border-t border-slate-100 pt-3 flex justify-between text-base font-extrabold text-slate-900">
                <span>Total Payable</span>
                <span className="text-emerald-800">{formatCurrency(cart.totalAmount)}</span>
              </div>
            </div>

            <Link
              href={`/checkout?channel=${channel}`}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Proceed to {channel === "RETAIL" ? "Retail" : "Wholesale"} Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={notifyOnWhatsApp}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4" />
              Send Cart to WhatsApp
            </button>
            <p className="mt-2 text-center text-[11px] text-slate-500">
              Send your cart directly to Kalyani Kart for confirmation.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
