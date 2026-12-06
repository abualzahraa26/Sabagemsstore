import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, BadgeCheck, Check, Crown, Gem, Heart, Home, LayoutDashboard, Menu, Minus, Plus, Search, ShoppingBag, ShoppingCart, Sparkles, Star, Trash2, Truck, X } from 'lucide-react';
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
  const [pageSlug, setPageSlug] = useState<string | null>(window.location.pathname.startsWith('/page/') ? window.location.pathname.split('/')[2] : null);
  const [toast, setToast] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [checkout, setCheckout] = useState(false);
  const [cust, setCust] = useState({ name: '', location: '', phone: '', notes: '' });

  useEffect(() => {
    document.documentElement.style.setProperty('--primary', settings.primary);
    document.documentElement.style.setProperty('--accent', settings.accent);
  }, [settings.primary, settings.accent]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  if (window.location.pathname.startsWith('/admin')) {
    return <AdminPanel categories={categories} setCategories={setCategories} products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} settings={settings} setSettings={setSettings} pages={pages} setPages={setPages} slides={slides} setSlides={setSlides} reviews={reviews} setReviews={setReviews} subscribers={subscribers} />;
  }

  const filtered = useMemo(() => products.filter((p) => (catFilter === 'الكل' || p.category === catFilter) && (!search.trim() || p.name.includes(search.trim()))), [products, catFilter, search]);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const activePage = pages.find((p) => p.slug === pageSlug);
  const slide = slides[0] ?? defaultSlides[0];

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
      <div className="announcement-bar"><div className="announcement-track">{settings.announcement.map((a, i) => <span key={i}><Sparkles size={13} /> {a}</span>)}</div></div>

      <header className="site-header">
        <div className="header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="القائمة الرئيسية" style={{ padding: 6 }}><Menu size={22} /></button>
            <button type="button" className="brand-mark" onClick={() => { setPageSlug(null); setTab('home'); }}>
              {settings.logo ? <img src={settings.logo} alt={settings.storeName} /> : <Crown size={24} />}
              <div><strong>{settings.storeName}</strong><span>SABA GEMS</span></div>
            </button>
          </div>
          <div className="header-actions">
            <button type="button" onClick={() => setShowSearch(!showSearch)}><Search size={20} /></button>
            <button type="button" onClick={() => { setPageSlug(null); setTab('cart'); }}><ShoppingCart size={20} />{cartCount > 0 && <em className="badge-dot">{cartCount}</em>}</button>
          </div>
        </div>

        {menuOpen && (
          <div style={{ background: '#0B0B0B', color: '#fff', padding: 16, borderTop: '1px solid #333', display: 'grid', gap: 14 }}>
            <div>
              <div style={{ color: '#D4AF37', fontSize: 13, marginBottom: 8 }}>أقسام المتجر</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button type="button" onClick={() => openCategory('الكل')} style={{ padding: '6px 12px', borderRadius: 20, background: '#222', color: '#fff' }}>جميع القطع</button>
                {categories.map((c) => <button key={c.id} type="button" onClick={() => openCategory(c.name)} style={{ padding: '6px 12px', borderRadius: 20, background: '#222', color: '#fff' }}>{c.name}</button>)}
              </div>
            </div>
            <div>
              <div style={{ color: '#D4AF37', fontSize: 13, marginBottom: 8 }}>صفحات المتجر</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {pages.map((p) => <button key={p.id} type="button" onClick={() => openPage(p.slug)} style={{ padding: '6px 12px', borderRadius: 20, border: '1px solid #D4AF37', color: '#D4AF37' }}>{p.title}</button>)}
              </div>
            </div>
          </div>
        )}

        {showSearch && (
          <div className="search-drawer">
            <Search size={18} />
            <input type="search" placeholder="ابحث عن عقيق، زمرد، خاتم..." value={search} onChange={(e) => { setSearch(e.target.value); setTab('categories'); }} autoFocus />
          </div>
        )}
      </header>

      <main className="site-main">
        {activePage ? (
          <div className="custom-page">
            <button type="button" className="back-link" onClick={() => setPageSlug(null)}><ArrowRight size={17} /> العودة للمتجر</button>
            <div className="custom-page-hero"><img src={activePage.image} alt={activePage.title} /><div><h1>{activePage.title}</h1></div></div>
            <article><p>{activePage.text}</p></article>
          </div>
        ) : tab === 'home' ? (
          <div className="home-page">
            <section className="hero-section" style={{ backgroundImage: `linear-gradient(90deg, rgba(11,11,11,.95), rgba(11,11,11,.3)), url(${slide.image})` }}>
              <div className="hero-copy">
                <span className="eyebrow"><Crown size={15} /> مختارات سبأ الملكية</span>
                <h1>{slide.title}</h1>
                <p>{slide.subtitle}</p>
                <button type="button" className="gold-button" onClick={() => openCategory('الكل')}>{slide.cta} <ArrowLeft size={17} /></button>
              </div>
            </section>

            <div className="trust-strip">
              <span><BadgeCheck size={20} /><b>طبيعي 100%</b></span>
              <span><Truck size={20} /><b>شحن آمن</b></span>
              <span><Gem size={20} /><b>اختيار خبير</b></span>
            </div>

            {pages.filter((p) => p.placement === 'top').map((p) => (
              <button key={p.id} type="button" className="page-teaser" onClick={() => openPage(p.slug)}><span>{p.title}</span><ArrowLeft size={16} /></button>
            ))}

            <section className="content-section">
              <div className="section-heading"><h2>تصفح حسب القسم</h2></div>
              <div className="category-grid">
                {categories.map((c) => (
                  <button key={c.id} type="button" className="category-card" onClick={() => openCategory(c.name)}>
                    <img src={c.image} alt={c.name} />
                    <span><strong>{c.name}</strong><small>{c.subtitle}</small></span>
                    <ArrowLeft size={16} />
                  </button>
                ))}
              </div>
            </section>

            <section className="content-section">
              <div className="section-heading"><h2>أحدث النوادر</h2><button type="button" onClick={() => openCategory('الكل')}>عرض الكل <ArrowLeft size={15} /></button></div>
              <div className="product-grid">
                {products.map((p) => (
                  <article key={p.id} className="product-card">
                    <div className="product-image-wrap" onClick={() => setSelected(p)}>
         <img src={p.image} alt={p.name} />
                      <button type="button" className="quick-add" onClick={(e) => { e.stopPropagation(); addToCart(p); }}><Plus size={16} /> إضافة سريعة</button>
                    </div>
                    <div className="product-info">
                      <button type="button" className="product-name" onClick={() => setSelected(p)}>{p.name}</button>
                      <div className="price-row"><strong>{formatPrice(p.price)}</strong><button type="button" onClick={() => addToCart(p)}><ShoppingBag size={16} /></button></div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="content-section" style={{ background: '#FAF7F2', borderRadius: 16, padding: 18 }}>
              <div className="section-heading"><div><span className="eyebrow">ثقة عملائنا</span><h2>آراء وتقييمات العملاء</h2></div></div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                {reviews.map((r) => (
                  <div key={r.id} style={{ background: '#fff', padding: 14, borderRadius: 12, border: '1px solid #eee', display: 'grid', gap: 6 }}>
                    <div style={{ display: 'flex', color: '#D4AF37' }}>{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}</div>
                    <p style={{ fontSize: 14, color: '#333' }}>«{r.comment}»</p>
                    <div style={{ fontSize: 12, color: '#666' }}><b>{r.name}</b> · {r.city} ({r.stone})</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="newsletter">
              <div><span className="eyebrow">كن أول من يعرف</span><h2>أخبار القطع النادرة تصل إلى بريدك أولاً</h2></div>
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
                <button key={c} type="button" onClick={() => setCatFilter(c)} className={catFilter === c ? 'gold-button' : 'dark-button'}>{c}</button>
              ))}
            </div>
            <div className="product-grid">
              {filtered.map((p) => (
                <article key={p.id} className="product-card">
                  <div className="product-image-wrap" onClick={() => setSelected(p)}><img src={p.image} alt={p.name} /></div>
                  <div className="product-info">
                    <button type="button" className="product-name" onClick={() => setSelected(p)}>{p.name}</button>
                    <div className="price-row"><strong>{formatPrice(p.price)}</strong><button type="button" onClick={() => addToCart(p)}><ShoppingBag size={16} /></button></div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : tab === 'cart' ? (
          <div className="catalog-page" style={{ display: 'grid', gap: 12 }}>
            <h2>سلة المشتريات ({cartCount})</h2>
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
                {!checkout ? <button type="button" className="gold-button" onClick={() => setCheckout(true)}>متابعة الطلب عبر واتساب</button> : (
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const order: Order = { id: `SABA-${Date.now().toString().slice(-5)}`, date: new Date().toLocaleDateString('ar-SA'), customer: cust, items: cart, total: cartTotal, status: 'قيد المراجعة' };
                    setOrders([order, ...orders]);
                    const msg = `طلب جديد من ${settings.storeName}:\n${cart.map((x) => `• ${x.name} × ${x.quantity}`).join('\n')}\nالإجمالي: ${formatPrice(cartTotal)}\nالاسم: ${cust.name}\nالعنوان: ${cust.location}\nالجوال: ${cust.phone}`;
                    setCart([]);
                    window.open(whatsappLink(settings.whatsapp, msg), '_blank');
                  }} style={{ display: 'grid', gap: 8, background: '#fff', padding: 14, borderRadius: 12 }}>
                    <input required placeholder="الاسم" value={cust.name} onChange={(e) => setCust({ ...cust, name: e.target.value })} style={{ padding: 10, border: '1px solid #ddd', borderRadius: 8 }} />
                    <input required placeholder="الدولة والمدينة" value={cust.location} onChange={(e) => setCust({ ...cust, location: e.target.value })} style={{ padding: 10, border: '1px solid #ddd', borderRadius: 8 }} />
                    <input required placeholder="رقم الواتساب" value={cust.phone} onChange={(e) => setCust({ ...cust, phone: e.target.value })} style={{ padding: 10, border: '1px solid #ddd', borderRadius: 8 }} />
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

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-links">
            {pages.map((p) => <button key={p.id} type="button" onClick={() => openPage(p.slug)}>{p.title}</button>)}
            <a href={whatsappLink(settings.whatsapp, 'مرحباً أحجار سبأ')} target="_blank" rel="noreferrer">تواصل واتساب</a>
          </div>
        </div>
      </footer>

      <nav className="bottom-nav">
        <button type="button" className={tab === 'home' ? 'active' : ''} onClick={() => { setPageSlug(null); setTab('home'); }}><Home size={20} /><span>الرئيسية</span></button>
        <button type="button" className={tab === 'categories' ? 'active' : ''} onClick={() => { setPageSlug(null); setTab('categories'); }}><LayoutDashboard size={20} /><span>الأقسام</span></button>
        <button type="button" className={tab === 'cart' ? 'active' : ''} onClick={() => { setPageSlug(null); setTab('cart'); }}><ShoppingCart size={20} />{cartCount > 0 && <em>{cartCount}</em>}<span>السلة</span></button>
        <button type="button" className={tab === 'wishlist' ? 'active' : ''} onClick={() => { setPageSlug(null); setTab('wishlist'); }}><Heart size={20} /><span>المفضلة</span></button>
      </nav>

            {selected && (
        <div className="modal-backdrop product-modal-backdrop">
          <div className="product-modal">
            <button type="button" onClick={() => setSelected(null)} className="modal-close"><X size={21} /></button>
            <img src={selected.image} alt={selected.name} style={{ width: '100%', maxHeight: 300, objectFit: 'cover', borderRadius: 12 }} />
            <div className="detail-copy">
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#FEF2F2', color: '#B91C1C', padding: '5px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, width: 'fit-content' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#DC2626', display: 'inline-block' }} />
                <span>يشاهد هذه القطعة حالياً {Math.floor(Math.random() * 5) + 3} أشخاص</span>
              </div>
              <h2>{selected.name}</h2>
              <strong>{formatPrice(selected.price)}</strong>
              <p style={{ color: '#444', lineHeight: 1.7 }}>{selected.description || 'قطعة طبيعية أصلية 100% مختارة بعناية فائقة من نوادر أحجار سبأ.'}</p>
              <p style={{ fontSize: 13, color: '#666' }}>الوزن: {selected.specs.weight} | المنشأ: {selected.specs.origin}</p>
              <div className="detail-actions">
                <button type="button" className="gold-button" onClick={() => { addToCart(selected); setSelected(null); }}>أضف إلى السلة</button>
                <button type="button" className="whatsapp-button" onClick={() => window.open(whatsappLink(settings.whatsapp, `مرحباً ${settings.storeName}، أرغب في طلب: ${selected.name} (${formatPrice(selected.price)})`), '_blank')}>اطلب واتساب</button>
              </div>
            </div>
          </div>
        </div>
      )}

