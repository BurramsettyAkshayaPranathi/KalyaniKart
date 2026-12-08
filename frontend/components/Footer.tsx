import React from "react";
import Link from "next/link";
import { ShoppingBasket, Phone, Mail, MapPin, Clock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-emerald-100 bg-emerald-950 text-emerald-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5 text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600">
              <ShoppingBasket className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold leading-none">Kalyani Kart</p>
              <p className="text-xs text-emerald-300">Retail Store &amp; Rao Agency Wholesale</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-emerald-200/80">
            Fresh groceries and daily essentials at fair prices for households, kirana stores,
            hotels, and institutions in and around Manubolu.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Shopping Channels
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-emerald-200/90">
            <li>
              <Link href="/retail" className="hover:text-white">
                Kalyani Kart (Retail)
              </Link>
            </li>
            <li>
              <Link href="/wholesale" className="hover:text-white">
                Rao Agency (Bulk Wholesale)
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-white">
                Shopping Cart
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-white">
                My Orders &amp; Invoices
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Store &amp; Dispatch Hours
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-emerald-200/90">
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p className="font-medium text-white">Retail Store</p>
                <p className="text-xs">Every day: 6:00 AM - 10:00 PM</p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p className="font-medium text-white">Rao Agency Wholesale</p>
                <p className="text-xs">Every day: 6:00 AM - 10:00 PM</p>
              </div>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Reach Us
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-emerald-200/90">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>Kagithalapuru, Manubolu</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>+91 99999 99999 (Retail &amp; Wholesale)</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>burramsettypranathi@gmail.com</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-emerald-900 px-4 py-4 text-xs text-emerald-300/80 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p>
            © {new Date().getFullYear()} GreenBasket Provisions &amp; Wholesale Agency. All rights
            reserved.
          </p>
          <nav aria-label="Account navigation" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            <Link href="/login" className="hover:text-white">
              Admin Login
            </Link>
            <Link href="/admin/signup" className="hover:text-white">
              Admin Sign Up
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
