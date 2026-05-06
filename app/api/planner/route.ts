import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// 1. Inisialisasi Gemini menggunakan API Key dari .env
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { basecamp, duration, style, companion } = body;

    if (!process.env.GEMINI_API_KEY) {
      console.error("GEMINI_API_KEY belum dipasang di .env.local!");
      return NextResponse.json(
        { success: false, message: "Konfigurasi server bermasalah." },
        { status: 500 },
      );
    }

    // 2. KITA GUNAKAN MODEL TERBARU DARI DAFTAR TERMINAL ANDA! 🚀
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    // 3. PROMPT ENGINEERING (Intruksi Rahasia)
    const prompt = `
    Kamu adalah "Bli Virtual", asisten perjalanan lokal Bali dari rental motor BaliRide.
    Tugasmu: Membuat itinerary liburan di Bali menggunakan SEPEDA MOTOR.
    
    Data Pelanggan:
    - Basecamp/Menginap di: ${basecamp}
    - Durasi: ${duration}
    - Gaya Liburan: ${style}
    - Pergi Bersama: ${companion}

    ATURAN KETAT:
    1. Rute HARUS logis untuk naik motor dari ${basecamp}. Jangan merekomendasikan rute dari Kuta ke Amed lalu balik lagi dalam 1 hari.
    2. Sesuaikan jumlah hari dalam itinerary. Jika "1 Hari" = buat 1 hari, "2-3 Hari" = buat 3 hari, "4-7 Hari" = buat 5 hari.
    3. Pilih kategori motor di 'recommended_category_slug' HANYA dari pilihan ini: "premium", "standard", "budget", atau "trail".
    4. Selalu puji kenyamanan atau keunggulan naik motor dalam 'motor_perk' (misal: bebas macet, bagasi luas, kuat nanjak).
    5. JAWABANMU HARUS 100% FORMAT JSON MURNI. Jangan tambahkan kata pengantar seperti "Tentu," atau "Berikut adalah...".

    FORMAT JSON YANG WAJIB DITIRU:
    {
      "title": "Judul Rute Singkat & Menarik",
      "ai_message": "Sapaan hangat dari Bli Virtual.",
      "recommended_category_slug": "premium",
      "days": [
        {
          "day": 1,
          "locations": [
            {
              "time": "08:00 - 10:00",
              "place": "Nama Tempat Asli di Bali",
              "activity": "Deskripsi aktivitas ngapain aja.",
              "motor_perk": "Alasan kenapa naik motor seru di sini."
            }
          ]
        }
      ]
    }
    `;

    // 4. Panggil Gemini
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // 5. FILTERING TEXT KE JSON
    const cleanedText = responseText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();
    const itineraryData = JSON.parse(cleanedText);

    // 6. Kirim hasilnya ke Frontend
    return NextResponse.json({ success: true, data: itineraryData });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Waduh, Bli Virtual sedang pusing. Coba sebentar lagi!",
      },
      { status: 500 },
    );
  }
}
