import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Crown,
  Eye,
  FileText,
  Filter,
  Gem,
  Heart,
  Home,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  Minus,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Truck,
  Upload,
  UserRound,
  X,
  Zap,
} from 'lucide-react';

type Category = {
  id: string;
  name: string;
  subtitle: string;
  image: string;
};

type Product = {
  id: string;
  name: string;
  category: string;
  subType: string;
  price: number;
  oldPrice?: number;
  image: string;
  gallery: string[];
  rating: number;
  reviews: number;
  badge?: string;
  stock: number;
  specs: {
    weight: string;
    dimensions: string;
    origin: string;
    treatment: string;
    code: string;
  };
  sizes: string[];
};

type CartItem = Product & { quantity: number; selectedSize?: string };

type Order = {
  id: string;
  date: string;
  customer: { name: string; location: string; phone: string; notes: string };
  items: { name: string; quantity: number; price: number; selectedSize?: string }[];
  total: number;
  status: 'قيد المراجعة' | 'تم التجهيز' | 'تم الشحن' | 'مكتمل';
};

type StorePage = {
  id: string;
  title: string;
  slug: string;
  text: string;
  image: string;
  cta: string;
  placement: 'top' | 'middle' | 'bottom';
};

type HeroSlide = { id: string; title: string; subtitle: string; image: string; cta: string };

type Settings = {
  storeName: string;
  whatsapp: string;
  shippingThreshold: number;
  announcement: string[];
  promoCodes: Record<string, number>;
  primary: string;
  accent: string;
  theme: string;
  adminEmail: string;
  adminPassword: string;
};

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

type Tab = 'home' | 'categories' | 'cart' | 'wishlist';

const imageUrls = {
  rings: 'https://images.pexels.com/photos/35697086/pexels-photo-35697086.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  red: 'https://images.pexels.com/photos/5317735/pexels-photo-5317735.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  jade: 'https://images.pexels.com/photos/7347433/pexels-photo-7347433.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  diamond: 'https://images.pexels.com/photos/33343064/pexels-photo-33343064.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  goldRing: 'https://images.pexels.com/photos/17368718/pexels-photo-17368718.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  gems: 'https://images.pexels.com/photos/4611323/pexels-photo-4611323.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  silver: 'https://images.pexels.com/photos/14930282/pexels-photo-14930282.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  amber: 'https://images.pexels.com/photos/28856507/pexels-photo-28856507.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
};

const categories: Category[] = [
  { id: 'agate', name: 'العقيق اليماني', subtitle: 'حكاية الأرض', image: imageUrls.red },
  { id: 'rings', name: 'خواتم رجالي', subtitle: 'هيبة التفاصيل', image: imageUrls.silver },
  { id: 'gemstones', name: 'أحجار كريمة', subtitle: 'ندرة طبيعية', image: imageUrls.jade },
  { id: 'rosaries', name: 'سبح فاخرة', subtitle: 'سكينة وأناقة', image: imageUrls.gems },
];

const initialProducts: Product[] = [
  { id: 'p1', name: 'خاتم عقيق كبدي يماني فاخر', category: 'خواتم رجالي', subType: 'عقيق كبدي', price: 890, oldPrice: 1090, image: imageUrls.red, gallery: [imageUrls.red, imageUrls.rings], rating: 4.9, reviews: 28, badge: 'الأكثر مبيعاً', stock: 5, specs: { weight: '14.8 قيراط', dimensions: '18 × 13 ملم', origin: 'اليمن - صنعاء', treatment: 'طبيعي 100%', code: 'SG-1001' }, sizes: ['8', '9', '10', '11', '12'] },
  { id: 'p2', name: 'عقيق مصور بخطوط نادرة', category: 'العقيق اليماني', subType: 'مصور', price: 640, oldPrice: 790, image: imageUrls.rings, gallery: [imageUrls.rings, imageUrls.red], rating: 4.8, reviews: 19, badge: 'قطعة نادرة', stock: 3, specs: { weight: '11.2 قيراط', dimensions: '22 × 15 ملم', origin: 'اليمن - ذمار', treatment: 'غير معالج', code: 'SG-1002' }, sizes: [] },
  { id: 'p3', name: 'خاتم زمرد أخضر بإطار فضي', category: 'خواتم رجالي', subType: 'زمرد', price: 1250, oldPrice: 1490, image: imageUrls.jade, gallery: [imageUrls.jade, imageUrls.silver], rating: 4.9, reviews: 16, badge: 'جديد', stock: 7, specs: { weight: '9.6 قيراط', dimensions: '16 × 12 ملم', origin: 'كولومبيا', treatment: 'طبيعي 100%', code: 'SG-1003' }, sizes: ['9', '10', '11', '12'] },
  { id: 'p4', name: 'ياقوت أحمر بيضاوي مصقول', category: 'أحجار كريمة', subType: 'ياقوت', price: 1780, image: imageUrls.diamond, gallery: [imageUrls.diamond, imageUrls.gems], rating: 5, reviews: 8, badge: 'إصدار محدود', stock: 2, specs: { weight: '7.4 قيراط', dimensions: '14 × 10 ملم', origin: 'سريلانكا', treatment: 'غير معالج', code: 'SG-1004' }, sizes: [] },
  { id: 'p5', name: 'خاتم فضة رجالي بعقيق شفة العبد', category: 'خواتم رجالي', subType: 'شفة العبد', price: 520, oldPrice: 650, image: imageUrls.silver, gallery: [imageUrls.silver, imageUrls.red], rating: 4.7, reviews: 34, badge: 'عرض اليوم', stock: 12, specs: { weight: '12.3 قيراط', dimensions: '20 × 14 ملم', origin: 'اليمن - تعز', treatment: 'طبيعي 100%', code: 'SG-1005' }, sizes: ['8', '9', '10', '11', '12', '13'] },
  { id: 'p6', name: 'سبحة عقيق يماني 33 حبة', category: 'سبح فاخرة', subType: 'عقيق كبدي', price: 740, image: imageUrls.amber, gallery: [imageUrls.amber, imageUrls.gems], rating: 4.8, reviews: 21, badge: 'هدايا مميزة', stock: 9, specs: { weight: '48 غرام', dimensions: '10 ملم للحبة', origin: 'اليمن - صنعاء', treatment: 'طبيعي 100%', code: 'SG-1006' }, sizes: [] },
  { id: 'p7', name: 'حجر عقيق شفة العبد للمقتنيات', category: 'العقيق اليماني', subType: 'شفة العبد', price: 980, image: imageUrls.goldRing, gallery: [imageUrls.goldRing, imageUrls.red], rating: 4.9, reviews: 11, badge: 'مختار سبأ', stock: 4, specs: { weight: '17.1 قيراط', dimensions: '24 × 16 ملم', origin: 'اليمن - إب', treatment: 'غير معالج', code: 'SG-1007' }, sizes: [] },
  { id: 'p8', name: 'خاتم ياقوت أزرق بلمعة فضية', category: 'خواتم رجالي', subType: 'ياقوت', price: 1490, oldPrice: 1690, image: imageUrls.gems, gallery: [imageUrls.gems, imageUrls.diamond], rating: 4.8, reviews: 13, badge: 'طبيعي 100%', stock: 6, specs: { weight: '8.8 قيراط', dimensions: '17 × 12 ملم', origin: 'سريلانكا', treatment: 'طبيعي 100%', code: 'SG-1008' }, sizes: ['9', '10', '11', '12'] },
  { id: 'p9', name: 'زمرد خام بلمسة الأرض', category: 'أحجار كريمة', subType: 'زمرد', price: 460, image: imageUrls.jade, gallery: [imageUrls.jade, imageUrls.gems], rating: 4.6, reviews: 9, badge: 'طبيعي 100%', stock: 8, specs: { weight: '13.5 قيراط', dimensions: '21 × 16 ملم', origin: 'البرازيل', treatment: 'غير معالج', code: 'SG-1009' }, sizes: [] },
  { id: 'p10', name: 'خاتم عقيق مصور بخط ذهبي', category: 'خواتم رجالي', subType: 'مصور', price: 720, oldPrice: 850, image: imageUrls.goldRing, gallery: [imageUrls.goldRing, imageUrls.rings], rating: 4.9, reviews: 26, badge: 'الأكثر مبيعاً', stock: 10, specs: { weight: '15.2 قيراط', dimensions: '19 × 14 ملم', origin: 'اليمن - مأرب', treatment: 'طبيعي 100%', code: 'SG-1010' }, sizes: ['8', '9', '10', '11', '12'] },
];

