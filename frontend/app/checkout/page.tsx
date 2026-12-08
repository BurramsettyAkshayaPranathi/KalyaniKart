"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, CreditCard, ShieldCheck } from "lucide-react";
import { cartApi, formatCurrency, orderApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { CartSummary, ChannelType, PaymentMethod } from "@/types";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshCartCounts } = useAuth();

  const channel: ChannelType =
    searchParams.get("channel") === "WHOLESALE" ? "WHOLESALE" : "RETAIL";

  const [cart, setCart] = useState<CartSummary | null>(null);
  const [shippingName, setShippingName] = useState("");
  const [shippingPhone, setShippingPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [transactionReference, setTransactionReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setShippingName(
        channel === "WHOLESALE" && user.businessName ? user.businessName : user.fullName
      );
      setShippingPhone(user.phone || "");
      setShippingAddress(
        channel === "WHOLESALE" && user.businessAddress
          ? user.businessAddress
          : user.address || ""
      );
      setGstNumber(user.gstNumber || "");
      cartApi.getCart(channel).then(setCart).catch(() => setCart(null));
    }
  }, [user, channel]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const order = await orderApi.placeOrder({
        channel,
        shippingName,
        shippingPhone,
        shippingAddress,
        gstNumber: gstNumber || undefined,
        notes: notes || undefined,
        paymentMethod,
        transactionReference: transactionReference || undefined,
      });
      await refreshCartCounts();
      router.push(`/orders?placed=${order.orderNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-lg font-bold text-slate-900">Sign in to continue checkout</p>
        <Link
          href="/login"
          className="mt-4 inline-block rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
        {channel === "WHOLESALE" ? "Wholesale Bulk Checkout" : "Retail Store Checkout"}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Confirm delivery details and payment method before placing your order.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Delivery &amp; Billing Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                {channel === "WHOLESALE" ? "Business / Recipient Name" : "Full Name"}
              </label>
              <input
                type="text"
                required
                value={shippingName}
                onChange={(e) => setShippingName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Contact Phone
              </label>
              <input
                type="text"
                required
                value={shippingPhone}
                onChange={(e) => setShippingPhone(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Delivery Address
            </label>
            <textarea
              rows={3}
              required
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
            />
          </div>

          {channel === "WHOLESALE" && (
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Buyer GSTIN (Printed on Tax Invoice)
              </label>
              <input
                type="text"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                placeholder="29XXXXX1234X1Z5"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Delivery Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Morning slot, call upon arrival"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
            />
          </div>

          <div className="border-t border-slate-100 pt-5">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <CreditCard className="h-5 w-5 text-emerald-700" />
              Payment Method
            </h2>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {(
                [
                  ["UPI", "UPI Instant Pay (Auto-Confirms Order)"],
                  ["CASH_ON_DELIVERY", "Cash on Delivery (COD)"],
                  ["CARD", "Debit / Credit Card"],
                  ["BANK_TRANSFER", "NEFT / RTGS Bank Transfer"],
                  ["RAZORPAY", "Razorpay Online Gateway"],
                ] as [PaymentMethod, string][]
              ).map(([method, label]) => (
                <label
                  key={method}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-xs font-semibold transition ${
                    paymentMethod === method
                      ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                    className="accent-emerald-700"
                  />
                  {label}
                </label>
              ))}
            </div>
            {paymentMethod !== "CASH_ON_DELIVERY" && (
              <div className="mt-3">
                <label className="block text-xs font-semibold text-slate-600">
                  Transaction / UTR Reference (Optional)
                </label>
                <input
                  type="text"
                  value={transactionReference}
                  onChange={(e) => setTransactionReference(e.target.value)}
                  placeholder="Enter reference or leave blank for auto-generated receipt ID"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                />
              </div>
            )}
          </div>
        </div>

        {/* Review Panel */}
        <div className="h-fit rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">Order Review</h2>
          {!cart || cart.items.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No items in your {channel.toLowerCase()} cart.{" "}
              <Link href={channel === "RETAIL" ? "/retail" : "/wholesale"} className="text-emerald-700 underline">
                Add products
              </Link>
            </p>
          ) : (
            <>
              <div className="mt-4 max-h-60 space-y-2.5 overflow-y-auto border-b border-slate-100 pb-4">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-xs">
                    <div>
                      <p className="font-semibold text-slate-800">{item.productName}</p>
                      <p className="text-slate-500">
                        {item.quantity} x {item.unitLabel}
                      </p>
                    </div>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Bulk Discount</span>
                  <span>- {formatCurrency(cart.discountAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (5%)</span>
                  <span>{formatCurrency(cart.taxAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-slate-900">
                  <span>Grand Total</span>
                  <span className="text-emerald-800">{formatCurrency(cart.totalAmount)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                {submitting ? "Confirming Order..." : "Confirm & Place Order"}
              </button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Stock is verified and deducted upon confirmation
              </p>
            </>
          )}
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
