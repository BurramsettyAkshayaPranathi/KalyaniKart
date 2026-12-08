"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Package, Download, CheckCircle2 } from "lucide-react";
import { formatCurrency, orderApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { ChannelType, Order, OrderStatus } from "@/types";

const STEPS: OrderStatus[] = ["PENDING", "CONFIRMED", "PACKED", "DISPATCHED", "DELIVERED"];

function OrdersContent() {
  const searchParams = useSearchParams();
  const placedOrderNumber = searchParams.get("placed");
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"ALL" | ChannelType>("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    orderApi
      .getMyOrders(filter === "ALL" ? undefined : filter)
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [user, filter]);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Package className="mx-auto h-10 w-10 text-emerald-700" />
        <h1 className="mt-3 text-2xl font-bold text-slate-900">My Orders &amp; Invoices</h1>
        <p className="mt-2 text-sm text-slate-600">Please sign in to view your order history.</p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {placedOrderNumber && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-700" />
          <div>
            <p className="text-sm font-bold">
              Order {placedOrderNumber} placed successfully!
            </p>
            <p className="text-xs text-emerald-700">
              You can track live fulfillment progress and download your PDF invoice below.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">My Orders</h1>
          <p className="text-sm text-slate-500">
            Track both Provision Store retail orders and Wholesale bulk shipments.
          </p>
        </div>

        <div className="flex gap-1.5 rounded-xl bg-emerald-50 p-1 text-xs font-semibold">
          {(["ALL", "RETAIL", "WHOLESALE"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`rounded-lg px-3.5 py-2 ${
                filter === t ? "bg-emerald-700 text-white" : "text-emerald-800"
              }`}
            >
              {t === "ALL" ? "All Orders" : t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-2xl bg-emerald-100/50" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-emerald-100 bg-white p-12 text-center text-slate-600">
          No orders found in this view yet.
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {orders.map((order) => {
            const currentStepIdx = STEPS.indexOf(order.status);
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-extrabold text-slate-900">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          order.orderType === "WHOLESALE"
                            ? "bg-emerald-900 text-white"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {order.orderType}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          order.status === "CANCELLED"
                            ? "bg-red-100 text-red-700"
                            : "bg-slate-100 text-slate-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Placed on {new Date(order.createdAt).toLocaleString()} • Payment:{" "}
                      {order.payment?.paymentMethod} ({order.payment?.paymentStatus})
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Total Amount</p>
                      <p className="text-lg font-extrabold text-emerald-800">
                        {formatCurrency(order.totalAmount)}
                      </p>
                    </div>
                    <button
                      onClick={() => orderApi.downloadInvoice(order.id, order.orderNumber)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Invoice PDF
                    </button>
                  </div>
                </div>

                {/* Progress Tracker */}
                {order.status !== "CANCELLED" && (
                  <div className="mt-4 grid grid-cols-5 gap-2">
                    {STEPS.map((step, idx) => {
                      const reached = idx <= currentStepIdx;
                      return (
                        <div key={step} className="text-center">
                          <div
                            className={`mx-auto h-2 w-full rounded-full ${
                              reached ? "bg-emerald-600" : "bg-slate-200"
                            }`}
                          />
                          <span
                            className={`mt-1 block text-[10px] font-bold ${
                              reached ? "text-emerald-800" : "text-slate-400"
                            }`}
                          >
                            {step}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Items Table */}
                <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span className="text-slate-700">
                        <strong>{item.quantity}x</strong> {item.productName} ({item.unitLabel})
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading orders...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
