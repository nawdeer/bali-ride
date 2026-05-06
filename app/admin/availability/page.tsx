"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function AvailabilityPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [bookingsOnDate, setBookingsOnDate] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // 1. Ambil semua armada
      const { data: fleet } = await supabase
        .from("vehicles")
        .select("*")
        .order("name");
      setVehicles(fleet || []);

      // 2. Ambil booking yang sedang berjalan pada tanggal terpilih
      const { data: bookings } = await supabase
        .from("bookings")
        .select("vehicle_id, tracking_status")
        // Tetap gunakan format tanggal sederhana (YYYY-MM-DD) dari selectedDate
        .lte("start_date", selectedDate)
        // Gunakan gt (Greater Than) agar stok kosong di hari pengembalian
        .gt("end_date", selectedDate)
        // Gunakan neq (Not Equal) berantai yang dijamin 100% terbaca oleh Supabase JS
        .neq("tracking_status", "Dibatalkan")
        .neq("tracking_status", "Selesai");

      setBookingsOnDate(bookings || []);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      {/* Header Halaman */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Kalender Stok</h1>
          <p className="text-gray-500 text-sm mt-1">
            Pantau ketersediaan armada BaliRide secara harian.
          </p>
        </div>

        <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3">
          <span className="text-xs font-black text-gray-400 uppercase ml-2">
            Pilih Tanggal:
          </span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-gray-50 border-none rounded-xl px-4 py-2 font-bold text-gray-900 outline-none focus:ring-2 focus:ring-[#D9534F] transition-all dark:[&::-webkit-calendar-picker-indicator]:invert"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center text-gray-400 font-bold animate-pulse">
          Menghitung ketersediaan unit...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {vehicles.map((v) => {
            const usedCount = bookingsOnDate.filter(
              (b) => b.vehicle_id === v.id,
            ).length;
            const availableCount = (v.total_stock || 1) - usedCount;
            const statusColor =
              availableCount <= 0
                ? "text-red-500"
                : availableCount <= 2
                  ? "text-orange-500"
                  : "text-green-500";
            const bgColor =
              availableCount <= 0
                ? "bg-red-50"
                : availableCount <= 2
                  ? "bg-orange-50"
                  : "bg-green-50";

            return (
              <div
                key={v.id}
                className="bg-white rounded-[2.5rem] p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      {v.category}
                    </p>
                    <h3 className="text-lg font-black text-gray-900">
                      {v.name}
                    </h3>
                  </div>
                  <div
                    className={`px-4 py-1 rounded-full text-[10px] font-black uppercase ${bgColor} ${statusColor}`}
                  >
                    {availableCount <= 0 ? "Habis" : "Tersedia"}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <span className="text-sm font-bold text-gray-400">
                      Total Unit
                    </span>
                    <span className="text-sm font-black text-gray-900">
                      {v.total_stock || 1}
                    </span>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="text-sm font-bold text-gray-400">
                      Sedang Disewa
                    </span>
                    <span className="text-sm font-black text-blue-600">
                      {usedCount}
                    </span>
                  </div>

                  <div className="pt-4 border-t border-gray-50 flex justify-between items-center">
                    <span className="text-sm font-black text-gray-900">
                      Sisa Stok
                    </span>
                    <span className={`text-2xl font-black ${statusColor}`}>
                      {availableCount} <span className="text-xs">Unit</span>
                    </span>
                  </div>

                  {/* Progress Bar visual */}
                  <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 mt-2 overflow-hidden transition-colors">
                    <div
                      className={`h-full transition-all duration-1000 ${
                        availableCount <= 0
                          ? "bg-red-500"
                          : availableCount <= 2
                            ? "bg-orange-500"
                            : "bg-green-500"
                      }`}
                      style={{
                        width: `${Math.max(0, (availableCount / (v.total_stock || 1)) * 100)}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
