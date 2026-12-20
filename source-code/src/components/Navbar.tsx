import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Search, PackageSearch } from 'lucide-react';
import { Logo } from './Logo';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/games', label: 'Games' },
  { to: '/track-order', label: 'Track Order' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-blue-400' : 'text-slate-300 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-navy-700/50 bg-navy-950/80 backdrop-blur-md">
      <div className="container-app flex h-16 items-center justify-between">
        <Logo />

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} end={l.to === '/'}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/track-order"
            className="inline-flex items-center gap-2 rounded-lg border border-navy-600 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-blue-500/50 hover:text-white"
          >
            <PackageSearch className="h-4 w-4" />
            My Order
          </Link>
          <Link to="/games" className="btn-primary !px-5 !py-2">
            <Search className="h-4 w-4" />
            Top Up Now
          </Link>
        </div>

        <button
          className="rounded-lg p-2 text-slate-300 hover:bg-navy-800 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-navy-700/50 bg-navy-950 px-4 pb-4 pt-2 md:hidden">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-navy-800 text-blue-400' : 'text-slate-300 hover:bg-navy-800'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <Link
            to="/games"
            onClick={() => setOpen(false)}
            className="btn-primary mt-2 w-full"
          >
            Top Up Now
          </Link>
        </nav>
      )}
    </header>
  );
}
