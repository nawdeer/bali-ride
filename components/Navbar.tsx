"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { supabase } from "../lib/supabase";

const Navbar = () => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<{
    loyalty_level: string;
    loyalty_points: number;
  } | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const router = useRouter();
  const pathname = usePathname();

  const { theme, setTheme, systemTheme } = useTheme();
  const currentTheme = theme === "system" ? systemTheme : theme;
  const [mounted, setMounted] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Our Fleet", path: "/fleet" },
    { name: "Trip Planner", path: "/planner" },
    { name: "Packages", path: "/packages" },
  ];

  useEffect(() => {
    setMounted(true);

    const fetchUserData = async (currentUser: any) => {
      setUser(currentUser);
      if (currentUser) {
        const { data } = await supabase
          .from("users_profile")
          .select("loyalty_level, loyalty_points")
          .eq("id", currentUser.id)
          .single();

        if (data) setProfile(data);
      } else {
        setProfile(null);
      }
    };

    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      await fetchUserData(session?.user || null);
      setIsCheckingAuth(false);
    };
    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      fetchUserData(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    await supabase.auth.signOut();
    router.push("/");
  };

  // PERHATIKAN STRUKTUR DI SINI: return harus di awal, baru diikuti <>
  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 bg-white/90 dark:bg-[#0a0a0a]/90 backdrop-blur-md shadow-sm dark:shadow-gray-900/50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 py-2 sm:py-3 flex flex-col sm:flex-row items-center justify-between">
          <div className="flex-1 flex justify-start mb-3 sm:mb-0 hover:opacity-80 transition cursor-pointer">
            <Link href="/">
              <img
                src="/logo.png"
                alt="BaliRide Logo"
                className="h-14 sm:h-16 w-auto object-contain transition-all dark:drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]"
              />
            </Link>
          </div>

          <ul className="flex flex-wrap justify-center space-x-6 text-sm font-medium shrink-0">
            {navLinks.map((link) => {
              const isActive = pathname === link.path;
              return (
                <li key={link.name}>
                  <Link
                    href={link.path}
                    className={`pb-1.5 transition-all duration-300 ${
                      isActive
                        ? "text-[#D9534F] border-b-2 border-[#D9534F] font-bold"
                        : "text-gray-600 dark:text-gray-300 hover:text-[#D9534F] dark:hover:text-[#D9534F]"
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex-1 flex justify-end items-center space-x-4 mt-2 sm:mt-0 hidden sm:flex">
            {mounted && (
              <button
                onClick={() =>
                  setTheme(currentTheme === "dark" ? "light" : "dark")
                }
                className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors mr-2"
                aria-label="Toggle Dark Mode"
              >
                {currentTheme === "dark" ? "☀️" : "🌙"}
              </button>
            )}

            {isCheckingAuth ? (
              // Tampilkan Skeleton halus saat sedang mengecek login
              <div className="flex space-x-3 items-center mt-2 sm:mt-0">
                <div className="w-16 h-9 bg-gray-200 dark:bg-gray-800 rounded-md animate-pulse"></div>
                <div className="w-20 h-9 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse"></div>
              </div>
            ) : user ? (
              <div className="flex items-center space-x-4">
                {/* Tombol Profil (Hanya Icon) */}
                <Link
                  href="/profile"
                  title="Profil Saya"
                  className={`p-2.5 rounded-full transition-all duration-300 flex items-center justify-center ${
                    pathname === "/profile"
                      ? "bg-[#D9534F] text-white shadow-md shadow-red-500/20" // Warna Aktif
                      : "text-gray-400 hover:text-[#D9534F] dark:hover:text-[#D9534F] hover:bg-red-50 dark:hover:bg-[#D9534F]/10"
                  }`}
                >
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
                      d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                    />
                  </svg>
                </Link>

                <Link
                  href="/orders"
                  className={`text-sm font-bold transition-all duration-300 pb-1.5 ${
                    pathname === "/orders"
                      ? "text-[#D9534F] border-b-2 border-[#D9534F]" // Garis Bawah Merah Aktif
                      : "text-gray-700 dark:text-gray-300 hover:text-[#D9534F] dark:hover:text-[#D9534F]"
                  }`}
                >
                  My Orders
                </Link>

                <button
                  onClick={() => setShowLogoutModal(true)}
                  title="Keluar"
                  className="p-2.5 text-gray-400 hover:text-[#D9534F] dark:hover:text-[#D9534F] hover:bg-red-50 dark:hover:bg-[#D9534F]/10 rounded-full transition-all duration-300 flex items-center justify-center group"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-5 h-5 group-hover:translate-x-0.5 transition-transform"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                    />
                  </svg>
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-[#D9534F] dark:hover:text-[#D9534F] transition px-4 py-2"
                >
                  Log in
                </Link>
                <Link
                  href="/login?tab=register"
                  className="text-sm font-bold bg-[#D9534F] text-white px-5 py-2 rounded-full hover:bg-[#C9302C] shadow-md transition transform hover:-translate-y-0.5 inline-block"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* MODAL BERADA DI LUAR TAG <nav> TETAPI DI DALAM TAG <> */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-gray-900/60 dark:bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#121212] rounded-[2rem] p-8 max-w-sm w-full shadow-2xl border border-gray-100 dark:border-gray-800 animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-red-50 dark:bg-[#D9534F]/10 text-[#D9534F] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-8 h-8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                />
              </svg>
            </div>

            <h3 className="text-xl font-black text-center text-gray-900 dark:text-white mb-2">
              Konfirmasi Keluar
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm text-center mb-8 font-medium leading-relaxed">
              Apakah Anda yakin ingin keluar? Anda harus login kembali untuk
              menyewa armada premium kami.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 py-3.5 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                Batal
              </button>
              <button
                onClick={confirmLogout}
                className="flex-1 bg-[#D9534F] text-white py-3.5 rounded-xl font-bold hover:bg-[#C9302C] transition-colors shadow-lg shadow-[#D9534F]/20 text-sm"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
