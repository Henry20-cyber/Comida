import React, { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import { AuthProvider } from "../../context/AuthContext";
import ProtectedAdminRoute from "../../components/admin/ProtectedAdminRoute";
import AdminLayout from "../../components/admin/AdminLayout";

const AdminLogin = lazy(() => import("./AdminLogin"));
const AdminDashboard = lazy(() => import("./AdminDashboard"));
const Vendors = lazy(() => import("./Vendors"));
const Menu = lazy(() => import("./Menu"));

function AdminLoadingFallback() {
  return (
    <div className="login-loading grid min-h-screen place-items-center bg-brand-cream px-6 text-center font-sans text-[12px] text-[#776b63]">
      Loading administration...
    </div>
  );
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <Suspense fallback={<AdminLoadingFallback />}>
        <Routes>
          <Route path="login" element={<AdminLogin />} />

          <Route element={<ProtectedAdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="vendors" element={<Vendors />} />
              <Route path="menu" element={<Menu />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}
