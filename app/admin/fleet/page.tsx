"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminFleet() {
  const [fleet, setFleet] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // Definisi isLoading yang sebelumnya hilang

  const [formData, setFormData] = useState({
    id: "",
    name: "",
    category: "Standard Matic",
    daily_rate: "" as any, // Menggunakan string kosong untuk menghindari error NaN pada input
    image_url: "",
    total_stock: 1 as any, // Default 1 unit
    rating: 5.0 as any, // Default bintang 5
  });

  useEffect(() => {
    fetchFleet();
  }, []);

  const fetchFleet = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("vehicles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setFleet(data || []);
    } catch (error: any) {
      console.error("Gagal mengambil data armada:", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${fileName}`; // Simpan di root bucket 'vehicles'

      const { error: uploadError } = await supabase.storage
        .from("vehicles")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Ambil URL Publik secara eksplisit
      const { data } = supabase.storage.from("vehicles").getPublicUrl(filePath);

      setFormData({ ...formData, image_url: data.publicUrl });
    } catch (error: any) {
      alert("Gagal upload: " + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: formData.name,
      category: formData.category,
      daily_rate: parseInt(formData.daily_rate.toString()) || 0,
      image_url: formData.image_url,
      total_stock: parseInt(formData.total_stock?.toString()) || 1,
      rating: parseFloat(formData.rating?.toString()) || 5.0,
    };

    let error;
    if (formData.id) {
      const { error: updateError } = await supabase
        .from("vehicles")
        .update(payload)
        .eq("id", formData.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase
        .from("vehicles")
        .insert(payload);
      error = insertError;
    }

    if (!error) {
      setIsModalOpen(false);
      setFormData({
        id: "",
        name: "",
        category: "Standard Matic",
        daily_rate: "",
        image_url: "",
        total_stock: 1, 
        rating: 5.0, 
      });
      fetchFleet();
    }
  };

  const deleteVehicle = async (id: string) => {
    if (confirm("Hapus armada ini?")) {
      await supabase.from("vehicles").delete().eq("id", id);
      fetchFleet();
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900">
            Manajemen Armada
          </h1>
          <p className="text-gray-500 text-sm">
            Tambah atau sesuaikan koleksi kendaraan BaliRide.
          </p>
        </div>
        <button
          onClick={() => {
            setFormData({
              id: "",
              name: "",
              category: "Standard Matic",
              daily_rate: "",
              image_url: "",
              total_stock: 1, 
              rating: 5.0,    
            });
            setIsModalOpen(true);
          }}
          className="w-full sm:w-auto bg-gray-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-gray-800 transition shadow-lg text-sm"
        >
          + Tambah Unit Baru
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
          {fleet.map((motor) => (
            <div
              key={motor.id}
              className="bg-white rounded-[2rem] p-5 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col relative"
            >
              {/* Badge Total Stok */}
              <div className="absolute top-8 right-8 bg-gray-900/80 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-black z-10">
                {motor.total_stock || 1} Unit
              </div>
              <div className="aspect-video rounded-2xl overflow-hidden bg-gray-50 mb-4">
                <img
                  src={
                    motor.image_url ||
                    "https://placehold.co/600x400?text=No+Image"
                  }
                  alt={motor.name}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-black text-[#D9534F] uppercase tracking-widest mb-1">
                  {motor.category}
                </p>
                <h3 className="font-black text-gray-900 text-lg leading-tight">
                  {motor.name}
                </h3>
              </div>
              <div className="flex justify-between items-center pt-4 mt-4 border-t border-gray-50">
                <p className="font-black text-gray-900 text-sm">
                  Rp {(motor.daily_rate || 0).toLocaleString()}
                  <span className="text-[10px] text-gray-400 font-medium">
                    /hari
                  </span>
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setFormData({
                        ...motor,
                        daily_rate: motor.daily_rate.toString(),
                        total_stock: motor.total_stock || 1, 
                        rating: motor.rating || 5.0,        
                      });
                      setIsModalOpen(true);
                    }}
                    className="p-2.5 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => deleteVehicle(motor.id)}
                    className="p-2.5 bg-red-50 rounded-xl hover:bg-red-100 transition"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-gray-900/60 backdrop-blur-md p-0 sm:p-4">
          <div className="bg-white rounded-t-[2rem] sm:rounded-[2.5rem] w-full max-w-md p-6 md:p-10 shadow-2xl animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-300 max-h-[95vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-gray-900">
                {formData.id ? "Edit Armada" : "Unit Baru"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-3xl text-gray-300 hover:text-red-500 transition"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                  Nama Motor
                </label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full bg-gray-50 border-2 border-gray-50 rounded-2xl px-4 py-3 focus:border-[#D9534F] focus:bg-white outline-none font-bold transition-all"
                  placeholder="Contoh: Yamaha NMAX"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                  Kategori
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full bg-gray-50 border-2 border-gray-50 rounded-2xl px-4 py-3 font-bold outline-none cursor-pointer"
                >
                  {[
                    "Budget Matic",
                    "Standard Matic",
                    "Skuter Premium",
                    "Motor Trail",
                  ].map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                  Harga Sewa / Hari
                </label>
                <input
                  required
                  type="number"
                  value={formData.daily_rate}
                  onChange={(e) =>
                    setFormData({ ...formData, daily_rate: e.target.value })
                  }
                  className="w-full bg-gray-50 border-2 border-gray-50 rounded-2xl px-4 py-3 focus:border-[#D9534F] focus:bg-white outline-none font-bold transition-all"
                  placeholder="0"
                />
              </div>

              {/* --- TAMBAHAN INPUT STOK & RATING --- */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                    Total Stok Unit
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={formData.total_stock}
                    onChange={(e) =>
                      setFormData({ ...formData, total_stock: e.target.value })
                    }
                    className="w-full bg-gray-50 border-2 border-gray-50 rounded-2xl px-4 py-3 focus:border-[#D9534F] focus:bg-white outline-none font-bold transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                    Rating Dummy
                  </label>
                  <input
                    required
                    type="number"
                    step="0.1"
                    max="5"
                    value={formData.rating}
                    onChange={(e) =>
                      setFormData({ ...formData, rating: e.target.value })
                    }
                    className="w-full bg-gray-50 border-2 border-gray-50 rounded-2xl px-4 py-3 focus:border-[#D9534F] focus:bg-white outline-none font-bold transition-all"
                  />
                </div>
              </div>
              {/* ------------------------------------ */}
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                  Foto Unit
                </label>
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-4 text-center hover:bg-gray-50 transition relative">
                  <input
                    type="file"
                    onChange={handleImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <p className="text-sm font-bold text-gray-500">
                    {isUploading
                      ? "📤 Mengunggah..."
                      : formData.image_url
                        ? "✅ Gambar Terpilih"
                        : "📁 Pilih Gambar"}
                  </p>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-gray-100 py-4 rounded-2xl font-bold text-gray-500"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex-1 bg-gray-900 text-white py-4 rounded-2xl font-bold hover:bg-gray-800 disabled:opacity-50 transition shadow-lg"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
