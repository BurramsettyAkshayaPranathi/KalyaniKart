import { ShieldCheck } from "lucide-react";

export default function AdminHeader({ title }: { title: string }) {
  return (
    <header className="flex flex-col justify-between gap-4 rounded-2xl bg-emerald-900 p-6 text-white sm:flex-row sm:items-center">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          Unified Store &amp; Agency Control Center
        </span>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{title}</h1>
      </div>
      <div className="rounded-xl bg-emerald-800/70 px-4 py-2 text-xs font-semibold text-emerald-100">
        Live database reporting
      </div>
    </header>
  );
}
