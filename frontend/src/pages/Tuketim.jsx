import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Package, Plus, Calendar } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Tuketim = () => {
  const [tuketimList, setTuketimList] = useState([]);
  const [ozet, setOzet] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    tarih: new Date().toISOString().split('T')[0],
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
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num || 0);
  };

  const formatInteger = (num) => {
    return new Intl.NumberFormat('tr-TR').format(num || 0);
  };

  return (
    <div className="space-y-6" data-testid="tuketim-sayfa">
      <h1 className="text-2xl font-bold text-slate-800">Günlük Tüketim Kaydı</h1>

      {/* Özet Kartlar */}
      {ozet && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Card className="p-4 bg-gradient-to-br from-purple-50 to-purple-100">
            <p className="text-sm text-slate-600 mb-1">Petkim</p>
            <p className="text-2xl font-bold text-purple-700" data-testid="ozet-petkim">
              {formatNumber(ozet.petkim)} kg
            </p>
          </Card>
          <Card className="p-4 bg-gradient-to-br from-cyan-50 to-cyan-100">
            <p className="text-sm text-slate-600 mb-1">Eştol</p>
            <p className="text-2xl font-bold text-cyan-700" data-testid="ozet-estol">
              {formatNumber(ozet.estol)} kg
            </p>
          </Card>
          <Card className="p-4 bg-gradient-to-br from-indigo-50 to-indigo-100">
            <p className="text-sm text-slate-600 mb-1">Talk</p>
            <p className="text-2xl font-bold text-indigo-700" data-testid="ozet-talk">
              {formatNumber(ozet.talk)} kg
            </p>
          </Card>
          <Card className="p-4 bg-gradient-to-br from-orange-50 to-orange-100">
            <p className="text-sm text-slate-600 mb-1">Fire</p>
            <p className="text-2xl font-bold text-orange-700" data-testid="ozet-fire">
              {formatNumber(ozet.fire)} kg
            </p>
          </Card>
          <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100">
            <p className="text-sm text-slate-600 mb-1">Gaz</p>
            <p className="text-2xl font-bold text-blue-700" data-testid="ozet-gaz">
              {formatNumber(ozet.gaz)} kg
            </p>
          </Card>
        </div>
      )}

      {/* Tüketim Formu */}
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="tarih" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Tarih
              </Label>
              <Input
                id="tarih"
                type="date"
                value={formData.tarih}
                onChange={(e) => setFormData({...formData, tarih: e.target.value})}
                required
                data-testid="tarih-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <Label htmlFor="petkim">Petkim (kg)</Label>
              <Input
                id="petkim"
                type="number"
                step="0.01"
                value={formData.petkim}
                onChange={(e) => setFormData({...formData, petkim: e.target.value})}
                placeholder="0.00"
                data-testid="petkim-input"
              />
            </div>
            <div>
              <Label htmlFor="estol">Eştol (kg)</Label>
              <Input
                id="estol"
                type="number"
                step="0.01"
                value={formData.estol}
                onChange={(e) => setFormData({...formData, estol: e.target.value})}
                placeholder="0.00"
                data-testid="estol-input"
              />
            </div>
            <div>
              <Label htmlFor="talk">Talk (kg)</Label>
              <Input
                id="talk"
                type="number"
                step="0.01"
                value={formData.talk}
                onChange={(e) => setFormData({...formData, talk: e.target.value})}
                placeholder="0.00"
                data-testid="talk-input"
              />
            </div>
            <div>
              <Label htmlFor="fire">Fire (kg)</Label>
              <Input
                id="fire"
                type="number"
                step="0.01"
                value={formData.fire}
                onChange={(e) => setFormData({...formData, fire: e.target.value})}
                placeholder="0.00"
                data-testid="fire-input"
              />
            </div>
            <div>
              <Label htmlFor="gaz">Gaz (kg)</Label>
              <Input
                id="gaz"
                type="number"
                step="0.01"
                value={formData.gaz}
                onChange={(e) => setFormData({...formData, gaz: e.target.value})}
                placeholder="0.00"
                data-testid="gaz-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="masura_100">Masura 100 (adet)</Label>
              <Input
                id="masura_100"
                type="number"
                value={formData.masura_100}
                onChange={(e) => setFormData({...formData, masura_100: e.target.value})}
                placeholder="0"
                data-testid="masura-100-input"
              />
            </div>
            <div>
              <Label htmlFor="masura_120">Masura 120 (adet)</Label>
              <Input
                id="masura_120"
                type="number"
                value={formData.masura_120}
                onChange={(e) => setFormData({...formData, masura_120: e.target.value})}
                placeholder="0"
                data-testid="masura-120-input"
              />
            </div>
            <div>
              <Label htmlFor="masura_150">Masura 150 (adet)</Label>
              <Input
                id="masura_150"
                type="number"
                value={formData.masura_150}
                onChange={(e) => setFormData({...formData, masura_150: e.target.value})}
                placeholder="0"
                data-testid="masura-150-input"
              />
            </div>
            <div>
              <Label htmlFor="masura_200">Masura 200 (adet)</Label>
              <Input
                id="masura_200"
                type="number"
                value={formData.masura_200}
                onChange={(e) => setFormData({...formData, masura_200: e.target.value})}
                placeholder="0"
                data-testid="masura-200-input"
              />
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full md:w-auto"
            data-testid="submit-tuketim-btn"
          >
            <Plus className="h-4 w-4 mr-2" />
            {loading ? "Kaydediliyor..." : "Tüketim Ekle"}
          </Button>
        </form>
      </Card>

      {/* Tüketim Listesi */}
      <Card className="p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-4">Tüketim Geçmişi</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="tuketim-tablo">
            <thead>
              <tr className="border-b-2 border-slate-200">
                <th className="text-left py-3 px-4">Tarih</th>
                <th className="text-right py-3 px-4">Petkim</th>
                <th className="text-right py-3 px-4">Eştol</th>
                <th className="text-right py-3 px-4">Talk</th>
                <th className="text-right py-3 px-4">Fire</th>
                <th className="text-right py-3 px-4">Gaz</th>
                <th className="text-right py-3 px-4">M100</th>
                <th className="text-right py-3 px-4">M120</th>
                <th className="text-right py-3 px-4">M150</th>
                <th className="text-right py-3 px-4">M200</th>
              </tr>
            </thead>
            <tbody>
              {tuketimList.map((item) => (
                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4">{item.tarih}</td>
                  <td className="text-right py-3 px-4">{formatNumber(item.petkim)}</td>
                  <td className="text-right py-3 px-4">{formatNumber(item.estol)}</td>
                  <td className="text-right py-3 px-4">{formatNumber(item.talk)}</td>
                  <td className="text-right py-3 px-4">{formatNumber(item.fire)}</td>
                  <td className="text-right py-3 px-4">{formatNumber(item.gaz)}</td>
                  <td className="text-right py-3 px-4">{formatInteger(item.masura_100)}</td>
                  <td className="text-right py-3 px-4">{formatInteger(item.masura_120)}</td>
                  <td className="text-right py-3 px-4">{formatInteger(item.masura_150)}</td>
                  <td className="text-right py-3 px-4">{formatInteger(item.masura_200)}</td>
                </tr>
              ))}
              {tuketimList.length === 0 && (
                <tr>
                  <td colSpan="10" className="text-center py-8 text-slate-500">
                    Henüz tüketim kaydı yok
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default Tuketim;