const defaultSettings: Settings = {
  storeName: 'أحجار سبأ',
  whatsapp: '+97451494223',
  shippingThreshold: 750,
  announcement: ['شحن مجاني للطلبات فوق 750 ر.س', 'خصم 10% على أول طلب — استخدم الكود SABA10', 'كل قطعة تحمل حكاية من أعماق الأرض'],
  promoCodes: { SABA10: 10, WELCOME: 5 },
  primary: '#0B0B0B',
  accent: '#D4AF37',
  theme: 'royal',
  adminEmail: 'admin@sabagems.com',
  adminPassword: 'admin123',
};

const defaultSlides: HeroSlide[] = [
  { id: 'h1', title: 'ندرة لا تتكرر', subtitle: 'عقيق يماني أصيل — مختار بعين خبيرة', image: imageUrls.red, cta: 'اكتشف المجموعة' },
  { id: 'h2', title: 'الطبيعة تكتب اسمك', subtitle: 'خواتم رجالية بتفاصيل لا تشبه سواها', image: imageUrls.silver, cta: 'تسوق الخواتم' },
  { id: 'h3', title: 'من أعماق الأرض إلى عالمك', subtitle: 'أحجار كريمة طبيعية موثقة وأصلية', image: imageUrls.jade, cta: 'شاهد الأحجار' },
];

const defaultPages: StorePage[] = [
  { id: 'about', title: 'من نحن', slug: 'about', text: 'في أحجار سبأ نؤمن أن كل حجر يحمل ذاكرة. نختار القطع الطبيعية بعناية من مصادر موثوقة، ونقدمها لك بتفاصيلها الحقيقية وحكايتها الأصلية.', image: imageUrls.rings, cta: 'تواصل معنا', placement: 'bottom' },
  { id: 'shipping', title: 'الشحن والتوصيل', slug: 'shipping', text: 'نجهز طلبك بعناية ونرسله عبر شركات شحن موثوقة. يظهر لك وقت التوصيل المتوقع عند تأكيد الطلب، والشحن مجاني للطلبات التي تتجاوز الحد المحدد.', image: imageUrls.gems, cta: 'اطلب الآن', placement: 'bottom' },
  { id: 'returns', title: 'سياسة الاستبدال والاسترجاع', slug: 'returns', text: 'نحرص على رضاك. يمكنك التواصل معنا خلال 7 أيام من الاستلام في حال وجود اختلاف واضح في القطعة أو عيب مصنعي، مع الحفاظ على التغليف الأصلي.', image: imageUrls.jade, cta: 'تواصل معنا', placement: 'bottom' },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function usePersistedState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => readStorage(key, initial));
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}

function formatPrice(value: number) {
  return `${value.toLocaleString('ar-SA')} ر.س`;
}

function whatsappLink(number: string, text: string) {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}

async function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, 900 / image.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('تعذر تجهيز الصورة'));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      image.onerror = () => reject(new Error('تعذر قراءة الصورة'));
      image.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('تعذر قراءة الملف'));
    reader.readAsDataURL(file);
  });
}

function IconButton({ label, onClick, children, active = false, className = '' }: { label: string; onClick?: (event: MouseEvent<HTMLButtonElement>) => void; children: ReactNode; active?: boolean; className?: string }) {
  return <button type="button" aria-label={label} onClick={onClick} className={`icon-button ${active ? 'is-active' : ''} ${className}`}>{children}</button>;
}

function App() {
  const [products, setProducts] = usePersistedState<Product[]>('saba-products', initialProducts);
  const [cart, setCart] = usePersistedState<CartItem[]>('saba-cart', []);
  const [wishlist, setWishlist] = usePersistedState<string[]>('saba-wishlist', []);
  const [orders, setOrders] = usePersistedState<Order[]>('saba-orders', []);
  const [settings, setSettings] = usePersistedState<Settings>('saba-settings', defaultSettings);
  const [pages, setPages] = usePersistedState<StorePage[]>('saba-pages', defaultPages);
  const [slides, setSlides] = usePersistedState<HeroSlide[]>('saba-slides', defaultSlides);
  const [tab, setTab] = useState<Tab>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [pageSlug, setPageSlug] = useState<string | null>(window.location.pathname.startsWith('/page/') ? window.location.pathname.split('/')[2] : null);
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showInstall, setShowInstall] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('الكل');
  const [showFilters, setShowFilters] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
      setShowInstall(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    if (!slides.length) return;
    const timer = window.setInterval(() => setHeroIndex((index) => (index + 1) % slides.length), 5500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    document.documentElement.style.setProperty('--primary', settings.primary);
    document.documentElement.style.setProperty('--accent', settings.accent);
  }, [settings.primary, settings.accent]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = categoryFilter === 'الكل' || product.category === categoryFilter || product.subType === categoryFilter;
    const searchTerm = search.trim().toLowerCase();
    const matchesSearch = !searchTerm || `${product.name} ${product.category} ${product.subType}`.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  }), [categoryFilter, products, search]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const activePage = pages.find((page) => page.slug === pageSlug);

  const notify = (message: string) => setToast(message);
  const toggleWishlist = (productId: string) => setWishlist((items) => items.includes(productId) ? items.filter((id) => id !== productId) : [...items, productId]);
  const addToCart = (product: Product, selectedSize?: string) => {
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id && item.selectedSize === selectedSize);
      return existing ? items.map((item) => item.id === product.id && item.selectedSize === selectedSize ? { ...item, quantity: item.quantity + 1 } : item) : [...items, { ...product, quantity: 1, selectedSize }];
    });
    notify('أضيفت القطعة إلى السلة');
  };
  const navigatePage = (slug: string) => {
    window.history.pushState({}, '', `/page/${slug}`);
    setPageSlug(slug);
    setTab('home');
  };
  const handleTab = (next: Tab) => {
    setPageSlug(null);
    window.history.pushState({}, '', '/');
    setTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const orderOnWhatsApp = (product: Product) => {
    const text = `مرحباً أحجار سبأ، أرغب في الاستفسار عن:\n\n${product.name}\nالكود: ${product.specs.code}\nالسعر: ${formatPrice(product.price)}`;
    window.open(whatsappLink(settings.whatsapp, text), '_blank', 'noopener,noreferrer');
  };

  const installApp = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      setInstallPrompt(null);
      setShowInstall(false);
    } else {
      notify('من قائمة المتصفح اختر إضافة إلى الشاشة الرئيسية');
    }
  };

  if (window.location.pathname === '/admin') {
    return <AdminApp products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} settings={settings} setSettings={setSettings} pages={pages} setPages={setPages} slides={slides} setSlides={setSlides} />;
  }

  return (
    <div className="app-shell" dir="rtl">
      <div className="announcement-bar"><div className="announcement-track">{settings.announcement.map((item) => <span key={item}><Sparkles size={13} />{item}</span>)}</div></div>
      <header className="site-header">
        <div className="header-inner">
          <button type="button" className="brand-lockup" onClick={() => handleTab('home')} aria-label="العودة للرئيسية">
            <img src="/_saba-gems-natural-gemstones.png.png" alt="أحجار سبأ" />
            <span><b>أحجار سبأ</b><small>SABA GEMS</small></span>
          </button>
          <div className="desktop-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ابحث عن حجر أو خاتم..." /><kbd>⌘ K</kbd></div>
          <div className="header-actions"><IconButton label="بحث" onClick={() => setShowSearch(!showSearch)}><Search size={20} /></IconButton><span className="currency-badge">ر.س</span><IconButton label="السلة" onClick={() => handleTab('cart')} className="cart-header"><ShoppingCart size={21} />{cartCount > 0 && <em>{cartCount}</em>}</IconButton></div>
        </div>
        {showSearch && <div className="mobile-search"><Search size={17} /><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ابحث عن قطعة نادرة..." /><IconButton label="إغلاق البحث" onClick={() => setShowSearch(false)}><X size={18} /></IconButton></div>}
      </header>

      {showInstall && <div className="install-banner"><div className="install-icon"><img src="/_saba-gems-natural-gemstones.png.png" alt="" /></div><div><strong>تجربة سبأ بين يديك</strong><span>ثبّت التطبيق على جوالك لتصفح أسرع</span></div><button type="button" className="gold-button compact" onClick={installApp}>تثبيت التطبيق</button><IconButton label="إغلاق" onClick={() => setShowInstall(false)}><X size={17} /></IconButton></div>}

      <main className="main-content">
        {pageSlug && activePage ? <CustomPage page={activePage} onBack={() => handleTab('home')} /> : tab === 'home' ? <HomeView slides={slides} heroIndex={heroIndex} setHeroIndex={setHeroIndex} products={products} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart} openProduct={setSelectedProduct} onCategory={(value) => { setCategoryFilter(value); setTab('categories'); }} onInstall={() => setShowInstall(true)} pages={pages} onPage={navigatePage} /> : tab === 'categories' ? <CategoriesView products={filteredProducts} categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter} showFilters={showFilters} setShowFilters={setShowFilters} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart} openProduct={setSelectedProduct} search={search} /> : tab === 'wishlist' ? <WishlistView products={products.filter((product) => wishlist.includes(product.id))} toggleWishlist={toggleWishlist} addToCart={addToCart} openProduct={setSelectedProduct} onExplore={() => handleTab('categories')} /> : <CartView cart={cart} setCart={setCart} total={cartTotal} settings={settings} orders={orders} setOrders={setOrders} notify={notify} />}
      </main>

      <footer className="site-footer"><div className="footer-brand"><img src="/_saba-gems-natural-gemstones.png.png" alt="أحجار سبأ" /><div><strong>أحجار سبأ</strong><span>نوادر الأحجار الكريمة .. من أعماق الأرض إلى عالمك.</span></div></div><div className="footer-links">{pages.filter((page) => page.placement === 'bottom').map((page) => <button type="button" key={page.id} onClick={() => navigatePage(page.slug)}>{page.title}</button>)}<a href={whatsappLink(settings.whatsapp, 'مرحباً، أود التواصل مع أحجار سبأ')} target="_blank" rel="noreferrer">تواصل معنا</a></div><div className="footer-bottom"><span>© 2025 أحجار سبأ — قطع أصلية تستحق أن تورث</span><span>دفع آمن · شحن موثوق · فحص أصالة</span></div></footer>
      <BottomNav tab={tab} setTab={handleTab} cartCount={cartCount} wishlistCount={wishlist.length} />
      {selectedProduct && <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} addToCart={addToCart} orderOnWhatsApp={orderOnWhatsApp} wishlist={wishlist} toggleWishlist={toggleWishlist} />}
      {toast && <div className="toast"><Check size={17} />{toast}</div>}
    </div>
  );
}

