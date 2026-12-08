import { AlertTriangle, Package, TrendingUp, Users } from "lucide-react";
import { formatCurrency } from "@/lib/api";
import { DashboardStats as DashboardStatsType } from "@/types";

export default function DashboardStats({
  stats,
  onOpenInventory,
}: {
  stats: DashboardStatsType;
  onOpenInventory: () => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>Total Combined Revenue</span>
          <TrendingUp className="h-4 w-4 text-emerald-600" />
        </div>
        <p className="mt-2 text-2xl font-extrabold text-emerald-800">{formatCurrency(stats.totalRevenue)}</p>
        <p className="mt-1 text-xs text-slate-500">
          Retail: {formatCurrency(stats.retailRevenue)} • Wholesale: {formatCurrency(stats.wholesaleRevenue)}
        </p>
      </div>
      <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>Orders (Retail / Wholesale)</span>
          <Package className="h-4 w-4 text-emerald-600" />
        </div>
        <p className="mt-2 text-2xl font-extrabold text-slate-900">
          {stats.totalRetailOrders + stats.totalWholesaleOrders}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {stats.totalRetailOrders} Retail • {stats.totalWholesaleOrders} Wholesale ({stats.pendingOrders} Pending)
        </p>
      </div>
      <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>Wholesale Accounts</span>
          <Users className="h-4 w-4 text-emerald-600" />
        </div>
        <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.approvedWholesaleBuyers} Approved</p>
        <p className="mt-1 text-xs font-semibold text-amber-700">
          {stats.pendingWholesaleApprovals} Pending Approval • {stats.totalCustomers} Retail Users
        </p>
      </div>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-amber-800">
          <span>Low-Stock Alerts</span>
          <AlertTriangle className="h-4 w-4 text-amber-600" />
        </div>
        <p className="mt-2 text-2xl font-extrabold text-amber-900">{stats.lowStockCount} SKUs</p>
        <button onClick={onOpenInventory} className="mt-1 text-xs font-bold text-emerald-800 underline">
          Open AI Inventory Agent →
        </button>
      </div>
    </div>
  );
}
