import { Link } from 'react-router-dom';
import { Home, Gamepad2 } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="container-app flex max-w-lg flex-col items-center py-28 text-center">
      <span className="font-display text-7xl font-bold text-blue-500/30">404</span>
      <h1 className="mt-4 font-display text-2xl font-bold text-white">Page Not Found</h1>
      <p className="mt-3 text-sm text-slate-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className="btn-primary">
          <Home className="h-4 w-4" /> Go Home
        </Link>
        <Link to="/games" className="btn-secondary">
          <Gamepad2 className="h-4 w-4" /> Browse Games
        </Link>
      </div>
    </div>
  );
}
