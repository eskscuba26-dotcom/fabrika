import { useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useLocation, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Login from "@/pages/Login";
import AnaSayfa from "@/pages/AnaSayfa";
import Hammadde from "@/pages/Hammadde";
import Tuketim from "@/pages/Tuketim";
import Uretim from "@/pages/Uretim";
import Maliyet from "@/pages/Maliyet";
import Kullanici from "@/pages/Kullanici";
import Sevkiyat from "@/pages/Sevkiyat";
import KesilenUrun from "@/pages/KesilenUrun";
import { Home, Package, TrendingUp, ShoppingCart, DollarSign, Users, Menu, X, LogOut, Shield, Truck, Scissors } from "lucide-react";

function Sidebar({ isOpen, toggleSidebar }) {
  const location = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    { path: "/", icon: Home, label: "Ana Sayfa" },
    { path: "/hammadde", icon: Package, label: "Hammadde" },
    { path: "/tuketim", icon: ShoppingCart, label: "Tüketim" },
    { path: "/uretim", icon: TrendingUp, label: "Üretim" },
    { path: "/sevkiyat", icon: Truck, label: "Sevkiyat" },
    { path: "/kesilen-urun", icon: Scissors, label: "Kesilmiş Ürün" },
    { path: "/maliyet", icon: DollarSign, label: "Maliyet" },
    { path: "/kullanici", icon: Users, label: "Kullanıcı Kayıtları" },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-screen bg-black border-r border-slate-800 z-50 transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 w-64`}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/sar-logo.png" alt="SAR Ambalaj" className="h-12 w-12 object-contain" />
            <div>
              <h1 className="text-lg font-bold text-white">SAR Ambalaj</h1>
              <p className="text-xs text-slate-400">Fabrika Takip</p>
            </div>
          </div>
          <button
            onClick={toggleSidebar}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Menu */}
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => window.innerWidth < 1024 && toggleSidebar()}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
                data-testid={`menu-${item.path.slice(1) || 'ana'}`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-700 space-y-2">
          <div className="flex items-center gap-2 px-2">
            <Shield className={`h-4 w-4 ${user?.role === 'admin' ? 'text-green-400' : 'text-blue-400'}`} />
            <div className="flex-1">
              <p className="text-xs text-white font-medium">{user?.username}</p>
              <p className={`text-[10px] ${user?.role === 'admin' ? 'text-green-400' : 'text-blue-400'}`}>
                {user?.role === 'admin' ? 'Admin' : 'Görüntüleyici'}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-slate-300 hover:bg-red-900/30 hover:text-red-400 transition-all"
          >
            <LogOut className="h-4 w-4" />
            Çıkış Yap
          </button>
        </div>
      </div>
    </>
  );
}

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex h-screen bg-black text-white">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-64">
        {/* Top Bar */}
        <header className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden text-slate-300 hover:text-white"
          >
            <Menu className="h-6 w-6" />
          </button>
          <h2 className="text-xl font-bold text-white">SAR Ambalaj - Fabrika Takip Sistemi</h2>
          <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
            <span className="text-sm font-bold">FS</span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-950">
          <Routes>
            <Route path="/" element={<AnaSayfa />} />
            <Route path="/hammadde" element={<Hammadde />} />
            <Route path="/tuketim" element={<Tuketim />} />
            <Route path="/uretim" element={<Uretim />} />
            <Route path="/sevkiyat" element={<Sevkiyat />} />
            <Route path="/kesilen-urun" element={<KesilenUrun />} />
            <Route path="/maliyet" element={<Maliyet />} />
            <Route path="/kullanici" element={<Kullanici />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;