import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Gamepad2,
  Package,
  ImageIcon,
  ShoppingCart,
  FileText,
  LogOut,
  Store,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  CircleCheck,
  Clock,
  CircleX,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import type { AdminOrder, Banner, Game, Product, SiteContent } from '@/lib/types';
import { Spinner } from '@/components/Feedback';
import { Modal, ConfirmDialog, Field, Toggle, useToast } from '@/components/admin/ui';

type Tab = 'overview' | 'games' | 'products' | 'banners' | 'orders' | 'content';

const emptyGame = {
  title: '',
  slug: '',
  description: '',
  image_url: '',
  category: 'Other Games',
  player_id_label: 'Player ID',
  requires_player_id: true,
  sort_order: 0,
  is_active: true,
};

const emptyProduct = {
  game_id: '',
  name: '',
  price: '',
  original_price: '',
  currency_label: '',
  amount_label: '',
  bonus_label: '',
  is_popular: false,
  is_best_value: false,
  sort_order: 0,
  is_active: true,
};

const emptyBanner = {
  title: '',
  subtitle: '',
  image_url: '',
  button_label: '',
  button_link: '',
  sort_order: 0,
  is_active: true,
};

const statusOptions = ['pending', 'awaiting_payment', 'processing', 'completed', 'cancelled', 'failed'];

