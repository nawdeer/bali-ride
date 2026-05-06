"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";

export default function AdminDashboard() {
  // --- STATE TAMBAHAN UNTUK TAB & PAKET ---
  const [activeTab, setActiveTab] = useState("motor");
  const [packageOrders, setPackageOrders] = useState<any[]>([]);

  // --- STATE BAWAAN ---
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProof, setSelectedProof] = useState<string | null>(null);

  useEffect(() => {
    fetchAllData();

    // --- MENGAKTIFKAN FITUR REAL-TIME SUPABASE (ADMIN) ---
    const adminChannel = supabase
      .channel("admin-monitoring")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings" },
        (payload) => {
          console.log("Ada perubahan di Motor!", payload);
          fetchAllData(); // Tarik data ulang secara instan
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "package_orders" },
        (payload) => {
          console.log("Ada perubahan di Paket!", payload);
          fetchAllData(); // Tarik data ulang secara instan
        },
      )
      .subscribe();

    // Membersihkan "telinga" jika admin pindah halaman agar tidak bocor memori
    return () => {
      supabase.removeChannel(adminChannel);
    };
  }, []);

  // --- FUNGSI MENGAMBIL DATA KEDUANYA ---
  const fetchAllData = async () => {
    setIsLoading(true);

    // 1. Tarik Data Motor (Bawaan)
    const { data: motorData, error: motorError } = await supabase
      .from("bookings")
      .select(`*, users_profile(full_name), vehicles(name)`)
      .order("created_at", { ascending: false });

    if (motorError) {
      console.error("Error fetching motor:", motorError.message);
    } else {
      setBookings(motorData || []);
    }

    // 2. Tarik Data Paket Wisata
    const { data: packageData, error: packageError } = await supabase
      .from("package_orders")
      .select(`*, users_profile(full_name), packages(title)`)
      .order("created_at", { ascending: false });

    if (packageError) {
      console.error("Error fetching packages:", packageError.message);
    } else {
      setPackageOrders(packageData || []);
    }

    setIsLoading(false);
  };

  // --- FUNGSI UPDATE STATUS MOTOR (BAWAAN) ---
  const updateStatus = async (
    id: string,
    currentHistory: any,
    newStatus: string,
    userId: string,
    totalPrice: number,
  ) => {
    const currentTime = new Date().toISOString();
    const newHistory = [
      ...(currentHistory || []),
      {
        status: newStatus,
        timestamp: currentTime,
      },
    ];

    setBookings((prevBookings) =>
      prevBookings.map((booking) =>
        booking.id === id
          ? {
              ...booking,
              tracking_status: newStatus,
              tracking_history: newHistory,
            }
          : booking,
      ),
    );

    const { error } = await supabase
      .from("bookings")
      .update({
        tracking_status: newStatus,
        tracking_history: newHistory,
      })
      .eq("id", id);

    if (error) {
      alert("Gagal update ke database: " + error.message);
      fetchAllData();
      return;
    }
    // --- EKSEKUSI CAIRKAN POIN JIKA STATUS SELESAI ---
    if (newStatus === "Selesai") {
      await grantPoints(userId, totalPrice, id, "Sewa Motor");
    }
  };

  // --- FUNGSI UPDATE STATUS PAKET (TAMBAHAN) ---
  const updatePackageStatus = async (
    id: string,
    newStatus: string,
    userId: string,
    totalPrice: number,
  ) => {
    setPackageOrders((prev) =>
      prev.map((pkg) => (pkg.id === id ? { ...pkg, status: newStatus } : pkg)),
    );

    const { error } = await supabase
      .from("package_orders")
      .update({ status: newStatus })
      .eq("id", id);

    if (error) {
      alert("Gagal update status paket: " + error.message);
      fetchAllData();
      return;
    }

    // --- EKSEKUSI CAIRKAN POIN JIKA STATUS SELESAI ---
    if (newStatus === "Selesai") {
      await grantPoints(userId, totalPrice, id, "Paket Wisata");
    }
  };

  // --- FUNGSI BARU: CAIRKAN POIN GAMIFIKASI ---
  const grantPoints = async (
    userId: string,
    totalPrice: number,
    orderId: string,
    orderType: string,
  ) => {
    // Kalkulasi: Kelipatan Rp 100.000 dapat 10 Poin
    const earnedPoints = Math.floor(totalPrice / 100000) * 10;
    if (earnedPoints <= 0) return;

    try {
      // 1. Ambil saldo saat ini
      const { data: profile } = await supabase
        .from("users_profile")
        .select("loyalty_points, total_lifetime_points")
        .eq("id", userId)
        .single();

      // 2. Tambahkan poin baru
      const newLoyalty = (profile?.loyalty_points || 0) + earnedPoints;
      const newLifetime = (profile?.total_lifetime_points || 0) + earnedPoints;

      await supabase
        .from("users_profile")
        .update({
          loyalty_points: newLoyalty,
          total_lifetime_points: newLifetime,
        })
        .eq("id", userId);

      // 3. Catat di riwayat poin
      await supabase.from("point_history").insert({
        user_id: userId,
        amount: earnedPoints,
        description: `Poin dari transaksi ${orderType} (${orderId.substring(0, 6).toUpperCase()})`,
      });

      // Tampilkan notifikasi ke admin
      alert(
        `Status Selesai! ${earnedPoints} Pts telah dikirimkan ke pelanggan.`,
      );
    } catch (err: any) {
      console.error("Gagal mencairkan poin:", err.message);
    }
  };

  // --- FUNGSI PREVIEW BUKTI (BAWAAN) ---
  const getPublicUrl = (path: string) => {
    const { data } = supabase.storage
      .from("payment_receipts")
      .getPublicUrl(path);
    return data.publicUrl;
  };

  // --- LOGIKA FILTER & STATISTIK (BARU) ---
  const [filterStatus, setFilterStatus] = useState("ALL");

  const totalOrders = bookings.length + packageOrders.length;
  const unverifiedCount =
    bookings.filter((b) =>
      ["Menunggu Pembayaran", "Menunggu Verifikasi"].includes(
        b.tracking_status,
      ),
    ).length +
    packageOrders.filter((p) =>
      ["Menunggu Pembayaran", "Menunggu Verifikasi"].includes(p.status),
    ).length;
  const completedCount =
    bookings.filter((b) => b.tracking_status === "Selesai").length +
    packageOrders.filter((p) => p.status === "Selesai").length;

  const filteredBookings = bookings.filter(
    (b) =>
      filterStatus === "ALL" ||
      (filterStatus === "UNVERIFIED"
        ? ["Menunggu Pembayaran", "Menunggu Verifikasi"].includes(
            b.tracking_status,
          )
        : b.tracking_status === filterStatus),
  );

  const filteredPackages = packageOrders.filter(
    (p) =>
      filterStatus === "ALL" ||
      (filterStatus === "UNVERIFIED"
        ? ["Menunggu Pembayaran", "Menunggu Verifikasi"].includes(p.status)
        : p.status === filterStatus),
  );

  if (isLoading)
    return (
      <div className="p-8 text-center animate-pulse">
        Memuat data pesanan...
      </div>
    );

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900">Dashboard Pesanan</h1>
        <p className="text-gray-500">
          Monitoring logistik, perlengkapan, dan verifikasi pembayaran.
        </p>
      </div>

      {/* --- KARTU STATISTIK CEPAT (BARU) --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center text-xl">
            📦
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
              Total Pesanan Masuk
            </p>
            <p className="text-2xl font-black text-gray-900">{totalOrders}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-red-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 text-red-500 flex items-center justify-center text-xl">
            ⚠️
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-red-400 tracking-widest">
              Belum Diverifikasi
            </p>
            <p className="text-2xl font-black text-red-600">
              {unverifiedCount}
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 text-green-500 flex items-center justify-center text-xl">
            ✅
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
              Pesanan Selesai
            </p>
            <p className="text-2xl font-black text-gray-900">
              {completedCount}
            </p>
          </div>
        </div>
      </div>

      {/* --- MENU TAB NAVIGASI & FILTER (DIPERBARUI) --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab("motor")}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === "motor"
                ? "bg-gray-900 text-white shadow-md"
                : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            Sewa Motor
          </button>
          <button
            onClick={() => setActiveTab("paket")}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === "paket"
                ? "bg-gray-900 text-white shadow-md"
                : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            Paket Wisata
          </button>
        </div>

        {/* Form Filter Baru */}
        <select
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-black uppercase tracking-wider outline-none text-gray-700 cursor-pointer shadow-sm focus:border-[#D9534F]"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="ALL">Semua Pesanan</option>
          <option value="UNVERIFIED">⚠️ Butuh Verifikasi</option>
          <option value="Sedang Disiapkan">Sedang Disiapkan</option>
          <option value="Selesai">Selesai</option>
        </select>
      </div>

      <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden">
        {/* --- TAB 1: TABEL MOTOR (100% BAWAAN ANDA) --- */}
        {activeTab === "motor" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Pelanggan & Unit
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Waktu & Lokasi
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Perlengkapan
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Pembayaran
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Kontrol Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-6">
                      <p className="font-bold text-gray-900">
                        {b.users_profile?.full_name || "Guest"}
                      </p>
                      <p className="text-xs text-[#D9534F] font-bold">
                        {b.vehicles?.name}
                      </p>
                    </td>
                    <td className="px-6 py-6">
                      <p className="text-xs font-bold text-gray-700">
                        📅 {b.start_date} s/d {b.end_date}
                      </p>
                      <p className="text-[10px] text-gray-500 mt-1 uppercase font-black">
                        📍 {b.delivery_location}
                      </p>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex gap-2">
                        <span className="text-[10px] bg-gray-100 px-2 py-1 rounded font-bold">
                          🪖 {b.helmet_count}
                        </span>
                        <span className="text-[10px] bg-gray-100 px-2 py-1 rounded font-bold">
                          🧥 {b.raincoat_count}
                        </span>
                      </div>
                      {b.notes && (
                        <p className="text-[9px] italic text-gray-400 mt-1 max-w-[150px] truncate">
                          Note: {b.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-6">
                      <p className="text-sm font-black text-gray-900 mb-2">
                        Rp {b.total_price.toLocaleString()}
                      </p>
                      {b.payment_proof_url ? (
                        <button
                          onClick={() => setSelectedProof(b.payment_proof_url)}
                          className="text-[9px] font-black bg-blue-600 text-white px-3 py-1.5 rounded-lg shadow-md hover:bg-blue-700 transition"
                        >
                          CEK BUKTI
                        </button>
                      ) : (
                        <span className="text-[9px] font-black text-gray-300 uppercase italic">
                          Belum Bayar
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-6">
                      <select
                        onChange={(e) =>
                          updateStatus(
                            b.id,
                            b.tracking_history,
                            e.target.value,
                            b.user_id,
                            b.total_price,
                          )
                        }
                        className="text-[10px] font-bold border-2 border-gray-100 rounded-xl px-3 py-2 outline-none focus:border-[#D9534F]"
                        value={b.tracking_status}
                      >
                        {[
                          "Menunggu Pembayaran",
                          "Menunggu Verifikasi",
                          "Sedang Disiapkan",
                          "Dalam Perjalanan",
                          "Aktif",
                          "Selesai",
                          "Dibatalkan",
                        ].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* --- TAB 2: TABEL PAKET WISATA (TAMBAHAN) --- */}
        {activeTab === "paket" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Pelanggan & Paket
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Tanggal Main
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Harga & Status
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Catatan Tambahan
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Kontrol Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {packageOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="p-8 text-center text-gray-500 font-bold"
                    >
                      Belum ada pesanan paket wisata.
                    </td>
                  </tr>
                ) : (
                  filteredPackages.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition">
                      <td className="px-6 py-6">
                        <p className="font-bold text-gray-900">
                          {p.users_profile?.full_name || "Guest"}
                        </p>
                        <p className="text-xs text-[#D9534F] font-bold">
                          {p.packages?.title}
                        </p>
                      </td>
                      <td className="px-6 py-6 font-bold text-gray-700 text-sm">
                        📅 {p.travel_date}
                      </td>
                      <td className="px-6 py-6">
                        <p className="text-sm font-black text-gray-900 mb-2">
                          Rp {p.total_price.toLocaleString()}
                        </p>

                        <div className="flex flex-col gap-2">
                          <span className="text-[9px] bg-yellow-100 text-yellow-700 px-2 py-1 rounded font-black uppercase w-fit">
                            {p.status}
                          </span>

                          {/* Munculkan tombol biru jika payment_proof_url sudah ada di database */}
                          {p.payment_proof_url ? (
                            <button
                              onClick={() =>
                                setSelectedProof(p.payment_proof_url)
                              }
                              className="text-[9px] font-black bg-blue-600 text-white px-3 py-1.5 rounded-lg shadow-md hover:bg-blue-700 transition w-fit"
                            >
                              CEK BUKTI
                            </button>
                          ) : (
                            <span className="text-[9px] font-black text-gray-300 uppercase italic">
                              Belum Bayar
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-6 text-xs text-gray-500 italic max-w-[150px]">
                        {p.notes || "-"}
                      </td>
                      <td className="px-6 py-6">
                        <select
                          onChange={(e) =>
                            updatePackageStatus(
                              p.id,
                              e.target.value,
                              p.user_id,
                              p.total_price,
                            )
                          }
                          className="text-[10px] font-bold border-2 border-gray-100 rounded-xl px-3 py-2 outline-none focus:border-[#D9534F]"
                          value={p.status}
                        >
                          {[
                            "Menunggu Pembayaran",
                            "Menunggu Verifikasi",
                            "Terkonfirmasi",
                            "Sedang Berjalan",
                            "Selesai",
                            "Dibatalkan",
                          ].map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* --- MODAL PREVIEW BUKTI (BAWAAN) --- */}
      {selectedProof && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/80 backdrop-blur-sm p-4">
          <div className="bg-white p-6 rounded-[2rem] max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-gray-900 uppercase tracking-widest text-sm">
                Validasi Pembayaran
              </h3>
              <button
                onClick={() => setSelectedProof(null)}
                className="text-gray-400 hover:text-red-600 text-2xl font-bold transition"
              >
                &times;
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-gray-100 bg-gray-50 flex items-center justify-center min-h-[300px]">
              <img
                src={getPublicUrl(selectedProof)}
                className="w-full h-auto max-h-[60vh] object-contain"
                alt="Struk Pembayaran"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://placehold.co/400x600?text=Gambar+Gagal+Dimuat";
                }}
              />
            </div>
            <div className="mt-6 flex gap-3">
              <a
                href={getPublicUrl(selectedProof)}
                target="_blank"
                rel="noreferrer"
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold text-center text-sm hover:bg-gray-200 transition"
              >
                Buka di Tab Baru
              </a>
              <button
                onClick={() => setSelectedProof(null)}
                className="flex-1 bg-gray-900 text-white py-3 rounded-xl font-bold text-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
