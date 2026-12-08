import React from "react";
import Link from "next/link";
import { Award, ShieldCheck, Store, Warehouse } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-700 p-8 text-white sm:p-12">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
          Our Family Story • Since 1998
        </span>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
          From a Neighborhood Provision Store to a Trusted Wholesale Agency
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-emerald-100 sm:text-base">
          GreenBasket started as a family-run provision store focused on clean, unadulterated
          staples, cold-pressed oils, and friendly counter service. Over two decades, local
          shopkeepers, caterers, and restaurants trusted our sourcing quality—leading us to launch
          a dedicated Wholesale Distribution Agency alongside our retail storefront.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <Store className="h-7 w-7 text-emerald-700" />
          <h2 className="mt-3 text-xl font-bold text-slate-900">Retail Provision Store</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Designed for households seeking fresh rice, unpolished dals, spices, snacks,
            beverages, and daily essentials with transparent MRP discounts and same-day delivery.
          </p>
          <Link
            href="/retail"
            className="mt-4 inline-block text-sm font-semibold text-emerald-700 hover:underline"
          >
            Visit Retail Store →
          </Link>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <Warehouse className="h-7 w-7 text-emerald-800" />
          <h2 className="mt-3 text-xl font-bold text-slate-900">Wholesale Agency</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Dedicated commercial supply in 25 kg bags, 15 L tins, and master cartons for verified
            retailers and institutions—complete with MOQ slabs, trade discounts, and GST billing.
          </p>
          <Link
            href="/wholesale"
            className="mt-4 inline-block text-sm font-semibold text-emerald-700 hover:underline"
          >
            Explore Wholesale Agency →
          </Link>
        </div>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
          <Award className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
          <div>
            <h3 className="font-bold text-slate-900">Direct Mill &amp; Brand Sourcing</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Every batch of grains, pulses, and oils is quality-checked at our Market Yard depot
              before entering retail or wholesale inventory.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
          <div>
            <h3 className="font-bold text-slate-900">Verified B2B Onboarding</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Wholesale trade pricing is protected exclusively for admin-approved business partners
              to preserve retailer margins across our distribution network.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
