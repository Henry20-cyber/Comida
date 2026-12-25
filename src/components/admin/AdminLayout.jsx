import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import BrandLogo from "../BrandLogo";
import OfflineNotice from "../OfflineNotice";
import {
  LayoutDashboard,
  Store,
  Utensils,
  ShoppingBag,
  Bike,
  Users,
  BarChart3,
  Menu,
  X,
  LogOut,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const navigation = [
  { label: "Overview", path: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Vendors", path: "/admin/vendors", icon: Store },
  { label: "Menu Management", path: "/admin/menu", icon: Utensils },
  { label: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { label: "Dispatch", path: "/admin/dispatch", icon: Bike },
  { label: "Customers", path: "/admin/customers", icon: Users },
  { label: "Analytics", path: "/admin/analytics", icon: BarChart3 },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    try {
      await logout();
    } catch {
      alert("Unable to sign out. Please try again.");
    }
  }

  return (
    <div className="admin-layout flex min-h-screen bg-brand-cream font-sans text-brand-ink">
      {mobileOpen && (
        <div
          className="admin-overlay fixed inset-0 z-[99] hidden bg-[rgba(0,0,0,0.45)] bp800:block"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar flex min-h-screen w-[255px] shrink-0 flex-col bg-brand-ink px-[18px] pb-5 pt-7 text-brand-cream bp800:fixed bp800:inset-y-0 bp800:left-0 bp800:z-[100] bp800:[transition:transform_.25s_ease] ${
          mobileOpen
            ? "bp800:[transform:translateX(0)]"
            : "bp800:[transform:translateX(-100%)]"
        }`}
      >
        <div className="admin-brand flex items-center gap-[11px] px-2 pb-[35px]">
          <BrandLogo variant="dark" className="sidebar-logo w-[175px] max-w-none" />

          <button
            className="admin-close ml-auto hidden cursor-pointer place-items-center border-0 bg-transparent px-[6px] py-px text-inherit bp800:grid"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-nav-label mb-[13px] px-3 text-[10px] font-bold tracking-[1.5px] text-[#a99a91]">
          WORKSPACE
        </div>

        <nav className="admin-navigation grid gap-[5px]">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                className={({ isActive }) =>
                  `admin-nav-item flex items-center gap-[13px] rounded-[9px] p-3 text-[13px] [transition:.2s] ${
                    isActive
                      ? "border-l-[3px] border-l-brand-orange bg-[#49362e] pl-[9px] text-white [&_svg]:text-[#f9a078]"
                      : "text-[#d6c9c1] hover:bg-[#49362e] hover:text-white"
                  }`
                }
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom mt-auto">
          <div className="admin-user flex items-center gap-[10px] border-t border-[#514039] px-[5px] py-[18px]">
            <div className="admin-avatar grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-orange font-bold">
              {user?.email?.charAt(0).toUpperCase()}
            </div>
            <div className="admin-user-info grid min-w-0 gap-1">
              <strong className="text-[12px]">Administrator</strong>
              <span className="overflow-hidden text-ellipsis text-[10px] text-[#c9b9ae]">
                {user?.email}
              </span>
            </div>
          </div>

          <button
            className="admin-logout flex w-full cursor-pointer items-center gap-3 rounded-lg border-0 bg-transparent p-3 text-left text-[13px] text-[#e8c8bb] hover:bg-[#49362e]"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="admin-main min-w-0 flex-1">
        <OfflineNotice variant="admin" />
        <header className="admin-topbar flex h-[72px] items-center gap-[15px] border-b border-[#eae2da] bg-white px-[35px] text-[13px] font-semibold bp800:px-[18px]">
          <button
            className="admin-menu-button hidden cursor-pointer place-items-center border-0 bg-transparent px-[6px] py-px text-inherit bp800:grid"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>

          <span>Marketplace Administration</span>
        </header>

        <div className="admin-content mx-auto max-w-[1500px] p-[35px] bp800:px-4 bp800:py-[22px]">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
