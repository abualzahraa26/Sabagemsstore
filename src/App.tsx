import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, BadgeCheck, Check, Crown, Gem, Globe, Heart, Home, LayoutDashboard, Menu, Minus, Plus, Search, ShieldCheck, ShoppingBag, ShoppingCart, Sparkles, Star, Trash2, Truck, User, Video, Gift, X } from 'lucide-react';
import { AdminPanel } from './AdminPanel';
import { defaultPages, defaultSettings, defaultSlides, formatPrice, initialCategories, initialProducts, initialReviews, whatsappLink, type CartItem, type Category, type HeroSlide, type Order, type Product, type ReviewItem, type StorePage, type StoreSettings } from './storeData';
const SB_URL = ['https:/', 'cueeouauhsfaaczxivrr.supabase.co'].join('/');
const SB_KEY = 'sb_publishable_WCTXe3MiQ0Pq-qxTn668hQ__QpS_yTz';

function useStore<T>(key: string, init: T) {
  const [val, setVal] = useState<T>(init);
  const [loaded, setLoaded] = useState(false);

    useEffect(() => {
    let active = true;
    const load = () => {
      fetch(`${SB_URL}/rest/v1/store_state?key=eq.${encodeURIComponent(key)}&select=value`, {
        cache: 'no-store',
        headers: {
          apikey: SB_KEY,
          Accept: 'application/json',
          'Cache-Control': 'no-cache',
        },
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((rows) => {
          if (!active) return;
          if (Array.isArray(rows) && rows.length > 0 && rows[0]?.value !== undefined && rows[0]?.value !== null) {
            const remote = rows[0].value;
            if (!Array.isArray(init) || Array.isArray(remote)) {
              setVal(remote);
            }
          }
          setLoaded(true);
        })
        .catch(() => {
          if (active) setLoaded(true);
        });
    };
    load();
    window.addEventListener('focus', load);
    return () => {
      active = false;
      window.removeEventListener('focus', load);
    };
  }, [key]);


  const update = (next: T | ((prev: T) => T)) => {
    setVal((prev) => {
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
      fetch(`${SB_URL}/rest/v1/store_state?on_conflict=key`, {
        method: 'POST',
        keepalive: true,
        headers: {
          apikey: SB_KEY,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal',
        },
        body: JSON.stringify({ key, value: resolved }),
      })
        .then(async (res) => {
          if (!res.ok) {
            const err = await res.text();
            alert(`خطأ في الحفظ (${res.status}): ${err}`);
          } else {
            const toast = document.createElement('div');
            toast.textContent = '✓ تم الحفظ في السحابة بنجاح';
            toast.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);background:#16a34a;color:#fff;padding:8px 18px;border-radius:99px;font-weight:700;font-size:13px;z-index:999999;box-shadow:0 4px 14px rgba(0,0,0,0.25);';
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 2200);
          }
        })
        .catch((e) => alert(`فشل الاتصال بالسحابة: ${e.message}`));
      return resolved;
    });
  };

  return [val, update, loaded] as const;
}

function useLocal<T>(key: string, init: T) {
  const [val, setVal] = useState<T>(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; } catch { return init; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }, [key, val]);
  return [val, setVal] as const;
}

