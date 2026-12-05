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
  Trash2,
  Truck,
  Upload,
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

type StoreSettings = {
  storeName: string;
  logo: string;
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
type AdminTab = 'overview' | 'products' | 'orders' | 'content' | 'settings';

const imageUrls = {
  rings: 'https://pexels.com',
  red: 'https://pexels.com',
  jade: 'https://pexels.com',
  diamond: 'https://pexels.com',
  goldRing: 'https://pexels.com',
  gems: 'https://pexels.com',
  silver: 'https://pexels.com',
  amber: 'https://pexels.com',
};

const initialCategories: Category[] = [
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

const defaultSettings: StoreSettings = {
  storeName: 'أحجار سبأ',
  logo: '/_saba-gems-natural-gemstones.png.png',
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
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage quota edge cases
    }
  }, [key, value]);
  return [value, setValue] as const;
}

function formatPrice(value: number) {
  return `${value.toLocaleString('ar-SA')} ر.س`;
}

function whatsappLink(number: string, text: string) {
