import type { ReactNode } from 'react';

interface MetricCardProps {
  icon: ReactNode;
  label: string;
  value: string;
}

export function MetricCard({ icon, label, value }: MetricCardProps) {
  return (
    <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-4 space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-stone-400">{label}</span>
        {icon}
      </div>
      <p className="text-xl font-bold tracking-tight text-stone-100">{value}</p>
    </div>
  );
}
