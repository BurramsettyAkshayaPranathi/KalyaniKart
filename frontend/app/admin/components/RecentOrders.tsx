import { formatCurrency } from "@/lib/api";
import { Order } from "@/types";

export default function RecentOrders({
  orders,
  onViewAll,
}: {
  orders: Order[];
  onViewAll: () => void;
}) {
  return (
    <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Recent orders</h2>
        <button onClick={onViewAll} className="text-xs font-bold text-emerald-700">View all</button>
      </div>
      <div className="mt-3 divide-y divide-slate-100">
        {orders.slice(0, 5).map((order) => (
          <button key={order.id} onClick={onViewAll} className="flex w-full items-center justify-between gap-3 py-3 text-left">
            <span>
              <span className="block text-xs font-bold text-slate-900">{order.orderNumber}</span>
              <span className="text-[11px] text-slate-500">{order.businessName || order.customerName} · {order.orderType}</span>
            </span>
            <span className="text-right">
              <span className="block text-xs font-bold text-emerald-800">{formatCurrency(order.totalAmount)}</span>
              <span className="text-[11px] text-slate-500">{order.status}</span>
            </span>
          </button>
        ))}
        {orders.length === 0 && <p className="py-6 text-center text-xs text-slate-500">No orders yet.</p>}
      </div>
    </section>
  );
}
