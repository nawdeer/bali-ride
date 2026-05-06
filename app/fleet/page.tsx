"use client";
import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";
import { useRouter, useSearchParams } from "next/navigation";

export default function FleetPage() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [fleet, setFleet] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // State user dan profile (TAMBAHKAN INI)
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);

  // State untuk Modal Booking
  const [bookingModal, setBookingModal] = useState({
    isOpen: false,
    motor: null as any,
  });
  const [bookingForm, setBookingForm] = useState({
    startDate: "",
    endDate: "",
    location: "",
    helmetCount: 1, // Default 1 helm
    raincoatCount: 0, // Default tanpa jas hujan
    notes: "", // Catatan opsional
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [availability, setAvailability] = useState({
    isChecking: false,
    isAvailable: true,
    remainingStock: 0,
    message: "",
  });

  const router = useRouter();
  const searchParams = useSearchParams();

  // State BARU: Custom Pop-up (Toast)
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  // Fungsi BARU: Memanggil custom pop-up selama 3 detik
  const showToast = (message: string, type: "success" | "error") => {
    setToast({ show: true, message, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      3000,
    );
  };

  const categories = [
    "All",
    "Budget Matic",
    "Standard Matic",
    "Skuter Premium",
    "Motor Trail",
  ];

  // Efek: Membaca parameter URL dari AI Trip Planner DAN Booking Widget
  useEffect(() => {
    // 1. Tangkap parameter Kategori (dari AI Planner)
    const categoryParam = searchParams.get("category");
    if (categoryParam) {
      if (categoryParam === "premium") setActiveFilter("Skuter Premium");
      else if (categoryParam === "standard") setActiveFilter("Standard Matic");
      else if (categoryParam === "budget") setActiveFilter("Budget Matic");
      else if (categoryParam === "trail") setActiveFilter("Motor Trail");
      else setActiveFilter("All");
    }

    // 2. Tangkap parameter Booking (dari Booking Widget Quick Rent)
    const startParam = searchParams.get("start");
    const endParam = searchParams.get("end");
    const lokasiParam = searchParams.get("lokasi");

    // Jika ada parameter, otomatis isi form booking
    if (startParam || endParam || lokasiParam) {
      setBookingForm((prev) => ({
        ...prev,
        startDate: startParam || prev.startDate,
        endDate: endParam || prev.endDate,
        location: lokasiParam || prev.location,
      }));
    }
  }, [searchParams]);

  useEffect(() => {
    // Tarik data motor
    async function fetchVehicles() {
      setIsLoading(true);
      const { data, error } = await supabase.from("vehicles").select("*");
      if (!error && data) setFleet(data);
      setIsLoading(false);
    }

    // Cek status login dan tarik data profil pengguna
    async function checkUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);

        // Ambil data profil untuk mengecek kelengkapan data & KYC
        const { data } = await supabase
          .from("users_profile")
          .select("full_name, phone_number, is_kyc_verified")
          .eq("id", session.user.id)
          .single();

        if (data) setUserProfile(data);
      } else {
        setUser(null);
      }
    }

    fetchVehicles();
    checkUser();
  }, []);

  // Efek BARU: Pengecekan Slot Real-time saat Tanggal Berubah
  useEffect(() => {
    async function checkAvailability() {
      const { startDate, endDate } = bookingForm;
      const motor = bookingModal.motor;

      // Hanya cek jika tanggal lengkap dan motor sudah dipilih
      if (!startDate || !endDate || !motor) {
        setAvailability({
          isChecking: false,
          isAvailable: true,
          remainingStock: 0,
          message: "",
        });
        return;
      }

      setAvailability((prev) => ({ ...prev, isChecking: true }));

      // LOGIKA IRISAN TANGGAL (OVERLAP)
      const { data: overlappingBookings, error } = await supabase
        .from("bookings")
        .select("id")
        .eq("vehicle_id", motor.id)
        .neq("tracking_status", "Dibatalkan")
        .neq("tracking_status", "Selesai")
        .lte("start_date", endDate)
        .gte("end_date", startDate);

      if (error) {
        console.error("Gagal mengecek ketersediaan:", error.message);
        setAvailability({
          isChecking: false,
          isAvailable: false,
          remainingStock: 0,
          message: "Gagal terhubung ke server.",
        });
        return;
      }

      // Hitung sisa stok (Total Stok Motor - Jumlah Booking yang Bentrok)
      const bookedCount = overlappingBookings.length;
      const stockLeft = (motor.total_stock || 1) - bookedCount; // Pastikan tabel 'vehicles' punya kolom 'total_stock'

      if (stockLeft > 0) {
        setAvailability({
          isChecking: false,
          isAvailable: true,
          remainingStock: stockLeft,
          message: `Tersedia! Sisa ${stockLeft} unit untuk tanggal ini.`,
        });
      } else {
        setAvailability({
          isChecking: false,
          isAvailable: false,
          remainingStock: 0,
          message: "Maaf, seluruh unit habis dipesan pada tanggal tersebut.",
        });
      }
    }

    const timer = setTimeout(() => {
      checkAvailability();
    }, 500);
    return () => clearTimeout(timer);
  }, [bookingForm.startDate, bookingForm.endDate, bookingModal.motor]);

  const filteredFleet =
    activeFilter === "All"
      ? fleet
      : fleet.filter((motor) => motor.category === activeFilter);

  // --- LOGIKA PEMESANAN ---
  const handleBookClick = (motor: any) => {
    if (!user) {
      showToast("Silakan Log in atau Sign up terlebih dahulu.", "error");
      setTimeout(() => router.push("/login"), 1500);
      return;
    }

    // CEK 1: Apakah Nama dan Nomor WA sudah diisi?
    if (!userProfile?.full_name || !userProfile?.phone_number) {
      showToast(
        "Harap lengkapi Nama & Nomor WA di menu Profil sebelum memesan.",
        "error",
      );
      setTimeout(() => router.push("/profile"), 2000);
      return;
    }

    // CEK 2: Apakah status KYC sudah diverifikasi admin?
    if (!userProfile?.is_kyc_verified) {
      showToast(
        "Akses Ditolak! Identitas (KYC) Anda belum divalidasi. Silakan cek menu Profil.",
        "error",
      );
      setTimeout(() => router.push("/profile"), 2500);
      return;
    }

    // Jika semua aman, buka modal booking
    setBookingModal({ isOpen: true, motor });
  };

  const submitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Hitung durasi dan total harga
    const start = new Date(bookingForm.startDate);
    const end = new Date(bookingForm.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1; // Minimal hitungan 1 hari
    const totalPrice = diffDays * bookingModal.motor.daily_rate;

    // Kirim ke database
    const { error } = await supabase.from("bookings").insert({
      user_id: user.id,
      vehicle_id: bookingModal.motor.id,
      start_date: bookingForm.startDate,
      end_date: bookingForm.endDate,
      delivery_location: bookingForm.location,
      helmet_count: bookingForm.helmetCount, // Kolom baru
      raincoat_count: bookingForm.raincoatCount, // Kolom baru
      notes: bookingForm.notes, // Kolom baru
      total_price: totalPrice,
      tracking_status: "Menunggu Pembayaran",
    });

    setIsSubmitting(false);

    if (error) {
      showToast("Terjadi kesalahan: " + error.message, "error");
    } else {
      showToast(
        "Pemesanan Berhasil! Total yang harus dibayar: Rp " +
          totalPrice.toLocaleString("id-ID"),
        "success",
      );
      setBookingModal({ isOpen: false, motor: null });
      setBookingForm({
        startDate: "",
        endDate: "",
        location: "",
        helmetCount: 1,
        raincoatCount: 0,
        notes: "",
      }); // Reset form
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0a0a0a] font-sans text-gray-800 dark:text-gray-200 pt-20 relative transition-colors duration-300">
      <Navbar />

      <div className="bg-white dark:bg-[#0a0a0a] border-b border-gray-200 dark:border-gray-800 pt-10 pb-8 px-4 transition-colors">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Our Premium Fleet
          </h1>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Temukan armada yang tepat untuk petualangan Anda.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveFilter(category)}
              className={`px-6 py-2 rounded-full text-sm font-semibold transition duration-300 ${
                activeFilter === category
                  ? "bg-[#D9534F] text-white shadow-md"
                  : "bg-white dark:bg-[#121212] text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-800 hover:border-[#D9534F] hover:text-[#D9534F]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-xl animate-pulse">Memuat data armada...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredFleet.map((motor) => (
              <div
                key={motor.id}
                className="bg-white dark:bg-[#121212] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-xl dark:hover:shadow-red-500/5 transition duration-300 group"
              >
                <div className="relative h-56 overflow-hidden bg-gray-100 dark:bg-gray-800">
                  <img
                    src={motor.image_url}
                    alt={motor.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-[#D9534F]">
                    {motor.category}
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      {motor.name}
                    </h3>
                    <div className="flex items-center text-sm font-semibold text-gray-700 dark:text-gray-300 bg-orange-50 dark:bg-orange-500/10 px-2 py-1 rounded-md">
                      <span className="text-yellow-500 mr-1">★</span>{" "}
                      {motor.rating}
                    </div>
                  </div>
                  <div className="flex justify-between items-end mt-6">
                    <div>
                      <span className="text-2xl font-black text-[#D9534F]">
                        Rp {motor.daily_rate.toLocaleString("id-ID")}
                      </span>
                      <span className="text-sm text-gray-500"> / hari</span>
                    </div>
                    {/* Tombol Book yang kini berfungsi */}
                    <button
                      onClick={() => handleBookClick(motor)}
                      className="bg-gray-900 dark:bg-[#D9534F] hover:bg-gray-800 dark:hover:bg-[#C9302C] text-white px-5 py-2 rounded-lg font-semibold transition"
                    >
                      Book
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* --- MODAL BOOKING POP-UP --- */}
      {bookingModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white dark:bg-[#121212] rounded-3xl p-8 w-full max-w-lg border dark:border-gray-800 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-2xl font-bold mb-2 dark:text-white">
              Sewa {bookingModal.motor?.name}
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              Lengkapi detail perjalanan Anda di bawah ini.
            </p>

            <form onSubmit={submitBooking} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Tanggal Mulai
                  </label>
                  <input
                    type="date"
                    required
                    value={bookingForm.startDate}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        startDate: e.target.value,
                      })
                    }
                    className="w-full bg-white dark:bg-[#1a1a1a] border border-gray-300 dark:border-gray-800 text-gray-900 dark:text-white px-3 py-2 rounded-xl focus:ring-[#D9534F] focus:border-[#D9534F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Tanggal Selesai
                  </label>
                  <input
                    type="date"
                    required
                    min={bookingForm.startDate}
                    value={bookingForm.endDate}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        endDate: e.target.value,
                      })
                    }
                    className="w-full bg-white dark:bg-[#1a1a1a] border border-gray-300 dark:border-gray-800 text-gray-900 dark:text-white px-3 py-2 rounded-xl focus:ring-[#D9534F] focus:border-[#D9534F]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Lokasi Pengantaran (Hotel/Bandara)
                </label>
                <textarea
                  required
                  rows={2}
                  value={bookingForm.location}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, location: e.target.value })
                  }
                  className="w-full bg-white dark:bg-[#1a1a1a] border border-gray-300 dark:border-gray-800 text-gray-900 dark:text-white px-3 py-2 rounded-xl focus:ring-[#D9534F] focus:border-[#D9534F]"
                  placeholder="Misal: Bandara Ngurah Rai, Terminal Kedatangan Internasional"
                />
              </div>

              {/* Pilihan Perlengkapan */}
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Jumlah Helm
                  </label>
                  <select
                    value={bookingForm.helmetCount}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        helmetCount: parseInt(e.target.value),
                      })
                    }
                    className="w-full bg-white dark:bg-[#1a1a1a] border border-gray-300 dark:border-gray-800 text-gray-900 dark:text-white px-3 py-2 rounded-xl focus:ring-[#D9534F] outline-none"
                  >
                    <option value={1}>1 Helm</option>
                    <option value={2}>2 Helm</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Jas Hujan
                  </label>
                  <select
                    value={bookingForm.raincoatCount}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        raincoatCount: parseInt(e.target.value),
                      })
                    }
                    className="w-full bg-white dark:bg-[#1a1a1a] border border-gray-300 dark:border-gray-800 text-gray-900 dark:text-white px-3 py-2 rounded-xl focus:ring-[#D9534F] outline-none"
                  >
                    <option value={0}>Tidak Ada</option>
                    <option value={1}>1 Jas Hujan</option>
                    <option value={2}>2 Jas Hujan</option>
                  </select>
                </div>
              </div>

              {/* Catatan Opsional */}
              <div className="mt-4">
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={bookingForm.notes}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, notes: e.target.value })
                  }
                  placeholder="Contoh: Titip kunci di resepsionis"
                  className="w-full bg-white dark:bg-[#1a1a1a] border border-gray-300 dark:border-gray-800 text-gray-900 dark:text-white px-3 py-2 rounded-xl focus:ring-[#D9534F] outline-none"
                />
              </div>

              {/* INFO KETERSEDIAAN BARU */}
              {bookingForm.startDate && bookingForm.endDate && (
                <div
                  className={`mt-2 mb-4 p-3 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
                    availability.isChecking
                      ? "bg-gray-50 dark:bg-white/5 text-gray-500"
                      : availability.isAvailable
                        ? "bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-500/20"
                        : "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20"
                  }`}
                >
                  <span className="text-lg">
                    {availability.isChecking
                      ? "⏳"
                      : availability.isAvailable
                        ? "✅"
                        : "⚠️"}
                  </span>
                  {availability.isChecking
                    ? "Mengecek ketersediaan armada..."
                    : availability.message}
                </div>
              )}

              <div className="pt-4 flex space-x-3">
                <button
                  type="button"
                  onClick={() =>
                    setBookingModal({ isOpen: false, motor: null })
                  }
                  className="flex-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 py-3 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  // Logika Disabled Baru
                  disabled={
                    isSubmitting ||
                    availability.isChecking ||
                    !availability.isAvailable
                  }
                  className="flex-1 bg-[#D9534F] text-white py-3 rounded-xl font-bold hover:bg-[#C9302C] transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "Memproses..." : "Konfirmasi Pesanan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />

      {/* CUSTOM POP-UP (TOAST) */}
      {toast.show && (
        <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-[100] animate-in slide-in-from-bottom-10 fade-in duration-300">
          <div
            className={`px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-sm ${toast.type === "success" ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white" : "bg-red-500 text-white"}`}
          >
            <span className="text-xl">
              {toast.type === "success" ? "✅" : "⚠️"}
            </span>
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}
