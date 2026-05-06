"use client";
import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAdminAccess();
  }, []);

  const checkAdminAccess = async () => {
    // 1. Cek apakah ada sesi login
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push("/login"); // Belum login, lempar ke halaman login
      return;
    }

    // 2. Jika login, cek role di database (Pastikan Anda sudah buat kolom 'role' di Supabase)
    const { data: profile } = await supabase
      .from("users_profile")
      .select("role")
      .eq("id", session.user.id)
      .single();

    // 3. Validasi Role
    if (profile?.role === "admin") {
      setIsAdmin(true);
    } else {
      router.push("/"); // Bukan admin, kembalikan ke beranda user
    }

    setIsLoading(false);
  };

  if (isLoading) {
    // Tampilan Loading dengan warna statis (kebal dark mode)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-900 font-bold">
        Memverifikasi Akses Administrator...
      </div>
    );
  }

  // Jika bukan admin, jangan render layout admin sama sekali
  if (!isAdmin) return null;

  return (
    // MEMAKSA TAMPILAN TERANG: Tidak ada class 'dark:', warna diset eksplisit ke abu-abu terang
    <div className="flex bg-gray-50 text-gray-900 min-h-screen">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8">
        <header className="flex justify-between items-center mb-10 bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
          <div>
            <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">
              Administrator
            </h3>
            <p className="text-lg font-bold text-gray-900">
              Welcome back, Ridwan
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-xs font-black text-[#D9534F]">System Status</p>
              <p className="text-[10px] text-green-500 font-bold">● ONLINE</p>
            </div>
            <div className="w-12 h-12 bg-gray-200 rounded-2xl flex items-center justify-center text-xl">
              👤
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