function HomeView({ slides, heroIndex, setHeroIndex, products, wishlist, toggleWishlist, addToCart, openProduct, onCategory, onInstall, pages, onPage }: { slides: HeroSlide[]; heroIndex: number; setHeroIndex: (value: number | ((value: number) => number)) => void; products: Product[]; wishlist: string[]; toggleWishlist: (id: string) => void; addToCart: (product: Product) => void; openProduct: (product: Product) => void; onCategory: (category: string) => void; onInstall: () => void; pages: StorePage[]; onPage: (slug: string) => void }) {
  const [time, setTime] = useState({ hours: 6, minutes: 42, seconds: 18 });
  useEffect(() => { const timer = window.setInterval(() => setTime((current) => { const total = current.hours * 3600 + current.minutes * 60 + current.seconds - 1; const next = total <= 0 ? 86399 : total; return { hours: Math.floor(next / 3600), minutes: Math.floor((next % 3600) / 60), seconds: next % 60 }; }), 1000); return () => window.clearInterval(timer); }, []);
  const featured = products.slice(0, 5);
  const best = products.slice(5).concat(products.slice(0, 2));
  const slide = slides[heroIndex] ?? defaultSlides[0];
  return <div className="home-page">
    <section className="hero-section" style={{ backgroundImage: `linear-gradient(90deg, rgba(11,11,11,.98) 8%, rgba(11,11,11,.73) 45%, rgba(11,11,11,.12)), url(${slide.image})` }}><div className="hero-copy"><span className="eyebrow"><Crown size={15} /> مختارات سبأ الملكية</span><h1>{slide.title}</h1><p>{slide.subtitle}</p><button type="button" className="gold-button" onClick={() => onCategory('الكل')}>{slide.cta}<ArrowLeft size={17} /></button></div><div className="hero-dots">{slides.map((item, index) => <button type="button" key={item.id} onClick={() => setHeroIndex(index)} className={index === heroIndex ? 'active' : ''} aria-label={`الشريحة ${index + 1}`} />)}</div><div className="hero-arrows"><IconButton label="الشريحة السابقة" onClick={() => setHeroIndex((heroIndex - 1 + slides.length) % slides.length)}><ChevronRight size={20} /></IconButton><IconButton label="الشريحة التالية" onClick={() => setHeroIndex((heroIndex + 1) % slides.length)}><ChevronLeft size={20} /></IconButton></div></section>
    <div className="trust-strip"><span><BadgeCheck size={20} /><b>طبيعي 100%</b><small>أحجار موثقة وأصلية</small></span><span><Truck size={20} /><b>شحن آمن</b><small>إلى جميع دول الخليج</small></span><span><Gem size={20} /><b>اختيار خبير</b><small>قطع منتقاة بعناية</small></span><span><MessageIcon /><b>استشارة خاصة</b><small>نساعدك في اختيارك</small></span></div>
    {pages.filter((page) => page.placement === 'top').map((page) => <button className="page-teaser top-page-teaser" type="button" key={page.id} onClick={() => onPage(page.slug)}><FileText size={18} /><span>{page.title}</span><small>{page.text.slice(0, 80)}...</small><ArrowLeft size={16} /></button>)}
    <section className="content-section categories-section"><SectionHeading eyebrow="اكتشف عالم سبأ" title="تصفح حسب القسم" action="كل الأقسام" onAction={() => onCategory('الكل')} /> <div className="category-grid">{categories.map((category) => <button type="button" className="category-card" key={category.id} onClick={() => onCategory(category.name)}><img src={category.image} alt={category.name} /><span><strong>{category.name}</strong><small>{category.subtitle}</small></span><ArrowLeft size={16} /></button>)}</div></section>
    <section className="flash-section"><div><span className="eyebrow light"><Zap size={15} /> وقت محدود</span><h2>نوادر اليوم</h2><p>قطعة واحدة، قصة واحدة، وسعر خاص حتى ينتهي العد.</p></div><div className="countdown"><div><b>{String(time.hours).padStart(2, '0')}</b><span>ساعة</span></div><i>:</i><div><b>{String(time.minutes).padStart(2, '0')}</b><span>دقيقة</span></div><i>:</i><div><b>{String(time.seconds).padStart(2, '0')}</b><span>ثانية</span></div></div><button type="button" className="outline-light" onClick={() => onCategory('الكل')}>تسوق العروض <ArrowLeft size={16} /></button></section>
    <section className="content-section"><SectionHeading eyebrow="مختارات جديدة" title="أحدث الأحجار" action="عرض الكل" onAction={() => onCategory('الكل')} /><ProductGrid products={featured} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart} openProduct={openProduct} /></section>
    <section className="editorial-banner"><div><span className="eyebrow">قصص من الأرض</span><h2>كل حجر له بصمته.<br /><em>اكتشف بصمتك.</em></h2><p>قطع طبيعية لا تتكرر، صممت لتبقى معك.</p><button type="button" className="dark-button" onClick={() => onCategory('أحجار كريمة')}>اكتشف مجموعتنا <ArrowLeft size={17} /></button></div><div className="editorial-art"><div className="art-glow" /><img src={imageUrls.goldRing} alt="خاتم فاخر" /></div></section>
    <section className="content-section"><SectionHeading eyebrow="اختيار العملاء" title="الأكثر مبيعاً" action="كل المنتجات" onAction={() => onCategory('الكل')} /><ProductGrid products={best.slice(0, 5)} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart} openProduct={openProduct} /></section>
    <section className="newsletter"><div className="newsletter-mark"><Sparkles size={24} /></div><div><span className="eyebrow">كن أول من يعرف</span><h2>أخبار القطع النادرة<br />تصل إلى بريدك أولاً</h2></div><form onSubmit={(event) => { event.preventDefault(); onInstall(); }}><input type="email" placeholder="بريدك الإلكتروني" required /><button type="submit" className="gold-button">انضم إلى سبأ <ArrowLeft size={16} /></button><small>باشتراكك توافق على استقبال أخبارنا الخاصة</small></form></section>
    <div className="mobile-install-cta"><div><strong>خلّ سبأ أقرب إليك</strong><span>تجربة أسرع على شاشة جوالك</span></div><button type="button" onClick={onInstall}>تثبيت التطبيق</button></div>
    {pages.filter((page) => page.placement === 'middle').map((page) => <button className="page-teaser" type="button" key={page.id} onClick={() => onPage(page.slug)}><FileText size={18} /><span>{page.title}</span><ArrowLeft size={16} /></button>)}
  </div>;
}

