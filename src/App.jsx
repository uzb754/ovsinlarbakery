import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, push, set, remove, update } from 'firebase/database';
import {
  Cake, ShoppingBag, Phone, MapPin, Clock, Search, Plus, Minus, X,
  CheckCircle, ChevronLeft, ChevronRight, LogOut, LayoutDashboard,
  Croissant, Layers, Settings, Send, Save, Trash2, Edit3, ExternalLink,
  KeyRound, Sparkles, ArrowRight, Eye, EyeOff, Image as ImageIcon,
  AlertCircle, Upload
} from 'lucide-react';

// ==========================================
// FIREBASE KONFIGURATSIYASI
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyCD1LjlkxyNBCRYWX52H7dT1iRgTCwRJyw",
  authDomain: "ovsinlar-kafe.firebaseapp.com",
  databaseURL: "https://ovsinlar-kafe-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "ovsinlar-kafe",
  storageBucket: "ovsinlar-kafe.firebasestorage.app",
  messagingSenderId: "283992284646",
  appId: "1:283992284646:web:7f0421d756d932d18c4a27",
  measurementId: "G-EG2SSBVB3V"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ==========================================
// STANDART TIZIM SOZLAMALARI (Parol: ovsinlar150)
// ==========================================
const DEFAULT_SETTINGS = {
  phone: "+998 (90) 123-45-67",
  workHours: "Har kuni 08:00 dan 22:00 gacha",
  address: "Toshkent shahar, Chilonzor tumani, Bunyodkor shoh ko'chasi, 28-uy",
  telegramLink: "https://t.me/ovsinlar_bakery",
  instagramLink: "https://instagram.com/ovsinlar_bakery",
  botToken: "7683966754:AAE1eIMceOA4Dax5WGyy1Gp9ghRFFOinDhY",
  chatIds: "6053383227",
  adminPassword: "ovsinlar150"
};

