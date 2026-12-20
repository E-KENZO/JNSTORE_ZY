import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchHomeData } from '@/lib/storeData';
import type { Banner, Game, SiteContent } from '@/lib/types';
import { GameCard } from '@/components/GameCard';
import { Spinner, ErrorMessage } from '@/components/Feedback';
import {
  ChevronLeft,
  ChevronRight,
  Zap,
  ShieldCheck,
  Clock,
  Headphones,
  BadgePercent,
  Star,
  ChevronDown,
  CreditCard,
} from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'Instant Delivery',
    text: 'Orders are processed automatically the moment your payment is verified — most top-ups arrive in under a minute.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe & Secure',
    text: 'We never ask for your password. Every transaction is protected and your account information stays private.',
  },
  {
    icon: BadgePercent,
    title: 'Best Prices',
    text: 'Official rates with regular flash sales and bonuses, so you always get the most value for your top-up.',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    text: 'Our support team is available around the clock to help with any question about your order.',
  },
];

const reviews = [
  {
    name: 'Dara C.',
    game: 'Mobile Legends',
    text: 'Ordered diamonds at midnight and they arrived in less than a minute. The cheapest price I have found anywhere.',
    rating: 5,
  },
  {
    name: 'Sophea K.',
    game: 'Free Fire',
    text: 'Very easy to use. I entered my player ID, paid with KHQR, and got my diamonds instantly. Highly recommended.',
    rating: 5,
  },
  {
    name: 'Vuthy L.',
    game: 'PUBG Mobile',
    text: 'Been buying UC here for months. Always fast, always legit. Customer support replied to me within minutes.',
    rating: 5,
  },
  {
    name: 'Chan M.',
    game: 'Roblox',
    text: 'The only store my parents let me use. Payment is simple and the Robux arrive right away every time.',
    rating: 4,
  },
];

const faqs = [
  {
    q: 'How long does a top-up take?',
    a: 'Most orders are completed within 1-5 minutes after your payment is confirmed. In rare cases of high demand it can take slightly longer, but you can track your order status at any time with your order code.',
  },
  {
    q: 'What information do I need to provide?',
    a: 'Each game is different — usually just your Player ID or username, which you can find in the game profile screen. We never ask for your password or login details.',
  },
  {
    q: 'Which payment methods do you accept?',
    a: 'We accept KHQR (scan with any Cambodian banking app) and ABA PAY. Simply choose your preferred method at checkout and follow the instructions.',
  },
  {
    q: 'What if my diamonds have not arrived?',
    a: 'First, check your order status on the Track Order page using your order code. If your order is marked completed but you have not received the items, contact our support team and we will resolve it quickly.',
  },
  {
    q: 'Can I get a refund?',
    a: 'If a top-up fails and we cannot deliver your order, you will receive a full refund to your original payment method within 1-3 business days.',
  },
];

