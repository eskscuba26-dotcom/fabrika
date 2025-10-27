import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Package, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Hammadde = () => {
  const { isAdmin } = useAuth();
  const [hammaddeList, setHammaddeList] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    ad: '',
    miktar: '',
    birim: 'kg',
    para_birimi: 'TL',
    birim_fiyat: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/hammadde`);
      setHammaddeList(response.data);
    } catch (error) {
      console.error("Veri yükleme hatası:", error);
      toast.error("Veriler yüklenemedi");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.ad || !formData.miktar) {
      toast.error("Ad ve Miktar alanları zorunludur");
      return;
    }
    
    try {
      setLoading(true);
      const payload = {
        ad: formData.ad,
        miktar: parseFloat(formData.miktar),
        birim: formData.birim,
        para_birimi: formData.para_birimi,
        birim_fiyat: parseFloat(formData.birim_fiyat) || 0
      };
      
      await axios.post(`${API}/hammadde`, payload);
      toast.success("Hammadde eklendi!");
      
      setFormData({
        ad: '',
        miktar: '',
        birim: 'kg',
        para_birimi: 'TL',
        birim_fiyat: ''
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
    if (!window.confirm("Bu hammaddeyi silmek istediğinizden emin misiniz?")) {
      return;
    }

    try {
      await axios.delete(`${API}/hammadde/${id}`);
      toast.success("Hammadde silindi!");
      fetchData();
    } catch (error) {
      console.error("Silme hatası:", error);
      toast.error("Silme başarısız");
    }
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num || 0);
  };

  return (
    <div className="space-y-6" data-testid="hammadde-sayfa">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Hammadde</h1>
        <p className="text-slate-400">Hammadde listesini görüntüleyin ve yönetin</p>
      </div>

      {/* Yeni Hammadde Ekle - Sadece Admin */}
      {isAdmin() && (
        <div className="bg-black border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Plus className="h-5 w-5 text-green-400" />
            Yeni Hammadde Ekle
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <Label htmlFor="ad" className="text-slate-300">Hammadde Adı *</Label>
                <Input
                  id="ad"
                  type="text"
                  value={formData.ad}
                  onChange={(e) => setFormData({...formData, ad: e.target.value})}
                  placeholder="Örn: GAZ, PETKİM"
                  required
                  className="bg-slate-950 border-slate-800 text-white"
                  data-testid="ad-input"
                />
              </div>

              <div>
                <Label htmlFor="miktar" className="text-slate-300">Miktar *</Label>
                <Input
                  id="miktar"
                  type="number"
                  step="0.01"
                  value={formData.miktar}
                  onChange={(e) => setFormData({...formData, miktar: e.target.value})}
                  placeholder="0"
                  required
                  className="bg-slate-950 border-slate-800 text-white"
                  data-testid="miktar-input"
                />
              </div>

              <div>
                <Label htmlFor="birim" className="text-slate-300">Birim</Label>
                <Select 
                  value={formData.birim} 
                  onValueChange={(value) => setFormData({...formData, birim: value})}
                >
                  <SelectTrigger className="bg-slate-950 border-slate-800 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-800 text-white">
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="adet">adet</SelectItem>
                    <SelectItem value="litre">litre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="para_birimi" className="text-slate-300">Para Birimi</Label>
                <Select 
                  value={formData.para_birimi} 
                  onValueChange={(value) => setFormData({...formData, para_birimi: value})}
                >
                  <SelectTrigger className="bg-slate-950 border-slate-800 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-800 text-white">
                    <SelectItem value="TL">TL</SelectItem>
                    <SelectItem value="Euro">Euro</SelectItem>
                    <SelectItem value="Dolar">Dolar</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="birim_fiyat" className="text-slate-300">Birim Fiyat</Label>
                <Input
                  id="birim_fiyat"
                  type="number"
                  step="0.01"
                  value={formData.birim_fiyat}
                  onChange={(e) => setFormData({...formData, birim_fiyat: e.target.value})}
                  placeholder="0"
                  className="bg-slate-950 border-slate-800 text-white"
                />
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full md:w-auto bg-green-600 hover:bg-green-700"
              data-testid="submit-hammadde-btn"
            >
              <Plus className="h-4 w-4 mr-2" />
              {loading ? "Ekleniyor..." : "Hammadde Ekle"}
            </Button>
          </form>
        </div>
      )}

      {/* Hammadde Listesi */}
      <div className="bg-black border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Package className="h-5 w-5 text-indigo-400" />
          Hammadde Listesi
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="hammadde-tablo">
            <thead>
              <tr className="border-b-2 border-slate-800">
                <th className="text-left py-3 px-4 text-slate-300">Hammadde Adı</th>
                <th className="text-right py-3 px-4 text-slate-300">Miktar</th>
                <th className="text-left py-3 px-4 text-slate-300">Birim</th>
                <th className="text-right py-3 px-4 text-slate-300">Birim Fiyat</th>
                <th className="text-left py-3 px-4 text-slate-300">Para Birimi</th>
                <th className="text-left py-3 px-4 text-slate-300">Tarih</th>
                {isAdmin() && <th className="text-center py-3 px-4 text-slate-300">İşlem</th>}
              </tr>
            </thead>
            <tbody>
              {hammaddeList.map((item) => (
                <tr key={item.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                  <td className="py-3 px-4 text-white font-medium">{item.ad}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.miktar)}</td>
                  <td className="py-3 px-4 text-slate-300">{item.birim}</td>
                  <td className="text-right py-3 px-4 text-green-400">{formatNumber(item.birim_fiyat)}</td>
                  <td className="py-3 px-4 text-slate-300">{item.para_birimi}</td>
                  <td className="py-3 px-4 text-slate-400 text-xs">
                    {new Date(item.created_at).toLocaleDateString('tr-TR')}
                  </td>
                  {isAdmin() && (
                    <td className="text-center py-3 px-4">
                      <Button
                        onClick={() => handleDelete(item.id)}
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
              {hammaddeList.length === 0 && (
                <tr>
                  <td colSpan={isAdmin() ? "7" : "6"} className="text-center py-8 text-slate-500">
                    Henüz hammadde eklenmemiş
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

export default Hammadde;
