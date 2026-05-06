"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase"; // Pastikan path ini sesuai

export default function CTA() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Cek status login saat komponen dimuat
    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUser(session?.user || null);
    };
    checkUser();

    // Dengarkan perubahan status auth (jika tiba-tiba login/logout)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <section className="py-24 bg-white dark:bg-[#0a0a0a] transition-colors duration-300 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="bg-gray-900 dark:bg-[#121212] rounded-[3rem] p-10 md:p-16 text-center relative overflow-hidden border border-gray-800 shadow-2xl">
          {/* Aksen Background Decorative */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-[#D9534F] rounded-full blur-[100px] opacity-20 dark:opacity-10 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-blue-500 rounded-full blur-[100px] opacity-20 dark:opacity-10 pointer-events-none"></div>

          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-black text-white mb-6 leading-tight">
              Siap Memulai <span className="text-[#D9534F]">Petualangan</span>{" "}
              di Bali?
            </h2>
            <p className="text-gray-400 text-sm md:text-base max-w-2xl mx-auto mb-10">
              Bergabunglah dengan ratusan penjelajah lainnya. Sewa motor premium
              Anda sekarang dan rasakan pengalaman berkendara tanpa batas.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/fleet">
                <button className="w-full sm:w-auto bg-[#D9534F] hover:bg-[#C9302C] text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-all shadow-[0_0_30px_rgba(217,83,79,0.3)] hover:shadow-[0_0_50px_rgba(217,83,79,0.5)] hover:-translate-y-1">
                  Pesan Sekarang
                </button>
              </Link>

              {/* Logika: Tombol Daftar Akun HANYA muncul jika user bernilai null (belum login) */}
              {!user && (
                <Link href="/login">
                  <button className="w-full sm:w-auto bg-gray-800 hover:bg-gray-700 text-white border border-gray-700 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-all">
                    Daftar Akun
                  </button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
