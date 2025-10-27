import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Package } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Hammadde = () => {
  const { isAdmin } = useAuth();
  const [stok, setStok] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    gaz: '',
    petkim: '',
    estol: '',
    talk: '',
    masura_100: '',
    masura_120: '',
    masura_150: '',
    masura_200: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/hammadde-stok`);
      setStok(response.data);
      
      // Formu mevcut stokla doldur
      setFormData({
        gaz: response.data.gaz || '',
        petkim: response.data.petkim || '',
        estol: response.data.estol || '',
        talk: response.data.talk || '',
        masura_100: response.data.masura_100 || '',
        masura_120: response.data.masura_120 || '',
        masura_150: response.data.masura_150 || '',
        masura_200: response.data.masura_200 || ''
      });
    } catch (error) {
      console.error("Veri yükleme hatası:", error);
      toast.error("Veriler yüklenemedi");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      const payload = {
        gaz: parseFloat(formData.gaz) || 0,
        petkim: parseFloat(formData.petkim) || 0,
        estol: parseFloat(formData.estol) || 0,
        talk: parseFloat(formData.talk) || 0,
        masura_100: parseInt(formData.masura_100) || 0,
        masura_120: parseInt(formData.masura_120) || 0,
        masura_150: parseInt(formData.masura_150) || 0,
        masura_200: parseInt(formData.masura_200) || 0
      };
      
      await axios.put(`${API}/hammadde-stok/set`, payload);
      toast.success("Hammadde stokları güncellendi!");
      fetchData();
    } catch (error) {
      console.error("Kaydetme hatası:", error);
      toast.error("Kaydetme başarısız");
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

  return (
    <div className="space-y-6" data-testid="hammadde-sayfa">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Hammadde Stok Yönetimi</h1>
        <p className="text-slate-400">Hammadde stoklarını görüntüleyin ve güncelleyin</p>
      </div>

      {/* Mevcut Stok Durumu */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Mevcut Stok Durumu</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { key: 'gaz', label: 'GAZ', color: 'blue' },
            { key: 'petkim', label: 'PETKİM', color: 'purple' },
            { key: 'estol', label: 'EŞTOL', color: 'cyan' },
            { key: 'talk', label: 'TALK', color: 'indigo' },
            { key: 'masura_100', label: 'MASURA 100', color: 'red', isInt: true },
            { key: 'masura_120', label: 'MASURA 120', color: 'violet', isInt: true },
            { key: 'masura_150', label: 'MASURA 150', color: 'fuchsia', isInt: true },
            { key: 'masura_200', label: 'MASURA 200', color: 'pink', isInt: true }
          ].map((item) => (
            <div
              key={item.key}
              className={`bg-${item.color}-600/20 border border-${item.color}-600/30 rounded-lg p-4`}
            >
              <p className="text-sm text-slate-400 mb-1">{item.label}</p>
              <p className="text-2xl font-bold text-white">
                {item.isInt ? formatInteger(stok?.[item.key]) : formatNumber(stok?.[item.key])}
              </p>
              <p className="text-xs text-slate-500 mt-1">{item.isInt ? 'adet' : 'kg'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Stok Güncelleme Formu - Sadece Admin */}
      {isAdmin() && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-indigo-400" />
            Stok Güncelle
          </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="gaz" className="text-slate-300">Gaz (kg)</Label>
              <Input
                id="gaz"
                type="number"
                step="0.01"
                value={formData.gaz}
                onChange={(e) => setFormData({...formData, gaz: e.target.value})}
                className="bg-slate-900 border-slate-700 text-white"
                data-testid="gaz-input"
              />
            </div>
            <div>
              <Label htmlFor="petkim" className="text-slate-300">Petkim (kg)</Label>
              <Input
                id="petkim"
                type="number"
                step="0.01"
                value={formData.petkim}
                onChange={(e) => setFormData({...formData, petkim: e.target.value})}
                className="bg-slate-900 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label htmlFor="estol" className="text-slate-300">Eştol (kg)</Label>
              <Input
                id="estol"
                type="number"
                step="0.01"
                value={formData.estol}
                onChange={(e) => setFormData({...formData, estol: e.target.value})}
                className="bg-slate-900 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label htmlFor="talk" className="text-slate-300">Talk (kg)</Label>
              <Input
                id="talk"
                type="number"
                step="0.01"
                value={formData.talk}
                onChange={(e) => setFormData({...formData, talk: e.target.value})}
                className="bg-slate-900 border-slate-700 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="masura_100" className="text-slate-300">Masura 100 (adet)</Label>
              <Input
                id="masura_100"
                type="number"
                value={formData.masura_100}
                onChange={(e) => setFormData({...formData, masura_100: e.target.value})}
                className="bg-slate-900 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label htmlFor="masura_120" className="text-slate-300">Masura 120 (adet)</Label>
              <Input
                id="masura_120"
                type="number"
                value={formData.masura_120}
                onChange={(e) => setFormData({...formData, masura_120: e.target.value})}
                className="bg-slate-900 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label htmlFor="masura_150" className="text-slate-300">Masura 150 (adet)</Label>
              <Input
                id="masura_150"
                type="number"
                value={formData.masura_150}
                onChange={(e) => setFormData({...formData, masura_150: e.target.value})}
                className="bg-slate-900 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label htmlFor="masura_200" className="text-slate-300">Masura 200 (adet)</Label>
              <Input
                id="masura_200"
                type="number"
                value={formData.masura_200}
                onChange={(e) => setFormData({...formData, masura_200: e.target.value})}
                className="bg-slate-900 border-slate-700 text-white"
              />
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700"
            data-testid="submit-hammadde-btn"
          >
            {loading ? "Kaydediliyor..." : "Stokları Güncelle"}
          </Button>
        </form>
      </div>
      )}
    </div>
  );
};

export default Hammadde;
