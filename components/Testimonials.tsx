import React from "react";
import { supabase } from "@/lib/supabase";

export default async function Testimonials() {
  const { data: testimonials, error } = await supabase
    .from("bookings")
    .select(
      `
    rating, 
    review_text, 
    users_profile (
      full_name
    ), 
    vehicles (
      name, 
      category
    )
  `,
    )
    .eq("is_review_approved", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching testimonials:", error);
    return null;
  }

  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  return (
    // Background diubah menjadi sangat gelap secara permanen
    <div className="bg-gray-900 dark:bg-[#050505] py-16 sm:py-20 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-base font-black text-[#D9534F] tracking-widest uppercase">
            Testimoni Nyata
          </h2>
          <p className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
            Dipercaya oleh Ribuan Petualang.
          </p>
          <p className="mt-4 text-gray-400 font-medium">
            Jangan hanya percaya kata kami. Lihat apa yang dikatakan pelanggan
            tentang pengalaman premium bersama BaliRide.
          </p>
        </div>

        <div className="mt-16 mx-auto max-w-2xl lg:max-w-none">
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {testimonials.map((testi: any, index: number) => (
              <div
                key={index}
                // Card diubah warnanya menyesuaikan background gelap
                className="break-inside-avoid bg-gray-800 dark:bg-[#121212] border border-gray-700 dark:border-gray-800 rounded-[2rem] p-8 shadow-[0_10px_40px_rgb(0,0,0,0.2)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.3)] transition-all duration-300"
              >
                <div className="flex items-center gap-1 mb-4 text-yellow-400 text-lg">
                  {[...Array(5)].map((_, i) => (
                    <span key={i}>{i < testi.rating ? "★" : "☆"}</span>
                  ))}
                </div>

                <p className="text-gray-200 font-medium leading-relaxed italic mb-6">
                  "{testi.review_text}"
                </p>

                <div className="flex items-center gap-4 mt-auto border-t border-gray-700 dark:border-white/10 pt-4">
                  <div className="w-10 h-10 bg-[#D9534F] text-white rounded-full flex items-center justify-center font-bold shadow-md shrink-0">
                    {testi.users_profile?.full_name?.charAt(0) || "G"}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm leading-tight">
                      {testi.users_profile?.full_name || "Guest"}
                    </h4>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">
                      Menyewa {testi.vehicles?.name}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