function MessageIcon() { return <span className="message-icon">•••</span>; }

function SectionHeading({ eyebrow, title, action, onAction }: { eyebrow: string; title: string; action?: string; onAction?: () => void }) { return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>{action && <button type="button" onClick={onAction}>{action}<ArrowLeft size={15} /></button>}</div>; }

function ProductGrid({ products, wishlist, toggleWishlist, addToCart, openProduct }: { products: Product[]; wishlist: string[]; toggleWishlist: (id: string) => void; addToCart: (product: Product) => void; openProduct: (product: Product) => void }) { return <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} isWishlisted={wishlist.includes(product.id)} onWishlist={() => toggleWishlist(product.id)} onAdd={() => addToCart(product)} onOpen={() => openProduct(product)} />)}</div>; }

function ProductCard({ product, isWishlisted, onWishlist, onAdd, onOpen }: { product: Product; isWishlisted: boolean; onWishlist: () => void; onAdd: () => void; onOpen: () => void }) { return <article className="product-card"><div className="product-image-wrap" onClick={onOpen}><img src={product.image} alt={product.name} /><div className="product-flags">{product.badge && <span>{product.badge}</span>}<span className="natural-flag"><BadgeCheck size={12} /> طبيعي</span></div><IconButton label={isWishlisted ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'} onClick={(event) => { event?.stopPropagation?.(); onWishlist(); }} active={isWishlisted} className="wishlist-button"> <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} /></IconButton><button type="button" className="quick-add" onClick={(event) => { event.stopPropagation(); onAdd(); }}><Plus size={16} /> إضافة سريعة</button></div><div className="product-info"><button type="button" className="product-name" onClick={onOpen}>{product.name}</button><span className="product-category">{product.subType} · {product.specs.origin}</span><div className="rating"><Star size={14} fill="currentColor" /> <b>{product.rating}</b><span>({product.reviews})</span></div><div className="price-row"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}<IconButton label="إضافة للسلة" onClick={onAdd} className="mini-cart"><ShoppingBag size={16} /></IconButton></div></div></article>; }

function CategoriesView({ products, categoryFilter, setCategoryFilter, showFilters, setShowFilters, wishlist, toggleWishlist, addToCart, openProduct, search }: { products: Product[]; categoryFilter: string; setCategoryFilter: (value: string) => void; showFilters: boolean; setShowFilters: (value: boolean) => void; wishlist: string[]; toggleWishlist: (id: string) => void; addToCart: (product: Product) => void; openProduct: (product: Product) => void; search: string }) { const filters = ['الكل', 'العقيق اليماني', 'خواتم رجالي', 'أحجار كريمة', 'سبح فاخرة', 'عقيق كبدي', 'مصور', 'شفة العبد', 'زمرد', 'ياقوت']; return <div className="catalog-page"><div className="catalog-head"><div><span className="eyebrow">اختيارك يبدأ من هنا</span><h1>{search ? `نتائج البحث عن «${search}»` : 'الأقسام والقطع النادرة'}</h1><p>تصفح المجموعة كاملة، واستخدم التصفية للوصول إلى قطعتك.</p></div><button type="button" className="filter-button" onClick={() => setShowFilters(true)}><Filter size={17} /> تصفية <span>{products.length}</span></button></div><div className="catalog-layout"><aside className={`filter-panel ${showFilters ? 'open' : ''}`}><div className="filter-mobile-head"><strong>التصفية</strong><IconButton label="إغلاق" onClick={() => setShowFilters(false)}><X size={18} /></IconButton></div><span className="filter-title">القسم</span>{filters.map((filter) => <button type="button" key={filter} className={categoryFilter === filter ? 'selected' : ''} onClick={() => { setCategoryFilter(filter); setShowFilters(false); }}>{filter}<ChevronLeft size={15} /></button>)}<div className="filter-divider" /><span className="filter-title">السعر</span><div className="price-range"><span>من 150 ر.س</span><span>إلى 2,000 ر.س</span></div><input type="range" min="150" max="2000" defaultValue="2000" /><div className="filter-divider" /><span className="filter-title">المقاس</span><div className="size-pills"><button type="button">8</button><button type="button">9</button><button type="button">10</button><button type="button">11</button><button type="button">12</button></div></aside>{showFilters && <button type="button" className="filter-backdrop" onClick={() => setShowFilters(false)} aria-label="إغلاق التصفية" /> }<div className="catalog-results"><div className="result-toolbar"><span><b>{products.length}</b> قطعة</span><button type="button">الأكثر صلة <ChevronDown size={15} /></button></div>{products.length ? <ProductGrid products={products} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart} openProduct={openProduct} /> : <EmptyState title="لم نجد هذه القطعة" text="جرّب البحث بكلمات أخرى أو تصفح كل المنتجات." action="عرض كل المنتجات" onAction={() => setCategoryFilter('الكل')} />}</div></div></div>; }

function WishlistView({ products, toggleWishlist, addToCart, openProduct, onExplore }: { products: Product[]; toggleWishlist: (id: string) => void; addToCart: (product: Product) => void; openProduct: (product: Product) => void; onExplore: () => void }) { return <div className="catalog-page"><div className="catalog-head"><div><span className="eyebrow">قطعك المحفوظة</span><h1>المفضلة</h1><p>احتفظ بالقطع التي لفتت عينك لتعود إليها حين تشاء.</p></div></div>{products.length ? <ProductGrid products={products} wishlist={products.map((item) => item.id)} toggleWishlist={toggleWishlist} addToCart={addToCart} openProduct={openProduct} /> : <EmptyState title="قائمتك بانتظار قطعة مميزة" text="اضغط على القلب بجوار أي قطعة لتحفظها هنا." action="استكشف المجموعة" onAction={onExplore} />}</div>; }

function EmptyState({ title, text, action, onAction }: { title: string; text: string; action: string; onAction: () => void }) { return <div className="empty-state"><div><Heart size={25} /></div><h2>{title}</h2><p>{text}</p><button type="button" className="dark-button" onClick={onAction}>{action}<ArrowLeft size={16} /></button></div>; }

function CartView({ cart, setCart, total, settings, orders, setOrders, notify }: { cart: CartItem[]; setCart: (items: CartItem[]) => void; total: number; settings: Settings; orders: Order[]; setOrders: (items: Order[]) => void; notify: (message: string) => void }) { const [promo, setPromo] = useState(''); const [discount, setDiscount] = useState(0); const [checkout, setCheckout] = useState(false); const [form, setForm] = useState({ name: '', location: '', phone: '', notes: '' }); const remaining = Math.max(0, settings.shippingThreshold - total); const updateQuantity = (id: string, size: string | undefined, delta: number) => setCart(cart.map((item) => item.id === id && item.selectedSize === size ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item)); const remove = (id: string, size: string | undefined) => setCart(cart.filter((item) => !(item.id === id && item.selectedSize === size))); const finalTotal = Math.max(0, total - discount); const submitOrder = (event: FormEvent) => { event.preventDefault(); const order: Order = { id: `SABA-${Date.now().toString().slice(-6)}`, date: new Date().toLocaleDateString('ar-SA'), customer: form, items: cart.map((item) => ({ name: item.name, quantity: item.quantity, price: item.price, selectedSize: item.selectedSize })), total: finalTotal, status: 'قيد المراجعة' }; setOrders([order, ...orders]); const invoice = `مرحباً أحجار سبأ، أرغب في تأكيد طلبي رقم ${order.id}\n\n${order.items.map((item) => `• ${item.name} × ${item.quantity}${item.selectedSize ? ` — مقاس ${item.selectedSize}` : ''} = ${formatPrice(item.price * item.quantity)}`).join('\n')}\n\nالإجمالي: ${formatPrice(finalTotal)}\nالاسم: ${form.name}\nالمدينة والدولة: ${form.location}\nالهاتف: ${form.phone}\nملاحظات: ${form.notes || 'لا يوجد'}`; setCart([]); window.open(whatsappLink(settings.whatsapp, invoice), '_blank', 'noopener,noreferrer'); notify('تم حفظ الطلب وتجهيز فاتورة الواتساب'); setCheckout(false); }; return <div className="cart-page"><div className="cart-head"><div><span className="eyebrow">خطوتك الأخيرة نحو القطعة</span><h1>السلة</h1></div>{cart.length > 0 && <span className="cart-count-label">{cart.reduce((sum, item) => sum + item.quantity, 0)} قطع</span>}</div>{!cart.length ? <EmptyState title="سلتك فارغة حالياً" text="أضف قطعة تستحق أن تكون جزءاً من مجموعتك." action="تصفح المنتجات" onAction={() => window.history.pushState({}, '', '/')} /> : <div className="cart-layout"><div className="cart-items"><div className={`shipping-progress ${remaining === 0 ? 'complete' : ''}`}><div><Truck size={18} /><span>{remaining === 0 ? 'مبروك، حصلت على شحن مجاني' : <>أضف <b>{formatPrice(remaining)}</b> لتحصل على شحن مجاني</>}</span></div><div className="progress-line"><span style={{ width: `${Math.min(100, (total / settings.shippingThreshold) * 100)}%` }} /></div></div>{cart.map((item) => <div className="cart-item" key={`${item.id}-${item.selectedSize}`}><img src={item.image} alt={item.name} /><div className="cart-item-detail"><span>{item.subType}</span><h3>{item.name}</h3>{item.selectedSize && <small>المقاس: {item.selectedSize}</small>}<strong>{formatPrice(item.price)}</strong><div className="quantity-control"><button type="button" onClick={() => updateQuantity(item.id, item.selectedSize, -1)}><Minus size={14} /></button><b>{item.quantity}</b><button type="button" onClick={() => updateQuantity(item.id, item.selectedSize, 1)}><Plus size={14} /></button></div></div><IconButton label="حذف القطعة" onClick={() => remove(item.id, item.selectedSize)} className="remove-item"><Trash2 size={17} /></IconButton></div>)}<div className="promo-box"><Tag size={18} /><div><strong>هل لديك كود خصم؟</strong><span>طبّق الكود على طلبك الآن</span></div><div className="promo-input"><input value={promo} onChange={(event) => setPromo(event.target.value.toUpperCase())} placeholder="SABA10" /><button type="button" onClick={() => { const value = settings.promoCodes[promo]; if (value) { setDiscount(Math.round(total * value / 100)); notify(`تم تطبيق خصم ${value}%`); } else notify('كود الخصم غير صحيح'); }}>تطبيق</button></div></div></div><aside className="order-summary"><h2>ملخص الطلب</h2><div><span>قيمة المنتجات</span><b>{formatPrice(total)}</b></div><div><span>الشحن</span><b className={remaining === 0 ? 'green' : ''}>{remaining === 0 ? 'مجاني' : 'يحدد لاحقاً'}</b></div>{discount > 0 && <div><span>الخصم</span><b className="green">-{formatPrice(discount)}</b></div>}<div className="summary-total"><span>الإجمالي</span><strong>{formatPrice(finalTotal)}</strong></div><button type="button" className="gold-button full" onClick={() => setCheckout(true)}>إتمام الطلب <ArrowLeft size={17} /></button><small><BadgeCheck size={14} /> طلبك يحفظ تلقائياً ويرسل عبر واتساب</small></aside></div>}{checkout && <CheckoutModal form={form} setForm={setForm} onClose={() => setCheckout(false)} onSubmit={submitOrder} />}</div>; }

function CheckoutModal({ form, setForm, onClose, onSubmit }: { form: { name: string; location: string; phone: string; notes: string }; setForm: (value: { name: string; location: string; phone: string; notes: string }) => void; onClose: () => void; onSubmit: (event: FormEvent) => void }) { return <div className="modal-backdrop"><form className="checkout-modal" onSubmit={onSubmit}><div className="modal-head"><div><span className="eyebrow">بيانات التوصيل</span><h2>أكمل طلبك بأمان</h2></div><IconButton label="إغلاق" onClick={onClose}><X size={20} /></IconButton></div><label>الاسم الكامل<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="مثال: محمد أحمد" /></label><label>الدولة والمدينة<input required value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="الرياض، المملكة العربية السعودية" /></label><label>رقم الجوال<input required type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="05xxxxxxxx" /></label><label>ملاحظات إضافية <span>اختياري</span><textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="مقاس الخاتم أو أي تفاصيل أخرى" rows={3} /></label><button type="submit" className="gold-button full">إتمام الطلب وإرساله عبر واتساب <ArrowLeft size={17} /></button><small className="secure-note"><LockIcon /> ستبقى بياناتك محفوظة ضمن طلبك فقط</small></form></div>; }

function LockIcon() { return <span className="lock-icon">•</span>; }

function ProductModal({ product, onClose, addToCart, orderOnWhatsApp, wishlist, toggleWishlist }: { product: Product; onClose: () => void; addToCart: (product: Product, selectedSize?: string) => void; orderOnWhatsApp: (product: Product) => void; wishlist: string[]; toggleWishlist: (id: string) => void }) { const [image, setImage] = useState(product.gallery[0] || product.image); const [size, setSize] = useState(product.sizes[0] || ''); return <div className="modal-backdrop product-modal-backdrop"><div className="product-modal"><IconButton label="إغلاق" onClick={onClose} className="modal-close"><X size={21} /></IconButton><div className="detail-gallery"><div className="detail-main-image"><img src={image} alt={product.name} /><span><Eye size={15} /> معاينة دقيقة</span></div><div className="gallery-thumbs">{product.gallery.map((item) => <button type="button" key={item} className={item === image ? 'active' : ''} onClick={() => setImage(item)}><img src={item} alt="" /></button>)}</div></div><div className="detail-copy"><div className="detail-kicker"><span>{product.subType}</span><button type="button" onClick={() => toggleWishlist(product.id)}><Heart size={18} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} /> {wishlist.includes(product.id) ? 'محفوظة' : 'احفظها'}</button></div><h2>{product.name}</h2><div className="detail-rating"><span><Star size={15} fill="currentColor" /> {product.rating}</span><small>{product.reviews} تقييمات موثقة</small></div><div className="detail-price"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}<span><BadgeCheck size={14} /> يشمل شهادة الأصالة</span></div>{product.sizes.length > 0 && <div className="size-select"><div><b>اختر مقاس الخاتم</b><button type="button">دليل المقاسات <ArrowLeft size={14} /></button></div><div>{product.sizes.map((item) => <button type="button" key={item} className={size === item ? 'active' : ''} onClick={() => setSize(item)}>{item}</button>)}</div></div>}<div className="spec-table"><h3>مواصفات القطعة</h3><div><span>الوزن</span><b>{product.specs.weight}</b><span>الأبعاد</span><b>{product.specs.dimensions}</b><span>المنشأ</span><b>{product.specs.origin}</b><span>المعالجة</span><b>{product.specs.treatment}</b><span>كود القطعة</span><b>{product.specs.code}</b></div></div><div className="video-inspection"><div><span className="play-mark">▶</span></div><span><b>فيديو معاينة الحجر</b><small>شاهد تفاصيل القطعة من جميع الزوايا</small></span><ChevronLeft size={17} /></div><div className="detail-actions"><button type="button" className="gold-button" onClick={() => { addToCart(product, size || undefined); onClose(); }}>أضف إلى السلة <ShoppingBag size={17} /></button><button type="button" className="whatsapp-button" onClick={() => orderOnWhatsApp(product)}>اطلب مباشرة عبر واتساب <MessageIcon /></button></div></div></div></div>; }

