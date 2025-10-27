import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Factory, Plus, Calendar, Trash2 } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Uretim = () => {
  const { isAdmin } = useAuth();
  const [uretimList, setUretimList] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    tarih: new Date().toISOString().split('T')[0],
    model: '',
    adet: '',
    tip: 'normal',
    fire: '',
    hacim: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/uretim`);
      setUretimList(response.data);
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
        tarih: formData.tarih,
        model: formData.model,
        adet: parseInt(formData.adet) || 0,
        tip: formData.tip,
        fire: parseFloat(formData.fire) || 0,
        hacim: parseFloat(formData.hacim) || 0
      };
      
      await axios.post(`${API}/uretim`, payload);
      toast.success("Üretim kaydı eklendi!");
      
      setFormData({
        tarih: new Date().toISOString().split('T')[0],
        model: '',
        adet: '',
        tip: 'normal',
        fire: '',
        hacim: ''
      });
      
      fetchData();
    } catch (error) {
      console.error("Kaydetme hatası:", error);
      toast.error("Kaydetme başarısız");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bu üretim kaydını silmek istediğinizden emin misiniz?")) return;
    try {
      await axios.delete(`${API}/uretim/${id}`);
      toast.success("Üretim kaydı silindi!");
      fetchData();
    } catch (error) {
      toast.error("Silme başarısız");
    }
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num || 0);
  };

  const formatInteger = (num) => {
    return new Intl.NumberFormat('tr-TR').format(num || 0);
  };

  return (
    <div className="space-y-6" data-testid="uretim-sayfa">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Üretim Kaydı</h1>
        <p className="text-slate-400">Üretim verilerinizi kaydedin ve takip edin</p>
      </div>

      {/* Üretim Formu */}
      <div className="bg-black border border-slate-800 rounded-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="tarih" className="flex items-center gap-2 text-slate-300">
                <Calendar className="h-4 w-4" />
                Tarih
              </Label>
              <Input
                id="tarih"
                type="date"
                value={formData.tarih}
                onChange={(e) => setFormData({...formData, tarih: e.target.value})}
                required
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="uretim-tarih-input"
              />
            </div>

            <div>
              <Label htmlFor="model" className="text-slate-300">Model</Label>
              <Input
                id="model"
                type="text"
                value={formData.model}
                onChange={(e) => setFormData({...formData, model: e.target.value})}
                placeholder="Örn: Model-A"
                required
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="model-input"
              />
            </div>

            <div>
              <Label htmlFor="adet" className="text-slate-300">Adet</Label>
              <Input
                id="adet"
                type="number"
                value={formData.adet}
                onChange={(e) => setFormData({...formData, adet: e.target.value})}
                placeholder="0"
                required
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="adet-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="tip" className="text-slate-300">Tip</Label>
              <Select 
                value={formData.tip} 
                onValueChange={(value) => setFormData({...formData, tip: value})}
              >
                <SelectTrigger className="bg-slate-950 border-slate-800 text-white" data-testid="tip-select">
                  <SelectValue placeholder="Tip seçin" />
                </SelectTrigger>
                <SelectContent className="bg-slate-950 border-slate-800 text-white">
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="kesilmis">Kesilmiş</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="fire" className="text-slate-300">Fire (kg)</Label>
              <Input
                id="fire"
                type="number"
                step="0.01"
                value={formData.fire}
                onChange={(e) => setFormData({...formData, fire: e.target.value})}
                placeholder="0.00"
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="uretim-fire-input"
              />
            </div>

            <div>
              <Label htmlFor="hacim" className="text-slate-300">Hacim (m³)</Label>
              <Input
                id="hacim"
                type="number"
                step="0.01"
                value={formData.hacim}
                onChange={(e) => setFormData({...formData, hacim: e.target.value})}
                placeholder="0.00"
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="hacim-input"
              />
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full md:w-auto bg-green-600 hover:bg-green-700"
            data-testid="submit-uretim-btn"
          >
            <Plus className="h-4 w-4 mr-2" />
            {loading ? "Kaydediliyor..." : "Üretim Ekle"}
          </Button>
        </form>
      </div>

      {/* Üretim Listesi */}
      <div className="bg-black border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Üretim Geçmişi</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="uretim-tablo">
            <thead>
              <tr className="border-b-2 border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300">Tarih</th>
                <th className="text-left py-3 px-4 text-slate-300">Model</th>
                <th className="text-center py-3 px-4 text-slate-300">Adet</th>
                <th className="text-center py-3 px-4 text-slate-300">Tip</th>
                <th className="text-right py-3 px-4 text-slate-300">Fire (kg)</th>
                <th className="text-right py-3 px-4 text-slate-300">Hacim (m³)</th>
                {isAdmin() && <th className="text-center py-3 px-4 text-slate-300">İşlem</th>}
              </tr>
            </thead>
            <tbody>
              {uretimList.map((item) => (
                <tr key={item.id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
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
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.fire)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.hacim)}</td>
                  {isAdmin() && (
                    <td className="text-center py-3 px-4">
                      <Button onClick={() => handleDelete(item.id)} variant="ghost" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-900/20">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
              {uretimList.length === 0 && (
                <tr>
                  <td colSpan={isAdmin() ? "7" : "6"} className="text-center py-8 text-slate-500">
                    Henüz üretim kaydı yok
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Uretim;