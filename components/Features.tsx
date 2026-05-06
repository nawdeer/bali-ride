import React from "react";

const Features = () => {
  const features = [
    {
      title: "Antar-Jemput Gratis",
      desc: "Layanan antar langsung ke hotel atau bandara dengan tracking real-time.",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-7 h-7"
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
    },
    {
      title: "Harga Transparan",
      desc: "Tidak ada biaya tersembunyi. Harga sistem otomatis menyesuaikan durasi.",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-7 h-7"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
          />
        </svg>
      ),
    },
    {
      title: "Armada Terawat",
      desc: "Unit terbaru dengan inspeksi rutin untuk kenyamanan dan keamanan Anda.",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-7 h-7"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z"
          />
        </svg>
      ),
    },
  ];

  return (
    // Background dibuat super clean (putih bersih/hitam pekat)
    <section className="pt-16 pb-24 bg-white dark:bg-[#0a0a0a] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-[#D9534F] text-xs font-black tracking-widest uppercase mb-3">
            Kenapa BaliRide?
          </h2>
          <h3 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
            Standar Baru Penyewaan Motor.
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {features.map((f, i) => (
            <div
              key={i}
              // Garis border dipertajam, shadow dibuat lebih fokus dan tidak berlebihan
              className={`bg-white dark:bg-[#121212] rounded-[2rem] p-8 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-[0_15px_30px_rgb(0,0,0,0.06)] dark:hover:shadow-[0_15px_30px_rgba(255,255,255,0.02)] transition-all duration-500 group ${
                i === 1 ? "md:translate-y-8" : "" // Layout asimetris tetap dipertahankan
              }`}
            >
              {/* Icon diredupkan sedikit ketebalannya (strokeWidth 1.5) agar terlihat lebih elegan */}
              <div className="w-14 h-14 bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white border border-gray-100 dark:border-gray-800 rounded-2xl flex items-center justify-center mb-6 group-hover:-translate-y-1 transition-transform duration-500">
                {f.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white transition-colors">
                {f.title}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed transition-colors">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
