"use client";
import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

const TRACKING_STEPS = [
  "Menunggu Pembayaran",
  "Menunggu Verifikasi",
  "Sedang Disiapkan",
  "Dalam Perjalanan",
  "Aktif",
  "Selesai",
];

// Tambahkan ini untuk Paket Wisata
const PACKAGE_STEPS = [
  "Menunggu Pembayaran",
  "Menunggu Verifikasi",
  "Terkonfirmasi",
  "Sedang Berjalan",
  "Selesai",
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "success",
  });
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    actionId: "",
    onConfirm: () => {},
  });

  const [paymentModal, setPaymentModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("BCA");
  const [pointsToUse, setPointsToUse] = useState(0); // State untuk slider poin
  const [selectedVoucher, setSelectedVoucher] = useState<any>(null); // State untuk voucher

  const [promoCode, setPromoCode] = useState("");
  const [isCheckingPromo, setIsCheckingPromo] = useState(false);
  const [promoMessage, setPromoMessage] = useState({ text: "", type: "" });

  // --- FUNGSI CEK PROMO KE DATABASE ---
  const handleCheckPromo = async () => {
    if (!promoCode) return;
    setIsCheckingPromo(true);
    setPromoMessage({ text: "", type: "" });

    const { data: promo, error } = await supabase
      .from("promotions")
      .select("*")
      .eq("code", promoCode.toUpperCase())
      .eq("is_active", true)
      .single();

    if (error || !promo) {
      setPromoMessage({
        text: "Kode promo tidak valid atau sudah tidak aktif.",
        type: "error",
      });
      setIsCheckingPromo(false);
      return;
    }

    if (promo.quota <= 0) {
      setPromoMessage({ text: "Kuota promo sudah habis.", type: "error" });
      setIsCheckingPromo(false);
      return;
    }

    if (selectedOrder.total_price < promo.min_transaction) {
      setPromoMessage({
        text: `Minimal transaksi Rp ${promo.min_transaction.toLocaleString()}`,
        type: "error",
      });
      setIsCheckingPromo(false);
      return;
    }

    // Kalkulasi Diskon sesuai tipe (Fixed / Percentage)
    let discountAmount = 0;
    if (promo.discount_type === "percentage") {
      discountAmount = (selectedOrder.total_price * promo.discount_value) / 100;
      if (promo.max_discount && discountAmount > promo.max_discount) {
        discountAmount = promo.max_discount;
      }
    } else {
      discountAmount = promo.discount_value;
    }

    setSelectedVoucher({ ...promo, calculatedDiscount: discountAmount });
    setPromoMessage({
      text: `Berhasil! Diskon Rp ${discountAmount.toLocaleString()}`,
      type: "success",
    });
    setIsCheckingPromo(false);
  };

  const [reviewModal, setReviewModal] = useState({
    isOpen: false,
    orderId: null,
    rating: 5,
    text: "",
  });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const router = useRouter();

  useEffect(() => {
    async function fetchOrders() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user) return router.push("/login");
      setUser(session.user);

      // Tarik Data Profil untuk mendapatkan saldo poin
      const { data: profileData } = await supabase
        .from("users_profile")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (profileData) setProfile(profileData);

      // 1. Tarik Data Sewa Motor
      const { data: motorData } = await supabase
        .from("bookings")
        .select(`*, vehicles (name, image_url, category)`)
        .eq("user_id", session.user.id);

      // 2. Tarik Data Paket Wisata
      const { data: packageData } = await supabase
        .from("package_orders")
        .select(`*, packages (title, image, tag)`)
        .eq("user_id", session.user.id);

      // 3. Gabungkan dan Urutkan berdasarkan tanggal dibuat (created_at)
      const combined = [
        ...(motorData || []).map((o) => ({ ...o, type: "motor" })),
        ...(packageData || []).map((o) => ({ ...o, type: "package" })),
      ].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );

      setOrders(combined);
      setIsLoading(false);
    } // <-- PENUTUP FUNGSI fetchOrders() DIPINDAH KE SINI

    // 1. Eksekusi Tarik Data Pertama Kali
    fetchOrders();

    // 2. Setup Pendengar Real-time (Hanya Dibuat 1 Kali)
    let userChannel: any;

    const setupRealtime = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user) return;

      // HAPUS channel lama jika kebetulan masih nyangkut di memori
      supabase.getChannels().forEach((channel) => {
        if (channel.topic.startsWith(`realtime:user-${session.user.id}`)) {
          supabase.removeChannel(channel);
        }
      });

      // Buat ID unik dengan Date.now() agar tidak bertabrakan saat user pindah-pindah menu
      const uniqueChannelName = `user-${session.user.id}-${Date.now()}`;

      userChannel = supabase
        .channel(uniqueChannelName)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "bookings",
            filter: `user_id=eq.${session.user.id}`,
          },
          () => {
            fetchOrders();
          },
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "package_orders",
            filter: `user_id=eq.${session.user.id}`,
          },
          () => {
            fetchOrders();
          },
        )
        .subscribe();
    };

    setupRealtime();

    // 3. Pembersihan saat user pindah halaman agar memori tidak bocor
    return () => {
      if (userChannel) {
        supabase.removeChannel(userChannel);
      }
    };
  }, [router]);

  const showCustomAlert = (
    title: string,
    message: string,
    type: "success" | "error" = "success",
  ) => {
    setAlertModal({ isOpen: true, title, message, type });
  };

  const showConfirm = (
    title: string,
    message: string,
    actionId: string,
    onConfirm: () => void,
  ) => {
    setConfirmModal({ isOpen: true, title, message, actionId, onConfirm });
  };

  const triggerCancelOrder = (orderId: string) => {
    showConfirm(
      "Batalkan Pesanan?",
      "Apakah Anda yakin ingin membatalkan pesanan ini? Tindakan ini tidak dapat diurungkan.",
      orderId,
      async () => {
        const { error } = await supabase
          .from("bookings")
          .update({ tracking_status: "Dibatalkan" })
          .eq("id", orderId);
        if (!error) {
          setOrders(
            orders.map((o) =>
              o.id === orderId ? { ...o, tracking_status: "Dibatalkan" } : o,
            ),
          );
          showCustomAlert(
            "Dibatalkan",
            "Pesanan Anda telah berhasil dibatalkan.",
          );
        } else {
          showCustomAlert(
            "Gagal",
            "Terjadi kesalahan saat membatalkan.",
            "error",
          );
        }
      },
    );
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showCustomAlert(
      "Tersalin!",
      `Nomor rekening ${text} berhasil disalin ke papan klip.`,
      "success",
    );
  };

  const downloadQRIS = () => {
    const link = document.createElement("a");
    link.href =
      "https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg";
    link.target = "_blank";
    link.download = "QRIS_BaliRide.svg";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentProof)
      return showCustomAlert(
        "Peringatan",
        "Harap unggah bukti transfer terlebih dahulu.",
        "error",
      );
    if (paymentProof.size > 3 * 1024 * 1024)
      return showCustomAlert(
        "File Terlalu Besar",
        "Ukuran maksimal bukti adalah 3MB.",
        "error",
      );

    setIsUploading(true);

    try {
      const fileExt = paymentProof.name.split(".").pop();
      const filePath = `receipts/${selectedOrder.id}_${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("payment_receipts")
        .upload(filePath, paymentProof, { upsert: true });
      if (uploadError) throw uploadError;

      const currentTime = new Date().toISOString();
      const currentHistory = selectedOrder.tracking_history || [];
      const newHistory = [
        ...currentHistory,
        { status: "Menunggu Verifikasi", timestamp: currentTime },
      ];

      // --- PERBAIKAN LOGIKA DISINI ---
      const isMotorOrder = selectedOrder.type === "motor";
      const selectedTableName = isMotorOrder ? "bookings" : "package_orders";

      const updateFields: any = {
        payment_proof_url: filePath,
        tracking_history: newHistory,
        used_points: pointsToUse,
        // Ambil kalkulasi diskon dari fungsi promo di atas
        discount_amount:
          pointsToUse * 100 + (selectedVoucher?.calculatedDiscount || 0),
      };

      // Jika pakai voucher, kurangi kuota voucher di database
      if (selectedVoucher) {
        await supabase
          .from("promotions")
          .update({ quota: selectedVoucher.quota - 1 })
          .eq("id", selectedVoucher.id);
      }

      // 1. Update Tabel Booking (seperti kode lama Anda)
      const { error: dbError } = await supabase
        .from(selectedTableName)
        .update(updateFields)
        .eq("id", selectedOrder.id);
      if (dbError) throw dbError;

      // 2. POTONG SALDO POIN DI PROFIL
      if (pointsToUse > 0) {
        const { error: pointError } = await supabase
          .from("users_profile")
          .update({ loyalty_points: profile.loyalty_points - pointsToUse })
          .eq("id", user.id);

        if (pointError) throw pointError;

        // --- MASUKKAN setProfile DI SINI ---
        setProfile((prev: any) => ({
          ...prev,
          loyalty_points: prev.loyalty_points - pointsToUse,
        }));

        // 3. CATAT KE RIWAYAT POIN
        await supabase.from("point_history").insert({
          user_id: user.id,
          amount: -pointsToUse,
          description: `Penggunaan poin untuk pesanan ${selectedOrder.id.substring(0, 6)}`,
        });
      }

      // Menyesuaikan kolom status berdasarkan tabel tujuan
      if (isMotorOrder) {
        updateFields.tracking_status = "Menunggu Verifikasi";
      } else {
        updateFields.status = "Menunggu Verifikasi";
      }

      const { error: updateError } = await supabase
        .from(selectedTableName)
        .update(updateFields)
        .eq("id", selectedOrder.id);

      if (dbError) throw dbError;
      if (updateError) throw updateError;

      setPaymentModal(false);
      setPaymentProof(null);
      setOrders(
        orders.map((o) =>
          o.id === selectedOrder.id
            ? {
                ...o,
                // Pastikan status diperbarui dengan benar sesuai tipe order agar UI tracker langsung berubah
                tracking_status: isMotorOrder
                  ? "Menunggu Verifikasi"
                  : o.tracking_status,
                status: !isMotorOrder ? "Menunggu Verifikasi" : o.status,
                tracking_history: newHistory,
                payment_proof_url: filePath, // Tambahkan ini agar state sinkron dengan DB
              }
            : o,
        ),
      );
      showCustomAlert(
        "Berhasil!",
        "Bukti pembayaran terunggah. Tim kami akan segera memverifikasi pesanan Anda.",
      );
    } catch (error: any) {
      showCustomAlert("Gagal Mengunggah", error.message, "error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingReview(true);

    try {
      // 1. Update Data Review di Tabel Bookings
      const { error: reviewError } = await supabase
        .from("bookings")
        .update({ rating: reviewModal.rating, review_text: reviewModal.text })
        .eq("id", reviewModal.orderId);

      if (reviewError) throw reviewError;

      // 2. Tambahkan Reward Poin (20 Pts) ke Profile User
      // Ambil data poin saat ini dulu
      const { data: profile } = await supabase
        .from("users_profile")
        .select("loyalty_points, total_lifetime_points")
        .eq("id", user.id)
        .single();

      const { error: pointError } = await supabase
        .from("users_profile")
        .update({
          loyalty_points: (profile?.loyalty_points || 0) + 20,
          total_lifetime_points: (profile?.total_lifetime_points || 0) + 20,
        })
        .eq("id", user.id);

      if (pointError) throw pointError;

      // 3. Catat ke Riwayat Poin
      await supabase.from("point_history").insert({
        user_id: user.id,
        amount: 20,
        description: "Bonus memberikan ulasan perjalanan",
      });

      // Update State Lokal
      setOrders(
        orders.map((o) =>
          o.id === reviewModal.orderId
            ? {
                ...o,
                rating: reviewModal.rating,
                review_text: reviewModal.text,
              }
            : o,
        ),
      );
      setReviewModal({ isOpen: false, orderId: null, rating: 5, text: "" });
      showCustomAlert(
        "Terima Kasih!",
        "Ulasan terkirim & Anda mendapatkan bonus 20 Pts!",
      );
    } catch (error: any) {
      showCustomAlert("Gagal", error.message, "error");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const formatDateTime = (isoString: string) => {
    const d = new Date(isoString);
    return `${d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" })} • ${d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB`;
  };

  const renderTracker = (order: any) => {
    // 1. Identifikasi tipe dan status aktif
    const isMotor = order.type === "motor";
    const steps = isMotor ? TRACKING_STEPS : PACKAGE_STEPS;
    const currentStatus = isMotor ? order.tracking_status : order.status;
    const history = order.tracking_history || [];

    // 2. Handle status Batal
    if (currentStatus === "Dibatalkan") {
      return (
        <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-800 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="bg-red-50/50 dark:bg-red-500/5 border border-red-100 dark:border-red-500/20 rounded-[1.5rem] p-6 flex items-center gap-5">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center text-2xl shrink-0">
              🚫
            </div>
            <div>
              <h4 className="text-sm font-black text-red-600 dark:text-red-400 uppercase tracking-wider mb-1">
                Pesanan Dibatalkan
              </h4>
              <p className="text-xs text-red-500/80 dark:text-red-400/60 font-medium leading-relaxed">
                Unit atau paket ini telah tersedia kembali untuk dipesan. Jika
                ini bukan kesalahan Anda, silakan hubungi bantuan pelanggan
                kami.
              </p>
            </div>
          </div>
        </div>
      );
    }

    const currentIndex = steps.indexOf(currentStatus);

    return (
      <div className="relative mt-8 pt-8 border-t border-gray-100 hidden md:block">
        <p className="text-xs font-black text-gray-400 uppercase mb-8 tracking-wider">
          Status Perjalanan
        </p>
        <div className="flex justify-between items-start relative px-4">
          {/* Garis Progress Bar */}
          <div className="absolute left-4 right-4 top-2 -translate-y-1/2 h-1 bg-gray-200 dark:bg-gray-800 rounded-full z-0"></div>
          <div
            className="absolute left-4 top-2 -translate-y-1/2 h-1 bg-[#D9534F] rounded-full z-0 transition-all duration-700"
            style={{
              width: `calc(${(Math.max(0, currentIndex) / (steps.length - 1)) * 100}% - 2rem)`,
            }}
          ></div>

          {steps.map((step, index) => {
            const isCompleted = index <= currentIndex;
            const isActive = index === currentIndex;

            // Mencari rekaman waktu di history
            const stepRecord = history.find((h: any) => h.status === step);

            // Logika penentuan waktu:
            // Step pertama selalu pakai created_at, step selanjutnya pakai history
            let displayTime = "--";
            if (index === 0) {
              displayTime = formatDateTime(order.created_at);
            } else if (stepRecord) {
              displayTime = formatDateTime(stepRecord.timestamp);
            }

            return (
              <div
                key={step}
                className="relative z-10 flex flex-col items-center group w-24"
              >
                <div
                  className={`w-4 h-4 rounded-full border-[3px] transition-all duration-500 mb-3 ${
                    isActive
                      ? "bg-white dark:bg-[#0a0a0a] border-[#D9534F] scale-150 shadow-[0_0_15px_rgba(217,83,79,0.5)]"
                      : isCompleted
                        ? "bg-[#D9534F] border-[#D9534F]"
                        : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700"
                  }`}
                ></div>
                <span
                  className={`text-[11px] text-center font-bold leading-tight ${
                    isActive
                      ? "text-[#D9534F]"
                      : isCompleted
                        ? "text-gray-800 dark:text-gray-200"
                        : "text-gray-400 dark:text-gray-600"
                  }`}
                >
                  {step}
                </span>
                <span
                  className={`text-[9px] mt-1 text-center font-medium ${
                    isCompleted ? "text-gray-500" : "text-transparent"
                  }`}
                >
                  {displayTime}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0a0a0a] font-sans text-gray-800 dark:text-gray-200 pt-24 flex flex-col transition-colors duration-300">
      <Navbar />
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Perjalanan Anda
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Kelola pesanan, pantau armada secara real-time, dan bagikan
            pengalaman Anda.
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400 animate-pulse text-xl">
            Menarik data perjalanan...
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white dark:bg-[#121212] rounded-[2rem] p-16 text-center border border-gray-100 dark:border-gray-800 shadow-sm transition-colors duration-300">
            <div className="text-7xl mb-6">🛵</div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Belum Ada Petualangan
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
              Anda belum merencanakan perjalanan apa pun di Bali. Temukan armada
              impian Anda sekarang.
            </p>
            <Link href="/fleet">
              <button className="bg-[#D9534F] text-white px-8 py-4 rounded-2xl font-bold hover:bg-[#C9302C] transition-all shadow-lg shadow-red-500/20">
                Mulai Eksplorasi
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-10">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white dark:bg-[#121212] rounded-[2rem] p-6 md:p-8 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden"
              >
                <div className="flex flex-col lg:flex-row gap-8">
                  <div className="w-full lg:w-56 h-56 rounded-2xl overflow-hidden bg-gray-50 shrink-0 relative">
                    <img
                      src={
                        order.type === "motor"
                          ? order.vehicles?.image_url
                          : order.packages?.image
                      }
                      alt={
                        order.type === "motor"
                          ? order.vehicles?.name
                          : order.packages?.title
                      }
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-black text-gray-800">
                      ID: {order.id.substring(0, 6).toUpperCase()}
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-xs font-bold text-[#D9534F] uppercase tracking-wider mb-1">
                            {order.vehicles?.category}
                          </p>
                          <h3 className="text-2xl font-black text-gray-900 dark:text-white">
                            {order.type === "motor"
                              ? order.vehicles?.name
                              : order.packages?.title}
                          </h3>
                        </div>
                        <p className="text-2xl font-black text-gray-900 dark:text-white bg-gray-50 dark:bg-white/10 px-4 py-2 rounded-xl">
                          Rp {order.total_price.toLocaleString("id-ID")}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 dark:bg-white/5 p-5 rounded-2xl border border-gray-100 dark:border-white/10 mb-6">
                        {/* Logika Tanggal Dinamis */}
                        <div className="flex items-start gap-3">
                          <span className="text-2xl">📅</span>
                          <div>
                            <p className="text-[10px] font-black dark:text-gray-300 text-gray-400 uppercase tracking-wider mb-1">
                              {order.type === "motor"
                                ? "Jadwal Sewa"
                                : "Tanggal Perjalanan"}
                            </p>
                            <p className="font-bold text-gray-800 dark:text-gray-200 text-sm">
                              {order.type === "motor"
                                ? `${new Date(order.start_date).toLocaleDateString("id-ID", { day: "numeric", month: "short" })} - ${new Date(order.end_date).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}`
                                : new Date(
                                    order.travel_date,
                                  ).toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                  })}
                            </p>
                          </div>
                        </div>

                        {/* Alamat Pengantaran Hanya untuk Motor */}
                        {order.type === "motor" && (
                          <div className="flex items-start gap-3">
                            <span className="text-2xl">📍</span>
                            <div>
                              <p className="text-[10px] font-black dark:text-gray-300 text-gray-400 uppercase tracking-wider mb-1">
                                Titik Pengantaran
                              </p>
                              <p className="font-bold dark:text-gray-300 text-gray-800 text-sm">
                                {order.delivery_location}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-3">
                        {/* 1. Logika Tombol: Sembunyikan jika status sudah BERUBAH dari 'Menunggu Pembayaran' */}
                        {((order.type === "motor" &&
                          order.tracking_status === "Menunggu Pembayaran") ||
                          (order.type === "package" &&
                            order.status === "Menunggu Pembayaran")) && (
                          <div className="flex gap-3">
                            <button
                              onClick={() => {
                                setSelectedOrder(order);
                                setPaymentMethod("BCA");
                                setPaymentModal(true);
                              }}
                              className="bg-gray-900 dark:bg-white dark:text-gray-900 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-gray-800 transition shadow-md"
                            >
                              💳 Bayar Sekarang
                            </button>
                            <button
                              onClick={() => triggerCancelOrder(order.id)}
                              className="bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 px-6 py-2.5 rounded-xl font-bold hover:bg-red-50 dark:hover:bg-red-950 transition"
                            >
                              Batalkan
                            </button>
                          </div>
                        )}

                        {/* 2. Logika Indikator: Tampilkan jika status sudah 'Menunggu Verifikasi' */}
                        {((order.type === "motor" &&
                          order.tracking_status === "Menunggu Verifikasi") ||
                          (order.type === "package" &&
                            order.status === "Menunggu Verifikasi")) && (
                          <div className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-4 py-2 rounded-lg text-sm font-semibold flex items-center w-fit">
                            <span className="animate-spin mr-2">⏳</span> Sedang
                            diverifikasi Admin
                          </div>
                        )}
                        {order.tracking_status === "Selesai" &&
                          !order.rating && (
                            <button
                              onClick={() =>
                                setReviewModal({
                                  isOpen: true,
                                  orderId: order.id,
                                  rating: 5,
                                  text: "",
                                })
                              }
                              className="bg-[#D9534F] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#C9302C] transition shadow-md flex items-center"
                            >
                              ⭐ Beri Ulasan Perjalanan
                            </button>
                          )}
                      </div>

                      {order.rating && (
                        <div className="mt-4 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 p-5 rounded-2xl relative overflow-hidden">
                          {/* Aksen warna berdasarkan rating di sebelah kiri */}
                          <div
                            className={`absolute left-0 top-0 bottom-0 w-1 ${
                              order.rating >= 4
                                ? "bg-green-500"
                                : order.rating === 3
                                  ? "bg-blue-500"
                                  : "bg-red-500"
                            }`}
                          ></div>

                          <div className="flex items-center gap-1 mb-2 text-yellow-400 text-lg">
                            {[...Array(5)].map((_, i) => (
                              <span key={i}>
                                {i < order.rating ? "★" : "☆"}
                              </span>
                            ))}
                          </div>
                          <p className="text-sm dark:text-gray-300 font-medium text-gray-800 italic mb-3">
                            "{order.review_text}"
                          </p>

                          {/* Pesan Dinamis Berdasarkan Rating */}
                          <div
                            className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg inline-block ${
                              order.rating === 5
                                ? "bg-green-100 text-green-700"
                                : order.rating === 4
                                  ? "bg-green-50 text-green-600"
                                  : order.rating === 3
                                    ? "bg-blue-50 text-blue-600"
                                    : "bg-red-50 text-red-600"
                            }`}
                          >
                            {order.rating === 5 &&
                              "✨ Terima kasih atas ulasan sempurna Anda!"}
                            {order.rating === 4 &&
                              "👍 Ulasan positif Anda sangat berarti bagi kami."}
                            {order.rating === 3 &&
                              "👌 Terima kasih atas masukan Anda."}
                            {order.rating <= 2 &&
                              "🙏 Tim kami akan segera mengevaluasi masukan ini."}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {renderTracker(order)}
              </div>
            ))}
          </div>
        )}
      </div>

      {paymentModal && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-md px-4 py-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#121212] rounded-[2rem] w-full max-w-lg shadow-2xl my-auto animate-in zoom-in-95 duration-200 relative overflow-hidden flex flex-col max-h-[95vh] border dark:border-gray-800">
            <div className="bg-gray-900 dark:bg-black p-6 text-white flex justify-between items-center shrink-0">
              <div>
                <h2 className="text-xl font-black">Secure Checkout</h2>
                <p className="text-gray-400 text-xs mt-1">
                  Selesaikan dalam 1x24 Jam
                </p>
              </div>
              <button
                onClick={() => {
                  setPaymentModal(false);
                  setPaymentProof(null);
                  // --- TAMBAHKAN 4 BARIS INI UNTUK RESET ---
                  setSelectedVoucher(null);
                  setPromoCode("");
                  setPromoMessage({ text: "", type: "" });
                  setPointsToUse(0);
                }}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-700 hover:bg-red-500 text-white font-bold transition"
              >
                &times;
              </button>
            </div>

            <div className="overflow-y-auto p-6 md:p-8 flex-1 custom-scrollbar">
              <div className="text-center mb-6">
                <p className="text-sm text-gray-500 font-bold uppercase tracking-wider mb-2">
                  Total Tagihan
                </p>
                <p className="text-4xl font-black text-[#D9534F]">
                  Rp{" "}
                  {(
                    selectedOrder.total_price -
                    pointsToUse * 100 -
                    (selectedVoucher?.calculatedDiscount || 0)
                  ).toLocaleString("id-ID")}
                </p>
                {(pointsToUse > 0 || selectedVoucher) && (
                  <p className="text-xs text-green-600 font-bold mt-2">
                    Hemat Rp{" "}
                    {(
                      pointsToUse * 100 +
                      (selectedVoucher?.calculatedDiscount || 0)
                    ).toLocaleString("id-ID")}
                  </p>
                )}
              </div>

              {/* INPUT KODE PROMO */}
              <div className="bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 p-5 rounded-2xl mb-4">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">
                  Punya Kode Promo?
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    disabled={!!selectedVoucher}
                    placeholder="MASUKKAN KODE"
                    className="flex-1 bg-white dark:bg-black/20 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2 text-sm font-bold uppercase focus:ring-2 focus:ring-[#D9534F] outline-none disabled:opacity-50"
                  />
                  {!selectedVoucher ? (
                    <button
                      type="button"
                      onClick={handleCheckPromo}
                      disabled={isCheckingPromo || !promoCode}
                      className="bg-gray-900 dark:bg-white dark:text-gray-900 text-white px-4 py-2 rounded-xl font-bold text-xs uppercase disabled:opacity-50"
                    >
                      {isCheckingPromo ? "..." : "Terapkan"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVoucher(null);
                        setPromoCode("");
                        setPromoMessage({ text: "", type: "" });
                      }}
                      className="bg-red-100 text-red-600 px-4 py-2 rounded-xl font-bold text-xs uppercase hover:bg-red-200"
                    >
                      Hapus
                    </button>
                  )}
                </div>
                {promoMessage.text && (
                  <p
                    className={`text-[10px] font-bold mt-2 ${promoMessage.type === "success" ? "text-green-600" : "text-red-500"}`}
                  >
                    {promoMessage.text}
                  </p>
                )}
              </div>

              {/* PANEL POIN LOYALITAS (Tetap biarkan di bawahnya) */}
              <div className="bg-gray-50 dark:bg-white/5 p-5 rounded-2xl border border-gray-100 dark:border-white/10 mb-6">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-left">
                    Gunakan Poin (Saldo: {profile?.loyalty_points || 0})
                  </p>
                  <p className="text-xs font-bold text-[#D9534F]">
                    {pointsToUse} Pts
                  </p>
                </div>
                <input
                  type="range"
                  min="0"
                  max={profile?.loyalty_points || 0}
                  step="10"
                  value={pointsToUse}
                  onChange={(e) => setPointsToUse(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#D9534F] mb-2"
                />
                <p className="text-[10px] text-green-600 font-bold text-left italic">
                  Potongan Poin: -Rp {(pointsToUse * 100).toLocaleString()}
                </p>
              </div>

              <p className="text-xs font-black text-gray-800 uppercase mb-3">
                Pilih Metode Pembayaran:
              </p>
              <div className="grid grid-cols-3 gap-2 mb-6">
                {["BCA", "MANDIRI", "QRIS"].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-2 rounded-xl text-sm font-bold border-2 transition ${paymentMethod === method ? "border-[#D9534F] bg-red-50 text-[#D9534F]" : "border-gray-200 dark:bg-white/5 dark:text-gray-400 dark:border-white/10 text-gray-500 hover:border-gray-300"}`}
                  >
                    {method}
                  </button>
                ))}
              </div>

              <div className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-5 mb-6">
                {paymentMethod === "BCA" && (
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
                          Transfer Bank BCA
                        </p>
                        <p className="text-xl font-mono font-black text-gray-900 dark:text-white tracking-widest">
                          880 1234 567
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          a.n. PT BaliRide Premium
                        </p>
                      </div>
                      <button
                        onClick={() => copyToClipboard("8801234567")}
                        className="text-xs bg-white border border-gray-200 px-3 py-2 rounded-lg font-bold text-gray-600 hover:bg-gray-100 shadow-sm transition"
                      >
                        Salin
                      </button>
                    </div>
                    <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1 list-decimal pl-4">
                      <li>Buka aplikasi m-BCA atau kunjungi ATM terdekat.</li>
                      <li>
                        Pilih menu <b>m-Transfer</b> &gt;{" "}
                        <b>Antar Rekening BCA</b>.
                      </li>
                      <li>
                        Masukkan rekening di atas dan nominal tagihan dengan
                        tepat.
                      </li>
                      <li>
                        Simpan tangkapan layar atau foto struk bukti transfer.
                      </li>
                    </ul>
                  </div>
                )}
                {paymentMethod === "MANDIRI" && (
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
                          Transfer Bank Mandiri
                        </p>
                        <p className="text-xl font-mono font-black text-gray-900 dark:text-white tracking-widest">
                          137 00 1234567 8
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          a.n. PT BaliRide Premium
                        </p>
                      </div>
                      <button
                        onClick={() => copyToClipboard("1370012345678")}
                        className="text-xs bg-white border border-gray-200 px-3 py-2 rounded-lg font-bold text-gray-600 hover:bg-gray-100 shadow-sm transition"
                      >
                        Salin
                      </button>
                    </div>
                    <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1 list-decimal pl-4">
                      <li>Buka aplikasi Livin' by Mandiri.</li>
                      <li>
                        Pilih menu <b>Transfer</b> &gt;{" "}
                        <b>Transfer ke Tujuan Baru</b>.
                      </li>
                      <li>
                        Masukkan rekening Mandiri di atas dan nominal tagihan.
                      </li>
                      <li>
                        Simpan tangkapan layar bukti transfer untuk diunggah.
                      </li>
                    </ul>
                  </div>
                )}
                {paymentMethod === "QRIS" && (
                  <div className="text-center">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-3">
                      Scan QR Code via E-Wallet / M-Banking
                    </p>
                    <div className="w-40 h-40 bg-white border-2 border-gray-200 rounded-xl mx-auto flex items-center justify-center mb-2 shadow-sm">
                      <img
                        src="https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg"
                        alt="QRIS Dummy"
                        className="w-32 h-32 opacity-80"
                      />
                    </div>
                    <button
                      onClick={downloadQRIS}
                      className="mb-4 text-xs bg-white border border-gray-200 px-4 py-2 rounded-lg font-bold text-gray-600 hover:bg-gray-100 shadow-sm transition inline-flex items-center gap-2"
                    >
                      <span>📥</span> Unduh QRIS
                    </button>
                    <ul className="text-xs text-gray-600 space-y-1 list-decimal pl-4 text-left">
                      <li>
                        Unduh gambar QRIS atau *scan* langsung menggunakan
                        aplikasi Gopay, OVO, Dana, atau Mobile Banking Anda.
                      </li>
                      <li>
                        Pastikan nama merchant adalah <b>BaliRide Premium</b>.
                      </li>
                      <li>
                        Simpan bukti tangkapan layar pembayaran yang berhasil.
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              <div className="mb-8">
                <p className="text-xs font-black text-gray-800 uppercase mb-3">
                  Bukti Transfer / Screenshot:
                </p>

                {!paymentProof ? (
                  <label
                    htmlFor="proof-upload"
                    className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 hover:border-[#D9534F] dark:hover:border-[#D9534F] transition group"
                  >
                    <span className="text-3xl mb-2 group-hover:scale-110 transition">
                      📸
                    </span>
                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300 group-hover:text-[#D9534F] dark:group-hover:text-[#D9534F]">
                      Pilih Foto Struk/Screenshot
                    </span>
                    <span className="text-[10px] text-gray-400 mt-1">
                      Maksimal 3MB (JPG/PNG)
                    </span>
                  </label>
                ) : (
                  <div className="border-2 border-green-200 bg-green-50 rounded-2xl p-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">📄</span>
                      <div className="overflow-hidden">
                        <p className="text-sm font-bold text-green-800 truncate w-32 md:w-48">
                          {paymentProof.name}
                        </p>
                        <p className="text-xs text-green-600">
                          {(paymentProof.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <label
                      htmlFor="proof-upload"
                      className="text-xs font-bold bg-white text-gray-700 border border-gray-200 px-3 py-2 rounded-lg cursor-pointer hover:bg-gray-100 transition shadow-sm shrink-0"
                    >
                      Ganti Foto
                    </label>
                  </div>
                )}

                <input
                  id="proof-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setPaymentProof(e.target.files?.[0] || null)}
                />
              </div>

              <button
                type="button"
                onClick={handlePaymentSubmit}
                disabled={isUploading || !paymentProof}
                className="w-full bg-[#D9534F] text-white py-4 rounded-xl font-black text-lg hover:bg-[#C9302C] transition shadow-lg shadow-red-200 disabled:opacity-50 disabled:shadow-none"
              >
                {isUploading ? "Mengunggah Bukti..." : "Kirim Bukti Pembayaran"}
              </button>
            </div>
          </div>
        </div>
      )}

      {reviewModal.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/60 backdrop-blur-md px-4">
          <div className="bg-white dark:bg-[#121212] rounded-[2rem] w-full max-w-md p-8 shadow-2xl border dark:border-gray-800 animate-in zoom-in-95">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white text-center mb-2">
              Bagaimana Perjalanan Anda?
            </h2>
            <p className="text-center text-gray-500 dark:text-gray-400 text-sm mb-6">
              Berikan rating untuk membantu wisatawan lain.
            </p>
            <form onSubmit={handleReviewSubmit}>
              <div className="flex justify-center gap-2 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() =>
                      setReviewModal({ ...reviewModal, rating: star })
                    }
                    className={`text-4xl transition-transform hover:scale-110 ${reviewModal.rating >= star ? "text-yellow-400" : "text-gray-200"}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                required
                rows={4}
                value={reviewModal.text}
                onChange={(e) =>
                  setReviewModal({ ...reviewModal, text: e.target.value })
                }
                placeholder="Ceritakan pengalaman Anda menyewa armada kami..."
                className="w-full bg-white dark:bg-[#1a1a1a] border-2 border-gray-100 dark:border-gray-800 rounded-2xl p-4 text-gray-900 dark:text-white focus:border-[#D9534F] focus:ring-0 resize-none mb-6 text-sm font-medium placeholder:text-gray-300 dark:placeholder:text-gray-600"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setReviewModal({
                      isOpen: false,
                      orderId: null,
                      rating: 5,
                      text: "",
                    })
                  }
                  className="flex-1 flex-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 py-3 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="flex-1 bg-gray-900 dark:bg-[#D9534F] text-white py-3 rounded-xl font-bold hover:bg-gray-800 dark:hover:bg-[#C9302C] transition-colors disabled:opacity-50"
                >
                  Kirim Ulasan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {alertModal.isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm px-4">
          <div className="bg-white dark:bg-[#121212] rounded-[2rem] border dark:border-gray-800 p-8 text-center shadow-2xl animate-in zoom-in-95">
            <div
              className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center text-4xl mb-6 ${alertModal.type === "success" ? "bg-green-100 text-green-500" : "bg-red-100 text-red-500"}`}
            >
              {alertModal.type === "success" ? "✓" : "✖"}
            </div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">
              {alertModal.title}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-8 leading-relaxed">
              {alertModal.message}
            </p>
            <button
              onClick={() => setAlertModal({ ...alertModal, isOpen: false })}
              className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition hover:-translate-y-1 ${alertModal.type === "success" ? "bg-green-500 shadow-green-200 hover:bg-green-600" : "bg-red-500 shadow-red-200 hover:bg-red-600"}`}
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-900/60 backdrop-blur-md px-4">
          <div className="bg-white dark:bg-[#121212] rounded-[2rem] border dark:border-gray-800 p-8 text-center shadow-2xl animate-in zoom-in-95">
            <div className="w-20 h-20 mx-auto rounded-full bg-red-50 text-red-500 flex items-center justify-center text-4xl mb-6">
              ⚠️
            </div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">
              {confirmModal.title}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-8 leading-relaxed">
              {confirmModal.message}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() =>
                  setConfirmModal({ ...confirmModal, isOpen: false })
                }
                className="flex-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 py-3 rounded-xl font-bold hover:bg-gray-200 transition"
              >
                Kembali
              </button>
              <button
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal({ ...confirmModal, isOpen: false });
                }}
                className="flex-1 bg-red-500 text-white py-3 rounded-xl font-bold hover:bg-red-600 transition shadow-md shadow-red-200"
              >
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
