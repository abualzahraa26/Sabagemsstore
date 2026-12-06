import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, BadgeCheck, Check, Crown, Gem, Globe, Heart, Home, LayoutDashboard, Menu, Minus, Plus, Search, ShieldCheck, ShoppingBag, ShoppingCart, Sparkles, Star, Trash2, Truck, User, X } from 'lucide-react';
import { AdminPanel } from './AdminPanel';
import { defaultPages, defaultSettings, defaultSlides, formatPrice, initialCategories, initialProducts, initialReviews, whatsappLink, type CartItem, type Category, type HeroSlide, type Order, type Product, type ReviewItem, type StorePage, type StoreSettings } from './storeData';

function useStore<T>(key: string, init: T) {
  const [val, setVal] = useState<T>(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; } catch { return init; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }, [key, val]);
  return [val, setVal] as const;
}

export function App() {
  const [categories, setCategories] = useStore<Category[]>('saba-categories', initialCategories);
  const [products, setProducts] = useStore<Product[]>('saba-products', initialProducts);
  const [cart, setCart] = useStore<CartItem[]>('saba-cart', []);
  const [wishlist, setWishlist] = useStore<string[]>('saba-wishlist', []);
  const [orders, setOrders] = useStore<Order[]>('saba-orders', []);
  const [settings, setSettings] = useStore<StoreSettings>('saba-settings', defaultSettings);
  const [pages, setPages] = useStore<StorePage[]>('saba-pages', defaultPages);
  const [slides, setSlides] = useStore<HeroSlide[]>('saba-slides', defaultSlides);
  const [reviews, setReviews] = useStore<ReviewItem[]>('saba-reviews', initialReviews);
  const [subscribers, setSubscribers] = useStore<string[]>('saba-subscribers', []);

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

      <header className="site-header">
        <div className="header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="القائمة" style={{ padding: 8 }}><Menu size={22} /></button>
            <button type="button" className="brand-mark" onClick={() => { setPageSlug(null); setTab('home'); }}>
              {settings.logo ? <img src={settings.logo} alt={settings.storeName} /> : <Crown size={24} />}
              <div><strong>{settings.storeName}</strong><span>SABA GEMS</span></div>
            </button>
          </div>
          <div className="header-actions">
            <button type="button" onClick={() => setShowSearch(!showSearch)}><Search size={20} /></button>
            <button type="button" onClick={() => { setPageSlug(null); setTab('cart'); }}><ShoppingCart size={20} />{cartCount > 0 && <span className="badge-dot">{cartCount}</span>}</button>
          </div>
        </div>

        {menuOpen && (
          <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 9998, display: 'flex', justifyContent: 'flex-start' }}>
            <aside onClick={(e) => e.stopPropagation()} style={{ width: '82%', maxWidth: 330, height: '100%', background: '#ffffff', color: '#1e293b', display: 'flex', flexDirection: 'column', overflowY: 'auto', boxShadow: '-4px 0 24px rgba(0,0,0,0.15)' }}>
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

                <a href="/admin" style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 15, fontWeight: 600, color: '#1e293b', textDecoration: 'none' }}>
                  <User size={20} />
                  <span>تسجيل الدخول / الإدارة</span>
                </a>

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
                  <a href={whatsappLink(settings.whatsapp, 'مرحباً أحجار سبأ، أود الاستفسار')} target="_blank" rel="noreferrer" aria-label="WhatsApp" style={{ width: 36, height: 36, borderRadius: '50%', background: '#25D366', color: '#fff', display: 'grid', placeItems: 'center' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12.03 2a9.93 9.93 0 0 0-8.45 15.13L2 22l5.02-1.54A9.93 9.93 0 1 0 12.03 2zm5.8 14.12c-.24.68-1.4 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.43-.14-.98-.32-1.68-.62-2.95-1.28-4.88-4.26-5.03-4.46-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.59.83 2.03.9 2.18.08.15.13.32.03.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.34.07.12.07.71-.17 1.39z" /></svg>
                  </a>
                </div>
              </div>
            </aside>
          </div>
        )}

        {showSearch && (
          <div className="search-drawer">
            <Search size={18} />
            <input type="search" placeholder="ابحث عن عقيق، زمرد، خاتم..." value={search} onChange={(e) => { setSearch(e.target.value); setTab('categories'); }} />
          </div>
        )}
      </header>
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

            <div className="trust-strip">
              <span><BadgeCheck size={20} /> <b>100% طبيعي</b></span>
              <span><Truck size={20} /> <b>شحن آمن</b></span>
              <span><Gem size={20} /> <b>اختيار خبير</b></span>
            </div>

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

