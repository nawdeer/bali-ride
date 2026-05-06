import React from "react";

export default function HowItWorks() {
  const steps = [
    {
      step: "01",
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"
          />
        </svg>
      ),
      title: "Pilih Armada",
      desc: "Eksplorasi koleksi motor premium kami dan tentukan tanggal sewa Anda.",
    },
    {
      step: "02",
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      title: "Digital e-KYC",
      desc: "Unggah foto identitas dan tanda tangan asli secara aman di sistem kami.",
    },
    {
      step: "03",
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z"
          />
        </svg>
      ),
      title: "Pembayaran",
      desc: "Selesaikan pembayaran via Transfer Bank atau QRIS dengan mudah.",
    },
    {
      step: "04",
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
          />
        </svg>
      ),
      title: "Motor Diantar",
      desc: "Tim kami akan mengantar motor dalam kondisi prima langsung ke lokasi Anda.",
    },
  ];

  return (
    // Background dibedakan (Abu-abu muda)
    <section className="py-24 bg-gray-50 dark:bg-[#121212] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-[10px] font-black text-[#D9534F] uppercase tracking-widest mb-3">
            Langkah Sederhana
          </h2>
          <h3 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
            Cara Sewa di BaliRide
          </h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Proses cepat, aman, dan 100% digital. Tanpa perlu tahan jaminan
            fisik.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
          <div className="hidden md:block absolute top-12 left-[10%] right-[10%] h-0.5 bg-gray-200 dark:bg-gray-800 z-0"></div>

          {steps.map((item, index) => (
            <div
              key={index}
              className="relative z-10 flex flex-col items-center text-center group"
            >
              <div className="w-24 h-24 bg-white dark:bg-[#1a1a1a] rounded-3xl border border-gray-100 dark:border-gray-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center justify-center text-[#D9534F] mb-6 group-hover:-translate-y-2 transition-transform duration-300 relative">
                {item.icon}
                <div className="absolute -top-3 -right-3 bg-gray-900 dark:bg-[#D9534F] text-white w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shadow-lg">
                  {item.step}
                </div>
              </div>
              <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                {item.title}
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
