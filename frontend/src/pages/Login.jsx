import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Package, Lock, User } from 'lucide-react';
import { toast } from 'sonner';

const Login = () => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(formData.username, formData.password);
    
    if (result.success) {
      toast.success('Giriş başarılı!');
    } else {
      toast.error(result.error);
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-800 rounded-2xl mb-4 p-2">
            <img src="/sar-logo.png" alt="SAR Ambalaj" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">SAR Ambalaj</h1>
          <p className="text-slate-400">Fabrika Takip Sistemi</p>
        </div>

        {/* Login Form */}
        <div className="bg-slate-900/80 border border-slate-700 rounded-2xl p-8 backdrop-blur-sm shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6">Giriş Yap</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="username" className="text-slate-300 flex items-center gap-2 mb-2">
                <User className="h-4 w-4" />
                Kullanıcı Adı
              </Label>
              <Input
                id="username"
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                placeholder="admin"
                required
                className="bg-slate-950 border-slate-800 text-white h-12"
                data-testid="username-input"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-slate-300 flex items-center gap-2 mb-2">
                <Lock className="h-4 w-4" />
                Şifre
              </Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="••••••••"
                required
                className="bg-slate-950 border-slate-800 text-white h-12"
                data-testid="password-input"
              />
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-lg font-semibold"
              data-testid="login-btn"
            >
              {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-indigo-900/20 border border-indigo-700/50 rounded-lg">
            <p className="text-xs text-slate-400 text-center">
              <strong className="text-indigo-400">Varsayılan Giriş:</strong><br />
              Kullanıcı: admin | Şifre: admin123
            </p>
          </div>
        </div>

        <p className="text-center text-slate-500 text-sm mt-6">
          © 2025 SAR Ambalaj - Fabrika Takip Sistemi
        </p>
      </div>
    </div>
  );
};

export default Login;