function CustomPage({ page, onBack }: { page: StorePage; onBack: () => void }) { return <div className="custom-page"><button type="button" className="back-link" onClick={onBack}><ArrowRight size={17} /> العودة للمتجر</button><div className="custom-page-hero"><img src={page.image} alt={page.title} /><div><span className="eyebrow light">من سبأ إليك</span><h1>{page.title}</h1></div></div><article><p>{page.text}</p><button type="button" className="gold-button" onClick={onBack}>{page.cta} <ArrowLeft size={16} /></button></article></div>; }

function BottomNav({ tab, setTab, cartCount, wishlistCount }: { tab: Tab; setTab: (tab: Tab) => void; cartCount: number; wishlistCount: number }) { return <nav className="bottom-nav"><button type="button" className={tab === 'home' ? 'active' : ''} onClick={() => setTab('home')}><Home size={20} /><span>الرئيسية</span></button><button type="button" className={tab === 'categories' ? 'active' : ''} onClick={() => setTab('categories')}><LayoutDashboard size={20} /><span>الأقسام</span></button><button type="button" className={`nav-cart ${tab === 'cart' ? 'active' : ''}`} onClick={() => setTab('cart')}><ShoppingCart size={20} />{cartCount > 0 && <em>{cartCount}</em>}<span>السلة</span></button><button type="button" className={tab === 'wishlist' ? 'active' : ''} onClick={() => setTab('wishlist')}><Heart size={20} />{wishlistCount > 0 && <em>{wishlistCount}</em>}<span>المفضلة</span></button></nav>; }

