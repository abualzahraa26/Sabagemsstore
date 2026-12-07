import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowLeft, BarChart3, ClipboardList, Crown, Eye, FileText, Gem, ImagePlus, LogOut, Package, Pencil, Plus, Settings, Star, Trash2, Upload } from 'lucide-react';
import { compressImage, formatPrice, imageUrls, type Category, type HeroSlide, type Order, type Product, type ReviewItem, type StorePage, type StoreSettings } from './storeData';

type AdminTab = 'overview' | 'products' | 'orders' | 'content' | 'settings';

export function AdminPanel({
  categories, setCategories, products, setProducts, orders, setOrders,
  settings, setSettings, pages, setPages, slides, setSlides,
  reviews, setReviews, subscribers,
}: {
  categories: Category[]; setCategories: (v: Category[]) => void;
  products: Product[]; setProducts: (v: Product[]) => void;
  orders: Order[]; setOrders: (v: Order[]) => void;
  settings: StoreSettings; setSettings: (v: StoreSettings) => void;
  pages: StorePage[]; setPages: (v: StorePage[]) => void;
  slides: HeroSlide[]; setSlides: (v: HeroSlide[]) => void;
  reviews: ReviewItem[]; setReviews: (v: ReviewItem[]) => void;
  subscribers: string[];
}) {
  const [loggedIn, setLoggedIn] = useState(() => sessionStorage.getItem('saba-admin') === 'true');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tab, setTab] = useState<AdminTab>('settings');

  const [catName, setCatName] = useState('');
  const [catSub, setCatSub] = useState('');
  const [catImg, setCatImg] = useState(imageUrls.red);
  const [editCatId, setEditCatId] = useState<string | null>(null);

  const [pTitle, setPTitle] = useState('');
  const [pSlug, setPSlug] = useState('');
  const [pText, setPText] = useState('');
  const [pPlace, setPPlace] = useState<'top' | 'middle' | 'bottom'>('bottom');
  const [pImg, setPImg] = useState(imageUrls.rings);

    const [prodName, setProdName] = useState('');
  const [prodCat, setProdCat] = useState(categories[0]?.name || 'العقيق اليماني');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImg, setProdImg] = useState(imageUrls.red);


  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('الرياض');
  const [revComment, setRevComment] = useState('');
  const [revStone, setRevStone] = useState('عقيق يماني');

  const [sName, setSName] = useState(settings.storeName);
  const [sWa, setSWa] = useState(settings.whatsapp);
    const [sInsta, setSInsta] = useState(settings.instagram || '');
    const [sFb, setSFb] = useState(settings.facebook || '');
  const [sTiktok, setSTiktok] = useState(settings.tiktok || '');
  const [sSnap, setSSnap] = useState(settings.snapchat || '');
  const [sPass, setSPass] = useState(settings.adminPassword);
  const [annText, setAnnText] = useState(settings.announcement.join(' | '));

  if (!loggedIn) {
    return (
      <div className="admin-login" dir="rtl">
        <div className="admin-login-card">
          {settings.logo ? <img src={settings.logo} alt={settings.storeName} /> : <Crown size={36} />}
          <span className="eyebrow">مساحة الإدارة</span>
          <h1>مرحباً بك في {settings.storeName}</h1>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (email === settings.adminEmail && password === settings.adminPassword) {
              sessionStorage.setItem('saba-admin', 'true');
              setLoggedIn(true);
            } else window.alert('بيانات الدخول غير صحيحة');
          }}>
            <label>البريد الإلكتروني<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>كلمة المرور<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button type="submit" className="gold-button full">دخول لوحة الإدارة <ArrowLeft size={17} /></button>
          </form>
        </div>
      </div>
    );
  }

  const nav = [
    { id: 'overview' as AdminTab, label: 'الإحصائيات', icon: BarChart3 },
    { id: 'settings' as AdminTab, label: 'الأقسام والإعدادات', icon: Settings },
    { id: 'content' as AdminTab, label: 'الصفحات والتقييمات', icon: FileText },
    { id: 'products' as AdminTab, label: 'المنتجات', icon: Gem },
    { id: 'orders' as AdminTab, label: 'الطلبات', icon: ClipboardList },
  ];

        const [uploading, setUploading] = useState(false);

  const onFile = async (e: any, setter: (url: string) => void) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    try {
      const compressedDataUrl = await compressImage(f);
      const blob = await (await fetch(compressedDataUrl)).blob();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
      const base = ['https:/', 'cueeouauhsfaaczxivrr.supabase.co', 'storage/v1/object'].join('/');
      const res = await fetch(`${base}/images/${path}`, {
        method: 'POST',
        headers: {
          apikey: 'sb_publishable_WCTXe3MiQ0Pq-qxTn668hQ__QpS_yTz',
          'Content-Type': 'image/jpeg',
        },
        body: blob,
      });
      if (res.ok) {
        setter(`${base}/public/images/${path}`);
      } else {
        setter(compressedDataUrl);
      }
    } catch {
      setter(await compressImage(f));
    } finally {
      setUploading(false);
    }
  };




  return (
    <div className="admin-shell" dir="rtl">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          {settings.logo && <img src={settings.logo} alt={settings.storeName} />}
          <div><strong>{settings.storeName}</strong><span>لوحة الإدارة</span></div>
        </div>
        <nav>{nav.map(({ id, label, icon: Icon }) => <button type="button" key={id} onClick={() => setTab(id)} className={tab === id ? 'active' : ''}><Icon size={18} />{label}</button>)}</nav>
        <button type="button" className="admin-logout" onClick={() => { sessionStorage.removeItem('saba-admin'); setLoggedIn(false); }}><LogOut size={17} />خروج</button>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar"><div><h1>{nav.find((i) => i.id === tab)?.label}</h1></div><a href="/" className="view-store"><Eye size={17} /> معاينة المتجر</a></header>

        {tab === 'overview' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
              <div style={{ background: '#fff', padding: 14, borderRadius: 12 }}><span>المبيعات</span><h2>{formatPrice(orders.reduce((s, o) => s + o.total, 0))}</h2></div>
              <div style={{ background: '#fff', padding: 14, borderRadius: 12 }}><span>الطلبات</span><h2>{orders.length}</h2></div>
              <div style={{ background: '#fff', padding: 14, borderRadius: 12 }}><span>المشتركين بالإيميل</span><h2>{subscribers.length}</h2></div>
            </div>
            {subscribers.length > 0 && (
              <div style={{ background: '#fff', padding: 14, borderRadius: 12 }}>
                <h3>قائمة الإيميلات المشتركة:</h3>
                {subscribers.map((em) => <div key={em} style={{ padding: '4px 0', borderBottom: '1px solid #eee' }}>{em}</div>)}
              </div>
            )}
          </div>
        )}

        {tab === 'settings' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <div style={{ background: '#fff', padding: 16, borderRadius: 14, display: 'grid', gap: 10 }}>
              <h3>إدارة الأقسام (إضافة وتعديل وحذف)</h3>
              <form onSubmit={(e: FormEvent) => {
                e.preventDefault();
                if (!catName.trim()) return;
                if (editCatId) {
                  setCategories(categories.map((c) => c.id === editCatId ? { ...c, name: catName.trim(), subtitle: catSub || 'مختارات سبأ', image: catImg } : c));
                  setEditCatId(null);
                } else {
                  setCategories([...categories, { id: `c-${Date.now()}`, name: catName.trim(), subtitle: catSub || 'مختارات سبأ', image: catImg }]);
                }
                setCatName(''); setCatSub('');
                
              }} style={{ display: 'grid', gap: 8 }}>
                <input type="text" required placeholder="اسم القسم" value={catName} onChange={(e) => setCatName(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
                <input type="text" placeholder="وصف مختصر" value={catSub} onChange={(e) => setCatSub(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
                <label style={{ padding: 10, border: '1px dashed #D4AF37', borderRadius: 8, cursor: 'pointer', display: 'flex', gap: 8 }}>
                  <ImagePlus size={18} /> <span>صورة القسم من المعرض</span>
                  <input type="file" accept="image/*" onChange={(e) => onFile(e, setCatImg)} style={{ display: 'none' }} />
                </label>
                {uploading ? <div style={{ fontSize: 12, color: '#b45309' }}>جاري رفع الصورة...</div> : catImg && !catImg.includes('unsplash') && <img src={catImg} alt="" style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover' }} />}

                <button type="submit" className="gold-button">{editCatId ? 'حفظ التعديل ✓' : 'إضافة قسم +'}</button>
              </form>
              {categories.map((c) => (
                <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, background: '#f9f9f9', borderRadius: 8 }}>
                  <img src={c.image} alt="" style={{ width: 42, height: 42, borderRadius: 6, objectFit: 'cover' }} />
                  <strong style={{ flex: 1 }}>{c.name}</strong>
                  <button type="button" onClick={() => { setEditCatId(c.id); setCatName(c.name); setCatSub(c.subtitle); setCatImg(c.image); }}><Pencil size={16} /></button>
                  <button type="button" onClick={() => setCategories(categories.filter((x) => x.id !== c.id))} style={{ color: '#b91c1c' }}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>

            <div style={{ background: '#fff', padding: 16, borderRadius: 14, display: 'grid', gap: 10 }}>
              <h3>شعار المتجر (Logo)</h3>
              <label className="gold-button" style={{ cursor: 'pointer', width: 'fit-content' }}>
                <Upload size={17} /> <span>رفع شعار المتجر من المعرض</span>
                <input type="file" accept="image/*" onChange={(e) => onFile(e, (url) => { setSettings({ ...settings, logo: url }); window.alert('تم تحديث الشعار!'); })} style={{ display: 'none' }} />
              </label>
            </div>
                        <form onSubmit={(e) => {
              e.preventDefault();
              setSettings({
                ...settings,
                storeName: sName,
                whatsapp: sWa,
                instagram: sInsta.trim(),
                tiktok: sTiktok.trim(),
                snapchat: sSnap.trim(),
                adminPassword: sPass,
                announcement: annText.split('|').map((s) => s.trim()).filter(Boolean),
              });
            }} style={{ background: '#fff', padding: 16, borderRadius: 14, display: 'grid', gap: 10 }}>
              <h3>الإعدادات العامة وروابط التواصل</h3>
              <input type="text" placeholder="اسم المتجر" value={sName} onChange={(e) => setSName(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <input type="text" placeholder="رقم الواتساب" value={sWa} onChange={(e) => setSWa(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <input type="url" placeholder="رابط حساب انستقرام (اختياري)" value={sInsta} onChange={(e) => setSInsta(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
                          <input type="url" placeholder="رابط حساب فيسبوك (اختياري)" value={sFb} onChange={(e) => setSFb(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
                          <input type="url" placeholder="رابط حساب تيك توك (اختياري)" value={sTiktok} onChange={(e) => setSTiktok(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <input type="url" placeholder="رابط حساب سناب شات (اختياري)" value={sSnap} onChange={(e) => setSSnap(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <input type="text" placeholder="شريط الإعلانات (افصل بـ |)" value={annText} onChange={(e) => setAnnText(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <input type="text" placeholder="كلمة مرور المدير الجديدة" value={sPass} onChange={(e) => setSPass(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="dark-button" onClick={() => setSettings({ ...settings, theme: 'royal', primary: '#0B0B0B', accent: '#D4AF37' })}>ثيم ملكي</button>
                <button type="button" className="gold-button" onClick={() => setSettings({ ...settings, theme: 'agate', primary: '#1E110E', accent: '#B8860B' })}>ثيم عقيقي</button>
              </div>
              <button type="submit" className="gold-button"><Package size={16} /> حفظ الإعدادات</button>
            </form>

</div>
              )}

        {tab === 'content' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (!pTitle.trim()) return;
              const slug = (pSlug.trim() || `page-${Date.now().toString().slice(-4)}`).toLowerCase().replace(/\s+/g, '-');
              setPages([...pages, { id: `pg-${Date.now()}`, title: pTitle.trim(), slug, text: pText || pTitle, image: pImg, cta: 'العودة للمتجر', placement: pPlace }]);
              setPTitle(''); setPSlug(''); setPText('');
              
            }} style={{ background: '#fff', padding: 16, borderRadius: 14, display: 'grid', gap: 8 }}>
              <h3>إضافة صفحة جديدة (تظهر في القائمة الرئيسية)</h3>
              <input type="text" required placeholder="عنوان الصفحة" value={pTitle} onChange={(e) => setPTitle(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <input type="text" placeholder="الرابط بالإنجليزية (اختياري)" value={pSlug} onChange={(e) => setPSlug(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <select value={pPlace} onChange={(e) => setPPlace(e.target.value as 'top' | 'middle' | 'bottom')} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }}>
                <option value="top">أعلى المتجر</option>
                <option value="middle">وسط المتجر</option>
                <option value="bottom">أسفل المتجر</option>
              </select>
              <textarea placeholder="محتوى الصفحة" value={pText} onChange={(e) => setPText(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <label style={{ padding: 10, border: '1px dashed #D4AF37', borderRadius: 8, cursor: 'pointer', display: 'flex', gap: 8 }}>
                <ImagePlus size={18} /> <span>صورة الصفحة من المعرض</span>
                <input type="file" accept="image/*" onChange={(e) => onFile(e, setPImg)} style={{ display: 'none' }} />
              </label>
              <button type="submit" className="gold-button">حفظ الصفحة ✓</button>
            </form>

            {pages.map((p) => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', background: '#fff', padding: 10, borderRadius: 10 }}>
                <span><b>{p.title}</b></span>
                <button type="button" onClick={() => setPages(pages.filter((x) => x.id !== p.id))} style={{ color: '#b91c1c' }}><Trash2 size={16} /></button>
              </div>
            ))}

            <form onSubmit={(e) => {
              e.preventDefault();
              if (!revName.trim() || !revComment.trim()) return;
              setReviews([{ id: `r-${Date.now()}`, name: revName, city: revCity, rating: 5, comment: revComment, stone: revStone }, ...reviews]);
              setRevName(''); setRevComment('');
              
            }} style={{ background: '#fff', padding: 16, borderRadius: 14, display: 'grid', gap: 8 }}>
              <h3>إدارة تقييمات العملاء في الواجهة</h3>
              <input type="text" required placeholder="اسم العميل" value={revName} onChange={(e) => setRevName(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <input type="text" placeholder="المدينة" value={revCity} onChange={(e) => setRevCity(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <input type="text" placeholder="اسم الحجر المشترى" value={revStone} onChange={(e) => setRevStone(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <textarea required placeholder="نص تقييم العميل" value={revComment} onChange={(e) => setRevComment(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <button type="submit" className="gold-button"><Star size={16} /> إضافة التقييم للواجهة</button>
              {reviews.map((r) => (
                <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', padding: 8, borderTop: '1px solid #eee' }}>
                  <span><b>{r.name}</b>: {r.comment.slice(0, 40)}...</span>
                  <button type="button" onClick={() => setReviews(reviews.filter((x) => x.id !== r.id))} style={{ color: '#b91c1c' }}><Trash2 size={15} /></button>
                </div>
              ))}
            </form>
          </div>
        )}
      

        {tab === 'products' && (
          <div style={{ display: 'grid', gap: 14 }}>
                       <form onSubmit={(e) => {
              e.preventDefault();
              if (!prodName || !prodPrice) return;
              setProducts([{ id: `p-${Date.now()}`, name: prodName, category: prodCat, subType: prodCat, price: Number(prodPrice), description: prodDesc, image: prodImg, gallery: [prodImg], rating: 5, reviews: 1, badge: 'جديد', stock: 5, specs: { weight: '12 قيراط', dimensions: '18 × 14 ملم', origin: 'اليمن', treatment: 'طبيعي 100%', code: `SG-${Date.now().toString().slice(-4)}` }, sizes: ['9', '10', '11'] }, ...products]);
              setProdName(''); setProdPrice(''); setProdDesc('');
              
            }} style={{ background: '#fff', padding: 16, borderRadius: 14, display: 'grid', gap: 8 }}>
              <h3>إضافة منتج جديد</h3>
              <input type="text" required placeholder="اسم المنتج" value={prodName} onChange={(e) => setProdName(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <select value={prodCat} onChange={(e) => setProdCat(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }}>
                {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <input type="number" required placeholder="السعر (ر.س)" value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <textarea placeholder="وصف تفصيلي للقطعة (حكاية الحجر، نقاوته، مميزاته...)" value={prodDesc} onChange={(e) => setProdDesc(e.target.value)} rows={3} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <label style={{ padding: 10, border: '1px dashed #D4AF37', borderRadius: 8, cursor: 'pointer', display: 'flex', gap: 8 }}>
                <ImagePlus size={18} /> <span>صورة المنتج من المعرض</span>
                <input type="file" accept="image/*" onChange={(e) => onFile(e, setProdImg)} style={{ display: 'none' }} />
              </label>
                         {uploading ? <div style={{ fontSize: 12, color: '#b45309' }}>جاري رفع الصورة...</div> : prodImg && !prodImg.includes('unsplash') && <img src={prodImg} alt="" style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover' }} />}

              <button type="submit" className="gold-button"><Plus size={16} /> إضافة المنتج</button>
            </form>

            {products.map((p) => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fff', padding: 10, borderRadius: 10 }}>
                <img src={p.image} alt="" style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }} />
                <div style={{ flex: 1 }}><strong>{p.name}</strong><div>{formatPrice(p.price)}</div></div>
                <button type="button" onClick={() => setProducts(products.filter((x) => x.id !== p.id))} style={{ color: '#b91c1c' }}><Trash2 size={17} /></button>
              </div>
            ))}
          </div>
        )}

        {tab === 'orders' && (
          <div style={{ display: 'grid', gap: 10 }}>
            {orders.length === 0 ? <div style={{ background: '#fff', padding: 16, borderRadius: 12 }}>لا توجد طلبات بعد.</div> : orders.map((o) => (
              <div key={o.id} style={{ background: '#fff', padding: 14, borderRadius: 12 }}>
                <strong>{o.id}</strong> — {o.customer.name} ({o.customer.phone}) — <b>{formatPrice(o.total)}</b>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