export default function App() {
  const [viewMode, setViewMode] = useState('client');
  const [activePage, setActivePage] = useState('home');
  const [adminTab, setAdminTab] = useState('dashboard');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Barchasi');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const [loginPassword, setLoginPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [productForm, setProductForm] = useState({ name: '', price: '', category: '', image: '', desc: '' });
  const [editingProductId, setEditingProductId] = useState(null);

  const [newCategoryName, setNewCategoryName] = useState('');
  const [settingsForm, setSettingsForm] = useState(DEFAULT_SETTINGS);
  const [passwordForm, setPasswordForm] = useState({ current: '', newPass: '', confirmPass: '' });
  const [testingBot, setTestingBot] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const checkRoute = () => {
      if (
        window.location.pathname === '/admin' ||
        window.location.hash === '#admin' ||
        window.location.search.includes('admin')
      ) {
        setViewMode('admin-login');
      }
    };
    checkRoute();
    window.addEventListener('popstate', checkRoute);
    window.addEventListener('hashchange', checkRoute);
    return () => {
      window.removeEventListener('popstate', checkRoute);
      window.removeEventListener('hashchange', checkRoute);
    };
  }, []);

  useEffect(() => {
    const productsRef = ref(db, 'products');
    const unsubProducts = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({ id, ...val }));
        setProducts(list.reverse());
      } else {
        setProducts([]);
      }
      setLoading(false);
    });

    const categoriesRef = ref(db, 'categories');
    const unsubCategories = onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({ id, ...val }));
        setCategories(list);
      } else {
        setCategories([]);
      }
    });

    const ordersRef = ref(db, 'orders');
    const unsubOrders = onValue(ordersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({ id, ...val }));
        setOrders(list.reverse());
      } else {
        setOrders([]);
      }
    });

    const settingsRef = ref(db, 'settings');
    const unsubSettings = onValue(settingsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const merged = {
          ...DEFAULT_SETTINGS,
          ...data,
          adminPassword: data.adminPassword ? data.adminPassword : "ovsinlar150"
        };
        setSettings(merged);
        setSettingsForm(merged);
      } else {
        set(settingsRef, DEFAULT_SETTINGS);
      }
    });

    return () => {
      unsubProducts();
      unsubCategories();
      unsubOrders();
      unsubSettings();
    };
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast("Rasm hajmi 2MB dan oshmasligi kerak!", 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProductForm(prev => ({ ...prev, image: reader.result }));
        showToast("Rasm muvaffaqiyatli yuklandi!");
      };
      reader.readAsDataURL(file);
    }
  };

  const heroSlides = [
    {
      image: "/ovsinlar-banner.png",
      fallback: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1600&q=80",
      badge: "Rasmiy Brend • Oilaviy Qandolatchilik",
      title: "Ovsinlar Bakery and Cake",
      subtitle: "Tabiiy qaymoq, sarxil mevalar va mehr bilan tayyorlangan betakror tort va shirinliklar."
    },
    {
      image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1600&q=80",
      fallback: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1600&q=80",
      badge: "Har kuni yangi pishiriqlar",
      title: "Bayramingizga shirin kayfiyat",
      subtitle: "Maxsus retsept asosida pishirilgan tortlarimiz har bir dasturxonning ko'rkiga aylanadi."
    },
    {
      image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1600&q=80",
      fallback: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1600&q=80",
      badge: "100% Tabiiy masalliqlar",
      title: "Issiq kruassan va desertlar",
      subtitle: "Ertalabki nonushta va choy dasturxoni uchun eng nafis Fransuzcha pishiriqlar."
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const sendTelegramMessage = async (text, customToken = null, customChatIds = null) => {
    const token = (customToken || settings.botToken || '').trim();
    const rawIds = (customChatIds || settings.chatIds || '').toString();
    const idList = rawIds.split(',').map(id => id.trim()).filter(Boolean);

    if (!token || idList.length === 0) {
      throw new Error("Bot Token yoki Chat ID kiritilmagan!");
    }

    const results = await Promise.all(
      idList.map(async (chatId) => {
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: text,
            parse_mode: 'HTML'
          })
        });
        return res.json();
      })
    );

    const failed = results.find(r => !r.ok);
    if (failed) {
      throw new Error(failed.description || "Telegram xabar yuborishda xatolik");
    }
    return true;
  };

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`"${product.name}" savatchaga qo'shildi`);
  };

  const updateCartQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const totalCartPrice = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
  const totalCartItems = cart.reduce((sum, item) => sum + item.qty, 0);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setIsSubmitting(true);
    try {
      const orderData = {
        customerName,
        customerPhone,
        customerAddress,
        orderNote,
        items: cart.map(i => ({ name: i.name, qty: i.qty, price: Number(i.price) })),
        totalPrice: totalCartPrice,
        status: 'yangi',
        createdAt: new Date().toLocaleString('uz-UZ')
      };

      await push(ref(db, 'orders'), orderData);

      const itemsText = cart
        .map((item, idx) => `${idx + 1}. <b>${item.name}</b> — ${item.qty} x ${Number(item.price).toLocaleString()} = ${(item.qty * Number(item.price)).toLocaleString()} so'm`)
        .join('\n');

      const tgMessage =
        `🎂 <b>YANGI BUYURTMA! (Ovsinlar Bakery)</b>\n\n` +
        `👤 <b>Mijoz:</b> ${customerName}\n` +
        `📞 <b>Telefon:</b> ${customerPhone}\n` +
        `📍 <b>Manzil:</b> ${customerAddress}\n` +
        (orderNote ? `📝 <b>Izoh:</b> ${orderNote}\n` : '') +
        `\n🛒 <b>Mahsulotlar:</b>\n${itemsText}\n\n` +
        `💰 <b>Jami summa:</b> ${totalCartPrice.toLocaleString()} so'm\n` +
        `🕒 <b>Vaqt:</b> ${orderData.createdAt}`;

      await sendTelegramMessage(tgMessage).catch(err => console.warn("TG xato:", err));

      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerAddress('');
      setOrderNote('');
      setIsCartOpen(false);
      showToast("Buyurtmangiz qabul qilindi! Tez orada bog'lanamiz.");
    } catch (error) {
      showToast("Xatolik yuz berdi: " + error.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (loginPassword === settings.adminPassword) {
      setViewMode('admin');
      setLoginPassword('');
      showToast("Boshqaruv paneliga xush kelibsiz!");
    } else {
      showToast("Parol noto'g'ri!", 'error');
    }
  };

  const exitAdminToSite = () => {
    window.history.pushState({}, '', '/');
    window.location.hash = '';
    setViewMode('client');
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name || !productForm.price) return;

    const payload = {
      name: productForm.name,
      price: Number(productForm.price),
      category: productForm.category || (categories[0]?.name || 'Umumiy'),
      image: productForm.image || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80',
      desc: productForm.desc || ''
    };

    try {
      if (editingProductId) {
        await update(ref(db, `products/${editingProductId}`), payload);
        showToast("Mahsulot yangilandi!");
        setEditingProductId(null);
      } else {
        await push(ref(db, 'products'), payload);
        showToast("Yangi mahsulot qo'shildi!");
      }
      setProductForm({ name: '', price: '', category: '', image: '', desc: '' });
    } catch (err) {
      showToast("Saqlashda xatolik: " + err.message, 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Ushbu mahsulotni o'chirmoqchimisiz?")) return;
    await remove(ref(db, `products/${id}`));
    showToast("Mahsulot o'chirildi");
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    await push(ref(db, 'categories'), { name: newCategoryName.trim() });
    setNewCategoryName('');
    showToast("Kategoriya qo'shildi!");
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Kategoriyani o'chirmoqchimisiz?")) return;
    await remove(ref(db, `categories/${id}`));
    showToast("Kategoriya o'chirildi");
  };

  const handleUpdateOrderStatus = async (id, status) => {
    await update(ref(db, `orders/${id}`), { status });
    showToast("Buyurtma holati yangilandi");
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm("Buyurtmani o'chirmoqchimisiz?")) return;
    await remove(ref(db, `orders/${id}`));
    showToast("Buyurtma o'chirildi");
  };

  const handleSaveContactSettings = async (e) => {
    e.preventDefault();
    await update(ref(db, 'settings'), {
      phone: settingsForm.phone,
      workHours: settingsForm.workHours,
      address: settingsForm.address,
      telegramLink: settingsForm.telegramLink,
      instagramLink: settingsForm.instagramLink
    });
    showToast("Aloqa ma'lumotlari saqlandi!");
  };

  const handleSaveBotSettings = async () => {
    await update(ref(db, 'settings'), {
      botToken: settingsForm.botToken,
      chatIds: settingsForm.chatIds
    });
    showToast("Telegram Bot sozlamalari saqlandi!");
  };

  const handleSendTestTelegram = async () => {
    setTestingBot(true);
    try {
      await handleSaveBotSettings();
      await sendTelegramMessage(
        `✅ <b>Sinov xabari!</b>\n\nOvsinlar Bakery admin panelidan Telegram bot muvaffaqiyatli ulandi! Endi yangi buyurtmalar shu yerga keladi.`,
        settingsForm.botToken,
        settingsForm.chatIds
      );
      showToast("Sinov xabari barcha ID larga yuborildi!");
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setTestingBot(false);
    }
  };

  const handleUpdateAdminPassword = async (e) => {
    e.preventDefault();
    if (passwordForm.current !== settings.adminPassword) {
      showToast("Hozirgi parol noto'g'ri!", 'error');
      return;
    }
    if (passwordForm.newPass.length < 6) {
      showToast("Yangi parol kamida 6 ta belgidan iborat bo'lishi kerak!", 'error');
      return;
    }
    if (passwordForm.newPass !== passwordForm.confirmPass) {
      showToast("Yangi parollar mos kelmadi!", 'error');
      return;
    }
    await update(ref(db, 'settings'), { adminPassword: passwordForm.newPass });
    setPasswordForm({ current: '', newPass: '', confirmPass: '' });
    showToast("Admin paroli muvaffaqiyatli yangilandi!");
  };

  const newOrdersCount = orders.filter(o => o.status === 'yangi').length;

  if (viewMode === 'admin-login') {
    return (
      <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center p-4 font-sans">
        {toast && (
          <div className={`fixed top-5 right-5 z-50 px-5 py-3.5 rounded-xl shadow-lg text-white text-sm font-medium flex items-center gap-2 ${toast.type === 'error' ? 'bg-rose-600' : 'bg-[#3D2314]'}`}>
            {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4 text-[#D9A75A]" />}
            {toast.message}
          </div>
        )}
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-stone-200/70 p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-[#3D2314] text-[#D9A75A] rounded-2xl flex items-center justify-center mx-auto shadow-md">
              <Croissant className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-[#2C1810]">Ovsinlar Admin</h1>
            <p className="text-sm text-stone-500">Boshqaruv paneliga kirish uchun parolni kiriting</p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Admin Paroli</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-stone-50 border border-stone-200 px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-3 text-stone-400 hover:text-stone-600"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-[#3D2314] hover:bg-[#2C1810] text-white font-semibold py-3.5 rounded-xl transition shadow-md"
            >
              Kirish
            </button>
          </form>

          <button
            onClick={exitAdminToSite}
            className="w-full text-center text-sm text-stone-500 hover:text-[#3D2314] transition"
          >
            ← Asosiy saytga qaytish
          </button>
        </div>
      </div>
    );
  }

  if (viewMode === 'admin') {
    return (
      <div className="min-h-screen bg-[#F7F4EF] flex flex-col md:flex-row font-sans text-stone-800">
        {toast && (
          <div className={`fixed top-5 right-5 z-50 px-5 py-3.5 rounded-xl shadow-xl text-white text-sm font-medium flex items-center gap-2 ${toast.type === 'error' ? 'bg-rose-600' : 'bg-[#3D2314]'}`}>
            {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4 text-[#D9A75A]" />}
            {toast.message}
          </div>
        )}

        <aside className="w-full md:w-72 bg-[#3D2314] text-stone-200 flex flex-col justify-between flex-shrink-0">
          <div className="p-6 space-y-6">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#D9A75A] text-[#3D2314] flex items-center justify-center shadow-md">
                <Croissant className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white leading-tight font-serif">Ovsinlar</h2>
                <p className="text-[10px] tracking-widest uppercase text-[#D9A75A] font-semibold">BOSHQARUV PANELI</p>
              </div>
            </div>

            <div className="bg-[#4D2E1C] px-4 py-2.5 rounded-xl flex items-center justify-between text-xs border border-white/5">
              <span className="text-stone-300">Admin:</span>
              <span className="text-[#D9A75A] font-bold">admin</span>
            </div>

            <nav className="space-y-1.5 pt-2">
              <button
                onClick={() => setAdminTab('dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${adminTab === 'dashboard' ? 'bg-[#D9A75A] text-[#2C1810] font-bold shadow-md' : 'text-stone-300 hover:bg-white/5'}`}
              >
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </button>

              <button
                onClick={() => setAdminTab('products')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${adminTab === 'products' ? 'bg-[#D9A75A] text-[#2C1810] font-bold shadow-md' : 'text-stone-300 hover:bg-white/5'}`}
              >
                <Croissant className="w-4 h-4" /> Mahsulotlar
              </button>

              <button
                onClick={() => setAdminTab('categories')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${adminTab === 'categories' ? 'bg-[#D9A75A] text-[#2C1810] font-bold shadow-md' : 'text-stone-300 hover:bg-white/5'}`}
              >
                <Layers className="w-4 h-4" /> Kategoriyalar
              </button>

              <button
                onClick={() => setAdminTab('orders')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition ${adminTab === 'orders' ? 'bg-[#D9A75A] text-[#2C1810] font-bold shadow-md' : 'text-stone-300 hover:bg-white/5'}`}
              >
                <span className="flex items-center gap-3"><ShoppingBag className="w-4 h-4" /> Buyurtmalar</span>
                {newOrdersCount > 0 && (
                  <span className="bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {newOrdersCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setAdminTab('settings')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${adminTab === 'settings' ? 'bg-[#D9A75A] text-[#2C1810] font-bold shadow-md' : 'text-stone-300 hover:bg-white/5'}`}
              >
                <Settings className="w-4 h-4" /> Sozlamalar
              </button>
            </nav>
          </div>

          <div className="p-6 border-t border-white/10 space-y-3 text-sm">
            <button
              onClick={exitAdminToSite}
              className="w-full flex items-center gap-3 text-[#D9A75A] hover:text-amber-300 transition font-medium"
            >
              <ExternalLink className="w-4 h-4" /> Asosiy saytni ochish
            </button>
            <button
              onClick={exitAdminToSite}
              className="w-full flex items-center gap-3 text-rose-400 hover:text-rose-300 transition font-medium"
            >
              <LogOut className="w-4 h-4" /> Tizimdan chiqish
            </button>
          </div>
        </aside>

        <main className="flex-grow p-6 md:p-10 overflow-y-auto max-w-5xl">
          {adminTab === 'dashboard' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-[#2C1810] font-serif">Dashboard</h1>
                <p className="text-stone-500 text-sm mt-1">Nonvoyxona faoliyati va buyurtmalar statistikasi</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white p-6 rounded-2xl border border-stone-200/70 shadow-sm">
                  <p className="text-xs font-semibold uppercase text-stone-400">Jami Mahsulotlar</p>
                  <p className="text-3xl font-extrabold text-[#2C1810] mt-2">{products.length} ta</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-stone-200/70 shadow-sm">
                  <p className="text-xs font-semibold uppercase text-stone-400">Kategoriyalar</p>
                  <p className="text-3xl font-extrabold text-[#2C1810] mt-2">{categories.length} ta</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-stone-200/70 shadow-sm">
                  <p className="text-xs font-semibold uppercase text-stone-400">Yangi Buyurtmalar</p>
                  <p className="text-3xl font-extrabold text-rose-600 mt-2">{newOrdersCount} ta</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-stone-200/70 shadow-sm">
                  <p className="text-xs font-semibold uppercase text-stone-400">Jami Buyurtmalar</p>
                  <p className="text-3xl font-extrabold text-[#D9A75A] mt-2">{orders.length} ta</p>
                </div>
              </div>
            </div>
          )}

          {adminTab === 'products' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-[#2C1810] font-serif">Mahsulotlar</h1>
                <p className="text-stone-500 text-sm mt-1">Saytdagi menyu mahsulotlarini qo'shish va tahrirlash</p>
              </div>

              <form onSubmit={handleSaveProduct} className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200/70 shadow-sm space-y-5">
                <h3 className="font-bold text-lg text-[#2C1810] border-b border-stone-100 pb-3">
                  {editingProductId ? "Mahsulotni tahrirlash" : "Yangi mahsulot qo'shish"}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">Mahsulot nomi *</label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      placeholder="Masalan: Qulupnayli Medovik"
                      className="w-full bg-stone-50 border border-stone-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">Narxi (so'm) *</label>
                    <input
                      type="number"
                      required
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      placeholder="120000"
                      className="w-full bg-stone-50 border border-stone-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">Kategoriya</label>
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                      className="w-full bg-stone-50 border border-stone-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                    >
                      <option value="">Kategoriyani tanlang</option>
                      {categories.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                      <option value="Tortlar">Tortlar</option>
                      <option value="Pishiriqlar">Pishiriqlar</option>
                      <option value="Desertlar">Desertlar</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">Rasm yuklash (Galereyadan)</label>
                    <div className="flex items-center gap-3">
                      <label className="flex-grow flex items-center justify-center gap-2 bg-stone-50 hover:bg-stone-100 border border-stone-200 px-4 py-2.5 rounded-xl text-sm text-stone-600 cursor-pointer transition">
                        <Upload className="w-4 h-4 text-[#D9A75A]" />
                        <span>{productForm.image ? "Rasm tanlandi ✓" : "Faylni tanlash..."}</span>
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                      </label>
                      {productForm.image && (
                        <img src={productForm.image} alt="Preview" className="w-10 h-10 rounded-lg object-cover border border-stone-200" />
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">Qisqacha tarkibi / tavsifi</label>
                  <input
                    type="text"
                    value={productForm.desc}
                    onChange={(e) => setProductForm({ ...productForm, desc: e.target.value })}
                    placeholder="Tabiiy qaymoq, asal va yong'oqli..."
                    className="w-full bg-stone-50 border border-stone-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                  />
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="bg-[#4D2E1C] hover:bg-[#3D2314] text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2">
                    <Save className="w-4 h-4" /> {editingProductId ? "Saqlash" : "Menyuga qo'shish"}
                  </button>
                  {editingProductId && (
                    <button
                      type="button"
                      onClick={() => { setEditingProductId(null); setProductForm({ name: '', price: '', category: '', image: '', desc: '' }); }}
                      className="bg-stone-200 text-stone-700 px-5 py-2.5 rounded-xl text-sm font-medium"
                    >
                      Bekor qilish
                    </button>
                  )}
                </div>
              </form>

              <div className="bg-white rounded-2xl border border-stone-200/70 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-stone-100 font-bold text-[#2C1810]">
                  Mavjud mahsulotlar ({products.length})
                </div>
                {products.length === 0 ? (
                  <div className="p-10 text-center text-stone-400 text-sm">
                    Hozircha menyu bo'sh. Yuqoridagi forma orqali birinchi mahsulotni qo'shing.
                  </div>
                ) : (
                  <div className="divide-y divide-stone-100">
                    {products.map(p => (
                      <div key={p.id} className="p-4 flex items-center justify-between gap-4 hover:bg-stone-50/70">
                        <div className="flex items-center gap-4">
                          <img src={p.image} alt={p.name} className="w-14 h-14 rounded-xl object-cover bg-stone-100" />
                          <div>
                            <h4 className="font-bold text-stone-900 text-sm">{p.name}</h4>
                            <span className="text-xs text-stone-400">{p.category} • </span>
                            <span className="text-xs font-bold text-[#4D2E1C]">{Number(p.price).toLocaleString()} so'm</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => { setEditingProductId(p.id); setProductForm(p); }}
                            className="p-2 text-amber-700 hover:bg-amber-50 rounded-lg"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {adminTab === 'categories' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-[#2C1810] font-serif">Kategoriyalar</h1>
                <p className="text-stone-500 text-sm mt-1">Menyu bo'limlarini boshqarish</p>
              </div>

              <form onSubmit={handleAddCategory} className="bg-white p-6 rounded-2xl border border-stone-200/70 shadow-sm flex gap-3">
                <input
                  type="text"
                  required
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Yangi kategoriya nomi (masalan: Bayram tortlari)"
                  className="flex-grow bg-stone-50 border border-stone-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                />
                <button type="submit" className="bg-[#4D2E1C] text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#3D2314] transition">
                  + Qo'shish
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-stone-200/70 shadow-sm divide-y divide-stone-100">
                {categories.length === 0 ? (
                  <div className="p-8 text-center text-stone-400 text-sm">Maxsus kategoriyalar hali yaratilmagan.</div>
                ) : (
                  categories.map(cat => (
                    <div key={cat.id} className="p-4 flex items-center justify-between">
                      <span className="font-semibold text-stone-800 text-sm">{cat.name}</span>
                      <button onClick={() => handleDeleteCategory(cat.id)} className="text-rose-600 hover:bg-rose-50 p-2 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {adminTab === 'orders' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-[#2C1810] font-serif">Buyurtmalar</h1>
                <p className="text-stone-500 text-sm mt-1">Mijozlardan kelib tushgan barcha buyurtmalar</p>
              </div>

              {orders.length === 0 ? (
                <div className="bg-white p-12 rounded-2xl border border-stone-200/70 text-center text-stone-400">
                  Hozircha buyurtmalar kelib tushmagan.
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map(order => (
                    <div key={order.id} className="bg-white p-6 rounded-2xl border border-stone-200/70 shadow-sm space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <h3 className="font-bold text-lg text-[#2C1810]">{order.customerName}</h3>
                            <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${order.status === 'yangi' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                              {order.status === 'yangi' ? 'Yangi' : 'Bajarildi'}
                            </span>
                          </div>
                          <p className="text-xs text-stone-500 mt-1">📞 {order.customerPhone} • 📍 {order.customerAddress}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-extrabold text-lg text-[#4D2E1C]">{Number(order.totalPrice).toLocaleString()} so'm</p>
                          <p className="text-xs text-stone-400">{order.createdAt}</p>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-sm">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-stone-700">
                            <span>{item.name} × {item.qty}</span>
                            <span className="font-medium">{(item.price * item.qty).toLocaleString()} so'm</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        {order.status === 'yangi' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(order.id, 'bajarildi')}
                            className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-emerald-700"
                          >
                            ✓ Bajarildi deb belgilash
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          className="bg-rose-50 text-rose-600 px-4 py-2 rounded-xl text-xs font-semibold hover:bg-rose-100"
                        >
                          O'chirish
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {adminTab === 'settings' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-[#2C1810] font-serif">Tizim sozlamalari</h1>
                <p className="text-stone-500 text-sm mt-1">Sayt aloqa ma'lumotlari, ish vaqti va administrator xavfsizligi</p>
              </div>

              <form onSubmit={handleSaveContactSettings} className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200/70 shadow-sm space-y-6">
                <h2 className="text-lg font-bold text-[#2C1810] font-serif border-b border-stone-100 pb-4">
                  Nonvoyxona aloqa ma'lumotlari
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-2">Telefon raqami</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={settingsForm.phone}
                        onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                        className="w-full bg-white border border-stone-200 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-2">Ish vaqti</label>
                    <div className="relative">
                      <Clock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={settingsForm.workHours}
                        onChange={(e) => setSettingsForm({ ...settingsForm, workHours: e.target.value })}
                        className="w-full bg-white border border-stone-200 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-2">Manzil</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={settingsForm.address}
                      onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                      className="w-full bg-white border border-stone-200 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-2">Telegram kanali yoki profili</label>
                    <div className="relative">
                      <Send className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={settingsForm.telegramLink}
                        onChange={(e) => setSettingsForm({ ...settingsForm, telegramLink: e.target.value })}
                        className="w-full bg-white border border-stone-200 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-2">Instagram profili</label>
                    <div className="relative">
                      <ImageIcon className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={settingsForm.instagramLink}
                        onChange={(e) => setSettingsForm({ ...settingsForm, instagramLink: e.target.value })}
                        className="w-full bg-white border border-stone-200 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="bg-[#4D2E1C] hover:bg-[#3D2314] text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 shadow-sm"
                  >
                    <Save className="w-4 h-4" /> Sozlamalarni saqlash
                  </button>
                </div>
              </form>

              <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200/70 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-[#2C1810] font-serif flex items-center gap-2">
                      <Send className="w-5 h-5 text-sky-500" /> Telegram Bot orqali buyurtmalarni qabul qilish
                    </h2>
                    <p className="text-xs text-stone-500 mt-1">Mijozlar buyurtma berishi bilan botga barcha ma'lumotlar avtomatik yuboriladi</p>
                  </div>
                  <a
                    href={settingsForm.telegramLink || "https://t.me"}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-sky-50 text-sky-600 hover:bg-sky-100 px-4 py-2 rounded-xl text-xs font-bold transition"
                  >
                    Botni ochish
                  </a>
                </div>

                <div className="bg-[#FAF6F0] border border-[#EFE6D8] p-5 rounded-xl space-y-2 text-xs text-stone-700">
                  <p className="font-bold text-[#2C1810]">Botni sozlash bo'yicha qisqa yo'riqnoma:</p>
                  <ol className="list-decimal list-inside space-y-1 text-stone-600">
                    <li>Telegramda o'z botingizga kiring va <b>/start</b> bosing.</li>
                    <li>O'z Telegram ID raqamingizni (masalan: <code className="bg-white px-1.5 py-0.5 rounded">6053383227</code>) quyidagi maydonga kiriting.</li>
                    <li>"Sinov xabari" tugmasini bosing va botdan xabar kelganini tekshiring!</li>
                  </ol>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-2">Telegram Bot Token</label>
                    <input
                      type="text"
                      value={settingsForm.botToken}
                      onChange={(e) => setSettingsForm({ ...settingsForm, botToken: e.target.value })}
                      placeholder="7683966754:AAE..."
                      className="w-full md:w-2/3 bg-white border border-stone-200 px-4 py-2.5 rounded-xl text-sm font-mono focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-2">Telegram Chat ID</label>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="text"
                        value={settingsForm.chatIds}
                        onChange={(e) => setSettingsForm({ ...settingsForm, chatIds: e.target.value })}
                        placeholder="6053383227, 7802459920"
                        className="flex-grow md:flex-grow-0 md:w-96 bg-white border border-stone-200 px-4 py-2.5 rounded-xl text-sm font-mono focus:outline-none focus:border-sky-500"
                      />
                      <button
                        type="button"
                        disabled={testingBot}
                        onClick={handleSendTestTelegram}
                        className="bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 shadow-sm disabled:opacity-50"
                      >
                        <Send className="w-4 h-4" /> {testingBot ? "Yuborilmoqda..." : "Sinov xabari"}
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveBotSettings}
                        className="bg-[#4D2E1C] hover:bg-[#3D2314] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
                      >
                        ID ni saqlash
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <form onSubmit={handleUpdateAdminPassword} className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200/70 shadow-sm space-y-5">
                <h2 className="text-lg font-bold text-[#2C1810] font-serif border-b border-stone-100 pb-4">
                  Admin parolini o'zgartirish (Parol: ovsinlar150)
                </h2>

                <div className="max-w-md space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">Hozirgi parol</label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="password"
                        required
                        value={passwordForm.current}
                        onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                        placeholder="••••••••"
                        className="w-full bg-white border border-stone-200 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">Yangi parol (kamida 6 ta belgi)</label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="password"
                        required
                        value={passwordForm.newPass}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPass: e.target.value })}
                        placeholder="••••••••"
                        className="w-full bg-white border border-stone-200 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">Yangi parolni tasdiqlash</label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="password"
                        required
                        value={passwordForm.confirmPass}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPass: e.target.value })}
                        placeholder="••••••••"
                        className="w-full bg-white border border-stone-200 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-[#D9A75A]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="bg-[#D9A75A] hover:bg-amber-500 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition shadow-sm"
                  >
                    Parolni yangilash
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    );
  }

  const allCategoryNames = ['Barchasi', ...Array.from(new Set([
    ...categories.map(c => c.name),
    ...products.map(p => p.category).filter(Boolean)
  ]))];

  const filteredProducts = products
    .filter(p => selectedCategory === 'Barchasi' || p.category === selectedCategory)
    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-800 flex flex-col font-sans">
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl text-white text-sm font-medium flex items-center gap-2.5 ${toast.type === 'error' ? 'bg-rose-600' : 'bg-[#3D2314]'}`}>
          <CheckCircle className="w-5 h-5 text-[#D9A75A]" />
          {toast.message}
        </div>
      )}

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div
            onClick={() => setActivePage('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center shadow-md shadow-rose-500/20 group-hover:scale-105 transition">
              <Cake className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-extrabold text-stone-900 tracking-tight block leading-none">Ovsinlar</span>
              <span className="text-[11px] font-semibold tracking-widest uppercase text-rose-600">Bakery and Cake</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold">
            <button
              onClick={() => setActivePage('home')}
              className={`transition py-1 ${activePage === 'home' ? 'text-rose-600 border-b-2 border-rose-600' : 'text-stone-600 hover:text-rose-600'}`}
            >
              Bosh sahifa
            </button>
            <button
              onClick={() => setActivePage('menu')}
              className={`transition py-1 ${activePage === 'menu' ? 'text-rose-600 border-b-2 border-rose-600' : 'text-stone-600 hover:text-rose-600'}`}
            >
              Menyu
            </button>
            <button
              onClick={() => setActivePage('contact')}
              className={`transition py-1 ${activePage === 'contact' ? 'text-rose-600 border-b-2 border-rose-600' : 'text-stone-600 hover:text-rose-600'}`}
            >
              Aloqa
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative bg-rose-50 hover:bg-rose-100 text-rose-700 px-4 py-2.5 rounded-xl font-bold text-sm transition flex items-center gap-2 border border-rose-200/60"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Savatcha</span>
              {totalCartItems > 0 && (
                <span className="bg-rose-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {totalCartItems}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="flex md:hidden border-t border-stone-100 bg-white px-4 py-2 justify-around text-xs font-semibold">
          <button onClick={() => setActivePage('home')} className={activePage === 'home' ? 'text-rose-600' : 'text-stone-600'}>Bosh sahifa</button>
          <button onClick={() => setActivePage('menu')} className={activePage === 'menu' ? 'text-rose-600' : 'text-stone-600'}>Menyu</button>
          <button onClick={() => setActivePage('contact')} className={activePage === 'contact' ? 'text-rose-600' : 'text-stone-600'}>Aloqa</button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-grow">
        {activePage === 'home' && (
          <div className="space-y-20 pb-20">
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
              <div className="relative rounded-3xl overflow-hidden bg-stone-900 h-[440px] sm:h-[520px] shadow-xl">
                <img
                  src={heroSlides[currentSlide].image}
                  onError={(e) => { e.target.src = heroSlides[currentSlide].fallback; }}
                  alt={heroSlides[currentSlide].title}
                  className="w-full h-full object-cover opacity-80 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-900/50 to-transparent flex items-center">
                  <div className="px-8 sm:px-14 max-w-2xl space-y-5 text-white">
                    <span className="inline-flex items-center gap-1.5 bg-rose-500/20 border border-rose-400/30 text-rose-200 px-3.5 py-1 rounded-full text-xs font-semibold">
                      <Sparkles className="w-3.5 h-3.5" /> {heroSlides[currentSlide].badge}
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight font-serif">
                      {heroSlides[currentSlide].title}
                    </h1>
                    <p className="text-stone-200 text-sm sm:text-base leading-relaxed">
                      {heroSlides[currentSlide].subtitle}
                    </p>
                    <div className="pt-2">
                      <button
                        onClick={() => setActivePage('menu')}
                        className="bg-rose-600 hover:bg-rose-700 text-white font-semibold px-7 py-3.5 rounded-xl transition shadow-lg shadow-rose-600/30 inline-flex items-center gap-2"
                      >
                        Menyuni ko'rish <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-md text-white p-2.5 rounded-full transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-md text-white p-2.5 rounded-full transition"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
                  {heroSlides.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentSlide(i)}
                      className={`h-2 rounded-full transition-all ${currentSlide === i ? 'w-8 bg-rose-500' : 'w-2 bg-white/50'}`}
                    />
                  ))}
                </div>
              </div>
            </section>

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-7 rounded-2xl border border-stone-200/60 shadow-sm space-y-2">
                  <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-lg">🍰</div>
                  <h3 className="font-bold text-lg text-stone-900">Har kuni yangi</h3>
                  <p className="text-sm text-stone-500">Barcha tort va shirinliklarimiz tong saharda yangi masalliqlardan tayyorlanadi.</p>
                </div>
                <div className="bg-white p-7 rounded-2xl border border-stone-200/60 shadow-sm space-y-2">
                  <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-lg">🥛</div>
                  <h3 className="font-bold text-lg text-stone-900">100% Tabiiy qaymoq</h3>
                  <p className="text-sm text-stone-500">Sun'iy qo'shimchalarsiz, faqat oliy navli sariyog', tabiiy qaymoq va sarxil mevalar.</p>
                </div>
                <div className="bg-white p-7 rounded-2xl border border-stone-200/60 shadow-sm space-y-2">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">🚀</div>
                  <h3 className="font-bold text-lg text-stone-900">Tezkor buyurtma</h3>
                  <p className="text-sm text-stone-500">Sayt orqali bir necha soniyada buyurtma bering — operatorimiz darhol bog'lanadi.</p>
                </div>
              </div>
            </section>

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="text-3xl font-extrabold text-stone-900 font-serif">Bizning Shirinliklar</h2>
                  <p className="text-stone-500 text-sm mt-1">Eng so'nggi tayyorlangan mahsulotlarimiz</p>
                </div>
                <button
                  onClick={() => setActivePage('menu')}
                  className="text-rose-600 hover:text-rose-700 font-semibold text-sm flex items-center gap-1"
                >
                  Barchasini ko'rish <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {products.length === 0 ? (
                <div className="bg-white rounded-3xl border border-dashed border-stone-300 p-14 text-center space-y-3">
                  <Cake className="w-12 h-12 text-stone-300 mx-auto" />
                  <h3 className="text-lg font-bold text-stone-700">Menyu hozircha bo'sh</h3>
                  <p className="text-sm text-stone-500 max-w-md mx-auto">
                    Tez orada eng mazali tort va pishiriqlarimiz ro'yxati shu yerda paydo bo'ladi.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                  {products.slice(0, 6).map(product => (
                    <div key={product.id} className="bg-white rounded-2xl overflow-hidden border border-stone-200/70 shadow-sm hover:shadow-md transition flex flex-col">
                      <div className="h-56 overflow-hidden relative bg-stone-100">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition duration-500" />
                        {product.category && (
                          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-stone-800 text-xs font-semibold px-3 py-1 rounded-full">
                            {product.category}
                          </span>
                        )}
                      </div>
                      <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                        <div>
                          <h3 className="font-bold text-lg text-stone-900">{product.name}</h3>
                          {product.desc && <p className="text-stone-500 text-sm mt-1 line-clamp-2">{product.desc}</p>}
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                          <span className="text-lg font-extrabold text-rose-600">{Number(product.price).toLocaleString()} so'm</span>
                          <button
                            onClick={() => addToCart(product)}
                            className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-1.5"
                          >
                            <Plus className="w-4 h-4" /> Savatchaga
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activePage === 'menu' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 font-serif">Bizning Menyu</h1>
              <p className="text-stone-500 text-sm">O'zingizga yoqqan shirinlikni tanlang va buyurtma bering</p>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2 justify-center">
                {allCategoryNames.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${selectedCategory === cat ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Mahsulot qidirish..."
                  className="w-full bg-white border border-stone-200 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            {loading ? (
              <div className="text-center py-20 text-stone-400">Yuklanmoqda...</div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-stone-300 p-16 text-center space-y-3">
                <Croissant className="w-14 h-14 text-stone-300 mx-auto" />
                <h3 className="text-xl font-bold text-stone-800">Hozircha menyuga mahsulot qo'shilmagan</h3>
                <p className="text-sm text-stone-500 max-w-md mx-auto">
                  Menyu hozirda toza. Yangi tort va pishiriqlar qo'shilishi bilan ular shu yerda ko'rinadi.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredProducts.map(product => (
                  <div key={product.id} className="bg-white rounded-2xl overflow-hidden border border-stone-200/70 shadow-sm hover:shadow-md transition flex flex-col">
                    <div className="h-56 overflow-hidden relative bg-stone-100">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition duration-500" />
                      {product.category && (
                        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-stone-800 text-xs font-semibold px-3 py-1 rounded-full">
                          {product.category}
                        </span>
                      )}
                    </div>
                    <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                      <div>
                        <h3 className="font-bold text-lg text-stone-900">{product.name}</h3>
                        {product.desc && <p className="text-stone-500 text-sm mt-1">{product.desc}</p>}
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                        <span className="text-lg font-extrabold text-rose-600">{Number(product.price).toLocaleString()} so'm</span>
                        <button
                          onClick={() => addToCart(product)}
                          className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" /> Savatchaga
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activePage === 'contact' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-extrabold text-stone-900 font-serif">Biz bilan bog'lanish</h1>
              <p className="text-stone-500 text-sm">Savollar yoki buyurtmalar bo'yicha bizga murojaat qiling</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-stone-200/70 shadow-sm space-y-2">
                <Phone className="w-6 h-6 text-rose-600" />
                <h3 className="font-bold text-stone-900">Telefon raqam</h3>
                <p className="text-sm text-stone-600">{settings.phone}</p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-stone-200/70 shadow-sm space-y-2">
                <Clock className="w-6 h-6 text-rose-600" />
                <h3 className="font-bold text-stone-900">Ish vaqti</h3>
                <p className="text-sm text-stone-600">{settings.workHours}</p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-stone-200/70 shadow-sm space-y-2">
                <MapPin className="w-6 h-6 text-rose-600" />
                <h3 className="font-bold text-stone-900">Manzilimiz</h3>
                <p className="text-sm text-stone-600">{settings.address}</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* SAVATCHA DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col p-6 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <h3 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-rose-600" /> Savatcha ({totalCartItems})
              </h3>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-stone-100 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex-grow flex flex-col items-center justify-center text-stone-400 space-y-3 py-16">
                <ShoppingBag className="w-12 h-12 stroke-1" />
                <p className="text-sm">Savatchangiz hozircha bo'sh</p>
              </div>
            ) : (
              <div className="flex-grow flex flex-col justify-between space-y-6 pt-4">
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {cart.map(item => (
                    <div key={item.id} className="flex items-center justify-between bg-stone-50 p-3.5 rounded-xl border border-stone-100">
                      <div className="pr-3">
                        <h4 className="font-bold text-sm text-stone-900">{item.name}</h4>
                        <span className="text-xs font-semibold text-rose-600">{Number(item.price).toLocaleString()} so'm</span>
                      </div>
                      <div className="flex items-center gap-2.5 bg-white px-2.5 py-1 rounded-lg border border-stone-200">
                        <button onClick={() => updateCartQty(item.id, -1)} className="text-stone-500 hover:text-stone-900"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="font-bold text-sm w-4 text-center">{item.qty}</span>
                        <button onClick={() => updateCartQty(item.id, 1)} className="text-stone-500 hover:text-stone-900"><Plus className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handlePlaceOrder} className="space-y-3.5 border-t border-stone-100 pt-4">
                  <div className="flex justify-between items-center text-base font-extrabold">
                    <span>Jami to'lov:</span>
                    <span className="text-rose-600 text-lg">{totalCartPrice.toLocaleString()} so'm</span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">Ismingiz *</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ismingizni kiriting"
                      className="w-full bg-stone-50 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">Telefon raqamingiz *</label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="w-full bg-stone-50 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">Yetkazib berish manzili *</label>
                    <input
                      type="text"
                      required
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Tuman, ko'cha, uy raqami"
                      className="w-full bg-stone-50 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">Qo'shimcha izoh (ixtiyoriy)</label>
                    <input
                      type="text"
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                      placeholder="Masalan: Soat 18:00 ga yetkazilsin"
                      className="w-full bg-stone-50 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-rose-600/25 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <CheckCircle className="w-5 h-5" />
                    {isSubmitting ? "Yuborilmoqda..." : "Buyurtmani tasdiqlash"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-stone-900 text-stone-300 pt-16 pb-10 border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-stone-800">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center shadow-md">
                <Cake className="w-5 h-5" />
              </div>
              <div>
                <span className="text-lg font-bold text-white tracking-tight block leading-none">Ovsinlar</span>
                <span className="text-[10px] font-semibold tracking-widest uppercase text-rose-500">Bakery and Cake</span>
              </div>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              Tabiiy va mazali shirinliklar oilaviy bayramlaringiz va har kuningizni yanada go'zal qiladi.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wider uppercase">Tezkor havolalar</h4>
            <div className="flex flex-col space-y-2 text-sm">
              <button onClick={() => setActivePage('home')} className="text-left text-stone-400 hover:text-white transition">Bosh sahifa</button>
              <button onClick={() => setActivePage('menu')} className="text-left text-stone-400 hover:text-white transition">Menyu vitrinasi</button>
              <button onClick={() => setActivePage('contact')} className="text-left text-stone-400 hover:text-white transition">Aloqa ma'lumotlari</button>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wider uppercase">Biz bilan bog'lanish</h4>
            <div className="space-y-2.5 text-sm text-stone-400">
              <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-rose-500" /> {settings.phone}</p>
              <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-rose-500" /> {settings.workHours}</p>
              <p className="flex items-start gap-2"><MapPin className="w-4 h-4 text-rose-500 mt-0.5" /> {settings.address}</p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© 2026 Ovsinlar Bakery. Barcha huquqlar himoyalangan.</p>
          <div className="flex items-center gap-6">
            <a href={settings.telegramLink} target="_blank" rel="noreferrer" className="hover:text-white transition">Telegram Kanal</a>
            <a href={settings.instagramLink} target="_blank" rel="noreferrer" className="hover:text-white transition">Instagram Profil</a>
          </div>
        </div>
      </footer>
    </div>
  );
}