function AdminApp({ products, setProducts, orders, setOrders, settings, setSettings, pages, setPages, slides, setSlides }: { products: Product[]; setProducts: (items: Product[]) => void; orders: Order[]; setOrders: (items: Order[]) => void; settings: Settings; setSettings: (value: Settings) => void; pages: StorePage[]; setPages: (items: StorePage[]) => void; slides: HeroSlide[]; setSlides: (items: HeroSlide[]) => void }) { const [loggedIn, setLoggedIn] = useState(() => sessionStorage.getItem('saba-admin') === 'true'); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); if (!loggedIn) return <div className="admin-login" dir="rtl"><div className="admin-login-card"><img src="/_saba-gems-natural-gemstones.png.png" alt="أحجار سبأ" /><span className="eyebrow">مساحة الإدارة</span><h1>مرحباً بك في سبأ</h1><p>أدر متجرك وقطعك النادرة من مكان واحد.</p><form onSubmit={(event) => { event.preventDefault(); if (email === settings.adminEmail && password === settings.adminPassword) { sessionStorage.setItem('saba-admin', 'true'); setLoggedIn(true); } else window.alert('بيانات الدخول غير صحيحة'); }}><label>البريد الإلكتروني<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>كلمة المرور<input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label><button type="submit" className="gold-button full">دخول لوحة الإدارة <ArrowLeft size={17} /></button></form></div></div>; return <AdminDashboard products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} settings={settings} setSettings={setSettings} pages={pages} setPages={setPages} slides={slides} setSlides={setSlides} onLogout={() => { sessionStorage.removeItem('saba-admin'); setLoggedIn(false); }} />; }

type AdminTab = 'overview' | 'products' | 'orders' | 'content' | 'settings';

function AdminDashboard({ products, setProducts, orders, setOrders, settings, setSettings, pages, setPages, slides, setSlides, onLogout }: { products: Product[]; setProducts: (items: Product[]) => void; orders: Order[]; setOrders: (items: Order[]) => void; settings: Settings; setSettings: (value: Settings) => void; pages: StorePage[]; setPages: (items: StorePage[]) => void; slides: HeroSlide[]; setSlides: (items: HeroSlide[]) => void; onLogout: () => void }) { const [tab, setTab] = useState<AdminTab>('overview'); const nav = [{ id: 'overview' as AdminTab, label: 'الإحصائيات', icon: BarChart3 }, { id: 'products' as AdminTab, label: 'المنتجات', icon: Gem }, { id: 'orders' as AdminTab, label: 'الطلبات', icon: ClipboardList }, { id: 'content' as AdminTab, label: 'الصفحات والمظهر', icon: FileText }, { id: 'settings' as AdminTab, label: 'الإعدادات والأقسام', icon: Settings }]; return <div className="admin-shell" dir="rtl"><aside className="admin-sidebar"><div className="admin-brand"><img src="/_saba-gems-natural-gemstones.png.png" alt="أحجار سبأ" /><div><strong>أحجار سبأ</strong><span>لوحة الإدارة</span></div></div><nav>{nav.map(({ id, label, icon: Icon }) => <button type="button" key={id} onClick={() => setTab(id)} className={tab === id ? 'active' : ''}><Icon size={18} />{label}</button>)}</nav><button type="button" className="admin-logout" onClick={onLogout}><LogOut size={17} />تسجيل الخروج</button></aside><main className="admin-main"><header className="admin-topbar"><div><span className="eyebrow">مساحة التحكم</span><h1>{nav.find((item) => item.id === tab)?.label}</h1></div><a href="/" className="view-store"><Eye size={17} /> معاينة المتجر</a></header>{tab === 'overview' && <AdminOverview products={products} orders={orders} setTab={setTab} />} {tab === 'products' && <AdminProducts products={products} setProducts={setProducts} />} {tab === 'orders' && <AdminOrders orders={orders} setOrders={setOrders} />} {tab === 'content' && <AdminContent settings={settings} setSettings={setSettings} pages={pages} setPages={setPages} slides={slides} setSlides={setSlides} />} {tab === 'settings' && <AdminSettings settings={settings} setSettings={setSettings} />}</main></div>; }

