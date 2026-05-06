"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";
import {
  Calendar,
  Info,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"; // Pastikan sudah install lucide-react

export default function PackagesPage() {
  const router = useRouter();
  const [packages, setPackages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- STATE MODAL ---
  const [selectedPkg, setSelectedPkg] = useState<any | null>(null);
  const [modalStep, setModalStep] = useState<number>(1);
  const [travelDate, setTravelDate] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDateTaken, setIsDateTaken] = useState(false);

  useEffect(() => {
    fetchPackages();
  }, []);

  async function fetchPackages() {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("packages")
      .select("*")
      .order("id", { ascending: true });
    if (!error && data) setPackages(data);
    setIsLoading(false);
  }

  // --- VALIDASI STOK TANGGAL ---
  useEffect(() => {
    if (travelDate && selectedPkg) {
      checkDateAvailability();
    }
  }, [travelDate]);

  const checkDateAvailability = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user || !selectedPkg || !travelDate) return;

    // 1. Ambil semua pesanan untuk paket ini pada tanggal tersebut
    const { data: ordersAtDate } = await supabase
      .from("package_orders")
      .select("id, user_id")
      .eq("package_id", selectedPkg.id)
      .eq("travel_date", travelDate)
      .neq("status", "Dibatalkan");

    if (ordersAtDate) {
      // 2. Cek apakah user yang sama sudah ada di daftar pesanan (Double Booking)
      const isAlreadyBookedByUser = ordersAtDate.some(
        (order) => order.user_id === user.id,
      );

      // 3. Cek apakah kuota sudah mencapai 2 orang
      const isFull = ordersAtDate.length >= 2;

      // Jika salah satu terpenuhi, maka tanggal tidak tersedia
      setIsDateTaken(isAlreadyBookedByUser || isFull);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDateTaken) return;

    setIsSubmitting(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { error } = await supabase.from("package_orders").insert([
      {
        user_id: user.id,
        package_id: selectedPkg.id,
        travel_date: travelDate,
        total_price: selectedPkg.price,
        notes: notes,
        status: "Menunggu Pembayaran",
      },
    ]);

    if (!error) {
      // Langsung tutup modal dan arahkan ke My Orders agar user bisa lihat hasilnya
      closeModal();
      router.push("/orders"); // Pastikan rutenya sesuai dengan nama folder My Orders Anda
    }
    setIsSubmitting(false);
  };

  const closeModal = () => {
    setSelectedPkg(null);
    setModalStep(1);
    setTravelDate("");
    setIsDateTaken(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B0F1A] transition-colors duration-300">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 pt-32 pb-24">
        {/* HEADER */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter">
            Experience <span className="text-[#D9534F]">Bundling</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto text-lg font-medium">
            Temukan cara terbaik menikmati Bali dengan paket perjalanan
            terkurasi kami.
          </p>
        </div>

        {/* GRID PACKAGES */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {isLoading ? (
            <div className="col-span-full text-center py-20 animate-pulse text-gray-400">
              Loading premium experiences...
            </div>
          ) : (
            packages.map((pkg) => (
              <div
                key={pkg.id}
                className="group bg-white dark:bg-[#161B2A] rounded-[2.5rem] overflow-hidden border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col"
              >
                <div className="relative h-72 overflow-hidden">
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-1000"
                  />
                  <div className="absolute top-6 left-6 bg-white/90 dark:bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-[#D9534F] dark:text-red-400 shadow-xl">
                    {pkg.tag}
                  </div>
                </div>

                <div className="p-8 flex-1 flex flex-col">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 tracking-tight">
                    {pkg.title}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-6 line-clamp-2">
                    {pkg.description}
                  </p>

                  <div className="space-y-3 mb-8 flex-1">
                    {pkg.features?.slice(0, 3).map((f: string, i: number) => (
                      <div
                        key={i}
                        className="flex items-center text-sm font-medium text-gray-600 dark:text-gray-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#D9534F] mr-3" />{" "}
                        {f}
                      </div>
                    ))}
                  </div>

                  <div className="pt-6 border-t border-gray-50 dark:border-gray-800 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        Investment
                      </p>
                      <p className="text-xl font-black text-gray-900 dark:text-white">
                        Rp {pkg.price.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <button
                      onClick={() => pkg.is_available && setSelectedPkg(pkg)}
                      disabled={!pkg.is_available}
                      className={`px-6 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg ${
                        pkg.is_available
                          ? "bg-gray-900 dark:bg-[#D9534F] text-white hover:scale-105"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed shadow-none"
                      }`}
                    >
                      {pkg.is_available ? "Explore" : "Soon"}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <Footer />

      {/* MODAL SYSTEM */}
      {selectedPkg && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 dark:bg-black/80 backdrop-blur-md"
            onClick={closeModal}
          />

          <div className="relative bg-white dark:bg-[#161B2A] rounded-[3rem] shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/20">
            {/* STEP 1: PREVIEW */}
            {modalStep === 1 && (
              <div className="animate-in slide-in-from-right duration-500">
                <div className="relative h-64">
                  <img
                    src={selectedPkg.image}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-[#161B2A] via-transparent" />
                  <button
                    onClick={closeModal}
                    className="absolute top-6 right-6 bg-white/20 backdrop-blur-md text-white hover:bg-white hover:text-black w-10 h-10 rounded-full flex items-center justify-center transition"
                  >
                    &times;
                  </button>
                </div>
                <div className="px-10 pb-10 -mt-12 relative">
                  <span className="bg-[#D9534F] text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 inline-block">
                    {selectedPkg.tag}
                  </span>
                  <h3 className="text-3xl font-black text-gray-900 dark:text-white mb-4">
                    {selectedPkg.title}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 leading-relaxed mb-8">
                    {selectedPkg.description}
                  </p>

                  <div className="grid grid-cols-2 gap-4 mb-8">
                    {selectedPkg.features?.map((f: any, i: number) => (
                      <div
                        key={i}
                        className="flex items-center text-xs font-bold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-2xl"
                      >
                        <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />{" "}
                        {f}
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setModalStep(2)}
                    className="w-full bg-gray-900 dark:bg-white dark:text-black text-white py-5 rounded-[1.5rem] font-black flex items-center justify-center group"
                  >
                    Tentukan Tanggal{" "}
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-2 transition" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: FORM & AVAILABILITY */}
            {modalStep === 2 && (
              <div className="p-10 animate-in slide-in-from-left duration-500">
                <div className="flex items-center mb-8">
                  <button
                    onClick={() => setModalStep(1)}
                    className="p-3 bg-gray-100 dark:bg-gray-800 rounded-full mr-4 hover:scale-110 transition text-gray-600 dark:text-gray-300"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white">
                      Secure Your Date
                    </h3>
                    <p className="text-xs font-bold text-[#D9534F] uppercase tracking-widest">
                      {selectedPkg.title}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleBooking} className="space-y-6">
                  <div className="relative">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                      Pilih Tanggal Keberangkatan
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        required
                        value={travelDate}
                        min={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setTravelDate(e.target.value)}
                        className={`w-full bg-gray-50 dark:bg-gray-800/50 border-2 rounded-2xl px-6 py-4 outline-none font-bold transition ${isDateTaken ? "border-red-500 text-red-500" : "border-transparent focus:border-[#D9534F] dark:text-white"}`}
                      />
                      {isDateTaken && (
                        <div className="mt-2 p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl">
                          <p className="text-[10px] font-bold text-red-500 flex items-center leading-relaxed">
                            <AlertCircle className="w-3 h-3 mr-1 shrink-0" />
                            <span>
                              Tanggal tidak tersedia: Kuota harian paket ini
                              sudah penuh (maks. 2 orang) atau Anda sudah
                              memiliki pesanan aktif untuk paket ini di tanggal
                              yang sama.
                            </span>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                      Catatan Perjalanan (Opsional)
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      placeholder="Ada permintaan khusus?"
                      className="w-full bg-gray-50 dark:bg-gray-800/50 border-2 border-transparent focus:border-[#D9534F] rounded-2xl px-6 py-4 outline-none font-bold dark:text-white transition"
                    />
                  </div>

                  <div className="bg-[#D9534F]/10 dark:bg-red-500/5 p-6 rounded-3xl border border-[#D9534F]/20">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-gray-500 dark:text-gray-400">
                        Total Transaksi
                      </span>
                      <span className="text-2xl font-black text-[#D9534F]">
                        Rp {selectedPkg.price.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || isDateTaken || !travelDate}
                    className="w-full bg-gray-900 dark:bg-white dark:text-black text-white py-5 rounded-[1.5rem] font-black shadow-xl hover:scale-[1.02] active:scale-95 transition disabled:opacity-30 disabled:grayscale"
                  >
                    {isSubmitting ? "Processing..." : "Complete Booking"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
