"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "../../../lib/supabase";
import {
  FileSpreadsheet,
  Download,
  Search,
  Filter,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

export default function AdminFinancePage() {
  const [ledger, setLedger] = useState<any[]>([]);
  const [filteredLedger, setFilteredLedger] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [periodFilter, setPeriodFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchFinancialData();
  }, []);

  const fetchFinancialData = async () => {
    setIsLoading(true);
    // Tarik data Motor yang sudah selesai
    const { data: motorData } = await supabase
      .from("bookings")
      .select(
        "id, created_at, total_price, users_profile(full_name), vehicles(name)",
      )
      .eq("tracking_status", "Selesai");

    // Tarik data Paket yang sudah selesai
    const { data: packageData } = await supabase
      .from("package_orders")
      .select(
        "id, created_at, total_price, users_profile(full_name), packages(title)",
      )
      .eq("status", "Selesai");

    // Format data agar seragam menjadi "Buku Besar"
    const formattedMotor = (motorData || []).map((item: any) => ({
      id: item.id,
      date: new Date(item.created_at),
      category: "Sewa Motor",
      description: `${item.vehicles?.name} (${item.users_profile?.full_name || "Guest"})`,
      amount: item.total_price,
      type: "INCOME",
    }));

    const formattedPackage = (packageData || []).map((item: any) => ({
      id: item.id,
      date: new Date(item.created_at),
      category: "Paket Wisata",
      description: `${item.packages?.title} (${item.users_profile?.full_name || "Guest"})`,
      amount: item.total_price,
      type: "INCOME",
    }));

    const combinedLedger = [...formattedMotor, ...formattedPackage].sort(
      (a, b) => b.date.getTime() - a.date.getTime(),
    );

    setLedger(combinedLedger);
    setFilteredLedger(combinedLedger);
    setIsLoading(false);
  };

  // Logika Filter Periode & Search
  useEffect(() => {
    let result = ledger;
    const now = new Date();

    if (periodFilter === "this_month") {
      result = result.filter(
        (item) =>
          item.date.getMonth() === now.getMonth() &&
          item.date.getFullYear() === now.getFullYear(),
      );
    } else if (periodFilter === "this_year") {
      result = result.filter(
        (item) => item.date.getFullYear() === now.getFullYear(),
      );
    }

    if (searchTerm) {
      result = result.filter((item) =>
        item.description.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    setFilteredLedger(result);
  }, [periodFilter, searchTerm, ledger]);

  const totalIncome = filteredLedger.reduce(
    (sum, item) => sum + item.amount,
    0,
  );

  // FUNGSI SAKTI: EXPORT KE CSV
  const exportToCSV = () => {
    const headers = [
      "Tanggal",
      "Kategori",
      "Deskripsi",
      "Tipe",
      "Nominal (Rp)",
    ];
    const rows = filteredLedger.map((item) => [
      item.date.toLocaleDateString("id-ID"),
      item.category,
      `"${item.description}"`, // Pakai kutip agar spasi aman di CSV
      item.type,
      item.amount,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((e) => e.join(",")),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `Laporan_Keuangan_BaliRide_${new Date().getTime()}.csv`,
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FE] p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
              <span>Admin</span> <ChevronRight size={12} />{" "}
              <span className="text-[#D9534F]">Finance</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">
              Pembukuan Keuangan
            </h1>
          </div>

          <button
            onClick={exportToCSV}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-200 transition-all active:scale-95"
          >
            <Download size={18} /> Export CSV (.csv)
          </button>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm mb-8 flex items-center justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">
              Total Pendapatan Bersih
            </p>
            <p className="text-4xl font-black text-gray-900">
              Rp {totalIncome.toLocaleString("id-ID")}
            </p>
          </div>
          <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center text-green-500">
            <TrendingUp size={32} />
          </div>
        </div>

        <div className="bg-white rounded-[30px] shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative w-full md:w-96">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Cari transaksi..."
                className="pl-11 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-[#D9534F]/50 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2 items-center">
              <Filter size={16} className="text-gray-400" />
              <select
                className="px-4 py-3 bg-gray-50 border-none rounded-xl text-xs font-black uppercase tracking-wider outline-none cursor-pointer"
                value={periodFilter}
                onChange={(e) => setPeriodFilter(e.target.value)}
              >
                <option value="all">Semua Waktu</option>
                <option value="this_month">Bulan Ini</option>
                <option value="this_year">Tahun Ini</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="px-8 py-4 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                    Tanggal
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                    Kategori
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                    Deskripsi
                  </th>
                  <th className="px-8 py-4 text-[10px] font-black uppercase text-gray-400 tracking-widest text-right">
                    Pemasukan (Rp)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="p-8 text-center text-gray-400 animate-pulse font-bold"
                    >
                      Menyusun laporan keuangan...
                    </td>
                  </tr>
                ) : filteredLedger.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="p-8 text-center text-gray-400 font-bold"
                    >
                      Tidak ada transaksi di periode ini.
                    </td>
                  </tr>
                ) : (
                  filteredLedger.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-8 py-5 text-sm font-bold text-gray-700">
                        {item.date.toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-5">
                        <span
                          className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${item.category === "Sewa Motor" ? "bg-orange-50 text-orange-600" : "bg-blue-50 text-blue-600"}`}
                        >
                          {item.category}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-sm font-bold text-gray-900">
                        {item.description}
                      </td>
                      <td className="px-8 py-5 text-right font-black text-green-600">
                        + {item.amount.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
