// ============================================================
//  App.jsx — Router root + Admin workspace shell
//  Route "/"       → halaman publik pelanggan (PublicPage)
//  Route "/admin"  → workspace admin (AdminApp)
// ============================================================
import React from "react";
import { Routes, Route } from "react-router-dom";
import { AppProvider } from "./AppContext";
import PublicPage from "./components/PublicPage";
import AdminApp from "./AdminApp";

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/" element={<PublicPage />} />
        <Route path="/admin/*" element={<AdminApp />} />
        {/* fallback */}
        <Route path="*" element={<PublicPage />} />
      </Routes>
    </AppProvider>
  );
}
