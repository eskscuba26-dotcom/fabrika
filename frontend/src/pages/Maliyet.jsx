import { useState, useEffect } from "react";
import axios from "axios";
import { Card } from "@/components/ui/card";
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="maliyet-sayfa">
      <div className="flex items-center gap-3">
        <Calculator className="h-7 w-7 text-indigo-600" />
        <h1 className="text-2xl font-bold text-slate-800">Maliyet Analizi</h1>
      </div>

      <Card className="p-6">
        <div className="mb-4">
          <p className="text-sm text-slate-600">
            Gaz tüketimi, günlük üretim hacim oranına göre her modele otomatik olarak paylaştırılmaktadır.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="maliyet-tablo">
            <thead>
              <tr className="border-b-2 border-slate-200">
                <th className="text-left py-3 px-4">Tarih</th>
                <th className="text-left py-3 px-4">Model</th>
                <th className="text-center py-3 px-4">Adet</th>
                <th className="text-center py-3 px-4">Tip</th>
                <th className="text-right py-3 px-4">Hacim (m³)</th>
                <th className="text-right py-3 px-4">Fire (kg)</th>
                <th className="text-right py-3 px-4">Gaz Payı (kg)</th>
                <th className="text-right py-3 px-4">Petkim (kg)</th>
                <th className="text-right py-3 px-4">Eştol (kg)</th>
                <th className="text-right py-3 px-4">Talk (kg)</th>
                <th className="text-right py-3 px-4 font-bold">Toplam (kg)</th>
              </tr>
            </thead>
            <tbody>
              {maliyetList.map((item, index) => (
                <tr key={index} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4">{item.tarih}</td>
                  <td className="py-3 px-4 font-medium">{item.model}</td>
                  <td className="text-center py-3 px-4">{formatInteger(item.adet)}</td>
                  <td className="text-center py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      item.tip === 'normal' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {item.tip === 'normal' ? 'Normal' : 'Kesilmiş'}
                    </span>
                  </td>
                  <td className="text-right py-3 px-4">{formatNumber(item.hacim)}</td>
                  <td className="text-right py-3 px-4">{formatNumber(item.fire)}</td>
                  <td className="text-right py-3 px-4 text-blue-600 font-medium">
                    {formatNumber(item.gaz_payi)}
                  </td>
                  <td className="text-right py-3 px-4">{formatNumber(item.petkim)}</td>
                  <td className="text-right py-3 px-4">{formatNumber(item.estol)}</td>
                  <td className="text-right py-3 px-4">{formatNumber(item.talk)}</td>
                  <td className="text-right py-3 px-4 font-bold text-indigo-700">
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
      </Card>

      {/* Açıklama */}
      <Card className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50">
        <h3 className="font-bold text-sm text-slate-800 mb-2">💡 Hesaplama Mantığı</h3>
        <ul className="text-xs text-slate-600 space-y-1">
          <li>• Günlük toplam hacim hesaplanır</li>
          <li>• Her modelin hacim oranı bulunur</li>
          <li>• Gaz tüketimi hacim oranına göre modellere paylaştırılır</li>
          <li>• Diğer hammaddeler (Petkim, Eştol, Talk) de aynı şekilde paylaştırılır</li>
          <li>• Fire doğrudan modelin kendi fire değeridir</li>
        </ul>
      </Card>
    </div>
  );
};

export default Maliyet;
