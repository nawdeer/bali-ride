"use client";
import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AuthPage() {
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const router = useRouter();

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ show: true, message, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      3000,
    );
  };

  const validatePassword = (pass: string) => {
    if (pass.length < 8) return "Password minimal 8 karakter.";
    if (!/[A-Z]/.test(pass))
      return "Harus mengandung minimal 1 huruf besar (A-Z).";
    if (!/[a-z]/.test(pass))
      return "Harus mengandung minimal 1 huruf kecil (a-z).";
    if (!/[0-9]/.test(pass)) return "Harus mengandung minimal 1 angka (0-9).";
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(pass))
      return "Harus mengandung minimal 1 simbol (!@#$%).";
    return null;
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isLoginView) {
      const passwordError = validatePassword(password);
      if (passwordError) {
        showToast(passwordError, "error");
        return;
      }
    }

    setIsLoading(true);

    try {
      if (isLoginView) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        showToast("Login berhasil! Mengalihkan...", "success");
        setTimeout(() => router.push("/"), 1500);
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;

        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          await supabase.from("users_profile").insert({ id: user.id });
        }

        showToast("Akun berhasil dibuat! Silakan masuk.", "success");
        setEmail("");
        setPassword("");
        setShowPassword(false);
        setTimeout(() => setIsLoginView(true), 1000);
      }
    } catch (error: any) {
      showToast(error.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0a0a0a] transition-colors duration-300 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Ornamen Premium */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[#D9534F]/10 dark:bg-[#D9534F]/5 blur-3xl rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-orange-500/10 dark:bg-orange-500/5 blur-3xl rounded-full pointer-events-none"></div>

      <div className="w-full max-w-md bg-white dark:bg-[#121212] rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] dark:shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden relative z-10 transition-colors duration-300">
        {/* HEADER TAB */}
        <div className="flex relative border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-white/5 transition-colors">
          <button
            onClick={() => setIsLoginView(true)}
            className={`flex-1 py-5 text-xs font-black tracking-[0.2em] uppercase transition-colors duration-300 z-10 ${isLoginView ? "text-[#D9534F]" : "text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white"}`}
          >
            Masuk
          </button>
          <button
            onClick={() => setIsLoginView(false)}
            className={`flex-1 py-5 text-xs font-black tracking-[0.2em] uppercase transition-colors duration-300 z-10 ${!isLoginView ? "text-[#D9534F]" : "text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white"}`}
          >
            Daftar
          </button>
          {/* Garis Merah Bergerak */}
          <div
            className={`absolute bottom-0 h-[3px] bg-[#D9534F] w-1/2 transition-transform duration-500 ease-in-out`}
            style={{
              transform: isLoginView ? "translateX(0%)" : "translateX(100%)",
            }}
          ></div>
        </div>

        {/* CONTAINER FORM SLIDER */}
        <div className="relative w-full overflow-hidden">
          <div
            className="flex w-[200%] transition-transform duration-500 ease-in-out"
            style={{
              transform: isLoginView ? "translateX(0%)" : "translateX(-50%)",
            }}
          >
            {/* ================= FORM LOGIN ================= */}
            <div className="w-1/2 p-8 sm:p-10">
              <div className="mb-8">
                <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                  Selamat Datang Kembali!
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 font-medium">
                  Sewa armada premium BaliRide menanti Anda.
                </p>
              </div>
              <form onSubmit={handleAuth} className="space-y-5">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">
                    Alamat Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white dark:bg-[#1a1a1a] border-2 border-gray-200 dark:border-gray-800 px-4 py-3.5 rounded-2xl focus:border-[#D9534F] focus:ring-4 focus:ring-[#D9534F]/10 outline-none text-gray-900 dark:text-white font-semibold transition-all placeholder:text-gray-300 dark:placeholder:text-gray-600"
                    placeholder="nama@email.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-white dark:bg-[#1a1a1a] border-2 border-gray-200 dark:border-gray-800 pl-4 pr-12 py-3.5 rounded-2xl focus:border-[#D9534F] focus:ring-4 focus:ring-[#D9534F]/10 outline-none text-gray-900 dark:text-white font-semibold transition-all placeholder:text-gray-300 dark:placeholder:text-gray-600"
                      placeholder="Masukkan password Anda"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#D9534F] transition-colors focus:outline-none"
                    >
                      {showPassword ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                          className="w-5 h-5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                          />
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                          className="w-5 h-5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-4 rounded-2xl font-black text-sm tracking-wide hover:bg-gray-800 dark:hover:bg-gray-200 transition-all disabled:opacity-50 shadow-lg mt-4"
                >
                  {isLoading ? "MEMPROSES..." : "MASUK SEKARANG"}
                </button>
              </form>

              {/* Tambahan Teks Bantuan Pintasan */}
              <p className="text-center text-xs font-bold text-gray-500 dark:text-gray-400 mt-6">
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={() => setIsLoginView(false)}
                  className="text-[#D9534F] hover:underline"
                >
                  Daftar sekarang
                </button>
              </p>
            </div>

            {/* ================= FORM REGISTER ================= */}
            <div className="w-1/2 p-8 sm:p-10">
              <div className="mb-8">
                <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                  Buat Akun Baru
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 font-medium">
                  Hanya butuh beberapa detik saja.
                </p>
              </div>
              <form onSubmit={handleAuth} className="space-y-5">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">
                    Alamat Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white dark:bg-[#1a1a1a] border-2 border-gray-200 dark:border-gray-800 px-4 py-3.5 rounded-2xl focus:border-[#D9534F] focus:ring-4 focus:ring-[#D9534F]/10 outline-none text-gray-900 dark:text-white font-semibold transition-all placeholder:text-gray-300 dark:placeholder:text-gray-600"
                    placeholder="nama@email.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">
                    Password Baru
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-white dark:bg-[#1a1a1a] border-2 border-gray-200 dark:border-gray-800 pl-4 pr-12 py-3.5 rounded-2xl focus:border-[#D9534F] focus:ring-4 focus:ring-[#D9534F]/10 outline-none text-gray-900 dark:text-white font-semibold transition-all placeholder:text-gray-300 dark:placeholder:text-gray-600"
                      placeholder="Min. 8 karakter, 1 Huruf Besar & Simbol"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#D9534F] transition-colors focus:outline-none"
                    >
                      {showPassword ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                          className="w-5 h-5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                          />
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                          className="w-5 h-5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#D9534F] text-white py-4 rounded-2xl font-black text-sm tracking-wide hover:bg-[#C9302C] transition-all disabled:opacity-50 shadow-lg shadow-[#D9534F]/30 mt-4"
                >
                  {isLoading ? "MEMPROSES..." : "DAFTAR SEKARANG"}
                </button>
              </form>

              {/* Tambahan Teks Bantuan Pintasan */}
              <p className="text-center text-xs font-bold text-gray-500 dark:text-gray-400 mt-6">
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={() => setIsLoginView(true)}
                  className="text-[#D9534F] hover:underline"
                >
                  Masuk di sini
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* FOOTER KEMBALI */}
        <div className="pb-8 pt-4 text-center bg-white dark:bg-[#121212] transition-colors relative z-20">
          <Link
            href="/"
            className="inline-flex items-center text-xs font-bold text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4 mr-1"
            >
              <path
                fillRule="evenodd"
                d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z"
                clipRule="evenodd"
              />
            </svg>
            Kembali ke Beranda
          </Link>
        </div>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast.show && (
        <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-[100] animate-in slide-in-from-bottom-10 fade-in duration-300">
          <div
            className={`px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-sm ${toast.type === "success" ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900" : "bg-red-500 text-white"}`}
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
