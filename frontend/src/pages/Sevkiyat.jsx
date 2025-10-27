import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Truck, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Sevkiyat = () => {
  const { isAdmin } = useAuth();
  const [sevkiyatList, setSevkiyatList] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    tarih: new Date().toISOString().split('T')[0],
    alici_firma: '',
    kalinlik: '',
    en: '',
    metre: '',
    metrekare: '',
    adet: '',
    irsaliye_no: '',
    arac_plaka: '',
    sofor: '',
    cikis_saati: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get(`${API}/sevkiyat`);
      setSevkiyatList(response.data);
    } catch (error) {
      console.error("Veri yükleme hatası:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const payload = {
        ...formData,
        kalinlik: parseFloat(formData.kalinlik),
        en: parseFloat(formData.en),
        metre: parseFloat(formData.metre),
        metrekare: parseFloat(formData.metrekare),
        adet: parseInt(formData.adet)
      };
      
      await axios.post(`${API}/sevkiyat`, payload);
      toast.success("Sevkiyat kaydı eklendi!");
      setFormData({
        tarih: new Date().toISOString().split('T')[0],
        alici_firma: '',
        kalinlik: '',
        en: '',
        metre: '',
        metrekare: '',
        adet: '',
        irsaliye_no: '',
        arac_plaka: '',
        sofor: '',
        cikis_saati: ''
      });
      fetchData();
    } catch (error) {
      toast.error("Kaydetme başarısız");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Silmek istediğinizden emin misiniz?")) return;
    try {
      await axios.delete(`${API}/sevkiyat/${id}`);
      toast.success("Sevkiyat silindi!");
      fetchData();
    } catch (error) {
      toast.error("Silme başarısız");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Sevkiyat</h1>
        <p className="text-slate-400">Sevkiyat kayıtlarını yönetin</p>
      </div>

      {isAdmin() && (
        <div className="bg-black border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Plus className="h-5 w-5 text-green-400" />
            Yeni Sevkiyat
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Input placeholder="Tarih" type="date" value={formData.tarih} onChange={(e) => setFormData({...formData, tarih: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
              <Input placeholder="Alıcı Firma" value={formData.alici_firma} onChange={(e) => setFormData({...formData, alici_firma: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
              <Input placeholder="Kalınlık (mm)" type="number" step="0.01" value={formData.kalinlik} onChange={(e) => setFormData({...formData, kalinlik: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
              <Input placeholder="En (cm)" type="number" step="0.01" value={formData.en} onChange={(e) => setFormData({...formData, en: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Input placeholder="Metre" type="number" step="0.01" value={formData.metre} onChange={(e) => setFormData({...formData, metre: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
              <Input placeholder="Metrekare" type="number" step="0.01" value={formData.metrekare} onChange={(e) => setFormData({...formData, metrekare: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
              <Input placeholder="Adet" type="number" value={formData.adet} onChange={(e) => setFormData({...formData, adet: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
              <Input placeholder="İrsaliye No" value={formData.irsaliye_no} onChange={(e) => setFormData({...formData, irsaliye_no: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input placeholder="Araç Plaka" value={formData.arac_plaka} onChange={(e) => setFormData({...formData, arac_plaka: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
              <Input placeholder="Şoför" value={formData.sofor} onChange={(e) => setFormData({...formData, sofor: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
              <Input placeholder="Çıkış Saati" type="time" value={formData.cikis_saati} onChange={(e) => setFormData({...formData, cikis_saati: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
            </div>
            <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              Sevkiyat Ekle
            </Button>
          </form>
        </div>
      )}

      <div className="bg-black border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Truck className="h-5 w-5" />
          Sevkiyat Listesi
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-slate-800">
                <th className="text-left py-3 px-4 text-slate-300">Tarih</th>
                <th className="text-left py-3 px-4 text-slate-300">Alıcı</th>
                <th className="text-right py-3 px-4 text-slate-300">Kalınlık</th>
                <th className="text-right py-3 px-4 text-slate-300">En</th>
                <th className="text-right py-3 px-4 text-slate-300">Metre</th>
                <th className="text-right py-3 px-4 text-slate-300">m²</th>
                <th className="text-right py-3 px-4 text-slate-300">Adet</th>
                <th className="text-left py-3 px-4 text-slate-300">İrsaliye</th>
                <th className="text-left py-3 px-4 text-slate-300">Plaka</th>
                <th className="text-left py-3 px-4 text-slate-300">Şoför</th>
                <th className="text-left py-3 px-4 text-slate-300">Saat</th>
                {isAdmin() && <th className="text-center py-3 px-4 text-slate-300">İşlem</th>}
              </tr>
            </thead>
            <tbody>
              {sevkiyatList.map((item) => (
                <tr key={item.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                  <td className="py-3 px-4 text-white">{item.tarih}</td>
                  <td className="py-3 px-4 text-white font-medium">{item.alici_firma}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{item.kalinlik}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{item.en}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{item.metre}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{item.metrekare}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{item.adet}</td>
                  <td className="py-3 px-4 text-slate-300">{item.irsaliye_no}</td>
                  <td className="py-3 px-4 text-slate-300">{item.arac_plaka}</td>
                  <td className="py-3 px-4 text-slate-300">{item.sofor}</td>
                  <td className="py-3 px-4 text-slate-300">{item.cikis_saati}</td>
                  {isAdmin() && (
                    <td className="text-center py-3 px-4">
                      <Button onClick={() => handleDelete(item.id)} variant="ghost" size="sm" className="text-red-400 hover:text-red-300">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Sevkiyat;
