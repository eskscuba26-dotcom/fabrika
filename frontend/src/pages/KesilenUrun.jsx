import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Scissors, Plus, Calculator } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const KesilenUrun = () => {
  const { isAdmin } = useAuth();
  const [kesilenList, setKesilenList] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    ana_kalinlik: '',
    ana_en: '',
    ana_metre: '',
    ana_metrekare: '',
    kesilen_kalinlik: '',
    kesilen_en: '',
    kesilen_boy: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get(`${API}/kesilen-urun`);
      setKesilenList(response.data);
    } catch (error) {
      console.error("Veri yükleme hatası:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const payload = {
        ana_kalinlik: parseFloat(formData.ana_kalinlik),
        ana_en: parseFloat(formData.ana_en),
        ana_metre: parseFloat(formData.ana_metre),
        ana_metrekare: parseFloat(formData.ana_metrekare),
        kesilen_kalinlik: parseFloat(formData.kesilen_kalinlik),
        kesilen_en: parseFloat(formData.kesilen_en),
        kesilen_boy: parseFloat(formData.kesilen_boy)
      };
      
      await axios.post(`${API}/kesilen-urun`, payload);
      toast.success("Kesilmiş ürün kaydı eklendi!");
      setFormData({
        ana_kalinlik: '',
        ana_en: '',
        ana_metre: '',
        ana_metrekare: '',
        kesilen_kalinlik: '',
        kesilen_en: '',
        kesilen_boy: ''
      });
      fetchData();
    } catch (error) {
      toast.error("Kaydetme başarısız");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Kesilmiş Ürün</h1>
        <p className="text-slate-400">Ana malzemeden kesilen ürünleri hesaplayın</p>
      </div>

      {isAdmin() && (
        <div className="bg-black border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Calculator className="h-5 w-5 text-green-400" />
            Kesilmiş Ürün Hesapla
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Ana Malzeme</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label className="text-slate-300">Kalınlık (mm)</Label>
                  <Input type="number" step="0.01" value={formData.ana_kalinlik} onChange={(e) => setFormData({...formData, ana_kalinlik: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
                </div>
                <div>
                  <Label className="text-slate-300">En (cm)</Label>
                  <Input type="number" step="0.01" value={formData.ana_en} onChange={(e) => setFormData({...formData, ana_en: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
                </div>
                <div>
                  <Label className="text-slate-300">Metre (m)</Label>
                  <Input type="number" step="0.01" value={formData.ana_metre} onChange={(e) => setFormData({...formData, ana_metre: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
                </div>
                <div>
                  <Label className="text-slate-300">Metrekare (m²)</Label>
                  <Input type="number" step="0.01" value={formData.ana_metrekare} onChange={(e) => setFormData({...formData, ana_metrekare: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Kesilecek Ürün</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-slate-300">Kalınlık (mm)</Label>
                  <Input type="number" step="0.01" value={formData.kesilen_kalinlik} onChange={(e) => setFormData({...formData, kesilen_kalinlik: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
                </div>
                <div>
                  <Label className="text-slate-300">En (cm)</Label>
                  <Input type="number" step="0.01" value={formData.kesilen_en} onChange={(e) => setFormData({...formData, kesilen_en: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
                </div>
                <div>
                  <Label className="text-slate-300">Boy (cm)</Label>
                  <Input type="number" step="0.01" value={formData.kesilen_boy} onChange={(e) => setFormData({...formData, kesilen_boy: e.target.value})} required className="bg-slate-950 border-slate-800 text-white" />
                </div>
              </div>
            </div>

            <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700">
              <Calculator className="h-4 w-4 mr-2" />
              Hesapla ve Kaydet
            </Button>
          </form>
        </div>
      )}

      <div className="bg-black border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Scissors className="h-5 w-5" />
          Kesilmiş Ürün Listesi
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-slate-800">
                <th className="text-left py-3 px-4 text-slate-300">Ana Kal.</th>
                <th className="text-left py-3 px-4 text-slate-300">Ana En</th>
                <th className="text-left py-3 px-4 text-slate-300">Ana Metre</th>
                <th className="text-left py-3 px-4 text-slate-300">Kes. Kal.</th>
                <th className="text-left py-3 px-4 text-slate-300">Kes. En</th>
                <th className="text-left py-3 px-4 text-slate-300">Kes. Boy</th>
                <th className="text-right py-3 px-4 text-slate-300">Çıkan Adet</th>
                <th className="text-right py-3 px-4 text-slate-300">Bobinden</th>
              </tr>
            </thead>
            <tbody>
              {kesilenList.map((item) => (
                <tr key={item.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                  <td className="py-3 px-4 text-slate-300">{item.ana_kalinlik}</td>
                  <td className="py-3 px-4 text-slate-300">{item.ana_en}</td>
                  <td className="py-3 px-4 text-slate-300">{item.ana_metre}</td>
                  <td className="py-3 px-4 text-slate-300">{item.kesilen_kalinlik}</td>
                  <td className="py-3 px-4 text-slate-300">{item.kesilen_en}</td>
                  <td className="py-3 px-4 text-slate-300">{item.kesilen_boy}</td>
                  <td className="text-right py-3 px-4 text-green-400 font-bold">{item.cikan_adet}</td>
                  <td className="text-right py-3 px-4 text-blue-400 font-bold">{item.bobinden_adet}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default KesilenUrun;
