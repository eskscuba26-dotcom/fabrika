import { useState, useEffect } from "react";
import axios from "axios";
import { Package, TrendingUp, Layers, Scissors } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AnaSayfa = () => {
  const [hammaddeStok, setHammaddeStok] = useState(null);
  const [uretimOzet, setUretimOzet] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [hammaddeRes, uretimRes] = await Promise.all([
        axios.get(`${API}/hammadde-stok`),
        axios.get(`${API}/uretim/ozet`)
      ]);
      
      setHammaddeStok(hammaddeRes.data);
      setUretimOzet(uretimRes.data);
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

  const hammaddeler = [
    { key: 'gaz', label: 'GAZ', icon: '🔵', unit: 'kg', gradient: 'from-blue-500 to-blue-600' },
    { key: 'petkim', label: 'PETKİM', icon: '🟣', unit: 'kg', gradient: 'from-purple-500 to-purple-600' },
    { key: 'estol', label: 'EŞTOL', icon: '🔷', unit: 'kg', gradient: 'from-cyan-500 to-cyan-600' },
    { key: 'talk', label: 'TALK', icon: '🟪', unit: 'kg', gradient: 'from-indigo-500 to-indigo-600' },
    { key: 'masura_100', label: 'MASURA 100', icon: '🔴', unit: 'adet', gradient: 'from-red-500 to-red-600', isInteger: true },
    { key: 'masura_120', label: 'MASURA 120', icon: '🟣', unit: 'adet', gradient: 'from-violet-500 to-violet-600', isInteger: true },
    { key: 'masura_150', label: 'MASURA 150', icon: '🟣', unit: 'adet', gradient: 'from-fuchsia-500 to-fuchsia-600', isInteger: true },
    { key: 'masura_200', label: 'MASURA 200', icon: '🟣', unit: 'adet', gradient: 'from-pink-500 to-pink-600', isInteger: true }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="ana-sayfa">
      {/* Hammadde Stokları - 8 Kart Tek Satırda */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
          <Package className="h-5 w-5" />
          Hammadde Stokları
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {hammaddeler.map((item) => (
            <div
              key={item.key}
              className={`bg-gradient-to-br ${item.gradient} rounded-lg p-3 shadow-md hover:shadow-lg transition-shadow`}
              data-testid={`hammadde-${item.key}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg">{item.icon}</span>
                <Package className="h-4 w-4 text-white/80" />
              </div>
              <p className="text-xs font-medium text-white/90 mb-1">{item.label}</p>
              <p className="text-xl font-bold text-white" data-testid={`${item.key}-value`}>
                {item.isInteger 
                  ? formatInteger(hammaddeStok?.[item.key]) 
                  : formatNumber(hammaddeStok?.[item.key])}
              </p>
              <p className="text-[10px] text-white/70">{item.unit}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Üretim & Stok - 3 Kart Tek Satırda */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Üretim & Stok
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Toplam Üretim */}
          <div
            className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-3 shadow-md hover:shadow-lg transition-shadow"
            data-testid="toplam-uretim-card"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-lg">🟢</span>
              <TrendingUp className="h-4 w-4 text-white/80" />
            </div>
            <p className="text-xs font-medium text-white/90 mb-1">Toplam Üretim</p>
            <p className="text-xl font-bold text-white" data-testid="toplam-uretim-value">
              {formatInteger(uretimOzet?.toplam_uretim)}
            </p>
            <p className="text-[10px] text-white/70">adet</p>
          </div>

          {/* Normal Stok */}
          <div
            className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg p-3 shadow-md hover:shadow-lg transition-shadow"
            data-testid="normal-stok-card"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-lg">🟢</span>
              <Layers className="h-4 w-4 text-white/80" />
            </div>
            <p className="text-xs font-medium text-white/90 mb-1">Normal Stok</p>
            <p className="text-xl font-bold text-white" data-testid="normal-stok-value">
              {formatInteger(uretimOzet?.normal_stok)}
            </p>
            <p className="text-[10px] text-white/70">adet</p>
          </div>

          {/* Kesilmiş Stok */}
          <div
            className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg p-3 shadow-md hover:shadow-lg transition-shadow"
            data-testid="kesilmis-stok-card"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-lg">🟧</span>
              <Scissors className="h-4 w-4 text-white/80" />
            </div>
            <p className="text-xs font-medium text-white/90 mb-1">Kesilmiş Stok</p>
            <p className="text-xl font-bold text-white" data-testid="kesilmis-stok-value">
              {formatInteger(uretimOzet?.kesilmis_stok)}
            </p>
            <p className="text-[10px] text-white/70">adet</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnaSayfa;