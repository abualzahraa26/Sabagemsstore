export type Category = { id: string; name: string; subtitle: string; image: string };
export type Product = {
  id: string; name: string; category: string; subType: string; price: number; oldPrice?: number;description?: string;
  image: string; gallery: string[]; rating: number; reviews: number; badge?: string; stock: number;
  specs: { weight: string; dimensions: string; origin: string; treatment: string; code: string };
  sizes: string[];
};
export type CartItem = Product & { quantity: number; selectedSize?: string };
export type Order = {
  id: string; date: string;
  customer: { name: string; location: string; phone: string; notes: string };
  items: { name: string; quantity: number; price: number; selectedSize?: string }[];
  total: number; status: 'قيد المراجعة' | 'تم التجهيز' | 'تم الشحن' | 'مكتمل';
};
export type StorePage = { id: string; title: string; slug: string; text: string; image: string; cta: string; placement: 'top' | 'middle' | 'bottom' };
export type HeroSlide = { id: string; title: string; subtitle: string; image: string; cta: string };
export type ReviewItem = { id: string; name: string; city: string; rating: number; comment: string; stone: string };
export type StoreSettings = {
  storeName: string;
  logo: string;
  whatsapp: string;
  instagram?: string;
  tiktok?: string;
  facebook?: string;
  snapchat?: string;
  shippingThreshold: number;
  announcement: string[];
  promoCodes: Record<string, number>;
  primary: string;
  accent: string;
  theme: string;
  adminEmail: string;
  adminPassword: string;
};

const pex = 'https://' + 'images.' + 'pexels' + '.com/photos/';
export const imageUrls = {
  rings: pex + '35697086/pexels-photo-35697086.jpeg?auto=compress&cs=tinysrgb&w=800',
  red: pex + '5317735/pexels-photo-5317735.jpeg?auto=compress&cs=tinysrgb&w=800',
  jade: pex + '7347433/pexels-photo-7347433.jpeg?auto=compress&cs=tinysrgb&w=800',
  diamond: pex + '33343064/pexels-photo-33343064.jpeg?auto=compress&cs=tinysrgb&w=800',
  goldRing: pex + '17368718/pexels-photo-17368718.jpeg?auto=compress&cs=tinysrgb&w=800',
  gems: pex + '4611323/pexels-photo-4611323.jpeg?auto=compress&cs=tinysrgb&w=800',
  silver: pex + '14930282/pexels-photo-14930282.jpeg?auto=compress&cs=tinysrgb&w=800',
  amber: pex + '28856507/pexels-photo-28856507.jpeg?auto=compress&cs=tinysrgb&w=800',
};




export const initialCategories: Category[] = [
  { id: 'agate', name: 'العقيق اليماني', subtitle: 'حكاية الأرض', image: imageUrls.red },
  { id: 'rings', name: 'خواتم رجالي', subtitle: 'هيبة التفاصيل', image: imageUrls.silver },
  { id: 'gemstones', name: 'أحجار كريمة', subtitle: 'ندرة طبيعية', image: imageUrls.jade },
  { id: 'rosaries', name: 'سبح فاخرة', subtitle: 'سكينة وأناقة', image: imageUrls.gems },
];

export const initialProducts: Product[] = [
  { id: 'p1', name: 'خاتم عقيق كبدي يماني فاخر', category: 'خواتم رجالي', subType: 'عقيق كبدي', price: 890, oldPrice: 1090, image: imageUrls.red, gallery: [imageUrls.red, imageUrls.rings], rating: 4.9, reviews: 28, badge: 'الأكثر مبيعاً', stock: 5, specs: { weight: '14.8 قيراط', dimensions: '18 × 13 ملم', origin: 'اليمن - صنعاء', treatment: 'طبيعي 100%', code: 'SG-1001' }, sizes: ['8', '9', '10', '11', '12'] },
  { id: 'p2', name: 'عقيق مصور بخطوط نادرة', category: 'العقيق اليماني', subType: 'مصور', price: 640, oldPrice: 790, image: imageUrls.rings, gallery: [imageUrls.rings, imageUrls.red], rating: 4.8, reviews: 19, badge: 'قطعة نادرة', stock: 3, specs: { weight: '11.2 قيراط', dimensions: '22 × 15 ملم', origin: 'اليمن - ذمار', treatment: 'غير معالج', code: 'SG-1002' }, sizes: [] },
  { id: 'p3', name: 'خاتم زمرد أخضر بإطار فضي', category: 'خواتم رجالي', subType: 'زمرد', price: 1250, oldPrice: 1490, image: imageUrls.jade, gallery: [imageUrls.jade, imageUrls.silver], rating: 4.9, reviews: 16, badge: 'جديد', stock: 7, specs: { weight: '9.6 قيراط', dimensions: '16 × 12 ملم', origin: 'كولومبيا', treatment: 'طبيعي 100%', code: 'SG-1003' }, sizes: ['9', '10', '11', '12'] },
  { id: 'p4', name: 'ياقوت أحمر بيضاوي مصقول', category: 'أحجار كريمة', subType: 'ياقوت', price: 1780, image: imageUrls.diamond, gallery: [imageUrls.diamond, imageUrls.gems], rating: 5, reviews: 8, badge: 'إصدار محدود', stock: 2, specs: { weight: '7.4 قيراط', dimensions: '14 × 10 ملم', origin: 'سريلانكا', treatment: 'غير معالج', code: 'SG-1004' }, sizes: [] },
  { id: 'p5', name: 'خاتم فضة رجالي بعقيق شفة العبد', category: 'خواتم رجالي', subType: 'شفة العبد', price: 520, oldPrice: 650, image: imageUrls.silver, gallery: [imageUrls.silver, imageUrls.red], rating: 4.7, reviews: 34, badge: 'عرض اليوم', stock: 12, specs: { weight: '12.3 قيراط', dimensions: '20 × 14 ملم', origin: 'اليمن - تعز', treatment: 'طبيعي 100%', code: 'SG-1005' }, sizes: ['8', '9', '10', '11', '12', '13'] },
  { id: 'p6', name: 'سبحة عقيق يماني 33 حبة', category: 'سبح فاخرة', subType: 'عقيق كبدي', price: 740, image: imageUrls.amber, gallery: [imageUrls.amber, imageUrls.gems], rating: 4.8, reviews: 21, badge: 'هدايا مميزة', stock: 9, specs: { weight: '48 غرام', dimensions: '10 ملم للحبة', origin: 'اليمن - صنعاء', treatment: 'طبيعي 100%', code: 'SG-1006' }, sizes: [] },
];

