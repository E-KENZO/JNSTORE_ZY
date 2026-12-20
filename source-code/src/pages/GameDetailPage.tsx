import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchGameBySlug } from '@/lib/storeData';
import type { Game, Product } from '@/lib/types';
import { Spinner, ErrorMessage } from '@/components/Feedback';
import { ArrowLeft, Check, Flame, Gem, Star, Zap } from 'lucide-react';

export function GameDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [game, setGame] = useState<Game | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [playerId, setPlayerId] = useState('');
  const [serverId, setServerId] = useState('');
  const [idError, setIdError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const result = await fetchGameBySlug(slug ?? '');
        if (!result) {
          setGame(null);
        } else {
          setGame(result.game);
          setProducts(result.products);
        }
      } catch (e) {
        console.error(e);
        setError('Failed to load this game. Please try again.');
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  if (loading) return <Spinner label="Loading game..." />;
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />;
  if (!game)
    return (
      <ErrorMessage message="This game could not be found. It may have been removed or renamed." />
    );

  const handleBuy = (product: Product) => {
    if (game.requires_player_id && !playerId.trim()) {
      setIdError(`Please enter your ${game.player_id_label.toLowerCase()} first.`);
      return;
    }
    setIdError('');
    navigate('/checkout', {
      state: {
        productId: product.id,
        gameTitle: game.title,
        productName: product.name,
        amountLabel: product.amount_label,
        price: product.price,
        gameSlug: game.slug,
        gameImageUrl: game.image_url,
        playerId: playerId.trim(),
        serverId: serverId.trim(),
        playerIdLabel: game.player_id_label,
        requiresPlayerId: game.requires_player_id,
      },
    });
  };

  return (
    <div>
      {/* Game header */}
      <section className="relative overflow-hidden border-b border-navy-700/50">
        <div className="absolute inset-0">
          <img src={game.image_url} alt="" className="h-full w-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/60 via-navy-950/80 to-navy-950" />
        </div>
        <div className="container-app relative py-14">
          <Link
            to="/games"
            className="inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-blue-400"
          >
            <ArrowLeft className="h-4 w-4" /> All games
          </Link>
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
            <img
              src={game.image_url}
              alt={game.title}
              className="h-40 w-full rounded-2xl object-cover shadow-2xl shadow-navy-950 sm:w-64"
            />
            <div>
              <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
                {game.category}
              </span>
              <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                {game.title} Top-Up
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
                {game.description}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Player ID */}
      {game.requires_player_id && (
        <section className="container-app pt-10">
          <div className="card-dark border-blue-500/20 p-6">
            <h2 className="font-display text-lg font-semibold text-white">Account Information</h2>
            <p className="mt-1 text-sm text-slate-400">
              Enter your game account details once — they will be applied to your order. We never
              ask for your password.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  {game.player_id_label} <span className="text-red-400">*</span>
                </label>
                <input
                  value={playerId}
                  onChange={(e) => setPlayerId(e.target.value)}
                  placeholder={`Enter your ${game.player_id_label.toLowerCase()}`}
                  className="input-dark"
                />
              </div>
              {(game.slug === 'mobile-legends' || game.slug === 'pubg-mobile') && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">
                    Server / Zone ID <span className="text-slate-500">(if applicable)</span>
                  </label>
                  <input
                    value={serverId}
                    onChange={(e) => setServerId(e.target.value)}
                    placeholder="e.g. 2214"
                    className="input-dark"
                  />
                </div>
              )}
            </div>
            {idError && <p className="mt-3 text-sm text-red-400">{idError}</p>}
          </div>
        </section>
      )}

      {/* Packages */}
      <section className="container-app py-10">
        <h2 className="section-title">Available Packages</h2>
        <p className="mt-2 text-sm text-slate-400">
          Select a package to continue to secure checkout.
        </p>
        {products.length === 0 ? (
          <p className="mt-10 text-center text-slate-400">
            No packages are available for this game right now. Please check back soon.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="card-dark group relative flex flex-col p-4 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10"
              >
                {(p.is_popular || p.is_best_value) && (
                  <span
                    className={`absolute -top-2 left-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      p.is_popular ? 'bg-amber-500 text-navy-950' : 'bg-emerald-500 text-navy-950'
                    }`}
                  >
                    {p.is_popular ? (
                      <>
                        <Flame className="h-2.5 w-2.5" /> Popular
                      </>
                    ) : (
                      <>
                        <Star className="h-2.5 w-2.5" /> Best Value
                      </>
                    )}
                  </span>
                )}
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 sm:h-10 sm:w-10">
                    <Gem className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-white sm:text-base">{p.name}</h3>
                    {p.bonus_label && (
                      <span className="text-[10px] font-medium text-emerald-400 sm:text-xs">+ {p.bonus_label}</span>
                    )}
                  </div>
                </div>
                {p.amount_label && (
                  <p className="mt-2.5 truncate text-[10px] uppercase tracking-wide text-slate-500 sm:text-xs">
                    {p.currency_label}: <span className="text-slate-300">{p.amount_label}</span>
                  </p>
                )}
                <div className="mt-auto pt-3">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-display text-lg font-bold text-white sm:text-xl">
                      ${p.price.toFixed(2)}
                    </span>
                    {p.original_price != null && p.original_price > p.price && (
                      <span className="text-xs text-slate-500 line-through">
                        ${p.original_price.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <button onClick={() => handleBuy(p)} className="btn-primary mt-3 w-full !px-3 !py-2 !text-xs sm:!text-sm">
                    <Zap className="h-3.5 w-3.5" /> Buy Now
                  </button>
                  <p className="mt-2 flex items-center justify-center gap-1 text-[10px] text-slate-500">
                    <Check className="h-3 w-3 text-emerald-400" /> Instant delivery
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
