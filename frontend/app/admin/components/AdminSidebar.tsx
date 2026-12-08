"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  ClipboardList,
  LayoutDashboard,
  Package,
  Tags,
  Users,
} from "lucide-react";

type AdminTab =
  | "OVERVIEW"
  | "RETAIL"
  | "WHOLESALE"
  | "CATEGORIES"
  | "ORDERS"
  | "USERS"
  | "INVENTORY";

const links = [
  { href: "/admin", label: "Dashboard", tab: "OVERVIEW" as AdminTab, icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", tab: "RETAIL" as AdminTab, icon: Package },
  { href: "/admin/orders", label: "Orders & Invoices", tab: "ORDERS" as AdminTab, icon: ClipboardList },
  { href: "/admin/customers", label: "Customers & Retailers", tab: "USERS" as AdminTab, icon: Users },
  { href: "/admin/inventory", label: "Inventory & AI", tab: "INVENTORY" as AdminTab, icon: Bot },
  { href: "/admin/categories", label: "Categories", tab: "CATEGORIES" as AdminTab, icon: Tags },
];

export default function AdminSidebar({
  activeTab,
  userName,
}: {
  activeTab: AdminTab;
  userName: string;
}) {
  const pathname = usePathname();

  return (
    <aside className="h-fit rounded-2xl bg-emerald-950 p-4 text-white lg:sticky lg:top-6">
      <div className="border-b border-emerald-800 px-3 pb-4">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">GreenBasket</span>
        <p className="mt-1 text-lg font-extrabold">Operations</p>
      </div>
      <nav className="mt-4 space-y-1">
        {links.map(({ href, label, tab, icon: Icon }) => {
          const isProductsLink = href === "/admin/products";
          const isActive = href === "/admin"
            ? pathname === href
            : pathname.startsWith(href) &&
              (isProductsLink
                ? activeTab === "RETAIL" || activeTab === "WHOLESALE"
                : activeTab === tab);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                isActive ? "bg-white text-emerald-950" : "text-emerald-100 hover:bg-emerald-900"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-5 rounded-xl bg-emerald-900 p-3 text-xs text-emerald-100">
        <p className="font-bold text-white">Signed in as {userName}</p>
        <p className="mt-1 text-emerald-300">Administrator access</p>
      </div>
    </aside>
  );
}