function AdminOverview({ products, orders, setTab }: { products: Product[]; orders: Order[]; setTab: (tab: AdminTab) => void }) { const sales = orders.reduce((sum, order) => sum + order.total, 0); return <div className="admin-view"><div className="stats-grid"><div><span>إجمالي المبيعات</span><strong>{formatPrice(sales)}</strong><small className="green">من الطلبات المسجلة</small><CircleDollarSign /></div><div><span>عدد الطلبات</span><strong>{orders.length}</strong><small>طلب محفوظ</small><ClipboardList /></div><div><span>المنتجات النشطة</span><strong>{products.length}</strong><small>قطعة في المتجر</small><Package /></div><div><span>المفضلة</span><strong>—</strong><small>تظهر في المتجر مباشرة</small><Heart /></div></div><div className="admin-grid-two"><section className="admin-card"><div className="admin-card-head"><div><span className="eyebrow">حركة المتجر</span><h2>آخر الطلبات</h2></div><button type="button" onClick={() => setTab('orders')}>كل الطلبات <ArrowLeft size={15} /></button></div>{orders.length ? orders.slice(0, 5).map((order) => <div className="order-row" key={order.id}><div className="order-id"><span>{order.id}</span><small>{order.date}</small></div><strong>{formatPrice(order.total)}</strong><span className={`status ${order.status === 'مكتمل' ? 'done' : ''}`}>{order.status}</span></div>) : <div className="admin-empty"><ClipboardList size={23} /><p>ستظهر الطلبات الجديدة هنا</p></div>}</section><section className="admin-card quick-actions"><div className="admin-card-head"><div><span className="eyebrow">اختصارات</span><h2>إدارة سريعة</h2></div></div><button type="button" onClick={() => setTab('products')}><Plus size={18} /><span><b>إضافة منتج جديد</b><small>أضف قطعة إلى المجموعة</small></span><ArrowLeft size={16} /></button><button type="button" onClick={() => setTab('content')}><ImagePlus size={18} /><span><b>تحديث الواجهة</b><small>صور العرض والإعلانات</small></span><ArrowLeft size={16} /></button><button type="button" onClick={() => setTab('settings')}><Settings size={18} /><span><b>إعدادات المتجر</b><small>الشحن والأكواد والأقسام</small></span><ArrowLeft size={16} /></button></section></div></div>; }

function ImageUpload({ value, onChange, multiple = false }: { value?: string | string[]; onChange: (value: string | string[]) => void; multiple?: boolean }) { const preview = Array.isArray(value) ? value : value ? [value] : []; const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => { const files = Array.from(event.target.files ?? []); const images = await Promise.all(files.map(compressImage)); onChange(multiple ? images : images[0] ?? ''); }; return <div className="image-upload"><div className="upload-previews">{preview.map((image, index) => <div key={`${image}-${index}`}><img src={image} alt="معاينة" /><button type="button" onClick={() => onChange(multiple ? preview.filter((_, itemIndex) => itemIndex !== index) : '')}><X size={13} /></button></div>)}<label className="upload-trigger"><Upload size={18} /><span>اختيار صورة من المعرض</span><small>يتم ضغطها تلقائياً</small><input type="file" accept="image/*" multiple={multiple} onChange={handleFiles} /></label></div></div>; }

function blankProduct(): Product { return { id: `p-${Date.now()}`, name: '', category: 'العقيق اليماني', subType: 'عقيق كبدي', price: 0, image: '', gallery: [], rating: 5, reviews: 0, stock: 1, specs: { weight: '', dimensions: '', origin: 'اليمن', treatment: 'طبيعي 100%', code: `SG-${Date.now().toString().slice(-4)}` }, sizes: [] }; }

function AdminProducts({ products, setProducts }: { products: Product[]; setProducts: (items: Product[]) => void }) { const [editing, setEditing] = useState<Product | null>(null); const save = (event: FormEvent) => { event.preventDefault(); if (!editing?.name || !editing.price || !editing.image) return; const exists = products.some((product) => product.id === editing.id); setProducts(exists ? products.map((product) => product.id === editing.id ? editing : product) : [editing, ...products]); setEditing(null); }; return <div className="admin-view"><div className="admin-toolbar"><div><span>{products.length} منتج</span><small>كل التعديلات تظهر في المتجر فوراً</small></div><button type="button" className="gold-button" onClick={() => setEditing(blankProduct())}><Plus size={17} /> إضافة منتج</button></div><div className="admin-product-list">{products.map((product) => <div className="admin-product-row" key={product.id}><img src={product.image} alt={product.name} /><div><strong>{product.name}</strong><span>{product.subType} · {formatPrice(product.price)}</span></div><span className={product.stock < 4 ? 'low-stock' : ''}>{product.stock} في المخزون</span><button type="button" onClick={() => setEditing(product)}><Pencil size={16} /></button><button type="button" className="danger-button" onClick={() => setProducts(products.filter((item) => item.id !== product.id))}><Trash2 size={16} /></button></div>)}</div>{editing && <ProductEditor product={editing} setProduct={setEditing} onSave={save} onClose={() => setEditing(null)} />}</div>; }

function ProductEditor({ product, setProduct, onSave, onClose }: { product: Product; setProduct: (product: Product | null) => void; onSave: (event: FormEvent) => void; onClose: () => void }) { const update = (patch: Partial<Product>) => setProduct({ ...product, ...patch }); return <div className="editor-panel"><div className="editor-head"><div><span className="eyebrow">بيانات القطعة</span><h2>{product.name ? 'تعديل المنتج' : 'منتج جديد'}</h2></div><IconButton label="إغلاق" onClick={onClose}><X size={19} /></IconButton></div><form onSubmit={onSave} className="admin-form"><div className="form-two"><label>اسم المنتج<input required value={product.name} onChange={(event) => update({ name: event.target.value })} /></label><label>القسم<select value={product.category} onChange={(event) => update({ category: event.target.value })}><option>العقيق اليماني</option><option>خواتم رجالي</option><option>أحجار كريمة</option><option>سبح فاخرة</option></select></label><label>نوع الحجر<input value={product.subType} onChange={(event) => update({ subType: event.target.value })} /></label><label>السعر بالر.س<input required type="number" value={product.price || ''} onChange={(event) => update({ price: Number(event.target.value) })} /></label><label>السعر القديم<input type="number" value={product.oldPrice || ''} onChange={(event) => update({ oldPrice: Number(event.target.value) || undefined })} /></label><label>المخزون<input type="number" value={product.stock} onChange={(event) => update({ stock: Number(event.target.value) })} /></label><label>الوزن<input value={product.specs.weight} onChange={(event) => update({ specs: { ...product.specs, weight: event.target.value } })} /></label><label>المنشأ<input value={product.specs.origin} onChange={(event) => update({ specs: { ...product.specs, origin: event.target.value } })} /></label></div><label>صور المنتج <ImageUpload multiple value={product.gallery} onChange={(value) => { const gallery = Array.isArray(value) ? value : [value]; update({ gallery, image: gallery[0] || product.image }); }} /></label><label>الشارة<input value={product.badge || ''} onChange={(event) => update({ badge: event.target.value })} placeholder="الأكثر مبيعاً" /></label><button type="submit" className="gold-button full">حفظ المنتج <Check size={17} /></button></form></div>; }

function AdminOrders({ orders, setOrders }: { orders: Order[]; setOrders: (items: Order[]) => void }) { const statuses: Order['status'][] = ['قيد المراجعة', 'تم التجهيز', 'تم الشحن', 'مكتمل']; return <div className="admin-view"><div className="admin-toolbar"><div><span>{orders.length} طلب</span><small>تحديث حالة الطلب يحفظ فوراً</small></div></div><div className="orders-table">{orders.length ? orders.map((order) => <div className="admin-order-card" key={order.id}><div className="order-card-top"><div><strong>{order.id}</strong><small>{order.date} · {order.customer.name}</small></div><b>{formatPrice(order.total)}</b></div><div className="order-products">{order.items.map((item) => <span key={`${order.id}-${item.name}`}>{item.name} × {item.quantity}</span>)}</div><div className="order-card-bottom"><span><UserRound size={15} /> {order.customer.phone}</span><span><Truck size={15} /> {order.customer.location}</span><select value={order.status} onChange={(event) => setOrders(orders.map((item) => item.id === order.id ? { ...item, status: event.target.value as Order['status'] } : item))}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></div></div>) : <div className="admin-empty large"><ClipboardList size={30} /><h2>لا توجد طلبات حتى الآن</h2><p>ستظهر طلبات العملاء المحفوظة من المتجر هنا.</p></div>}</div></div>; }

