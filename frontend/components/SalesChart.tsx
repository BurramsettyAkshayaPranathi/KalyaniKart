"use client";

import React from "react";
import { formatCurrency } from "@/lib/api";
import { SalesBucket } from "@/types";

export default function SalesChart({
  data,
  title,
}: {
  data: SalesBucket[];
  title: string;
}) {
  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(d.totalRevenue || 0, d.retailRevenue || 0, d.wholesaleRevenue || 0))
  );

  return (
    <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-emerald-700">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Retail
          </span>
          <span className="flex items-center gap-1.5 text-emerald-950">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-900" />
            Wholesale
          </span>
        </div>
      </div>

      <div className="mt-6 grid h-56 grid-cols-2 items-end gap-3 sm:flex sm:items-end sm:justify-between">
        {data.map((bucket) => {
          const retailPct = Math.round(((bucket.retailRevenue || 0) / maxVal) * 100);
          const wholesalePct = Math.round(((bucket.wholesaleRevenue || 0) / maxVal) * 100);
          return (
            <div key={bucket.label} className="flex flex-1 flex-col items-center gap-2">
              <div className="text-[10px] font-bold text-slate-500">
                {formatCurrency(bucket.totalRevenue)}
              </div>
              <div className="flex h-36 w-full max-w-[54px] items-end justify-center gap-1 rounded-lg bg-emerald-50/70 p-1">
                <div
                  title={`Retail: ${formatCurrency(bucket.retailRevenue)}`}
                  style={{ height: `${Math.max(4, retailPct)}%` }}
                  className="w-1/2 rounded-t bg-emerald-500 transition-all"
                />
                <div
                  title={`Wholesale: ${formatCurrency(bucket.wholesaleRevenue)}`}
                  style={{ height: `${Math.max(4, wholesalePct)}%` }}
                  className="w-1/2 rounded-t bg-emerald-900 transition-all"
                />
              </div>
              <div className="text-center">
                <p className="text-[11px] font-semibold text-slate-700">{bucket.label}</p>
                <p className="text-[10px] text-slate-400">{bucket.orderCount} orders</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
