import { useState } from 'react';
import { trackOrder } from '@/lib/storeData';
import type { TrackedOrder } from '@/lib/types';
import { Spinner } from '@/components/Feedback';
import { PackageSearch, CircleCheck, CircleDashed, CircleX, Loader2, Clock } from 'lucide-react';

const statusMeta: Record<string, { label: string; color: string; icon: typeof CircleCheck }> = {
  pending: { label: 'Pending', color: 'text-slate-300', icon: CircleDashed },
  awaiting_payment: { label: 'Awaiting Payment', color: 'text-amber-300', icon: Clock },
  processing: { label: 'Processing', color: 'text-blue-300', icon: Loader2 },
  completed: { label: 'Completed', color: 'text-emerald-300', icon: CircleCheck },
  cancelled: { label: 'Cancelled', color: 'text-slate-400', icon: CircleX },
  failed: { label: 'Failed', color: 'text-red-300', icon: CircleX },
};

export function TrackOrderPage() {
  const [code, setCode] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!code.trim()) {
      setError('Please enter your order code, e.g. JN-100001.');
      return;
    }
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const data = await trackOrder(code.trim());
      if (!data) {
        setError('No order was found with that code. Double-check and try again.');
      } else {
        setOrder(data);
      }
    } catch (e2) {
      console.error(e2);
      setError('Something went wrong while looking up your order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const meta = order ? statusMeta[order.status] ?? statusMeta.pending : null;

  return (
    <div className="container-app max-w-2xl py-12">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10">
          <PackageSearch className="h-7 w-7 text-blue-400" />
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold text-white">Track Your Order</h1>
        <p className="mt-2 text-sm text-slate-400">
          Enter the order code from your confirmation page or email.
        </p>
      </div>

      <form onSubmit={handleSearch} className="card-dark mt-8 flex flex-col gap-3 p-5 sm:flex-row">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="JN-100001"
          className="input-dark flex-1 font-mono uppercase tracking-wider"
        />
        <button type="submit" disabled={loading} className="btn-primary sm:w-40">
          {loading ? <Spinner /> : 'Track Order'}
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {order && meta && (
        <div className="card-dark mt-6 p-6">
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-bold tracking-wider text-blue-300">
              {order.order_code}
            </span>
            <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${meta.color}`}>
              <meta.icon className={`h-4 w-4 ${order.status === 'processing' ? 'animate-spin' : ''}`} />
              {meta.label}
            </span>
          </div>
          <dl className="mt-5 space-y-3 border-t border-navy-700/50 pt-5 text-sm">
            {[
              ['Game', order.game_title],
              ['Package', order.product_name],
              ['Amount', order.amount_label ? `${order.amount_label} units` : '—'],
              ['Total', `$${Number(order.price).toFixed(2)}`],
              ['Payment', order.payment_status ?? 'Pending'],
              [
                'Placed on',
                new Date(order.created_at).toLocaleString(undefined, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }),
              ],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <dt className="text-slate-400">{k}</dt>
                <dd className="font-medium capitalize text-slate-200">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
