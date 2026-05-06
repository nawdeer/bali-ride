"use client";
import React, { useState } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function TripPlanner() {
  const [step, setStep] = useState(1);
  const [pref, setPref] = useState({
    basecamp: "",
    duration: "",
    style: "",
    companion: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [itinerary, setItinerary] = useState<any>(null);

  const handleNext = () => setStep(step + 1);
  const handleBack = () => setStep(step - 1);

  const generateTrip = async (finalPref: any) => {
    setStep(5); // Pindah ke layar loading
    setIsLoading(true);

    try {
      const res = await fetch("/api/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalPref),
      });

      const result = await res.json();

      if (result.success) {
        setItinerary(result.data);
        setStep(6); // Pindah ke layar Hasil
      } else {
        alert("Waduh, Bli Virtual sedang pusing. Coba lagi nanti ya!");
        setStep(4); // Kembalikan ke step terakhir jika error
      }
    } catch (error) {
      console.error("Gagal memanggil API", error);
      setStep(4);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Background utama yang mendukung Dark Mode
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-gray-900 pt-24 transition-colors duration-500">
      <Navbar />

      <div className="flex-1 w-full max-w-3xl mx-auto px-4 py-8 flex flex-col justify-center">
        {/* Card Container dengan Dark Mode */}
        <div className="w-full bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 md:p-12 min-h-[400px] transition-colors duration-500">
          {/* Progress Bar (4 Step Input) */}
          <div className="flex justify-between mb-12">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-2 flex-1 mx-1 rounded-full transition-colors duration-500 ${step >= i && step <= 4 ? "bg-[#D9534F]" : step > 4 ? "bg-[#D9534F]" : "bg-gray-200 dark:bg-gray-700"}`}
              />
            ))}
          </div>

          {/* STEP 1: BASECAMP */}
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
                Titik awal perjalanan?
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-8">
                Pilih area tempat Anda menginap agar rute lebih efisien.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  "Kuta / Legian",
                  "Canggu / Seminyak",
                  "Ubud & Sekitarnya",
                  "Uluwatu / Selatan",
                  "Sanur / Denpasar",
                ].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      setPref({ ...pref, basecamp: opt });
                      handleNext();
                    }}
                    className="p-4 text-left border border-gray-200 dark:border-gray-600 rounded-xl hover:border-[#D9534F] dark:hover:border-[#D9534F] hover:bg-orange-50 dark:hover:bg-gray-700 font-semibold text-gray-700 dark:text-gray-200 transition"
                  >
                    📍 {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: DURASI */}
          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <button
                onClick={handleBack}
                className="text-sm font-bold text-gray-400 hover:text-[#D9534F] mb-4 flex items-center transition"
              >
                ← Kembali
              </button>
              <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
                Berapa lama eksplor Bali?
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-8">
                AI akan membagi destinasi sesuai hari yang tersedia.
              </p>
              <div className="grid grid-cols-1 gap-4">
                {[
                  "1 Hari (One Day Trip)",
                  "2-3 Hari (Weekend Getaway)",
                  "4-7 Hari (Explore Bali)",
                ].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      setPref({ ...pref, duration: opt });
                      handleNext();
                    }}
                    className="p-4 text-left border border-gray-200 dark:border-gray-600 rounded-xl hover:border-[#D9534F] dark:hover:border-[#D9534F] hover:bg-orange-50 dark:hover:bg-gray-700 font-semibold text-gray-700 dark:text-gray-200 transition"
                  >
                    ⏱️ {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: VIBE / STYLE */}
          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <button
                onClick={handleBack}
                className="text-sm font-bold text-gray-400 hover:text-[#D9534F] mb-4 flex items-center transition"
              >
                ← Kembali
              </button>
              <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
                Vibe liburan yang dicari?
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-8">
                Pilih nuansa yang paling pas dengan *mood* Anda kali ini.
              </p>
              <div className="grid grid-cols-1 gap-4">
                {[
                  "Pantai & Beach Club 🏖️",
                  "Budaya & Alam Hijau 🌿",
                  "Hidden Gems & Petualangan 🗺️",
                  "Campur Aja Semua! 🎲",
                ].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      setPref({ ...pref, style: opt });
                      handleNext();
                    }}
                    className="p-4 text-left border border-gray-200 dark:border-gray-600 rounded-xl hover:border-[#D9534F] dark:hover:border-[#D9534F] hover:bg-orange-50 dark:hover:bg-gray-700 font-semibold text-gray-700 dark:text-gray-200 transition"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: COMPANION */}
          {step === 4 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <button
                onClick={handleBack}
                className="text-sm font-bold text-gray-400 hover:text-[#D9534F] mb-4 flex items-center transition"
              >
                ← Kembali
              </button>
              <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
                Pergi dengan siapa?
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-8">
                Agar kami bisa merekomendasikan tempat yang sesuai dengan
                rombongan.
              </p>
              <div className="grid grid-cols-1 gap-4">
                {[
                  "Solo Riding 🏍️",
                  "Berdua / Couple 👩‍❤️‍👨",
                  "Rombongan Teman 🙌",
                ].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      const finalPref = { ...pref, companion: opt };
                      setPref(finalPref);
                      generateTrip(finalPref);
                    }}
                    className="p-4 text-left border border-gray-200 dark:border-gray-600 rounded-xl hover:border-[#D9534F] dark:hover:border-[#D9534F] hover:bg-orange-50 dark:hover:bg-gray-700 font-semibold text-gray-700 dark:text-gray-200 transition"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: LOADING AI */}
          {step === 5 && isLoading && (
            <div className="text-center py-20 animate-in zoom-in duration-500">
              <div className="text-6xl mb-6 animate-bounce">🛵</div>
              <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
                Bli Virtual sedang meracik rute...
              </h2>
              <p className="text-gray-500 dark:text-gray-400">
                Menyusun itinerary dari {pref.basecamp} untuk {pref.companion}.
              </p>
            </div>
          )}

          {/* STEP 6: HASIL ITINERARY DARI AI */}
          {step === 6 && itinerary && (
            <div className="animate-in fade-in slide-in-from-bottom-5 duration-700">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                  ✓
                </div>
                <h2 className="text-3xl font-black text-gray-900 dark:text-white">
                  {itinerary.title}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 mt-2">
                  {itinerary.ai_message}
                </p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700/30 rounded-2xl p-6 shadow-inner mb-8">
                {itinerary.days.map((day: any) => (
                  <div key={day.day} className="mb-8 last:mb-0">
                    <h3 className="font-black text-[#D9534F] border-b border-gray-200 dark:border-gray-600 pb-2 mb-5">
                      HARI KE-{day.day}
                    </h3>
                    <div className="space-y-6">
                      {day.locations.map((loc: any, index: number) => (
                        <div key={index} className="flex gap-4">
                          <div className="w-1/4 text-xs font-bold text-gray-400 dark:text-gray-500 pt-1">
                            {loc.time}
                          </div>
                          <div className="w-3/4">
                            <h4 className="font-bold text-gray-900 dark:text-gray-100">
                              {loc.place}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                              {loc.activity}
                            </p>
                            <p className="text-[10px] text-blue-700 dark:text-blue-300 font-semibold bg-blue-50 dark:bg-blue-900/40 inline-block px-3 py-1.5 rounded-lg border border-blue-100 dark:border-blue-800">
                              🛵 {loc.motor_perk}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => {
                    setStep(1);
                    setPref({
                      basecamp: "",
                      duration: "",
                      style: "",
                      companion: "",
                    });
                  }}
                  className="w-full sm:w-1/3 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200 py-4 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                >
                  Buat Ulang
                </button>
                <button
                  onClick={() =>
                    (window.location.href = `/fleet?category=${itinerary.recommended_category_slug || "all"}`)
                  }
                  className="w-full sm:w-2/3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-4 rounded-xl font-bold hover:bg-gray-800 dark:hover:bg-gray-100 transition shadow-lg shadow-gray-200 dark:shadow-none"
                >
                  Lihat Motor & Pesan
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
