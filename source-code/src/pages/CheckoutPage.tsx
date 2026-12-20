import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { submitOrder } from '@/lib/storeData';
import type { OrderDraft } from '@/lib/types';
import { Spinner, ErrorMessage } from '@/components/Feedback';
import { ShieldCheck, QrCode, Wallet, ArrowLeft, Info } from 'lucide-react';

interface CheckoutState extends OrderDraft {
  playerId?: string;
  serverId?: string;
  playerIdLabel?: string;
  requiresPlayerId?: boolean;
}

const paymentMethods = [
  {
    id: 'khqr',
    name: 'KHQR',
    description: 'Scan with any Cambodian banking app (ABA, Wing, ACLEDA...)',
    icon: QrCode,
  },
  {
    id: 'aba',
    name: 'ABA PAY',
    description: 'Pay directly from your ABA Mobile app',
    icon: Wallet,
  },
];

export function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const draft = (location.state ?? null) as CheckoutState | null;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [playerId, setPlayerId] = useState(draft?.playerId ?? '');
  const [serverId, setServerId] = useState(draft?.serverId ?? '');
  const [method, setMethod] = useState<'khqr' | 'aba'>('khqr');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!draft?.productId) navigate('/games', { replace: true });
  }, [draft, navigate]);

  if (!draft?.productId) return null;

  const validate = (): string => {
    if (!name.trim()) return 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return 'Please enter a valid email address.';
    if (!/^[0-9+\s-]{6,15}$/.test(phone.trim()))
      return 'Please enter a valid phone number.';
    if (draft.requiresPlayerId && !playerId.trim())
      return `Please enter your ${draft.playerIdLabel?.toLowerCase() ?? 'player ID'}.`;
    return '';
  };

  const handleSubmit = async () => {
    const v = validate();
    setFormError(v);
    if (v) return;

    setSubmitting(true);
    try {
      const result = await submitOrder({
        productId: draft.productId,
        playerId: playerId.trim(),
        serverId: serverId.trim(),
        customerName: name.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        paymentMethod: method,
      });
      if (!result.ok) {
        setFormError(result.error);
        setSubmitting(false);
        return;
      }
      navigate('/order-confirmation', { state: result.data, replace: true });
    } catch (e) {
      console.error(e);
      setFormError(
        'We could not place your order. Please check your details and try again in a moment.'
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="container-app max-w-5xl py-12">
      <Link
        to={`/games/${draft.gameSlug}`}
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-blue-400"
      >
        <ArrowLeft className="h-4 w-4" /> Back to {draft.gameTitle}
      </Link>
      <h1 className="mt-4 font-display text-3xl font-bold text-white">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        {/* Left: form */}
        <div className="space-y-6 lg:col-span-3">
          {/* Customer info */}
          <div className="card-dark p-6">
            <h2 className="font-display text-lg font-semibold text-white">1. Your Information</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  className="input-dark"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sok Dara"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Email <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  className="input-dark"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Phone Number <span className="text-red-400">*</span>
                </label>
                <input
                  type="tel"
                  className="input-dark"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 012 345 678"
                />
              </div>
              {draft.requiresPlayerId && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">
                    {draft.playerIdLabel} <span className="text-red-400">*</span>
                  </label>
                  <input
                    className="input-dark"
                    value={playerId}
                    onChange={(e) => setPlayerId(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Payment method */}
          <div className="card-dark p-6">
            <h2 className="font-display text-lg font-semibold text-white">2. Payment Method</h2>
            <p className="mt-1 text-sm text-slate-400">
              After placing the order you will see payment instructions for the selected method.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {paymentMethods.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id as 'khqr' | 'aba')}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    method === m.id
                      ? 'border-blue-500 bg-blue-500/10 ring-1 ring-blue-500'
                      : 'border-navy-600 bg-navy-900/50 hover:border-blue-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <m.icon className="h-6 w-6 text-blue-400" />
                    {method === m.id && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-white text-[10px]">
                        ✓
                      </span>
                    )}
                  </div>
                  <p className="mt-3 font-semibold text-white">{m.name}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{m.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: summary */}
        <div className="lg:col-span-2">
          <div className="card-dark sticky top-24 p-6">
            <h2 className="font-display text-lg font-semibold text-white">Order Summary</h2>
            <div className="mt-5 flex gap-4">
              <img
                src={draft.gameImageUrl}
                alt={draft.gameTitle}
                className="h-16 w-24 rounded-lg object-cover"
              />
              <div>
                <p className="text-xs text-blue-400">{draft.gameTitle}</p>
                <p className="mt-0.5 font-semibold text-white">{draft.productName}</p>
                {draft.amountLabel && (
                  <p className="text-xs text-slate-400">{draft.amountLabel} units</p>
                )}
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-navy-700/50 pt-4 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span className="text-slate-200">${draft.price.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Service fee</span>
                <span className="text-emerald-400">Free</span>
              </div>
              <div className="flex justify-between border-t border-navy-700/50 pt-3 text-base font-semibold">
                <span className="text-white">Total</span>
                <span className="text-blue-400">${draft.price.toFixed(2)}</span>
              </div>
            </div>

            {formError && (
              <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                {formError}
              </p>
            )}

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-primary mt-5 w-full"
            >
              {submitting ? <Spinner /> : `Place Order & Pay $${draft.price.toFixed(2)}`}
            </button>

            <div className="mt-4 flex items-start gap-2 rounded-lg bg-navy-900/60 p-3 text-xs leading-relaxed text-slate-400">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
              This store has no live payment gateway connected yet. Placing the order creates a
              pending request — no payment is taken and nothing is delivered until our team
              confirms your payment manually.
            </div>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Secure 256-bit encrypted
              checkout
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