export function HomePage() {
  const [games, setGames] = useState<Game[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [content, setContent] = useState<SiteContent | null>(null);
  const [live, setLive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [slide, setSlide] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchHomeData();
        setGames(data.games);
        setBanners(data.banners);
        setContent(data.content);
        setLive(data.live);
      } catch (err) {
        console.error(err);
        setError('Failed to load the store. Please try again.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const id = setInterval(() => setSlide((s) => (s + 1) % banners.length), 6000);
    return () => clearInterval(id);
  }, [banners.length]);

  if (loading) return <Spinner label="Loading store..." />;
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />;

  const banner = banners[slide];

  return (
    <div>
      {!live && (
        <div className="border-b border-amber-500/20 bg-amber-500/10 px-4 py-2.5 text-center text-xs text-amber-300">
          Showing sample catalog — live store data is temporarily unavailable.
        </div>
      )}
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-navy-700/50">
        <div className="absolute inset-0 bg-gradient-to-br from-navy-900 via-navy-950 to-black" />
        <div className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="container-app relative grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-2">
          <div>
            <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-blue-300">
              <Zap className="h-3.5 w-3.5" /> Instant top-up, 24/7 automated delivery
            </span>
            <h1 className="animate-fade-up-delay-1 glow-text mt-5 font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              {content?.hero_headline ?? 'Top up your favorite games in seconds'}
            </h1>
            <p className="animate-fade-up-delay-2 mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
              {content?.hero_subheadline ??
                'Instant delivery, secure payment, and the best prices on Mobile Legends, Free Fire, PUBG Mobile, Roblox and more.'}
            </p>
            <div className="animate-fade-up-delay-3 mt-8 flex flex-wrap gap-4">
              <Link to="/games" className="btn-primary">
                Browse Games
              </Link>
              <Link to="/track-order" className="btn-secondary">
                Track My Order
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-slate-400">
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> Official rates
              </span>
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-emerald-400" /> 1-5 min delivery
              </span>
              <span className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-emerald-400" /> KHQR & ABA PAY
              </span>
            </div>
          </div>

          <div className="relative hidden lg:block">
            {banner && (
              <div className="card-dark overflow-hidden p-0">
                <div className="relative aspect-[16/9]">
                  <img
                    src={banner.image_url}
                    alt={banner.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="font-display text-xl font-bold text-white">{banner.title}</h3>
                    <p className="mt-1 text-sm text-slate-300">{banner.subtitle}</p>
                  </div>
                </div>
              </div>
            )}
            {banners.length > 1 && (
              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  onClick={() => setSlide((slide - 1 + banners.length) % banners.length)}
                  className="rounded-lg border border-navy-600 bg-navy-800/60 p-2 text-slate-300 hover:text-white"
                  aria-label="Previous banner"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {banners.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSlide(i)}
                    aria-label={`Go to banner ${i + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      i === slide ? 'w-6 bg-blue-500' : 'w-2 bg-navy-600'
                    }`}
                  />
                ))}
                <button
                  onClick={() => setSlide((slide + 1) % banners.length)}
                  className="rounded-lg border border-navy-600 bg-navy-800/60 p-2 text-slate-300 hover:text-white"
                  aria-label="Next banner"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Popular games */}
      <section className="container-app py-16">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="section-title">Popular Games</h2>
            <p className="mt-2 text-sm text-slate-400">
              The most top-upped games this week, ready in minutes.
            </p>
          </div>
          <Link to="/games" className="hidden text-sm font-medium text-blue-400 hover:text-blue-300 sm:block">
            View all games →
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {games.slice(0, 8).map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
        <div className="mt-6 text-center sm:hidden">
          <Link to="/games" className="btn-secondary !px-5 !py-2 !text-xs">View all games</Link>
        </div>
      </section>

      {/* Special offers */}
      <section className="border-y border-navy-700/50 bg-navy-900/40 py-16">
        <div className="container-app">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="card-dark relative overflow-hidden p-8">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-600/20 blur-2xl" />
              <span className="text-xs font-semibold uppercase tracking-widest text-blue-400">
                Limited time
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold text-white">
                Weekly Diamond Flash Sale
              </h3>
              <p className="mt-2 max-w-md text-sm text-slate-400">
                Save up to 20% on selected Mobile Legends and Free Fire diamond packages. Bonus
                diamonds applied automatically at checkout.
              </p>
              <Link to="/games" className="btn-primary mt-6">Shop the sale</Link>
            </div>
            <div className="card-dark relative overflow-hidden p-8">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-purple-600/20 blur-2xl" />
              <span className="text-xs font-semibold uppercase tracking-widest text-purple-400">
                For new customers
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold text-white">
                First order? Get bonus credit
              </h3>
              <p className="mt-2 max-w-md text-sm text-slate-400">
                Create your first order today and our team will add a bonus gift to your account
                on your next purchase. Just mention your order code to support.
              </p>
              <Link to="/games" className="btn-secondary mt-6">Start top-up</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="container-app py-16">
        <div className="text-center">
          <h2 className="section-title">Why Choose JN STORE</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
            Thousands of gamers trust us every day for fast, safe and fairly priced top-ups.
          </p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="card-dark p-6 transition-colors hover:border-blue-500/40">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="border-y border-navy-700/50 bg-navy-900/40 py-16">
        <div className="container-app">
          <div className="text-center">
            <h2 className="section-title">What Our Customers Say</h2>
            <div className="mt-3 flex items-center justify-center gap-1.5 text-sm text-slate-400">
              <span className="flex text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
              </span>
              4.9 out of 5 from 12,000+ orders
            </div>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {reviews.map((r) => (
              <div key={r.name} className="card-dark flex flex-col p-6">
                <span className="flex gap-0.5 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < r.rating ? 'fill-current' : 'opacity-30'}`} />
                  ))}
                </span>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">"{r.text}"</p>
                <div className="mt-4 border-t border-navy-700/50 pt-4">
                  <p className="text-sm font-semibold text-white">{r.name}</p>
                  <p className="text-xs text-blue-400">{r.game} player</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-app py-16">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="mt-2 text-sm text-slate-400">
              Everything you need to know about ordering from JN STORE.
            </p>
          </div>
          <div className="mt-10 space-y-3">
            {faqs.map((f, i) => (
              <div key={i} className="card-dark overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between p-5 text-left"
                >
                  <span className="font-medium text-white">{f.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-blue-400 transition-transform duration-200 ${
                      openFaq === i ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <p className="border-t border-navy-700/50 p-5 text-sm leading-relaxed text-slate-400">
                    {f.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
