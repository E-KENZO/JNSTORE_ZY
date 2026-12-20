import { Link } from 'react-router-dom';
import { Zap, Mail, ShieldCheck, Clock, CreditCard } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-navy-700/50 bg-navy-900/40">
      <div className="container-app grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
              <Zap className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <span className="font-display text-xl font-bold text-white">
              JN<span className="text-blue-400"> STORE</span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            JN STORE is the trusted destination for game top-ups. Instant delivery, secure
            payments, and 24/7 support for gamers everywhere.
          </p>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Quick Links
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/" className="text-slate-400 transition-colors hover:text-blue-400">Home</Link></li>
            <li><Link to="/games" className="text-slate-400 transition-colors hover:text-blue-400">All Games</Link></li>
            <li><Link to="/track-order" className="text-slate-400 transition-colors hover:text-blue-400">Track Order</Link></li>
            <li><Link to="/admin/login" className="text-slate-500 transition-colors hover:text-blue-400">Admin</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Top Games
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/games/mobile-legends" className="text-slate-400 transition-colors hover:text-blue-400">Mobile Legends</Link></li>
            <li><Link to="/games/free-fire" className="text-slate-400 transition-colors hover:text-blue-400">Free Fire</Link></li>
            <li><Link to="/games/pubg-mobile" className="text-slate-400 transition-colors hover:text-blue-400">PUBG Mobile</Link></li>
            <li><Link to="/games/roblox" className="text-slate-400 transition-colors hover:text-blue-400">Roblox</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            We Accept
          </h4>
          <div className="mt-4 flex gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-navy-600 bg-navy-800/60 px-3 py-2 text-xs font-semibold text-slate-300">
              <CreditCard className="h-3.5 w-3.5 text-blue-400" /> KHQR
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-navy-600 bg-navy-800/60 px-3 py-2 text-xs font-semibold text-slate-300">
              ABA PAY
            </span>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-400" /> Secure checkout</li>
            <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-emerald-400" /> Instant delivery</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-emerald-400" /> support@jnstore.gg</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-navy-700/50 py-5">
        <p className="container-app text-center text-xs text-slate-500">
          © {new Date().getFullYear()} JN STORE. All rights reserved. All game names are
          trademarks of their respective owners.
        </p>
      </div>
    </footer>
  );
}
