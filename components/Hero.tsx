import React from "react";
import Link from "next/link";

const Hero = () => {
  return (
    <header
      className="relative w-full h-[90vh] flex items-center justify-center bg-fixed bg-center bg-cover"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=2038&auto=format&fit=crop')",
      }}
    >
      {/* Overlay dengan Gradien agar lebih elegan */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/90"></div>

      <div className="relative z-10 text-center px-4 flex flex-col items-center mt-[-5vh]">
        <span className="text-[#D9534F] font-black tracking-[0.3em] uppercase text-xs md:text-sm mb-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
          Premium Scooter Rental
        </span>
        <h1 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tight drop-shadow-2xl animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
          Jelajahi Bali <br className="hidden md:block" /> Tanpa Batas.
        </h1>
        <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl drop-shadow-md font-medium animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
          Sewa motor premium dengan layanan antar-jemput, harga transparan, dan
          rekomendasi perjalanan pintar.
        </p>
        <Link href="/fleet">
        <button className="bg-[#D9534F] hover:bg-[#C9302C] text-white text-sm uppercase tracking-widest font-black py-4 px-10 rounded-full shadow-[0_0_40px_rgba(217,83,79,0.4)] hover:shadow-[0_0_60px_rgba(217,83,79,0.6)] transform hover:-translate-y-1 transition-all duration-300 animate-in fade-in zoom-in-95 duration-700 delay-300">
          Pesan Sekarang
        </button>
        </Link>
      </div>
    </header>
  );
};

export default Hero;
