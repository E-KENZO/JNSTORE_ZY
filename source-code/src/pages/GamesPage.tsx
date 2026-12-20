import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchActiveGames } from '@/lib/storeData';
import type { Game } from '@/lib/types';
import { GameCard } from '@/components/GameCard';
import { Spinner, ErrorMessage } from '@/components/Feedback';
import { Search } from 'lucide-react';

export function GamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [params, setParams] = useSearchParams();
  const activeCategory = params.get('category') ?? 'All';
  const query = params.get('q') ?? '';

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchActiveGames();
        setGames(data.games);
      } catch (e) {
        console.error(e);
        setError('Failed to load games. Please try again.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(games.map((g) => g.category)))],
    [games]
  );

  const filtered = games.filter((g) => {
    const matchesCategory = activeCategory === 'All' || g.category === activeCategory;
    const matchesQuery =
      !query || g.title.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  if (loading) return <Spinner label="Loading games..." />;
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="container-app py-12">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">All Games</h1>
        <p className="mt-3 text-slate-400">
          Choose a game to see available top-up packages. Delivery is instant after payment is
          confirmed.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => {
                const next = new URLSearchParams(params);
                if (c === 'All') next.delete('category');
                else next.set('category', c);
                setParams(next, { replace: true });
              }}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                activeCategory === c
                  ? 'bg-blue-600 text-white'
                  : 'border border-navy-600 bg-navy-800/60 text-slate-300 hover:border-blue-500/50 hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => {
              const next = new URLSearchParams(params);
              if (e.target.value) next.set('q', e.target.value);
              else next.delete('q');
              setParams(next, { replace: true });
            }}
            placeholder="Search games..."
            className="input-dark !pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-16 text-center text-slate-400">
          No games match your search. Try a different keyword or category.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      )}
    </div>
  );
}