export function AdminDashboardPage() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { show, node: toastNode } = useToast();

  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);

  const [games, setGames] = useState<Game[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [content, setContent] = useState<SiteContent>({ hero_headline: '', hero_subheadline: '', support_email: '', footer_about: '' });

  // modal state
  const [gameModal, setGameModal] = useState<{ mode: 'add' | 'edit'; values: typeof emptyGame; id?: string } | null>(null);
  const [productModal, setProductModal] = useState<{ mode: 'add' | 'edit'; values: typeof emptyProduct; id?: string } | null>(null);
  const [bannerModal, setBannerModal] = useState<{ mode: 'add' | 'edit'; values: typeof emptyBanner; id?: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'game' | 'product' | 'banner' | 'order'; id: string; label: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [g, p, b, o, c] = await Promise.all([
          supabase.from('games').select('*').order('sort_order'),
          supabase.from('products').select('*').order('sort_order'),
          supabase.from('banners').select('*').order('sort_order'),
          supabase.from('orders').select('*').order('created_at', { ascending: false }),
          supabase.from('site_content').select('*'),
        ]);
        if (g.error) throw g.error;
        if (p.error) throw p.error;
        if (b.error) throw b.error;
        if (o.error) throw o.error;
        if (c.error) throw c.error;
        setGames(g.data);
        setProducts(p.data);
        setBanners(b.data);
        setOrders(o.data);
        const map = Object.fromEntries(c.data.map((r: { key: string; value: string }) => [r.key, r.value]));
        setContent(map as unknown as SiteContent);
      } catch (e) {
        console.error(e);
        show('Failed to load dashboard data. Try refreshing.', 'err');
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(
    () => ({
      totalOrders: orders.length,
      pending: orders.filter((o) => ['awaiting_payment', 'processing'].includes(o.status)).length,
      completed: orders.filter((o) => o.status === 'completed').length,
      revenue: orders.filter((o) => o.status === 'completed').reduce((s, o) => s + Number(o.price), 0),
    }),
    [orders]
  );

  const handleSaveGame = async () => {
    if (!gameModal) return;
    const v = gameModal.values;
    if (!v.title.trim() || !v.slug.trim()) {
      show('Title and slug are required.', 'err');
      return;
    }
    setBusy(true);
    const payload = { ...v, slug: v.slug.trim().toLowerCase().replace(/\s+/g, '-') };
    const { error } =
      gameModal.mode === 'add'
        ? await supabase.from('games').insert(payload)
        : await supabase.from('games').update(payload).eq('id', gameModal.id);
    setBusy(false);
    if (error) {
      console.error(error);
      show('Could not save the game. The slug may already exist.', 'err');
      return;
    }
    setGameModal(null);
    show(gameModal.mode === 'add' ? 'Game added.' : 'Game updated.');
    const { data } = await supabase.from('games').select('*').order('sort_order');
    setGames(data ?? []);
  };

  const handleSaveProduct = async () => {
    if (!productModal) return;
    const v = productModal.values;
    if (!v.game_id || !v.name.trim() || !v.price || isNaN(Number(v.price))) {
      show('Game, name and a valid price are required.', 'err');
      return;
    }
    setBusy(true);
    const payload = {
      game_id: v.game_id,
      name: v.name.trim(),
      price: Number(v.price),
      original_price: v.original_price && !isNaN(Number(v.original_price)) ? Number(v.original_price) : null,
      currency_label: v.currency_label,
      amount_label: v.amount_label,
      bonus_label: v.bonus_label,
      is_popular: v.is_popular,
      is_best_value: v.is_best_value,
      sort_order: Number(v.sort_order) || 0,
      is_active: v.is_active,
    };
    const { error } =
      productModal.mode === 'add'
        ? await supabase.from('products').insert(payload)
        : await supabase.from('products').update(payload).eq('id', productModal.id);
    setBusy(false);
    if (error) {
      console.error(error);
      show('Could not save the package.', 'err');
      return;
    }
    setProductModal(null);
    show(productModal.mode === 'add' ? 'Package added.' : 'Package updated.');
    const { data } = await supabase.from('products').select('*').order('sort_order');
    setProducts(data ?? []);
  };

  const handleSaveBanner = async () => {
    if (!bannerModal) return;
    const v = bannerModal.values;
    if (!v.title.trim()) {
      show('Banner title is required.', 'err');
      return;
    }
    setBusy(true);
    const { error } =
      bannerModal.mode === 'add'
        ? await supabase.from('banners').insert(v)
        : await supabase.from('banners').update(v).eq('id', bannerModal.id);
    setBusy(false);
    if (error) {
      console.error(error);
      show('Could not save the banner.', 'err');
      return;
    }
    setBannerModal(null);
    show(bannerModal.mode === 'add' ? 'Banner added.' : 'Banner updated.');
    const { data } = await supabase.from('banners').select('*').order('sort_order');
    setBanners(data ?? []);
  };

  const handleSaveContent = async () => {
    setBusy(true);
    const rows = Object.entries(content).map(([key, value]) => ({ key, value }));
    const { error } = await supabase.from('site_content').upsert(rows, { onConflict: 'key' });
    setBusy(false);
    if (error) {
      console.error(error);
      show('Could not save site content.', 'err');
      return;
    }
    show('Website content saved.');
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    const prev = orders;
    setOrders((os) => os.map((o) => (o.id === orderId ? { ...o, status: status as AdminOrder['status'] } : o)));
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (error) {
      console.error(error);
      setOrders(prev);
      show('Could not update the order status.', 'err');
    } else {
      show('Order status updated.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    const table =
      deleteTarget.kind === 'game'
        ? 'games'
        : deleteTarget.kind === 'product'
          ? 'products'
          : deleteTarget.kind === 'banner'
            ? 'banners'
            : 'orders';
    const { error } = await supabase.from(table).delete().eq('id', deleteTarget.id);
    setBusy(false);
    if (error) {
      console.error(error);
      show('Could not delete. A game with packages cannot be deleted until its packages are removed.', 'err');
      return;
    }
    if (deleteTarget.kind === 'game') setGames((gs) => gs.filter((g) => g.id !== deleteTarget.id));
    if (deleteTarget.kind === 'product') setProducts((ps) => ps.filter((p) => p.id !== deleteTarget.id));
    if (deleteTarget.kind === 'banner') setBanners((bs) => bs.filter((b) => b.id !== deleteTarget.id));
    if (deleteTarget.kind === 'order') setOrders((os) => os.filter((o) => o.id !== deleteTarget.id));
    setDeleteTarget(null);
    show('Deleted.');
  };

  if (loading) return <Spinner label="Loading dashboard..." />;

  const tabs: { key: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'games', label: 'Games', icon: Gamepad2 },
    { key: 'products', label: 'Packages', icon: Package },
    { key: 'banners', label: 'Banners', icon: ImageIcon },
    { key: 'orders', label: 'Orders', icon: ShoppingCart },
    { key: 'content', label: 'Site Content', icon: FileText },
  ];

  return (
    <div className="flex min-h-screen bg-navy-950">
      {toastNode}
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-navy-700/50 bg-navy-900/60 p-4">
        <div className="flex items-center gap-2.5 px-2 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
            <Plus className="h-0 w-0" />
          </span>
          <span className="font-display text-lg font-bold text-white">
            JN<span className="text-blue-400"> Admin</span>
          </span>
        </div>
        <nav className="mt-6 flex-1 space-y-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                tab === t.key
                  ? 'bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/40'
                  : 'text-slate-400 hover:bg-navy-800 hover:text-white'
              }`}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </nav>
        <div className="space-y-1 border-t border-navy-700/50 pt-3">
          <button
            onClick={() => navigate('/')}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-navy-800 hover:text-white"
          >
            <Store className="h-4 w-4" /> View Store
          </button>
          <button
            onClick={async () => {
              await signOut();
              navigate('/admin/login');
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="ml-64 flex-1 p-8">
        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Overview</h1>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart, color: 'text-blue-400' },
                { label: 'Needs Attention', value: stats.pending, icon: Clock, color: 'text-amber-400' },
                { label: 'Completed', value: stats.completed, icon: CircleCheck, color: 'text-emerald-400' },
                { label: 'Confirmed Revenue', value: `$${stats.revenue.toFixed(2)}`, icon: LayoutDashboard, color: 'text-purple-400' },
              ].map((s) => (
                <div key={s.label} className="card-dark p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-400">{s.label}</p>
                    <s.icon className={`h-5 w-5 ${s.color}`} />
                  </div>
                  <p className="mt-2 font-display text-3xl font-bold text-white">{s.value}</p>
                </div>
              ))}
            </div>

            <h2 className="mt-10 font-display text-lg font-semibold text-white">Latest Orders</h2>
            <div className="card-dark mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-navy-700/50 text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map((o) => (
                    <tr key={o.id} className="border-b border-navy-800/60">
                      <td className="px-4 py-3 font-mono text-xs text-blue-300">{o.order_code}</td>
                      <td className="px-4 py-3 text-slate-300">{o.customer_name}</td>
                      <td className="px-4 py-3 text-slate-400">{o.product_name}</td>
                      <td className="px-4 py-3 text-slate-200">${Number(o.price).toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={o.status} />
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        No orders yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* GAMES */}
        {tab === 'games' && (
          <div>
            <div className="flex items-center justify-between">
              <h1 className="font-display text-2xl font-bold text-white">Games</h1>
              <button
                onClick={() => setGameModal({ mode: 'add', values: { ...emptyGame } })}
                className="btn-primary !py-2"
              >
                <Plus className="h-4 w-4" /> Add Game
              </button>
            </div>
            <div className="card-dark mt-6 overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-navy-700/50 text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Game</th>
                    <th className="px-4 py-3">Slug</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Packages</th>
                    <th className="px-4 py-3">Active</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {games.map((g) => (
                    <tr key={g.id} className="border-b border-navy-800/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={g.image_url} alt="" className="h-9 w-14 rounded object-cover" />
                          <span className="font-medium text-white">{g.title}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-400">{g.slug}</td>
                      <td className="px-4 py-3 text-slate-300">{g.category}</td>
                      <td className="px-4 py-3 text-slate-300">
                        {products.filter((p) => p.game_id === g.id).length}
                      </td>
                      <td className="px-4 py-3">
                        {g.is_active ? (
                          <CircleCheck className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <CircleX className="h-4 w-4 text-slate-500" />
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() =>
                              setGameModal({
                                mode: 'edit',
                                id: g.id,
                                values: {
                                  title: g.title,
                                  slug: g.slug,
                                  description: g.description,
                                  image_url: g.image_url,
                                  category: g.category,
                                  player_id_label: g.player_id_label,
                                  requires_player_id: g.requires_player_id,
                                  sort_order: g.sort_order,
                                  is_active: g.is_active,
                                },
                              })
                            }
                            className="rounded-lg p-2 text-slate-400 hover:bg-navy-700 hover:text-blue-300"
                            aria-label={`Edit ${g.title}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget({ kind: 'game', id: g.id, label: g.title })}
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                            aria-label={`Delete ${g.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {tab === 'products' && (
          <div>
            <div className="flex items-center justify-between">
              <h1 className="font-display text-2xl font-bold text-white">Top-Up Packages</h1>
              <button
                onClick={() =>
                  setProductModal({
                    mode: 'add',
                    values: { ...emptyProduct, game_id: games[0]?.id ?? '' },
                  })
                }
                className="btn-primary !py-2"
                disabled={games.length === 0}
              >
                <Plus className="h-4 w-4" /> Add Package
              </button>
            </div>
            <div className="card-dark mt-6 overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-navy-700/50 text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Package</th>
                    <th className="px-4 py-3">Game</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Flags</th>
                    <th className="px-4 py-3">Active</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => {
                    const game = games.find((g) => g.id === p.game_id);
                    return (
                      <tr key={p.id} className="border-b border-navy-800/60">
                        <td className="px-4 py-3 font-medium text-white">{p.name}</td>
                        <td className="px-4 py-3 text-slate-400">{game?.title ?? '—'}</td>
                        <td className="px-4 py-3 text-slate-200">
                          ${Number(p.price).toFixed(2)}
                          {p.original_price != null && (
                            <span className="ml-2 text-xs text-slate-500 line-through">
                              ${Number(p.original_price).toFixed(2)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            {p.is_popular && (
                              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-400">Popular</span>
                            )}
                            {p.is_best_value && (
                              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-400">Best value</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {p.is_active ? (
                            <CircleCheck className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <CircleX className="h-4 w-4 text-slate-500" />
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() =>
                                setProductModal({
                                  mode: 'edit',
                                  id: p.id,
                                  values: {
                                    game_id: p.game_id,
                                    name: p.name,
                                    price: String(p.price),
                                    original_price: p.original_price != null ? String(p.original_price) : '',
                                    currency_label: p.currency_label,
                                    amount_label: p.amount_label,
                                    bonus_label: p.bonus_label,
                                    is_popular: p.is_popular,
                                    is_best_value: p.is_best_value,
                                    sort_order: p.sort_order,
                                    is_active: p.is_active,
                                  },
                                })
                              }
                              className="rounded-lg p-2 text-slate-400 hover:bg-navy-700 hover:text-blue-300"
                              aria-label={`Edit ${p.name}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget({ kind: 'product', id: p.id, label: p.name })}
                              className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                              aria-label={`Delete ${p.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {products.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                        No packages yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BANNERS */}
        {tab === 'banners' && (
          <div>
            <div className="flex items-center justify-between">
              <h1 className="font-display text-2xl font-bold text-white">Banners & Promotions</h1>
              <button
                onClick={() => setBannerModal({ mode: 'add', values: { ...emptyBanner } })}
                className="btn-primary !py-2"
              >
                <Plus className="h-4 w-4" /> Add Banner
              </button>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {banners.map((b) => (
                <div key={b.id} className="card-dark overflow-hidden">
                  <div className="relative aspect-[16/7]">
                    <img src={b.image_url} alt={b.title} className="h-full w-full object-cover" />
                    {!b.is_active && (
                      <span className="absolute right-3 top-3 rounded-full bg-navy-950/80 px-3 py-1 text-xs text-slate-300">
                        Hidden
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-display font-semibold text-white">{b.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">{b.subtitle}</p>
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        onClick={() =>
                          setBannerModal({
                            mode: 'edit',
                            id: b.id,
                            values: {
                              title: b.title,
                              subtitle: b.subtitle,
                              image_url: b.image_url,
                              button_label: b.button_label,
                              button_link: b.button_link,
                              sort_order: b.sort_order,
                              is_active: b.is_active,
                            },
                          })
                        }
                        className="btn-secondary !px-4 !py-1.5 !text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget({ kind: 'banner', id: b.id, label: b.title })}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-4 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {banners.length === 0 && (
                <p className="col-span-full py-10 text-center text-slate-500">No banners yet.</p>
              )}
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Customer Orders</h1>
            <div className="card-dark mt-6 overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead>
                  <tr className="border-b border-navy-700/50 text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Player ID</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-b border-navy-800/60">
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs text-blue-300">{o.order_code}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{o.product_name}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-slate-300">{o.customer_name}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{o.customer_email}</p>
                        <p className="text-xs text-slate-500">{o.customer_phone}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-300">
                        {o.player_id}
                        {o.server_id && <span className="text-slate-500"> / {o.server_id}</span>}
                      </td>
                      <td className="px-4 py-3 text-slate-200">${Number(o.price).toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-navy-700/60 px-2.5 py-1 text-xs uppercase text-slate-300">
                          {o.payment_method}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={o.status}
                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                          className="rounded-lg border border-navy-600 bg-navy-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
                        >
                          {statusOptions.map((s) => (
                            <option key={s} value={s}>
                              {s.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end">
                          <button
                            onClick={() => setDeleteTarget({ kind: 'order', id: o.id, label: o.order_code })}
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                            aria-label={`Delete order ${o.order_code}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                        No orders yet. Orders placed on the storefront will appear here.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CONTENT */}
        {tab === 'content' && (
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Website Content</h1>
            <p className="mt-1 text-sm text-slate-400">
              Edit the text shown on the homepage. Changes go live immediately after saving.
            </p>
            <div className="card-dark mt-6 max-w-2xl space-y-5 p-6">
              <Field label="Hero headline">
                <input
                  className="input-dark"
                  value={content.hero_headline}
                  onChange={(e) => setContent({ ...content, hero_headline: e.target.value })}
                />
              </Field>
              <Field label="Hero subheadline">
                <textarea
                  className="input-dark min-h-24"
                  value={content.hero_subheadline}
                  onChange={(e) => setContent({ ...content, hero_subheadline: e.target.value })}
                />
              </Field>
              <Field label="Support email">
                <input
                  className="input-dark"
                  value={content.support_email}
                  onChange={(e) => setContent({ ...content, support_email: e.target.value })}
                />
              </Field>
              <Field label="Footer about text">
                <textarea
                  className="input-dark min-h-24"
                  value={content.footer_about}
                  onChange={(e) => setContent({ ...content, footer_about: e.target.value })}
                />
              </Field>
              <button onClick={handleSaveContent} disabled={busy} className="btn-primary">
                {busy ? 'Saving...' : 'Save Content'}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Game modal */}
      {gameModal && (
        <Modal
          title={gameModal.mode === 'add' ? 'Add Game' : 'Edit Game'}
          onClose={() => setGameModal(null)}
          wide
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <input
                className="input-dark"
                value={gameModal.values.title}
                onChange={(e) => setGameModal({ ...gameModal, values: { ...gameModal.values, title: e.target.value } })}
              />
            </Field>
            <Field label="Slug" hint="Used in the URL, e.g. mobile-legends">
              <input
                className="input-dark font-mono"
                value={gameModal.values.slug}
                onChange={(e) => setGameModal({ ...gameModal, values: { ...gameModal.values, slug: e.target.value } })}
              />
            </Field>
            <Field label="Category">
              <input
                className="input-dark"
                value={gameModal.values.category}
                onChange={(e) => setGameModal({ ...gameModal, values: { ...gameModal.values, category: e.target.value } })}
              />
            </Field>
            <Field label="Player ID label">
              <input
                className="input-dark"
                value={gameModal.values.player_id_label}
                onChange={(e) => setGameModal({ ...gameModal, values: { ...gameModal.values, player_id_label: e.target.value } })}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Image URL" hint="Direct link to the game cover image">
                <input
                  className="input-dark"
                  value={gameModal.values.image_url}
                  onChange={(e) => setGameModal({ ...gameModal, values: { ...gameModal.values, image_url: e.target.value } })}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Description">
                <textarea
                  className="input-dark min-h-24"
                  value={gameModal.values.description}
                  onChange={(e) => setGameModal({ ...gameModal, values: { ...gameModal.values, description: e.target.value } })}
                />
              </Field>
            </div>
            <Field label="Sort order">
              <input
                type="number"
                className="input-dark"
                value={gameModal.values.sort_order}
                onChange={(e) => setGameModal({ ...gameModal, values: { ...gameModal.values, sort_order: Number(e.target.value) } })}
              />
            </Field>
            <div className="flex items-end gap-6 pb-1">
              <Toggle
                label="Requires player ID"
                checked={gameModal.values.requires_player_id}
                onChange={(v) => setGameModal({ ...gameModal, values: { ...gameModal.values, requires_player_id: v } })}
              />
              <Toggle
                label="Active"
                checked={gameModal.values.is_active}
                onChange={(v) => setGameModal({ ...gameModal, values: { ...gameModal.values, is_active: v } })}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setGameModal(null)} className="btn-secondary !py-2">Cancel</button>
            <button onClick={handleSaveGame} disabled={busy} className="btn-primary !py-2">
              {busy ? 'Saving...' : 'Save Game'}
            </button>
          </div>
        </Modal>
      )}

      {/* Product modal */}
      {productModal && (
        <Modal
          title={productModal.mode === 'add' ? 'Add Package' : 'Edit Package'}
          onClose={() => setProductModal(null)}
          wide
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Game">
              <select
                className="input-dark"
                value={productModal.values.game_id}
                onChange={(e) => setProductModal({ ...productModal, values: { ...productModal.values, game_id: e.target.value } })}
              >
                {games.map((g) => (
                  <option key={g.id} value={g.id}>{g.title}</option>
                ))}
              </select>
            </Field>
            <Field label="Package name">
              <input
                className="input-dark"
                value={productModal.values.name}
                onChange={(e) => setProductModal({ ...productModal, values: { ...productModal.values, name: e.target.value } })}
              />
            </Field>
            <Field label="Price (USD)">
              <input
                type="number" step="0.01"
                className="input-dark"
                value={productModal.values.price}
                onChange={(e) => setProductModal({ ...productModal, values: { ...productModal.values, price: e.target.value } })}
              />
            </Field>
            <Field label="Original price (USD)" hint="Optional — shown crossed out">
              <input
                type="number" step="0.01"
                className="input-dark"
                value={productModal.values.original_price}
                onChange={(e) => setProductModal({ ...productModal, values: { ...productModal.values, original_price: e.target.value } })}
              />
            </Field>
            <Field label="Currency label" hint="e.g. Diamonds, UC, Robux">
              <input
                className="input-dark"
                value={productModal.values.currency_label}
                onChange={(e) => setProductModal({ ...productModal, values: { ...productModal.values, currency_label: e.target.value } })}
              />
            </Field>
            <Field label="Amount label" hint="e.g. 86">
              <input
                className="input-dark"
                value={productModal.values.amount_label}
                onChange={(e) => setProductModal({ ...productModal, values: { ...productModal.values, amount_label: e.target.value } })}
              />
            </Field>
            <Field label="Bonus label" hint="e.g. +8 Bonus">
              <input
                className="input-dark"
                value={productModal.values.bonus_label}
                onChange={(e) => setProductModal({ ...productModal, values: { ...productModal.values, bonus_label: e.target.value } })}
              />
            </Field>
            <Field label="Sort order">
              <input
                type="number"
                className="input-dark"
                value={productModal.values.sort_order}
                onChange={(e) => setProductModal({ ...productModal, values: { ...productModal.values, sort_order: Number(e.target.value) } })}
              />
            </Field>
            <div className="flex items-end gap-6 pb-1 sm:col-span-2">
              <Toggle
                label="Popular"
                checked={productModal.values.is_popular}
                onChange={(v) => setProductModal({ ...productModal, values: { ...productModal.values, is_popular: v } })}
              />
              <Toggle
                label="Best value"
                checked={productModal.values.is_best_value}
                onChange={(v) => setProductModal({ ...productModal, values: { ...productModal.values, is_best_value: v } })}
              />
              <Toggle
                label="Active"
                checked={productModal.values.is_active}
                onChange={(v) => setProductModal({ ...productModal, values: { ...productModal.values, is_active: v } })}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setProductModal(null)} className="btn-secondary !py-2">Cancel</button>
            <button onClick={handleSaveProduct} disabled={busy} className="btn-primary !py-2">
              {busy ? 'Saving...' : 'Save Package'}
            </button>
          </div>
        </Modal>
      )}

      {/* Banner modal */}
      {bannerModal && (
        <Modal
          title={bannerModal.mode === 'add' ? 'Add Banner' : 'Edit Banner'}
          onClose={() => setBannerModal(null)}
          wide
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Title">
                <input
                  className="input-dark"
                  value={bannerModal.values.title}
                  onChange={(e) => setBannerModal({ ...bannerModal, values: { ...bannerModal.values, title: e.target.value } })}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Subtitle">
                <textarea
                  className="input-dark min-h-20"
                  value={bannerModal.values.subtitle}
                  onChange={(e) => setBannerModal({ ...bannerModal, values: { ...bannerModal.values, subtitle: e.target.value } })}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Image URL">
                <input
                  className="input-dark"
                  value={bannerModal.values.image_url}
                  onChange={(e) => setBannerModal({ ...bannerModal, values: { ...bannerModal.values, image_url: e.target.value } })}
                />
              </Field>
            </div>
            <Field label="Button label">
              <input
                className="input-dark"
                value={bannerModal.values.button_label}
                onChange={(e) => setBannerModal({ ...bannerModal, values: { ...bannerModal.values, button_label: e.target.value } })}
              />
            </Field>
            <Field label="Button link" hint="e.g. /games">
              <input
                className="input-dark"
                value={bannerModal.values.button_link}
                onChange={(e) => setBannerModal({ ...bannerModal, values: { ...bannerModal.values, button_link: e.target.value } })}
              />
            </Field>
            <Field label="Sort order">
              <input
                type="number"
                className="input-dark"
                value={bannerModal.values.sort_order}
                onChange={(e) => setBannerModal({ ...bannerModal, values: { ...bannerModal.values, sort_order: Number(e.target.value) } })}
              />
            </Field>
            <div className="flex items-end pb-1">
              <Toggle
                label="Active"
                checked={bannerModal.values.is_active}
                onChange={(v) => setBannerModal({ ...bannerModal, values: { ...bannerModal.values, is_active: v } })}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setBannerModal(null)} className="btn-secondary !py-2">Cancel</button>
            <button onClick={handleSaveBanner} disabled={busy} className="btn-primary !py-2">
              {busy ? 'Saving...' : 'Save Banner'}
            </button>
          </div>
        </Modal>
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <ConfirmDialog
          title={`Delete ${deleteTarget.kind}?`}
          message={`Are you sure you want to delete "${deleteTarget.label}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          busy={busy}
        />
      )}
    </div>
  );
}

function OrderStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: 'bg-slate-500/15 text-slate-300',
    awaiting_payment: 'bg-amber-500/15 text-amber-300',
    processing: 'bg-blue-500/15 text-blue-300',
    completed: 'bg-emerald-500/15 text-emerald-300',
    cancelled: 'bg-navy-600/40 text-slate-400',
    failed: 'bg-red-500/15 text-red-300',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] ?? styles.pending}`}>
      {status === 'processing' && <Loader2 className="h-3 w-3 animate-spin" />}
      {status.replace(/_/g, ' ')}
    </span>
  );
}
