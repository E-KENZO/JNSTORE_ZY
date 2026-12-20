import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Copy, QrCode, Wallet, Clock, PackageSearch } from 'lucide-react';

interface ConfirmationData {
  order_code: string;
  status: string;
  game_title: string;
  product_name: string;
  amount_label: string;
  price: number;
  player_id: string;
  server_id: string;
  payment_method: string;
}

const statusSteps = [
  { key: 'awaiting_payment', label: 'Payment pending' },
  { key: 'processing', label: 'Processing' },
  { key: 'completed', label: 'Delivered' },
];

export function OrderConfirmationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const data = (location.state ?? null) as ConfirmationData | null;
  const [copied, setCopied] = useState(false);

  if (!data?.order_code) {
    return (
      <div className="container-app max-w-lg py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-white">No recent order found</h1>
        <p className="mt-3 text-slate-400">
          Browse our games and place an order to see your confirmation here.
        </p>
        <button onClick={() => navigate('/games')} className="btn-primary mt-6">
          Browse Games
        </button>
      </div>
    );
  }

  const copyCode = () => {
    navigator.clipboard?.writeText(data.order_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="container-app max-w-2xl py-12">
      <div className="card-dark border-emerald-500/30 p-8 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10">
          <CheckCircle2 className="h-9 w-9 text-emerald-400" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">
          Order Placed Successfully
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Your order has been received and is awaiting payment confirmation.
        </p>

        <div className="mt-6 inline-flex items-center gap-3 rounded-xl border border-blue-500/30 bg-blue-500/10 px-5 py-3">
          <span className="font-display text-xl font-bold tracking-wider text-blue-300">
            {data.order_code}
          </span>
          <button
            onClick={copyCode}
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-navy-700 hover:text-white"
            aria-label="Copy order code"
          >
            <Copy className="h-4 w-4" />
          </button>
        </div>
        {copied && <p className="mt-2 text-xs text-emerald-400">Copied to clipboard</p>}
      </div>

      {/* Order details */}
      <div className="card-dark mt-6 p-6">
        <h2 className="font-display text-lg font-semibold text-white">Order Details</h2>
        <dl className="mt-4 space-y-3 text-sm">
          {[
            ['Game', data.game_title],
            ['Package', data.product_name],
            ['Amount', data.amount_label ? `${data.amount_label} units` : '—'],
            ['Player ID', data.player_id || '—'],
            ...(data.server_id ? [['Server ID', data.server_id]] : []),
            ['Total', `$${data.price.toFixed(2)}`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <dt className="text-slate-400">{k}</dt>
              <dd className="font-medium text-slate-200">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Payment placeholder */}
      <div className="card-dark mt-6 p-6">
        <h2 className="font-display text-lg font-semibold text-white">
          Complete Your Payment
        </h2>
        {data.payment_method === 'khqr' ? (
          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div className="flex h-40 w-40 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-dashed border-navy-600 bg-navy-900/60 text-slate-500">
              <QrCode className="h-10 w-10" />
              <span className="mt-2 text-xs font-medium">KHQR Code</span>
            </div>
            <div className="text-sm leading-relaxed text-slate-400">
              <p className="flex items-center gap-2 font-semibold text-white">
                <Wallet className="h-4 w-4 text-blue-400" /> Pay $ {data.price.toFixed(2)} via
                KHQR
              </p>
              <p className="mt-2">
                Open any Cambodian banking app, scan the KHQR code shown here, and confirm the
                exact amount of <span className="font-semibold text-slate-200">${data.price.toFixed(2)}</span>.
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Payment interface preview — the live QR code will appear here once a payment
                gateway is connected.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-navy-600 bg-navy-900/60 p-5 text-sm leading-relaxed text-slate-400">
            <p className="flex items-center gap-2 font-semibold text-white">
              <Wallet className="h-4 w-4 text-blue-400" /> Pay $ {data.price.toFixed(2)} via ABA
              PAY
            </p>
            <p className="mt-2">
              Open your ABA Mobile app, choose “Scan QR / ABA PAY”, and send the exact amount to
              JN STORE. Include your order code{' '}
              <span className="font-semibold text-slate-200">{data.order_code}</span> in the
              remark.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Payment interface preview — live ABA PAY checkout will appear here once a payment
              gateway is connected.
            </p>
          </div>
        )}
      </div>

      {/* Status timeline */}
      <div className="card-dark mt-6 p-6">
        <h2 className="font-display text-lg font-semibold text-white">What Happens Next</h2>
        <ol className="mt-5 space-y-4">
          {statusSteps.map((s, i) => (
            <li key={s.key} className="flex items-start gap-3">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  i === 0
                    ? 'bg-amber-500/20 text-amber-400'
                    : 'bg-navy-700/60 text-slate-500'
                }`}
              >
                {i + 1}
              </span>
              <div>
                <p className={`text-sm font-semibold ${i === 0 ? 'text-amber-300' : 'text-slate-300'}`}>
                  {s.label}
                  {i === 0 && (
                    <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-400">
                      <Clock className="h-3 w-3" /> Current
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {i === 0
                    ? 'We are waiting for your payment to arrive.'
                    : i === 1
                      ? 'Our team verifies the payment and prepares your top-up.'
                      : 'The items are delivered to your game account.'}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <Link to="/track-order" className="btn-secondary mt-6 w-full">
          <PackageSearch className="h-4 w-4" /> Track This Order
        </Link>
      </div>
    </div>
  );
}
