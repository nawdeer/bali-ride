"use client";
import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // State untuk form data diri
  const [formData, setFormData] = useState({ full_name: "", phone_number: "" });

  // State untuk e-KYC
  const [kycStatus, setKycStatus] = useState(false);
  const [uploadingKyc, setUploadingKyc] = useState(false);

  // State BARU: Penampung File & Persetujuan
  const [kycFile, setKycFile] = useState<File | null>(null);
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [isAgreed, setIsAgreed] = useState(false);

  // State BARU: Modal Konfirmasi
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showKycModal, setShowKycModal] = useState(false);
  const [kycError, setKycError] = useState<string | null>(null);

  // State BARU: Custom Pop-up (Toast)
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const router = useRouter();

  // --- TAMBAHAN STATE PROMO ---
  const [promoCode, setPromoCode] = useState("");
  const [isRedeeming, setIsRedeeming] = useState(false);

  // --- LOGIKA LEVEL DINAMIS ---
  const lifetimePts = profile?.total_lifetime_points || 0;
  let currentLevel = "Explorer";
  let levelIcon = "🧭";
  let nextLevel = "Adventurer";
  let nextLevelPts = 500;
  let progressPercent = 0;

  if (lifetimePts >= 3000) {
    currentLevel = "Legend";
    levelIcon = "👑";
    nextLevel = "Max Level";
    nextLevelPts = 3000;
    progressPercent = 100;
  } else if (lifetimePts >= 1500) {
    currentLevel = "Voyager";
    levelIcon = "⛵";
    nextLevel = "Legend";
    nextLevelPts = 3000;
    progressPercent = ((lifetimePts - 1500) / (3000 - 1500)) * 100;
  } else if (lifetimePts >= 500) {
    currentLevel = "Adventurer";
    levelIcon = "⛺";
    nextLevel = "Voyager";
    nextLevelPts = 1500;
    progressPercent = ((lifetimePts - 500) / (1500 - 500)) * 100;
  } else {
    progressPercent = (lifetimePts / 500) * 100;
  }

  const ptsNeeded = nextLevelPts > lifetimePts ? nextLevelPts - lifetimePts : 0;

  // Fungsi BARU: Memanggil custom pop-up selama 3 detik

  // Fungsi BARU: Memanggil custom pop-up selama 3 detik
  const showToast = (message: string, type: "success" | "error") => {
    setToast({ show: true, message, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      3000,
    );
  };

  useEffect(() => {
    async function fetchProfile() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        router.push("/login");
        return;
      }
      setUser(session.user);

      // Tambahkan ini untuk mengambil data rating dari tabel bookings
      const { data: ordersData } = await supabase
        .from("bookings")
        .select("rating")
        .eq("user_id", session.user.id);

      // Tarik data profil dari database
      const { data, error } = await supabase
        .from("users_profile")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (data) {
        setProfile(data);
        setOrders(ordersData || []);
        setFormData({
          full_name: data.full_name || "",
          phone_number: data.phone_number || "",
        });
        setKycStatus(data.is_kyc_verified);
      }
      setIsLoading(false);
    }

    fetchProfile();
  }, [router]);

  // Pemicu Modal Profil
  const triggerSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setShowProfileModal(true);
  };

  // Eksekutor Simpan Perubahan Data Diri
  const handleSaveProfile = async () => {
    setShowProfileModal(false);
    setIsSaving(true);

    const { error } = await supabase
      .from("users_profile")
      .update({
        full_name: formData.full_name,
        phone_number: formData.phone_number,
      })
      .eq("id", user?.id);

    setIsSaving(false);

    if (error) {
      showToast("Gagal menyimpan profil: " + error.message, "error");
    } else {
      showToast("Profil berhasil diperbarui!", "success");
    }
  };

  // Pemicu Modal KYC
  const triggerKycSubmit = () => {
    if (!kycFile || !signatureFile) {
      setKycError(
        "Harap lengkapi kedua kolom unggahan! Anda wajib mengunggah Foto Identitas dan Foto Tanda Tangan.",
      );
      return;
    }
    if (!isAgreed) {
      setKycError(
        "Anda wajib mencentang kotak pernyataan keaslian dokumen sebelum mengirimkan data KYC.",
      );
      return;
    }
    if (
      kycFile.size > 5 * 1024 * 1024 ||
      signatureFile.size > 5 * 1024 * 1024
    ) {
      setKycError("Ukuran masing-masing file tidak boleh melebihi 5MB.");
      return;
    }
    setShowKycModal(true);
  };

  // Eksekutor Integrasi Asli ke Supabase Storage untuk e-KYC
  const handleKycSubmit = async () => {
    setShowKycModal(false);
    if (!signatureFile || !kycFile) {
      showToast(
        "Harap unggah dokumen identitas dan foto tanda tangan Anda.",
        "error",
      );
      return;
    }
    if (!isAgreed) {
      showToast("Silakan centang persetujuan Syarat & Ketentuan.", "error");
      return;
    }
    if (
      kycFile.size > 5 * 1024 * 1024 ||
      signatureFile.size > 5 * 1024 * 1024
    ) {
      showToast("Ukuran masing-masing file maksimal 5MB.", "error");
      return;
    }

    setUploadingKyc(true);

    try {
      // 1. Upload Foto Tanda Tangan ke bucket 'signatures'
      const sigExt = signatureFile.name.split(".").pop();
      const sigName = `${user.id}_${Date.now()}.${sigExt}`;
      const { error: sigError } = await supabase.storage
        .from("signatures")
        .upload(sigName, signatureFile, { upsert: true });
      if (sigError) throw sigError;

      // 2. Upload Dokumen KTP/Paspor ke bucket 'kyc_documents'
      const kycExt = kycFile.name.split(".").pop();
      const kycName = `${user.id}_${Date.now()}.${kycExt}`;
      const { error: kycError } = await supabase.storage
        .from("kyc_documents")
        .upload(kycName, kycFile, { upsert: true });
      if (kycError) throw kycError;

      // 3. Simpan kedua path ke Database
      const { error: dbError } = await supabase
        .from("users_profile")
        .update({
          kyc_file_path: kycName,
          signature_file_path: sigName,
          is_kyc_rejected: false, // RESET penolakan saat user mengirim dokumen baru
        })
        .eq("id", user?.id);
      if (dbError) throw dbError;

      showToast("Dokumen berhasil dikirim! Menunggu review admin.", "success");
      setProfile((prev: any) => ({ ...prev, kyc_file_path: kycName }));
    } catch (error: any) {
      console.error("Error upload:", error.message);
      showToast("Gagal memproses dokumen: " + error.message, "error");
    } finally {
      setUploadingKyc(false);
    }
  };

  // --- FUNGSI REDEEM KODE FISIK (POIN) ---
  const handleRedeemPromo = async () => {
    if (!promoCode) return;
    setIsRedeeming(true);

    try {
      // 1. Cek promo di database
      const { data: promo, error } = await supabase
        .from("promotions")
        .select("*")
        .eq("code", promoCode.toUpperCase())
        .eq("is_active", true)
        .single();

      if (error || !promo)
        throw new Error("Kode promo tidak valid atau sudah tidak aktif.");
      if (promo.quota <= 0)
        throw new Error("Kuota kode promo ini sudah habis.");
      if (promo.discount_type !== "points")
        throw new Error(
          "Kode ini untuk diskon pesanan. Gunakan di halaman Checkout!",
        );

      // 2. Tambahkan Poin ke Profile
      const addedPoints = promo.discount_value;
      const newLoyaltyPts = (profile?.loyalty_points || 0) + addedPoints;
      const newLifetimePts =
        (profile?.total_lifetime_points || 0) + addedPoints;

      const { error: updateError } = await supabase
        .from("users_profile")
        .update({
          loyalty_points: newLoyaltyPts,
          total_lifetime_points: newLifetimePts,
          loyalty_level: currentLevel, // Update sekalian jika naik level
        })
        .eq("id", user?.id);

      if (updateError) throw updateError;

      // 3. Kurangi Kuota Promo & Catat History
      await supabase
        .from("promotions")
        .update({ quota: promo.quota - 1 })
        .eq("id", promo.id);
      await supabase.from("point_history").insert({
        user_id: user.id,
        amount: addedPoints,
        description: `Klaim kode promo: ${promo.code}`,
      });

      // 4. Update UI
      setProfile((prev: any) => ({
        ...prev,
        loyalty_points: newLoyaltyPts,
        total_lifetime_points: newLifetimePts,
      }));
      setPromoCode("");
      showToast(
        `Berhasil! Kamu mendapatkan tambahan ${addedPoints} Poin!`,
        "success",
      );
    } catch (err: any) {
      showToast(err.message, "error");
    } finally {
      setIsRedeeming(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0a0a0a] font-sans text-gray-800 dark:text-gray-200 pt-24 flex flex-col transition-colors duration-300">
      <Navbar />

      {isLoading ? (
        // Tampilkan teks loading di dalam struktur halaman agar Navbar tidak hilang
        <div className="flex-1 flex items-center justify-center text-gray-500 dark:text-gray-400 animate-pulse text-xl">
          Memuat data profil...
        </div>
      ) : (
        <>
          <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
            <div className="mb-10">
              <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
                Pengaturan Akun
              </h1>
              <p className="text-gray-500 mt-2">
                Kelola data diri, verifikasi identitas, dan pantau status
                loyalitas Anda.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* KOLOM KIRI: Gamifikasi & KYC Status */}
              <div className="space-y-6">
                {/* Card Gamifikasi */}
                <div className="bg-white dark:bg-[#121212] rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm text-center transition-colors">
                  <div className="w-20 h-20 mx-auto bg-orange-100 text-orange-500 rounded-full flex items-center justify-center text-3xl mb-4 shadow-inner">
                    {levelIcon}
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {currentLevel}
                  </h2>
                  <p className="text-[#D9534F] font-black text-2xl mt-1">
                    {profile?.loyalty_points || 0}{" "}
                    <span className="text-sm font-medium text-gray-400">
                      Pts
                    </span>
                  </p>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 mt-4 overflow-hidden">
                    <div
                      className="bg-[#D9534F] h-2 rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${progressPercent}%` }}
                    ></div>
                  </div>
                  {currentLevel === "Legend" ? (
                    <p className="text-xs text-gray-400 mt-3 font-medium">
                      Level Maksimal Tercapai! 🎉
                    </p>
                  ) : (
                    <p className="text-xs text-gray-400 mt-3 font-medium">
                      Kumpulkan {ptsNeeded} Pts lagi untuk level{" "}
                      <span className="text-[#D9534F] font-bold">
                        {nextLevel}
                      </span>
                    </p>
                  )}
                  {/* Area Badge & Achievement - Grid System */}
                  <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                    <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-6 text-center">
                      Koleksi Badge & Pencapaian
                    </p>
                    <div className="grid grid-cols-3 gap-y-10 gap-x-4">
                      {/* Badge 1: Safety Master (Berdasarkan Lifetime Points) */}
                      <div className="flex flex-col items-center group cursor-help relative">
                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-2 
                          transition-all duration-500 ease-out group-hover:scale-125 group-hover:-translate-y-2 group-hover:rotate-6 
                          ${
                            profile?.total_lifetime_points >= 1500
                              ? "bg-blue-50 dark:bg-blue-500/10 text-blue-500 shadow-lg shadow-blue-500/10 opacity-100"
                              : "bg-gray-100 dark:bg-white/5 text-gray-300 grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100"
                          }`}
                        >
                          🛡️
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-tighter text-gray-400 group-hover:text-blue-500 transition-colors">
                          Safety Master
                        </span>
                        <div className="absolute -top-8 bg-gray-900 text-white text-[8px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                          Minimal 1.500 Pts
                        </div>
                      </div>

                      {/* Badge 2: Bali Wanderer (Berdasarkan Lifetime Points) */}
                      <div className="flex flex-col items-center group cursor-help relative">
                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-2 
                          transition-all duration-500 ease-out group-hover:scale-125 group-hover:-translate-y-2 group-hover:-rotate-6 
                          ${
                            profile?.total_lifetime_points >= 500
                              ? "bg-green-50 dark:bg-green-500/10 text-green-500 shadow-lg shadow-green-500/10 opacity-100"
                              : "bg-gray-100 dark:bg-white/5 text-gray-300 grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100"
                          }`}
                        >
                          🌴
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-tighter text-gray-400 group-hover:text-green-500 transition-colors">
                          Bali Wanderer
                        </span>
                        <div className="absolute -top-8 bg-gray-900 text-white text-[8px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                          Minimal 500 Pts
                        </div>
                      </div>

                      {/* Badge 3: Reviewer Star (Aktif memberi rating) */}
                      <div className="flex flex-col items-center group cursor-help relative">
                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-2 
                          transition-all duration-500 ease-out group-hover:scale-125 group-hover:-translate-y-2 group-hover:rotate-12 
                          ${
                            orders.filter((o: any) => o.rating).length >= 1
                              ? "bg-yellow-50 dark:bg-yellow-500/10 text-yellow-500 shadow-lg shadow-yellow-500/10 opacity-100"
                              : "bg-gray-100 dark:bg-white/5 text-gray-300 grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100"
                          }`}
                        >
                          ⭐
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-tighter text-gray-400 group-hover:text-yellow-500 transition-colors">
                          Reviewer Star
                        </span>
                        <div className="absolute -top-8 bg-gray-900 text-white text-[8px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                          Beri 1 Ulasan
                        </div>
                      </div>

                      {/* Badge 4: Early Bird (Bergabung sebelum 2026) */}
                      <div className="flex flex-col items-center group cursor-help relative">
                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-2 
                          transition-all duration-500 ease-out group-hover:scale-125 group-hover:-translate-y-2 group-hover:-rotate-12 
                          ${
                            new Date(profile?.created_at).getFullYear() < 2026
                              ? "bg-orange-50 dark:bg-orange-500/10 text-orange-500 shadow-lg shadow-orange-500/10 opacity-100"
                              : "bg-gray-100 dark:bg-white/5 text-gray-300 grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100"
                          }`}
                        >
                          🌅
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-tighter text-gray-400 group-hover:text-orange-500 transition-colors">
                          Early Bird
                        </span>
                      </div>

                      {/* Badge 5: Legend Rider (Berdasarkan Level) */}
                      <div className="flex flex-col items-center group cursor-help relative">
                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-2 
                          transition-all duration-500 ease-out group-hover:scale-125 group-hover:-translate-y-2 group-hover:rotate-6 
                          ${
                            profile?.loyalty_level === "Legend"
                              ? "bg-purple-50 dark:bg-purple-500/10 text-purple-500 shadow-lg shadow-purple-500/10 opacity-100"
                              : "bg-gray-100 dark:bg-white/5 text-gray-300 grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100"
                          }`}
                        >
                          👑
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-tighter text-gray-400 group-hover:text-purple-500 transition-colors">
                          Legend Rider
                        </span>
                      </div>

                      {/* Badge 6: Coming Soon */}
                      <div className="flex flex-col items-center opacity-20 cursor-not-allowed">
                        <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-white/5 flex items-center justify-center text-2xl mb-2">
                          🔒
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-tighter text-gray-300">
                          Locked
                        </span>
                      </div>
                    </div>{" "}
                    {/* Penutup Grid Badge */}
                  </div>{" "}
                  {/* Penutup Section Achievement */}
                  {/* Form Redeem Code Fisik */}
                  <div className="mt-10 pt-6 border-t border-gray-100 dark:border-gray-800">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 text-center">
                      Punya Kode Promo?
                    </p>
                    <div className="flex flex-col gap-2">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) =>
                          setPromoCode(e.target.value.toUpperCase())
                        }
                        placeholder="MASUKKAN KODE DISINI"
                        className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-gray-800 px-4 py-3 rounded-xl text-xs font-bold tracking-widest text-center focus:ring-2 focus:ring-[#D9534F] focus:border-transparent outline-none transition-all placeholder:text-gray-300"
                      />
                      <button
                        onClick={handleRedeemPromo}
                        disabled={isRedeeming || !promoCode}
                        className="w-full py-3.5 bg-gray-900 dark:bg-[#D9534F] text-white text-[10px] font-black uppercase rounded-xl hover:bg-gray-800 dark:hover:bg-[#C9302C] transition-all shadow-lg active:scale-[0.98] disabled:opacity-50"
                      >
                        {isRedeeming ? "Memproses..." : "Klaim Bonus Poin"}
                      </button>
                    </div>
                  </div>
                </div>{" "}
                {/* Penutup Card Utama Gamifikasi */}
                {/* Card Status KYC */}
                <div
                  className={`rounded-3xl p-6 border shadow-sm transition-all ${
                    profile?.is_kyc_verified
                      ? "bg-green-50 dark:bg-green-500/10 border-green-100 dark:border-green-500/20"
                      : profile?.kyc_file_path
                        ? "bg-blue-50 dark:bg-blue-500/10 border-blue-100 dark:border-blue-500/20"
                        : profile?.is_kyc_rejected
                          ? "bg-red-50 dark:bg-red-500/10 border-red-100 dark:border-red-500/20"
                          : "bg-white dark:bg-[#121212] border-gray-100 dark:border-gray-800"
                  }`}
                >
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2">
                    Status Verifikasi
                  </h3>
                  {profile?.is_kyc_verified ? (
                    <div className="flex items-center text-green-600 font-semibold text-sm">
                      <span className="text-xl mr-2">✅</span> Terverifikasi
                    </div>
                  ) : profile?.kyc_file_path ? (
                    <div className="flex items-center text-blue-600 font-semibold text-sm">
                      <span className="text-xl mr-2">⏳</span> Menunggu Review
                      Admin
                    </div>
                  ) : profile?.is_kyc_rejected ? ( // <-- Logika Tambahan: Teks Jika Ditolak
                    <div className="flex items-center text-red-600 font-semibold text-sm">
                      <span className="text-xl mr-2">❌</span> Ditolak
                      (Verifikasi Ulang)
                    </div>
                  ) : (
                    <div className="flex items-center text-yellow-600 font-semibold text-sm">
                      <span className="text-xl mr-2">⚠️</span> Belum
                      Terverifikasi
                    </div>
                  )}
                </div>
              </div>

              {/* KOLOM KANAN: Form Profil & e-KYC */}
              <div className="md:col-span-2 space-y-6">
                {/* Form Data Diri */}
                <div className="bg-white dark:bg-[#121212] rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-sm transition-colors duration-300">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                    Informasi Pribadi
                  </h2>
                  <form onSubmit={triggerSaveProfile} className="space-y-5">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        disabled
                        value={user?.email || ""}
                        className="w-full border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-white/5 px-4 py-3 rounded-xl text-gray-500 dark:text-gray-500 cursor-not-allowed"
                      />
                      <p className="text-xs text-gray-400 mt-1">
                        Email tidak dapat diubah.
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        value={formData.full_name}
                        onChange={(e) => {
                          const val = e.target.value;
                          // Validasi Regex: Hanya izinkan huruf (a-z, A-Z) dan spasi
                          if (/^[a-zA-Z\s]*$/.test(val)) {
                            setFormData({ ...formData, full_name: val });
                          }
                        }}
                        placeholder="Sesuai kartu identitas"
                        className="w-full bg-white dark:bg-[#1a1a1a] border border-gray-300 dark:border-gray-800 px-4 py-3 rounded-xl text-gray-900 dark:text-white focus:ring-[#D9534F] focus:border-[#D9534F] transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                        Nomor WhatsApp / Telepon
                      </label>
                      <input
                        type="tel"
                        value={formData.phone_number}
                        onChange={(e) => {
                          const val = e.target.value;
                          // Validasi Regex: Hanya izinkan awalan '+' (opsional) diikuti dengan angka (0-9)
                          if (/^\+?[0-9]*$/.test(val)) {
                            setFormData({ ...formData, phone_number: val });
                          }
                        }}
                        placeholder="+62 812..."
                        className="w-full bg-white dark:bg-[#1a1a1a] border border-gray-300 dark:border-gray-800 px-4 py-3 rounded-xl text-gray-900 dark:text-white focus:ring-[#D9534F] focus:border-[#D9534F] transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="w-full bg-gray-900 dark:bg-[#D9534F] text-white py-3 rounded-xl font-bold hover:bg-gray-800 dark:hover:bg-[#C9302C] transition-all disabled:opacity-50"
                    >
                      {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
                    </button>
                  </form>
                </div>

                {/* Area Unggah Dokumen (e-KYC) */}
                {/* Area Unggah Dokumen (e-KYC) BARU */}
                <div className="bg-white dark:bg-[#121212] rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-sm relative overflow-hidden transition-colors">
                  <h2 className="text-xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">
                    Digital e-KYC
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                    Proses verifikasi identitas resmi untuk membuka akses sewa
                    unit premium BaliRide.
                  </p>

                  {profile?.is_kyc_verified ? (
                    /* KONDISI 1: SUKSES / VALID */
                    <div className="bg-green-50 dark:bg-green-500/10 border-2 border-green-100 dark:border-green-500/20 rounded-3xl p-8 text-center animate-in zoom-in-95 duration-500">
                      <span className="text-6xl block mb-4">🛡️</span>
                      <h3 className="text-green-800 dark:text-green-400 font-black text-2xl mb-2 transition-colors">
                        Verifikasi Berhasil!
                      </h3>
                      <p className="text-green-700 dark:text-green-300 text-sm font-medium leading-relaxed transition-colors">
                        Terima kasih, identitas Anda telah divalidasi oleh
                        sistem kami. Keamanan akun Anda terjamin, dan Anda kini
                        memiliki akses eksklusif 100% untuk memesan seluruh
                        koleksi armada premium kami tanpa hambatan.
                      </p>
                    </div>
                  ) : profile?.kyc_file_path ? (
                    /* KONDISI 2: PENDING REVIEW (TIDAK BISA UPLOAD LAGI) */
                    <div className="bg-blue-50 dark:bg-blue-500/10 border-2 border-blue-100 dark:border-blue-500/20 rounded-3xl p-8 text-center animate-in fade-in duration-500 transition-colors">
                      <span className="text-6xl block mb-4 animate-pulse">
                        ⏳
                      </span>
                      <h3 className="text-blue-800 dark:text-blue-400 font-black text-2xl mb-2 transition-colors">
                        Sedang Diperiksa Admin
                      </h3>
                      <p className="text-blue-700 dark:text-blue-300 text-sm font-medium leading-relaxed transition-colors">
                        Dokumen Anda telah masuk ke dalam antrean sistem kami.
                        Tim BaliRide sedang memvalidasi data Anda. Proses ini
                        memakan waktu maksimal 1x24 jam. Mohon tunggu notifikasi
                        selanjutnya.
                      </p>
                    </div>
                  ) : (
                    /* KONDISI 3: BELUM UPLOAD ATAU DITOLAK (MENAMPILKAN FORM LAGI) */
                    <div className="space-y-6">
                      {/* KOTAK PERINGATAN JIKA DITOLAK */}
                      {profile?.is_kyc_rejected && (
                        <div className="bg-red-50 dark:bg-red-500/10 border-2 border-red-100 dark:border-red-500/20 rounded-2xl p-5 flex items-start gap-4 animate-in slide-in-from-top-4 transition-colors">
                          <span className="text-3xl">❌</span>
                          <div>
                            <h3 className="text-red-800 dark:text-red-400 font-black text-sm uppercase tracking-widest mb-1 transition-colors">
                              Verifikasi Ditolak
                            </h3>
                            <p className="text-red-600 dark:text-red-300 text-xs font-medium leading-relaxed transition-colors">
                              Mohon maaf, dokumen yang Anda unggah sebelumnya
                              tidak memenuhi standar (buram/tidak sesuai).
                              Silakan unggah ulang foto KTP/Paspor dan Tanda
                              Tangan asli Anda dengan pencahayaan yang lebih
                              baik.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Form Upload KTP */}
                      <div className="bg-gray-50 dark:bg-white/5 rounded-2xl p-5 border border-gray-200 dark:border-white/10 transition-colors">
                        <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">
                          1. Dokumen Identitas (KTP/Paspor)
                        </p>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) =>
                            setKycFile(e.target.files?.[0] || null)
                          }
                          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-gray-900 file:text-white hover:file:bg-gray-800 cursor-pointer"
                        />
                      </div>

                      {/* Form Upload Tanda Tangan Basah */}
                      <div className="bg-gray-50 dark:bg-white/5 rounded-2xl p-5 border border-gray-200 dark:border-white/10 transition-colors">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                          2. Foto Tanda Tangan Asli
                        </p>
                        <div className="bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/20 rounded-xl p-3 mb-3">
                          <p className="text-xs text-yellow-800 dark:text-yellow-200/80 font-medium leading-relaxed">
                            <span className="font-bold">Instruksi:</span> Tulis
                            tanda tangan Anda menggunakan tinta gelap di atas
                            selembar kertas putih polos. Foto dengan pencahayaan
                            terang dan unggah file-nya di sini.
                          </p>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            setSignatureFile(e.target.files?.[0] || null)
                          }
                          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#D9534F] file:text-white hover:file:bg-[#C9302C] cursor-pointer"
                        />
                      </div>

                      {/* Persetujuan & Tombol Submit */}
                      <div className="pt-4 border-t border-gray-100">
                        <label className="flex items-start gap-3 cursor-pointer mb-6">
                          <input
                            type="checkbox"
                            checked={isAgreed}
                            onChange={(e) => setIsAgreed(e.target.checked)}
                            className="mt-1 w-4 h-4 text-[#D9534F] border-gray-300 rounded focus:ring-[#D9534F]"
                          />
                          <span className="text-xs text-gray-600 dark:text-gray-400 font-medium transition-colors">
                            Saya menyatakan bahwa dokumen dan tanda tangan yang
                            saya unggah adalah asli dan sah milik saya. Saya
                            menyetujui seluruh Syarat & Ketentuan BaliRide.
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={triggerKycSubmit}
                          // HANYA disable saat sedang loading/uploading agar user bisa mengklik dan melihat error
                          disabled={uploadingKyc}
                          className="w-full bg-gray-900 dark:bg-[#D9534F] text-white py-4 rounded-2xl font-black hover:bg-gray-800 dark:hover:bg-[#C9302C] transition-all shadow-lg dark:shadow-red-950/20 disabled:opacity-50"
                        >
                          {uploadingKyc
                            ? "MENGIRIM DOKUMEN..."
                            : "KIRIM VERIFIKASI SEKARANG"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* MODAL KONFIRMASI SIMPAN PROFIL */}
          {showProfileModal && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center bg-gray-900/60 dark:bg-black/60 backdrop-blur-sm p-4">
              <div className="bg-white dark:bg-[#121212] rounded-[2rem] p-8 max-w-sm w-full shadow-2xl border border-gray-100 dark:border-gray-800 animate-in zoom-in-95 duration-300 text-center">
                <span className="text-5xl block mb-4">💾</span>
                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">
                  Simpan Perubahan?
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-8 font-medium">
                  Pastikan nama dan nomor WhatsApp Anda sudah benar untuk
                  keperluan operasional.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowProfileModal(false)}
                    className="flex-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 py-3.5 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    className="flex-1 bg-[#D9534F] text-white py-3.5 rounded-xl font-bold hover:bg-[#C9302C] transition-colors text-sm"
                  >
                    Ya, Simpan
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODAL KONFIRMASI SUBMIT KYC */}
          {showKycModal && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center bg-gray-900/60 dark:bg-black/60 backdrop-blur-sm p-4">
              <div className="bg-white dark:bg-[#121212] rounded-[2rem] p-8 max-w-sm w-full shadow-2xl border border-gray-100 dark:border-gray-800 animate-in zoom-in-95 duration-300 text-center">
                <span className="text-5xl block mb-4">📄</span>
                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">
                  Kirim Dokumen?
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-8 font-medium">
                  Pastikan foto KTP/Paspor dan Tanda Tangan Anda terlihat jelas
                  dan tidak buram sebelum dikirim.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowKycModal(false)}
                    className="flex-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 py-3.5 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm"
                  >
                    Periksa Lagi
                  </button>
                  <button
                    onClick={handleKycSubmit}
                    className="flex-1 bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700 transition-colors text-sm"
                  >
                    Kirim Sekarang
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODAL ERROR KYC BELUM LENGKAP */}
          {kycError && (
            <div className="fixed inset-0 z-[300] flex items-center justify-center bg-gray-900/60 dark:bg-black/60 backdrop-blur-sm p-4">
              <div className="bg-white dark:bg-[#121212] rounded-[2rem] p-8 max-w-sm w-full shadow-2xl border border-red-100 dark:border-red-900/30 animate-in zoom-in-95 duration-300 text-center">
                <span className="text-5xl block mb-4">⚠️</span>
                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">
                  Data Belum Lengkap
                </h3>
                <p className="text-red-600 dark:text-red-400 text-sm mb-8 font-medium leading-relaxed">
                  {kycError}
                </p>
                <button
                  onClick={() => setKycError(null)}
                  className="w-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 py-3.5 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm"
                >
                  Mengerti & Lengkapi
                </button>
              </div>
            </div>
          )}
        </>
      )}
      <Footer />
    </div>
  );
}
