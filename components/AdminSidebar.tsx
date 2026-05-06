"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Bike,
  Package,
  TicketPercent,
  UserCheck,
  Users,
  Star,
  BarChart3,
  FileSpreadsheet
} from "lucide-react";

const AdminSidebar = () => {
  const pathname = usePathname();

  const menuItems = [
    { name: "Dashboard", icon: <LayoutDashboard size={18} />, path: "/admin" },
    {
      name: "Data Pelanggan",
      icon: <Users size={18} />,
      path: "/admin/customers",
    },
    {
      name: "Statistik Bisnis",
      icon: <BarChart3 size={18} />,
      path: "/admin/statistics",
    }, // <-- Menu Statistik
    {
      name: "Pembukuan",
      icon: <FileSpreadsheet size={18} />,
      path: "/admin/finance",
    }, // <-- Menu Pembukuan
    {
      name: "Kalender Stok",
      icon: <CalendarDays size={18} />,
      path: "/admin/availability",
    },
    {
      name: "Manajemen Armada",
      icon: <Bike size={18} />,
      path: "/admin/fleet",
    },
    {
      name: "Manajemen Paket",
      icon: <Package size={18} />,
      path: "/admin/packages",
    },
    {
      name: "Manajemen Promo",
      icon: <TicketPercent size={18} />,
      path: "/admin/promo",
    },
    {
      name: "Verifikasi KYC",
      icon: <UserCheck size={18} />,
      path: "/admin/kyc",
    },
    {
      name: "Moderasi Ulasan",
      icon: <Star size={18} />,
      path: "/admin/reviews",
    },
  ];
  return (
    <div className="w-64 bg-gray-900 min-h-screen text-white flex flex-col fixed left-0 top-0 shadow-2xl">
      <div className="p-6 border-b border-gray-800">
        <h2 className="text-2xl font-black text-[#D9534F]">Admin Panel</h2>
        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.2em] mt-1">
          BaliRide Operations
        </p>
      </div>

      <nav className="flex-1 p-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <Link key={item.path} href={item.path}>
            <div
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all font-bold text-sm ${
                pathname === item.path
                  ? "bg-[#D9534F] text-white shadow-lg"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.name}</span>
            </div>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <Link href="/">
          <div className="flex items-center space-x-3 px-4 py-3 text-gray-400 hover:text-white transition font-bold text-sm">
            <span>🏠</span>
            <span>Back to Website</span>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default AdminSidebar;
