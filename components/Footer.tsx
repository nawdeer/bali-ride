"use client";
import React from "react";
import Link from "next/link";

const teamMembers = [
  { name: "Muhammad Ridwan", nim: "230535609846" },
  { name: "Christian Hamonangan Lumbangaol", nim: "230535608110" },
  { name: "Prita Aulia Pratama", nim: "240535601050" },
];

const Footer = () => {
  // Masukkan ke dalam sini!
  const [activeModal, setActiveModal] = React.useState<string | null>(null);
  const closeModal = () => setActiveModal(null);

  // Komponen reusable untuk Modal Scroll-up yang Pro
  const Modal = ({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white dark:bg-[#121212] w-full max-w-2xl max-h-[80vh] rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-gray-800 flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">
            {title}
          </h3>
          <button
            onClick={() => setActiveModal(null)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors text-gray-500"
          >
            ✕
          </button>
        </div>
        <div className="p-8 overflow-y-auto custom-scrollbar text-gray-600 dark:text-gray-400">
          {children}
        </div>
      </div>
    </div>
  );

  return (
    <footer className="bg-white dark:bg-[#080808] pt-16 pb-10 border-t border-gray-200 dark:border-gray-800 relative shadow-[0_-10px_40px_rgba(0,0,0,0.02)] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
          {/* Bagian Kiri: Brand - UI Enhanced & Professional */}
          {/* Ubah sm:items-start menjadi sm:items-center agar teks sejajar tengah dengan logo */}
          <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8 text-center sm:text-left">
            {/* Logo area tetap sama */}
            <div className="shrink-0 relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-red-500 to-orange-500 rounded-full blur opacity-0 dark:opacity-10 dark:group-hover:opacity-20 transition duration-500"></div>
              <img
                src="/logo.png"
                alt="BaliRide Logo"
                className="relative h-24 sm:h-28 w-auto object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] dark:drop-shadow-[0_0_20px_rgba(255,255,255,0.15)] transition-transform duration-500 hover:scale-105"
              />
            </div>

            {/* Deskripsi - Garis vertikal dipertegas warnanya */}
            <div className="max-w-sm">
              <p className="text-gray-900 dark:text-white font-bold text-xl mb-1 tracking-tight transition-colors">
                Premium Scooter Rental.
              </p>
              <p className="text-gray-500 dark:text-gray-400 font-medium text-sm leading-relaxed transition-colors border-l-0 sm:border-l-2 border-gray-300 dark:border-gray-700 sm:pl-5">
                Platform penyewaan skuter premium pertama di Bali. Menghadirkan
                kenyamanan, keamanan, dan gaya dalam setiap perjalanan Anda.
              </p>
            </div>
          </div>

          {/* Bagian Kanan: Link Navigation */}
          <div className="flex flex-col md:flex-row md:justify-end gap-8 md:gap-16">
            <div>
              <h4 className="text-[10px] font-black text-gray-400 dark:text-gray-600 uppercase tracking-widest mb-4 transition-colors">
                Perusahaan
              </h4>
              <ul className="space-y-3 text-sm font-bold text-gray-600 dark:text-gray-300">
                <li
                  onClick={() => setActiveModal("about")}
                  className="hover:text-[#D9534F] transition-colors cursor-pointer"
                >
                  Tentang Kami
                </li>
                <li>
                  <Link
                    href="/fleet"
                    className="hover:text-[#D9534F] transition-colors"
                  >
                    Armada Kami
                  </Link>
                </li>
                <li
                  onClick={() => setActiveModal("terms")}
                  className="hover:text-[#D9534F] transition-colors cursor-pointer"
                >
                  Syarat & Ketentuan
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-[10px] font-black text-gray-400 dark:text-gray-600 uppercase tracking-widest mb-4 transition-colors">
                Bantuan
              </h4>
              <ul className="space-y-3 text-sm font-bold text-gray-600 dark:text-gray-300">
                <li
                  onClick={() => setActiveModal("faq")}
                  className="hover:text-[#D9534F] transition-colors cursor-pointer"
                >
                  Pusat Bantuan (FAQ)
                </li>
                <li
                  onClick={() => setActiveModal("legal")}
                  className="hover:text-[#D9534F] transition-colors cursor-pointer"
                >
                  Perjanjian Digital
                </li>
                <li>
                  <a
                    href="https://wa.me/6281336280648"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#D9534F] transition-colors"
                  >
                    Hubungi WhatsApp
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-100 dark:border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4 transition-colors">
          <p className="text-xs font-bold text-gray-400 dark:text-gray-500">
            © 2026 BaliRide Premium Platform. All rights reserved.
          </p>
          <div className="flex gap-6 text-gray-400 dark:text-gray-600 font-bold text-[10px] tracking-widest uppercase">
            <a
              href="https://instagram.com/naw_deer"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D9534F] transition-colors"
            >
              Instagram
            </a>
            <a
              href="https://twitter.com/naw_deer"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D9534F] transition-colors"
            >
              Twitter
            </a>
          </div>
        </div>
      </div>

      {/* Tombol Rahasia Admin (Agak Tersembunyi) */}
      <div className="absolute bottom-4 right-4">
        <Link href="/admin">
          <button
            title="Admin Access"
            className="opacity-5 hover:opacity-100 transition-opacity duration-500 p-2 flex items-center justify-center grayscale hover:grayscale-0"
          >
            {/* Anda bisa menggunakan logo perusahaan atau ikon roda gigi */}
            <img
              src="/logo.png"
              alt="Admin"
              className="w-6 h-6 object-contain"
            />
          </button>
        </Link>
      </div>

      {activeModal === "about" && (
        <Modal title="Kelompok 7 - Kewirausahaan">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 py-2">
            {teamMembers.map((member, index) => (
              <div key={index} className="text-center group">
                {/* Ukuran w-28 (112px) adalah ukuran paling ideal untuk foto profil di modal */}
                <div className="w-28 h-28 mx-auto rounded-full bg-gradient-to-br from-gray-50 to-gray-100 dark:from-white/5 dark:to-white/10 mb-4 border border-gray-100 dark:border-white/5 group-hover:border-[#D9534F] transition-all duration-500 shadow-sm flex items-center justify-center relative overflow-hidden">
                  <span className="text-4xl opacity-50 group-hover:opacity-100 transition-opacity">
                    👤
                  </span>
                  <div className="absolute inset-0 bg-[#D9534F]/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>

                {/* Nama text-lg (18px) - Bold tapi tidak terlalu masif */}
                <p className="font-bold text-lg text-gray-900 dark:text-white leading-snug mb-1 group-hover:text-[#D9534F] transition-colors">
                  {member.name}
                </p>
                {/* NIM text-[11px] - Kecil, rapi, dan elegan */}
                <p className="text-[11px] font-mono tracking-widest text-gray-400 dark:text-gray-500 uppercase">
                  NIM. {member.nim}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 text-center">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 italic leading-relaxed">
              "Inovasi mobilitas premium untuk masa depan pariwisata Bali."
            </p>
          </div>
        </Modal>
      )}


      {activeModal === "terms" && (
        <Modal title="Syarat & Ketentuan Layanan">
          <div className="space-y-6 text-sm leading-relaxed">
            <section>
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                1. Kualifikasi Penyewa
              </h4>
              <p>
                Penyewa wajib memiliki usia minimal 18 tahun dan memegang Surat
                Izin Mengemudi (SIM C) yang sah dan masih berlaku. Warga Negara
                Asing wajib menunjukkan Surat Izin Mengemudi Internasional.
              </p>
            </section>
            <section>
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                2. Batasan Wilayah Operasional
              </h4>
              <p>
                Unit kendaraan BaliRide hanya diizinkan untuk digunakan di dalam
                wilayah daratan Pulau Bali. Penggunaan unit keluar pulau tanpa
                persetujuan tertulis akan dianggap sebagai tindakan pencurian
                dan akan diproses secara hukum.
              </p>
            </section>
            <section>
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                3. Kerusakan & Tanggung Jawab
              </h4>
              <p>
                Penyewa bertanggung jawab penuh atas segala kerusakan,
                kehilangan unit, atau pelanggaran lalu lintas selama masa sewa.
                BaliRide tidak bertanggung jawab atas cedera pribadi atau
                kerugian materiil pihak ketiga yang disebabkan oleh kelalaian
                penyewa.
              </p>
            </section>
            <section>
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                4. Kebijakan Bahan Bakar & Keterlambatan
              </h4>
              <p>
                Unit harus dikembalikan dengan level bahan bakar yang sama saat
                penyerahan. Keterlambatan pengembalian lebih dari 60 menit akan
                dikenakan biaya denda per jam sesuai ketentuan yang berlaku.
              </p>
            </section>
          </div>
        </Modal>
      )}

      {activeModal === "faq" && (
        <Modal title="Pusat Bantuan (FAQ)">
          <div className="space-y-6">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-4">
              <p className="font-bold text-gray-900 dark:text-white mb-1">
                Bagaimana cara memverifikasi akun?
              </p>
              <p className="text-sm">
                Anda cukup mengunggah foto KTP/Paspor dan tanda tangan asli di
                menu profil. Tim kami akan melakukan review dalam maksimal 1x24
                jam.
              </p>
            </div>
            <div className="border-b border-gray-100 dark:border-gray-800 pb-4">
              <p className="font-bold text-gray-900 dark:text-white mb-1">
                Apakah ada jaminan yang harus ditinggalkan?
              </p>
              <p className="text-sm">
                Sebagai ganti jaminan fisik, kami menggunakan sistem skor
                loyalitas dan verifikasi e-KYC yang ketat untuk keamanan
                bersama.
              </p>
            </div>
            <div className="pb-4">
              <p className="font-bold text-gray-900 dark:text-white mb-1">
                Apakah bisa melakukan pembatalan sewa?
              </p>
              <p className="text-sm">
                Pembatalan dapat dilakukan melalui WhatsApp admin minimal 12 jam
                sebelum waktu sewa dimulai untuk mendapatkan refund penuh.
              </p>
            </div>
          </div>
        </Modal>
      )}

      {activeModal === "legal" && (
        <Modal title="Perjanjian Digital & Privasi">
          <div className="space-y-6 text-sm">
            <p className="italic text-[#D9534F] font-medium">
              Terakhir diperbarui: Mei 2026
            </p>
            <section>
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                Perlindungan Data e-KYC
              </h4>
              <p>
                Seluruh dokumen identitas (KTP/Paspor) dan data tanda tangan
                yang Anda unggah disimpan menggunakan enkripsi tingkat tinggi
                pada server aman. Data ini hanya digunakan untuk validasi profil
                dan tidak akan diberikan kepada pihak ketiga tanpa izin
                pengguna.
              </p>
            </section>
            <section>
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                Legalitas Tanda Tangan
              </h4>
              <p>
                Dengan mengunggah foto tanda tangan asli, Anda setuju bahwa
                tanda tangan tersebut memiliki kekuatan hukum yang sama dengan
                tanda tangan basah dalam setiap kontrak penyewaan yang dilakukan
                melalui platform BaliRide.
              </p>
            </section>
            <section>
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                Penyelesaian Sengketa
              </h4>
              <p>
                Segala bentuk perselisihan yang timbul akan diupayakan
                penyelesaiannya secara kekeluargaan terlebih dahulu sebelum
                menempuh jalur hukum di wilayah hukum Pengadilan Negeri
                Denpasar.
              </p>
            </section>
          </div>
        </Modal>
      )}
    </footer>
  );
};

export default Footer;
