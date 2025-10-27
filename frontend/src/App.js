import { useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import AnaSayfa from "@/pages/AnaSayfa";
import Tuketim from "@/pages/Tuketim";
import Uretim from "@/pages/Uretim";
import Maliyet from "@/pages/Maliyet";
import { Package2 } from "lucide-react";

function App() {
  const [activeTab, setActiveTab] = useState("/");

  return (
    <div className="App min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <BrowserRouter>
        {/* Navbar */}
        <nav className="bg-white shadow-md border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center space-x-3">
                <Package2 className="h-8 w-8 text-indigo-600" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Fabrika Stok Sistemi
                </h1>
              </div>
              
              <div className="flex space-x-1 items-center">
                <Link
                  to="/"
                  onClick={() => setActiveTab("/")}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === "/"
                      ? "bg-indigo-600 text-white shadow-lg"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                  data-testid="ana-sayfa-btn"
                >
                  Ana Sayfa
                </Link>
                <Link
                  to="/tuketim"
                  onClick={() => setActiveTab("/tuketim")}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === "/tuketim"
                      ? "bg-indigo-600 text-white shadow-lg"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                  data-testid="tuketim-btn"
                >
                  Tüketim
                </Link>
                <Link
                  to="/uretim"
                  onClick={() => setActiveTab("/uretim")}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === "/uretim"
                      ? "bg-indigo-600 text-white shadow-lg"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                  data-testid="uretim-btn"
                >
                  Üretim
                </Link>
                <Link
                  to="/maliyet"
                  onClick={() => setActiveTab("/maliyet")}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === "/maliyet"
                      ? "bg-indigo-600 text-white shadow-lg"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                  data-testid="maliyet-btn"
                >
                  Maliyet
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Routes */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<AnaSayfa />} />
            <Route path="/tuketim" element={<Tuketim />} />
            <Route path="/uretim" element={<Uretim />} />
            <Route path="/maliyet" element={<Maliyet />} />
          </Routes>
        </div>
      </BrowserRouter>
    </div>
  );
}

export default App;