export function App() {
  const [rawCategories, setCategories, catLoaded] = useStore<Category[]>('saba-categories', initialCategories);
  const [rawProducts, setProducts, prodLoaded] = useStore<Product[]>('saba-products', initialProducts);
  const [cart, setCart] = useLocal<CartItem[]>('saba-cart', []);
  const [wishlist, setWishlist] = useLocal<string[]>('saba-wishlist', []);
  const [rawOrders, setOrders] = useStore<Order[]>('saba-orders', []);
  const [rawSettings, setSettings, setLoaded] = useStore<StoreSettings>('saba-settings', defaultSettings);
  const [rawPages, setPages] = useStore<StorePage[]>('saba-pages', defaultPages);
  const [rawSlides, setSlides] = useStore<HeroSlide[]>('saba-slides', defaultSlides);
  const [rawReviews, setReviews] = useStore<ReviewItem[]>('saba-reviews', initialReviews);
  const [rawSubscribers, setSubscribers] = useStore<string[]>('saba-subscribers', []);

  const categories = Array.isArray(rawCategories) ? rawCategories : initialCategories;
  const products = Array.isArray(rawProducts) ? rawProducts : initialProducts;
  const orders = Array.isArray(rawOrders) ? rawOrders : [];
  const settings = {
    ...defaultSettings,
    ...(rawSettings && typeof rawSettings === 'object' ? rawSettings : {}),
    announcement: Array.isArray(rawSettings?.announcement) ? rawSettings.announcement : defaultSettings.announcement,
    promoCodes: rawSettings?.promoCodes && typeof rawSettings.promoCodes === 'object' ? rawSettings.promoCodes : defaultSettings.promoCodes,
  };
  const pages = Array.isArray(rawPages) ? rawPages : defaultPages;
  const slides = Array.isArray(rawSlides) ? rawSlides : defaultSlides;
  const reviews = Array.isArray(rawReviews) ? rawReviews : initialReviews;
  const subscribers = Array.isArray(rawSubscribers) ? rawSubscribers : [];
  const [tab, setTab] = useState<'home' | 'categories' | 'cart' | 'wishlist'>('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [catFilter, setCatFilter] = useState('الكل');
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [pageSlug, setPageSlug] = useState<string | null>(() => window.location.pathname.startsWith('/page/') ? window.location.pathname.replace('/page/', '') : null);
  const [toast, setToast] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [checkout, setCheckout] = useState(false);
  const [cust, setCust] = useState({ name: '', location: '', phone: '', notes: '' });
  const [slideIdx, setSlideIdx] = useState(0);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  useEffect(() => {
    const handler = (e: any) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--primary', settings.primary);
    document.documentElement.style.setProperty('--accent', settings.accent);
  }, [settings.primary, settings.accent]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const list = slides.length ? slides : defaultSlides;
    if (list.length <= 1) return;
    const timer = setInterval(() => setSlideIdx((i) => (i + 1) % list.length), 4000);
    return () => clearInterval(timer);
  }, [slides]);
  const [stripPaused, setStripPaused] = useState(false);
  if (window.location.pathname.startsWith('/admin') && (!catLoaded || !prodLoaded || !setLoaded)) {
    return <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontFamily: 'Tajawal, sans-serif' }}>جاري تحميل بيانات المتجر من السحابة...</div>;
  }

  if (window.location.pathname.startsWith('/admin')) {
    return <AdminPanel categories={categories} setCategories={setCategories} products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} settings={settings} setSettings={setSettings} pages={pages} setPages={setPages} slides={slides} setSlides={setSlides} reviews={reviews} setReviews={setReviews} subscribers={subscribers} />;
  }

  const filtered = useMemo(() => products.filter((p) => (catFilter === 'الكل' || p.category === catFilter) && (!search.trim() || p.name.includes(search.trim()))), [products, catFilter, search]);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const activePage = pages.find((p) => p.slug === pageSlug);
  const activeSlides = slides.length ? slides : defaultSlides;
  const slide = activeSlides[slideIdx % activeSlides.length];

  const addToCart = (p: Product) => {
    setCart((items) => {
      const ex = items.find((i) => i.id === p.id);
      return ex ? items.map((i) => i.id === p.id ? { ...i, quantity: i.quantity + 1 } : i) : [...items, { ...p, quantity: 1 }];
    });
    setToast('أضيفت القطعة إلى السلة');
  };

  const openCategory = (name: string) => { setPageSlug(null); setCatFilter(name); setTab('categories'); setMenuOpen(false); };
  const openPage = (slug: string) => { setPageSlug(slug); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <div className={`app-shell theme-${settings.theme}`} dir="rtl">
      <div className="announcement-bar"><div className="announcement-track">{settings.announcement.map((t, i) => <span key={i}><Sparkles size={13} /> {t}</span>)}</div></div>
      <header className="site-header" style={{ position: 'sticky', top: 0, zIndex: 9995, background: '#0B0B0B', color: '#fff', borderBottom: '1px solid #222', padding: '10px 14px' }}>
        <div className="header-inner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="القائمة" style={{ background: 'none', border: 'none', color: '#D4AF37', padding: 6, cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
              <Menu size={26} />
            </button>
            <button type="button" className="brand-mark" onClick={() => { setPageSlug(null); setTab('home'); }} style={{ background: 'none', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', textAlign: 'right' }}>
              {settings.logo ? <img src={settings.logo} alt={settings.storeName} style={{ height: 38, objectFit: 'contain' }} /> : <Crown size={24} color="#D4AF37" />}
              <div><strong style={{ display: 'block', fontSize: 15, color: '#D4AF37' }}>{settings.storeName}</strong><span style={{ fontSize: 10, opacity: 0.7 }}>SABA GEMS</span></div>
            </button>
          </div>
          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {installPrompt && (
              <button
                type="button"
                onClick={async () => { installPrompt.prompt(); await installPrompt.userChoice; setInstallPrompt(null); }}
                style={{ background: '#D4AF37', color: '#0B0B0B', border: 'none', borderRadius: 99, padding: '5px 11px', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
              >
                تثبيت التطبيق
              </button>
            )}
            <button type="button" onClick={() => setShowSearch(!showSearch)} style={{ background: 'none', border: 'none', color: '#fff', padding: 6, cursor: 'pointer' }}><Search size={20} /></button>
            <button type="button" onClick={() => { setPageSlug(null); setTab('cart'); }} style={{ position: 'relative', background: 'none', border: 'none', color: '#fff', padding: 6, cursor: 'pointer' }}>
              <ShoppingCart size={20} />
              {cartCount > 0 && <span className="badge-dot">{cartCount}</span>}
            </button>
          </div>
        </div>
        
        {showSearch && (
          <div className="search-drawer">
            <Search size={18} />
            <input type="search" placeholder="ابحث عن عقيق، زمرد، خاتم..." value={search} onChange={(e) => { setSearch(e.target.value); setTab('categories'); }} />
          </div>
        )}
      </header>
                    {menuOpen && (
                  <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, width: '100vw', height: '100dvh', background: 'rgba(0,0,0,0.55)', zIndex: 999999, display: 'flex', justifyContent: 'flex-start' }}>
          <aside onClick={(e) => e.stopPropagation()} style={{ width: '82%', maxWidth: 330, height: '100dvh', background: '#ffffff', color: '#1e293b', display: 'flex', flexDirection: 'column', overflowY: 'auto', boxShadow: '-4px 0 24px rgba(0,0,0,0.25)', position: 'relative', zIndex: 1000000 }}>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid #f1f5f9' }}>
                <button type="button" onClick={() => setMenuOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#334155', padding: 4 }}>
                  <X size={24} />
                </button>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  {settings.logo ? <img src={settings.logo} alt={settings.storeName} style={{ height: 42, objectFit: 'contain' }} /> : <Crown size={28} color="#D4AF37" />}
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#0f172a', marginTop: 2 }}>{settings.storeName}</span>
                </div>
              </div>

              <nav style={{ display: 'flex', flexDirection: 'column', padding: '12px 24px', gap: 16, fontSize: 16, fontWeight: 600 }}>
                <button type="button" onClick={() => { setPageSlug(null); setTab('home'); setMenuOpen(false); }} style={{ textAlign: 'right', background: 'none', border: 'none', color: '#1e293b', cursor: 'pointer' }}>
                  الصفحة الرئيسية
                </button>
                <button type="button" onClick={() => openCategory('الكل')} style={{ textAlign: 'right', background: 'none', border: 'none', color: '#1e293b', cursor: 'pointer' }}>
                  جميع المنتجات
                </button>
                {categories.map((c) => (
                  <button key={c.id} type="button" onClick={() => openCategory(c.name)} style={{ textAlign: 'right', background: 'none', border: 'none', color: '#1e293b', cursor: 'pointer' }}>
                    {c.name}
                  </button>
                ))}
                {pages.map((p) => (
                  <button key={p.id} type="button" onClick={() => openPage(p.slug)} style={{ textAlign: 'right', background: 'none', border: 'none', color: '#1e293b', cursor: 'pointer' }}>
                    {p.title}
                  </button>
                ))}
              </nav>

              <div style={{ marginTop: 'auto', borderTop: '1px solid #e2e8f0', padding: '18px 24px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                <button type="button" onClick={() => { setPageSlug(null); setTab('cart'); setMenuOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'none', border: 'none', fontSize: 15, fontWeight: 600, color: '#1e293b', cursor: 'pointer' }}>
                  <div style={{ position: 'relative', display: 'flex' }}>
                    <ShoppingBag size={20} />
                    <span style={{ position: 'absolute', top: -6, right: -6, background: '#0f172a', color: '#fff', fontSize: 10, width: 16, height: 16, borderRadius: '50%', display: 'grid', placeItems: 'center' }}>{cartCount}</span>
                  </div>
                  <span>السلة</span>
                </button>

                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 14, color: '#475569' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Globe size={19} />
                    <span>اللغة والدولة</span>
                  </div>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>السعودية • عربي</span>
                </div>
  
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 8 }}>
                  {settings.tiktok && (
                    <a href={settings.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok" style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid #cbd5e1', display: 'grid', placeItems: 'center', color: '#0f172a' }}>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" /></svg>
                    </a>
                  )}
                  {settings.snapchat && (
                    <a href={settings.snapchat} target="_blank" rel="noreferrer" aria-label="Snapchat" style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid #cbd5e1', display: 'grid', placeItems: 'center', color: '#0f172a' }}>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3c-2.8 0-5 2.2-5 5v2.5c-.6.2-1.5.5-1.5 1.2 0 .6.8.9 1.4 1.1-.4 1.8-1.9 3.2-3.4 3.7.5.8 1.8 1.2 3.2 1.3.3.7.8 1.7 1.8 1.7.8 0 1.6-.5 3.5-.5s2.7.5 3.5.5c1 0 1.5-1 1.8-1.7 1.4-.1 2.7-.5 3.2-1.3-1.5-.5-3-1.9-3.4-3.7.6-.2 1.4-.5 1.4-1.1 0-.7-.9-1-1.5-1.2V8c0-2.8-2.2-5-5-5z" /></svg>
                    </a>
                  )}
                  {settings.instagram && (
                    <a href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid #cbd5e1', display: 'grid', placeItems: 'center', color: '#0f172a' }}>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></svg>
                    </a>
                  )}
                                  {settings.facebook && (
                  <a href={settings.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid #cbd5e1', display: 'grid', placeItems: 'center', color: '#0f172a' }}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
                  </a>
                )}
                  <a href={whatsappLink(settings.whatsapp, 'مرحباً أحجار سبأ، أود الاستفسار')} target="_blank" rel="noreferrer" aria-label="WhatsApp" style={{ width: 36, height: 36, borderRadius: '50%', background: '#25D366', color: '#fff', display: 'grid', placeItems: 'center' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12.03 2a9.93 9.93 0 0 0-8.45 15.13L2 22l5.02-1.54A9.93 9.93 0 1 0 12.03 2zm5.8 14.12c-.24.68-1.4 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.43-.14-.98-.32-1.68-.62-2.95-1.28-4.88-4.26-5.03-4.46-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.59.83 2.03.9 2.18.08.15.13.32.03.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.34.07.12.07.71-.17 1.39z" /></svg>
                  </a>
                </div>
              </div>
            </aside>
          </div>
        )}
      <main className="site-main">
        {activePage ? (
          <div className="custom-page">
            <button type="button" className="back-link" onClick={() => setPageSlug(null)}><ArrowRight size={17} /> المتجر</button>
            <div className="custom-page-hero"><img src={activePage.image} alt={activePage.title} /><div><h1>{activePage.title}</h1></div></div>
            <article><p>{activePage.text}</p></article>
          </div>
        ) : tab === 'home' ? (
          <div className="home-page">
            <section className="hero-section" style={{ backgroundImage: `linear-gradient(90deg, rgba(11,11,11,.92), rgba(11,11,11,.45)), url(${slide.image})`, transition: 'background-image 0.7s ease-in-out', position: 'relative' }}>
              <div className="hero-copy">
                <span className="eyebrow"><Crown size={15} /> مختارات سبأ الملكية</span>
                <h1>{slide.title}</h1>
                <p>{slide.subtitle}</p>
                <button type="button" className="gold-button" onClick={() => openCategory('الكل')}>{slide.cta} <ArrowLeft size={16} /></button>
              </div>
              {activeSlides.length > 1 && (
                <div style={{ position: 'absolute', bottom: 14, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6 }}>
                  {activeSlides.map((s, idx) => (
                    <button key={s.id} type="button" onClick={() => setSlideIdx(idx)} aria-label={`شريحة ${idx + 1}`} style={{ width: slideIdx % activeSlides.length === idx ? 22 : 8, height: 8, borderRadius: 99, border: 'none', background: slideIdx % activeSlides.length === idx ? '#D4AF37' : 'rgba(255,255,255,0.45)', transition: 'all 0.3s', cursor: 'pointer' }} />
                  ))}
                </div>
              )}
            </section>

                      <section style={{ padding: '24px 16px', background: '#ffffff' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 22, maxWidth: 820, margin: '0 auto', textAlign: 'center' }}>
                
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 12, background: '#FAF6EE', border: '1px solid #EFE4CC', display: 'grid', placeItems: 'center', color: '#B8860B' }}>
                    <ShieldCheck size={26} />
                  </div>
                  <strong style={{ fontSize: 15, color: '#0f172a', marginTop: 4 }}>أحجار طبيعية 100</strong>
                  <p style={{ margin: 0, fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>منتقاة بعناية ومفحوصة لضمان الأصالة والنقاء</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 12, background: '#FAF6EE', border: '1px solid #EFE4CC', display: 'grid', placeItems: 'center', color: '#B8860B' }}>
                    <Video size={26} />
                  </div>
                  <strong style={{ fontSize: 15, color: '#0f172a', marginTop: 4 }}>معاينة فيديو للحجر</strong>
                  <p style={{ margin: 0, fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>نرسل لك فيديو واضحاً للقطعة تحت الإضاءة قبل الشحن</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 12, background: '#FAF6EE', border: '1px solid #EFE4CC', display: 'grid', placeItems: 'center', color: '#B8860B' }}>
                    <Truck size={26} />
                  </div>
                  <strong style={{ fontSize: 15, color: '#0f172a', marginTop: 4 }}>شحن سريع ومؤمّن</strong>
                  <p style={{ margin: 0, fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>توصيل آمن ومضمون لجميع مناطق السعودية والخليج</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 12, background: '#FAF6EE', border: '1px solid #EFE4CC', display: 'grid', placeItems: 'center', color: '#B8860B' }}>
                    <Gift size={26} />
                  </div>
                  <strong style={{ fontSize: 15, color: '#0f172a', marginTop: 4 }}>تغليف ملكي فاخر</strong>
                  <p style={{ margin: 0, fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>علب مخملية أنيقة تحفظ الحجر وتجعله جاهزاً للإهداء</p>
                </div>

              </div>
            </section>


            {pages.filter((p) => p.placement === 'top').map((p) => (
              <button key={p.id} type="button" className="page-teaser" onClick={() => openPage(p.slug)}><span>{p.title}</span><ArrowLeft size={16} /></button>
            ))}

            <section className="content-section">
              <div className="section-heading"><h2>تسوق حسب القسم</h2></div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 16, textAlign: 'center' }}>
                {categories.map((c) => (
                  <button key={c.id} type="button" onClick={() => openCategory(c.name)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: 6 }}>
                    <div style={{ width: 96, height: 96, borderRadius: '50%', padding: 3, border: '2px solid #D4AF37', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', overflow: 'hidden', background: '#fff' }}>
                      <img src={c.image} alt={c.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    </div>
                    <strong style={{ fontSize: 14, color: '#0f172a' }}>{c.name}</strong>
                    <small style={{ fontSize: 11, color: '#64748b', marginTop: -4 }}>{c.subtitle}</small>
                  </button>
                ))}
              </div>
            </section>
            {/* شريط صور المنتجات المتحرك التفاعلي */}
            {products.length > 0 && (
              <section className="content-section" style={{ paddingTop: 4 }}>
                <div className="section-heading" style={{ marginBottom: 12 }}>
                  <div>
                    <span className="eyebrow">معرض سبأ المباشر</span>
                    <h2 style={{ margin: 0 }}>مختارات تتحرك أمامك</h2>
                  </div>
                  <small style={{ color: '#64748b', fontSize: 12 }}>اضغط على القطعة للتفاصيل</small>
                </div>

                <style>{`
                  @keyframes sabaMarquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(50%); }
                  }
                  .saba-strip-track {
                    display: flex;
                    gap: 12px;
                    width: max-content;
                    animation: sabaMarquee 26s linear infinite;
                  }
                  .saba-strip-track.paused {
                    animation-play-state: paused;
                  }
                `}</style>

                <div
                  onMouseEnter={() => setStripPaused(true)}
                  onMouseLeave={() => setStripPaused(false)}
                  onTouchStart={() => setStripPaused(true)}
                  onTouchEnd={() => setTimeout(() => setStripPaused(false), 3000)}
                  style={{ overflowX: 'auto', paddingBottom: 8, scrollbarWidth: 'none' }}
                >
                  <div className={`saba-strip-track ${stripPaused ? 'paused' : ''}`}>
                    {[...products, ...products].map((item, idx) => (
                      <div
                        key={`${item.id}-${idx}`}
                        onClick={() => setSelected(item)}
                        style={{
                          width: 145,
                          flexShrink: 0,
                          background: '#ffffff',
                          borderRadius: 14,
                          overflow: 'hidden',
                          border: '1px solid #EFE4CC',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                          cursor: 'pointer',
                          textAlign: 'right',
                        }}
                      >
                        <div style={{ position: 'relative', height: 135 }}>
                          <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <span style={{ position: 'absolute', bottom: 6, right: 6, background: 'rgba(11,11,11,0.78)', color: '#D4AF37', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>
                            {formatPrice(item.price)}
                          </span>
                        </div>
                        <div style={{ padding: '8px 10px' }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.name}
                          </div>
                          <div style={{ fontSize: 11, color: '#B8860B', marginTop: 2, fontWeight: 600 }}>
                            عرض التفاصيل ←
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {activeSlides.length > 0 && (
              <section className="content-section" style={{ paddingTop: 0 }}>
                <div
                  onClick={() => openCategory('الكل')}
                  style={{
                    position: 'relative',
                    height: 150,
                    borderRadius: 16,
                    overflow: 'hidden',
                    cursor: 'pointer',
                    backgroundImage: `linear-gradient(90deg, rgba(11,11,11,0.85), rgba(11,11,11,0.25)), url(${activeSlides[(slideIdx + 1) % activeSlides.length].image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    transition: 'background-image 0.7s ease-in-out',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 22px',
                    color: '#fff',
                  }}
                >
                  <div>
                    <span style={{ fontSize: 11, color: '#D4AF37', fontWeight: 700 }}>عروض مختارة</span>
                    <h3 style={{ margin: '4px 0', fontSize: 18 }}>{activeSlides[(slideIdx + 1) % activeSlides.length].title}</h3>
                    <p style={{ margin: 0, fontSize: 12, opacity: 0.85 }}>{activeSlides[(slideIdx + 1) % activeSlides.length].subtitle}</p>
                  </div>
                </div>
              </section>
            )}
            <section className="content-section">
              <div className="section-heading"><h2>أحدث النوادر</h2><button type="button" onClick={() => openCategory('الكل')}>الكل</button></div>
              <div className="product-grid">
                {products.map((p) => (
                  <article key={p.id} className="product-card">
                    <div className="product-image-wrap" onClick={() => setSelected(p)}>
                      <img src={p.image} alt={p.name} />
                      <button type="button" className="quick-add" onClick={(e) => { e.stopPropagation(); addToCart(p); }}>+ السلة</button>
                    </div>
                    <div className="product-info">
                      <button type="button" className="product-name" onClick={() => setSelected(p)}>{p.name}</button>
                      <div className="price-row"><strong>{formatPrice(p.price)}</strong><button type="button" onClick={() => setWishlist((w) => w.includes(p.id) ? w.filter((x) => x !== p.id) : [...w, p.id])}><Heart size={16} fill={wishlist.includes(p.id) ? '#D4AF37' : 'none'} /></button></div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="content-section" style={{ background: '#FAF7F2', borderRadius: 16, padding: 18 }}>
              <div className="section-heading"><div><span className="eyebrow">عملاء سبأ</span><h2>ثقة واقتناء</h2></div></div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                {reviews.map((r) => (
                  <div key={r.id} style={{ background: '#fff', padding: 14, borderRadius: 12, border: '1px solid #eee' }}>
                    <div style={{ display: 'flex', color: '#D4AF37' }}>{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={14} fill="#D4AF37" />)}</div>
                    <p style={{ fontSize: 14, color: '#333' }}>{r.comment}</p>
                    <div style={{ fontSize: 12, color: '#666' }}><b>{r.name}</b> — {r.city} ({r.stone})</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="newsletter">
              <div><span className="eyebrow">أخبار القطع النادرة تصل إلى بريدك أولاً</span><h2>كن أول من يعرف</h2></div>
              <form onSubmit={(e: FormEvent) => {
                e.preventDefault();
                if (!emailInput.trim()) return;
                if (!subscribers.includes(emailInput.trim())) setSubscribers([emailInput.trim(), ...subscribers]);
                setEmailInput('');
                setToast('تم تسجيل بريدك بنجاح! أهلاً بك في نخبة أحجار سبأ');
              }}>
                <input type="email" required placeholder="أدخل بريدك الإلكتروني" value={emailInput} onChange={(e) => setEmailInput(e.target.value)} />
                <button type="submit" className="gold-button">انضم إلى سبأ <ArrowLeft size={16} /></button>
              </form>
            </section>
          </div>
        ) : tab === 'categories' ? (
          <div className="catalog-page">
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 10 }}>
              {['الكل', ...categories.map((c) => c.name)].map((c) => (
                <button key={c} type="button" onClick={() => setCatFilter(c)} className={catFilter === c ? 'gold-button' : 'ghost-button'}>{c}</button>
              ))}
            </div>
            <div className="product-grid">
              {filtered.map((p) => (
                <article key={p.id} className="product-card">
                  <div className="product-image-wrap" onClick={() => setSelected(p)}><img src={p.image} alt={p.name} /></div>
                  <div className="product-info">
                    <button type="button" className="product-name" onClick={() => setSelected(p)}>{p.name}</button>
                    <div className="price-row"><strong>{formatPrice(p.price)}</strong><button type="button" onClick={() => addToCart(p)}>+ السلة</button></div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : tab === 'cart' ? (
          <div className="catalog-page" style={{ display: 'grid', gap: 12 }}>
            <h2>سلة المقتنيات ({cartCount})</h2>
            {cart.map((i) => (
              <div key={i.id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fff', padding: 10, borderRadius: 12 }}>
                <img src={i.image} alt="" style={{ width: 60, height: 60, borderRadius: 8, objectFit: 'cover' }} />
                <div style={{ flex: 1 }}><strong>{i.name}</strong><div>{formatPrice(i.price * i.quantity)}</div></div>
                <button type="button" onClick={() => setCart(cart.map((x) => x.id === i.id ? { ...x, quantity: Math.max(1, x.quantity - 1) } : x))}><Minus size={14} /></button>
                <span>{i.quantity}</span>
                <button type="button" onClick={() => setCart(cart.map((x) => x.id === i.id ? { ...x, quantity: x.quantity + 1 } : x))}><Plus size={14} /></button>
                <button type="button" onClick={() => setCart(cart.filter((x) => x.id !== i.id))}><Trash2 size={16} /></button>
              </div>
            ))}
            {cart.length > 0 && (
              <>
                <div style={{ background: '#fff', padding: 14, borderRadius: 12 }}><strong>الإجمالي: {formatPrice(cartTotal)}</strong></div>
                {!checkout ? <button type="button" className="gold-button" onClick={() => setCheckout(true)}>الطلب عبر واتساب</button> : (
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const order: Order = { id: `SABA-${Date.now().toString().slice(-4)}`, date: new Date().toLocaleDateString('ar-SA'), customer: cust, items: cart, total: cartTotal, status: 'قيد المراجعة' };
                    setOrders([order, ...orders]);
                    const msg = `طلب جديد من ${settings.storeName}\n${cart.map((x) => `- ${x.name} (×${x.quantity})`).join('\n')}\nالإجمالي: ${formatPrice(cartTotal)}\nالاسم: ${cust.name} | العنوان: ${cust.location}`;
                    setCart([]);
                    window.open(whatsappLink(settings.whatsapp, msg), '_blank');
                  }} style={{ display: 'grid', gap: 8, background: '#fff', padding: 14, borderRadius: 12 }}>
                    <input required placeholder="الاسم" value={cust.name} onChange={(e) => setCust({ ...cust, name: e.target.value })} />
                    <input required placeholder="الدولة والمدينة" value={cust.location} onChange={(e) => setCust({ ...cust, location: e.target.value })} />
                    <input required placeholder="رقم الواتساب" value={cust.phone} onChange={(e) => setCust({ ...cust, phone: e.target.value })} />
                    <button type="submit" className="whatsapp-button">إرسال الطلب عبر واتساب</button>
                  </form>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="catalog-page"><h2>المفضلة ({wishlist.length})</h2></div>
        )}
      </main>
      <footer style={{ background: '#0B0B0B', color: '#f8fafc', padding: '36px 20px 96px', marginTop: 32, borderTop: '2px solid #D4AF37' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gap: 28 }}>
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            {settings.logo ? <img src={settings.logo} alt={settings.storeName} style={{ height: 54, objectFit: 'contain' }} /> : <Crown size={34} color="#D4AF37" />}
            <h3 style={{ margin: 0, fontSize: 18, color: '#D4AF37' }}>{settings.storeName}</h3>
            <p style={{ margin: 0, fontSize: 13, color: '#cbd5e1', maxWidth: 460, lineHeight: 1.7 }}>
              وجهتك الأولى لاقتناء أندر الأحجار الكريمة والعقيق اليماني الأصيل والخواتم الملكية بضمان الجودة والأصالة 100%.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, borderTop: '1px solid #1e293b', borderBottom: '1px solid #1e293b', padding: '14px 0' }}>
            <button type="button" onClick={() => { setPageSlug(null); setTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} style={{ background: 'none', border: 'none', color: '#e2e8f0', fontSize: 13, cursor: 'pointer' }}>الرئيسية</button>
            <button type="button" onClick={() => openCategory('الكل')} style={{ background: 'none', border: 'none', color: '#e2e8f0', fontSize: 13, cursor: 'pointer' }}>جميع المنتجات</button>
            {pages.map((p) => (
              <button key={p.id} type="button" onClick={() => openPage(p.slug)} style={{ background: 'none', border: 'none', color: '#e2e8f0', fontSize: 13, cursor: 'pointer' }}>{p.title}</button>
            ))}
            <a href={whatsappLink(settings.whatsapp, 'مرحباً أحجار سبأ، أود التواصل مع خدمة العملاء')} target="_blank" rel="noreferrer" style={{ color: '#25D366', fontSize: 13, textDecoration: 'none', fontWeight: 600 }}>تواصل واتساب</a>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ background: '#ffffff', color: '#0f172a', padding: '10px 20px', borderRadius: 12, display: 'inline-flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.25)' }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#0f766e', color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <ShieldCheck size={24} />
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>متجر موثّق ومعتمد لدى</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>منصة العمل الحر • المركز السعودي للأعمال</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>وسائل دفع آمنة ومعتمدة</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
              <span style={{ background: '#fff', color: '#0072CE', padding: '5px 12px', borderRadius: 6, fontSize: 12, fontWeight: 800, letterSpacing: 0.5 }}>mada | مدى</span>
              <span style={{ background: '#fff', color: '#1A1F71', padding: '5px 12px', borderRadius: 6, fontSize: 12, fontWeight: 900, fontStyle: 'italic' }}>VISA</span>
              <span style={{ background: '#fff', color: '#EB001B', padding: '5px 12px', borderRadius: 6, fontSize: 12, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#EB001B', display: 'inline-block' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#F79E1B', marginRight: -6, display: 'inline-block' }} />
                <span style={{ color: '#0f172a', marginRight: 4 }}>Mastercard</span>
              </span>
              <span style={{ background: '#fff', color: '#000', padding: '5px 12px', borderRadius: 6, fontSize: 12, fontWeight: 800 }}> Pay</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
            {settings.tiktok && (
              <a href={settings.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok" style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid #334155', display: 'grid', placeItems: 'center', color: '#f8fafc' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" /></svg>
              </a>
            )}
            {settings.snapchat && (
              <a href={settings.snapchat} target="_blank" rel="noreferrer" aria-label="Snapchat" style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid #334155', display: 'grid', placeItems: 'center', color: '#f8fafc' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3c-2.8 0-5 2.2-5 5v2.5c-.6.2-1.5.5-1.5 1.2 0 .6.8.9 1.4 1.1-.4 1.8-1.9 3.2-3.4 3.7.5.8 1.8 1.2 3.2 1.3.3.7.8 1.7 1.8 1.7.8 0 1.6-.5 3.5-.5s2.7.5 3.5.5c1 0 1.5-1 1.8-1.7 1.4-.1 2.7-.5 3.2-1.3-1.5-.5-3-1.9-3.4-3.7.6-.2 1.4-.5 1.4-1.1 0-.7-.9-1-1.5-1.2V8c0-2.8-2.2-5-5-5z" /></svg>
              </a>
            )}
            {settings.instagram && (
              <a href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid #334155', display: 'grid', placeItems: 'center', color: '#f8fafc' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></svg>
              </a>
            )}
                        {settings.facebook && (
              <a href={settings.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid #334155', display: 'grid', placeItems: 'center', color: '#f8fafc' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
              </a>
            )}
          </div>

          <div style={{ textAlign: 'center', fontSize: 12, color: '#64748b' }}>
            جميع الحقوق محفوظة © {new Date().getFullYear()} {settings.storeName}
          </div>
        </div>
      </footer>

      <nav className="bottom-nav">
        <button type="button" className={tab === 'home' ? 'active' : ''} onClick={() => { setPageSlug(null); setTab('home'); }}><Home size={20} /><span>الرئيسية</span></button>
        <button type="button" className={tab === 'categories' ? 'active' : ''} onClick={() => { setPageSlug(null); setTab('categories'); }}><LayoutDashboard size={20} /><span>الأقسام</span></button>
        <button type="button" className={tab === 'cart' ? 'active' : ''} onClick={() => { setPageSlug(null); setTab('cart'); }}><ShoppingCart size={20} /><span>السلة ({cartCount})</span></button>
        <button type="button" className={tab === 'wishlist' ? 'active' : ''} onClick={() => { setPageSlug(null); setTab('wishlist'); }}><Heart size={20} /><span>المفضلة</span></button>
      </nav>

      {selected && (
        <div className="modal-backdrop product-modal-backdrop">
          <div className="product-modal">
            <button type="button" onClick={() => setSelected(null)} className="modal-close"><X size={21} /></button>
            <img src={selected.image} alt={selected.name} style={{ width: '100%', maxHeight: 300, objectFit: 'cover', borderRadius: 12 }} />
            <div className="detail-copy">
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#FEF2F2', color: '#B91C1C', padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#DC2626', display: 'inline-block' }} />
                <span>يشاهد هذه القطعة حالياً {Math.floor(Math.random() * 5) + 3} أشخاص</span>
              </div>
              <h2>{selected.name}</h2>
              <strong>{formatPrice(selected.price)}</strong>
              <p style={{ color: '#444', lineHeight: 1.7 }}>{selected.description || 'قطعة مختارة بعناية فائقة من نوادر أحجار سبأ.'}</p>
              <p style={{ fontSize: 13, color: '#666' }}>الوزن: {selected.specs.weight} | المنشأ: {selected.specs.origin}</p>
              <div className="detail-actions">
                <button type="button" className="gold-button" onClick={() => { addToCart(selected); setSelected(null); }}>إضافة إلى السلة</button>
                <button type="button" className="whatsapp-button" onClick={() => window.open(whatsappLink(settings.whatsapp, `أرغب بطلب: ${selected.name}`), '_blank')}>طلب عبر واتساب</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <a
        href={whatsappLink(settings.whatsapp, 'مرحباً أحجار سبأ، أحتاج مساعدة')}
        target="_blank"
        rel="noreferrer"
        aria-label="تواصل واتساب"
        style={{
          position: 'fixed',
          bottom: 76,
          left: 16,
          width: 52,
          height: 52,
          borderRadius: '50%',
          background: '#25D366',
          color: '#ffffff',
          display: 'grid',
          placeItems: 'center',
          boxShadow: '0 4px 14px rgba(37, 211, 102, 0.45)',
          zIndex: 9990,
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.03 2a9.93 9.93 0 0 0-8.45 15.13L2 22l5.02-1.54A9.93 9.93 0 1 0 12.03 2zm5.8 14.12c-.24.68-1.4 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.43-.14-.98-.32-1.68-.62-2.95-1.28-4.88-4.26-5.03-4.46-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.59.83 2.03.9 2.18.08.15.13.32.03.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.34.07.12.07.71-.17 1.39z" />
        </svg>
      </a>

      {toast && <div className="toast"><Check size={16} /> {toast}</div>}
    </div>
  );
}
export default App;

