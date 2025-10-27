import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Factory, Plus, Calendar } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Uretim = () => {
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
      
      // Formu temizle
      setFormData({
        tarih: new Date().toISOString().split('T')[0],
        model: '',
        adet: '',
        tip: 'normal',
        fire: '',
        hacim: ''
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
    <div className="space-y-6" data-testid="uretim-sayfa">
      <h1 className="text-2xl font-bold text-slate-800">Üretim Kaydı</h1>

      {/* Üretim Formu */}
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                data-testid="uretim-tarih-input"
              />
            </div>

            <div>
              <Label htmlFor="model">Model</Label>
              <Input
                id="model"
                type="text"
                value={formData.model}
                onChange={(e) => setFormData({...formData, model: e.target.value})}
                placeholder="Örn: Model-A"
                required
                data-testid="model-input"
              />
            </div>

            <div>
              <Label htmlFor="adet">Adet</Label>
              <Input
                id="adet"
                type="number"
                value={formData.adet}
                onChange={(e) => setFormData({...formData, adet: e.target.value})}
                placeholder="0"
                required
                data-testid="adet-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="tip">Tip</Label>
              <Select 
                value={formData.tip} 
                onValueChange={(value) => setFormData({...formData, tip: value})}
              >
                <SelectTrigger data-testid="tip-select">
                  <SelectValue placeholder="Tip seçin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="kesilmis">Kesilmiş</SelectItem>
                </SelectContent>
              </Select>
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
                data-testid="uretim-fire-input"
              />
            </div>

            <div>
              <Label htmlFor="hacim">Hacim (m³)</Label>
              <Input
                id="hacim"
                type="number"
                step="0.01"
                value={formData.hacim}
                onChange={(e) => setFormData({...formData, hacim: e.target.value})}
                placeholder="0.00"
                data-testid="hacim-input"
              />
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full md:w-auto"
            data-testid="submit-uretim-btn"
          >
            <Plus className="h-4 w-4 mr-2" />
            {loading ? "Kaydediliyor..." : "Üretim Ekle"}
          </Button>
        </form>
      </Card>

      {/* Üretim Listesi */}
      <Card className="p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-4">Üretim Geçmişi</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="uretim-tablo">
            <thead>
              <tr className="border-b-2 border-slate-200">
                <th className="text-left py-3 px-4">Tarih</th>
                <th className="text-left py-3 px-4">Model</th>
                <th className="text-center py-3 px-4">Adet</th>
                <th className="text-center py-3 px-4">Tip</th>
                <th className="text-right py-3 px-4">Fire (kg)</th>
                <th className="text-right py-3 px-4">Hacim (m³)</th>
              </tr>
            </thead>
            <tbody>
              {uretimList.map((item) => (
                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4">{item.tarih}</td>
                  <td className="py-3 px-4">{item.model}</td>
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
                  <td className="text-right py-3 px-4">{formatNumber(item.fire)}</td>
                  <td className="text-right py-3 px-4">{formatNumber(item.hacim)}</td>
                </tr>
              ))}
              {uretimList.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-500">
                    Henüz üretim kaydı yok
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

export default Uretim;