import { useState, useEffect } from "react";
import axios from "axios";
import { Calculator } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Maliyet = () => {
  const [maliyetList, setMaliyetList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/maliyet`);
      setMaliyetList(response.data);
    } catch (error) {
      console.error("Veri yükleme hatası:", error);
      toast.error("Veriler yüklenemedi");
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
    <div className="space-y-6" data-testid="maliyet-sayfa">
      <div className="flex items-center gap-3">
        <Calculator className="h-8 w-8 text-yellow-400" />
        <div>
          <h1 className="text-3xl font-bold text-white">Maliyet Analizi</h1>
          <p className="text-slate-400 mt-1">Otomatik maliyet hesaplama ve raporlama</p>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
        <div className="mb-4">
          <p className="text-sm text-slate-400">
            Gaz tüketimi, günlük üretim hacim oranına göre her modele otomatik olarak paylaştırılmaktadır.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="maliyet-tablo">
            <thead>
              <tr className="border-b-2 border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300">Tarih</th>
                <th className="text-left py-3 px-4 text-slate-300">Model</th>
                <th className="text-center py-3 px-4 text-slate-300">Adet</th>
                <th className="text-center py-3 px-4 text-slate-300">Tip</th>
                <th className="text-right py-3 px-4 text-slate-300">Hacim (m³)</th>
                <th className="text-right py-3 px-4 text-slate-300">Fire (kg)</th>
                <th className="text-right py-3 px-4 text-slate-300">Gaz Payı (kg)</th>
                <th className="text-right py-3 px-4 text-slate-300">Petkim (kg)</th>
                <th className="text-right py-3 px-4 text-slate-300">Eştol (kg)</th>
                <th className="text-right py-3 px-4 text-slate-300">Talk (kg)</th>
                <th className="text-right py-3 px-4 text-slate-300 font-bold">Toplam (kg)</th>
              </tr>
            </thead>
            <tbody>
              {maliyetList.map((item, index) => (
                <tr key={index} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                  <td className="py-3 px-4 text-white">{item.tarih}</td>
                  <td className="py-3 px-4 text-white font-medium">{item.model}</td>
                  <td className="text-center py-3 px-4 text-slate-300">{formatInteger(item.adet)}</td>
                  <td className="text-center py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      item.tip === 'normal' 
                        ? 'bg-green-900/50 text-green-300 border border-green-700' 
                        : 'bg-orange-900/50 text-orange-300 border border-orange-700'
                    }`}>
                      {item.tip === 'normal' ? 'Normal' : 'Kesilmiş'}
                    </span>
                  </td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.hacim)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.fire)}</td>
                  <td className="text-right py-3 px-4 text-blue-400 font-medium">
                    {formatNumber(item.gaz_payi)}
                  </td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.petkim)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.estol)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.talk)}</td>
                  <td className="text-right py-3 px-4 font-bold text-yellow-400">
                    {formatNumber(item.toplam_hammadde)}
                  </td>
                </tr>
              ))}
              {maliyetList.length === 0 && (
                <tr>
                  <td colSpan="11" className="text-center py-8 text-slate-500">
                    Henüz maliyet kaydı yok. Önce tüketim ve üretim kayıtları oluşturun.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Açıklama */}
      <div className="bg-indigo-900/20 border border-indigo-700/50 rounded-xl p-6">
        <h3 className="font-bold text-base text-white mb-3 flex items-center gap-2">
          <span>💡</span> Hesaplama Mantığı
        </h3>
        <ul className="text-sm text-slate-300 space-y-2">
          <li className="flex items-start gap-2">
            <span className="text-indigo-400 mt-0.5">•</span>
            <span>Günlük toplam hacim hesaplanır</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-indigo-400 mt-0.5">•</span>
            <span>Her modelin hacim oranı bulunur</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-indigo-400 mt-0.5">•</span>
            <span>Gaz tüketimi hacim oranına göre modellere paylaştırılır</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-indigo-400 mt-0.5">•</span>
            <span>Diğer hammaddeler (Petkim, Eştol, Talk) de aynı şekilde paylaştırılır</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-indigo-400 mt-0.5">•</span>
            <span>Fire doğrudan modelin kendi fire değeridir</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Maliyet;