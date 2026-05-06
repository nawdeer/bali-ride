"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

const BookingWidget = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("quick"); // 'quick' atau 'ai'

  // State Form
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault(); // Mencegah reload halaman

    // Validasi input
    if (!location) return alert("Pilih lokasi antar/jemput terlebih dahulu!");
    if (!startDate) return alert("Pilih tanggal mulai sewa!");
    if (!endDate) return alert("Pilih tanggal selesai sewa!");
    if (new Date(startDate) > new Date(endDate)) {
      return alert(
        "Tanggal selesai tidak boleh lebih awal dari tanggal mulai!",
      );
    }

    // Arahkan ke halaman katalog dengan parameter
    router.push(`/fleet?lokasi=${location}&start=${startDate}&end=${endDate}`);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 -mt-24 mb-8 md:mb-12 relative z-20">
      <div className="bg-white dark:bg-[#121212] rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-8 md:p-12 border border-gray-100 dark:border-gray-800 backdrop-blur-xl">
        {/* Header Tabs (Dibuat Dinamis) */}
        <div className="flex gap-8 border-b border-gray-100 dark:border-gray-800 mb-12">
          <button
            onClick={() => setActiveTab("quick")}
            className={`pb-5 relative font-black text-sm uppercase tracking-widest transition-colors ${
              activeTab === "quick"
                ? "text-[#D9534F]"
                : "text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            Quick Rent
            {activeTab === "quick" && (
              <span className="absolute bottom-[-1px] left-0 w-full h-1 bg-[#D9534F] rounded-t-full"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("ai")}
            className={`pb-5 relative font-black text-sm uppercase tracking-widest transition-colors ${
              activeTab === "ai"
                ? "text-[#D9534F]"
                : "text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            AI Trip Planner
            {activeTab === "ai" && (
              <span className="absolute bottom-[-1px] left-0 w-full h-1 bg-[#D9534F] rounded-t-full"></span>
            )}
          </button>
        </div>

        {/* Konten Tab */}
        {activeTab === "quick" ? (
          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 md:grid-cols-4 gap-6"
          >
            {/* LOKASI DROPDOWN */}
            <div className="flex flex-col">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">
                📍 Lokasi Antar/Jemput
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="dark:bg-[#1a1a1a] dark:border-gray-800 dark:text-white bg-gray-50 border-2 border-gray-100 rounded-2xl p-4 font-bold text-gray-900 focus:outline-none focus:border-[#D9534F] focus:ring-4 focus:ring-[#D9534F]/10 transition-all appearance-none cursor-pointer"
              >
                <option value="" disabled>
                  Pilih Lokasi...
                </option>
                <option value="Canggu">Canggu Area</option>
                <option value="Seminyak">Seminyak Area</option>
                <option value="Ubud">Ubud Area</option>
                <option value="Bandara">Bandara Ngurah Rai</option>
              </select>
            </div>

            {/* TANGGAL MULAI */}
            <div className="flex flex-col">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">
                📅 Mulai Sewa
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="dark:bg-[#1a1a1a] dark:border-gray-800 dark:text-white bg-gray-50 border-2 border-gray-100 rounded-2xl p-4 font-bold text-gray-900 focus:outline-none focus:border-[#D9534F] focus:ring-4 focus:ring-[#D9534F]/10 transition-all dark:[color-scheme:dark]"
              />
            </div>

            {/* TANGGAL SELESAI */}
            <div className="flex flex-col">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">
                📅 Selesai Sewa
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate} // Mencegah tanggal sebelum tanggal mulai
                className="dark:bg-[#1a1a1a] dark:border-gray-800 dark:text-white bg-gray-50 border-2 border-gray-100 rounded-2xl p-4 font-bold text-gray-900 focus:outline-none focus:border-[#D9534F] focus:ring-4 focus:ring-[#D9534F]/10 transition-all dark:[color-scheme:dark]"
              />
            </div>

            {/* TOMBOL CARI */}
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-gray-900 dark:bg-[#D9534F] text-white font-black tracking-widest uppercase text-sm py-5 rounded-2xl transition-all shadow-lg shadow-gray-900/20 dark:shadow-[0_0_20px_rgba(217,83,79,0.3)] hover:shadow-xl hover:bg-gray-800 dark:hover:bg-[#C9302C] transform hover:-translate-y-0.5 outline-none"
              >
                Cari Armada
              </button>
            </div>
          </form>
        ) : (
          /* Tampilan untuk Tab AI Trip Planner */
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 py-2 animate-in fade-in duration-500">
            <div className="flex-1">
              <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                Bli Virtual Siap Membantu!{" "}
                <span className="animate-bounce">🤖</span>
              </h3>
              <p className="text-gray-500 dark:text-gray-400 font-medium">
                Bingung mau ke mana aja di Bali? Biarkan AI kami menyusun
                itinerary perjalanan lengkap beserta rekomendasi armada motor
                yang paling cocok untuk gaya liburanmu.
              </p>
            </div>
            <button
              onClick={() => router.push("/planner")} // Sesuaikan '/trip-planner' dengan URL asli halaman AI kamu
              className="w-full md:w-auto shrink-0 bg-[#D9534F] text-white font-black tracking-widest uppercase text-sm px-8 py-5 rounded-2xl shadow-lg hover:shadow-[0_0_20px_rgba(217,83,79,0.4)] hover:bg-[#C9302C] transition-all transform hover:-translate-y-1 outline-none"
            >
              Coba AI Planner Sekarang
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default BookingWidget;
