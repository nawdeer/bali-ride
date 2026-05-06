"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "../../../lib/supabase";
import { BarChart3, ChevronRight, Lightbulb, TrendingUp } from "lucide-react";
// Pastikan recharts sudah diinstall (Langkah 1)
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function AdminStatisticsPage() {
  const [chartData, setChartData] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    topVehicle: "Menghitung...",
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    setIsLoading(true);

    // Ambil semua data motor untuk agregasi
    const { data: motorData } = await supabase
      .from("bookings")
      .select("created_at, total_price, vehicles(name)")
      .eq("tracking_status", "Selesai");

    if (motorData) {
      // 1. Hitung Kendaraan Paling Populer
      const vehicleCounts: any = {};
      motorData.forEach((m: any) => {
        const name = m.vehicles?.name || "Unknown";
        vehicleCounts[name] = (vehicleCounts[name] || 0) + 1;
      });
      const topVehicle = Object.keys(vehicleCounts).reduce(
        (a, b) => (vehicleCounts[a] > vehicleCounts[b] ? a : b),
        "Belum ada data",
      );

      // 2. Agregasi Pendapatan per Bulan untuk Diagram
      const monthlyData: any = {
        Jan: 0,
        Feb: 0,
        Mar: 0,
        Apr: 0,
        Mei: 0,
        Jun: 0,
        Jul: 0,
        Ags: 0,
        Sep: 0,
        Okt: 0,
        Nov: 0,
        Des: 0,
      };
      const monthNames = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "Mei",
        "Jun",
        "Jul",
        "Ags",
        "Sep",
        "Okt",
        "Nov",
        "Des",
      ];

      motorData.forEach((item) => {
        const d = new Date(item.created_at);
        const monthStr = monthNames[d.getMonth()];
        monthlyData[monthStr] += item.total_price;
      });

      // Format array untuk Recharts
      const formattedChart = Object.keys(monthlyData).map((key) => ({
        name: key,
        Pendapatan: monthlyData[key],
      }));

      setChartData(formattedChart);
      setStats({ totalOrders: motorData.length, topVehicle });
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FE] p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
              <span>Admin</span> <ChevronRight size={12} />{" "}
              <span className="text-[#D9534F]">Business Intelligence</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">
              Statistik & Analisa
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* KOLOM KIRI: SARAN & INSIGHT */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
              <div className="absolute -right-10 -top-10 text-white/10">
                <Lightbulb size={120} />
              </div>
              <h3 className="font-black text-xl mb-4 flex items-center gap-2">
                <Lightbulb size={20} className="text-yellow-400" /> Sistem
                Insight
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed mb-4">
                Berdasarkan data historis, armada{" "}
                <b className="text-white">{stats.topVehicle}</b> adalah
                penyumbang pendapatan terbesar.
              </p>
              <div className="bg-white/10 p-4 rounded-xl border border-white/20 backdrop-blur-sm">
                <p className="text-[10px] font-black uppercase tracking-widest text-yellow-400 mb-1">
                  💡 Saran Tindakan
                </p>
                <p className="text-xs font-medium">
                  Pertimbangkan untuk menambah stok {stats.topVehicle} atau
                  membuat promo khusus paket wisata menggunakan motor ini untuk
                  memaksimalkan margin keuntungan.
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Total Transaksi Sukses
                </p>
                <p className="text-2xl font-black text-gray-900">
                  {stats.totalOrders}{" "}
                  <span className="text-xs font-bold text-gray-400">
                    Pesanan
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* KOLOM KANAN: DIAGRAM RECHARTS */}
          <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
            <h3 className="font-black text-gray-900 uppercase tracking-widest text-sm mb-8 flex items-center gap-2">
              <BarChart3 size={18} className="text-[#D9534F]" /> Grafik
              Pendapatan Bulanan (Tahun Ini)
            </h3>

            {isLoading ? (
              <div className="h-72 flex items-center justify-center text-gray-400 font-bold animate-pulse">
                Menghitung Data Diagram...
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#f3f4f6"
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fontSize: 12,
                        fill: "#9ca3af",
                        fontWeight: "bold",
                      }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) => `Rp${value / 1000}k`}
                      tick={{
                        fontSize: 10,
                        fill: "#9ca3af",
                        fontWeight: "bold",
                      }}
                    />
                    <Tooltip
                      cursor={{ fill: "#f9fafb" }}
                      contentStyle={{
                        borderRadius: "1rem",
                        border: "none",
                        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
                        fontWeight: "bold",
                      }}
                      formatter={(value: any) => [
                        `Rp ${value.toLocaleString("id-ID")}`,
                        "Pendapatan",
                      ]}
                    />
                    <Bar
                      dataKey="Pendapatan"
                      fill="#D9534F"
                      radius={[6, 6, 6, 6]}
                      barSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
