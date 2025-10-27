import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Package, Plus, Calendar } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Tuketim = () => {
  const { isAdmin } = useAuth();
  const [tuketimList, setTuketimList] = useState([]);
  const [ozet, setOzet] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    tarih: new Date().toISOString().split('T')[0],
    makine: '',
    petkim: '',
    estol: '',
    talk: '',
    fire: '',
    gaz: '',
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
      const [tuketimRes, ozetRes] = await Promise.all([
        axios.get(`${API}/tuketim`),
        axios.get(`${API}/tuketim/ozet`)
      ]);
      
      setTuketimList(tuketimRes.data);
      setOzet(ozetRes.data);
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
        makine: formData.makine,
        petkim: parseFloat(formData.petkim) || 0,
        estol: parseFloat(formData.estol) || 0,
        talk: parseFloat(formData.talk) || 0,
        fire: parseFloat(formData.fire) || 0,
        gaz: parseFloat(formData.gaz) || 0,
        masura_100: parseInt(formData.masura_100) || 0,
        masura_120: parseInt(formData.masura_120) || 0,
        masura_150: parseInt(formData.masura_150) || 0,
        masura_200: parseInt(formData.masura_200) || 0
      };
      
      await axios.post(`${API}/tuketim`, payload);
      toast.success("Tüketim kaydı eklendi!");
      
      // Formu temizle
      setFormData({
        tarih: new Date().toISOString().split('T')[0],
        makine: '',
        petkim: '',
        estol: '',
        talk: '',
        fire: '',
        gaz: '',
        masura_100: '',
        masura_120: '',
        masura_150: '',
        masura_200: ''
      });
      
      // Verileri yenile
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
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num || 0);
  };

  const formatInteger = (num) => {
    return new Intl.NumberFormat('tr-TR').format(num || 0);
  };

  return (
    <div className="space-y-6" data-testid="tuketim-sayfa">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Günlük Tüketim Kaydı</h1>
        <p className="text-slate-400">Hammadde tüketimlerini kaydedin ve görüntüleyin</p>
      </div>

      {/* Özet Kartlar */}
      {ozet && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-purple-600/20 border border-purple-600/30 rounded-lg p-4">
            <p className="text-sm text-slate-400 mb-1">Petkim</p>
            <p className="text-2xl font-bold text-white" data-testid="ozet-petkim">
              {formatNumber(ozet.petkim)} kg
            </p>
          </div>
          <div className="bg-cyan-600/20 border border-cyan-600/30 rounded-lg p-4">
            <p className="text-sm text-slate-400 mb-1">Eştol</p>
            <p className="text-2xl font-bold text-white" data-testid="ozet-estol">
              {formatNumber(ozet.estol)} kg
            </p>
          </div>
          <div className="bg-indigo-600/20 border border-indigo-600/30 rounded-lg p-4">
            <p className="text-sm text-slate-400 mb-1">Talk</p>
            <p className="text-2xl font-bold text-white" data-testid="ozet-talk">
              {formatNumber(ozet.talk)} kg
            </p>
          </div>
          <div className="bg-orange-600/20 border border-orange-600/30 rounded-lg p-4">
            <p className="text-sm text-slate-400 mb-1">Fire</p>
            <p className="text-2xl font-bold text-white" data-testid="ozet-fire">
              {formatNumber(ozet.fire)} kg
            </p>
          </div>
          <div className="bg-blue-600/20 border border-blue-600/30 rounded-lg p-4">
            <p className="text-sm text-slate-400 mb-1">Gaz</p>
            <p className="text-2xl font-bold text-white" data-testid="ozet-gaz">
              {formatNumber(ozet.gaz)} kg
            </p>
          </div>
        </div>
      )}

      {/* Tüketim Formu */}
      <div className="bg-black border border-slate-800 rounded-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                data-testid="tarih-input"
              />
            </div>

            <div>
              <Label htmlFor="makine" className="text-slate-300">Makine *</Label>
              <Select 
                value={formData.makine} 
                onValueChange={(value) => setFormData({...formData, makine: value})}
              >
                <SelectTrigger className="bg-slate-950 border-slate-800 text-white" data-testid="makine-select">
                  <SelectValue placeholder="Makine seçin" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                  <SelectItem value="Makine 1">Makine 1</SelectItem>
                  <SelectItem value="Makine 2">Makine 2</SelectItem>
                  <SelectItem value="Makine 3">Makine 3</SelectItem>
                  <SelectItem value="Makine 4">Makine 4</SelectItem>
                  <SelectItem value="Makine 5">Makine 5</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <Label htmlFor="petkim" className="text-slate-300">Petkim (kg)</Label>
              <Input
                id="petkim"
                type="number"
                step="0.01"
                value={formData.petkim}
                onChange={(e) => setFormData({...formData, petkim: e.target.value})}
                placeholder="0.00"
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="petkim-input"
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
                placeholder="0.00"
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="estol-input"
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
                placeholder="0.00"
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="talk-input"
              />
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
                data-testid="fire-input"
              />
            </div>
            <div>
              <Label htmlFor="gaz" className="text-slate-300">Gaz (kg)</Label>
              <Input
                id="gaz"
                type="number"
                step="0.01"
                value={formData.gaz}
                onChange={(e) => setFormData({...formData, gaz: e.target.value})}
                placeholder="0.00"
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="gaz-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="masura_100" className="text-slate-300">Masura 100 (adet)</Label>
              <Input
                id="masura_100"
                type="number"
                value={formData.masura_100}
                onChange={(e) => setFormData({...formData, masura_100: e.target.value})}
                placeholder="0"
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="masura-100-input"
              />
            </div>
            <div>
              <Label htmlFor="masura_120" className="text-slate-300">Masura 120 (adet)</Label>
              <Input
                id="masura_120"
                type="number"
                value={formData.masura_120}
                onChange={(e) => setFormData({...formData, masura_120: e.target.value})}
                placeholder="0"
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="masura-120-input"
              />
            </div>
            <div>
              <Label htmlFor="masura_150" className="text-slate-300">Masura 150 (adet)</Label>
              <Input
                id="masura_150"
                type="number"
                value={formData.masura_150}
                onChange={(e) => setFormData({...formData, masura_150: e.target.value})}
                placeholder="0"
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="masura-150-input"
              />
            </div>
            <div>
              <Label htmlFor="masura_200" className="text-slate-300">Masura 200 (adet)</Label>
              <Input
                id="masura_200"
                type="number"
                value={formData.masura_200}
                onChange={(e) => setFormData({...formData, masura_200: e.target.value})}
                placeholder="0"
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="masura-200-input"
              />
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700"
            data-testid="submit-tuketim-btn"
          >
            <Plus className="h-4 w-4 mr-2" />
            {loading ? "Kaydediliyor..." : "Tüketim Ekle"}
          </Button>
        </form>
      </div>

      {/* Tüketim Listesi */}
      <div className="bg-black border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Tüketim Geçmişi</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="tuketim-tablo">
            <thead>
              <tr className="border-b-2 border-slate-800">
                <th className="text-left py-3 px-4 text-slate-300">Tarih</th>
                <th className="text-left py-3 px-4 text-slate-300">Makine</th>
                <th className="text-right py-3 px-4 text-slate-300">Petkim</th>
                <th className="text-right py-3 px-4 text-slate-300">Eştol</th>
                <th className="text-right py-3 px-4 text-slate-300">Talk</th>
                <th className="text-right py-3 px-4 text-slate-300">Fire</th>
                <th className="text-right py-3 px-4 text-slate-300">Gaz</th>
                <th className="text-right py-3 px-4 text-slate-300">M100</th>
                <th className="text-right py-3 px-4 text-slate-300">M120</th>
                <th className="text-right py-3 px-4 text-slate-300">M150</th>
                <th className="text-right py-3 px-4 text-slate-300">M200</th>
              </tr>
            </thead>
            <tbody>
              {tuketimList.map((item) => (
                <tr key={item.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                  <td className="py-3 px-4 text-white">{item.tarih}</td>
                  <td className="py-3 px-4 text-white font-medium">{item.makine || '-'}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.petkim)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.estol)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.talk)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.fire)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.gaz)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatInteger(item.masura_100)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatInteger(item.masura_120)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatInteger(item.masura_150)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatInteger(item.masura_200)}</td>
                </tr>
              ))}
              {tuketimList.length === 0 && (
                <tr>
                  <td colSpan="11" className="text-center py-8 text-slate-500">
                    Henüz tüketim kaydı yok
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

export default Tuketim;