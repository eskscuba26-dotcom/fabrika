import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Calendar, Calculator, Trash2, Edit } from "lucide-react";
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
    fire: '',
    gaz: ''
  });

  // Otomatik hesaplanan değerler
  const [calculatedValues, setCalculatedValues] = useState({
    estol: 0,
    talk: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  // Petkim değiştiğinde Eştol ve Talk'ı hesapla
  useEffect(() => {
    const petkimValue = parseFloat(formData.petkim) || 0;
    setCalculatedValues({
      estol: petkimValue * 0.03,  // %3
      talk: petkimValue * 0.015   // %1.5
    });
  }, [formData.petkim]);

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
    
    if (!formData.makine) {
      toast.error("Makine seçimi zorunludur");
      return;
    }

    if (!formData.petkim) {
      toast.error("Petkim miktarı girilmelidir");
      return;
    }
    
    try {
      setLoading(true);
      const payload = {
        tarih: formData.tarih,
        makine: formData.makine,
        petkim: parseFloat(formData.petkim) || 0,
        estol: calculatedValues.estol,
        talk: calculatedValues.talk,
        fire: parseFloat(formData.fire) || 0,
        gaz: parseFloat(formData.gaz) || 0,
        masura_100: 0,
        masura_120: 0,
        masura_150: 0,
        masura_200: 0
      };
      
      await axios.post(`${API}/tuketim`, payload);
      toast.success("Tüketim kaydı eklendi!");
      
      // Formu temizle
      setFormData({
        tarih: new Date().toISOString().split('T')[0],
        makine: '',
        petkim: '',
        fire: '',
        gaz: ''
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

  const handleDelete = async (id) => {
    if (!window.confirm("Bu tüketim kaydını silmek istediğinizden emin misiniz?")) {
      return;
    }
    try {
      await axios.delete(`${API}/tuketim/${id}`);
      toast.success("Tüketim kaydı silindi!");
      fetchData();
    } catch (error) {
      console.error("Silme hatası:", error);
      toast.error("Silme başarısız");
    }
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(num || 0);
  };

  return (
    <div className="space-y-6" data-testid="tuketim-sayfa">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Günlük Tüketim Kaydı</h1>
        <p className="text-slate-400">Makine bazlı hammadde tüketimlerini kaydedin</p>
      </div>

      {/* Özet Kartlar */}
      {ozet && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-purple-600/20 border border-purple-600/30 rounded-lg p-4">
            <p className="text-sm text-slate-400 mb-1">Toplam Petkim</p>
            <p className="text-2xl font-bold text-white" data-testid="ozet-petkim">
              {formatNumber(ozet.petkim)} kg
            </p>
          </div>
          <div className="bg-cyan-600/20 border border-cyan-600/30 rounded-lg p-4">
            <p className="text-sm text-slate-400 mb-1">Toplam Eştol</p>
            <p className="text-2xl font-bold text-white" data-testid="ozet-estol">
              {formatNumber(ozet.estol)} kg
            </p>
          </div>
          <div className="bg-indigo-600/20 border border-indigo-600/30 rounded-lg p-4">
            <p className="text-sm text-slate-400 mb-1">Toplam Talk</p>
            <p className="text-2xl font-bold text-white" data-testid="ozet-talk">
              {formatNumber(ozet.talk)} kg
            </p>
          </div>
          <div className="bg-blue-600/20 border border-blue-600/30 rounded-lg p-4">
            <p className="text-sm text-slate-400 mb-1">Toplam Gaz</p>
            <p className="text-2xl font-bold text-white" data-testid="ozet-gaz">
              {formatNumber(ozet.gaz)} kg
            </p>
          </div>
        </div>
      )}

      {/* Tüketim Formu - Sadece Admin */}
      {isAdmin() && (
        <div className="bg-black border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Plus className="h-5 w-5 text-indigo-400" />
            Yeni Tüketim Kaydı Ekle
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Tarih ve Makine */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="tarih" className="flex items-center gap-2 text-slate-300">
                  <Calendar className="h-4 w-4" />
                  Tarih *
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

            {/* Manuel Girişler */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Manuel Girişler</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="petkim" className="text-slate-300">
                    Petkim (kg) *
                  </Label>
                  <Input
                    id="petkim"
                    type="number"
                    step="0.01"
                    value={formData.petkim}
                    onChange={(e) => setFormData({...formData, petkim: e.target.value})}
                    placeholder="0"
                    required
                    className="bg-slate-950 border-slate-800 text-white"
                    data-testid="petkim-input"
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
                    placeholder="0"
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
                    placeholder="0"
                    className="bg-slate-950 border-slate-800 text-white"
                    data-testid="gaz-input"
                  />
                </div>
              </div>
            </div>

            {/* Otomatik Hesaplananlar */}
            <div className="bg-indigo-900/20 border border-indigo-700/50 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-indigo-300 mb-3 flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                Otomatik Hesaplanan Değerler
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400 mb-1">Eştol (Petkim × 3%)</p>
                  <p className="text-xl font-bold text-cyan-400">{formatNumber(calculatedValues.estol)} kg</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Talk (Petkim × 1.5%)</p>
                  <p className="text-xl font-bold text-indigo-400">{formatNumber(calculatedValues.talk)} kg</p>
                </div>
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
      )}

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
                <th className="text-right py-3 px-4 text-slate-300">Eştol (3%)</th>
                <th className="text-right py-3 px-4 text-slate-300">Talk (1.5%)</th>
                <th className="text-right py-3 px-4 text-slate-300">Fire</th>
                <th className="text-right py-3 px-4 text-slate-300">Gaz</th>
                {isAdmin() && <th className="text-center py-3 px-4 text-slate-300">İşlem</th>}
              </tr>
            </thead>
            <tbody>
              {tuketimList.map((item) => (
                <tr key={item.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                  <td className="py-3 px-4 text-white">{item.tarih}</td>
                  <td className="py-3 px-4 text-white font-medium">{item.makine || '-'}</td>
                  <td className="text-right py-3 px-4 text-purple-400 font-semibold">{formatNumber(item.petkim)}</td>
                  <td className="text-right py-3 px-4 text-cyan-400">{formatNumber(item.estol)}</td>
                  <td className="text-right py-3 px-4 text-indigo-400">{formatNumber(item.talk)}</td>
                  <td className="text-right py-3 px-4 text-slate-300">{formatNumber(item.fire)}</td>
                  <td className="text-right py-3 px-4 text-blue-400">{formatNumber(item.gaz)}</td>
                  {isAdmin() && (
                    <td className="text-center py-3 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          onClick={() => handleDelete(item.id)}
                          variant="ghost"
                          size="sm"
                          className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {tuketimList.length === 0 && (
                <tr>
                  <td colSpan={isAdmin() ? "8" : "7"} className="text-center py-8 text-slate-500">
                    Henüz tüketim kaydı yok
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bilgi Kutusu */}
      <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-4">
        <h3 className="text-sm font-bold text-green-400 mb-2">💡 Nasıl Çalışır?</h3>
        <ul className="text-xs text-slate-300 space-y-1">
          <li>• <strong>Petkim girişi yapın</strong> → Eştol ve Talk otomatik hesaplanır</li>
          <li>• <strong>Aynı gün</strong> farklı makineler için ayrı kayıt ekleyebilirsiniz</li>
          <li>• <strong>Eştol =</strong> Petkim × %3</li>
          <li>• <strong>Talk =</strong> Petkim × %1.5</li>
        </ul>
      </div>
    </div>
  );
};

export default Tuketim;