function AdminContent({ settings, setSettings, pages, setPages, slides, setSlides }: { settings: Settings; setSettings: (value: Settings) => void; pages: StorePage[]; setPages: (items: StorePage[]) => void; slides: HeroSlide[]; setSlides: (items: HeroSlide[]) => void }) { const [newPage, setNewPage] = useState<StorePage | null>(null); const updateSlide = (id: string, patch: Partial<HeroSlide>) => setSlides(slides.map((slide) => slide.id === id ? { ...slide, ...patch } : slide)); return <div className="admin-view"><section className="admin-card content-manager"><div className="admin-card-head"><div><span className="eyebrow">الرسائل التي يراها زوارك</span><h2>شريط الإعلانات</h2></div></div>{settings.announcement.map((item, index) => <div className="inline-field" key={`${item}-${index}`}><input value={item} onChange={(event) => setSettings({ ...settings, announcement: settings.announcement.map((announcement, itemIndex) => itemIndex === index ? event.target.value : announcement) })} /><button type="button" onClick={() => setSettings({ ...settings, announcement: settings.announcement.filter((_, itemIndex) => itemIndex !== index) })}><Trash2 size={16} /></button></div>)}<button type="button" className="text-button" onClick={() => setSettings({ ...settings, announcement: [...settings.announcement, 'رسالة جديدة لعملائك'] })}><Plus size={16} /> إضافة إعلان</button></section><section className="admin-card content-manager"><div className="admin-card-head"><div><span className="eyebrow">الواجهة الرئيسية</span><h2>صور العرض المتحركة</h2></div></div>{slides.map((slide) => <div className="slide-editor" key={slide.id}><ImageUpload value={slide.image} onChange={(value) => updateSlide(slide.id, { image: String(value) })} /><div><label>العنوان<input value={slide.title} onChange={(event) => updateSlide(slide.id, { title: event.target.value })} /></label><label>الوصف<input value={slide.subtitle} onChange={(event) => updateSlide(slide.id, { subtitle: event.target.value })} /></label><label>زر الدعوة<input value={slide.cta} onChange={(event) => updateSlide(slide.id, { cta: event.target.value })} /></label></div></div>)}</section><section className="admin-card content-manager"><div className="admin-card-head"><div><span className="eyebrow">محتوى المتجر</span><h2>الصفحات المخصصة</h2></div><button type="button" className="gold-button compact" onClick={() => setNewPage({ id: `page-${Date.now()}`, title: '', slug: '', text: '', image: '', cta: 'اكتشف المزيد', placement: 'bottom' })}><Plus size={16} /> صفحة جديدة</button></div>{pages.map((page) => <div className="page-admin-row" key={page.id}><div><strong>{page.title}</strong><span>/page/{page.slug} · {page.placement === 'bottom' ? 'الفوتر' : page.placement === 'middle' ? 'وسط المتجر' : 'أعلى المتجر'}</span></div><button type="button" onClick={() => setNewPage(page)}><Pencil size={16} /></button><button type="button" className="danger-button" onClick={() => setPages(pages.filter((item) => item.id !== page.id))}><Trash2 size={16} /></button></div>)}</section>{newPage && <PageEditor page={newPage} setPage={setNewPage} onClose={() => setNewPage(null)} onSave={() => { if (!newPage.title || !newPage.slug) return; setPages(pages.some((page) => page.id === newPage.id) ? pages.map((page) => page.id === newPage.id ? newPage : page) : [...pages, newPage]); setNewPage(null); }} />}</div>; }

function PageEditor({ page, setPage, onClose, onSave }: { page: StorePage; setPage: (page: StorePage | null) => void; onClose: () => void; onSave: () => void }) { const update = (patch: Partial<StorePage>) => setPage({ ...page, ...patch }); return <div className="editor-panel"><div className="editor-head"><div><span className="eyebrow">منشئ الصفحات</span><h2>{page.title || 'صفحة جديدة'}</h2></div><IconButton label="إغلاق" onClick={onClose}><X size={19} /></IconButton></div><div className="admin-form"><div className="form-two"><label>عنوان الصفحة<input value={page.title} onChange={(event) => update({ title: event.target.value })} /></label><label>الرابط<input value={page.slug} onChange={(event) => update({ slug: event.target.value.replace(/\s/g, '-') })} placeholder="about" /></label><label>نص الصفحة<textarea rows={5} value={page.text} onChange={(event) => update({ text: event.target.value })} /></label><label>مكان الظهور<select value={page.placement} onChange={(event) => update({ placement: event.target.value as StorePage['placement'] })}><option value="top">أعلى المتجر</option><option value="middle">وسط المتجر</option><option value="bottom">أسفل المتجر / الفوتر</option></select></label></div><label>صورة الصفحة<ImageUpload value={page.image} onChange={(value) => update({ image: String(value) })} /></label><button type="button" className="gold-button full" onClick={onSave}>حفظ الصفحة <Check size={17} /></button></div></div>; }

function AdminSettings({ settings, setSettings }: { settings: Settings; setSettings: (value: Settings) => void }) { const [form, setForm] = useState(settings); const save = (event: FormEvent) => { event.preventDefault(); setSettings(form); window.alert('تم حفظ إعدادات المتجر'); }; const presets = [{ name: 'ثيم سبأ الملكي', primary: '#0B0B0B', accent: '#D4AF37' }, { name: 'ثيم العقيق الدافئ', primary: '#281313', accent: '#B85C38' }, { name: 'ثيم الزمرد الفاخر', primary: '#0D2823', accent: '#B9A45B' }, { name: 'الوضع الليلي الكامل', primary: '#050505', accent: '#E2C46B' }]; return <div className="admin-view"><form className="settings-form" onSubmit={save}><section className="admin-card"><div className="admin-card-head"><div><span className="eyebrow">هوية المتجر</span><h2>الإعدادات العامة</h2></div></div><div className="form-two"><label>اسم المتجر<input value={form.storeName} onChange={(event) => setForm({ ...form, storeName: event.target.value })} /></label><label>رقم واتساب الطلبات<input value={form.whatsapp} onChange={(event) => setForm({ ...form, whatsapp: event.target.value })} /></label><label>حد الشحن المجاني<input type="number" value={form.shippingThreshold} onChange={(event) => setForm({ ...form, shippingThreshold: Number(event.target.value) })} /></label><label>أكواد الخصم<input value={Object.entries(form.promoCodes).map(([code, value]) => `${code}:${value}`).join(', ')} onChange={(event) => { const codes: Record<string, number> = {}; event.target.value.split(',').forEach((item) => { const [code, value] = item.trim().split(':'); if (code && value) codes[code.toUpperCase()] = Number(value); }); setForm({ ...form, promoCodes: codes }); }} placeholder="SABA10:10, WELCOME:5" /></label></div></section><section className="admin-card"><div className="admin-card-head"><div><span className="eyebrow">مظهر المتجر</span><h2>الثيمات والألوان</h2></div></div><div className="theme-presets">{presets.map((preset) => <button type="button" key={preset.name} onClick={() => setForm({ ...form, primary: preset.primary, accent: preset.accent, theme: preset.name })} className={form.theme === preset.name ? 'active' : ''}><span style={{ background: preset.primary }} /><span style={{ background: preset.accent }} /><b>{preset.name}</b>{form.theme === preset.name && <Check size={14} />}</button>)}</div><div className="color-pickers"><label>اللون الأساسي<input type="color" value={form.primary} onChange={(event) => setForm({ ...form, primary: event.target.value })} /></label><label>لون التفاصيل<input type="color" value={form.accent} onChange={(event) => setForm({ ...form, accent: event.target.value })} /></label></div></section><section className="admin-card"><div className="admin-card-head"><div><span className="eyebrow">حماية الدخول</span><h2>بيانات المدير</h2></div></div><div className="form-two"><label>البريد الإلكتروني<input type="email" value={form.adminEmail} onChange={(event) => setForm({ ...form, adminEmail: event.target.value })} /></label><label>كلمة المرور الجديدة<input type="password" value={form.adminPassword} onChange={(event) => setForm({ ...form, adminPassword: event.target.value })} /></label></div></section><button type="submit" className="gold-button">حفظ كل الإعدادات <Check size={17} /></button></form></div>; }

export default App;
