"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminKYC() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [selectedID, setSelectedID] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // State untuk Custom Pop-up (Toast)
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  useEffect(() => {
    fetchPendingKYC();
  }, []);

  const fetchPendingKYC = async () => {
    setIsLoading(true);
    // Mengambil user yang sudah upload KTP & TTD tapi belum diverifikasi
    const { data } = await supabase
      .from("users_profile")
      .select("*")
      .not("kyc_file_path", "is", null)
      .eq("is_kyc_verified", false);

    if (data) setProfiles(data);
    setIsLoading(false);
  };

  // Fungsi untuk memanggil custom pop-up selama 3 detik
  const showToast = (message: string, type: "success" | "error") => {
    setToast({ show: true, message, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      3000,
    );
  };

  // Komponen baru untuk memuat gambar privat menggunakan Signed URL
  const SecureImage = ({
    bucket,
    path,
    className,
    alt,
    onClick,
  }: {
    bucket: string;
    path: string;
    className?: string;
    alt?: string;
    onClick?: (url: string) => void;
  }) => {
    const [secureUrl, setSecureUrl] = useState<string>("");

    useEffect(() => {
      if (!path) return;
      const fetchUrl = async () => {
        // Meminta URL sementara yang valid selama 60 menit (3600 detik)
        const { data } = await supabase.storage
          .from(bucket)
          .createSignedUrl(path, 3600);
        if (data) setSecureUrl(data.signedUrl);
      };
      fetchUrl();
    }, [bucket, path]);

    if (!secureUrl) {
      return (
        <div
          className={`animate-pulse bg-gray-200 flex items-center justify-center text-[10px] text-gray-400 font-bold ${className}`}
        >
          Memuat...
        </div>
      );
    }

    return (
      <img
        src={secureUrl}
        alt={alt}
        className={className}
        onClick={() => onClick && onClick(secureUrl)}
      />
    );
  };

  const handleVerify = async (userId: string, status: boolean) => {
    const updateData = status
      ? { is_kyc_verified: true, is_kyc_rejected: false } // Jika diterima, reset status tolak
      : {
          is_kyc_verified: false,
          kyc_file_path: null,
          signature_file_path: null,
          is_kyc_rejected: true,
        }; // Jika ditolak, tandai is_kyc_rejected: true

    const { error } = await supabase
      .from("users_profile")
      .update(updateData)
      .eq("id", userId);

    if (!error) {
      showToast(
        status
          ? "User Berhasil Diverifikasi!"
          : "Verifikasi Ditolak. File dikosongkan untuk diunggah ulang.",
        status ? "success" : "error",
      );
      fetchPendingKYC();
    } else {
      showToast("Gagal memproses verifikasi: " + error.message, "error");
    }
  };

  return (
    <div className="animate-in fade-in duration-500 relative min-h-[80vh]">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900">Verifikasi KYC</h1>
        <p className="text-gray-500 text-sm">
          Review dokumen KTP dan Tanda Tangan asli pelanggan BaliRide.
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-20 animate-pulse text-gray-400 font-bold">
          Memuat dokumen...
        </div>
      ) : profiles.length === 0 ? (
        <div className="py-20 bg-white rounded-[2rem] border-2 border-dashed border-gray-100 text-center">
          <p className="text-gray-400 font-bold">
            Semua dokumen sudah diproses. Mantap!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {profiles.map((user) => (
            <div
              key={user.id}
              className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-gray-100 flex flex-col"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-gray-900 text-white rounded-2xl flex items-center justify-center text-lg shadow-lg shrink-0">
                  👤
                </div>
                <div className="truncate">
                  <h3 className="font-bold text-gray-900 leading-none truncate">
                    {user.full_name || "No Name"}
                  </h3>
                  <p className="text-[10px] text-[#D9534F] font-black uppercase tracking-widest mt-1">
                    Menunggu Review
                  </p>
                </div>
              </div>

              {/* Area 2 Gambar (KTP & TTD) */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {/* Gambar 1: KTP */}
                <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden cursor-pointer border-2 border-gray-50 hover:border-[#D9534F] transition-all group relative shadow-sm">
                  <SecureImage
                    bucket="kyc_documents"
                    path={user.kyc_file_path}
                    className="w-full h-full object-cover transition duration-500 group-hover:scale-110"
                    alt="KTP User"
                    onClick={(url) => setSelectedID(url)}
                  />
                  {/* Tambahkan pointer-events-none agar klik bisa tembus ke gambar di bawahnya */}
                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <span className="text-2xl mb-1">🔍</span>
                    <span className="bg-white text-gray-900 px-3 py-1 rounded-lg font-bold text-[10px] shadow-xl uppercase tracking-wider">
                      Cek KTP
                    </span>
                  </div>
                </div>

                {/* Gambar 2: Tanda Tangan */}
                <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden cursor-pointer border-2 border-gray-50 hover:border-[#D9534F] transition-all group relative shadow-sm">
                  <SecureImage
                    bucket="signatures"
                    path={user.signature_file_path}
                    className="w-full h-full object-cover transition duration-500 group-hover:scale-110 bg-white"
                    alt="Tanda Tangan User"
                    onClick={(url) => setSelectedID(url)}
                  />
                  {/* Tambahkan pointer-events-none agar klik bisa tembus ke gambar di bawahnya */}
                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <span className="text-2xl mb-1">✍️</span>
                    <span className="bg-white text-gray-900 px-3 py-1 rounded-lg font-bold text-[10px] shadow-xl uppercase tracking-wider">
                      Cek TTD
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-auto">
                <button
                  onClick={() => handleVerify(user.id, true)}
                  className="flex-1 bg-gray-900 text-white py-4 rounded-2xl font-bold text-xs hover:bg-gray-800 transition shadow-lg shadow-gray-200"
                >
                  Terima
                </button>
                <button
                  onClick={() => handleVerify(user.id, false)}
                  className="flex-1 bg-red-50 text-red-500 py-4 rounded-2xl font-bold text-xs hover:bg-red-100 transition"
                >
                  Tolak
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Zoom Gambar */}
      {selectedID && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/95 backdrop-blur-md p-4 animate-in fade-in duration-300"
          onClick={() => setSelectedID(null)}
        >
          <div className="relative max-w-5xl w-full flex flex-col items-center">
            <img
              src={selectedID}
              className="max-h-[85vh] w-auto rounded-[2rem] shadow-2xl border-4 border-white/10 object-contain bg-white"
              alt="Zoom Dokumen"
            />
            <p className="text-white text-center mt-4 font-bold text-sm bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm">
              Klik di mana saja untuk menutup
            </p>
          </div>
        </div>
      )}

      {/* CUSTOM POP-UP (TOAST) */}
      {toast.show && (
        <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-[100] animate-in slide-in-from-bottom-10 fade-in duration-300">
          <div
            className={`px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-sm ${toast.type === "success" ? "bg-gray-900 text-white" : "bg-red-500 text-white"}`}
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
