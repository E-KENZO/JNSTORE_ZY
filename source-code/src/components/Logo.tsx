import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/30">
        <Zap className="h-5 w-5 text-white" strokeWidth={2.5} />
      </span>
      <span className="font-display text-xl font-bold tracking-tight text-white">
        JN<span className="text-blue-400"> STORE</span>
      </span>
    </Link>
  );
}
