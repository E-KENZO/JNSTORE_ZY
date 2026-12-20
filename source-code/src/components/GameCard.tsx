import { Link } from 'react-router-dom';
import type { Game } from '@/lib/types';

export function GameCard({ game }: { game: Game }) {
  return (
    <Link
      to={`/games/${game.slug}`}
      className="card-dark group overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10"
    >
      <div className="relative aspect-square">
        <img
          src={game.image_url}
          alt={game.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent" />
        <span className="absolute left-2 top-2 rounded-full border border-white/10 bg-navy-950/70 px-2 py-0.5 text-[10px] font-medium text-blue-300 backdrop-blur-sm">
          {game.category}
        </span>
      </div>
      <div className="p-2.5 text-center sm:p-3">
        <h3 className="truncate text-sm font-semibold text-white transition-colors group-hover:text-blue-300 sm:text-base">
          {game.title}
        </h3>
        <p className="mt-0.5 text-[10px] text-slate-500 sm:text-xs">Top-up available</p>
      </div>
    </Link>
  );
}
