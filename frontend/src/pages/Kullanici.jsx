import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Users, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Kullanici = () => {
  const { isAdmin } = useAuth();
  const [kullaniciList, setKullaniciList] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    ad_soyad: '',
    telefon: '',
    email: '',
    pozisyon: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/kullanici`);
      setKullaniciList(response.data);
    } catch (error) {
      console.error("Veri yükleme hatası:", error);
      toast.error("Veriler yüklenemedi");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.ad_soyad || !formData.telefon) {
      toast.error("Ad Soyad ve Telefon alanları zorunludur");
      return;
    }
    
    try {
      setLoading(true);
      await axios.post(`${API}/kullanici`, formData);
      toast.success("Kullanıcı kaydı eklendi!");
      
      setFormData({
        ad_soyad: '',
        telefon: '',
        email: '',
        pozisyon: ''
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
    if (!window.confirm("Bu kullanıcıyı silmek istediğinizden emin misiniz?")) return;
    try {
      await axios.delete(`${API}/kullanici/${id}`);
      toast.success("Kullanıcı silindi!");
      fetchData();
    } catch (error) {
      toast.error("Silme başarısız");
    }
  };

  return (
    <div className="space-y-6" data-testid="kullanici-sayfa">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Kullanıcı Kayıtları</h1>
        <p className="text-slate-400">Sistem kullanıcılarını yönetin</p>
      </div>

      {/* Kullanıcı Ekleme Formu */}
      <div className="bg-black border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-pink-400" />
          Yeni Kullanıcı Ekle
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="ad_soyad" className="text-slate-300">Ad Soyad *</Label>
              <Input
                id="ad_soyad"
                type="text"
                value={formData.ad_soyad}
                onChange={(e) => setFormData({...formData, ad_soyad: e.target.value})}
                placeholder="Örn: Ahmet Yılmaz"
                required
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="ad-soyad-input"
              />
            </div>
            <div>
              <Label htmlFor="telefon" className="text-slate-300">Telefon *</Label>
              <Input
                id="telefon"
                type="tel"
                value={formData.telefon}
                onChange={(e) => setFormData({...formData, telefon: e.target.value})}
                placeholder="Örn: 0555 123 45 67"
                required
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="telefon-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email" className="text-slate-300">E-posta</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="Örn: ahmet@fabrika.com"
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="email-input"
              />
            </div>
            <div>
              <Label htmlFor="pozisyon" className="text-slate-300">Pozisyon</Label>
              <Input
                id="pozisyon"
                type="text"
                value={formData.pozisyon}
                onChange={(e) => setFormData({...formData, pozisyon: e.target.value})}
                placeholder="Örn: Üretim Sorumlusu"
                className="bg-slate-950 border-slate-800 text-white"
                data-testid="pozisyon-input"
              />
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full md:w-auto bg-pink-600 hover:bg-pink-700"
            data-testid="submit-kullanici-btn"
          >
            <Plus className="h-4 w-4 mr-2" />
            {loading ? "Kaydediliyor..." : "Kullanıcı Ekle"}
          </Button>
        </form>
      </div>

      {/* Kullanıcı Listesi */}
      <div className="bg-black border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Kayıtlı Kullanıcılar</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="kullanici-tablo">
            <thead>
              <tr className="border-b-2 border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300">Ad Soyad</th>
                <th className="text-left py-3 px-4 text-slate-300">Telefon</th>
                <th className="text-left py-3 px-4 text-slate-300">E-posta</th>
                <th className="text-left py-3 px-4 text-slate-300">Pozisyon</th>
                <th className="text-left py-3 px-4 text-slate-300">Kayıt Tarihi</th>
                {isAdmin() && <th className="text-center py-3 px-4 text-slate-300">İşlem</th>}
              </tr>
            </thead>
            <tbody>
              {kullaniciList.map((item) => (
                <tr key={item.id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                  <td className="py-3 px-4 text-white font-medium">{item.ad_soyad}</td>
                  <td className="py-3 px-4 text-slate-300">{item.telefon}</td>
                  <td className="py-3 px-4 text-slate-300">{item.email || '-'}</td>
                  <td className="py-3 px-4 text-slate-300">{item.pozisyon || '-'}</td>
                  <td className="py-3 px-4 text-slate-400 text-xs">
                    {new Date(item.created_at).toLocaleDateString('tr-TR')}
                  </td>
                  {isAdmin() && (
                    <td className="text-center py-3 px-4">
                      <Button onClick={() => handleDelete(item.id)} variant="ghost" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-900/20">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
              {kullaniciList.length === 0 && (
                <tr>
                  <td colSpan={isAdmin() ? "6" : "5"} className="text-center py-8 text-slate-500">
                    Henüz kullanıcı kaydı yok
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

export default Kullanici;
