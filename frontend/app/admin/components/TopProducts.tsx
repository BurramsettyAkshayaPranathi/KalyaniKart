import { BarChart3 } from "lucide-react";
import { formatCurrency } from "@/lib/api";

interface ProductSales {
  name: string;
  quantity: number;
  revenue: number;
}

export default function TopProducts({ products }: { products: ProductSales[] }) {
  return (
    <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Top-selling products</h2>
        <BarChart3 className="h-4 w-4 text-emerald-700" />
      </div>
      <div className="mt-3 divide-y divide-slate-100">
        {products.map((product, index) => (
          <div key={product.name} className="flex items-center justify-between gap-3 py-3">
            <span className="flex items-center gap-3">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-50 text-[11px] font-extrabold text-emerald-800">{index + 1}</span>
              <span className="text-xs font-bold text-slate-900">{product.name}</span>
            </span>
            <span className="text-right text-xs">
              <span className="block font-bold text-slate-800">{product.quantity} sold</span>
              <span className="text-[11px] text-slate-500">{formatCurrency(product.revenue)}</span>
            </span>
          </div>
        ))}
        {products.length === 0 && <p className="py-6 text-center text-xs text-slate-500">Sales data will appear after orders are placed.</p>}
      </div>
    </section>
  );
}
