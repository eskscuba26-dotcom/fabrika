import { useState, useEffect } from "react";
import axios from "axios";
import { Package, TrendingUp, ShoppingCart, DollarSign, Users, Layers, Scissors } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AnaSayfa = () => {
  const [hammaddeStok, setHammaddeStok] = useState(null);
  const [uretimOzet, setUretimOzet] = useState(null);
  const [tuketimOzet, setTuketimOzet] = useState(null);
  const [kullaniciCount, setKullaniciCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [hammaddeRes, uretimRes, tuketimRes, kullaniciRes] = await Promise.all([
        axios.get(`${API}/hammadde-stok`),
        axios.get(`${API}/uretim/ozet`),
        axios.get(`${API}/tuketim/ozet`),
        axios.get(`${API}/kullanici`)
      ]);
      
      setHammaddeStok(hammaddeRes.data);
      setUretimOzet(uretimRes.data);
      setTuketimOzet(tuketimRes.data);
      setKullaniciCount(kullaniciRes.data.length);
    } catch (error) {
      console.error("Veri yükleme hatası:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num || 0);
  };

  const formatInteger = (num) => {
    return new Intl.NumberFormat('tr-TR').format(num || 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8" data-testid="ana-sayfa">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-slate-400">Tüm sistemin genel görünümü</p>
      </div>

      {/* Hammadde Stokları */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Package className="h-6 w-6 text-indigo-400" />
          Hammadde Stokları
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {[
            { key: 'gaz', label: 'GAZ', color: 'from-blue-600 to-blue-700' },
            { key: 'petkim', label: 'PETKİM', color: 'from-purple-600 to-purple-700' },
            { key: 'estol', label: 'EŞTOL', color: 'from-cyan-600 to-cyan-700' },
            { key: 'talk', label: 'TALK', color: 'from-indigo-600 to-indigo-700' },
            { key: 'masura_100', label: 'MASURA 100', color: 'from-red-600 to-red-700', isInt: true },
            { key: 'masura_120', label: 'MASURA 120', color: 'from-violet-600 to-violet-700', isInt: true },
            { key: 'masura_150', label: 'MASURA 150', color: 'from-fuchsia-600 to-fuchsia-700', isInt: true },
            { key: 'masura_200', label: 'MASURA 200', color: 'from-pink-600 to-pink-700', isInt: true }
          ].map((item) => (
            <div
              key={item.key}
              className={`bg-gradient-to-br ${item.color} rounded-xl p-4 shadow-lg hover:shadow-xl transition-shadow`}
            >
              <p className="text-xs font-medium text-white/90 mb-2">{item.label}</p>
              <p className="text-2xl font-bold text-white">
                {item.isInt ? formatInteger(hammaddeStok?.[item.key]) : formatNumber(hammaddeStok?.[item.key])}
              </p>
              <p className="text-xs text-white/70 mt-1">{item.isInt ? 'adet' : 'kg'}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Üretim & Stok */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-green-400" />
          Üretim & Stok Durumu
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <TrendingUp className="h-8 w-8 text-white/80" />
              <span className="text-3xl">📈</span>
            </div>
            <p className="text-sm text-white/90 mb-1">Toplam Üretim</p>
            <p className="text-4xl font-bold text-white">{formatInteger(uretimOzet?.toplam_uretim)}</p>
            <p className="text-xs text-white/70 mt-2">adet</p>
          </div>

          <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <Layers className="h-8 w-8 text-white/80" />
              <span className="text-3xl">📦</span>
            </div>
            <p className="text-sm text-white/90 mb-1">Normal Stok</p>
            <p className="text-4xl font-bold text-white">{formatInteger(uretimOzet?.normal_stok)}</p>
            <p className="text-xs text-white/70 mt-2">adet</p>
          </div>

          <div className="bg-gradient-to-br from-orange-600 to-orange-700 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <Scissors className="h-8 w-8 text-white/80" />
              <span className="text-3xl">✂️</span>
            </div>
            <p className="text-sm text-white/90 mb-1">Kesilmiş Stok</p>
            <p className="text-4xl font-bold text-white">{formatInteger(uretimOzet?.kesilmis_stok)}</p>
            <p className="text-xs text-white/70 mt-2">adet</p>
          </div>
        </div>
      </section>

      {/* Tüketim Özeti */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <ShoppingCart className="h-6 w-6 text-yellow-400" />
          Toplam Tüketim
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { key: 'petkim', label: 'Petkim', color: 'from-purple-600/20 to-purple-600/10' },
            { key: 'estol', label: 'Eştol', color: 'from-cyan-600/20 to-cyan-600/10' },
            { key: 'talk', label: 'Talk', color: 'from-indigo-600/20 to-indigo-600/10' },
            { key: 'fire', label: 'Fire', color: 'from-orange-600/20 to-orange-600/10' },
            { key: 'gaz', label: 'Gaz', color: 'from-blue-600/20 to-blue-600/10' }
          ].map((item) => (
            <div
              key={item.key}
              className={`bg-gradient-to-br ${item.color} border border-slate-700 rounded-lg p-4`}
            >
              <p className="text-sm text-slate-400 mb-1">{item.label}</p>
              <p className="text-2xl font-bold text-white">{formatNumber(tuketimOzet?.[item.key])}</p>
              <p className="text-xs text-slate-500 mt-1">kg</p>
            </div>
          ))}
        </div>
      </section>

      {/* Kullanıcı Sayısı */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Users className="h-6 w-6 text-pink-400" />
          Kullanıcı İstatistikleri
        </h2>
        <div className="bg-gradient-to-br from-pink-600 to-pink-700 rounded-xl p-6 shadow-lg inline-block">
          <div className="flex items-center gap-4">
            <Users className="h-12 w-12 text-white/80" />
            <div>
              <p className="text-sm text-white/90 mb-1">Toplam Kayıtlı Kullanıcı</p>
              <p className="text-4xl font-bold text-white">{kullaniciCount}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AnaSayfa;