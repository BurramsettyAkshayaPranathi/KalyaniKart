"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ShoppingBag,
  Warehouse,
  Download,
  Plus,
  Trash2,
  Edit3,
  Upload,
  CheckCircle,
  XCircle,
  Bot,
  Loader2,
  Search,
} from "lucide-react";
import { adminApi, aiApi, formatCurrency, orderApi, resolveImageUrl } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import SalesChart from "@/components/SalesChart";
import {
  AiInventoryRecommendation,
  Category,
  ChannelType,
  DashboardStats as DashboardStatsData,
  Order,
  OrderStatus,
  RetailProduct,
  UserSummary,
  WholesaleProduct,
} from "@/types";
import AdminSidebar from "@/app/admin/components/AdminSidebar";
import AdminHeader from "@/app/admin/components/AdminHeader";
import DashboardStats from "@/app/admin/components/DashboardStats";
import RecentOrders from "@/app/admin/components/RecentOrders";
import TopProducts from "@/app/admin/components/TopProducts";

type AdminTab =
  | "OVERVIEW"
  | "RETAIL"
  | "WHOLESALE"
  | "CATEGORIES"
  | "ORDERS"
  | "USERS"
  | "INVENTORY";

export default function AdminConsole({
  initialTab = "OVERVIEW",
  showProductChannels = false,
}: {
  initialTab?: AdminTab;
  showProductChannels?: boolean;
}) {
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [reportPeriod, setReportPeriod] = useState<"DAILY" | "WEEKLY" | "MONTHLY">("DAILY");

  const [stats, setStats] = useState<DashboardStatsData | null>(null);
  const [retailProducts, setRetailProducts] = useState<RetailProduct[]>([]);
  const [wholesaleProducts, setWholesaleProducts] = useState<WholesaleProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [aiInventory, setAiInventory] = useState<{
    summary: string;
    recommendations: AiInventoryRecommendation[];
  } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderChannel, setOrderChannel] = useState<"ALL" | ChannelType>("ALL");
  const [userSearch, setUserSearch] = useState("");
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  // Retail Product Form State
  const [editingRetailId, setEditingRetailId] = useState<number | null>(null);
  const [rForm, setRForm] = useState({
    categoryId: "",
    sku: "",
    name: "",
    description: "",
    unitLabel: "1 kg",
    mrp: "",
    retailPrice: "",
    offerLabel: "",
    stockQuantity: "25",
    lowStockThreshold: "15",
    imageUrl: "/images/products/rice.svg",
    featured: false,
  });

  // Wholesale Product Form State
  const [editingWholesaleId, setEditingWholesaleId] = useState<number | null>(null);
  const [wForm, setWForm] = useState({
    categoryId: "",
    sku: "",
    name: "",
    description: "",
    bulkUnit: "25 kg Bag",
    wholesalePrice: "",
    minOrderQuantity: "5",
    bulkDiscountThreshold: "20",
    bulkDiscountPercent: "5",
    stockQuantity: "30",
    lowStockThreshold: "10",
    imageUrl: "/images/products/rice.svg",
    featured: false,
  });

  // Category Form State
  const [catForm, setCatForm] = useState({
    name: "",
    channel: "RETAIL" as ChannelType,
    description: "",
  });

  const loadAll = useCallback(async () => {
    if (!user || user.role !== "ADMIN") return;
    try {
      const [dash, rProds, wProds, cats, allOrders, allUsers] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getRetailProducts(),
        adminApi.getWholesaleProducts(),
        adminApi.getCategories(),
        adminApi.getOrders(),
        adminApi.getUsers(),
      ]);
      setStats(dash);
      setRetailProducts(rProds);
      setWholesaleProducts(wProds);
      setCategories(cats);
      setOrders(allOrders);
      setUsers(allUsers);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to load admin data");
    }
  }, [user]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const handleImageUpload = async (
    file: File,
    target: "RETAIL" | "WHOLESALE"
  ) => {
    try {
      const url = await adminApi.uploadImage(file);
      if (target === "RETAIL") setRForm((f) => ({ ...f, imageUrl: url }));
      else setWForm((f) => ({ ...f, imageUrl: url }));
      showToast("Product image uploaded successfully");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Image upload failed");
    }
  };

  const saveRetailProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...rForm,
        categoryId: Number(rForm.categoryId),
        mrp: Number(rForm.mrp),
        retailPrice: Number(rForm.retailPrice),
        stockQuantity: Number(rForm.stockQuantity),
        lowStockThreshold: Number(rForm.lowStockThreshold),
        active: true,
      };
      if (editingRetailId) {
        await adminApi.updateRetailProduct(editingRetailId, payload);
        showToast("Retail product updated");
      } else {
        await adminApi.createRetailProduct(payload);
        showToast("Retail product created");
      }
      setEditingRetailId(null);
      setRForm({
        categoryId: "",
        sku: "",
        name: "",
        description: "",
        unitLabel: "1 kg",
        mrp: "",
        retailPrice: "",
        offerLabel: "",
        stockQuantity: "25",
        lowStockThreshold: "15",
        imageUrl: "/images/products/rice.svg",
        featured: false,
      });
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save retail product");
    }
  };

  const saveWholesaleProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...wForm,
        categoryId: Number(wForm.categoryId),
        wholesalePrice: Number(wForm.wholesalePrice),
        minOrderQuantity: Number(wForm.minOrderQuantity),
        bulkDiscountThreshold: Number(wForm.bulkDiscountThreshold),
        bulkDiscountPercent: Number(wForm.bulkDiscountPercent),
        stockQuantity: Number(wForm.stockQuantity),
        lowStockThreshold: Number(wForm.lowStockThreshold),
        active: true,
      };
      if (editingWholesaleId) {
        await adminApi.updateWholesaleProduct(editingWholesaleId, payload);
        showToast("Wholesale product updated");
      } else {
        await adminApi.createWholesaleProduct(payload);
        showToast("Wholesale product created");
      }
      setEditingWholesaleId(null);
      setWForm({
        categoryId: "",
        sku: "",
        name: "",
        description: "",
        bulkUnit: "25 kg Bag",
        wholesalePrice: "",
        minOrderQuantity: "5",
        bulkDiscountThreshold: "20",
        bulkDiscountPercent: "5",
        stockQuantity: "30",
        lowStockThreshold: "10",
        imageUrl: "/images/products/rice.svg",
        featured: false,
      });
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save wholesale product");
    }
  };

  const handleRunAiInventory = async () => {
    setAiLoading(true);
    try {
      const res = await aiApi.inventoryAnalysis();
      setAiInventory({
        summary: res.summary,
        recommendations: res.recommendations || [],
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "AI Inventory service unavailable");
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyRestock = async (rec: AiInventoryRecommendation) => {
    try {
      await adminApi.updateStock({
        channel: rec.channel,
        productId: rec.productId,
        stockQuantity: rec.currentStock + rec.suggestedRestockQty,
      });
      showToast(`Restocked ${rec.name} (+${rec.suggestedRestockQty} units)`);
      loadAll();
      handleRunAiInventory();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Restock update failed");
    }
  };

  if (authLoading) {
    return <div className="p-12 text-center text-sm text-slate-500">Loading admin session...</div>;
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-red-600" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Admin Access Only</h1>
        <p className="mt-2 text-sm text-slate-600">
          Please sign in with the store administrator account to access operations.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white"
        >
          Sign In as Admin
        </Link>
      </div>
    );
  }

  const retailCategories = categories.filter((c) => c.channel === "RETAIL");
  const wholesaleCategories = categories.filter((c) => c.channel === "WHOLESALE");
  const matchingRetailProducts = retailProducts.filter((product) =>
    `${product.name} ${product.sku} ${product.categoryName}`.toLowerCase().includes(productSearch.toLowerCase())
  );
  const matchingWholesaleProducts = wholesaleProducts.filter((product) =>
    `${product.name} ${product.sku} ${product.categoryName}`.toLowerCase().includes(productSearch.toLowerCase())
  );
  const matchingOrders = orders.filter((order) =>
    (orderChannel === "ALL" || order.orderType === orderChannel) &&
    `${order.orderNumber} ${order.customerName} ${order.customerEmail} ${order.businessName || ""}`
      .toLowerCase()
      .includes(orderSearch.toLowerCase())
  );
  const matchingUsers = users.filter((account) =>
    `${account.fullName} ${account.email} ${account.businessName || ""}`
      .toLowerCase()
      .includes(userSearch.toLowerCase())
  );
  const topProducts = Object.values(
    orders
      .filter((order) => order.status !== "CANCELLED")
      .flatMap((order) => order.items)
      .reduce<Record<string, { name: string; quantity: number; revenue: number }>>((result, item) => {
        const key = `${item.productId || item.productName}-${item.productName}`;
        const current = result[key] || { name: item.productName, quantity: 0, revenue: 0 };
        current.quantity += item.quantity;
        current.revenue += Number(item.lineTotal);
        result[key] = current;
        return result;
      }, {})
  )
    .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
    .slice(0, 5);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {toast && (
        <div className="fixed right-5 top-24 z-50 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        <AdminSidebar activeTab={tab} userName={user.fullName} />

        <main className="min-w-0">
      <AdminHeader title={tab === "OVERVIEW" ? "Admin Dashboard" : tab === "RETAIL" || tab === "WHOLESALE" ? "Product Management" : tab === "ORDERS" ? "Orders & Invoices" : tab === "USERS" ? "Customers & Retailers" : tab === "INVENTORY" ? "Inventory & AI" : "Categories"} />

      {showProductChannels && (
        <div className="mt-4 flex gap-2">
          {(["RETAIL", "WHOLESALE"] as const).map((channel) => (
            <button
              key={channel}
              onClick={() => setTab(channel)}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${
                tab === channel
                  ? "bg-emerald-700 text-white"
                  : "border border-emerald-200 bg-white text-emerald-800"
              }`}
            >
              {channel === "RETAIL" ? "Retail Products" : "Wholesale Products"}
            </button>
          ))}
        </div>
      )}

      {/* OVERVIEW TAB */}
      {tab === "OVERVIEW" && stats && (
        <div className="mt-6 space-y-6">
          <DashboardStats stats={stats} onOpenInventory={() => setTab("INVENTORY")} />

          {/* Sales Report Switcher + Chart */}
          <div className="space-y-3">
            <div className="flex gap-2">
              {(["DAILY", "WEEKLY", "MONTHLY"] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setReportPeriod(period)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold ${
                    reportPeriod === period
                      ? "bg-emerald-700 text-white"
                      : "border border-emerald-200 bg-white text-emerald-800"
                  }`}
                >
                  {period} Sales Report
                </button>
              ))}
            </div>
            <SalesChart
              title={`${reportPeriod.charAt(0) + reportPeriod.slice(1).toLowerCase()} Sales Breakdown (Retail vs Wholesale)`}
              data={
                reportPeriod === "DAILY"
                  ? stats.dailySales
                  : reportPeriod === "WEEKLY"
                  ? stats.weeklySales
                  : stats.monthlySales
              }
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <RecentOrders orders={orders} onViewAll={() => setTab("ORDERS")} />
            <TopProducts products={topProducts} />
          </div>
        </div>
      )}

      {/* RETAIL PRODUCTS CRUD */}
      {tab === "RETAIL" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={saveRetailProduct}
            className="h-fit space-y-3 rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs"
          >
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ShoppingBag className="h-4 w-4 text-emerald-700" />
              {editingRetailId ? "Edit Retail Product" : "Add Retail Product"}
            </h2>
            <select
              required
              value={rForm.categoryId}
              onChange={(e) => setRForm({ ...rForm, categoryId: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Select Retail Category</option>
              {retailCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="SKU (RTL-...)"
                value={rForm.sku}
                onChange={(e) => setRForm({ ...rForm, sku: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Unit (e.g. 1 kg)"
                value={rForm.unitLabel}
                onChange={(e) => setRForm({ ...rForm, unitLabel: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <input
              required
              placeholder="Product Name"
              value={rForm.name}
              onChange={(e) => setRForm({ ...rForm, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={rForm.description}
              onChange={(e) => setRForm({ ...rForm, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.01"
                required
                placeholder="MRP"
                value={rForm.mrp}
                onChange={(e) => setRForm({ ...rForm, mrp: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.01"
                required
                placeholder="Retail Price"
                value={rForm.retailPrice}
                onChange={(e) => setRForm({ ...rForm, retailPrice: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                placeholder="Offer Badge"
                value={rForm.offerLabel}
                onChange={(e) => setRForm({ ...rForm, offerLabel: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                placeholder="Stock"
                value={rForm.stockQuantity}
                onChange={(e) => setRForm({ ...rForm, stockQuantity: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                placeholder="Low Thresh"
                value={rForm.lowStockThreshold}
                onChange={(e) => setRForm({ ...rForm, lowStockThreshold: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                placeholder="Image URL"
                value={rForm.imageUrl}
                onChange={(e) => setRForm({ ...rForm, imageUrl: e.target.value })}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <label className="flex cursor-pointer items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                <Upload className="h-3.5 w-3.5" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    e.target.files?.[0] && handleImageUpload(e.target.files[0], "RETAIL")
                  }
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={rForm.featured}
                onChange={(e) => setRForm({ ...rForm, featured: e.target.checked })}
              />
              Featured on Homepage
            </label>
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              {editingRetailId ? "Update Retail Product" : "Add Retail Product"}
            </button>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs lg:col-span-2">
            <div className="mb-3 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-slate-500">
              <Search className="h-4 w-4" />
              <input value={productSearch} onChange={(e) => setProductSearch(e.target.value)} placeholder="Search retail products" className="w-full bg-transparent text-xs outline-none" />
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="py-2">Product</th>
                  <th className="py-2">Category</th>
                  <th className="py-2">Price / MRP</th>
                  <th className="py-2">Stock</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {matchingRetailProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={resolveImageUrl(p.imageUrl)}
                          alt={p.name}
                          className="h-9 w-9 rounded-lg bg-emerald-50 object-contain p-1"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="text-[11px] text-slate-400">
                            {p.sku} • {p.unitLabel}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 text-slate-600">{p.categoryName}</td>
                    <td className="py-2.5 font-semibold text-emerald-800">
                      {formatCurrency(p.retailPrice)}{" "}
                      <span className="text-slate-400 line-through">
                        {formatCurrency(p.mrp)}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 font-bold ${
                          p.lowStock
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {p.stockQuantity}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        onClick={() => {
                          setEditingRetailId(p.id);
                          setRForm({
                            categoryId: String(p.categoryId),
                            sku: p.sku,
                            name: p.name,
                            description: p.description || "",
                            unitLabel: p.unitLabel,
                            mrp: String(p.mrp),
                            retailPrice: String(p.retailPrice),
                            offerLabel: p.offerLabel || "",
                            stockQuantity: String(p.stockQuantity),
                            lowStockThreshold: String(p.lowStockThreshold),
                            imageUrl: p.imageUrl || "/images/products/rice.svg",
                            featured: p.featured,
                          });
                        }}
                        className="mr-2 rounded p-1 text-emerald-700 hover:bg-emerald-50"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={async () => {
                          await adminApi.deleteRetailProduct(p.id);
                          showToast("Deleted retail product");
                          loadAll();
                        }}
                        className="rounded p-1 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* WHOLESALE PRODUCTS CRUD */}
      {tab === "WHOLESALE" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={saveWholesaleProduct}
            className="h-fit space-y-3 rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs"
          >
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Warehouse className="h-4 w-4 text-emerald-800" />
              {editingWholesaleId ? "Edit Wholesale SKU" : "Add Wholesale SKU"}
            </h2>
            <select
              required
              value={wForm.categoryId}
              onChange={(e) => setWForm({ ...wForm, categoryId: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Select Wholesale Category</option>
              {wholesaleCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="SKU (WHL-...)"
                value={wForm.sku}
                onChange={(e) => setWForm({ ...wForm, sku: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Bulk Unit (25 kg Bag)"
                value={wForm.bulkUnit}
                onChange={(e) => setWForm({ ...wForm, bulkUnit: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <input
              required
              placeholder="Wholesale Product Name"
              value={wForm.name}
              onChange={(e) => setWForm({ ...wForm, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={wForm.description}
              onChange={(e) => setWForm({ ...wForm, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.01"
                required
                placeholder="Wholesale Price"
                value={wForm.wholesalePrice}
                onChange={(e) => setWForm({ ...wForm, wholesalePrice: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                placeholder="Min Order Qty (MOQ)"
                value={wForm.minOrderQuantity}
                onChange={(e) => setWForm({ ...wForm, minOrderQuantity: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Bulk Disc Qty"
                value={wForm.bulkDiscountThreshold}
                onChange={(e) => setWForm({ ...wForm, bulkDiscountThreshold: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.1"
                placeholder="Bulk Disc %"
                value={wForm.bulkDiscountPercent}
                onChange={(e) => setWForm({ ...wForm, bulkDiscountPercent: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                placeholder="Stock"
                value={wForm.stockQuantity}
                onChange={(e) => setWForm({ ...wForm, stockQuantity: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                placeholder="Low Threshold"
                value={wForm.lowStockThreshold}
                onChange={(e) => setWForm({ ...wForm, lowStockThreshold: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                placeholder="Image URL"
                value={wForm.imageUrl}
                onChange={(e) => setWForm({ ...wForm, imageUrl: e.target.value })}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <label className="flex cursor-pointer items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                <Upload className="h-3.5 w-3.5" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    e.target.files?.[0] && handleImageUpload(e.target.files[0], "WHOLESALE")
                  }
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-800 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
            >
              {editingWholesaleId ? "Update Wholesale SKU" : "Add Wholesale SKU"}
            </button>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs lg:col-span-2">
            <div className="mb-3 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-slate-500">
              <Search className="h-4 w-4" />
              <input value={productSearch} onChange={(e) => setProductSearch(e.target.value)} placeholder="Search wholesale products" className="w-full bg-transparent text-xs outline-none" />
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="py-2">Wholesale SKU</th>
                  <th className="py-2">Unit &amp; MOQ</th>
                  <th className="py-2">Rate &amp; Slab</th>
                  <th className="py-2">Stock</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {matchingWholesaleProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5">
                      <p className="font-bold text-slate-900">{p.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {p.sku} • {p.categoryName}
                      </p>
                    </td>
                    <td className="py-2.5">
                      <span className="font-semibold text-slate-700">{p.bulkUnit}</span>
                      <p className="text-[11px] text-slate-500">MOQ: {p.minOrderQuantity}</p>
                    </td>
                    <td className="py-2.5">
                      <span className="font-bold text-emerald-800">
                        {formatCurrency(p.wholesalePrice)}
                      </span>
                      <p className="text-[11px] text-emerald-700">
                        {p.bulkDiscountPercent}% off @ {p.bulkDiscountThreshold}+
                      </p>
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 font-bold ${
                          p.lowStock
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {p.stockQuantity}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        onClick={() => {
                          setEditingWholesaleId(p.id);
                          setWForm({
                            categoryId: String(p.categoryId),
                            sku: p.sku,
                            name: p.name,
                            description: p.description || "",
                            bulkUnit: p.bulkUnit,
                            wholesalePrice: String(p.wholesalePrice || ""),
                            minOrderQuantity: String(p.minOrderQuantity),
                            bulkDiscountThreshold: String(p.bulkDiscountThreshold || 20),
                            bulkDiscountPercent: String(p.bulkDiscountPercent || 0),
                            stockQuantity: String(p.stockQuantity),
                            lowStockThreshold: String(p.lowStockThreshold),
                            imageUrl: p.imageUrl || "/images/products/rice.svg",
                            featured: p.featured,
                          });
                        }}
                        className="mr-2 rounded p-1 text-emerald-700 hover:bg-emerald-50"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={async () => {
                          await adminApi.deleteWholesaleProduct(p.id);
                          showToast("Deleted wholesale SKU");
                          loadAll();
                        }}
                        className="rounded p-1 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {tab === "CATEGORIES" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await adminApi.createCategory(catForm);
                setCatForm({ name: "", channel: "RETAIL", description: "" });
                showToast("Category created");
                loadAll();
              } catch (err) {
                showToast(err instanceof Error ? err.message : "Failed to create category");
              }
            }}
            className="h-fit space-y-3 rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs"
          >
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Plus className="h-4 w-4 text-emerald-700" />
              Add Category
            </h2>
            <select
              value={catForm.channel}
              onChange={(e) =>
                setCatForm({ ...catForm, channel: e.target.value as ChannelType })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="RETAIL">RETAIL</option>
              <option value="WHOLESALE">WHOLESALE</option>
            </select>
            <input
              required
              placeholder="Category Name"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white"
            >
              Create Category
            </button>
          </form>

          <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs lg:col-span-2">
            <div className="grid gap-3 sm:grid-cols-2">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-3"
                >
                  <div>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        c.channel === "WHOLESALE"
                          ? "bg-emerald-900 text-white"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {c.channel}
                    </span>
                    <p className="mt-1 text-sm font-bold text-slate-900">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.description}</p>
                  </div>
                  <button
                    onClick={async () => {
                      try {
                        await adminApi.deleteCategory(c.id);
                        showToast("Deleted category");
                        loadAll();
                      } catch (err) {
                        showToast(
                          err instanceof Error ? err.message : "Cannot delete category in use"
                        );
                      }
                    }}
                    className="rounded p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ORDERS & INVOICES TAB */}
      {tab === "ORDERS" && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-white p-4 sm:flex-row">
            <label className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-slate-500"><Search className="h-4 w-4" /><input value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} placeholder="Search by order, customer or business" className="w-full bg-transparent text-xs outline-none" /></label>
            <select value={orderChannel} onChange={(e) => setOrderChannel(e.target.value as "ALL" | ChannelType)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"><option value="ALL">All order types</option><option value="RETAIL">Retail orders</option><option value="WHOLESALE">Wholesale orders</option></select>
          </div>
          {matchingOrders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs md:flex-row md:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-slate-900">{order.orderNumber}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      order.orderType === "WHOLESALE"
                        ? "bg-emerald-900 text-white"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {order.orderType}
                  </span>
                  <span className="text-xs text-slate-500">
                    {order.businessName || order.customerName} ({order.customerEmail})
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {order.items.length} item(s) • Total:{" "}
                  <strong className="text-emerald-800">
                    {formatCurrency(order.totalAmount)}
                  </strong>{" "}
                  • Stock Deducted: {order.stockDeducted ? "Yes" : "No"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={order.status}
                  onChange={async (e) => {
                    try {
                      await adminApi.updateOrderStatus(order.id, e.target.value as OrderStatus);
                      showToast(`Order ${order.orderNumber} updated to ${e.target.value}`);
                      loadAll();
                    } catch (err) {
                      showToast(err instanceof Error ? err.message : "Status update failed");
                    }
                  }}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-800"
                >
                  {(
                    [
                      "PENDING",
                      "CONFIRMED",
                      "PACKED",
                      "DISPATCHED",
                      "DELIVERED",
                      "CANCELLED",
                    ] as OrderStatus[]
                  ).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => orderApi.downloadInvoice(order.id, order.orderNumber, true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Invoice PDF
                </button>
              </div>
            </div>
          ))}
          {matchingOrders.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">No orders match these filters.</div>}
        </div>
      )}

      {/* WHOLESALE APPROVALS & USERS TAB */}
      {tab === "USERS" && (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Customer &amp; Wholesale Buyer Accounts
          </h2>
          <label className="mb-4 flex max-w-md items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-slate-500"><Search className="h-4 w-4" /><input value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Search customers or retailers" className="w-full bg-transparent text-xs outline-none" /></label>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="py-2">User / Business</th>
                <th className="py-2">Role</th>
                <th className="py-2">GSTIN</th>
                <th className="py-2">Wholesale Status</th>
                <th className="py-2 text-right">Approval Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {matchingUsers.map((u) => (
                <tr key={u.id}>
                  <td className="py-3">
                    <p className="font-bold text-slate-900">{u.fullName}</p>
                    <p className="text-slate-500">
                      {u.email} {u.businessName ? `• ${u.businessName}` : ""}
                    </p>
                  </td>
                  <td className="py-3 font-semibold text-slate-700">{u.role}</td>
                  <td className="py-3 text-slate-600">{u.gstNumber || "—"}</td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        u.wholesaleApprovalStatus === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : u.wholesaleApprovalStatus === "PENDING"
                          ? "bg-amber-100 text-amber-800"
                          : u.wholesaleApprovalStatus === "REJECTED"
                          ? "bg-red-100 text-red-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {u.wholesaleApprovalStatus}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {u.role === "WHOLESALE_BUYER" && (
                      <div className="inline-flex gap-2">
                        <button
                          onClick={async () => {
                            await adminApi.updateWholesaleApproval(u.id, "APPROVED");
                            showToast(`Approved ${u.businessName || u.fullName}`);
                            loadAll();
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
                        >
                          <CheckCircle className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          onClick={async () => {
                            await adminApi.updateWholesaleApproval(u.id, "REJECTED");
                            showToast(`Rejected ${u.businessName || u.fullName}`);
                            loadAll();
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 font-semibold text-red-700 hover:bg-red-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* INVENTORY & AI INVENTORY AGENT TAB */}
      {tab === "INVENTORY" && stats && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Bot className="mt-0.5 h-6 w-6 text-emerald-700" />
              <div>
                <h2 className="text-base font-bold text-emerald-950">
                  AI Inventory &amp; Restocking Agent
                </h2>
                <p className="text-xs text-emerald-800">
                  Analyzes live MySQL stock thresholds and 30-day sales velocity to suggest safe
                  restock quantities. Stock updates only happen when you click Apply Restock.
                </p>
              </div>
            </div>
            <button
              onClick={handleRunAiInventory}
              disabled={aiLoading}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bot className="h-4 w-4" />}
              Run AI Stock Analysis
            </button>
          </div>

          {aiInventory && (
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
              <p className="text-sm font-medium text-slate-800 whitespace-pre-line">
                {aiInventory.summary}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {aiInventory.recommendations.map((rec) => (
                  <div
                    key={`${rec.channel}-${rec.productId}`}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-800">
                          {rec.channel} • {rec.sku}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            rec.urgency === "CRITICAL"
                              ? "bg-red-100 text-red-700"
                              : rec.urgency === "HIGH"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {rec.urgency}
                        </span>
                      </div>
                      <h3 className="mt-1 font-bold text-slate-900">{rec.name}</h3>
                      <p className="mt-1 text-xs text-slate-600">
                        Current: <strong>{rec.currentStock}</strong> | Threshold: {rec.threshold} |
                        30d Sold: {rec.unitsSold30d}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-500">{rec.rationale}</p>
                    </div>
                    <button
                      onClick={() => handleApplyRestock(rec)}
                      className="mt-3 rounded-lg bg-emerald-700 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      Approve &amp; Add +{rec.suggestedRestockQty} Units
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
            <h3 className="mb-3 text-base font-bold text-slate-900">
              Current Low-Stock Products ({stats.lowStockItems.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500">
                    <th className="py-2">Channel</th>
                    <th className="py-2">SKU / Name</th>
                    <th className="py-2">Current Stock</th>
                    <th className="py-2">Threshold</th>
                    <th className="py-2">30-Day Sales</th>
                    <th className="py-2 text-right">Quick Restock (+25)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.lowStockItems.map((item) => (
                    <tr key={`${item.channel}-${item.productId}`}>
                      <td className="py-2.5 font-bold text-emerald-800">{item.channel}</td>
                      <td className="py-2.5">
                        <p className="font-bold text-slate-900">{item.name}</p>
                        <p className="text-slate-400">
                          {item.sku} • {item.unitLabel}
                        </p>
                      </td>
                      <td className="py-2.5 font-bold text-red-600">{item.stockQuantity}</td>
                      <td className="py-2.5 text-slate-600">{item.lowStockThreshold}</td>
                      <td className="py-2.5 text-slate-600">{item.unitsSoldLast30Days}</td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={async () => {
                            await adminApi.updateStock({
                              channel: item.channel,
                              productId: item.productId,
                              stockQuantity: item.stockQuantity + 25,
                            });
                            showToast(`Added +25 stock to ${item.name}`);
                            loadAll();
                          }}
                          className="rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
                        >
                          +25 Units
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
        </main>
      </div>
    </div>
  );
}