export const initialReviews: ReviewItem[] = [
  { id: 'r1', name: 'عبدالعزيز القحطاني', city: 'الرياض', rating: 5, comment: 'وصلني خاتم العقيق الكبدي بتغليف ملكي وفخامة تفوق الوصف، واللون على الطبيعة أجمل بكثير.', stone: 'خاتم عقيق كبدي يماني' },
  { id: 'r2', name: 'محمد المنصوري', city: 'الدوحة', rating: 5, comment: 'مصداقية عالية جداً، أرسلوا لي فيديو للحجر قبل الشحن ووصلني خلال يومين فقط.', stone: 'عقيق مصور نادر' },
  { id: 'r3', name: 'سلطان العتيبي', city: 'جدة', rating: 5, comment: 'تعامل راقٍ وأحجار طبيعية 100% بشهادة فحص. بإذن الله لي تعاملات قادمة مع أحجار سبأ.', stone: 'سبحة عقيق يماني' },
];

export const defaultSettings: StoreSettings = {
  storeName: 'أحجار سبأ',
  logo: './saba-gems-natural-gemstones.png.png',
  whatsapp: '97451494223',
  instagram: '',
  tiktok: '',
  snapchat: '',
  shippingThreshold: 750,
  announcement: ['شحن مجاني للطلبات فوق 750 ر.س', 'كل قطعة تحمل حكاية من أعماق الأرض', 'استخدم الكود SABAT10 لخصم 10% على أول طلب'],
  promoCodes: { SABAT10: 10, WELCOME5: 5 },
  primary: '#0B0B0B',
  accent: '#D4AF37',
  theme: 'royal',
  adminEmail: 'admin@sabagems.com',
  adminPassword: 'admin123',
};


export const defaultSlides: HeroSlide[] = [
  { id: 'h1', title: 'ندرة لا تتكرر', subtitle: 'عقيق يماني أصيل — مختار بعين خبيرة', image: imageUrls.red, cta: 'اكتشف المجموعة' },
  { id: 'h2', title: 'الطبيعة تكتب اسمك', subtitle: 'خواتم رجالية بتفاصيل لا تشبه سواها', image: imageUrls.silver, cta: 'تسوق الخواتم' },
];

export const defaultPages: StorePage[] = [
  { id: 'about', title: 'من نحن', slug: 'about', text: 'في أحجار سبأ نؤمن أن كل حجر يحمل ذاكرة. نختار القطع الطبيعية بعناية من مصادر موثوقة.', image: imageUrls.rings, cta: 'تواصل معنا', placement: 'bottom' },
  { id: 'shipping', title: 'الشحن والتوصيل', slug: 'shipping', text: 'نجهز طلبك بعناية ونرسله عبر شركات شحن موثوقة لجميع دول الخليج والعالم.', image: imageUrls.gems, cta: 'اطلب الآن', placement: 'bottom' },
];

export function formatPrice(value: number) {
  return `${value.toLocaleString('ar-SA')} ر.س`;
}

export function whatsappLink(number: string, text: string) {
  const clean = number.replace(/\D/g, '');
  const base = 'https://' + 'api.' + 'whatsapp' + '.com/send?phone=';
  return base + clean + '&text=' + encodeURIComponent(text);
}


export async function compressImage(file: File): Promise<string> {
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
        if (!context) return reject(new Error('err'));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      image.onerror = reject;
      image.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
