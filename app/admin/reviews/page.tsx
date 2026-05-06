"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminReviews() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  useEffect(() => {
    fetchReviews();
  }, []);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3000);
  };

  const fetchReviews = async () => {
    setIsLoading(true);
    // Join tabel bookings dengan users_profile dan vehicles untuk detail lengkap
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        *,
        users_profile (full_name),
        vehicles (name, category)
      `)
      .not("rating", "is", null)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
    } else if (data) {
      setReviews(data);
    }
    setIsLoading(false);
  };

  const toggleFeatured = async (bookingId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    const { error } = await supabase
      .from("bookings")
      .update({ is_review_approved: newStatus })
      .eq("id", bookingId);

    if (error) {
      showToast("Gagal mengubah status: " + error.message, "error");
    } else {
      showToast(newStatus ? "Ulasan ditampilkan di Landing Page!" : "Ulasan disembunyikan.", "success");
      // Update UI tanpa refresh penuh
      setReviews(reviews.map(r => r.id === bookingId ? { ...r, is_review_approved: newStatus } : r));
    }
  };

  return (
    <div className="animate-in fade-in duration-500 relative min-h-[80vh]">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900">Kurasi Ulasan</h1>
        <p className="text-gray-500 text-sm mt-1">
          Pilih ulasan terbaik untuk ditampilkan sebagai testimoni di halaman utama.
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-20 animate-pulse text-gray-400 font-bold">Memuat ulasan...</div>
      ) : reviews.length === 0 ? (
        <div className="py-20 bg-white rounded-[2rem] border-2 border-dashed border-gray-100 text-center">
          <p className="text-gray-400 font-bold">Belum ada ulasan yang masuk.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review) => (
            <div key={review.id} className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4 border-b border-gray-50 pb-4">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">
                      ID: {review.id.split("-")[0]} {/* Menampilkan sebagian ID */}
                    </p>
                    <h3 className="font-bold text-gray-900">{review.users_profile?.full_name || "Guest"}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-[#D9534F]">{review.vehicles?.category}</p>
                    <p className="text-xs font-semibold text-gray-600">{review.vehicles?.name}</p>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex text-yellow-400 text-lg mb-2">
                    {[...Array(5)].map((_, i) => (
                      <span key={i}>{i < review.rating ? "★" : "☆"}</span>
                    ))}
                  </div>
                  <p className="text-sm text-gray-700 italic">"{review.review_text}"</p>
                </div>
              </div>

              <button
                onClick={() => toggleFeatured(review.id, review.is_review_approved)}
                className={`w-full py-3 rounded-xl font-black text-xs tracking-wide transition-all shadow-md ${
                  review.is_review_approved
                    ? "bg-green-100 text-green-700 hover:bg-green-200"
                    : "bg-gray-900 text-white hover:bg-gray-800"
                }`}
              >
                {review.is_review_approved ? "✅ TAYANG DI LANDING PAGE" : "🌟 TAMPILKAN SEBAGAI TESTIMONI"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast.show && (
        <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-[100] animate-in slide-in-from-bottom-10 fade-in duration-300">
          <div className={`px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-sm ${toast.type === "success" ? "bg-gray-900 text-white" : "bg-red-500 text-white"}`}>
            <span className="text-xl">{toast.type === "success" ? "✅" : "⚠️"}</span>
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}